<?php
declare(strict_types=1);

/**
 * Envía una respuesta JSON estandarizada y finaliza la ejecución.
 *
 * @param mixed $data Carga útil a serializar.
 * @param int $statusCode Código HTTP de respuesta.
 * @return never
 */
function sendJson(mixed $data, int $statusCode = 200): never
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/**
 * Envía una respuesta de error JSON uniforme.
 *
 * @param string $message Descripción clara del error.
 * @param int $statusCode Código HTTP asociado.
 * @param array<string, mixed> $extra Metadatos adicionales opcionales.
 * @return never
 */
function sendError(string $message, int $statusCode = 400, array $extra = []): never
{
    $payload = array_merge(['error' => true, 'message' => $message], $extra);
    sendJson($payload, $statusCode);
}

/**
 * Lee y decodifica el cuerpo JSON de la petición entrante.
 *
 * @return array<string, mixed> Datos decodificados como array asociativo.
 */
function readJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }

    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        sendError('El cuerpo JSON no es válido.', 400);
    }

    return $decoded;
}

/**
 * Decodifica una columna JSON de forma segura evitando errores por nulos.
 *
 * @param mixed $value Cadena JSON o valor ya decodificado.
 * @return mixed Valor decodificado o null.
 */
function decodeJsonField(mixed $value): mixed
{
    if ($value === null || $value === '') {
        return null;
    }
    if (is_array($value)) {
        return $value;
    }
    return json_decode((string) $value, true);
}

/**
 * Calcula el nivel del alumno a partir de su XP acumulado.
 *
 * @param int $xp Puntos de experiencia totales.
 * @return int Nivel calculado (0..N).
 */
function calculateLevelFromXp(int $xp): int
{
    if ($xp <= 0) {
        return 0;
    }
    return (int) floor(sqrt($xp / 120));
}

/**
 * Suma XP, recalcula nivel y actualiza la racha diaria de práctica de un usuario.
 *
 * @param PDO $pdo Conexión activa a la base de datos.
 * @param int $userId Identificador del usuario.
 * @param int $xpDelta Puntos de experiencia a añadir.
 * @return array<string, int|string|null> Resumen actualizado de nivel, xp y racha.
 */
function awardXpAndUpdateStreak(PDO $pdo, int $userId, int $xpDelta): array
{
    $stmt = $pdo->prepare('SELECT xp, streak_days, last_practice_date FROM users WHERE id = :id');
    $stmt->execute(['id' => $userId]);
    $user = $stmt->fetch();
    if (!$user) {
        return ['xp' => 0, 'level' => 0, 'streak_days' => 0];
    }

    $today = date('Y-m-d');
    $yesterday = date('Y-m-d', strtotime('-1 day'));
    $lastDate = $user['last_practice_date'];
    $streak = (int) $user['streak_days'];

    if ($lastDate === $today) {
        // Mismo día: conservar racha actual (mínimo 1)
        $streak = max(1, $streak);
    } elseif ($lastDate === $yesterday) {
        $streak += 1;
    } else {
        $streak = 1;
    }

    $newXp = max(0, (int) $user['xp'] + max(0, $xpDelta));
    $newLevel = calculateLevelFromXp($newXp);

    $update = $pdo->prepare(
        'UPDATE users SET xp = :xp, level = :lvl, streak_days = :streak, last_practice_date = :today WHERE id = :id'
    );
    $update->execute([
        'xp' => $newXp,
        'lvl' => $newLevel,
        'streak' => $streak,
        'today' => $today,
        'id' => $userId,
    ]);

    return [
        'xp' => $newXp,
        'level' => $newLevel,
        'streak_days' => $streak,
    ];
}

/**
 * Calcula la siguiente fecha e intervalo de repetición espaciada (algoritmo SM-2 adaptado).
 *
 * @param float $easeFactor Factor de facilidad previo (>= 1.3).
 * @param int $intervalDays Intervalo previo en días.
 * @param int $repetitions Repeticiones exitosas consecutivas.
 * @param float $scorePct Puntuación obtenida en porcentaje (0..100).
 * @return array{ease_factor: float, interval_days: int, repetitions: int, next_review_at: string}
 */
