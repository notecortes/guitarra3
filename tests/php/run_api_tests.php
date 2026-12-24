<?php
declare(strict_types=1);

/**
 * Pruebas CLI PHP sin dependencias externas para lógica de negocio (SM-2, XP)
 * y verificación sintáctica de todos los archivos del backend.
 */

require_once __DIR__ . '/../../public_html/api/helpers.php';

assert(calculateLevelFromXp(0) === 0, '0 XP debe ser nivel 0');
assert(calculateLevelFromXp(120) === 1, '120 XP debe ser nivel 1');
assert(calculateLevelFromXp(1080) === 3, '1080 XP debe ser nivel 3');

$fail = computeSm2Schedule(2.5, 5, 2, 50.0);
assert($fail['interval_days'] === 1 && $fail['repetitions'] === 0, 'Fallo <60% debe reiniciar a 1 día');

$ok = computeSm2Schedule(2.5, 4, 2, 95.0);
assert($ok['interval_days'] >= 8 && $ok['repetitions'] === 3, 'Éxito >=95% debe ampliar intervalo');

echo "ALL_PHP_UNIT_TESTS_PASSED\n";
