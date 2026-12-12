<?php
/**
 * Booking inquiry handling for static/PHP hosting. Shared by
 * /api/inquiries (inquiries.php) and the MCP endpoint (mcp.php).
 *
 * Every inquiry is first saved to a JSON Lines file OUTSIDE the web root, so a
 * lead is never lost even when email delivery fails. Email is then sent:
 *  - through Resend when an API key is configured (guest confirmation + admin alert)
 *  - otherwise through PHP mail() (admin alert only)
 *
 * Secrets never live in the repository. They are read from a PHP config file
 * outside the web root (see STT_CONFIG_FILE below), e.g.
 *   /home/<user>/domains/signatureturkeytours.com/stt-config.php
 *   <?php return [
 *     'resend_api_key' => 're_...',
 *     'from_email'     => 'Signature Turkey Tours <concierge@signatureturkeytours.com>',
 *     'admin_email'    => 'you@example.com',
 *   ];
 * Environment variables with the same names in upper case also work.
 */

if (!defined('STT_PRIVATE_DIR')) {
    // public_html/api/lib -> the domain folder that holds public_html
    define('STT_PRIVATE_DIR', dirname(__DIR__, 3));
}
if (!defined('STT_CONFIG_FILE')) {
    define('STT_CONFIG_FILE', STT_PRIVATE_DIR . '/stt-config.php');
}
if (!defined('STT_DATA_DIR')) {
    define('STT_DATA_DIR', STT_PRIVATE_DIR . '/stt-data');
}

const STT_BUSINESS_EMAIL = 'concierge@signatureturkeytours.com';
const STT_WHATSAPP = '+90 544 836 28 45';
// Default recipient of new-inquiry alerts until stt-config.php sets admin_email
// (same default as ADMIN_NOTIFICATION_EMAIL in server/email.ts).
const STT_DEFAULT_ADMIN_EMAIL = 'tolgakinas@gmail.com';

function stt_config(): array
{
    static $config = null;
    if ($config !== null) return $config;
    $config = [];
    if (is_file(STT_CONFIG_FILE)) {
        $loaded = include STT_CONFIG_FILE;
        if (is_array($loaded)) $config = $loaded;
    }
    foreach (['resend_api_key', 'from_email', 'admin_email'] as $key) {
        $env = getenv(strtoupper($key));
        if ((!isset($config[$key]) || $config[$key] === '') && is_string($env) && $env !== '') {
            $config[$key] = $env;
        }
    }
    return $config;
}

function stt_str($v, int $max, string $default = ''): string
{
    if (!is_string($v) && !is_numeric($v)) return $default;
    $v = trim(preg_replace('/[\r\n\t]+/', ' ', (string) $v));
    return $v === '' ? $default : mb_substr($v, 0, $max);
}

function stt_text($v, int $max): string
{
    if (!is_string($v)) return '';
    return mb_substr(trim(str_replace("\r", '', $v)), 0, $max);
}

function stt_tier($v): string
{
    $v = is_string($v) ? strtolower(trim($v)) : '';
    return in_array($v, ['classic', 'comfort', 'luxury'], true) ? $v : 'comfort';
}