function computeSm2Schedule(float $easeFactor, int $intervalDays, int $repetitions, float $scorePct): array
{
    // Convertir porcentaje 0..100 a calidad SM-2 (0..5)
    if ($scorePct >= 95) {
        $quality = 5;
    } elseif ($scorePct >= 85) {
        $quality = 4;
    } elseif ($scorePct >= 75) {
        $quality = 3;
    } elseif ($scorePct >= 60) {
        $quality = 2;
    } else {
        $quality = 1;
    }

    if ($quality < 3) {
        $newReps = 0;
        $newInterval = $scorePct < 60 ? 1 : 2;
    } else {
        $newReps = $repetitions + 1;
        if ($newReps === 1) {
            $newInterval = 1;
        } elseif ($newReps === 2) {
            $newInterval = 4;
        } else {
            $newInterval = max(1, (int) round($intervalDays * $easeFactor));
        }
    }

    $newEase = $easeFactor + (0.1 - (5 - $quality) * (0.08 + (5 - $quality) * 0.02));
    $newEase = max(1.30, round($newEase, 2));
    $nextReview = date('Y-m-d H:i:s', strtotime("+{$newInterval} days"));

    return [
        'ease_factor' => $newEase,
        'interval_days' => $newInterval,
        'repetitions' => $newReps,
        'next_review_at' => $nextReview,
    ];
}

/**
 * Inserta o actualiza un ítem problemático en la cola de repetición espaciada (SRS).
 *
 * @param PDO $pdo Conexión activa a MySQL.
 * @param int $userId ID del alumno.
 * @param string $itemType Tipo: lesson, song_bar o chord_change.
 * @param string $itemRef Referencia única estable del ítem.
 * @param string $label Etiqueta legible para mostrar en rutina.
 * @param float $scorePct Puntuación actual (0..100).
 * @return void
 */
function upsertSrsItem(PDO $pdo, int $userId, string $itemType, string $itemRef, string $label, float $scorePct): void
{
    $select = $pdo->prepare(
        'SELECT id, ease_factor, interval_days, repetitions FROM srs_review_items WHERE user_id = :uid AND item_type = :type AND item_ref = :ref'
    );
    $select->execute(['uid' => $userId, 'type' => $itemType, 'ref' => $itemRef]);
    $existing = $select->fetch();

    $ease = $existing ? (float) $existing['ease_factor'] : 2.50;
    $interval = $existing ? (int) $existing['interval_days'] : 1;
    $reps = $existing ? (int) $existing['repetitions'] : 0;

    $next = computeSm2Schedule($ease, $interval, $reps, $scorePct);

    if ($existing) {
        $upd = $pdo->prepare(
            'UPDATE srs_review_items SET label = :label, ease_factor = :ef, interval_days = :iv, repetitions = :rep, last_score = :sc, next_review_at = :nr WHERE id = :id'
        );
        $upd->execute([
            'label' => $label,
            'ef' => $next['ease_factor'],
            'iv' => $next['interval_days'],
            'rep' => $next['repetitions'],
            'sc' => $scorePct,
            'nr' => $next['next_review_at'],
            'id' => $existing['id'],
        ]);
        return;
    }

    $ins = $pdo->prepare(
        'INSERT INTO srs_review_items (user_id, item_type, item_ref, label, ease_factor, interval_days, repetitions, last_score, next_review_at)
         VALUES (:uid, :type, :ref, :label, :ef, :iv, :rep, :sc, :nr)'
    );
    $ins->execute([
        'uid' => $userId,
        'type' => $itemType,
        'ref' => $itemRef,
        'label' => $label,
        'ef' => $next['ease_factor'],
        'iv' => $next['interval_days'],
        'rep' => $next['repetitions'],
        'sc' => $scorePct,
        'nr' => $next['next_review_at'],
    ]);
}
