<?php
declare(strict_types=1);

/**
 * Devuelve los 6 módulos y las 42 lecciones junto con el progreso del alumno (o vista abierta si es invitado).
 *
 * @param PDO $pdo Conexión activa.
 * @param array<string, mixed>|null $user Usuario autenticado o null.
 * @return never
 */
function listCurriculum(PDO $pdo, ?array $user): never
{
    $modules = $pdo->query('SELECT id, order_index, slug, title, level, description, badge_name FROM modules ORDER BY order_index ASC')->fetchAll();
    $lessons = $pdo->query('SELECT id, module_id, order_index, slug, title, bpm_default, estimated_minutes, tone_preset_json FROM lessons ORDER BY order_index ASC')->fetchAll();

    $progressByLesson = [];
    if ($user !== null) {
        $stmt = $pdo->prepare('SELECT lesson_id, status, best_accuracy, attempts_count, last_practiced_at, next_review_at FROM user_lesson_progress WHERE user_id = :uid');
        $stmt->execute(['uid' => $user['id']]);
        foreach ($stmt->fetchAll() as $row) {
            $progressByLesson[(int) $row['lesson_id']] = $row;
        }
    }

    // Obtener número de canciones desbloqueadas por lección
    $countRows = $pdo->query('SELECT lesson_id, COUNT(*) AS cnt FROM lesson_unlocked_songs GROUP BY lesson_id')->fetchAll();
    $unlockCounts = [];
    foreach ($countRows as $c) {
        $unlockCounts[(int) $c['lesson_id']] = (int) $c['cnt'];
    }

    $lessonsByModule = [];
    foreach ($lessons as $lesson) {
        $lid = (int) $lesson['id'];
        $prog = $progressByLesson[$lid] ?? null;
        $status = $prog ? (string) $prog['status'] : ($lid === 1 || ($user !== null && $user['free_explore_mode']) ? 'available' : 'available');
        $lessonsByModule[(int) $lesson['module_id']][] = [
            'id' => $lid,
            'module_id' => (int) $lesson['module_id'],
            'order_index' => (int) $lesson['order_index'],
            'slug' => $lesson['slug'],
            'title' => $lesson['title'],
            'bpm_default' => (int) $lesson['bpm_default'],
            'estimated_minutes' => (int) $lesson['estimated_minutes'],
            'tone_preset_json' => decodeJsonField($lesson['tone_preset_json']),
            'unlocked_songs_count' => $unlockCounts[$lid] ?? 0,
            'progress' => [
                'status' => $status,
                'best_accuracy' => $prog ? (float) $prog['best_accuracy'] : 0.0,
                'attempts_count' => $prog ? (int) $prog['attempts_count'] : 0,
                'last_practiced_at' => $prog['last_practiced_at'] ?? null,
                'next_review_at' => $prog['next_review_at'] ?? null,
            ],
        ];
    }

    foreach ($modules as &$mod) {
        $mid = (int) $mod['id'];
        $mod['id'] = $mid;
        $mod['order_index'] = (int) $mod['order_index'];
        $mod['level'] = (int) $mod['level'];
        $mod['lessons'] = $lessonsByModule[$mid] ?? [];
    }

    sendJson(['modules' => $modules]);
}

/**
 * Devuelve el contenido completo de una lección (Markdown, ejercicio mástil y canciones desbloqueadas).
 *
 * @param PDO $pdo Conexión activa.
 * @param int $lessonId Identificador de lección.
 * @param array<string, mixed>|null $user Usuario autenticado o null.
 * @return never
 */
function getLessonDetail(PDO $pdo, int $lessonId, ?array $user): never
{
    $stmt = $pdo->prepare('SELECT * FROM lessons WHERE id = :id LIMIT 1');
    $stmt->execute(['id' => $lessonId]);
    $lesson = $stmt->fetch();

    if (!$lesson) {
        sendError('Lección no encontrada.', 404);
    }

    $songsStmt = $pdo->prepare(
        'SELECT s.id, s.title, s.artist, s.genre, s.difficulty_level, s.bpm, s.tuning, s.capo_fret
         FROM lesson_unlocked_songs lus
         INNER JOIN songs s ON s.id = lus.song_id
         WHERE lus.lesson_id = :lid
         ORDER BY s.id ASC'
    );
    $songsStmt->execute(['lid' => $lessonId]);

    $progress = ['status' => 'available', 'best_accuracy' => 0.0, 'attempts_count' => 0];
    if ($user !== null) {
        $pStmt = $pdo->prepare('SELECT status, best_accuracy, attempts_count, last_practiced_at, next_review_at FROM user_lesson_progress WHERE user_id = :uid AND lesson_id = :lid');
        $pStmt->execute(['uid' => $user['id'], 'lid' => $lessonId]);
        $row = $pStmt->fetch();
        if ($row) {
            $progress = [
                'status' => $row['status'],
                'best_accuracy' => (float) $row['best_accuracy'],
                'attempts_count' => (int) $row['attempts_count'],
                'last_practiced_at' => $row['last_practiced_at'],
                'next_review_at' => $row['next_review_at'],
            ];
        }
    }

    sendJson([
        'lesson' => [
            'id' => (int) $lesson['id'],
            'module_id' => (int) $lesson['module_id'],
            'order_index' => (int) $lesson['order_index'],
            'slug' => $lesson['slug'],
            'title' => $lesson['title'],
            'theory_md' => $lesson['theory_md'],
            'fretboard_json' => decodeJsonField($lesson['fretboard_json']),
            'bpm_default' => (int) $lesson['bpm_default'],
            'tone_preset_json' => decodeJsonField($lesson['tone_preset_json']),
            'estimated_minutes' => (int) $lesson['estimated_minutes'],
            'progress' => $progress,
            'unlocked_songs' => $songsStmt->fetchAll(),
        ],
    ]);
}
