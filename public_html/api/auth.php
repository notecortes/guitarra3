<?php
declare(strict_types=1);

/**
 * Extrae el token Bearer desde cabeceras HTTP o variable de entorno Apache.
 *
 * @return string|null Token plano o null si no está presente.
 */
function extractBearerToken(): ?string
{
    $header = $_SERVER['HTTP_AUTHORIZATION']
        ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
        ?? '';

    if ($header === '' && function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        if (is_array($headers)) {
            $header = $headers['Authorization'] ?? $headers['authorization'] ?? '';
        }
    }

    if (preg_match('/Bearer\s+([A-Za-z0-9\-_.]+)/i', (string) $header, $matches)) {
        return $matches[1];
    }

    return null;
}

/**
 * Emite y almacena un nuevo token aleatorio seguro con caducidad de 30 días.
 *
 * @param PDO $pdo Conexión activa.
 * @param int $userId ID del usuario autenticado.
 * @return string Token plano para devolver al cliente.
 */
function issueUserToken(PDO $pdo, int $userId): string
{
    $rawToken = bin2hex(random_bytes(32));
    $hash = hash_hmac('sha256', $rawToken, APP_SECRET);
    $expiresAt = date('Y-m-d H:i:s', strtotime('+30 days'));

    $stmt = $pdo->prepare(
        'INSERT INTO user_tokens (user_id, token_hash, expires_at) VALUES (:uid, :hash, :exp)'
    );
    $stmt->execute([
        'uid' => $userId,
        'hash' => $hash,
        'exp' => $expiresAt,
    ]);

    return $rawToken;
}

/**
 * Obtiene el usuario autenticado si existe un token válido, o null en modo invitado.
 *
 * @param PDO $pdo Conexión activa.
 * @return array<string, mixed>|null Registro de usuario sin hash de contraseña.
 */
function getAuthenticatedUser(PDO $pdo): ?array
{
    $token = extractBearerToken();
    if ($token === null) {
        return null;
    }

    $hash = hash_hmac('sha256', $token, APP_SECRET);
    $stmt = $pdo->prepare(
        'SELECT u.id, u.email, u.display_name, u.level, u.xp, u.streak_days, u.last_practice_date,
                u.left_handed_mode, u.daily_goal_minutes, u.preferred_tuning, u.tuner_a4_hz,
                u.wait_tolerance_cents, u.audio_latency_ms, u.free_explore_mode, u.created_at
         FROM user_tokens t
         INNER JOIN users u ON u.id = t.user_id
         WHERE t.token_hash = :hash AND t.expires_at > NOW()
         LIMIT 1'
    );
    $stmt->execute(['hash' => $hash]);
    $user = $stmt->fetch();

    if (!$user) {
        return null;
    }

    $user['id'] = (int) $user['id'];
    $user['level'] = (int) $user['level'];
    $user['xp'] = (int) $user['xp'];
    $user['streak_days'] = (int) $user['streak_days'];
    $user['left_handed_mode'] = (bool) $user['left_handed_mode'];
    $user['daily_goal_minutes'] = (int) $user['daily_goal_minutes'];
    $user['tuner_a4_hz'] = (float) $user['tuner_a4_hz'];
    $user['wait_tolerance_cents'] = (int) $user['wait_tolerance_cents'];
    $user['audio_latency_ms'] = (int) $user['audio_latency_ms'];
    $user['free_explore_mode'] = (bool) $user['free_explore_mode'];

    return $user;
}

/**
 * Exige autenticación válida o responde con HTTP 401.
 *
 * @param PDO $pdo Conexión activa.
 * @return array<string, mixed> Usuario autenticado.
 */
function requireAuthenticatedUser(PDO $pdo): array
{
    $user = getAuthenticatedUser($pdo);
    if ($user === null) {
        sendError('Autenticación requerida para esta operación.', 401);
    }
    return $user;
}

/**
 * Gestiona el registro de una nueva cuenta de alumno y devuelve token + perfil.
 *
 * @param PDO $pdo Conexión activa.
 * @return never
 */
function handleRegister(PDO $pdo): never
{
    $body = readJsonBody();
    $email = strtolower(trim((string) ($body['email'] ?? '')));
    $password = (string) ($body['password'] ?? '');
    $displayName = trim((string) ($body['display_name'] ?? 'Guitarrista'));

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        sendError('El correo electrónico no es válido.', 422);
    }
    if (strlen($password) < 6) {
        sendError('La contraseña debe tener al menos 6 caracteres.', 422);
    }
    if ($displayName === '') {
        $displayName = 'Guitarrista';
    }

    $check = $pdo->prepare('SELECT id FROM users WHERE email = :email');
    $check->execute(['email' => $email]);
    if ($check->fetch()) {
        sendError('Ya existe una cuenta registrada con ese correo.', 409);
    }

    $algo = defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_BCRYPT;
    $hash = password_hash($password, $algo);

    $insert = $pdo->prepare(
        'INSERT INTO users (email, display_name, password_hash) VALUES (:email, :name, :hash)'
    );
    $insert->execute([
        'email' => $email,
        'name' => mb_substr($displayName, 0, 80),
        'hash' => $hash,
    ]);

    $userId = (int) $pdo->lastInsertId();
    // Desbloquear automáticamente la lección 1 para nuevos usuarios
    $pdo->prepare(
        "INSERT IGNORE INTO user_lesson_progress (user_id, lesson_id, status) VALUES (:uid, 1, 'available')"
    )->execute(['uid' => $userId]);

    $token = issueUserToken($pdo, $userId);
    $_SERVER['HTTP_AUTHORIZATION'] = 'Bearer ' . $token;
    $user = getAuthenticatedUser($pdo);

    sendJson(['token' => $token, 'user' => $user], 201);
}

