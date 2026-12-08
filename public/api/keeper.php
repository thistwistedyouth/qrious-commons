<?php
/* Copied on 8 Dec 2026 from qrious-art, QriousArt by AJ, with thanks (public/api/aj.php: AJ's sign-in),
 * and made the keeper's. The sketchbook login, the locker and the shelf were left behind.
 *
 * The Qrious Commons: the keeper's sign-in. The only code that runs on the server. A SAFE part:
 * anything more on the server needs Clive's yes first.
 *
 * It does these things and nothing else:
 *   GET  ?a=ping     says the server runs this code (the upload's live check reads it)
 *   GET  ?a=state    is a password chosen yet, is this device signed in, which pieces are hidden
 *   POST ?a=setup    the very first time only: choose the keeper's password, and sign in
 *   POST ?a=signin   sign in with the password
 *   POST ?a=signout  sign out on this device
 *   POST ?a=hide     hide one of the keeper's own published pieces (signed in only)
 *   POST ?a=show     show it again (signed in only)
 *
 * One account, the keeper's (Clive), and nobody can sign up. A visitor never gets a cookie: only signing in
 * sets one, and the browser only ever sends it back to this folder (api/), never to the pages.
 * Five wrong passwords in a row pause the sign-in for 15 minutes.
 * Nothing a visitor makes or types ever reaches this file: it takes a password, and the name of a piece to hide.
 *
 * What it keeps, in a private folder beside the site's own folder where the server allows it
 * (qriouscommons-private), otherwise in api/private/, which nobody can open from a browser:
 *   password.php  the password, scrambled one way (password_hash): the password itself is never kept
 *   signins.php   the sign-ins in use, scrambled, each with the day it runs out (30 days)
 *   tries.php     the times of recent wrong passwords, for the pause
 *   hidden.php    the hidden pieces
 * Each file starts with a line that makes the server show nothing if someone asks for it by its address.
 * It also writes one public file beside this one, hidden.json: the list every visitor's page reads, so a
 * hidden piece is left out for everyone. That file is the server's own and is never in the project.
 * Hide, never delete: a hidden piece's file stays where it is.
 *
 * A forgotten password: in the host's File Manager, delete password.php and signins.php from the private folder.
 * The next visit to the sign-in page asks for a new password. Hidden pieces stay hidden.
 */
declare(strict_types=1);

const COOKIE = 'qc_keeper';
const DAYS = 30;        // a sign-in lasts this long on a device
const MAX_TRIES = 5;    // wrong passwords before the pause
const PAUSE = 900;      // the pause, in seconds (15 minutes)
const MIN_LEN = 8;      // the shortest password
const MAX_LEN = 200;
const MAX_KINDS = 20;   // rooms that can have hidden pieces
const MAX_HIDDEN = 1000;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');

function out(int $code, array $body): void
{
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_SLASHES);
    exit;
}

// ---------------------------------------------------------------- the private folder
function privateDir(): string
{
    static $dir = null;
    if ($dir !== null) return $dir;
    $outside = dirname(__DIR__, 2) . '/qriouscommons-private';
    if ((is_dir($outside) || @mkdir($outside, 0700, true)) && is_writable($outside)) return $dir = $outside;
    $inside = __DIR__ . '/private';
    if (!is_dir($inside)) @mkdir($inside, 0700, true);
    if (!is_file($inside . '/.htaccess')) @file_put_contents($inside . '/.htaccess', "Require all denied\n");
    if (!is_dir($inside) || !is_writable($inside)) out(500, ['error' => 'store']);
    return $dir = $inside;
}

function readData(string $name, $fallback)
{
    $file = privateDir() . '/' . $name . '.php';
    if (!is_file($file)) return $fallback;
    $raw = (string) @file_get_contents($file);
    $at = strpos($raw, "\n");
    $value = $at === false ? null : json_decode(substr($raw, $at + 1), true);
    return $value === null ? $fallback : $value;
}

function putFile(string $file, string $body): bool
{
    // Written beside the real file first, then swapped in, so a half-written file is never read.
    // The spare's name ends in .php too, so even it shows nothing if asked for.
    $spare = $file . '.' . bin2hex(random_bytes(4)) . '.tmp.php';
    if (@file_put_contents($spare, $body, LOCK_EX) === false || !@rename($spare, $file)) {
        @unlink($spare);
        return false;
    }
    return true;
}

