<?php
declare(strict_types=1);

/**
 * Genera una rutina diaria equilibrada (20% Calentamiento+SRS, 30% Lección, 50% Repertorio).
 *
 * @param PDO $pdo Conexión activa.
 * @param array<string, mixed>|null $user Usuario autenticado o null.
 * @return never
 */
function generateDailyRoutine(PDO $pdo, ?array $user): never
{
    $minutes = max(10, min(90, (int) ($_GET['minutes'] ?? ($user['daily_goal_minutes'] ?? 20))));
    $genre = (string) ($_GET['genre'] ?? 'all');

    $warmupMin = max(2, (int) round($minutes * 0.20));
    $lessonMin = max(3, (int) round($minutes * 0.30));
    $songMin = max(5, $minutes - $warmupMin - $lessonMin);

    $srsDue = [];
    $targetLesson = null;
    $userLevel = $user ? min(4, (int) $user['level']) : 0;

    if ($user !== null) {
        $srsStmt = $pdo->prepare(
            'SELECT id, item_type, item_ref, label, interval_days, last_score, next_review_at
             FROM srs_review_items
             WHERE user_id = :uid AND next_review_at <= NOW()
             ORDER BY next_review_at ASC
             LIMIT 3'
        );
        $srsStmt->execute(['uid' => $user['id']]);
        $srsDue = $srsStmt->fetchAll();

        $lesStmt = $pdo->prepare(
            "SELECT l.id, l.title, l.bpm_default, m.level
             FROM lessons l
             INNER JOIN modules m ON m.id = l.module_id
             LEFT JOIN user_lesson_progress p ON p.lesson_id = l.id AND p.user_id = :uid
             WHERE p.status IS NULL OR p.status IN ('available', 'in_progress')
             ORDER BY l.order_index ASC
             LIMIT 1"
        );
        $lesStmt->execute(['uid' => $user['id']]);
        $targetLesson = $lesStmt->fetch();
    }

    if (!$targetLesson) {
        $targetLesson = $pdo->query('SELECT l.id, l.title, l.bpm_default, m.level FROM lessons l INNER JOIN modules m ON m.id = l.module_id ORDER BY l.order_index ASC LIMIT 1')->fetch();
    }

    $songLevel = $targetLesson ? min(4, (int) $targetLesson['level']) : $userLevel;
    $songParams = ['lvl' => $songLevel];
    $genreSql = '';
    if (in_array($genre, ['rock', 'indie_uk', 'indie_es'], true)) {
        $genreSql = 'AND s.genre = :genre';
        $songParams['genre'] = $genre;
    }

    $songSql = "SELECT s.id, s.title, s.artist, s.genre, s.difficulty_level, s.bpm, s.tuning
                FROM songs s
                WHERE s.is_custom = 0 AND s.difficulty_level = :lvl {$genreSql}
                ORDER BY RAND()
                LIMIT 1";
    $sStmt = $pdo->prepare($songSql);
    $sStmt->execute($songParams);
    $song = $sStmt->fetch();

    sendJson([
        'routine' => [
            'total_minutes' => $minutes,
            'blocks' => [
                [
                    'id' => 'warmup',
                    'title' => 'Calentamiento + Repaso SRS',
                    'minutes' => $warmupMin,
                    'percentage' => 20,
                    'exercise' => 'Araña 1-2-3-4 / Púa alterna + Repaso espaciado',
                    'srs_items' => $srsDue,
                ],
                [
                    'id' => 'lesson',
                    'title' => 'Técnica / Lección Activa',
                    'minutes' => $lessonMin,
                    'percentage' => 30,
                    'lesson' => $targetLesson,
                ],
                [
                    'id' => 'repertoire',
                    'title' => 'Repertorio Aplicado',
                    'minutes' => $songMin,
                    'percentage' => 50,
                    'song' => $song,
                ],
            ],
        ],
    ]);
}

/**
 * Registra una sesión de práctica diaria completada, suma XP y actualiza racha.
 *
 * @param PDO $pdo Conexión activa.
 * @return never
 */
function savePracticeSession(PDO $pdo): never
{
    $user = requireAuthenticatedUser($pdo);
    $body = readJsonBody();

    $durationSec = max(30, min(14400, (int) ($body['duration_seconds'] ?? 600)));
    $xp = max(10, (int) round(($durationSec / 60.0) * 10));

    $stmt = $pdo->prepare(
        'INSERT INTO practice_sessions (user_id, session_date, duration_seconds, xp_earned, routine_config_json, completed_blocks_json)
         VALUES (:uid, CURDATE(), :dur, :xp, :cfg, :blocks)'
    );
    $stmt->execute([
        'uid' => $user['id'],
        'dur' => $durationSec,
        'xp' => $xp,
        'cfg' => json_encode($body['routine_config'] ?? [], JSON_UNESCAPED_UNICODE),
        'blocks' => json_encode($body['completed_blocks'] ?? [], JSON_UNESCAPED_UNICODE),
    ]);

    $stats = awardXpAndUpdateStreak($pdo, (int) $user['id'], $xp);
    sendJson(['xp_gained' => $xp, 'user_stats' => $stats], 201);
}

