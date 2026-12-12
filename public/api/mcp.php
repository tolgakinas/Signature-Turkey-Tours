<?php
/**
 * Signature Turkey Tours MCP endpoint (Streamable HTTP, JSON-RPC 2.0) for
 * static/PHP hosting. Mirrors handleMcpJsonRpc() in server/agentReady.ts.
 * Data comes from mcp-data.json, generated at build time by scripts/prerender.ts.
 */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$data = json_decode((string) @file_get_contents(__DIR__ . '/mcp-data.json'), true);
if (!is_array($data)) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['jsonrpc' => '2.0', 'id' => null, 'error' => ['code' => -32603, 'message' => 'Server data unavailable']]);
    exit;
}

header('Content-Type: application/json; charset=utf-8');

if ($method === 'GET') {
    // Same discovery document as /.well-known/mcp/server-card.json
    $card = @file_get_contents(dirname(__DIR__) . '/.well-known/mcp/server-card.json');
    echo $card !== false ? $card : json_encode(['name' => 'signature-turkey-tours']);
    exit;
}

if ($method !== 'POST') {
    http_response_code(405);
    exit;
}

$raw = file_get_contents('php://input');
if (strlen($raw) > 1048576) {
    http_response_code(413);
    exit;
}
$body = json_decode($raw, true);
if (!is_array($body)) {
    http_response_code(400);
    echo json_encode(['jsonrpc' => '2.0', 'id' => null, 'error' => ['code' => -32700, 'message' => 'Parse error']]);
    exit;
}