function writeData(string $name, $value): void
{
    $file = privateDir() . '/' . $name . '.php';
    if (!putFile($file, "<?php http_response_code(404); exit; ?>\n" . json_encode($value, JSON_UNESCAPED_SLASHES))) out(500, ['error' => 'store']);
    @chmod($file, 0600);
}

function hasPassword(): bool
{
    $p = readData('password', null);
    return is_array($p) && isset($p['hash']) && is_string($p['hash']) && $p['hash'] !== '';
}

// ---------------------------------------------------------------- signing in
function isHttps(): bool
{
    return (!empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off')
        || strtolower((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https'
        || (string) ($_SERVER['SERVER_PORT'] ?? '') === '443';
}

// The one place a cookie is ever set.
function sendCookie(string $value, int $until): void
{
    setcookie(COOKIE, $value, [
        'expires' => $until,
        'path' => '/api/',
        'secure' => isHttps(),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
}

function signins(): array
{
    $all = readData('signins', []);
    $now = time();
    return array_values(array_filter(is_array($all) ? $all : [], function ($s) use ($now) {
        return is_array($s) && isset($s['h'], $s['until']) && is_string($s['h']) && (int) $s['until'] > $now;
    }));
}

function myToken(): string
{
    $t = $_COOKIE[COOKIE] ?? '';
    return is_string($t) && preg_match('/^[a-f0-9]{64}$/', $t) ? $t : '';
}

function signedIn(): bool
{
    $t = myToken();
    if ($t === '') return false;
    $h = hash('sha256', $t);
    foreach (signins() as $s) if (hash_equals($s['h'], $h)) return true;
    return false;
}

function startSignin(): void
{
    $t = bin2hex(random_bytes(32));
    $until = time() + DAYS * 86400;
    $all = signins();
    $all[] = ['h' => hash('sha256', $t), 'until' => $until];
    writeData('signins', array_slice($all, -5));   // at most five devices at once
    sendCookie($t, $until);
}

function recentTries(): array
{
    $all = readData('tries', []);
    $since = time() - PAUSE;
    return array_values(array_filter(is_array($all) ? $all : [], function ($t) use ($since) { return is_int($t) && $t > $since; }));
}

function pausedFor(array $tries): int
{
    if (count($tries) < MAX_TRIES) return 0;
    sort($tries);
    return max(1, $tries[count($tries) - MAX_TRIES] + PAUSE - time());
}

function passwordFrom(array $in): string
{
    $p = $in['password'] ?? '';
    return is_string($p) ? $p : '';
}

function length(string $s): int
{
    return function_exists('mb_strlen') ? mb_strlen($s, 'UTF-8') : strlen($s);
}

// ---------------------------------------------------------------- hidden pieces
// A piece is named by its room ("art", "words") and its id in that room's list (a file name, a song's code).
function okKind($k): bool
{
    return is_string($k) && (bool) preg_match('/^[a-z][a-z0-9-]{0,30}$/', $k);
}

function okPiece($f): bool
{
    return is_string($f) && (bool) preg_match('/^[A-Za-z0-9][A-Za-z0-9._-]{0,150}$/', $f);
}

function hiddenList(): array
{
    $h = readData('hidden', []);
    $out = [];
    foreach (is_array($h) ? $h : [] as $k => $list) {
        if (!okKind($k) || !is_array($list) || count($out) >= MAX_KINDS) continue;
        $list = array_values(array_unique(array_filter($list, 'okPiece')));
        if ($list) $out[$k] = $list;
    }
    return $out;
}

function saveHidden(array $h): void
{
    writeData('hidden', $h);
    $body = json_encode($h ?: new stdClass(), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . "\n";
    if (!putFile(__DIR__ . '/hidden.json', $body)) out(500, ['error' => 'store']);
}

// ---------------------------------------------------------------- the questions
$method = (string) ($_SERVER['REQUEST_METHOD'] ?? 'GET');
$a = isset($_GET['a']) && is_string($_GET['a']) ? $_GET['a'] : '';

if ($method === 'GET' || $method === 'HEAD') {
    if ($a === 'ping') out(200, ['ok' => true, 'app' => 'qriouscommons']);
    if ($a === 'state') out(200, ['ok' => true, 'ready' => hasPassword(), 'signedIn' => signedIn(), 'hidden' => hiddenList() ?: new stdClass()]);
    out(404, ['error' => 'unknown']);
}
if ($method !== 'POST') out(405, ['error' => 'method']);

// Only the site's own pages may ask. Another site cannot send this header without the server's leave,
// which is never given, and the cookie is never sent from another site (SameSite=Strict).
if (($_SERVER['HTTP_X_QRIOUSCOMMONS'] ?? '') !== '1') out(403, ['error' => 'forbidden']);
$origin = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
if ($origin !== '') {
    $host = parse_url('//' . (string) ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST);
    if (!$host || strcasecmp((string) parse_url($origin, PHP_URL_HOST), (string) $host) !== 0) out(403, ['error' => 'forbidden']);
}

// Every question is a few words.
$in = json_decode((string) file_get_contents('php://input', false, null, 0, 8192), true);
if (!is_array($in)) $in = [];

// One change at a time.
$lock = @fopen(privateDir() . '/lock', 'c');
if ($lock) flock($lock, LOCK_EX);

switch ($a) {
    case 'setup':
        if (hasPassword()) out(409, ['error' => 'ready']);
        $pw = passwordFrom($in);
        if (length($pw) < MIN_LEN || length($pw) > MAX_LEN) out(400, ['error' => 'length', 'min' => MIN_LEN]);
        writeData('password', ['hash' => password_hash($pw, PASSWORD_DEFAULT), 'set' => time()]);
        writeData('tries', []);
        startSignin();
        out(200, ['ok' => true, 'signedIn' => true]);

    case 'signin':
        if (!hasPassword()) out(409, ['error' => 'not-ready']);
        $tries = recentTries();
        $wait = pausedFor($tries);
        if ($wait > 0) out(429, ['error' => 'paused', 'wait' => $wait]);
        $saved = readData('password', []);
        $pw = passwordFrom($in);
        if ($pw === '' || length($pw) > MAX_LEN || !password_verify($pw, (string) $saved['hash'])) {
            $tries[] = time();
            writeData('tries', $tries);
            sleep(1);
            $wait = pausedFor($tries);
            if ($wait > 0) out(429, ['error' => 'paused', 'wait' => $wait]);
            out(401, ['error' => 'wrong', 'left' => MAX_TRIES - count($tries)]);
        }
        if (password_needs_rehash((string) $saved['hash'], PASSWORD_DEFAULT)) {
            $saved['hash'] = password_hash($pw, PASSWORD_DEFAULT);
            writeData('password', $saved);
        }
        writeData('tries', []);
        startSignin();
        out(200, ['ok' => true, 'signedIn' => true]);

    case 'signout':
        $t = myToken();
        if ($t !== '') {
            $h = hash('sha256', $t);
            writeData('signins', array_values(array_filter(signins(), function ($s) use ($h) { return !hash_equals($s['h'], $h); })));
        }
        sendCookie('', time() - 3600);
        out(200, ['ok' => true, 'signedIn' => false]);

    case 'hide':
    case 'show':
        if (!signedIn()) out(401, ['error' => 'signed-out']);
        $kind = $in['kind'] ?? '';
        $piece = $in['id'] ?? '';
        if (!okKind($kind) || !okPiece($piece)) out(400, ['error' => 'piece']);
        $h = hiddenList();
        $list = $h[$kind] ?? [];
        if ($a === 'hide') {
            if (!in_array($piece, $list, true)) {
                if (count($list) >= MAX_HIDDEN || (!isset($h[$kind]) && count($h) >= MAX_KINDS)) out(400, ['error' => 'full']);
                $list[] = $piece;
            }
        } else {
            $list = array_values(array_filter($list, function ($f) use ($piece) { return $f !== $piece; }));
        }
        if ($list) $h[$kind] = $list; else unset($h[$kind]);
        saveHidden($h);
        out(200, ['ok' => true, 'hidden' => $h ?: new stdClass()]);
}
out(404, ['error' => 'unknown']);
