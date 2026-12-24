<?php
declare(strict_types=1);

/**
 * Obtiene el historial y récords personales del entrenador de cambios en 1 minuto.
 *
 * @param PDO $pdo Conexión activa.
 * @return never
 */
function listChordChanges(PDO $pdo): never
{
    $user = requireAuthenticatedUser($pdo);
    $chordA = trim((string) ($_GET['chord_a'] ?? ''));
    $chordB = trim((string) ($_GET['chord_b'] ?? ''));

    if ($chordA !== '' && $chordB !== '') {
        $stmt = $pdo->prepare(
            'SELECT id, chord_a, chord_b, changes_per_minute, detection_mode, recorded_at
             FROM chord_change_records
             WHERE user_id = :uid AND ((chord_a = :a1 AND chord_b = :b1) OR (chord_a = :b2 AND chord_b = :a2))
             ORDER BY recorded_at DESC
             LIMIT 40'
        );
        $stmt->execute(['uid' => $user['id'], 'a1' => $chordA, 'b1' => $chordB, 'a2' => $chordA, 'b2' => $chordB]);
    } else {
        $stmt = $pdo->prepare(
            'SELECT id, chord_a, chord_b, changes_per_minute, detection_mode, recorded_at
             FROM chord_change_records
             WHERE user_id = :uid
             ORDER BY recorded_at DESC
             LIMIT 60'
        );
        $stmt->execute(['uid' => $user['id']]);
    }

    $records = $stmt->fetchAll();
    $bestStmt = $pdo->prepare(
        'SELECT chord_a, chord_b, MAX(changes_per_minute) AS best_cpm
         FROM chord_change_records
         WHERE user_id = :uid
         GROUP BY chord_a, chord_b'
    );
    $bestStmt->execute(['uid' => $user['id']]);

    sendJson([
        'records' => $records,
        'personal_bests' => $bestStmt->fetchAll(),
    ]);
}

/**
 * Registra un nuevo resultado de cambios en 1 minuto, otorga XP si bate récord y crea ítem SRS si < 30.
 *
 * @param PDO $pdo Conexión activa.
 * @return never
 */
function saveChordChangeRecord(PDO $pdo): never
{
    $user = requireAuthenticatedUser($pdo);
    $body = readJsonBody();

    $chordA = trim((string) ($body['chord_a'] ?? ''));
    $chordB = trim((string) ($body['chord_b'] ?? ''));
    $cpm = max(0, min(240, (int) ($body['changes_per_minute'] ?? 0)));
    $mode = ($body['detection_mode'] ?? 'manual') === 'mic' ? 'mic' : 'manual';

    if ($chordA === '' || $chordB === '' || $chordA === $chordB) {
        sendError('Debes seleccionar dos acordes distintos.', 422);
    }

    $pbStmt = $pdo->prepare(
        'SELECT COALESCE(MAX(changes_per_minute), 0) FROM chord_change_records
         WHERE user_id = :uid AND ((chord_a = :a1 AND chord_b = :b1) OR (chord_a = :b2 AND chord_b = :a2))'
    );
    $pbStmt->execute(['uid' => $user['id'], 'a1' => $chordA, 'b1' => $chordB, 'a2' => $chordA, 'b2' => $chordB]);
    $prevBest = (int) $pbStmt->fetchColumn();

    $ins = $pdo->prepare(
        'INSERT INTO chord_change_records (user_id, chord_a, chord_b, changes_per_minute, detection_mode)
         VALUES (:uid, :a, :b, :cpm, :mode)'
    );
    $ins->execute([
        'uid' => $user['id'],
        'a' => mb_substr($chordA, 0, 24),
        'b' => mb_substr($chordB, 0, 24),
        'cpm' => $cpm,
        'mode' => $mode,
    ]);

    // Si está por debajo de 30 cambios/min, programar repaso SRS
    $pairRef = $chordA < $chordB ? "{$chordA}-{$chordB}" : "{$chordB}-{$chordA}";
    $scoreEquiv = min(100.0, ($cpm / 40.0) * 100.0);
    if ($cpm < 30) {
        upsertSrsItem($pdo, (int) $user['id'], 'chord_change', 'chord:' . $pairRef, "Cambios {$chordA} ↔ {$chordB}", $scoreEquiv);
    }

    $isNewPr = $cpm > $prevBest;
    $xpGain = 10 + ($isNewPr ? 25 : 0);
    $stats = awardXpAndUpdateStreak($pdo, (int) $user['id'], $xpGain);

    sendJson([
        'id' => (int) $pdo->lastInsertId(),
        'is_new_pr' => $isNewPr,
        'previous_best' => $prevBest,
        'xp_gained' => $xpGain,
        'user_stats' => $stats,
    ], 201);
}
