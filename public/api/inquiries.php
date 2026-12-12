<?php
/**
 * POST /api/inquiries on static/PHP hosting. Mirrors the Express route in
 * server.ts, which only runs when Node serves the site. Accepts JSON (the
 * React booking and contact forms, WebMCP) and form posts (the pre-rendered
 * HTML forms used before JavaScript loads and by non-JS agents).
 */
require __DIR__ . '/lib/inquiry.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$contentType = strtolower($_SERVER['CONTENT_TYPE'] ?? '');
$isJson = str_contains($contentType, 'application/json');

function stt_respond(int $status, array $body, bool $html): void
{
    http_response_code($status);
    header('Cache-Control: no-store');
    if (!$html) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        exit;
    }
    header('Content-Type: text/html; charset=utf-8');
    $ok = !empty($body['success']);
    $title = $ok ? 'Inquiry received' : 'Inquiry not sent';
    $text = $ok
        ? 'Thank you! Your reference is <strong>' . stt_h($body['referenceId']) . '</strong>. Our specialist will contact you within 2 hours.'
        : stt_h($body['error'] ?? 'Something went wrong.');
    echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
        . '<meta name="robots" content="noindex"><title>' . $title . ' | Signature Turkey Tours</title></head>'
        . '<body style="font-family:Helvetica,Arial,sans-serif;max-width:640px;margin:48px auto;padding:0 16px;color:#1c1917">'
        . '<h1>' . $title . '</h1><p>' . $text . '</p><p><a href="/">Back to Signature Turkey Tours</a> · <a href="/tours">Browse private tours</a></p>'
        . '</body></html>';
    exit;
}

if ($method === 'OPTIONS') {
    header('Allow: POST, OPTIONS');
    http_response_code(204);
    exit;
}
if ($method !== 'POST') {
    header('Allow: POST, OPTIONS');
    stt_respond(405, ['success' => false, 'error' => 'Use POST to submit a booking inquiry.'], false);
}

$raw = (string) file_get_contents('php://input');
if (strlen($raw) > 65536) {
    stt_respond(413, ['success' => false, 'error' => 'Request too large.'], !$isJson);
}

if ($isJson) {
    $input = json_decode($raw, true);
    if (!is_array($input)) {
        stt_respond(400, ['success' => false, 'error' => 'Invalid JSON body.'], false);
    }
} else {
    $input = $_POST;
}

// Honeypot: real visitors never fill this hidden field
if (!empty($input['website'])) {
    stt_respond(200, ['success' => true, 'referenceId' => 'STT-' . gmdate('ymd') . '-0000', 'inquiryId' => 'STT-' . gmdate('ymd') . '-0000'], !$isJson);
}

if (stt_rate_limited($_SERVER['REMOTE_ADDR'] ?? 'unknown')) {
    stt_respond(429, ['success' => false, 'error' => 'Too many inquiries from this address. Please try again in a few minutes or email ' . STT_BUSINESS_EMAIL . '.'], !$isJson);
}

[$status, $body] = stt_process_inquiry($input, $isJson ? 'Website booking form' : 'Website HTML form');
stt_respond($status, $body, !$isJson);