function stt_h(string $v): string
{
    return htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** Map the different field names the site's forms use onto one record. */
function stt_normalize_inquiry(array $in, string $source): array
{
    $tier = stt_tier($in['accommodationTier'] ?? null);
    $travelers = (int) ($in['travelersCount'] ?? 0);
    $travelers = $travelers >= 1 ? min(30, $travelers) : 2;
    $budget = $tier === 'luxury' ? 6800 : ($tier === 'comfort' ? 4500 : 3200);
    $days = (int) ($in['durationDays'] ?? 0);
    $now = gmdate('c');

    return [
        'id' => 'STT-' . gmdate('ymd') . '-' . random_int(1000, 9999),
        'fullName' => stt_str($in['fullName'] ?? $in['guestName'] ?? null, 120),
        'email' => stt_str($in['email'] ?? null, 160),
        'phoneOrWhatsApp' => stt_str($in['phoneOrWhatsApp'] ?? $in['phone'] ?? null, 40),
        'country' => stt_str($in['country'] ?? null, 80, 'International'),
        'tourName' => stt_str($in['tourPackageTitle'] ?? $in['tourName'] ?? null, 160, 'Tailor-Made Turkish Journey'),
        'travelDate' => stt_str($in['estimatedDate'] ?? $in['travelDate'] ?? null, 40, 'Flexible'),
        'durationDays' => $days >= 1 ? min(60, $days) : null,
        'travelersCount' => $travelers,
        'accommodationTier' => $tier,
        'balloonAddon' => !empty($in['balloonAddon']),
        'bosphorusYachtAddon' => !empty($in['bosphorusYachtAddon']),
        'specialRequests' => stt_text($in['specialRequests'] ?? $in['message'] ?? null, 2000),
        'estimatedBudgetPerPerson' => $budget,
        'totalQuoteUSD' => $budget * $travelers,
        'status' => 'new',
        'source' => $source,
        'createdAt' => $now,
        'updatedAt' => $now,
    ];
}

function stt_validate_inquiry(array $inq): ?string
{
    if ($inq['fullName'] === '') return 'Please enter your full name.';
    if (!filter_var($inq['email'], FILTER_VALIDATE_EMAIL)) return 'Please enter a valid email address.';
    return null;
}

function stt_ensure_data_dir(): bool
{
    if (!is_dir(STT_DATA_DIR) && !@mkdir(STT_DATA_DIR, 0700, true)) return false;
    $guard = STT_DATA_DIR . '/.htaccess';
    if (!is_file($guard)) @file_put_contents($guard, "Require all denied\n");
    return is_writable(STT_DATA_DIR);
}

/** Simple per-IP limit: at most $max submissions per $window seconds. */
function stt_rate_limited(string $ip, int $max = 5, int $window = 600): bool
{
    if (!stt_ensure_data_dir()) return false;
    $file = STT_DATA_DIR . '/ratelimit.json';
    $fp = @fopen($file, 'c+');
    if (!$fp) return false;
    flock($fp, LOCK_EX);
    $data = json_decode((string) stream_get_contents($fp), true);
    if (!is_array($data)) $data = [];
    $now = time();
    $key = hash('sha256', $ip);
    foreach ($data as $k => $times) {
        $data[$k] = array_values(array_filter((array) $times, fn($t) => $t > $now - $window));
        if (!$data[$k]) unset($data[$k]);
    }
    $limited = count($data[$key] ?? []) >= $max;
    if (!$limited) $data[$key][] = $now;
    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($data));
    flock($fp, LOCK_UN);
    fclose($fp);
    return $limited;
}

function stt_store_inquiry(array $inq): bool
{
    if (!stt_ensure_data_dir()) return false;
    $line = json_encode($inq, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . "\n";
    return @file_put_contents(STT_DATA_DIR . '/inquiries.jsonl', $line, FILE_APPEND | LOCK_EX) !== false;
}

function stt_detail_rows(array $inq, bool $forAdmin): array
{
    $rows = [
        'Reference' => $inq['id'],
        'Tour' => $inq['tourName'],
        'Travel date' => $inq['travelDate'],
        'Travelers' => (string) $inq['travelersCount'],
        'Hotel tier' => ucfirst($inq['accommodationTier']),
    ];
    if ($inq['durationDays']) $rows['Duration'] = $inq['durationDays'] . ' days';
    $addons = array_filter([
        $inq['balloonAddon'] ? 'Sunrise hot air balloon' : '',
        $inq['bosphorusYachtAddon'] ? 'Private Bosphorus yacht' : '',
    ]);
    if ($addons) $rows['Add-ons'] = implode(', ', $addons);
    if ($forAdmin) {
        $rows = ['Name' => $inq['fullName'], 'Email' => $inq['email'],
            'Phone/WhatsApp' => $inq['phoneOrWhatsApp'] ?: '-', 'Country' => $inq['country']] + $rows;
        $rows['Est. budget'] = '$' . number_format($inq['estimatedBudgetPerPerson']) . ' pp / $'
            . number_format($inq['totalQuoteUSD']) . ' total';
        $rows['Source'] = $inq['source'];
    }
    if ($inq['specialRequests'] !== '') $rows['Requests'] = $inq['specialRequests'];
    return $rows;
}

function stt_email_html(string $heading, string $intro, array $rows): string
{
    $tr = '';
    foreach ($rows as $k => $v) {
        $tr .= '<tr><td style="padding:6px 12px 6px 0;color:#78716c;vertical-align:top;white-space:nowrap">'
            . stt_h($k) . '</td><td style="padding:6px 0;color:#1c1917">' . nl2br(stt_h((string) $v)) . '</td></tr>';
    }
    return '<!doctype html><html><body style="margin:0;background:#f5f5f4;font-family:Helvetica,Arial,sans-serif">'
        . '<div style="max-width:600px;margin:0 auto;background:#fff;padding:32px">'
        . '<p style="margin:0 0 4px;color:#b45309;font-size:12px;letter-spacing:2px;text-transform:uppercase">Signature Turkey Tours</p>'
        . '<h1 style="margin:0 0 16px;font-size:22px;color:#1c1917">' . stt_h($heading) . '</h1>'
        . '<p style="color:#44403c;line-height:1.6">' . $intro . '</p>'
        . '<table style="border-collapse:collapse;font-size:14px;margin:16px 0">' . $tr . '</table>'
        . '<p style="color:#78716c;font-size:12px;margin-top:24px">TÜRSAB Class A Licensed Tour Operator #15764-A · '
        . stt_h(STT_BUSINESS_EMAIL) . ' · WhatsApp ' . stt_h(STT_WHATSAPP) . '</p></div></body></html>';
}

function stt_resend_send(string $apiKey, array $payload): bool
{
    if (!function_exists('curl_init')) return false;
    $ch = curl_init('https://api.resend.com/emails');
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 10,
        CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $apiKey, 'Content-Type: application/json'],
        CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
    ]);
    curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    return $status >= 200 && $status < 300;
}

