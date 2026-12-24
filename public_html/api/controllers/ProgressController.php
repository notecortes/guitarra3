<?php
declare(strict_types=1);

/**
 * Registra un intento de lección, otorga XP, actualiza racha, desbloquea siguiente lección y alimenta SRS.
 *
 * @param PDO $pdo Conexión activa.
 * @param int $lessonId ID de la lección practicada.
 * @return never
 */
function saveLessonProgress(PDO $pdo, int $lessonId): never
{
    $user = requireAuthenticatedUser($pdo);
    $body = readJsonBody();

    $accuracy = max(0.0, min(100.0, (float) ($body['accuracy'] ?? 0)));
    $durationSec = max(0, min(7200, (int) ($body['duration_seconds'] ?? 60)));

    $lessonStmt = $pdo->prepare('SELECT id, title FROM lessons WHERE id = :id LIMIT 1');
    $lessonStmt->execute(['id' => $lessonId]);
    $lesson = $lessonStmt->fetch();
    if (!$lesson) {
        sendError('Lección no encontrada.', 404);
    }

    $prevStmt = $pdo->prepare('SELECT status, best_accuracy, attempts_count FROM user_lesson_progress WHERE user_id = :uid AND lesson_id = :lid');
    $prevStmt->execute(['uid' => $user['id'], 'lid' => $lessonId]);
    $prev = $prevStmt->fetch();

    $bestAcc = $prev ? max((float) $prev['best_accuracy'], $accuracy) : $accuracy;
    $attempts = $prev ? ((int) $prev['attempts_count'] + 1) : 1;

    if ($accuracy >= 95.0) {
        $status = 'mastered';
    } elseif ($accuracy >= 80.0 || ($prev && in_array($prev['status'], ['completed', 'mastered'], true))) {
        $status = 'completed';
    } else {
        $status = 'in_progress';
    }

    $nextReview = date('Y-m-d H:i:s', strtotime($accuracy >= 85.0 ? '+5 days' : '+1 day'));

    $upsert = $pdo->prepare(
        'INSERT INTO user_lesson_progress (user_id, lesson_id, status, best_accuracy, attempts_count, last_practiced_at, next_review_at)
         VALUES (:uid, :lid, :st, :acc, :att, NOW(), :nr)
         ON DUPLICATE KEY UPDATE status = VALUES(status), best_accuracy = VALUES(best_accuracy),
         attempts_count = VALUES(attempts_count), last_practiced_at = NOW(), next_review_at = VALUES(next_review_at)'
    );
    $upsert->execute([
        'uid' => $user['id'],
        'lid' => $lessonId,
        'st' => $status,
        'acc' => $bestAcc,
        'att' => $attempts,
        'nr' => $nextReview,
    ]);

    // Si completó con >= 80%, asegurar que la siguiente lección quede disponible
    if ($accuracy >= 80.0) {
        $nextId = $lessonId + 1;
        $chkNext = $pdo->prepare('SELECT id FROM lessons WHERE id = :id');
        $chkNext->execute(['id' => $nextId]);
        if ($chkNext->fetch()) {
            $pdo->prepare(
                "INSERT IGNORE INTO user_lesson_progress (user_id, lesson_id, status) VALUES (:uid, :lid, 'available')"
            )->execute(['uid' => $user['id'], 'lid' => $nextId]);
        }
    }

    // Si tuvo menos de 85%, añadir a cola SRS para repaso espaciado
    if ($accuracy < 85.0) {
        upsertSrsItem($pdo, (int) $user['id'], 'lesson', 'lesson:' . $lessonId, 'Lección: ' . $lesson['title'], $accuracy);
    }

    $xpGain = (int) round(($durationSec / 60.0) * 10) + ($accuracy >= 80.0 && (!$prev || $prev['status'] === 'available' || $prev['status'] === 'in_progress') ? 50 : 0);
    $stats = awardXpAndUpdateStreak($pdo, (int) $user['id'], max(10, $xpGain));

    sendJson([
        'progress' => [
            'lesson_id' => $lessonId,
            'status' => $status,
            'best_accuracy' => $bestAcc,
            'attempts_count' => $attempts,
            'next_review_at' => $nextReview,
        ],
        'xp_gained' => max(10, $xpGain),
        'user_stats' => $stats,
    ]);
}

/**
 * Guarda progreso de maestría en una canción, bucles A-B guardados y compases débiles para SRS.
 *
 * @param PDO $pdo Conexión activa.
 * @param int $songId ID de la canción.
 * @return never
 */
