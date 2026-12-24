<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/controllers/CurriculumController.php';
require_once __DIR__ . '/controllers/SongsController.php';
require_once __DIR__ . '/controllers/ProgressController.php';
require_once __DIR__ . '/controllers/ChordChangesController.php';
require_once __DIR__ . '/controllers/RoutineSrsController.php';
require_once __DIR__ . '/controllers/Mp3JobsController.php';

/**
 * Normaliza la ruta relativa bajo /api/ soportando despliegue tanto en raíz como en subdirectorio.
 *
 * @return string Ruta limpia sin barras inicial ni final.
 */
function resolveApiRoute(): string
{
    if (isset($_GET['route'])) {
        return trim((string) $_GET['route'], '/');
    }

    $uriPath = (string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
    $pos = strpos($uriPath, '/api/');
    if ($pos !== false) {
        return trim(substr($uriPath, $pos + 5), '/');
    }

    return '';
}

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$route = resolveApiRoute();

if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

try {
    $pdo = getDatabaseConnection();
} catch (Throwable $e) {
    if ($route === 'health') {
        sendJson(['ok' => false, 'db' => 'unavailable', 'error' => APP_ENV === 'local' ? $e->getMessage() : 'db_error'], 503);
    }
    sendError('Base de datos no disponible en este momento.', 503);
}

$user = getAuthenticatedUser($pdo);

// Enrutador explícito REST
if ($method === 'GET' && $route === 'health') {
    $count = (int) $pdo->query('SELECT COUNT(*) FROM songs')->fetchColumn();
    sendJson(['ok' => true, 'db' => 'connected', 'songs_count' => $count]);
}

if ($method === 'POST' && $route === 'auth/register') {
    handleRegister($pdo);
}
if ($method === 'POST' && $route === 'auth/login') {
    handleLogin($pdo);
}
if ($method === 'POST' && $route === 'auth/logout') {
    handleLogout($pdo);
}
if ($method === 'GET' && $route === 'auth/me') {
    sendJson(['user' => requireAuthenticatedUser($pdo)]);
}
if (($method === 'PATCH' || $method === 'PUT') && $route === 'auth/profile') {
    handleUpdateProfile($pdo);
}

if ($method === 'GET' && $route === 'curriculum') {
    listCurriculum($pdo, $user);
}
if ($method === 'GET' && preg_match('#^lessons/(\d+)$#', $route, $m)) {
    getLessonDetail($pdo, (int) $m[1], $user);
}
if ($method === 'POST' && preg_match('#^lessons/(\d+)/progress$#', $route, $m)) {
    saveLessonProgress($pdo, (int) $m[1]);
}

if ($method === 'GET' && $route === 'songs') {
    listSongs($pdo, $user);
}
if ($method === 'POST' && $route === 'songs') {
    createCustomSong($pdo);
}
if ($method === 'GET' && preg_match('#^songs/(\d+)$#', $route, $m)) {
    getSongDetail($pdo, (int) $m[1], $user);
}
if ($method === 'POST' && preg_match('#^songs/(\d+)/mastery$#', $route, $m)) {
    saveSongMastery($pdo, (int) $m[1]);
}

if ($method === 'GET' && $route === 'chord-changes') {
    listChordChanges($pdo);
}
if ($method === 'POST' && $route === 'chord-changes') {
    saveChordChangeRecord($pdo);
}

if ($method === 'GET' && $route === 'routine/generate') {
    generateDailyRoutine($pdo, $user);
}
if ($method === 'POST' && $route === 'practice-sessions') {
    savePracticeSession($pdo);
}
if ($method === 'GET' && $route === 'srs/due') {
    listDueSrsItems($pdo);
}
if ($method === 'POST' && $route === 'srs/review') {
    submitSrsReview($pdo);
}
if ($method === 'GET' && $route === 'stats/dashboard') {
    getDashboardStats($pdo);
}

if ($method === 'POST' && $route === 'mp3-jobs') {
    createMp3Job($pdo);
}
if ($method === 'GET' && $route === 'mp3-jobs') {
    listMp3Jobs($pdo);
}
if ($method === 'GET' && preg_match('#^mp3-jobs/(\d+)$#', $route, $m)) {
    getMp3Job($pdo, (int) $m[1]);
}
if ($method === 'POST' && $route === 'webhooks/mp3') {
    handleMp3Webhook($pdo);
}

sendError("Ruta de API no encontrada: {$method} /{$route}", 404);