function stt_mail_send(string $to, string $subject, string $html, string $replyTo): bool
{
    if (!function_exists('mail')) return false;
    $headers = implode("\r\n", [
        'From: Signature Turkey Tours <' . STT_BUSINESS_EMAIL . '>',
        'Reply-To: ' . $replyTo,
        'MIME-Version: 1.0',
        'Content-Type: text/html; charset=utf-8',
    ]);
    return @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $html, $headers);
}

/** Send the guest confirmation and the admin alert. Returns delivery status. */
function stt_send_inquiry_emails(array $inq): array
{
    $cfg = stt_config();
    $admin = !empty($cfg['admin_email']) ? $cfg['admin_email'] : STT_DEFAULT_ADMIN_EMAIL;
    $from = !empty($cfg['from_email']) ? $cfg['from_email'] : 'Signature Turkey Tours <' . STT_BUSINESS_EMAIL . '>';
    $status = ['guestSent' => false, 'adminSent' => false, 'provider' => 'none'];

    $adminSubject = "New booking inquiry: {$inq['fullName']} ({$inq['country']}) – #{$inq['id']}";
    $adminHtml = stt_email_html('New booking inquiry', 'A new private tour inquiry arrived from the website. Reply to this email to answer the guest directly.', stt_detail_rows($inq, true));

    if (!empty($cfg['resend_api_key'])) {
        $status['provider'] = 'resend';
        $guestSubject = "Your Bespoke Turkey Journey Request [#{$inq['id']}] – Signature Turkey Tours";
        $guestHtml = stt_email_html(
            'Thank you, ' . $inq['fullName'],
            'We have received your private tour request. A Signature Turkey Tours specialist will reply within 2 hours with your tailored itinerary and quotation.',
            stt_detail_rows($inq, false)
        );
        $status['guestSent'] = stt_resend_send($cfg['resend_api_key'], [
            'from' => $from, 'to' => [$inq['email']], 'reply_to' => STT_BUSINESS_EMAIL,
            'subject' => $guestSubject, 'html' => $guestHtml,
        ]);
        $status['adminSent'] = stt_resend_send($cfg['resend_api_key'], [
            'from' => $from, 'to' => [$admin], 'reply_to' => $inq['email'],
            'subject' => $adminSubject, 'html' => $adminHtml,
        ]);
    }
    if (!$status['adminSent']) {
        $status['provider'] = $status['provider'] === 'resend' ? 'resend+mail' : 'mail';
        $status['adminSent'] = stt_mail_send($admin, $adminSubject, $adminHtml, $inq['email']);
    }
    return $status;
}

/**
 * Validate, store and announce an inquiry.
 * Returns [httpStatus, responseArray].
 */
function stt_process_inquiry(array $input, string $source): array
{
    $inq = stt_normalize_inquiry($input, $source);
    $error = stt_validate_inquiry($inq);
    if ($error !== null) return [422, ['success' => false, 'error' => $error]];

    $stored = stt_store_inquiry($inq);
    $emailStatus = stt_send_inquiry_emails($inq);

    if (!$stored && !$emailStatus['adminSent']) {
        return [500, [
            'success' => false,
            'error' => 'We could not record your inquiry. Please email ' . STT_BUSINESS_EMAIL
                . ' or message us on WhatsApp ' . STT_WHATSAPP . '.',
        ]];
    }
    return [200, [
        'success' => true,
        'referenceId' => $inq['id'],
        'inquiryId' => $inq['id'],
        'emailStatus' => ['guestSent' => $emailStatus['guestSent'], 'adminSent' => $emailStatus['adminSent']],
        'message' => 'Thank you! Our Turkey Travel Specialist will contact you via WhatsApp & Email within 2 hours with your tailored quotation.',
    ]];
}
