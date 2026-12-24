<?php
declare(strict_types=1);

/**
 * Lista canciones del catálogo maestro (y personalizadas del usuario) con filtros y paginación.
 *
 * @param PDO $pdo Conexión activa.
 * @param array<string, mixed>|null $user Usuario autenticado o null.
 * @return never
 */
function listSongs(PDO $pdo, ?array $user): never
{
    $where = ['(s.is_custom = 0 OR s.owner_user_id = :uid_owner)'];
    $params = ['uid_owner' => $user ? (int) $user['id'] : 0];

    if (isset($_GET['level']) && $_GET['level'] !== '' && $_GET['level'] !== 'all') {
        $where[] = 's.difficulty_level = :lvl';
        $params['lvl'] = (int) $_GET['level'];
    }
    if (isset($_GET['genre']) && $_GET['genre'] !== '' && $_GET['genre'] !== 'all') {
        $where[] = 's.genre = :genre';
        $params['genre'] = (string) $_GET['genre'];
    }
    if (isset($_GET['tuning']) && $_GET['tuning'] !== '' && $_GET['tuning'] !== 'all') {
        $where[] = 's.tuning = :tuning';
        $params['tuning'] = (string) $_GET['tuning'];
    }
    if (!empty($_GET['custom_only'])) {
        $where[] = 's.is_custom = 1';
    }
    $query = trim((string) ($_GET['q'] ?? ''));
    if ($query !== '') {
        $where[] = '(s.title LIKE :q1 OR s.artist LIKE :q2)';
        $params['q1'] = '%' . $query . '%';
        $params['q2'] = '%' . $query . '%';
    }

    $page = max(1, (int) ($_GET['page'] ?? 1));
    $limit = max(10, min(250, (int) ($_GET['limit'] ?? 200)));
    $offset = ($page - 1) * $limit;

    $whereSql = implode(' AND ', $where);
    $countSql = "SELECT COUNT(*) FROM songs s WHERE {$whereSql}";
    $cStmt = $pdo->prepare($countSql);
    $cStmt->execute($params);
    $total = (int) $cStmt->fetchColumn();

    $uid = $user ? (int) $user['id'] : 0;
    $sql = "SELECT s.id, s.title, s.artist, s.genre, s.difficulty_level, s.bpm, s.time_signature,
                   s.tuning, s.capo_fret, s.is_custom, s.tone_preset_json,
                   m.max_speed_pct, m.best_accuracy_pct, m.practice_seconds, m.is_favorite, m.last_played_at
            FROM songs s
            LEFT JOIN user_song_mastery m ON m.song_id = s.id AND m.user_id = :uid_join
            WHERE {$whereSql}
            ORDER BY s.is_custom DESC, s.difficulty_level ASC, s.id ASC
            LIMIT {$limit} OFFSET {$offset}";

    $params['uid_join'] = $uid;
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    foreach ($rows as &$row) {
        $row['id'] = (int) $row['id'];
        $row['difficulty_level'] = (int) $row['difficulty_level'];
        $row['bpm'] = (int) $row['bpm'];
        $row['capo_fret'] = (int) $row['capo_fret'];
        $row['is_custom'] = (bool) $row['is_custom'];
        $row['tone_preset_json'] = decodeJsonField($row['tone_preset_json']);
        $row['max_speed_pct'] = $row['max_speed_pct'] !== null ? (int) $row['max_speed_pct'] : 0;
        $row['best_accuracy_pct'] = $row['best_accuracy_pct'] !== null ? (float) $row['best_accuracy_pct'] : 0.0;
        $row['practice_seconds'] = $row['practice_seconds'] !== null ? (int) $row['practice_seconds'] : 0;
        $row['is_favorite'] = (bool) ($row['is_favorite'] ?? false);
    }

    sendJson([
        'total' => $total,
        'page' => $page,
        'limit' => $limit,
        'songs' => $rows,
    ]);
}

/**
 * Devuelve una canción completa con sus pistas, sincronización de notas, tono y progreso del usuario.
 *
 * @param PDO $pdo Conexión activa.
 * @param int $songId ID de la canción.
 * @param array<string, mixed>|null $user Usuario autenticado o null.
 * @return never
 */