/**
 * Gestiona el inicio de sesión verificando contraseña y emitiendo token.
 *
 * @param PDO $pdo Conexión activa.
 * @return never
 */
function handleLogin(PDO $pdo): never
{
    $body = readJsonBody();
    $email = strtolower(trim((string) ($body['email'] ?? '')));
    $password = (string) ($body['password'] ?? '');

    if ($email === '' || $password === '') {
        sendError('Debes indicar correo y contraseña.', 422);
    }

    $stmt = $pdo->prepare('SELECT id, password_hash FROM users WHERE email = :email LIMIT 1');
    $stmt->execute(['email' => $email]);
    $row = $stmt->fetch();

    if (!$row || !password_verify($password, (string) $row['password_hash'])) {
        sendError('Credenciales incorrectas.', 401);
    }

    $token = issueUserToken($pdo, (int) $row['id']);
    $_SERVER['HTTP_AUTHORIZATION'] = 'Bearer ' . $token;
    $user = getAuthenticatedUser($pdo);

    sendJson(['token' => $token, 'user' => $user], 200);
}

/**
 * Revoca el token actual al cerrar sesión.
 *
 * @param PDO $pdo Conexión activa.
 * @return never
 */
function handleLogout(PDO $pdo): never
{
    $token = extractBearerToken();
    if ($token !== null) {
        $hash = hash_hmac('sha256', $token, APP_SECRET);
        $stmt = $pdo->prepare('DELETE FROM user_tokens WHERE token_hash = :hash');
        $stmt->execute(['hash' => $hash]);
    }
    sendJson(['ok' => true]);
}

/**
 * Actualiza preferencias del perfil del alumno (modo zurdos, afinación, meta diaria, calibración).
 *
 * @param PDO $pdo Conexión activa.
 * @return never
 */
function handleUpdateProfile(PDO $pdo): never
{
    $user = requireAuthenticatedUser($pdo);
    $body = readJsonBody();

    $allowedTunings = [
        'Standard E', 'Eb Standard', 'D Standard', 'C Standard',
        'Drop D', 'Drop C', 'Open D', 'Open G'
    ];

    $leftHanded = isset($body['left_handed_mode']) ? (int) (bool) $body['left_handed_mode'] : (int) $user['left_handed_mode'];
    $dailyGoal = isset($body['daily_goal_minutes']) ? max(5, min(120, (int) $body['daily_goal_minutes'])) : (int) $user['daily_goal_minutes'];
    $tuning = isset($body['preferred_tuning']) && in_array($body['preferred_tuning'], $allowedTunings, true)
        ? (string) $body['preferred_tuning']
        : (string) $user['preferred_tuning'];
    $a4Hz = isset($body['tuner_a4_hz']) ? max(430.0, min(450.0, (float) $body['tuner_a4_hz'])) : (float) $user['tuner_a4_hz'];
    $tolerance = isset($body['wait_tolerance_cents']) ? max(15, min(60, (int) $body['wait_tolerance_cents'])) : (int) $user['wait_tolerance_cents'];
    $latency = isset($body['audio_latency_ms']) ? max(-250, min(250, (int) $body['audio_latency_ms'])) : (int) $user['audio_latency_ms'];
    $freeExplore = isset($body['free_explore_mode']) ? (int) (bool) $body['free_explore_mode'] : (int) $user['free_explore_mode'];
    $displayName = isset($body['display_name']) && trim((string) $body['display_name']) !== ''
        ? mb_substr(trim((string) $body['display_name']), 0, 80)
        : (string) $user['display_name'];

    $stmt = $pdo->prepare(
        'UPDATE users SET display_name = :name, left_handed_mode = :lh, daily_goal_minutes = :dg,
         preferred_tuning = :tun, tuner_a4_hz = :a4, wait_tolerance_cents = :tol,
         audio_latency_ms = :lat, free_explore_mode = :fe WHERE id = :id'
    );
    $stmt->execute([
        'name' => $displayName,
        'lh' => $leftHanded,
        'dg' => $dailyGoal,
        'tun' => $tuning,
        'a4' => $a4Hz,
        'tol' => $tolerance,
        'lat' => $latency,
        'fe' => $freeExplore,
        'id' => $user['id'],
    ]);

    $updated = getAuthenticatedUser($pdo);
    sendJson(['user' => $updated]);
}
