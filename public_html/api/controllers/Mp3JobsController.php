<?php
declare(strict_types=1);

/**
 * Envía un trabajo de separación de 6 stems (htdemucs_6s: guitar, vocals, drums, bass, piano, other)
 * a Replicate cuando REPLICATE_API_TOKEN está configurado en .env.
 *
 * @param string $filePath Ruta física al MP3 subido.
 * @param string $mime Tipo MIME validado.
 * @return array{ok: bool, id?: string, error?: string}
 */
function dispatchReplicateDemucs6s(string $filePath, string $mime): array
{
    if (REPLICATE_API_TOKEN === '') {
        return ['ok' => false, 'error' => 'REPLICATE_API_TOKEN vacío'];
    }

    $rawBytes = file_get_contents($filePath);
    if ($rawBytes === false) {
        return ['ok' => false, 'error' => 'No se pudo leer el archivo subido.'];
    }

    // Enviar como Data URI si pesa <= 12MB para funcionar incluso tras NAT/localhost
    $dataUri = 'data:' . $mime . ';base64,' . base64_encode($rawBytes);
    $payload = json_encode([
        'version' => '25a173108cff36ef9f80f854c162d01df9e6528be175794b81158fa03836d953',
        'input' => [
            'audio' => $dataUri,
            'model_name' => 'htdemucs_6s',
            'output_format' => 'mp3',
        ],
    ], JSON_UNESCAPED_SLASHES);

    $ctx = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => "Authorization: Bearer " . REPLICATE_API_TOKEN . "\r\nContent-Type: application/json\r\n",
            'content' => $payload,
            'timeout' => 25,
            'ignore_errors' => true,
        ],
    ]);

    $resp = @file_get_contents('https://api.replicate.com/v1/predictions', false, $ctx);
    if ($resp === false) {
        return ['ok' => false, 'error' => 'No se pudo contactar con Replicate API.'];
    }
    $decoded = json_decode($resp, true);
    if (!is_array($decoded) || empty($decoded['id'])) {
        return ['ok' => false, 'error' => $decoded['detail'] ?? 'Respuesta inesperada de Replicate.'];
    }
    return ['ok' => true, 'id' => (string) $decoded['id']];
}

/**
 * Consulta a Replicate el estado de una predicción cuando corre tras NAT/localhost sin webhook público.
 *
 * @param PDO $pdo Conexión activa.
 * @param array<string, mixed> $job Fila actual de mp3_jobs.
 * @return array<string, mixed> Fila actualizada.
 */
function pollReplicateIfProcessing(PDO $pdo, array $job): array
{
    if (
        REPLICATE_API_TOKEN === '' ||
        empty($job['external_provider_id']) ||
        !in_array($job['status'], ['queued', 'processing'], true)
    ) {
        return $job;
    }

    $ctx = stream_context_create([
        'http' => [
            'method' => 'GET',
            'header' => "Authorization: Bearer " . REPLICATE_API_TOKEN . "\r\n",
            'timeout' => 10,
            'ignore_errors' => true,
        ],
    ]);

    $url = 'https://api.replicate.com/v1/predictions/' . rawurlencode((string) $job['external_provider_id']);
    $resp = @file_get_contents($url, false, $ctx);
    if ($resp === false) {
        return $job;
    }

    $data = json_decode($resp, true);
    if (!is_array($data) || empty($data['status'])) {
        return $job;
    }

    $repStatus = (string) $data['status'];
    if ($repStatus === 'succeeded' && !empty($data['output'])) {
        $output = $data['output'];
        $stems = [
            'mode' => 'remote_stems',
            'tracks' => [
                'drums' => ['url' => $output['drums'] ?? null, 'gain' => 0.95],
                'bass' => ['url' => $output['bass'] ?? null, 'gain' => 0.90],
                'other' => ['url' => $output['piano'] ?? ($output['other'] ?? null), 'gain' => 0.70],
                'guitar' => ['url' => $output['guitar'] ?? null, 'gain' => 0.0], // Silenciada por defecto
            ],
        ];
        $upd = $pdo->prepare("UPDATE mp3_jobs SET status = 'completed', progress_pct = 100, result_stems_json = :res WHERE id = :id");
        $upd->execute(['res' => json_encode($stems, JSON_UNESCAPED_SLASHES), 'id' => $job['id']]);
        $job['status'] = 'completed';
        $job['progress_pct'] = 100;
        $job['result_stems_json'] = $stems;
    } elseif ($repStatus === 'failed' || $repStatus === 'canceled') {
        $err = (string) ($data['error'] ?? 'Fallo en separación Demucs');
        $pdo->prepare("UPDATE mp3_jobs SET status = 'failed', error_message = :err WHERE id = :id")
            ->execute(['err' => $err, 'id' => $job['id']]);
        $job['status'] = 'failed';
        $job['error_message'] = $err;
    } elseif ($repStatus === 'processing') {
        $pdo->prepare("UPDATE mp3_jobs SET status = 'processing', progress_pct = 55 WHERE id = :id")
            ->execute(['id' => $job['id']]);
        $job['status'] = 'processing';
        $job['progress_pct'] = 55;
    }

    return $job;
}