function getSongDetail(PDO $pdo, int $songId, ?array $user): never
{
    $stmt = $pdo->prepare('SELECT * FROM songs WHERE id = :id LIMIT 1');
    $stmt->execute(['id' => $songId]);
    $song = $stmt->fetch();

    if (!$song) {
        sendError('Canción no encontrada.', 404);
    }

    if ((int) $song['is_custom'] === 1) {
        $ownerId = (int) ($song['owner_user_id'] ?? 0);
        if ($user === null || $ownerId !== (int) $user['id']) {
            sendError('No tienes permiso para acceder a esta canción privada.', 403);
        }
    }

    $mastery = [
        'max_speed_pct' => 0,
        'best_accuracy_pct' => 0.0,
        'current_tier' => 'standard',
        'practice_seconds' => 0,
        'saved_loops_json' => [],
        'weak_bars_json' => [],
        'is_favorite' => false,
        'last_played_at' => null,
    ];

    if ($user !== null) {
        $mStmt = $pdo->prepare('SELECT * FROM user_song_mastery WHERE user_id = :uid AND song_id = :sid');
        $mStmt->execute(['uid' => $user['id'], 'sid' => $songId]);
        $row = $mStmt->fetch();
        if ($row) {
            $mastery = [
                'max_speed_pct' => (int) $row['max_speed_pct'],
                'best_accuracy_pct' => (float) $row['best_accuracy_pct'],
                'current_tier' => $row['current_tier'],
                'practice_seconds' => (int) $row['practice_seconds'],
                'saved_loops_json' => decodeJsonField($row['saved_loops_json']) ?? [],
                'weak_bars_json' => decodeJsonField($row['weak_bars_json']) ?? [],
                'is_favorite' => (bool) $row['is_favorite'],
                'last_played_at' => $row['last_played_at'],
            ];
        }
    }

    sendJson([
        'song' => [
            'id' => (int) $song['id'],
            'title' => $song['title'],
            'artist' => $song['artist'],
            'genre' => $song['genre'],
            'difficulty_level' => (int) $song['difficulty_level'],
            'bpm' => (int) $song['bpm'],
            'time_signature' => $song['time_signature'],
            'tuning' => $song['tuning'],
            'capo_fret' => (int) $song['capo_fret'],
            'is_custom' => (bool) $song['is_custom'],
            'stems_json' => decodeJsonField($song['stems_json']),
            'sync_notes_json' => decodeJsonField($song['sync_notes_json']),
            'tone_preset_json' => decodeJsonField($song['tone_preset_json']),
            'mastery' => $mastery,
        ],
    ]);
}

/**
 * Crea una canción personalizada del alumno autenticado (desde editor o importador local).
 *
 * @param PDO $pdo Conexión activa.
 * @return never
 */
function createCustomSong(PDO $pdo): never
{
    $user = requireAuthenticatedUser($pdo);
    $body = readJsonBody();

    $title = trim((string) ($body['title'] ?? ''));
    $artist = trim((string) ($body['artist'] ?? $user['display_name']));
    if ($title === '') {
        sendError('El título de la canción es obligatorio.', 422);
    }

    $bpm = max(40, min(260, (int) ($body['bpm'] ?? 120)));
    $level = max(0, min(4, (int) ($body['difficulty_level'] ?? 1)));
    $tuning = (string) ($body['tuning'] ?? 'Standard E');
    $capo = max(0, min(12, (int) ($body['capo_fret'] ?? 0)));
    $timeSig = (string) ($body['time_signature'] ?? '4/4');
    $tone = $body['tone_preset_json'] ?? ['amp' => 'crunch', 'pickup' => 'bridge', 'reverb' => 25];
    $stems = $body['stems_json'] ?? null;
    $syncNotes = $body['sync_notes_json'] ?? null;

    $stmt = $pdo->prepare(
        "INSERT INTO songs (title, artist, genre, difficulty_level, bpm, time_signature, tuning, capo_fret, is_custom, owner_user_id, stems_json, sync_notes_json, tone_preset_json)
         VALUES (:title, :artist, 'custom', :lvl, :bpm, :ts, :tun, :capo, 1, :uid, :stems, :notes, :tone)"
    );
    $stmt->execute([
        'title' => mb_substr($title, 0, 180),
        'artist' => mb_substr($artist, 0, 150),
        'lvl' => $level,
        'bpm' => $bpm,
        'ts' => mb_substr($timeSig, 0, 12),
        'tun' => mb_substr($tuning, 0, 32),
        'capo' => $capo,
        'uid' => $user['id'],
        'stems' => $stems ? json_encode($stems, JSON_UNESCAPED_UNICODE) : null,
        'notes' => $syncNotes ? json_encode($syncNotes, JSON_UNESCAPED_UNICODE) : null,
        'tone' => json_encode($tone, JSON_UNESCAPED_UNICODE),
    ]);

    $newId = (int) $pdo->lastInsertId();
    getSongDetail($pdo, $newId, $user);
}