// Batch support
if (array_is_list_compat($body)) {
    $out = [];
    foreach ($body as $req) {
        $res = handle_rpc(is_array($req) ? $req : [], $data);
        if ($res !== null) $out[] = $res;
    }
    if (!$out) { http_response_code(202); exit; }
    echo json_encode($out, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

$res = handle_rpc($body, $data);
if ($res === null) { http_response_code(202); exit; }
echo json_encode($res, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

// ---------------------------------------------------------------------------

function array_is_list_compat(array $a): bool {
    $i = 0;
    foreach ($a as $k => $_) { if ($k !== $i++) return false; }
    return $a !== [];
}

function text_result($id, $payload, bool $isError = false): array {
    $text = is_string($payload) ? $payload : json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    $result = ['content' => [['type' => 'text', 'text' => $text]]];
    if ($isError) $result['isError'] = true;
    return ['jsonrpc' => '2.0', 'id' => $id, 'result' => $result];
}

function rpc_error($id, int $code, string $message): array {
    return ['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => $code, 'message' => $message]];
}

function lc($s): string { return is_string($s) ? mb_strtolower(trim($s)) : ''; }

function tier_arg($v, $default = null) {
    return in_array($v, ['classic', 'comfort', 'luxury'], true) ? $v : $default;
}

function tour_url(array $data, string $id): string {
    return $data['siteUrl'] . '/tours/' . rawurlencode($id);
}

function handle_rpc(array $rpc, array $data) {
    $id = $rpc['id'] ?? null;
    $method = is_string($rpc['method'] ?? null) ? $rpc['method'] : '';
    $params = is_array($rpc['params'] ?? null) ? $rpc['params'] : [];

    // Notifications get no response body
    if (!array_key_exists('id', $rpc) && strpos($method, 'notifications/') === 0) return null;

    switch ($method) {
        case 'initialize':
            return ['jsonrpc' => '2.0', 'id' => $id, 'result' => [
                'protocolVersion' => '2025-03-26',
                'capabilities' => [
                    'tools' => ['listChanged' => false],
                    'resources' => ['subscribe' => false, 'listChanged' => false],
                ],
                'serverInfo' => ['name' => 'signature-turkey-tours', 'version' => '1.0.0'],
            ]];
        case 'ping':
        case 'notifications/initialized':
            return ['jsonrpc' => '2.0', 'id' => $id, 'result' => new stdClass()];
        case 'tools/list':
            return ['jsonrpc' => '2.0', 'id' => $id, 'result' => ['tools' => $data['tools']]];
        case 'resources/list':
            return ['jsonrpc' => '2.0', 'id' => $id, 'result' => ['resources' => $data['resources']]];
        case 'resources/read':
            return read_resource($id, is_string($params['uri'] ?? null) ? $params['uri'] : '', $data);
        case 'tools/call':
            $name = is_string($params['name'] ?? null) ? $params['name'] : '';
            $args = is_array($params['arguments'] ?? null) ? $params['arguments'] : [];
            return call_tool($id, $name, $args, $data);
    }
    return rpc_error($id, -32601, "Method not found: $method");
}

function read_resource($id, string $uri, array $data): array {
    $contents = null;
    if ($uri === 'stt://llms.txt') {
        $contents = ['mimeType' => 'text/plain', 'text' => $data['llmsTxt']];
    } elseif ($uri === 'stt://catalog/tours') {
        $list = array_map(fn($t) => [
            'id' => $t['id'], 'title' => $t['title'], 'durationDays' => $t['durationDays'],
            'destinations' => $t['destinations'],
            'tiers' => [
                'classicUSD' => $t['pricePerPersonUSD']['classic'],
                'comfortUSD' => $t['pricePerPersonUSD']['comfort'],
                'luxuryUSD' => $t['pricePerPersonUSD']['luxury'],
            ],
            'url' => tour_url($data, $t['id']),
        ], $data['tours']);
        $contents = ['mimeType' => 'application/json', 'text' => json_encode($list, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)];
    } elseif ($uri === 'stt://catalog/destinations') {
        $contents = ['mimeType' => 'application/json', 'text' => json_encode($data['destinations'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)];
    } elseif ($uri === 'stt://company/info') {
        $contents = ['mimeType' => 'application/json', 'text' => json_encode($data['business'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)];
    }
    if ($contents === null) return rpc_error($id, -32602, 'Unknown resource URI');
    return ['jsonrpc' => '2.0', 'id' => $id, 'result' => ['contents' => [array_merge(['uri' => $uri], $contents)]]];
}

function call_tool($id, string $name, array $args, array $data): array {
    switch ($name) {
        case 'search_tours':
            $dest = lc($args['destination'] ?? '');
            $maxDays = is_numeric($args['maxDays'] ?? null) ? (float) $args['maxDays'] : null;
            $tier = tier_arg($args['tier'] ?? null);
            $out = [];
            foreach ($data['tours'] as $t) {
                $matchDest = $dest === '' || str_contains(mb_strtolower($t['title']), $dest);
                foreach ($t['destinations'] as $d) {
                    if ($dest !== '' && str_contains(mb_strtolower($d), $dest)) $matchDest = true;
                }
                if (!$matchDest || ($maxDays !== null && $t['durationDays'] > $maxDays)) continue;
                $out[] = [
                    'id' => $t['id'], 'title' => $t['title'], 'tagline' => $t['tagline'],
                    'durationDays' => $t['durationDays'], 'destinations' => $t['destinations'],
                    'priceUSD' => $tier ? $t['pricePerPersonUSD'][$tier] : $t['pricePerPersonUSD'],
                    'url' => tour_url($data, $t['id']),
                ];
            }
            return text_result($id, $out);

        case 'get_tour_details':
            $q = lc($args['tourId'] ?? '');
            foreach ($data['tours'] as $t) {
                if ($q !== '' && (mb_strtolower($t['id']) === $q || str_contains(mb_strtolower($t['title']), $q))) {
                    return text_result($id, $t + ['url' => tour_url($data, $t['id'])]);
                }
            }
            return text_result($id, "No tour found matching '$q'. Call search_tours to list available tour IDs.", true);

        case 'list_destinations':
            return text_result($id, $data['destinations']);

        case 'list_experiences':
            $loc = lc($args['location'] ?? '');
            $items = array_values(array_filter($data['experiences'], fn($e) => $loc === '' || str_contains(mb_strtolower($e['location']), $loc)));
            return text_result($id, $items);

        case 'estimate_trip_price':
            $days = min(30, max(2, (int) ($args['durationDays'] ?? 0) ?: 10));
            $pax = min(20, max(1, (int) ($args['travelersCount'] ?? 0) ?: 2));
            $tier = tier_arg($args['tier'] ?? null, 'comfort');
            $rate = $tier === 'luxury' ? 680 : ($tier === 'comfort' ? 450 : 320);
            $total = $days * $pax * $rate + (!empty($args['balloonFlight']) ? 290 * $pax : 0) + (!empty($args['bosphorusYacht']) ? 850 : 0);
            return text_result($id, [
                'durationDays' => $days, 'travelersCount' => $pax, 'tier' => $tier,
                'perPersonUSD' => (int) round($total / $pax), 'totalUSD' => $total,
                'depositRequired30PercentUSD' => (int) round($total * 0.3), 'currency' => 'USD',
                'notes' => 'Includes private licensed historian guide, chauffeured Mercedes VIP vehicle, handpicked hotels, and skip-the-line museum entries.',
            ]);

        case 'get_travel_faqs':
            $topic = lc($args['topic'] ?? '');
            $items = array_values(array_filter($data['faqs'], fn($f) => $topic === ''
                || str_contains(mb_strtolower($f['category']), $topic)
                || str_contains(mb_strtolower($f['question']), $topic)
                || str_contains(mb_strtolower($f['answer']), $topic)));
            return text_result($id, $items);

        case 'submit_booking_inquiry':
            return submit_inquiry($id, $args, $data);
    }
    return rpc_error($id, -32601, "Unknown tool: $name");
}

function clean_str($v, int $max, string $default = ''): string {
    if (!is_string($v)) return $default;
    $v = trim(preg_replace('/[\r\n\t]+/', ' ', $v));
    return $v === '' ? $default : mb_substr($v, 0, $max);
}

function submit_inquiry($id, array $args, array $data): array {
    $fullName = clean_str($args['fullName'] ?? null, 120);
    $email = clean_str($args['email'] ?? null, 160);
    if ($fullName === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        return text_result($id, 'Both fullName and a valid email address are required.', true);
    }
    $ref = 'STT-' . random_int(1000, 9999);
    $fields = [
        'Reference' => $ref,
        'Name' => $fullName,
        'Email' => $email,
        'Phone/WhatsApp' => clean_str($args['phoneOrWhatsApp'] ?? null, 40, '-'),
        'Tour' => clean_str($args['tourName'] ?? null, 160, 'Custom Bespoke Itinerary'),
        'Travel date' => clean_str($args['travelDate'] ?? null, 40, 'Flexible'),
        'Travelers' => (string) min(30, max(1, (int) ($args['travelersCount'] ?? 0) ?: 2)),
        'Tier' => tier_arg($args['accommodationTier'] ?? null, 'comfort'),
        'Special requests' => is_string($args['specialRequests'] ?? null) ? mb_substr(trim($args['specialRequests']), 0, 1000) : '',
        'Source' => 'MCP agent endpoint',
    ];
    $lines = [];
    foreach ($fields as $k => $v) $lines[] = "$k: $v";

    $to = $data['business']['email'];
    $sent = function_exists('mail') && @mail(
        $to,
        "New agent inquiry $ref — $fullName",
        implode("\n", $lines),
        "From: Signature Turkey Tours <$to>\r\nReply-To: $email\r\nContent-Type: text/plain; charset=utf-8"
    );

    if (!$sent) {
        return text_result($id, [
            'success' => false,
            'message' => "The inquiry could not be delivered automatically. Please email $to or message WhatsApp " . $data['business']['telephoneDisplay'] . ' directly.',
        ], true);
    }
    return text_result($id, [
        'success' => true,
        'referenceId' => $ref,
        'message' => "Inquiry #$ref received. A Signature Turkey Tours specialist will respond to $email within 2 hours.",
    ]);
}