/**
 * Gestiona subida segura de MP3/WAV/OGG, registro de análisis local o envío a Replicate Demucs htdemucs_6s.
 *
 * @param PDO $pdo Conexión activa.
 * @return never
 */
function createMp3Job(PDO $pdo): never
{
    $user = requireAuthenticatedUser($pdo);

    if (!is_dir(UPLOAD_DIR) && !mkdir(UPLOAD_DIR, 0755, true) && !is_dir(UPLOAD_DIR)) {
        sendError('No se pudo preparar el directorio de almacenamiento.', 500);
    }

    $title = trim((string) ($_POST['title'] ?? ''));
    $artist = trim((string) ($_POST['artist'] ?? $user['display_name']));
    $bpm = max(40, min(260, (int) ($_POST['bpm'] ?? 120)));
    $mode = (string) ($_POST['provider'] ?? (REPLICATE_API_TOKEN !== '' ? 'replicate' : 'local_browser'));

    if ($mode === 'local_browser') {
        $detectedChords = json_decode((string) ($_POST['sync_notes_json'] ?? 'null'), true);
        $songStmt = $pdo->prepare(
            "INSERT INTO songs (title, artist, genre, difficulty_level, bpm, tuning, capo_fret, is_custom, owner_user_id, stems_json, sync_notes_json, tone_preset_json)
             VALUES (:title, :artist, 'custom', 1, :bpm, 'Standard E', 0, 1, :uid, :stems, :notes, :tone)"
        );
        $stems = [
            'mode' => 'local_audio',
            'tracks' => ['guitar' => ['url' => null, 'gain' => 1.0], 'drums' => ['url' => null, 'gain' => 0.9], 'bass' => ['url' => null, 'gain' => 0.85], 'other' => ['url' => null, 'gain' => 0.7]],
        ];
        $songStmt->execute([
            'title' => mb_substr($title !== '' ? $title : 'MP3 Importado', 0, 180),
            'artist' => mb_substr($artist !== '' ? $artist : 'Importación Local', 0, 150),
            'bpm' => $bpm,
            'uid' => $user['id'],
            'stems' => json_encode($stems, JSON_UNESCAPED_UNICODE),
            'notes' => $detectedChords ? json_encode($detectedChords, JSON_UNESCAPED_UNICODE) : null,
            'tone' => json_encode(['amp' => 'crunch', 'pickup' => 'bridge', 'reverb' => 25]),
        ]);
        $songId = (int) $pdo->lastInsertId();

        $jobStmt = $pdo->prepare(
            "INSERT INTO mp3_jobs (user_id, song_id, title, artist, original_file, provider, status, progress_pct, result_stems_json)
             VALUES (:uid, :sid, :title, :artist, 'client-local-indexeddb', 'local_browser', 'completed', 100, :res)"
        );
        $jobStmt->execute([
            'uid' => $user['id'],
            'sid' => $songId,
            'title' => mb_substr($title !== '' ? $title : 'MP3 Importado', 0, 180),
            'artist' => mb_substr($artist !== '' ? $artist : 'Importación Local', 0, 150),
            'res' => json_encode($stems, JSON_UNESCAPED_UNICODE),
        ]);

        sendJson([
            'job_id' => (int) $pdo->lastInsertId(),
            'song_id' => $songId,
            'status' => 'completed',
            'provider' => 'local_browser',
        ], 201);
    }

    if (!isset($_FILES['audio']) || $_FILES['audio']['error'] !== UPLOAD_ERR_OK) {
        sendError('Archivo de audio inválido o ausente.', 422);
    }

    $file = $_FILES['audio'];
    if ((int) $file['size'] > MAX_UPLOAD_BYTES) {
        sendError('El archivo supera el límite permitido de 25 MB.', 413);
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($file['tmp_name']) ?: 'audio/mpeg';
    $allowedMimes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/flac', 'audio/mp4', 'audio/x-m4a'];
    if (!in_array($mime, $allowedMimes, true)) {
        sendError('Formato de audio no permitido. Usa MP3, WAV u OGG.', 415);
    }

    $safeName = bin2hex(random_bytes(16)) . '.mp3';
    $destPath = UPLOAD_DIR . '/' . $safeName;
    if (!move_uploaded_file($file['tmp_name'], $destPath)) {
        sendError('Error al guardar el archivo subido.', 500);
    }

    $cleanTitle = $title !== '' ? $title : pathinfo((string) $file['name'], PATHINFO_FILENAME);
    $dispatched = dispatchReplicateDemucs6s($destPath, $mime);

    $jobStmt = $pdo->prepare(
        "INSERT INTO mp3_jobs (user_id, title, artist, original_file, provider, status, progress_pct, external_provider_id, error_message)
         VALUES (:uid, :title, :artist, :file, 'replicate', :st, :pct, :ext, :err)"
    );
    $jobStmt->execute([
        'uid' => $user['id'],
        'title' => mb_substr($cleanTitle, 0, 180),
        'artist' => mb_substr($artist, 0, 150),
        'file' => $safeName,
        'st' => $dispatched['ok'] ? 'processing' : 'queued',
        'pct' => $dispatched['ok'] ? 20 : 10,
        'ext' => $dispatched['id'] ?? null,
        'err' => $dispatched['error'] ?? null,
    ]);
    $jobId = (int) $pdo->lastInsertId();

    sendJson([
        'job_id' => $jobId,
        'status' => $dispatched['ok'] ? 'processing' : 'queued',
        'provider' => 'replicate',
        'external_provider_id' => $dispatched['id'] ?? null,
    ], 202);
}

/**
 * Lista los trabajos MP3 del usuario autenticado.
 *
 * @param PDO $pdo Conexión activa.
 * @return never
 */
function listMp3Jobs(PDO $pdo): never
{
    $user = requireAuthenticatedUser($pdo);
    $stmt = $pdo->prepare('SELECT * FROM mp3_jobs WHERE user_id = :uid ORDER BY created_at DESC LIMIT 25');
    $stmt->execute(['uid' => $user['id']]);
    $rows = $stmt->fetchAll();
    foreach ($rows as &$r) {
        $r['result_stems_json'] = decodeJsonField($r['result_stems_json']);
    }
    sendJson(['jobs' => $rows]);
}

/**
 * Consulta el estado de un trabajo MP3 concreto realizando polling a Replicate si sigue activo.
 *
 * @param PDO $pdo Conexión activa.
 * @param int $jobId Identificador del trabajo.
 * @return never
 */
function getMp3Job(PDO $pdo, int $jobId): never
{
    $user = requireAuthenticatedUser($pdo);
    $stmt = $pdo->prepare('SELECT * FROM mp3_jobs WHERE id = :id AND user_id = :uid LIMIT 1');
    $stmt->execute(['id' => $jobId, 'uid' => $user['id']]);
    $job = $stmt->fetch();

    if (!$job) {
        sendError('Trabajo no encontrado.', 404);
    }

    $job['result_stems_json'] = decodeJsonField($job['result_stems_json']);
    $job = pollReplicateIfProcessing($pdo, $job);
    sendJson(['job' => $job]);
}

/**
 * Webhook receptor firmado con HMAC-SHA256 para actualizar resultados de separación asíncrona.
 *
 * @param PDO $pdo Conexión activa.
 * @return never
 */
function handleMp3Webhook(PDO $pdo): never
{
    $raw = file_get_contents('php://input') ?: '';
    if (REPLICATE_WEBHOOK_SECRET === '') {
        sendError('Webhook MP3 deshabilitado (REPLICATE_WEBHOOK_SECRET no configurado).', 403);
    }
    $sig = $_SERVER['HTTP_X_WEBHOOK_SIGNATURE'] ?? '';
    $expected = hash_hmac('sha256', $raw, REPLICATE_WEBHOOK_SECRET);
    if (!hash_equals($expected, (string) $sig)) {
        sendError('Firma de webhook inválida.', 403);
    }

    $payload = json_decode($raw, true);
    if (!is_array($payload) || empty($payload['external_provider_id'])) {
        sendError('Carga de webhook inválida.', 400);
    }

    $status = ($payload['status'] ?? '') === 'succeeded' ? 'completed' : (($payload['status'] ?? '') === 'failed' ? 'failed' : 'processing');
    $stmt = $pdo->prepare(
        'UPDATE mp3_jobs SET status = :st, progress_pct = :pct, result_stems_json = :res, error_message = :err WHERE external_provider_id = :eid'
    );
    $stmt->execute([
        'st' => $status,
        'pct' => $status === 'completed' ? 100 : 50,
        'res' => isset($payload['output']) ? json_encode($payload['output'], JSON_UNESCAPED_UNICODE) : null,
        'err' => $payload['error'] ?? null,
        'eid' => (string) $payload['external_provider_id'],
    ]);

    sendJson(['ok' => true]);
}
