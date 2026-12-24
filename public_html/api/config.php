<?php
declare(strict_types=1);

/**
 * Carga variables de entorno desde archivo .env si existe y no fueron inyectadas por Docker.
 *
 * @param string $envPath Ruta absoluta al archivo .env.
 * @return void
 */
function loadDotEnv(string $envPath): void
{
    if (!is_file($envPath) || !is_readable($envPath)) {
        return;
    }

    $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines === false) {
        return;
    }

    foreach ($lines as $line) {
        $trimmed = trim($line);
        if ($trimmed === '' || str_starts_with($trimmed, '#') || !str_contains($trimmed, '=')) {
            continue;
        }
        [$name, $value] = explode('=', $trimmed, 2);
        $name = trim($name);
        $value = trim($value, " \t\n\r\0\x0B\"'");
        if ($name !== '' && getenv($name) === false) {
            putenv($name . '=' . $value);
            $_ENV[$name] = $value;
        }
    }
}

loadDotEnv(dirname(__DIR__, 2) . '/.env');

/**
 * Lee una variable de entorno con valor por defecto seguro.
 *
 * @param string $key Nombre de la variable.
 * @param string $default Valor de respaldo.
 * @return string Valor resuelto.
 */
function envValue(string $key, string $default = ''): string
{
    $value = getenv($key);
    if ($value === false || $value === '') {
        return $default;
    }
    return (string) $value;
}

define('APP_ENV', envValue('APP_ENV', 'local'));
define('APP_SECRET', envValue('APP_SECRET', 'dev_local_hmac_secret_change_in_prod'));
define('DB_HOST', envValue('DB_HOST', '127.0.0.1'));
define('DB_PORT', envValue('DB_PORT', '3306'));
define('DB_NAME', envValue('DB_NAME', 'guitarlab'));
define('DB_USER', envValue('DB_USER', 'guitarlab_user'));
define('DB_PASS', envValue('DB_PASS', 'guitarlab_pass'));
define('REPLICATE_API_TOKEN', envValue('REPLICATE_API_TOKEN', ''));
define('REPLICATE_WEBHOOK_SECRET', envValue('REPLICATE_WEBHOOK_SECRET', ''));
define('UPLOAD_DIR', __DIR__ . '/storage/uploads');
define('MAX_UPLOAD_BYTES', 25 * 1024 * 1024);