/**
 * Lista los repasos SRS pendientes del usuario autenticado.
 *
 * @param PDO $pdo Conexión activa.
 * @return never
 */
function listDueSrsItems(PDO $pdo): never
{
    $user = requireAuthenticatedUser($pdo);
    $stmt = $pdo->prepare(
        'SELECT id, item_type, item_ref, label, ease_factor, interval_days, repetitions, last_score, next_review_at
         FROM srs_review_items
         WHERE user_id = :uid
         ORDER BY next_review_at ASC
         LIMIT 30'
    );
    $stmt->execute(['uid' => $user['id']]);
    sendJson(['items' => $stmt->fetchAll()]);
}

/**
 * Actualiza un ítem SRS tras su repaso aplicando el algoritmo SM-2.
 *
 * @param PDO $pdo Conexión activa.
 * @return never
 */
function submitSrsReview(PDO $pdo): never
{
    $user = requireAuthenticatedUser($pdo);
    $body = readJsonBody();
    $itemId = (int) ($body['item_id'] ?? 0);
    $scorePct = max(0.0, min(100.0, (float) ($body['score_pct'] ?? 80)));

    $stmt = $pdo->prepare('SELECT * FROM srs_review_items WHERE id = :id AND user_id = :uid');
    $stmt->execute(['id' => $itemId, 'uid' => $user['id']]);
    $item = $stmt->fetch();

    if (!$item) {
        sendError('Elemento SRS no encontrado.', 404);
    }

    $next = computeSm2Schedule((float) $item['ease_factor'], (int) $item['interval_days'], (int) $item['repetitions'], $scorePct);
    $upd = $pdo->prepare(
        'UPDATE srs_review_items SET ease_factor = :ef, interval_days = :iv, repetitions = :rep, last_score = :sc, next_review_at = :nr WHERE id = :id'
    );
    $upd->execute([
        'ef' => $next['ease_factor'],
        'iv' => $next['interval_days'],
        'rep' => $next['repetitions'],
        'sc' => $scorePct,
        'nr' => $next['next_review_at'],
        'id' => $itemId,
    ]);

    $stats = awardXpAndUpdateStreak($pdo, (int) $user['id'], 15);
    sendJson(['updated' => $next, 'xp_gained' => 15, 'user_stats' => $stats]);
}

/**
 * Devuelve estadísticas completas del panel principal (XP, racha, lecciones completadas, últimas sesiones).
 *
 * @param PDO $pdo Conexión activa.
 * @return never
 */
function getDashboardStats(PDO $pdo): never
{
    $user = requireAuthenticatedUser($pdo);
    $uid = (int) $user['id'];

    $lessonsDone = (int) $pdo->query("SELECT COUNT(*) FROM user_lesson_progress WHERE user_id = {$uid} AND status IN ('completed','mastered')")->fetchColumn();
    $songsPracticed = (int) $pdo->query("SELECT COUNT(*) FROM user_song_mastery WHERE user_id = {$uid}")->fetchColumn();
    $totalPracticeSec = (int) $pdo->query("SELECT COALESCE(SUM(practice_seconds), 0) FROM user_song_mastery WHERE user_id = {$uid}")->fetchColumn();
    $dueSrsCount = (int) $pdo->query("SELECT COUNT(*) FROM srs_review_items WHERE user_id = {$uid} AND next_review_at <= NOW()")->fetchColumn();

    $sessStmt = $pdo->prepare(
        'SELECT session_date, SUM(duration_seconds) AS seconds, SUM(xp_earned) AS xp
         FROM practice_sessions
         WHERE user_id = :uid AND session_date >= DATE_SUB(CURDATE(), INTERVAL 14 DAY)
         GROUP BY session_date
         ORDER BY session_date ASC'
    );
    $sessStmt->execute(['uid' => $uid]);

    $lessonsTotal = max(72, (int) $pdo->query('SELECT COUNT(*) FROM lessons')->fetchColumn());

    sendJson([
        'user' => $user,
        'summary' => [
            'lessons_completed' => $lessonsDone,
            'lessons_total' => $lessonsTotal,
            'songs_practiced' => $songsPracticed,
            'songs_total' => 200,
            'total_practice_minutes' => (int) round($totalPracticeSec / 60),
            'due_srs_count' => $dueSrsCount,
        ],
        'recent_activity' => $sessStmt->fetchAll(),
    ]);
}