function saveSongMastery(PDO $pdo, int $songId): never
{
    $user = requireAuthenticatedUser($pdo);
    $body = readJsonBody();

    $songStmt = $pdo->prepare('SELECT id, title FROM songs WHERE id = :id LIMIT 1');
    $songStmt->execute(['id' => $songId]);
    $song = $songStmt->fetch();
    if (!$song) {
        sendError('Canción no encontrada.', 404);
    }

    $speedPct = max(0, min(125, (int) ($body['max_speed_pct'] ?? 100)));
    $accPct = max(0.0, min(100.0, (float) ($body['accuracy_pct'] ?? 0)));
    $tier = in_array(($body['tier'] ?? 'standard'), ['basic', 'standard', 'full'], true) ? (string) $body['tier'] : 'standard';
    $addSeconds = max(0, min(7200, (int) ($body['practice_seconds'] ?? 0)));

    $prevStmt = $pdo->prepare('SELECT * FROM user_song_mastery WHERE user_id = :uid AND song_id = :sid');
    $prevStmt->execute(['uid' => $user['id'], 'sid' => $songId]);
    $prev = $prevStmt->fetch();

    $newSpeed = $prev ? max((int) $prev['max_speed_pct'], $speedPct) : $speedPct;
    $newAcc = $prev ? max((float) $prev['best_accuracy_pct'], $accPct) : $accPct;
    $totalSeconds = ($prev ? (int) $prev['practice_seconds'] : 0) + $addSeconds;
    $savedLoops = array_key_exists('saved_loops_json', $body)
        ? json_encode($body['saved_loops_json'], JSON_UNESCAPED_UNICODE)
        : ($prev ? $prev['saved_loops_json'] : '[]');
    $weakBars = array_key_exists('weak_bars', $body)
        ? $body['weak_bars']
        : ($prev ? (decodeJsonField($prev['weak_bars_json']) ?? []) : []);
    $isFav = array_key_exists('is_favorite', $body)
        ? (int) (bool) $body['is_favorite']
        : ($prev ? (int) $prev['is_favorite'] : 0);

    $upsert = $pdo->prepare(
        'INSERT INTO user_song_mastery (user_id, song_id, max_speed_pct, best_accuracy_pct, current_tier, practice_seconds, saved_loops_json, weak_bars_json, is_favorite, last_played_at)
         VALUES (:uid, :sid, :spd, :acc, :tier, :sec, :loops, :weak, :fav, NOW())
         ON DUPLICATE KEY UPDATE max_speed_pct = VALUES(max_speed_pct), best_accuracy_pct = VALUES(best_accuracy_pct),
         current_tier = VALUES(current_tier), practice_seconds = VALUES(practice_seconds),
         saved_loops_json = VALUES(saved_loops_json), weak_bars_json = VALUES(weak_bars_json),
         is_favorite = VALUES(is_favorite), last_played_at = NOW()'
    );
    $upsert->execute([
        'uid' => $user['id'],
        'sid' => $songId,
        'spd' => $newSpeed,
        'acc' => $newAcc,
        'tier' => $tier,
        'sec' => $totalSeconds,
        'loops' => $savedLoops,
        'weak' => json_encode($weakBars, JSON_UNESCAPED_UNICODE),
        'fav' => $isFav,
    ]);

    // Registrar compases débiles en SRS si existen
    if (is_array($weakBars)) {
        foreach (array_slice($weakBars, 0, 5) as $barNum) {
            $barInt = (int) $barNum;
            if ($barInt > 0) {
                upsertSrsItem(
                    $pdo,
                    (int) $user['id'],
                    'song_bar',
                    "song:{$songId}:bar:{$barInt}",
                    "{$song['title']} (Compás {$barInt})",
                    min(70.0, $accPct)
                );
            }
        }
    }

    $xpGain = (int) round(($addSeconds / 60.0) * 10);
    if ($speedPct >= 100 && $accPct >= 90 && (!$prev || (int) $prev['max_speed_pct'] < 100)) {
        $xpGain += 100;
    }
    $stats = $xpGain > 0 ? awardXpAndUpdateStreak($pdo, (int) $user['id'], $xpGain) : null;

    sendJson([
        'mastery' => [
            'song_id' => $songId,
            'max_speed_pct' => $newSpeed,
            'best_accuracy_pct' => $newAcc,
            'current_tier' => $tier,
            'practice_seconds' => $totalSeconds,
            'saved_loops_json' => decodeJsonField($savedLoops),
            'weak_bars_json' => $weakBars,
            'is_favorite' => (bool) $isFav,
        ],
        'xp_gained' => $xpGain,
        'user_stats' => $stats,
    ]);
}
