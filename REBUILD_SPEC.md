# REBUILD_SPEC.md — Especificación Completa de Reconstrucción: GuitarLab Studio (v4)

> Documento autocontenido generado por ingeniería inversa a partir del estado **actual** del workspace.
> Fuente de verdad: código real en disco (`guitarra3`, **v4 · 9 módulos / 72 clases profundas**). Cero secretos, tokens ni claves reales incluidos.

---

## 1. Resumen del proyecto

- **Nombre:** GuitarLab Studio (v4 · Edición Indie & Rock ES/EN para Principiantes Absolutos)
- **Objetivo:** Plataforma web interactiva para aprender guitarra eléctrica desde **cero absoluto** hasta nivel avanzado en micro-sesiones diarias (15, 20 o 30 minutos), funcionando tanto con backend PHP 8.2 + MySQL 8.0 como de forma 100% autónoma en el navegador (modo offline con `localStorage` + `IndexedDB`).
- **Descripción funcional real implementada:**
  - **Academia Curricular Modular (`#/academy`, `#/academy/:id`):** **9 módulos independientes (`mod_00.js`..`mod_08.js`) y 72 clases únicas `v3`** (8 clases por módulo, IDs `1..72`), cada una con `duration_min` (15–30 min), `difficulty_tag`, `objective`, `pro_trick` (`{ title, source_method, body }`), `theory_md` extenso en español claro (185–320 palabras, media 233), `step_by_step_plan` (exactamente 3 bloques con checklist), `troubleshooting` (mínimo 3 problemas reales y solución física), `pass_criteria`, `pivot_fingers`, `strum_pattern`, y `fretboard_json.version = 3` (ejercicios únicos de 4–8 compases con bajo + batería y 3 `practice_stages`: `65% Guía` → `85% Fluidez` → `100% Solo Banda`).
  - **Ayudas Visuales para Principiantes:**
    - **Profesor Visual Animado (`lesson_animator.js`):** Escenas SVG + CSS animadas (`pick_45`, `fret_pressure`, `tab_decoder`, `pivot_fingers`, `pendulum_strum`, `power_chord`, `barre_bridge`, `arpeggio_hand`, `bending_vibrato`, `legato_slide`, `palm_mute`) y traductor en español sencillo en tiempo real (`translateEventToPlainSpanish`).
    - **Widget Interactivo SVG de Anatomía Eléctrica (`guitar_anatomy_widget.js`):** 8 zonas clicables (clavijero, cejuela, trastes, pastilla mástil, pastilla puente, selector, volumen/tono, puente) con ajustes Indie vs Rock integrado en Módulo 0.
    - **Guía Visual "Mano Péndulo" (Strumming Bar):** Barra superior sincronizada al reloj de `audio_engine.js` con flechas `↓`, `↑` y golpes fantasma `(↓)`/`(↑)` en gris tenue.
    - **Tarjeta "El Truco Clave"**, Checklist de sesión de 15–30 min, acordeón *"¿Suena mal? Solución rápida"* y *Criterio de Superación*.
  - **Repertorio de 200 Canciones (`#/songs`, `#/player/:id`):** Catálogo Indie & Rock ES/EN filtrable por nivel (0–4), género (`rock`, `indie_uk`, `indie_es`, `custom`), afinación (8 afinaciones) y búsqueda de texto. Las 200 canciones están vinculadas en `SEED_UNLOCK_MAP` (2 a 4 canciones por cada una de las 72 clases). Arreglos completos `v2` (64–108 compases) con coherencia armónica guitarra/bajo validada, 3 capas (`basic`, `standard`, `full`), y **Capa Anti-Cejilla (`mini_barre`)** automática para `F`, `Bm`, `F#m` y `Bb` (`*_mini` en 4 cuerdas) compatible con afinaciones Standard/Drop/Open.
  - **Reproductor Avanzado:** Riff Repeater A–B con Auto-Speed (+5% cada 3 vueltas limpias) y bucles guardados, *Solo Acompañamiento (Mute Guitarra 1 Clic)*, mezclador multicanal de 4 stems (`guitar`, `drums`, `bass`, `other`) con Volumen/Mute/Solo, Asistente de Tono, transposición (-6 a +6 semitonos), velocidad (50%–125%), claqueta de subdivisión, entrenador alterno (`1 Guía / 1 Solo Banda`) y carga local en `IndexedDB` de stems reales separados o MP3 único con atenuación central Mid/Side preservando graves (<180 Hz).
  - **Entrenamiento Diario Guiado (`#/routine`):** Micro-sesión regla 70/30 (15/20/30 min) con cronómetro, escenario interactivo integrado (tablatura + mástil + banda), Bloque 1 (Calentamiento + SRS + One-Minute Changes, 20%), Bloque 2 (Clase del día en escalera con *Truco Clave*, 30%) y Bloque 3 (Canción Indie/Rock desbloqueada con filtro `Todos / ES / EN`, 50%).
  - **Entrenador de Cambios de Acordes en 1 Minuto (`#/changes`):** Detección automática de **Dedos Pivote (`Anchor Fingers`)** con halo dorado y etiqueta `"★ Dedo Pivote (no levantar)"`, toggle **"Modo Air Changes"** (caer a tiempo sobre beat 1), detección por micrófono (HPCP) o manual, historial SVG y récords personales (PR).
  - **Importador de MP3 (`#/mp3`):** Análisis DSP local en navegador y soporte opcional en backend PHP para Replicate `htdemucs_6s`.
  - **Afinador Cromático Global (`TunerModal`):** Algoritmo YIN en tiempo real, calibración A4 (`430–450 Hz`), 8 afinaciones y tonos de referencia.
  - **Gamificación y PWA:** XP, niveles (`floor(sqrt(xp / 120))`), racha diaria, modo zurdos global, compensación de latencia y Service Worker *Network-First* (`guitarlab-shell-v9` con precarga completa de los 9 módulos y animaciones).
- **Alcance final vs. inicial:**
  - Frontend **100% HTML5, CSS3 y Vanilla JavaScript (ES6 Modules)** sin Node.js, npm, bundler, Angular, React ni Tailwind.
  - Backend **PHP 8.2 + MySQL 8.0** opcional con paridad total de hosting compartido (`.htaccess`) y fallback completo en `LocalStore` (`localStorage` + `IndexedDB`).
  - Sin MP3 comerciales embebidos; incluye síntesis física Karplus-Strong afinada (<10 cents), batería espectral y bajo eléctrico, más carga local de stems/MP3 del usuario y `scripts/separate_stems.py` (Demucs).

---

## 2. Stack tecnológico exacto

- **Frontend:**
  - HTML5 semántico (`public_html/index.html`)
  - CSS3 con variables/tokens (`tokens.css`, `layout.css`, `components.css`) — sin preprocesadores ni Tailwind
  - JavaScript ES6 Modules nativos (cero dependencias externas, cero `package.json`, cero Node.js/npm)
  - Web Audio API (`AudioContext`, `AudioWorkletNode`, `ConvolverNode`, `DynamicsCompressorNode`, `BiquadFilterNode`, `WaveShaperNode`)
  - Web APIs nativas: `MediaDevices.getUserMedia`, `IndexedDB`, `localStorage`, `ServiceWorker`, `SVG`, `Hash Routing`
- **Backend:**
  - PHP `8.2` (`FROM php:8.2-apache`) con `declare(strict_types=1);`
  - Extensiones PHP instaladas: `pdo_mysql`, `mbstring`, `fileinfo`
  - Servidor web: Apache con `mod_rewrite` y `mod_headers` (`AllowOverride All`)
  - Sin Composer ni frameworks PHP
- **Base de datos:**
  - MySQL `8.0` (`--character-set-server=utf8mb4 --collation-server=utf8mb4_unicode_ci`)
  - 12 tablas InnoDB con índices compuestos y `FULLTEXT` sobre `songs(title, artist)`
- **Contenedores / Runtime local:**
  - Docker Compose (`docker-compose.yml`): servicio `web` (`guitarlab_web`, puerto host `8060` → contenedor `80`) y servicio `database` (`guitarlab_db`, puerto host `3307` → contenedor `3306`)
- **Utilidades y testing:**
  - Python 3: `scripts/sync_curriculum_to_sql.py` (validador estricto y sincronizador de `mod_00..08.js` → `catalog_seed.js` + `sql/03_seed_curriculum.sql`) y `scripts/separate_stems.py` (opcional con `demucs` / `htdemucs_6s`)
  - Tests JS ESM en navegador: `tests/js/test_runner.html` + `tests/js/run_dsp_tests.js` (**12 suites** en Chrome headless sin Node.js)
  - Tests PHP CLI: `tests/php/run_api_tests.php`
- **Servicios externos / APIs opcionales:**
  - Replicate API (`https://api.replicate.com/v1/predictions`) — **opcional**, solo si se define `REPLICATE_API_TOKEN` en `.env`.

---

## 3. Árbol completo de archivos

```text
.
├── .env                                   # archivo local (NO incluir valores secretos)
├── .env.example                           # plantilla de variables de entorno
├── .gitignore
├── REBUILD_SPEC.md                        # este documento de reconstrucción v4
├── SPEC.md                                # especificación original auditada
├── docker-compose.yml                     # Docker local (PHP 8.2 Apache :8060 + MySQL 8.0 :3307)
├── docker/php/Dockerfile                  # imagen php:8.2-apache con pdo_mysql, mbstring, fileinfo, rewrite, headers
├── public_html/
│   ├── .htaccess
│   ├── index.html                         # shell SPA con contadores dinámicos (72 clases, 200 canciones)
│   ├── manifest.json
│   ├── sw.js                              # Service Worker Network-First (guitarlab-shell-v9, precarga mod_00..08 + html_utils + lesson_animator)
│   ├── api/
│   │   ├── auth.php
│   │   ├── config.php
│   │   ├── db.php
│   │   ├── helpers.php
│   │   ├── index.php
│   │   ├── storage/.htaccess
│   │   └── controllers/
│   │       ├── ChordChangesController.php
│   │       ├── CurriculumController.php
│   │       ├── Mp3JobsController.php
│   │       ├── ProgressController.php
│   │       ├── RoutineSrsController.php   # rutina 70/30 (15/20/30 min)
│   │       └── SongsController.php
│   ├── css/
│   │   ├── components.css                 # estilos v4 (Mano Péndulo, Truco Clave, Anatomía SVG, Pivote, Mini-Cejilla)
│   │   ├── layout.css
│   │   └── tokens.css
│   └── js/
│       ├── main.js                        # router hash + contadores dinámicos SEED_LESSONS.length
│       ├── audio/
│       │   ├── audio_engine.js            # reloj hardware Web Audio, claqueta, entrenador alterno, Wait Mode
│       │   ├── stems_mixer.js
│       │   ├── synth_guitar.js            # síntesis Karplus-Strong con filtro allpass Thiran (<10 cents)
│       │   ├── synth_rhythm.js            # batería espectral, bajo eléctrico, teclado, claqueta 3 niveles
│       │   └── worklet_timeshift.js
│       ├── config/
│       │   ├── chords.js                  # acordes + MINI_BARRE_VARIANTS + resolveChordDefinition + findPivotFingers
│       │   ├── song_arrangements.js       # arreglos v2 de 200 canciones + SIGNATURE_BLUEPRINTS ES/EN
│       │   ├── tone_defaults.js
│       │   └── tunings.js
│       ├── dsp/
│       │   ├── chord_hpcp.js
│       │   ├── mic_input.js
│       │   ├── mp3_local_analyzer.js
│       │   └── pitch_yin.js
│       ├── store/
│       │   ├── api_client.js              # API / LocalStore + ensureProLesson() v3 (9 módulos / 72 clases)
│       │   ├── catalog_seed.js            # re-exporta curriculum/index.js + SEED_UNLOCK_MAP + SEED_SONGS [GENERADO]
│       │   ├── local_store.js
│       │   ├── srs_engine.js
│       │   └── curriculum/                # currículo modular v4 (9 archivos independientes + agregador)
│       │       ├── index.js               # exporta SEED_MODULES (9) y SEED_LESSONS (72)
│       │       ├── mod_00.js              # Módulo 0: Primer Contacto Eléctrico (Clases 1–8)
│       │       ├── mod_01.js              # Módulo 1: Primeros Acordes y Cambios Sin Sufrir (Clases 9–16)
│       │       ├── mod_02.js              # Módulo 2: Mano Péndulo, Ritmo Indie y Acordes Esenciales (Clases 17–24)
│       │       ├── mod_03.js              # Módulo 3: Guitarra Eléctrica Rock: Power Chords y Palm Mute (Clases 25–32)
│       │       ├── mod_04.js              # Módulo 4: El Puente Anti-Cejilla (Clases 33–40)
│       │       ├── mod_05.js              # Módulo 5: Sonido Indie Moderno: Arpegios, Tríadas y Groove (Clases 41–48)
│       │       ├── mod_06.js              # Módulo 6: Primeros Solos: Pentatónica y Expresión (Clases 49–56)
│       │       ├── mod_07.js              # Módulo 7: Navegación del Mástil y Técnicas Intermedias (Clases 57–64)
│       │       └── mod_08.js              # Módulo 8: Dominio Eléctrico y Repertorio Avanzado (Clases 65–72)
│       └── ui/
│           ├── academy_view.js            # Academia 9 módulos/72 clases, Truco Clave, Checklist, Mano Péndulo
│           ├── changes_view.js            # Cambios 1-Min + halo Dedo Pivote + modo Air Changes
│           ├── dashboard_view.js          # panel con contadores dinámicos
│           ├── fretboard_view.js          # mástil SVG 22 trastes + dedos pivote
│           ├── guitar_anatomy_widget.js   # widget SVG interactivo de 8 partes de la guitarra eléctrica
│           ├── html_utils.js              # utilidad escapeHtml() anti-XSS para vistas UI
│           ├── lesson_animator.js         # escenas SVG animadas + traductor a español sencillo
│           ├── mp3_import_view.js
│           ├── player_view.js             # reproductor 200 canciones + toggle Mini-Cejilla
│           ├── routine_view.js            # rutina diaria 70/30 (15/20/30 min) con filtro ES/EN
│           ├── songs_view.js
│           ├── tablature_view.js          # tablatura deslizante sincronizada con Mano Péndulo
│           └── tuner_modal.js
├── scripts/
│   ├── build_v3_curriculum.py             # script histórico v3
│   ├── build_v4_curriculum.py             # script histórico scaffolding Fase 1 v4
│   ├── separate_stems.py                  # utilidad opcional local con Meta Demucs htdemucs_6s
│   └── sync_curriculum_to_sql.py          # validador y sincronizador oficial v4 (mod_00..08 → catalog_seed + SQL)
├── seed_songs.sql                         # copia original de 02_seed_songs.sql
├── sql/
│   ├── 01_schema.sql                      # esquema relacional MySQL 8.0 (12 tablas)
│   ├── 02_seed_songs.sql                  # semilla SQL de 200 canciones
│   ├── 03_seed_curriculum.sql             # semilla generada v4: 9 módulos, 72 clases v3, 246 enlaces [GENERADO]
│   └── 04_seed_song_charts.sql            # semilla generada: charts JSON v2 de 200 canciones [GENERADO]
└── tests/
    ├── js/
    │   ├── run_dsp_tests.js               # suite de 12 verificaciones ESM en navegador
    │   └── test_runner.html
    └── php/
        └── run_api_tests.php              # suite CLI PHP de XP y SM-2
```

---

## 4. Código fuente completo

Incluye el código fuente **íntegro** de todos los módulos lógicos, audio, DSP, UI, PHP, CSS, tests y scripts. Los archivos de datos masivos del currículo (`mod_00.js`..`mod_08.js`), el espejo generado `catalog_seed.js` y `sql/03_seed_curriculum.sql` se resumen por tamaño para mantener el documento legible (el esquema exacto y validador están íntegros en `scripts/sync_curriculum_to_sql.py` y `public_html/js/store/curriculum/index.js`):

- `public_html/js/store/curriculum/mod_00.js` (859 líneas, 70,443 bytes)
- `public_html/js/store/curriculum/mod_01.js` (1787 líneas, 101,277 bytes)
- `public_html/js/store/curriculum/mod_02.js` (871 líneas, 103,094 bytes)
- `public_html/js/store/curriculum/mod_03.js` (833 líneas, 87,775 bytes)
- `public_html/js/store/curriculum/mod_04.js` (817 líneas, 90,323 bytes)
- `public_html/js/store/curriculum/mod_05.js` (855 líneas, 88,881 bytes)
- `public_html/js/store/curriculum/mod_06.js` (799 líneas, 71,168 bytes)
- `public_html/js/store/curriculum/mod_07.js` (832 líneas, 76,624 bytes)
- `public_html/js/store/curriculum/mod_08.js` (836 líneas, 78,128 bytes)
- `public_html/js/store/catalog_seed.js` (11 líneas, 56,602 bytes)
- `sql/03_seed_curriculum.sql` (1081 líneas, 538,645 bytes)

### `.env.example`

```ini
# Configuración de entorno para Docker local y hosting compartido
APP_ENV=local
APP_PORT=8060
APP_SECRET=cambia_esta_clave_secreta_hmac_64_caracteres_en_produccion

DB_HOST=database
DB_PORT=3306
DB_EXPOSE_PORT=3307
DB_NAME=guitarlab
DB_USER=guitarlab_user
DB_PASS=guitarlab_pass
DB_ROOT_PASS=root_pass_change_me

# Opcional: token de Replicate para separación MP3 con Demucs en la nube.
# Si se deja vacío, el importador usa el analizador DSP local del navegador.
REPLICATE_API_TOKEN=
REPLICATE_WEBHOOK_SECRET=

```

### `.gitignore`

```gitignore
.projectmem/events.jsonl
.projectmem/watch.pid
.projectmem/watch.log
.projectmem/structure.json
.env
```

### `docker-compose.yml`

```yaml
# ============================================================================
# docker-compose.yml - Entorno Local Paridad 1:1 con Hosting Compartido
# Sin contenedor Node.js: frontend 100% HTML/JS/CSS servido por Apache + PHP
# ============================================================================

services:
  web:
    build:
      context: ./docker/php
      dockerfile: Dockerfile
    container_name: guitarlab_web
    ports:
      - "${APP_PORT:-8060}:80"
    volumes:
      - ./public_html:/var/www/html
    env_file:
      - .env
    environment:
      DB_HOST: database
      DB_PORT: 3306
      DB_NAME: ${DB_NAME:-guitarlab}
      DB_USER: ${DB_USER:-guitarlab_user}
      DB_PASS: ${DB_PASS:-guitarlab_pass}
      APP_SECRET: ${APP_SECRET:-dev_local_hmac_secret_change_in_prod}
      REPLICATE_API_TOKEN: ${REPLICATE_API_TOKEN:-}
      APP_ENV: ${APP_ENV:-local}
    depends_on:
      database:
        condition: service_healthy
    restart: unless-stopped

  database:
    image: mysql:8.0
    container_name: guitarlab_db
    command: --character-set-server=utf8mb4 --collation-server=utf8mb4_unicode_ci
    ports:
      - "${DB_EXPOSE_PORT:-3307}:3306"
    environment:
      MYSQL_DATABASE: ${DB_NAME:-guitarlab}
      MYSQL_USER: ${DB_USER:-guitarlab_user}
      MYSQL_PASSWORD: ${DB_PASS:-guitarlab_pass}
      MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASS:-root_pass_change_me}
    volumes:
      - db_data:/var/lib/mysql
      - ./sql/01_schema.sql:/docker-entrypoint-initdb.d/01_schema.sql:ro
      - ./sql/02_seed_songs.sql:/docker-entrypoint-initdb.d/02_seed_songs.sql:ro
      - ./sql/03_seed_curriculum.sql:/docker-entrypoint-initdb.d/03_seed_curriculum.sql:ro
      - ./sql/04_seed_song_charts.sql:/docker-entrypoint-initdb.d/04_seed_song_charts.sql:ro
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-u", "root", "-p${DB_ROOT_PASS:-root_pass_change_me}"]
      interval: 5s
      timeout: 5s
      retries: 20
    restart: unless-stopped

volumes:
  db_data:

```

### `docker/php/Dockerfile`

```dockerfile
FROM php:8.2-apache

# Instalar extensiones requeridas por la especificación (pdo_mysql, mbstring, fileinfo)
RUN apt-get update && apt-get install -y --no-install-recommends \
        libonig-dev \
    && docker-php-ext-install pdo_mysql mbstring fileinfo \
    && a2enmod rewrite headers \
    && rm -rf /var/lib/apt/lists/*

# Permitir .htaccess en /var/www/html para paridad exacta con hosting compartido
RUN sed -i '/<Directory \/var\/www\/>/,/<\/Directory>/ s/AllowOverride None/AllowOverride All/' /etc/apache2/apache2.conf

# Ajustar límites de subida para MP3 hasta 25MB
RUN { \
      echo 'upload_max_filesize = 26M'; \
      echo 'post_max_size = 28M'; \
      echo 'max_execution_time = 60'; \
    } > /usr/local/etc/php/conf.d/guitarlab.ini

WORKDIR /var/www/html

```

### `public_html/.htaccess`

```apacheconf
# ============================================================================
# .htaccess - Configuración Apache para Hosting Compartido y Docker Local
# ============================================================================

Options -Indexes

<IfModule mod_rewrite.c>
    RewriteEngine On

    # Conservar la cabecera Authorization en entornos Apache + PHP-FPM/CGI
    RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]

    # Bloquear acceso directo a archivos sensibles o de configuración
    RewriteRule ^api/(config|db|auth|helpers)\.php$ - [F,L]
    RewriteRule ^api/controllers/ - [F,L]
    RewriteRule ^api/storage/ - [F,L]
    RewriteRule ^(\.env|\.git|.*\.(sql|md|log))$ - [F,L,NC]

    # Enrutar peticiones /api/* al Front Controller PHP
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteRule ^api/(.*)$ api/index.php?route=$1 [QSA,L]

    # Servir archivos y directorios estáticos existentes normalmente
    RewriteCond %{REQUEST_FILENAME} -f [OR]
    RewriteCond %{REQUEST_FILENAME} -d
    RewriteRule ^ - [L]

    # SPA Fallback hacia index.html
    RewriteRule ^ index.html [L]
</IfModule>

<IfModule mod_headers.c>
    Header set X-Content-Type-Options "nosniff"
    Header set X-Frame-Options "SAMEORIGIN"
    Header set Referrer-Policy "strict-origin-when-cross-origin"
    <FilesMatch "^(sw\.js|index\.html)$">
        Header set Cache-Control "no-cache, must-revalidate"
    </FilesMatch>
</IfModule>

```

### `public_html/api/auth.php`

```php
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

```

### `public_html/api/config.php`

```php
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

```

### `public_html/api/controllers/ChordChangesController.php`

```php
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

```

### `public_html/api/controllers/CurriculumController.php`

```php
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

```

### `public_html/api/controllers/Mp3JobsController.php`

```php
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
    $allowedMimes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'application/octet-stream'];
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
    if (REPLICATE_WEBHOOK_SECRET !== '') {
        $sig = $_SERVER['HTTP_X_WEBHOOK_SIGNATURE'] ?? '';
        $expected = hash_hmac('sha256', $raw, REPLICATE_WEBHOOK_SECRET);
        if (!hash_equals($expected, (string) $sig)) {
            sendError('Firma de webhook inválida.', 403);
        }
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

```

### `public_html/api/controllers/ProgressController.php`

```php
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

```

### `public_html/api/controllers/RoutineSrsController.php`

```php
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
```

### `public_html/api/controllers/SongsController.php`

```php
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

```

### `public_html/api/db.php`

```php
<?php
declare(strict_types=1);

/**
 * Devuelve una conexión singleton PDO configurada para MySQL 8 con UTF8MB4.
 *
 * @return PDO Instancia PDO lista para consultas preparadas.
 */
function getDatabaseConnection(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
        DB_HOST,
        DB_PORT,
        DB_NAME
    );

    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ];

    $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
    return $pdo;
}

```

### `public_html/api/helpers.php`

```php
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

```

### `public_html/api/index.php`

```php
<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/controllers/CurriculumController.php';
require_once __DIR__ . '/controllers/SongsController.php';
require_once __DIR__ . '/controllers/ProgressController.php';
require_once __DIR__ . '/controllers/ChordChangesController.php';
require_once __DIR__ . '/controllers/RoutineSrsController.php';
require_once __DIR__ . '/controllers/Mp3JobsController.php';

/**
 * Normaliza la ruta relativa bajo /api/ soportando despliegue tanto en raíz como en subdirectorio.
 *
 * @return string Ruta limpia sin barras inicial ni final.
 */
function resolveApiRoute(): string
{
    if (isset($_GET['route'])) {
        return trim((string) $_GET['route'], '/');
    }

    $uriPath = (string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
    $pos = strpos($uriPath, '/api/');
    if ($pos !== false) {
        return trim(substr($uriPath, $pos + 5), '/');
    }

    return '';
}

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$route = resolveApiRoute();

if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

try {
    $pdo = getDatabaseConnection();
} catch (Throwable $e) {
    if ($route === 'health') {
        sendJson(['ok' => false, 'db' => 'unavailable', 'error' => APP_ENV === 'local' ? $e->getMessage() : 'db_error'], 503);
    }
    sendError('Base de datos no disponible en este momento.', 503);
}

$user = getAuthenticatedUser($pdo);

// Enrutador explícito REST
if ($method === 'GET' && $route === 'health') {
    $count = (int) $pdo->query('SELECT COUNT(*) FROM songs')->fetchColumn();
    sendJson(['ok' => true, 'db' => 'connected', 'songs_count' => $count]);
}

if ($method === 'POST' && $route === 'auth/register') {
    handleRegister($pdo);
}
if ($method === 'POST' && $route === 'auth/login') {
    handleLogin($pdo);
}
if ($method === 'POST' && $route === 'auth/logout') {
    handleLogout($pdo);
}
if ($method === 'GET' && $route === 'auth/me') {
    sendJson(['user' => requireAuthenticatedUser($pdo)]);
}
if (($method === 'PATCH' || $method === 'PUT') && $route === 'auth/profile') {
    handleUpdateProfile($pdo);
}

if ($method === 'GET' && $route === 'curriculum') {
    listCurriculum($pdo, $user);
}
if ($method === 'GET' && preg_match('#^lessons/(\d+)$#', $route, $m)) {
    getLessonDetail($pdo, (int) $m[1], $user);
}
if ($method === 'POST' && preg_match('#^lessons/(\d+)/progress$#', $route, $m)) {
    saveLessonProgress($pdo, (int) $m[1]);
}

if ($method === 'GET' && $route === 'songs') {
    listSongs($pdo, $user);
}
if ($method === 'POST' && $route === 'songs') {
    createCustomSong($pdo);
}
if ($method === 'GET' && preg_match('#^songs/(\d+)$#', $route, $m)) {
    getSongDetail($pdo, (int) $m[1], $user);
}
if ($method === 'POST' && preg_match('#^songs/(\d+)/mastery$#', $route, $m)) {
    saveSongMastery($pdo, (int) $m[1]);
}

if ($method === 'GET' && $route === 'chord-changes') {
    listChordChanges($pdo);
}
if ($method === 'POST' && $route === 'chord-changes') {
    saveChordChangeRecord($pdo);
}

if ($method === 'GET' && $route === 'routine/generate') {
    generateDailyRoutine($pdo, $user);
}
if ($method === 'POST' && $route === 'practice-sessions') {
    savePracticeSession($pdo);
}
if ($method === 'GET' && $route === 'srs/due') {
    listDueSrsItems($pdo);
}
if ($method === 'POST' && $route === 'srs/review') {
    submitSrsReview($pdo);
}
if ($method === 'GET' && $route === 'stats/dashboard') {
    getDashboardStats($pdo);
}

if ($method === 'POST' && $route === 'mp3-jobs') {
    createMp3Job($pdo);
}
if ($method === 'GET' && $route === 'mp3-jobs') {
    listMp3Jobs($pdo);
}
if ($method === 'GET' && preg_match('#^mp3-jobs/(\d+)$#', $route, $m)) {
    getMp3Job($pdo, (int) $m[1]);
}
if ($method === 'POST' && $route === 'webhooks/mp3') {
    handleMp3Webhook($pdo);
}

sendError("Ruta de API no encontrada: {$method} /{$route}", 404);

```

### `public_html/api/storage/.htaccess`

```apacheconf
# Bloquear ejecución y acceso HTTP directo a archivos subidos
<IfModule mod_authz_core.c>
    Require all denied
</IfModule>
<IfModule !mod_authz_core.c>
    Order allow,deny
    Deny from all
</IfModule>
<IfModule mod_php.c>
    php_flag engine off
</IfModule>

```

### `public_html/css/components.css`

```css
/* Componentes reutilizables, mástil, tablatura, afinador y paneles */
.card {
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: 1.1rem 1.25rem;
    box-shadow: var(--shadow-card);
    margin-bottom: 1rem;
}

.muted {
    color: var(--text-muted);
    font-size: 0.92rem;
}

.error-text {
    color: var(--accent-danger);
    font-weight: 600;
}

h1, h2, h3 {
    margin: 0 0 0.45rem;
    line-height: 1.25;
}

/* Botones y badges */
.btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    border-radius: var(--radius-sm);
    border: 1px solid transparent;
    padding: 0.52rem 0.95rem;
    font-size: 0.9rem;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.1s ease, background 0.15s ease, border-color 0.15s ease;
}

.btn:active {
    transform: translateY(1px);
}

.btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.btn-xs {
    padding: 0.3rem 0.6rem;
    font-size: 0.8rem;
}

.btn-full {
    width: 100%;
}

.btn-primary {
    background: var(--accent-primary);
    color: #0b0f17;
}

.btn-primary:hover {
    background: #67d0fb;
}

.btn-secondary {
    background: var(--bg-elevated);
    color: var(--text-primary);
    border-color: var(--border-subtle);
}

.btn-secondary:hover {
    border-color: var(--border-strong);
}

.btn-success {
    background: var(--accent-success);
    color: #052e16;
}

.btn-ghost {
    background: transparent;
    color: var(--text-muted);
    border-color: var(--border-subtle);
}

.btn-ghost.active,
.btn-accent-outline.active {
    background: var(--accent-primary);
    color: #0b0f17;
}

.btn-accent-outline {
    background: transparent;
    color: var(--accent-primary);
    border-color: var(--border-strong);
}

.btn-danger-outline {
    background: transparent;
    color: var(--accent-danger);
    border-color: rgba(239, 68, 68, 0.5);
}

.btn-danger-outline.active {
    background: var(--accent-danger);
    color: #ffffff;
}

.badge {
    display: inline-block;
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    color: var(--text-muted);
    font-size: 0.75rem;
    font-weight: 700;
    padding: 0.18rem 0.52rem;
    border-radius: 999px;
    margin-right: 0.3rem;
}

.badge-accent {
    background: rgba(56, 189, 248, 0.15);
    color: var(--accent-primary);
    border-color: rgba(56, 189, 248, 0.35);
}

.badge-warn {
    background: rgba(245, 158, 11, 0.15);
    color: #fbbf24;
    border-color: rgba(245, 158, 11, 0.4);
}

.badge-success {
    background: rgba(34, 197, 94, 0.16);
    color: #4ade80;
    border-color: rgba(34, 197, 94, 0.4);
}

input[type="text"],
input[type="email"],
input[type="password"],
input[type="number"],
input[type="search"],
select {
    background: var(--bg-input);
    color: var(--text-primary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 0.48rem 0.65rem;
    font-size: 0.9rem;
}

/* Dashboard */
.hero-banner {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    background: linear-gradient(135deg, #162235 0%, #111827 100%);
    border-color: var(--border-strong);
}

.hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
}

.kpi-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    gap: 1rem;
}

.kpi-card strong {
    display: block;
    font-size: 1.75rem;
    margin: 0.25rem 0;
    color: var(--accent-primary);
}

.dashboard-two-col {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 1rem;
}

.settings-form {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
}

.settings-form label {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    font-size: 0.88rem;
}

.settings-form label.toggle-chip {
    flex-direction: row;
    align-items: center;
}

/* Academia Profesional, Escalera 3 Fases y Diagnóstico */
.academy-hero-grid {
    display: grid;
    grid-template-columns: 1.5fr 1fr;
    gap: 1rem;
    margin-bottom: 0.5rem;
}

@media (max-width: 900px) {
    .academy-hero-grid {
        grid-template-columns: 1fr;
    }
}

.recommended-lesson-card {
    background: linear-gradient(135deg, #16253b 0%, #111827 100%);
    border-color: var(--border-strong);
}

.diagnostic-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    margin-top: 0.55rem;
}

.module-header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
}

.module-mini-bar {
    min-width: 170px;
}

.module-progress-wrap {
    margin-top: 0.65rem;
}

.module-progress-labels {
    display: flex;
    justify-content: space-between;
    font-size: 0.82rem;
    margin-bottom: 0.3rem;
    color: var(--text-muted);
}

.module-progress-track {
    width: 100%;
    height: 8px;
    background: var(--bg-input);
    border-radius: 999px;
    overflow: hidden;
    border: 1px solid var(--border-subtle);
}

.module-progress-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--accent-primary), #22c55e);
    border-radius: 999px;
}

.lessons-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(255px, 1fr));
    gap: 0.65rem;
    margin-top: 0.75rem;
}

.lesson-tile {
    text-align: left;
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 0.78rem;
    color: var(--text-primary);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 0.28rem;
}

.lesson-tile:hover {
    border-color: var(--accent-primary);
}

.lesson-tile.status-completed,
.lesson-tile.status-mastered {
    border-color: rgba(34, 197, 94, 0.55);
}

.lesson-tile.status-recommended {
    border-color: var(--accent-primary);
    box-shadow: 0 0 0 1px rgba(56, 189, 248, 0.4);
}

.lesson-tile-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.4rem;
}

.lesson-status-pill {
    font-size: 0.72rem;
    color: var(--text-muted);
    font-weight: 700;
}

.lesson-num {
    color: var(--accent-primary);
    font-size: 0.78rem;
    font-weight: 800;
}

.lesson-title {
    font-weight: 700;
    font-size: 0.93rem;
}

.lesson-objective {
    font-size: 0.8rem;
    color: var(--text-muted);
    line-height: 1.35;
}

.lesson-meta {
    font-size: 0.76rem;
    color: var(--accent-primary);
    margin-top: 0.15rem;
}

.practice-ladder-bar {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 0.6rem;
    margin: 0.75rem 0 0.9rem;
}

.ladder-step-btn {
    text-align: left;
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 0.68rem 0.85rem;
    color: var(--text-primary);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
}

.ladder-step-btn.active {
    border-color: var(--accent-primary);
    background: rgba(56, 189, 248, 0.12);
}

.ladder-step-title {
    font-weight: 700;
    font-size: 0.88rem;
}

.ladder-step-meta {
    font-size: 0.78rem;
    color: var(--text-muted);
}

.ladder-step-loops {
    font-size: 0.75rem;
    color: var(--accent-primary);
    font-weight: 700;
}

.lesson-transport-row {
    margin-bottom: 0.75rem;
}

.lesson-eval-bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    margin-top: 0.9rem;
    padding-top: 0.85rem;
    border-top: 1px solid var(--border-subtle);
}

.eval-buttons-row,
.stage-speed-pills,
.duration-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
}

.lesson-topbar,
.lesson-head-row,
.panel-header-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 0.75rem;
}

.unlocked-songs-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 0.6rem;
}

.unlocked-song-chip {
    text-align: left;
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 0.65rem;
    color: var(--text-primary);
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
}

/* Catálogo 200 canciones */
.filters-bar {
    display: grid;
    grid-template-columns: 2fr repeat(3, 1fr);
    gap: 0.75rem;
}

@media (max-width: 820px) {
    .filters-bar {
        grid-template-columns: 1fr;
    }
}

.songs-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(265px, 1fr));
    gap: 0.9rem;
}

.song-card {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.55rem;
    margin-bottom: 0;
}

.song-card-specs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    font-size: 0.8rem;
    color: var(--text-muted);
}

/* Reproductor, Tablatura y Mástil */
.player-header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
}

.player-transport {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
}

.transport-main-btns,
.transport-sliders {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.65rem;
}

.timeline-scrubber-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.65rem;
    padding: 0.45rem 0.65rem;
    background: var(--bg-input);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
}

.seek-slider {
    flex: 1 1 200px;
}

.sections-jump-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
}

.real-audio-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
    gap: 1rem;
    margin-top: 0.65rem;
}

.real-audio-box {
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 0.85rem;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
}

.stem-file-inputs {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    font-size: 0.82rem;
}

.stem-file-inputs label,
.real-audio-box label {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    font-size: 0.82rem;
}

.real-audio-box label.toggle-chip {
    flex-direction: row;
    align-items: center;
}

.control-group {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    min-width: 170px;
}

.toggle-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    padding: 0.42rem 0.7rem;
    border-radius: var(--radius-sm);
    font-size: 0.85rem;
    cursor: pointer;
}

.wait-banner {
    background: rgba(250, 204, 21, 0.14);
    border: 1px solid rgba(250, 204, 21, 0.55);
    color: #fef08a;
    border-radius: var(--radius-md);
    padding: 0.65rem 1rem;
    margin-bottom: 1rem;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem;
}

.visual-stage {
    padding: 0.75rem;
}

.tablature-mount,
.fretboard-mount {
    width: 100%;
    overflow-x: auto;
}

.fretboard-svg {
    width: 100%;
    min-width: 780px;
    height: auto;
    display: block;
    cursor: pointer;
}

.fret-note-waiting {
    filter: drop-shadow(0 0 8px rgba(253, 224, 71, 0.85));
}

.finger-legend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.8rem;
    margin-top: 0.6rem;
    font-size: 0.82rem;
}

.dot-legend {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
}

.dot-legend i {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    font-style: normal;
    font-weight: 800;
    color: #0b0f17;
    font-size: 0.75rem;
}

.player-panels-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
    gap: 1rem;
}

.repeater-sections,
.repeater-form,
.saved-loops-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    margin-bottom: 0.6rem;
    align-items: center;
}

.repeater-form input[type="number"] {
    width: 68px;
}

.stems-list {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
}

.stem-row {
    display: grid;
    grid-template-columns: 120px 1fr auto auto;
    align-items: center;
    gap: 0.45rem;
}

.stem-name {
    font-size: 0.85rem;
    font-weight: 600;
}

.tone-knobs-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.5rem;
    margin: 0.75rem 0;
}

.tone-knobs-grid > div {
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 0.45rem;
    text-align: center;
}

.tone-knobs-grid span {
    display: block;
    font-size: 0.72rem;
    color: var(--text-muted);
}

/* Cambios 1 minuto & Rutina */
.curated-pairs-row,
.routine-config-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
}

.changes-selectors {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    margin-bottom: 0.75rem;
}

.changes-diagrams-row {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 1rem;
    margin-top: 1rem;
}

@media (max-width: 700px) {
    .changes-diagrams-row {
        grid-template-columns: 1fr;
    }
}

.diagram-box {
    display: flex;
    justify-content: center;
    padding: 0.75rem;
    border-radius: var(--radius-md);
    border: 2px solid transparent;
    background: var(--bg-elevated);
}

.diagram-box.active-target {
    border-color: var(--accent-primary);
}

.chord-diagram-svg {
    width: 150px;
    height: auto;
}

.changes-counter-core {
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.4rem;
}

.timer-circle {
    font-size: 1.35rem;
    font-weight: 800;
    color: var(--accent-warn);
}

.counter-big {
    font-size: 3rem;
    font-weight: 900;
    line-height: 1;
    color: var(--accent-primary);
}

.changes-btns {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
    margin-top: 0.4rem;
}

.history-svg {
    width: 100%;
    max-width: 560px;
    height: auto;
}

.routine-timer-bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
}

.routine-timer-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
}

.timer-readout {
    font-size: 1.5rem;
    font-weight: 800;
    color: var(--accent-primary);
    margin-right: 0.5rem;
}

.routine-blocks-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 1rem;
}

.routine-block-card {
    cursor: pointer;
    transition: border-color 0.15s ease;
}

.routine-block-card:hover {
    border-color: var(--border-strong);
}

.routine-block-card.active-block {
    border-color: var(--accent-primary);
    box-shadow: 0 0 0 1px rgba(56, 189, 248, 0.35);
}

.routine-block-card.done-block {
    border-color: rgba(34, 197, 94, 0.5);
}

.routine-stage-card {
    border-color: var(--border-strong);
}

/* Modal Afinador */
.tuner-modal-root {
    display: none;
    position: fixed;
    inset: 0;
    z-index: 80;
    align-items: center;
    justify-content: center;
    padding: 1rem;
}

.tuner-modal-root.open {
    display: flex;
}

.modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.72);
}

.modal-card {
    position: relative;
    z-index: 2;
    background: var(--bg-surface);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-lg);
    padding: 1.35rem;
    width: 100%;
    max-width: 560px;
    box-shadow: var(--shadow-card);
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    margin-bottom: 1rem;
}

.tuner-controls-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
    align-items: flex-end;
    margin-bottom: 1rem;
}

.tuner-controls-row label {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    font-size: 0.82rem;
}

.tuner-gauge-box {
    text-align: center;
    background: var(--bg-input);
    border-radius: var(--radius-md);
    padding: 0.75rem;
    margin-bottom: 1rem;
}

.tuner-svg {
    width: 260px;
    height: auto;
}

.tuner-note {
    display: block;
    font-size: 2rem;
    font-weight: 900;
}

.tuner-strings-grid {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 0.45rem;
}

@media (max-width: 520px) {
    .tuner-strings-grid {
        grid-template-columns: repeat(3, 1fr);
    }
}

.tuner-string-btn {
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    color: var(--text-primary);
    border-radius: var(--radius-sm);
    padding: 0.5rem 0.25rem;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.tuner-string-btn:hover {
    border-color: var(--accent-primary);
}

.str-num {
    font-size: 0.7rem;
    color: var(--text-muted);
}

.mp3-form {
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
    max-width: 520px;
}

.mp3-form label {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
}

.mp3-status-box {
    margin-top: 1rem;
    padding: 0.85rem;
    background: var(--bg-elevated);
    border-radius: var(--radius-sm);
}

/* v3: Dedos Pivote, Truco Clave, Air Changes y 1-Min Changes integrado */
.badge-pivot {
    background: rgba(251, 191, 36, 0.16);
    color: #fbbf24;
    border-color: rgba(251, 191, 36, 0.55);
}

.pivot-badge-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-bottom: 0.45rem;
}

.key-tip-banner {
    background: rgba(251, 191, 36, 0.1);
    border: 1px solid rgba(251, 191, 36, 0.45);
    color: #fef3c7;
    border-radius: var(--radius-sm);
    padding: 0.65rem 0.9rem;
    margin-bottom: 0.75rem;
    font-size: 0.9rem;
}

.air-changes-banner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem;
    background: rgba(56, 189, 248, 0.1);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-sm);
    padding: 0.65rem 0.9rem;
    margin-bottom: 0.85rem;
}

.inline-omc-card {
    border-color: rgba(251, 191, 36, 0.45);
}

.inline-omc-diagrams {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 1rem;
    margin-top: 0.5rem;
}

.fret-note-pivot {
    filter: drop-shadow(0 0 6px rgba(251, 191, 36, 0.65));
}

/* Profesor Visual Animado, Guía desde Cero, 4 Tareas y Traductor en Vivo */
.zero-beginner-card {
    background: linear-gradient(135deg, #1b2234 0%, #111827 100%);
    border-color: rgba(251, 191, 36, 0.45);
}

.zero-guide-list {
    margin: 0.4rem 0 0.75rem 1.15rem;
    padding: 0;
    line-height: 1.55;
}

.zero-two-col {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 0.9rem;
}

.zero-info-box {
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 0.85rem;
}

.zero-info-box h4 {
    margin: 0 0 0.5rem;
}

.zero-info-box ul {
    margin: 0;
    padding-left: 1.1rem;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    font-size: 0.9rem;
}

.interactive-tab-sandbox {
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 0.75rem;
    margin-bottom: 0.85rem;
}

.tab-demo-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
}

.lesson-explain-grid {
    display: grid;
    grid-template-columns: 1.15fr 1fr;
    gap: 1.15rem;
    align-items: start;
}

@media (max-width: 920px) {
    .lesson-explain-grid {
        grid-template-columns: 1fr;
    }
}

.lesson-visual-col {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
}

.lesson-anim-card {
    background: var(--bg-elevated);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-sm);
    padding: 0.8rem;
}

.lesson-anim-head h4 {
    margin: 0.35rem 0 0.5rem;
    font-size: 0.95rem;
}

.anim-demo-svg {
    width: 100%;
    height: auto;
    display: block;
    border-radius: 8px;
}

.lesson-anim-caption {
    margin: 0.5rem 0 0;
    font-size: 0.84rem;
}

.lesson-tasks-box {
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 0.85rem;
}

.lesson-tasks-box h4 {
    margin: 0 0 0.6rem;
    font-size: 0.95rem;
}

.lesson-tasks-list {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
}

.lesson-task-item {
    display: flex;
    align-items: flex-start;
    gap: 0.6rem;
    background: var(--bg-input);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 0.55rem 0.7rem;
    cursor: pointer;
}

.lesson-task-item input[type="checkbox"] {
    margin-top: 0.25rem;
    accent-color: var(--accent-success);
    width: 16px;
    height: 16px;
}

.lesson-task-item p {
    margin: 0.15rem 0 0;
    font-size: 0.84rem;
}

.live-translator-banner {
    background: rgba(56, 189, 248, 0.12);
    border: 1px solid var(--border-strong);
    color: #e0f2fe;
    border-radius: var(--radius-sm);
    padding: 0.65rem 0.95rem;
    margin-bottom: 0.75rem;
    font-size: 0.95rem;
    font-weight: 700;
}

/* Animaciones SVG suaves sin librerías */
@keyframes pickStroke {
    0%, 100% { transform: translateY(0px); }
    45% { transform: translateY(34px); }
    55% { transform: translateY(34px); }
}

@keyframes stringVibrate {
    0%, 40%, 100% { transform: translateY(0px); }
    48% { transform: translateY(2.5px); }
    54% { transform: translateY(-2.5px); }
    62% { transform: translateY(1.5px); }
    70% { transform: translateY(-1px); }
}

@keyframes pulseOk {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.55; }
}

@keyframes playheadScan {
    0% { transform: translateX(0px); }
    100% { transform: translateX(260px); }
}

@keyframes pendulumArm {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(52px); }
}

@keyframes fingerHop {
    0%, 35%, 100% { transform: translate(0px, 0px); }
    55%, 85% { transform: translate(58px, 0px); }
}

@keyframes slideBox {
    0%, 30%, 100% { transform: translateX(0px); }
    55%, 85% { transform: translateX(85px); }
}

@keyframes bendPush {
    0%, 25%, 100% { transform: translateY(0px); }
    55%, 80% { transform: translateY(-20px); }
}

.anim-pick-stroke { animation: pickStroke 1.6s ease-in-out infinite; }
.anim-string-vibrate { animation: stringVibrate 1.6s linear infinite; }
.anim-pulse-ok { animation: pulseOk 1.5s ease-in-out infinite; }
.anim-playhead-scan { animation: playheadScan 3.2s linear infinite; }
.anim-pendulum-arm { animation: pendulumArm 1.1s ease-in-out infinite; }
.anim-finger-hop { animation: fingerHop 2.2s ease-in-out infinite; }
.anim-palm-rest { animation: pulseOk 1.8s ease-in-out infinite; }
.anim-slide-box { animation: slideBox 2.4s ease-in-out infinite; }
.anim-bend-push { animation: bendPush 2.2s ease-in-out infinite; }

/* ============================================================================
   v4 Fase 1: Tarjeta El Truco Clave, Troubleshooting, Criterio de Superación,
   Barra Mano Péndulo DOM en Vivo y Widget SVG de Anatomía Eléctrica
   ============================================================================ */

.step-plan-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
    margin-bottom: 0.15rem;
}

.pro-trick-highlight-card {
    background: linear-gradient(135deg, rgba(251, 191, 36, 0.16) 0%, rgba(15, 23, 42, 0.92) 100%);
    border: 2px solid rgba(251, 191, 36, 0.65);
    border-radius: var(--radius-md);
    padding: 0.85rem 1.05rem;
    margin-bottom: 0.8rem;
    box-shadow: 0 6px 18px rgba(251, 191, 36, 0.08);
}

.pro-trick-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
    margin-bottom: 0.35rem;
}

.pro-trick-highlight-card h4 {
    margin: 0 0 0.25rem;
    color: #fef08a;
    font-size: 1.02rem;
}

.pro-trick-highlight-card p {
    margin: 0;
    color: #f8fafc;
    font-size: 0.92rem;
    line-height: 1.48;
}

.troubleshooting-box {
    background: var(--bg-elevated);
    border: 1px solid rgba(249, 115, 22, 0.45);
    border-radius: var(--radius-sm);
    padding: 0.65rem 0.85rem;
}

.troubleshooting-box summary {
    cursor: pointer;
    font-weight: 700;
    color: #fdba74;
    font-size: 0.92rem;
    user-select: none;
}

.troubleshooting-list {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    margin-top: 0.65rem;
}

.troubleshooting-item {
    background: var(--bg-input);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 0.55rem 0.7rem;
}

.troubleshooting-item strong {
    display: block;
    color: #fde68a;
    font-size: 0.88rem;
    margin-bottom: 0.2rem;
}

.troubleshooting-item p {
    margin: 0;
    font-size: 0.85rem;
    color: var(--text-primary);
}

.pass-criteria-box {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.65rem;
    background: rgba(34, 197, 94, 0.1);
    border: 1px solid rgba(34, 197, 94, 0.45);
    border-radius: var(--radius-sm);
    padding: 0.7rem 0.95rem;
    margin-top: 0.85rem;
}

.pass-criteria-box p {
    margin: 0;
    font-size: 0.92rem;
}

/* Barra Mano Péndulo DOM sincronizada en vivo */
.pendulum-strum-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    background: #10192b;
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-sm);
    padding: 0.55rem 0.85rem;
    margin-bottom: 0.65rem;
}

.pendulum-bar-label {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    font-size: 0.82rem;
}

.pendulum-slots-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    align-items: center;
}

.pendulum-slot {
    min-width: 44px;
    padding: 0.3rem 0.45rem;
    border-radius: 8px;
    border: 1px solid var(--border-subtle);
    background: var(--bg-elevated);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    transition: transform 0.08s ease, border-color 0.08s ease, background 0.08s ease;
}

.pendulum-slot .pendulum-arrow {
    font-size: 1.25rem;
    font-weight: 900;
    line-height: 1.1;
    color: #38bdf8;
}

.pendulum-slot.is-ghost .pendulum-arrow {
    color: rgba(148, 163, 184, 0.45);
    font-size: 1.05rem;
    font-weight: 700;
}

.pendulum-slot .pendulum-count {
    font-size: 0.7rem;
    color: var(--text-muted);
    font-weight: 700;
}

.pendulum-slot.is-active {
    background: rgba(251, 191, 36, 0.22);
    border-color: #fbbf24;
    transform: translateY(-2px) scale(1.06);
}

.pendulum-slot.is-active .pendulum-arrow,
.pendulum-slot.is-active .pendulum-count {
    color: #fbbf24;
}

/* Diagrama Interactivo SVG de Anatomía de la Guitarra Eléctrica */
.guitar-anatomy-widget {
    border-color: rgba(56, 189, 248, 0.45);
    margin-bottom: 1rem;
}

.anatomy-pills-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin: 0.65rem 0;
}

.anatomy-svg-stage {
    width: 100%;
    overflow-x: auto;
    margin-bottom: 0.75rem;
}

.anatomy-guitar-svg {
    width: 100%;
    min-width: 520px;
    max-height: 230px;
    height: auto;
    display: block;
    border-radius: var(--radius-sm);
}

.anatomy-clickable {
    cursor: pointer;
    transition: opacity 0.15s ease;
}

.anatomy-clickable:hover {
    opacity: 0.9;
}

.anatomy-detail-card {
    background: var(--bg-elevated);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-sm);
    padding: 0.9rem 1rem;
}

.anatomy-detail-header {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    margin-bottom: 0.45rem;
}

.anatomy-detail-header h4 {
    margin: 0;
    font-size: 1.05rem;
}

.anatomy-what {
    margin: 0 0 0.7rem;
    line-height: 1.5;
}

.anatomy-styles-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 0.65rem;
    margin-bottom: 0.65rem;
}

.anatomy-style-box {
    background: var(--bg-input);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 0.6rem 0.75rem;
}

.anatomy-style-box.indie-box {
    border-left: 3px solid #38bdf8;
}

.anatomy-style-box.rock-box {
    border-left: 3px solid #f97316;
}

.anatomy-style-box strong {
    display: block;
    font-size: 0.85rem;
    margin-bottom: 0.25rem;
}

.anatomy-style-box p {
    margin: 0;
    font-size: 0.85rem;
    color: var(--text-muted);
}

.anatomy-tip {
    margin: 0;
    font-size: 0.88rem;
    color: #fef3c7;
}
```

### `public_html/css/layout.css`

```css
/* Estructura base, navegación superior y responsividad móvil */
*,
*::before,
*::after {
    box-sizing: border-box;
}

body {
    margin: 0;
    background: radial-gradient(circle at top right, #162033 0%, var(--bg-app) 55%);
    color: var(--text-primary);
    font-family: var(--font-sans);
    line-height: 1.5;
    min-height: 100vh;
}

.topbar {
    position: sticky;
    top: 0;
    z-index: 40;
    background: rgba(11, 15, 23, 0.92);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border-subtle);
}

.topbar-inner {
    max-width: 1340px;
    margin: 0 auto;
    padding: 0.65rem 1rem;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
}

.brand {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--text-primary);
    text-decoration: none;
    font-size: 1.05rem;
    letter-spacing: -0.02em;
}

.main-nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
}

.nav-btn {
    background: transparent;
    color: var(--text-muted);
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    padding: 0.42rem 0.75rem;
    font-size: 0.9rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
}

.nav-btn:hover,
.nav-btn.active {
    color: var(--text-primary);
    background: var(--bg-elevated);
    border-color: var(--border-strong);
}

.topbar-tools {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
}

.stat-pill {
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    padding: 0.25rem 0.6rem;
    border-radius: 999px;
    font-size: 0.8rem;
    font-weight: 700;
}

.app-main {
    max-width: 1340px;
    margin: 0 auto;
    padding: 1.25rem 1rem 3rem;
}

.hidden {
    display: none !important;
}

/* Aviso elegante de rotación horizontal en pantallas móviles < 768px en portrait */
.landscape-lock-overlay {
    display: none;
}

@media (max-width: 767px) and (orientation: portrait) {
    .landscape-lock-overlay:not(.bypassed) {
        display: flex;
        position: fixed;
        inset: 0;
        z-index: 90;
        background: rgba(11, 15, 23, 0.96);
        align-items: center;
        justify-content: center;
        padding: 1.5rem;
    }
}

.landscape-lock-card {
    max-width: 360px;
    background: var(--bg-surface);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-lg);
    padding: 1.75rem;
    text-align: center;
    box-shadow: var(--shadow-card);
}

.rotate-icon {
    font-size: 2.5rem;
    margin-bottom: 0.75rem;
}

```

### `public_html/css/tokens.css`

```css
/* Design Tokens - Dark Studio / Pedalboard Theme */
:root {
    --bg-app: #0b0f17;
    --bg-surface: #131a26;
    --bg-elevated: #1a2333;
    --bg-input: #0e141f;
    --border-subtle: rgba(148, 163, 184, 0.18);
    --border-strong: rgba(56, 189, 248, 0.45);

    --text-primary: #f8fafc;
    --text-muted: #94a3b8;

    --accent-primary: #38bdf8;
    --accent-secondary: #818cf8;
    --accent-success: #22c55e;
    --accent-warn: #f59e0b;
    --accent-danger: #ef4444;

    /* Código de colores dedos */
    --finger-open: #38bdf8;
    --finger-1: #3b82f6;
    --finger-2: #22c55e;
    --finger-3: #f97316;
    --finger-4: #a855f7;

    --radius-sm: 6px;
    --radius-md: 12px;
    --radius-lg: 16px;
    --shadow-card: 0 10px 30px rgba(0, 0, 0, 0.35);
    --font-sans: system-ui, -apple-system, 'Segoe UI', Roboto, Ubuntu, sans-serif;
}

```

### `public_html/index.html`

```html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#0b0f17">
    <title>GuitarLab Studio — Plataforma de Guitarra Eléctrica</title>
    <link rel="manifest" href="./manifest.json">
    <link rel="stylesheet" href="./css/tokens.css">
    <link rel="stylesheet" href="./css/layout.css">
    <link rel="stylesheet" href="./css/components.css">
</head>
<body>
    <header class="topbar">
        <div class="topbar-inner">
            <a href="#/dashboard" class="brand" aria-label="Inicio GuitarLab Studio">
                <span class="brand-mark">🎸</span>
                <span>GuitarLab <strong>Studio</strong></span>
            </a>

            <nav class="main-nav" aria-label="Navegación principal">
                <button type="button" class="nav-btn" data-route="dashboard">Panel</button>
                <button type="button" class="nav-btn" data-route="academy" id="nav-btn-academy">Academia (72)</button>
                <button type="button" class="nav-btn" data-route="songs">Repertorio (200)</button>
                <button type="button" class="nav-btn" data-route="routine">Rutina Hoy</button>
                <button type="button" class="nav-btn" data-route="changes">Cambios 1-Min</button>
                <button type="button" class="nav-btn" data-route="mp3">Importar MP3</button>
            </nav>

            <div class="topbar-tools">
                <span class="stat-pill" id="topbar-xp" title="Nivel y experiencia">Niv. 0 · 0 XP</span>
                <span class="stat-pill" id="topbar-streak" title="Racha diaria">🔥 0d</span>
                <button type="button" class="btn btn-xs btn-secondary" id="btn-toggle-lefthanded" title="Invertir mástil para zurdos">Zurdo: OFF</button>
                <button type="button" class="btn btn-xs btn-primary" id="btn-open-global-tuner">🎛 Afinador</button>
            </div>
        </div>
    </header>

    <main id="app-view-mount" class="app-main"></main>

    <div id="tuner-modal-root" class="tuner-modal-root"></div>

    <script type="module" src="./js/main.js"></script>
</body>
</html>
```

### `public_html/js/audio/audio_engine.js`

```javascript
/**
 * Motor Maestro de Audio y Reloj Sincronizado (<15ms).
 * Usa un ancla temporal hardware única (playbackOriginTime en AudioContext.currentTime)
 * para garantizar sincronización perfecta entre Batería, Bajo, Teclados, Guitarra y Tablatura.
 */

import { StemsMixer } from './stems_mixer.js';
import { GuitarSynth } from './synth_guitar.js';
import { RhythmSynth } from './synth_rhythm.js';
import { createTimePitchWorklet } from './worklet_timeshift.js';
import { getStringFretMidi } from '../config/tunings.js';
import { chordToFretNotes } from '../config/chords.js';
import { loadLocalAudioBlob, loadSongRealStems } from '../store/local_store.js';

export class AudioEngine {
    constructor() {
        this.ctx = null;
        this.mixer = null;
        this.guitarSynth = null;
        this.rhythmSynth = null;
        this.workletNode = null;

        this.isPlaying = false;
        this.isWaitingForNote = false;
        this.waitingEvent = null;

        this.song = null;
        this.chart = null;
        this.tier = 'standard';
        this.cachedEventsKey = '';
        this.cachedEventsList = [];

        this.speedPct = 100;
        this.transposeSemitones = 0;
        this.a4Hz = 440;
        this.userLatencyMs = 0;
        this.countInEnabled = true;

        this.loopEnabled = false;
        this.loopStartBar = 1;
        this.loopEndBar = 4;
        this.autoSpeedEnabled = false;
        this.targetSpeedPct = 100;
        this.cleanLoopsStreak = 0;

        // Entrenamiento activo: claqueta de subdivisión y modo alterno Guía / Solo Banda
        this.metronomeMode = 'off'; // 'off' | 'quarters' | 'eighths'
        this.coachDropOutEnabled = false;
        this.loopIteration = 1;

        this.waitModeEnabled = false;
        this.currentBeat = 0;
        this.totalBeats = 16;
        this.beatsPerBar = 4;

        // Ancla temporal única en segundos de AudioContext (evita deriva y jitter)
        this.playbackOriginTime = 0;
        this.entryCtxTime = 0;
        this.schedulerTimerId = null;
        this.rafId = null;
        this.scheduledEvents = new Set();
        this.lastScheduledBeat = -0.01;

        this.importedBuffer = null;
        this.importedSource = null;
        this.customStemBuffers = null;
        this.customStemSources = [];
        this.customAudioOffsetSec = 0;
        this.centerSuppressionLevel = 0.75;
        this.playSynthGuitarOverRealAudio = false;

        this.loopHits = 0;
        this.loopTotal = 0;
        this.missedBars = new Set();

        this.callbacks = {
            onFrame: null,
            onLoopComplete: null,
            onWaitStateChange: null,
            onPlaybackEnd: null,
        };
    }

    /**
     * Inicializa el AudioContext y el grafo de mezcla; solo reanuda el audio si proviene de gesto de usuario.
     *
     * @param {boolean} resumeNow True cuando el usuario pulsa Play o interactúa directamente.
     * @returns {Promise<AudioContext>}
     */
    async ensureContext(resumeNow = true) {
        if (!this.ctx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new Ctx({ latencyHint: 'interactive' });
            this.mixer = new StemsMixer(this.ctx);
            this.guitarSynth = new GuitarSynth(this.ctx, this.mixer.getChannelNode('guitar'));
            this.rhythmSynth = new RhythmSynth(this.ctx, this.mixer);
            this.workletNode = await Promise.race([
                createTimePitchWorklet(this.ctx),
                new Promise((resolve) => setTimeout(() => resolve(null), 500)),
            ]).catch(() => null);
            if (this.workletNode) {
                this.workletNode.connect(this.mixer.getChannelNode('other'));
            }
        }
        if (resumeNow && this.ctx.state === 'suspended') {
            await this.ctx.resume().catch(() => {});
        }
        return this.ctx;
    }

    /**
     * Carga una canción o ejercicio y resuelve pistas reales adjuntas en IndexedDB si existen.
     *
     * @param {object} song Registro completo con sync_notes_json y tone_preset_json.
     * @param {string} tier Capa inicial (basic, standard, full).
     */
    async loadSong(song, tier = 'standard') {
        this.stop();
        await this.ensureContext(false);

        this.song = song;
        this.chart = song.sync_notes_json;
        this.tier = tier;
        this.cachedEventsKey = '';
        this.cachedEventsList = [];
        this.guitarSynth.applyTonePreset(song.tone_preset_json);

        const ts = (this.chart && this.chart.time_signature) || song.time_signature || '4/4';
        this.beatsPerBar = Number(ts.split('/')[0]) || 4;
        const totalBars = (this.chart && this.chart.total_bars) || 4;
        this.totalBeats = totalBars * this.beatsPerBar;

        this.loopStartBar = 1;
        this.loopEndBar = totalBars;
        this.currentBeat = 0;
        this.loopIteration = 1;

        await this.reloadAttachedAudio();
    }

    /**
     * Configura la claqueta pedagógica sincronizada al reloj maestro.
     *
     * @param {'off'|'quarters'|'eighths'} mode Modo de claqueta.
     */
    setMetronomeMode(mode) {
        this.metronomeMode = ['off', 'quarters', 'eighths'].includes(mode) ? mode : 'off';
    }

    /**
     * Activa o desactiva el Modo Entrenador Alterno (1 vuelta con guitarra guía, 1 vuelta solo banda).
     *
     * @param {boolean} enabled True para alternar guía/banda en cada bucle.
     */
    setCoachDropOut(enabled) {
        this.coachDropOutEnabled = Boolean(enabled);
        this.loopIteration = 1;
    }

    /**
     * Indica si en la vuelta actual el entrenador silencia automáticamente la guitarra guía.
     *
     * @returns {boolean}
     */
    isGuideSuppressedByCoach() {
        return Boolean(this.coachDropOutEnabled && (this.loopIteration % 2 === 0));
    }

    /**
     * Carga audio real (MP3 único o stems separados) asociado a la canción actual.
     *
     * @returns {Promise<boolean>}
     */
    async reloadAttachedAudio() {
        this.importedBuffer = null;
        this.customStemBuffers = null;
        this.customAudioOffsetSec = 0;

        if (!this.song) return false;

        if (this.song.id > 0) {
            const realStems = await loadSongRealStems(this.song.id).catch(() => null);
            if (realStems && realStems.tracks) {
                this.customAudioOffsetSec = Number(realStems.offsetSec) || 0;
                this.centerSuppressionLevel = realStems.suppressCenter === false ? 0 : 0.75;
                if (realStems.mode === 'single_mp3' && realStems.tracks.backing) {
                    this.importedBuffer = await this.ctx.decodeAudioData(realStems.tracks.backing.slice(0));
                    this.syncTotalBeatsToRealAudio(this.importedBuffer.duration);
                    return true;
                }
                if (realStems.mode === 'multi_stems') {
                    const decoded = {};
                    let maxDur = 0;
                    for (const ch of ['drums', 'bass', 'other', 'guitar']) {
                        if (realStems.tracks[ch]) {
                            decoded[ch] = await this.ctx.decodeAudioData(realStems.tracks[ch].slice(0));
                            maxDur = Math.max(maxDur, decoded[ch].duration);
                        }
                    }
                    if (Object.keys(decoded).length > 0) {
                        this.customStemBuffers = decoded;
                        this.syncTotalBeatsToRealAudio(maxDur);
                        return true;
                    }
                }
            }
        }

        if (this.song.stems_json && this.song.stems_json.localAudioKey) {
            const blobRec = await loadLocalAudioBlob(this.song.stems_json.localAudioKey).catch(() => null);
            if (blobRec && blobRec.buffer) {
                this.importedBuffer = await this.ctx.decodeAudioData(blobRec.buffer.slice(0));
                this.syncTotalBeatsToRealAudio(this.importedBuffer.duration);
                return true;
            }
        }

        return false;
    }

    /**
     * Ajusta totalBeats a la duración real del audio adjunto para no cortar la canción.
     *
     * @param {number} durationSec Duración total del AudioBuffer en segundos.
     */
    syncTotalBeatsToRealAudio(durationSec) {
        if (!durationSec || durationSec <= 0) return;
        const beatSec = this.getBeatDurationSec();
        const audioBeats = Math.ceil(Math.max(1, durationSec - this.customAudioOffsetSec) / beatSec);
        if (audioBeats > this.totalBeats) {
            this.totalBeats = audioBeats;
        }
    }

    /**
     * Ajusta en vivo el nivel de atenuación del canal central (0..1) sin cortar graves.
     *
     * @param {number} level Nivel entre 0 y 1.
     */
    setCenterSuppression(level) {
        this.centerSuppressionLevel = Math.max(0, Math.min(1, Number(level) || 0));
        if (this.workletNode && this.ctx) {
            this.workletNode.parameters.get('midSideCancel').setValueAtTime(this.centerSuppressionLevel, this.ctx.currentTime);
        }
    }

    /**
     * Indica si la canción actual usa pistas reales adjuntas por el usuario.
     *
     * @returns {boolean}
     */
    hasRealAudioAttached() {
        return Boolean(this.importedBuffer || this.customStemBuffers);
    }

    /**
     * Devuelve los eventos de la capa activa con caché y adaptación a la afinación de la canción.
     *
     * @returns {Array<object>}
     */
    getActiveEvents() {
        if (!this.chart || !this.chart.layers) {
            return [];
        }
        const cacheKey = `${this.song?.id || 0}_${this.tier}_${this.chart.version || 1}`;
        if (this.cachedEventsKey === cacheKey) {
            return this.cachedEventsList;
        }

        const layers = this.chart.layers;
        let list = layers[this.tier];
        if (!list || list.length === 0) {
            list = layers.standard && layers.standard.length > 0 ? layers.standard : (layers.basic || []);
        }

        const tuning = (this.song && this.song.tuning) || 'Standard E';
        this.cachedEventsList = list.map((ev, index) => {
            const startBeat = (ev.bar - 1) * this.beatsPerBar + (ev.beat - 1);
            const notes = ev.notes && ev.notes.length > 0
                ? ev.notes
                : (ev.chord ? chordToFretNotes(ev.chord, tuning) : []);
            return {
                ...ev,
                notes,
                id: `${this.tier}_${index}`,
                startBeat,
                endBeat: startBeat + (ev.duration || 1),
            };
        }).sort((a, b) => a.startBeat - b.startBeat);

        this.cachedEventsKey = cacheKey;
        return this.cachedEventsList;
    }

    /**
     * Salta directamente a un compás concreto manteniendo el ancla temporal exacta.
     *
     * @param {number} barNumber Compás destino (1..totalBars).
     */
    seekToBar(barNumber) {
        const totalBars = Math.ceil(this.totalBeats / this.beatsPerBar);
        const targetBar = Math.max(1, Math.min(totalBars, Math.round(barNumber)));
        const wasPlaying = this.isPlaying;
        this.pause();
        this.currentBeat = (targetBar - 1) * this.beatsPerBar;
        this.lastScheduledBeat = this.currentBeat - 0.001;
        this.scheduledEvents.clear();
        if (wasPlaying) {
            this.isPlaying = true;
            this.beginAudioClock(this.ctx.currentTime + 0.03);
        }
    }

    /**
     * Inicia o reanuda la reproducción sincronizada.
     */
    async start() {
        await this.ensureContext(true);
        if (this.isPlaying) return;

        this.isPlaying = true;
        this.isWaitingForNote = false;
        this.waitingEvent = null;
        this.scheduledEvents.clear();
        this.loopHits = 0;
        this.loopTotal = 0;
        this.mixer.setSuspendedGain(false);

        if (this.loopEnabled) {
            this.currentBeat = (this.loopStartBar - 1) * this.beatsPerBar;
        }
        this.lastScheduledBeat = this.currentBeat - 0.001;

        if (this.countInEnabled) {
            this.scheduleCountIn();
        } else {
            this.beginAudioClock(this.ctx.currentTime + 0.04);
        }
    }

    /**
     * Agenda la cuenta atrás de baqueta previa al tiempo 1 exacto de entrada.
     */
    scheduleCountIn() {
        const beatSec = this.getBeatDurationSec();
        const startCtx = this.ctx.currentTime + 0.05;
        for (let i = 0; i < this.beatsPerBar; i++) {
            this.rhythmSynth.triggerClick(startCtx + i * beatSec, i === 0);
        }
        const entryTime = startCtx + this.beatsPerBar * beatSec;
        this.beginAudioClock(entryTime);
    }

    /**
     * Calcula el beat exacto correspondiente a un instante hardware AudioContext.currentTime.
     *
     * @param {number} ctxTime Instante AudioContext.currentTime.
     * @returns {number} Posición en beats.
     */
    getBeatAtTime(ctxTime) {
        return (ctxTime - this.playbackOriginTime) / this.getBeatDurationSec();
    }

    /**
     * Calcula el instante hardware exacto AudioContext.currentTime para un beat musical dado.
     *
     * @param {number} beat Beat musical.
     * @returns {number} Segundos en AudioContext.currentTime.
     */
    getTimeForBeat(beat) {
        return this.playbackOriginTime + beat * this.getBeatDurationSec();
    }

    /**
     * Arranca el bucle rAF y el Lookahead Scheduler anclados a playbackOriginTime.
     *
     * @param {number} entryTime Instante hardware exacto en el que comienza currentBeat.
     */
    beginAudioClock(entryTime) {
        const beatSec = this.getBeatDurationSec();
        this.entryCtxTime = entryTime;
        this.playbackOriginTime = entryTime - this.currentBeat * beatSec;

        if (this.customStemBuffers) {
            this.startCustomStemsBuffers(entryTime);
        } else if (this.importedBuffer) {
            this.startImportedAudioBuffer(entryTime);
        }

        clearInterval(this.schedulerTimerId);
        this.schedulerTimerId = setInterval(() => this.runAudioLookahead(), 25);
        this.runAudioLookahead();

        const tickVisual = () => {
            if (!this.isPlaying) return;
            const now = this.ctx.currentTime;

            if (now >= this.entryCtxTime && !this.isWaitingForNote) {
                this.currentBeat = Math.max(0, this.getBeatAtTime(now));

                if (this.waitModeEnabled) {
                    const pending = this.findPendingWaitEvent();
                    if (pending) {
                        this.enterWaitState(pending);
                    }
                }

                const loopEndBeat = this.loopEnabled ? this.loopEndBar * this.beatsPerBar : this.totalBeats;
                if (this.currentBeat >= loopEndBeat) {
                    if (this.loopEnabled) {
                        this.handleLoopBoundary();
                    } else {
                        this.currentBeat = 0;
                        this.stop();
                        if (this.callbacks.onPlaybackEnd) this.callbacks.onPlaybackEnd();
                        return;
                    }
                }
            }

            if (this.callbacks.onFrame) {
                const latencyBeats = (this.userLatencyMs / 1000) / this.getBeatDurationSec();
                this.callbacks.onFrame({
                    currentBeat: Math.max(0, this.currentBeat - latencyBeats),
                    beatsPerBar: this.beatsPerBar,
                    totalBeats: this.totalBeats,
                    beatDurationSec: this.getBeatDurationSec(),
                    isWaiting: this.isWaitingForNote,
                    waitingEvent: this.waitingEvent,
                    countingIn: now < this.entryCtxTime,
                    loopIteration: this.loopIteration,
                    coachSoloTurn: this.isGuideSuppressedByCoach(),
                });
            }

            this.rafId = requestAnimationFrame(tickVisual);
        };

        cancelAnimationFrame(this.rafId);
        this.rafId = requestAnimationFrame(tickVisual);
    }

    /**
     * Inicia los BufferSource sincronizados cuando el usuario cargó stems reales separados.
     *
     * @param {number} startAtCtxTime Instante exacto AudioContext.currentTime.
     */
    startCustomStemsBuffers(startAtCtxTime) {
        this.stopAllRealBuffers();
        if (!this.customStemBuffers) return;
        const offsetSec = Math.max(0, this.currentBeat * this.getBeatDurationSec() + this.customAudioOffsetSec);
        const rate = this.speedPct / 100;

        Object.entries(this.customStemBuffers).forEach(([channel, audioBuf]) => {
            if (offsetSec >= audioBuf.duration - 0.05) return;
            const src = this.ctx.createBufferSource();
            src.buffer = audioBuf;
            src.playbackRate.value = rate;
            src.preservesPitch = true;
            src.connect(this.mixer.getChannelNode(channel));
            src.start(Math.max(this.ctx.currentTime, startAtCtxTime), offsetSec);
            this.customStemSources.push(src);
        });
    }

    /**
     * Inicia un MP3 único preservando graves y atenuando centro en banda media/alta.
     *
     * @param {number} startAtCtxTime Instante AudioContext.currentTime.
     */
    startImportedAudioBuffer(startAtCtxTime) {
        this.stopAllRealBuffers();
        if (!this.importedBuffer) return;

        const src = this.ctx.createBufferSource();
        src.buffer = this.importedBuffer;
        src.playbackRate.value = this.speedPct / 100;
        src.preservesPitch = true;

        if (this.workletNode) {
            const pitchRatio = Math.pow(2, this.transposeSemitones / 12);
            this.workletNode.parameters.get('pitchRatio').setValueAtTime(pitchRatio, this.ctx.currentTime);
            this.workletNode.parameters.get('midSideCancel').setValueAtTime(this.centerSuppressionLevel, this.ctx.currentTime);
            src.connect(this.workletNode);
        } else {
            src.connect(this.mixer.getChannelNode('other'));
        }

        const offsetSec = Math.max(0, this.currentBeat * this.getBeatDurationSec() + this.customAudioOffsetSec);
        if (offsetSec < this.importedBuffer.duration - 0.05) {
            src.start(Math.max(this.ctx.currentTime, startAtCtxTime), offsetSec);
        }
        this.importedSource = src;
    }

    /**
     * Detiene todos los BufferSource de audio real en curso.
     */
    stopAllRealBuffers() {
        if (this.importedSource) {
            try { this.importedSource.stop(); this.importedSource.disconnect(); } catch {}
            this.importedSource = null;
        }
        this.customStemSources.forEach((src) => {
            try { src.stop(); src.disconnect(); } catch {}
        });
        this.customStemSources = [];
    }

    /**
     * Planifica eventos futuros exactamente sobre playbackOriginTime sin saltos ni jitter.
     */
    runAudioLookahead() {
        if (!this.isPlaying || this.isWaitingForNote || !this.chart) return;
        const now = this.ctx.currentTime;
        const beatSec = this.getBeatDurationSec();
        const lookaheadSec = 0.16;

        if (now + lookaheadSec < this.entryCtxTime) return;

        const beatNow = Math.max(this.currentBeat, this.getBeatAtTime(now));
        const windowStart = Math.min(beatNow, this.lastScheduledBeat);
        const windowEnd = Math.max(beatNow, this.getBeatAtTime(now + lookaheadSec));
        const hasRealAudio = this.hasRealAudioAttached();

        // 0. Claqueta pedagógica de pulso y subdivisión (Negras o Corcheas)
        if (this.metronomeMode !== 'off') {
            const step = this.metronomeMode === 'eighths' ? 0.5 : 1.0;
            const firstStep = Math.max(0, Math.floor(windowStart / step) * step);
            for (let b = firstStep; b < windowEnd; b += step) {
                const clickKey = `metro_${Math.round(b * 2)}`;
                if (b >= windowStart - 0.005 && !this.scheduledEvents.has(clickKey)) {
                    this.scheduledEvents.add(clickKey);
                    const exactTime = this.getTimeForBeat(b);
                    if (exactTime < now - 0.06) continue;
                    const when = Math.max(now + 0.004, exactTime);
                    const isIntBeat = Math.abs(b - Math.round(b)) < 0.001;
                    const beatInBar = Math.round(b) % this.beatsPerBar;
                    const kind = !isIntBeat ? 'sub' : (beatInBar === 0 ? 'downbeat' : 'beat');
                    this.rhythmSynth.triggerSubdivisionClick(when, kind);
                }
            }
        }

        // 1. Guitarra Karplus-Strong (se silencia en las vueltas pares del Modo Entrenador Alterno)
        if ((!hasRealAudio || this.playSynthGuitarOverRealAudio) && !this.isGuideSuppressedByCoach()) {
            const events = this.getActiveEvents();
            const tuning = this.song.tuning || 'Standard E';
            const capo = this.song.capo_fret || 0;
            for (const ev of events) {
                if (ev.startBeat >= windowStart && ev.startBeat < windowEnd && !this.scheduledEvents.has(ev.id)) {
                    this.scheduledEvents.add(ev.id);
                    const exactTime = this.getTimeForBeat(ev.startBeat);
                    if (exactTime < now - 0.08) continue;
                    const when = Math.max(now + 0.004, exactTime);
                    const durSec = Math.max(0.12, (ev.duration || 1) * beatSec);
                    (ev.notes || []).forEach((n, idx) => {
                        const midi = getStringFretMidi(n.string, n.fret, tuning, capo, this.transposeSemitones);
                        const strumOffset = ev.strum ? idx * 0.011 : 0;
                        this.guitarSynth.triggerNote(midi, when + strumOffset, durSec, n.tech || 'normal', this.a4Hz);
                    });
                }
            }
        }

        if (hasRealAudio) {
            this.lastScheduledBeat = windowEnd;
            return;
        }

        // 2. Batería de estudio sincronizada al mismo tiempo exacto
        const totalBars = Math.ceil(this.totalBeats / this.beatsPerBar);
        const drumStyle = (this.chart.backing && this.chart.backing.drum_style) || 'rock_straight';
        const barMetaList = (this.chart.backing && this.chart.backing.bar_meta) || [];

        const startBarIdx = Math.max(1, Math.floor(windowStart / this.beatsPerBar) + 1);
        const endBarIdx = Math.min(totalBars, Math.floor(windowEnd / this.beatsPerBar) + 1);

        for (let bar = startBarIdx; bar <= endBarIdx; bar++) {
            const barBeat = (bar - 1) * this.beatsPerBar;
            const barKey = `bar_groove_${bar}`;
            if (barBeat >= windowStart - 0.01 && barBeat < windowEnd && !this.scheduledEvents.has(barKey)) {
                this.scheduledEvents.add(barKey);
                const exactTime = this.getTimeForBeat(barBeat);
                if (exactTime < now - 0.08) continue;
                const when = Math.max(now + 0.004, exactTime);
                const meta = barMetaList.find((m) => m.bar === bar) || { energy: 0.8, crash: bar === 1, fill: bar % 4 === 0 };
                this.rhythmSynth.scheduleBarGroove(drumStyle, when, beatSec, this.beatsPerBar, meta);
            }
        }

        // 3. Bajo eléctrico alineado al reloj exacto
        const bassEvents = (this.chart.backing && this.chart.backing.bass_events) || [];
        bassEvents.forEach((be, idx) => {
            const startBeat = (be.bar - 1) * this.beatsPerBar + (be.beat - 1);
            const bKey = `bass_${idx}`;
            if (startBeat >= windowStart && startBeat < windowEnd && !this.scheduledEvents.has(bKey)) {
                this.scheduledEvents.add(bKey);
                const exactTime = this.getTimeForBeat(startBeat);
                if (exactTime < now - 0.08) return;
                const when = Math.max(now + 0.004, exactTime);
                this.rhythmSynth.triggerBass(be.midi + this.transposeSemitones, when, (be.duration || 1) * beatSec);
            }
        });

        // 4. Teclado / Órgano armónico en canal 'other'
        const keysEvents = (this.chart.backing && this.chart.backing.keys_events) || [];
        keysEvents.forEach((ke, idx) => {
            const startBeat = (ke.bar - 1) * this.beatsPerBar + (ke.beat - 1);
            const kKey = `keys_${idx}`;
            if (startBeat >= windowStart && startBeat < windowEnd && !this.scheduledEvents.has(kKey)) {
                this.scheduledEvents.add(kKey);
                const exactTime = this.getTimeForBeat(startBeat);
                if (exactTime < now - 0.08) return;
                const when = Math.max(now + 0.004, exactTime);
                const transposed = (ke.midis || []).map((m) => m + this.transposeSemitones);
                this.rhythmSynth.triggerKeysChord(transposed, when, (ke.duration || this.beatsPerBar) * beatSec, ke.gain || 0.14);
            }
        });

        this.lastScheduledBeat = windowEnd;
    }

    /**
     * Busca el siguiente evento pendiente en Wait Mode.
     *
     * @returns {object | null}
     */
    findPendingWaitEvent() {
        const events = this.getActiveEvents();
        const minBeat = this.loopEnabled ? (this.loopStartBar - 1) * this.beatsPerBar : 0;
        for (const ev of events) {
            if (!this.scheduledEvents.has(`wait_done_${ev.id}`) && this.currentBeat >= ev.startBeat && ev.startBeat >= minBeat) {
                return ev;
            }
        }
        return null;
    }

    /**
     * Congela el reloj virtual al entrar en Wait Mode.
     *
     * @param {object} event Evento esperado.
     */
    enterWaitState(event) {
        this.isWaitingForNote = true;
        this.waitingEvent = event;
        this.currentBeat = event.startBeat;
        this.mixer.setSuspendedGain(true);
        if (this.callbacks.onWaitStateChange) {
            this.callbacks.onWaitStateChange(true, event);
        }
    }

    /**
     * Valida y reanuda el reloj hardware exacto tras superar un evento en Wait Mode.
     *
     * @param {boolean} hitClean True si se acertó, false si se saltó.
     */
    resolveWaitingEvent(hitClean = true) {
        if (!this.isWaitingForNote || !this.waitingEvent) return;
        this.scheduledEvents.add(`wait_done_${this.waitingEvent.id}`);
        this.loopTotal += 1;
        if (hitClean) this.loopHits += 1;
        else this.missedBars.add(this.waitingEvent.bar);

        this.isWaitingForNote = false;
        this.waitingEvent = null;
        this.entryCtxTime = this.ctx.currentTime;
        this.playbackOriginTime = this.ctx.currentTime - this.currentBeat * this.getBeatDurationSec();
        this.lastScheduledBeat = this.currentBeat - 0.001;
        this.mixer.setSuspendedGain(false);
        if (this.callbacks.onWaitStateChange) {
            this.callbacks.onWaitStateChange(false, null);
        }
    }

    /**
     * Gestiona el reinicio del bucle A-B sin perder la referencia temporal.
     */
    handleLoopBoundary() {
        const accuracy = this.loopTotal > 0 ? (this.loopHits / this.loopTotal) * 100 : 100;
        const isClean = accuracy >= 90;

        if (this.autoSpeedEnabled && isClean) {
            this.cleanLoopsStreak += 1;
            if (this.cleanLoopsStreak >= 3 && this.speedPct < this.targetSpeedPct) {
                this.speedPct = Math.min(this.targetSpeedPct, this.speedPct + 5);
                this.cleanLoopsStreak = 0;
            }
        } else if (!isClean) {
            this.cleanLoopsStreak = 0;
        }

        this.currentBeat = (this.loopStartBar - 1) * this.beatsPerBar;
        this.lastScheduledBeat = this.currentBeat - 0.001;
        this.scheduledEvents.clear();
        this.loopHits = 0;
        this.loopTotal = 0;
        this.loopIteration += 1;

        const now = this.ctx.currentTime;
        this.entryCtxTime = now;
        this.playbackOriginTime = now - this.currentBeat * this.getBeatDurationSec();

        if (this.customStemBuffers) {
            this.startCustomStemsBuffers(now);
        } else if (this.importedBuffer) {
            this.startImportedAudioBuffer(now);
        }

        if (this.callbacks.onLoopComplete) {
            this.callbacks.onLoopComplete({
                accuracy,
                isClean,
                speedPct: this.speedPct,
                cleanStreak: this.cleanLoopsStreak,
                loopIteration: this.loopIteration,
                coachSoloTurn: this.isGuideSuppressedByCoach(),
            });
        }
    }

    /**
     * Pausa la reproducción manteniendo el compás actual.
     */
    pause() {
        if (this.isPlaying && this.ctx && this.ctx.currentTime >= this.entryCtxTime && !this.isWaitingForNote) {
            this.currentBeat = Math.max(0, this.getBeatAtTime(this.ctx.currentTime));
        }
        this.isPlaying = false;
        clearInterval(this.schedulerTimerId);
        cancelAnimationFrame(this.rafId);
        this.stopAllRealBuffers();
    }

    /**
     * Detiene la reproducción y vuelve al principio del bucle o canción.
     */
    stop() {
        this.pause();
        this.isWaitingForNote = false;
        this.waitingEvent = null;
        this.currentBeat = this.loopEnabled ? (this.loopStartBar - 1) * this.beatsPerBar : 0;
        this.loopIteration = 1;
        this.scheduledEvents.clear();
    }

    /**
     * Calcula la duración de un tiempo en segundos según BPM y velocidad.
     *
     * @returns {number}
     */
    getBeatDurationSec() {
        const bpm = (this.song && this.song.bpm) || 120;
        const effectiveBpm = Math.max(20, bpm * (this.speedPct / 100));
        return 60 / effectiveBpm;
    }

    /**
     * Cambia velocidad (50%..125%) en caliente recalculando el ancla temporal sin saltos.
     *
     * @param {number} pct Porcentaje.
     */
    setSpeedPct(pct) {
        if (this.isPlaying && this.ctx && this.ctx.currentTime >= this.entryCtxTime) {
            this.currentBeat = Math.max(0, this.getBeatAtTime(this.ctx.currentTime));
        }
        this.speedPct = Math.max(50, Math.min(125, Math.round(pct)));
        if (this.isPlaying && this.ctx) {
            this.playbackOriginTime = this.ctx.currentTime - this.currentBeat * this.getBeatDurationSec();
        }
        if (this.importedSource) this.importedSource.playbackRate.value = this.speedPct / 100;
        this.customStemSources.forEach((s) => { s.playbackRate.value = this.speedPct / 100; });
    }

    /**
     * Cambia transposición (-6..+6 semitonos) en caliente.
     *
     * @param {number} semitones Semitonos.
     */
    setTranspose(semitones) {
        this.transposeSemitones = Math.max(-6, Math.min(6, Math.round(semitones)));
        if (this.workletNode && this.ctx) {
            const ratio = Math.pow(2, this.transposeSemitones / 12);
            this.workletNode.parameters.get('pitchRatio').setValueAtTime(ratio, this.ctx.currentTime);
        }
    }

    /**
     * Cambia la capa de dificultad dinámica sin perder la posición actual.
     *
     * @param {string} tier Capa (basic | standard | full).
     */
    setTier(tier) {
        this.tier = tier;
        this.cachedEventsKey = '';
        this.scheduledEvents.clear();
    }
}

export const audioEngine = new AudioEngine();

```

### `public_html/js/audio/stems_mixer.js`

```javascript
/**
 * Mezclador multicanal (Stems) con buses independientes para Guitarra, Batería, Bajo y Guía/Voz,
 * control de Solo/Mute y botón de 1 clic para silenciar la guitarra.
 */

export class StemsMixer {
    /**
     * Inicializa los nodos GainNode del mezclador sobre un AudioContext compartido.
     *
     * @param {AudioContext} audioCtx Contexto Web Audio principal.
     */
    constructor(audioCtx) {
        this.ctx = audioCtx;
        this.masterCompressor = audioCtx.createDynamicsCompressor();
        this.masterCompressor.threshold.value = -10;
        this.masterCompressor.ratio.value = 4;

        this.masterGain = audioCtx.createGain();
        this.masterGain.gain.value = 0.9;
        this.masterCompressor.connect(this.masterGain);
        this.masterGain.connect(audioCtx.destination);

        this.channels = {};
        this.state = {
            guitar: { volume: 0.9, muted: false, solo: false },
            drums: { volume: 0.85, muted: false, solo: false },
            bass: { volume: 0.8, muted: false, solo: false },
            other: { volume: 0.65, muted: false, solo: false },
        };

        Object.keys(this.state).forEach((name) => {
            const gainNode = audioCtx.createGain();
            gainNode.connect(this.masterCompressor);
            this.channels[name] = gainNode;
        });

        this.applyGains();
    }

    /**
     * Devuelve el nodo GainNode de entrada correspondiente a un stem.
     *
     * @param {string} channelName Nombre del canal (guitar, drums, bass, other).
     * @returns {GainNode}
     */
    getChannelNode(channelName) {
        return this.channels[channelName] || this.channels.other;
    }

    /**
     * Ajusta el volumen de un canal (0..1).
     *
     * @param {string} channelName Nombre del stem.
     * @param {number} volume Nivel entre 0 y 1.
     */
    setVolume(channelName, volume) {
        if (!this.state[channelName]) return;
        this.state[channelName].volume = Math.max(0, Math.min(1, volume));
        this.applyGains();
    }

    /**
     * Activa o desactiva el silencio de un canal concreto.
     *
     * @param {string} channelName Nombre del stem.
     * @param {boolean} muted Nuevo estado mute.
     */
    setMuted(channelName, muted) {
        if (!this.state[channelName]) return;
        this.state[channelName].muted = Boolean(muted);
        this.applyGains();
    }

    /**
     * Activa o desactiva el modo Solo de un canal concreto.
     *
     * @param {string} channelName Nombre del stem.
     * @param {boolean} solo Nuevo estado solo.
     */
    setSolo(channelName, solo) {
        if (!this.state[channelName]) return;
        this.state[channelName].solo = Boolean(solo);
        this.applyGains();
    }

    /**
     * Alterna el silencio instantáneo de la pista de guitarra ("Mute Guitar" de 1 clic).
     *
     * @returns {boolean} Estado final de silencio en guitarra.
     */
    toggleMuteGuitar() {
        const nextMuted = !this.state.guitar.muted;
        this.state.guitar.muted = nextMuted;
        this.applyGains();
        return nextMuted;
    }

    /**
     * Silencia o restaura suavemente todo el mezclador (útil durante Wait Mode).
     *
     * @param {boolean} paused True para silenciar suavemente.
     */
    setSuspendedGain(paused) {
        const target = paused ? 0.0 : 0.9;
        this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.02);
    }

    /**
     * Recalcula y aplica la ganancia efectiva de los 4 canales considerando Mute y Solo.
     */
    applyGains() {
        const anySolo = Object.values(this.state).some((ch) => ch.solo);
        const now = this.ctx.currentTime;

        Object.entries(this.state).forEach(([name, ch]) => {
            const audible = !ch.muted && (!anySolo || ch.solo);
            const targetGain = audible ? ch.volume : 0;
            this.channels[name].gain.setTargetAtTime(targetGain, now, 0.015);
        });
    }
}

```

### `public_html/js/audio/synth_guitar.js`

```javascript
/**
 * Sintetizador de guitarra eléctrica por modelado físico Karplus-Strong con caché de
 * buffers, filtro de posición de púa, resonancia de cuerpo, etapa de válvulas (WaveShaper),
 * simulación de pantalla de altavoz, Delay y Reverb de sala.
 */

import { resolveTonePreset } from '../config/tone_defaults.js';
import { midiToFreq } from '../config/tunings.js';

/**
 * Genera curva de saturación asimétrica tipo válvula para el preamplificador.
 *
 * @param {number} amount Intensidad entre 0 y 1.
 * @returns {Float32Array}
 */
function buildTubeCurve(amount) {
    const samples = 1024;
    const curve = new Float32Array(samples);
    const k = Math.max(0.5, amount * 48);
    for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        curve[i] = Math.tanh(x * (1 + k * 0.25)) * 0.9;
    }
    return curve;
}

/**
 * Crea una respuesta al impulso de sala estéreo natural para evitar sequedad sintética.
 *
 * @param {AudioContext} ctx Contexto Web Audio.
 * @param {number} seconds Duración de cola en segundos.
 * @returns {AudioBuffer}
 */
function createRoomImpulse(ctx, seconds = 1.2) {
    const length = Math.floor(ctx.sampleRate * seconds);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < length; i++) {
            const env = Math.pow(1 - i / length, 3.0);
            lp = lp * 0.65 + (Math.random() * 2 - 1) * 0.35;
            data[i] = lp * env;
        }
    }
    return impulse;
}

/**
 * Genera muestras Karplus-Strong con retardo fraccional exacto mediante filtro paso-todo Thiran
 * y promedio de 2 puntos (precisión < 1 cent en todo el diapasón).
 *
 * @param {number} sr Frecuencia de muestreo.
 * @param {number} freq Frecuencia fundamental exacta en Hz.
 * @param {number} totalSamples Número de muestras a sintetizar.
 * @param {{palmMute?: boolean, pickPos?: number}} opts Parámetros físicos de cuerda.
 * @returns {Float32Array}
 */
export function synthesizeKarplusSamples(sr, freq, totalSamples, opts = {}) {
    const out = new Float32Array(totalSamples);

    // El promedio simétrico 0.5*x[n] + 0.5*x[n-1] introduce exactamente 0.5 muestras de retardo
    const exactDelay = Math.max(4.5, sr / freq);
    const delayMinusHalf = exactDelay - 0.5;
    let M = Math.floor(delayMinusHalf);
    let delta = delayMinusHalf - M;
    // Evitar delta cercano a 0 donde el polo Thiran se aproxima a -1
    if (delta < 0.15) {
        M = Math.max(2, M - 1);
        delta += 1.0;
    }
    const allpassCoeff = (1 - delta) / (1 + delta);

    // Excitación inicial filtrada (ataque de púa en cuerda metálica)
    let prevNoise = 0;
    const initLen = Math.min(totalSamples, M);
    for (let i = 0; i < initLen; i++) {
        const white = Math.random() * 2 - 1;
        prevNoise = 0.5 * white + 0.5 * prevNoise;
        out[i] = prevNoise;
    }

    // Filtro peine de posición de púa (simula pastilla mástil vs puente)
    const pickDelay = Math.max(1, Math.min(initLen - 1, Math.round(initLen * (opts.pickPos ?? 0.2))));
    for (let i = initLen - 1; i >= pickDelay; i--) {
        out[i] -= 0.65 * out[i - pickDelay];
    }

    const damping = opts.palmMute ? 0.94 : 0.9968;
    let apPrevIn = 0;
    let apPrevOut = 0;
    let maxPeak = 0.001;

    for (let i = 0; i < initLen; i++) {
        if (Math.abs(out[i]) > maxPeak) maxPeak = Math.abs(out[i]);
    }

    for (let i = initLen; i < totalSamples; i++) {
        const x0 = out[i - M];
        const x1 = i - M - 1 >= 0 ? out[i - M - 1] : 0;
        const lp = damping * (0.5 * x0 + 0.5 * x1);
        const ap = allpassCoeff * lp + apPrevIn - allpassCoeff * apPrevOut;
        apPrevIn = lp;
        apPrevOut = ap;
        out[i] = ap;
        if (Math.abs(ap) > maxPeak) maxPeak = Math.abs(ap);
    }

    const norm = 0.72 / maxPeak;
    for (let i = 0; i < totalSamples; i++) {
        out[i] *= norm;
    }
    return out;
}

/**
 * Envuelve las muestras Karplus-Strong en un AudioBuffer de Web Audio.
 *
 * @param {AudioContext} ctx Contexto Web Audio.
 * @param {number} freq Frecuencia fundamental en Hz.
 * @param {number} seconds Duración del buffer.
 * @param {{palmMute: boolean, pickPos: number}} opts Parámetros físicos de cuerda.
 * @returns {AudioBuffer}
 */
function createKarplusStringBuffer(ctx, freq, seconds = 2.4, opts = {}) {
    const sr = ctx.sampleRate;
    const totalSamples = Math.floor(sr * seconds);
    const buffer = ctx.createBuffer(1, totalSamples, sr);
    const samples = synthesizeKarplusSamples(sr, freq, totalSamples, opts);
    buffer.getChannelData(0).set(samples);
    return buffer;
}

export class GuitarSynth {
    /**
     * Construye la cadena de amplificador + pantalla 4x12 conectada al canal 'guitar'.
     *
     * @param {AudioContext} audioCtx Contexto Web Audio principal.
     * @param {AudioNode} outputNode Nodo destino en StemsMixer.
     */
    constructor(audioCtx, outputNode) {
        this.ctx = audioCtx;
        this.bufferCache = new Map();
        this.currentPickup = 'bridge';

        this.inputNode = audioCtx.createGain();
        this.inputNode.gain.value = 0.85;

        // Filtro resonante de cuerpo + presencia de pastilla
        this.bodyFilter = audioCtx.createBiquadFilter();
        this.bodyFilter.type = 'peaking';
        this.bodyFilter.frequency.value = 210;
        this.bodyFilter.Q.value = 1.2;
        this.bodyFilter.gain.value = 3.5;

        this.presenceFilter = audioCtx.createBiquadFilter();
        this.presenceFilter.type = 'peaking';
        this.presenceFilter.frequency.value = 2400;
        this.presenceFilter.Q.value = 1.0;
        this.presenceFilter.gain.value = 2.5;

        this.shaper = audioCtx.createWaveShaper();
        this.shaper.oversample = '2x';

        // Simulación de pantalla (Cabinet roll-off)
        this.cabFilter = audioCtx.createBiquadFilter();
        this.cabFilter.type = 'lowpass';
        this.cabFilter.Q.value = 0.9;

        this.dryGain = audioCtx.createGain();
        this.reverbSend = audioCtx.createGain();
        this.convolver = audioCtx.createConvolver();
        this.convolver.buffer = createRoomImpulse(audioCtx, 1.15);

        this.delayNode = audioCtx.createDelay(1.0);
        this.delayFeedback = audioCtx.createGain();
        this.delayFeedback.gain.value = 0.22;
        this.delayMix = audioCtx.createGain();

        this.inputNode.connect(this.bodyFilter);
        this.bodyFilter.connect(this.presenceFilter);
        this.presenceFilter.connect(this.shaper);
        this.shaper.connect(this.cabFilter);

        this.cabFilter.connect(this.dryGain);
        this.dryGain.connect(outputNode);

        this.cabFilter.connect(this.reverbSend);
        this.reverbSend.connect(this.convolver);
        this.convolver.connect(outputNode);

        this.cabFilter.connect(this.delayNode);
        this.delayNode.connect(this.delayFeedback);
        this.delayFeedback.connect(this.delayNode);
        this.delayNode.connect(this.delayMix);
        this.delayMix.connect(outputNode);

        this.applyTonePreset({ amp: 'crunch', pickup: 'bridge', reverb: 22 });
    }

    /**
     * Aplica el preset de ampli/pedales y vacía caché si cambia sustancialmente la pastilla.
     *
     * @param {object} rawPreset Ficha tone_preset_json.
     * @returns {object}
     */
    applyTonePreset(rawPreset) {
        const preset = resolveTonePreset(rawPreset);
        const now = this.ctx.currentTime;
        if (preset.pickup !== this.currentPickup) {
            this.currentPickup = preset.pickup;
            this.bufferCache.clear();
        }

        this.shaper.curve = buildTubeCurve(preset.driveAmount);
        this.cabFilter.frequency.setTargetAtTime(preset.cabCutoffHz, now, 0.02);
        this.presenceFilter.gain.setTargetAtTime(preset.pickup === 'neck' ? -1.5 : 3.0, now, 0.02);
        this.dryGain.gain.setTargetAtTime(0.85, now, 0.02);
        this.reverbSend.gain.setTargetAtTime((preset.reverb / 100) * 0.38, now, 0.02);
        this.delayNode.delayTime.setTargetAtTime(Math.max(0.03, preset.delay_ms / 1000), now, 0.02);
        this.delayMix.gain.setTargetAtTime((preset.delay_mix / 100) * 0.28, now, 0.02);

        return preset;
    }

    /**
     * Obtiene o sintetiza el buffer Karplus-Strong cacheado para una nota MIDI y técnica.
     *
     * @param {number} midi Nota MIDI exacta.
     * @param {boolean} palmMute True si está apagada con palma.
     * @param {number} a4Hz Calibración A4.
     * @returns {AudioBuffer}
     */
    getStringBuffer(midi, palmMute, a4Hz) {
        const key = `${midi}_${palmMute ? 'pm' : 'op'}_${a4Hz}`;
        if (this.bufferCache.has(key)) {
            return this.bufferCache.get(key);
        }
        const freq = midiToFreq(midi, a4Hz);
        const pickPos = this.currentPickup === 'neck' ? 0.34 : 0.16;
        const buf = createKarplusStringBuffer(this.ctx, freq, palmMute ? 0.45 : 2.3, { palmMute, pickPos });
        if (this.bufferCache.size > 160) {
            this.bufferCache.clear();
        }
        this.bufferCache.set(key, buf);
        return buf;
    }

    /**
     * Dispara una cuerda pulsada física en el instante exacto de AudioContext.
     *
     * @param {number} midi Nota MIDI.
     * @param {number} startTime Instante AudioContext.currentTime.
     * @param {number} durationSec Duración en segundos.
     * @param {string} tech Técnica expresiva.
     * @param {number} a4Hz Calibración A4.
     * @param {number} gainScale Factor de volumen (0..1).
     */
    triggerNote(midi, startTime, durationSec, tech = 'normal', a4Hz = 440, gainScale = 1.0) {
        const isPalmMute = tech === 'pm' || tech === 'mute';
        const isGhost = tech === 'ghost';
        const isHarmonic = tech === 'harmonic' || tech === 'pinch';

        const effectiveMidi = isHarmonic ? midi + 12 : midi;
        const buf = this.getStringBuffer(effectiveMidi, isPalmMute, a4Hz);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;

        if (tech === 'bend_half' || tech === 'bend_full') {
            const targetRate = Math.pow(2, (tech === 'bend_full' ? 2 : 1) / 12);
            src.playbackRate.setValueAtTime(1.0, startTime);
            src.playbackRate.linearRampToValueAtTime(targetRate, startTime + Math.min(0.18, durationSec * 0.55));
        } else if (tech === 'vibrato') {
            const lfo = this.ctx.createOscillator();
            const lfoGain = this.ctx.createGain();
            lfo.frequency.setValueAtTime(5.6, startTime);
            lfoGain.gain.setValueAtTime(18, startTime); // ±18 cents de vibrato
            lfo.connect(lfoGain);
            lfoGain.connect(src.detune);
            lfo.start(startTime);
            lfo.stop(startTime + durationSec + 0.08);
        }

        const env = this.ctx.createGain();
        const peak = (isGhost ? 0.14 : (isPalmMute ? 0.34 : 0.42)) * gainScale;
        const effectiveDur = isPalmMute ? Math.min(0.24, durationSec + 0.05) : Math.max(0.12, durationSec + 0.08);

        env.gain.setValueAtTime(peak, startTime);
        env.gain.setTargetAtTime(0.0008, startTime + Math.max(0.04, effectiveDur - 0.05), 0.04);

        src.connect(env);
        env.connect(this.inputNode);
        src.start(startTime);
        src.stop(startTime + effectiveDur + 0.14);
    }
}

```

### `public_html/js/audio/synth_rhythm.js`

```javascript
/**
 * Motor rítmico y armónico de estudio:
 * Batería acústica filtrada sin osciladores estridentes (platos por ruido espectral modelado),
 * sala real de batería, bajo eléctrico limpio y teclado de acompañamiento.
 */

import { midiToFreq } from '../config/tunings.js';

/**
 * Crea una respuesta al impulso corta tipo sala de batería (0.38s) para cohesión natural.
 *
 * @param {AudioContext} ctx Contexto Web Audio.
 * @returns {AudioBuffer}
 */
function createDrumRoomImpulse(ctx) {
    const length = Math.floor(ctx.sampleRate * 0.38);
    const buf = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
        const data = buf.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < length; i++) {
            const env = Math.pow(1 - i / length, 3.2);
            lp = lp * 0.6 + (Math.random() * 2 - 1) * 0.4;
            data[i] = lp * env;
        }
    }
    return buf;
}

export class RhythmSynth {
    /**
     * Inicializa los buses de Batería, Bajo eléctrico y Teclado/Guía.
     *
     * @param {AudioContext} audioCtx Contexto Web Audio principal.
     * @param {import('./stems_mixer.js').StemsMixer} mixer Mezclador multicanal.
     */
    constructor(audioCtx, mixer) {
        this.ctx = audioCtx;
        this.noiseBuffer = this.createNoiseBuffer();

        this.drumBus = audioCtx.createGain();
        this.drumBus.gain.value = 0.85;

        this.drumComp = audioCtx.createDynamicsCompressor();
        this.drumComp.threshold.value = -14;
        this.drumComp.ratio.value = 3.2;
        this.drumComp.attack.value = 0.005;
        this.drumComp.release.value = 0.14;

        this.drumRoomSend = audioCtx.createGain();
        this.drumRoomSend.gain.value = 0.18;
        this.drumRoomConv = audioCtx.createConvolver();
        this.drumRoomConv.buffer = createDrumRoomImpulse(audioCtx);

        this.drumBus.connect(this.drumComp);
        this.drumComp.connect(mixer.getChannelNode('drums'));
        this.drumBus.connect(this.drumRoomSend);
        this.drumRoomSend.connect(this.drumRoomConv);
        this.drumRoomConv.connect(mixer.getChannelNode('drums'));

        // Bus de bajo eléctrico cálido con control de subgraves
        this.bassBus = audioCtx.createGain();
        this.bassLowShelf = audioCtx.createBiquadFilter();
        this.bassLowShelf.type = 'lowshelf';
        this.bassLowShelf.frequency.value = 110;
        this.bassLowShelf.gain.value = 3.5;
        this.bassComp = audioCtx.createDynamicsCompressor();
        this.bassComp.threshold.value = -16;
        this.bassComp.ratio.value = 4;
        this.bassBus.connect(this.bassLowShelf);
        this.bassLowShelf.connect(this.bassComp);
        this.bassComp.connect(mixer.getChannelNode('bass'));

        this.otherOut = mixer.getChannelNode('other');
    }

    /**
     * Genera un buffer de ruido blanco largo para caja, platos y pandereta.
     *
     * @returns {AudioBuffer}
     */
    createNoiseBuffer() {
        const length = Math.floor(this.ctx.sampleRate * 1.5);
        const buf = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < length; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        return buf;
    }

    /**
     * Dispara un clic suave de baqueta para la cuenta atrás (Count-in).
     *
     * @param {number} time Instante en AudioContext.
     * @param {boolean} accent True en tiempo 1.
     */
    triggerClick(time, accent = false) {
        this.triggerSubdivisionClick(time, accent ? 'downbeat' : 'beat');
    }

    /**
     * Dispara una claqueta pedagógica de estudio con 3 niveles claros (tiempo 1, pulso negra y subdivisión corchea).
     *
     * @param {number} time Instante exacto en AudioContext.
     * @param {'downbeat'|'beat'|'sub'} kind Jerarquía métrica del pulso.
     */
    triggerSubdivisionClick(time, kind = 'beat') {
        const t = Math.max(this.ctx.currentTime, time);
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const freq = kind === 'downbeat' ? 1420 : (kind === 'beat' ? 960 : 680);
        const amp = kind === 'downbeat' ? 0.27 : (kind === 'beat' ? 0.17 : 0.095);

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(amp, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.036);
        osc.connect(gain);
        gain.connect(this.otherOut);
        osc.start(t);
        osc.stop(t + 0.042);
    }

    /**
     * Dispara un bombo acústico seco y profundo con golpe de maza definido.
     *
     * @param {number} time Instante exacto.
     * @param {number} vel Velocidad (0.3..1.0).
     */
    triggerKick(time, vel = 1.0) {
        const t = Math.max(this.ctx.currentTime, time);
        const body = this.ctx.createOscillator();
        const bodyGain = this.ctx.createGain();
        body.type = 'sine';
        body.frequency.setValueAtTime(145, t);
        body.frequency.exponentialRampToValueAtTime(48, t + 0.07);

        bodyGain.gain.setValueAtTime(0.78 * vel, t);
        bodyGain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        body.connect(bodyGain);
        bodyGain.connect(this.drumBus);
        body.start(t);
        body.stop(t + 0.26);

        const click = this.ctx.createBufferSource();
        click.buffer = this.noiseBuffer;
        const clickBp = this.ctx.createBiquadFilter();
        clickBp.type = 'bandpass';
        clickBp.frequency.value = 2400;
        clickBp.Q.value = 1.8;
        const clickGain = this.ctx.createGain();
        clickGain.gain.setValueAtTime(0.22 * vel, t);
        clickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.015);
        click.connect(clickBp);
        clickBp.connect(clickGain);
        clickGain.connect(this.drumBus);
        click.start(t);
        click.stop(t + 0.02);
    }

    /**
     * Dispara una caja acústica equilibrada con cuerpo y bordonera sin estridencias.
     *
     * @param {number} time Instante exacto.
     * @param {number} vel Velocidad (0.2..1.0).
     */
    triggerSnare(time, vel = 1.0) {
        const t = Math.max(this.ctx.currentTime, time);

        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const wireBp = this.ctx.createBiquadFilter();
        wireBp.type = 'bandpass';
        wireBp.frequency.value = 2500;
        wireBp.Q.value = 0.75;
        const wireGain = this.ctx.createGain();
        wireGain.gain.setValueAtTime(0.42 * vel, t);
        wireGain.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
        noise.connect(wireBp);
        wireBp.connect(wireGain);
        wireGain.connect(this.drumBus);
        noise.start(t);
        noise.stop(t + 0.21);

        const shell = this.ctx.createOscillator();
        const shellGain = this.ctx.createGain();
        shell.type = 'triangle';
        shell.frequency.setValueAtTime(188, t);
        shell.frequency.exponentialRampToValueAtTime(118, t + 0.08);
        shellGain.gain.setValueAtTime(0.32 * vel, t);
        shellGain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
        shell.connect(shellGain);
        shellGain.connect(this.drumBus);
        shell.start(t);
        shell.stop(t + 0.12);
    }

    /**
     * Dispara platos realistas por ruido espectral multi-banda (evita zumbido de ondas cuadradas).
     *
     * @param {number} time Instante exacto.
     * @param {'hat_closed'|'hat_open'|'crash'|'ride'} type Tipo de plato.
     * @param {number} vel Intensidad (0..1).
     */
    triggerCymbal(time, type = 'hat_closed', vel = 0.7) {
        const t = Math.max(this.ctx.currentTime, time);
        const dur = type === 'crash' ? 1.15 : (type === 'hat_open' ? 0.30 : (type === 'ride' ? 0.42 : 0.055));

        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = type === 'crash' ? 4200 : (type === 'ride' ? 5000 : 7200);

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = type === 'ride' ? 9500 : 12000;

        const level = (type === 'crash' ? 0.22 : (type === 'ride' ? 0.14 : 0.15)) * vel;
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(level, t);
        env.gain.exponentialRampToValueAtTime(0.0008, t + dur);

        src.connect(hp);
        hp.connect(lp);
        lp.connect(env);
        env.connect(this.drumBus);

        src.start(t);
        src.stop(t + dur + 0.02);
    }

    /**
     * Dispara un Tom acústico (Rack o Floor Tom).
     *
     * @param {number} time Instante exacto.
     * @param {number} pitchHz Frecuencia inicial.
     * @param {number} vel Intensidad.
     */
    triggerTom(time, pitchHz = 92, vel = 0.85) {
        const t = Math.max(this.ctx.currentTime, time);
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(pitchHz, t);
        osc.frequency.exponentialRampToValueAtTime(pitchHz * 0.56, t + 0.16);
        g.gain.setValueAtTime(0.50 * vel, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        osc.connect(g);
        g.connect(this.drumBus);
        osc.start(t);
        osc.stop(t + 0.27);
    }

    /**
     * Dispara palma múltiple (Clap).
     *
     * @param {number} time Instante exacto.
     * @param {number} vel Intensidad.
     */
    triggerClap(time, vel = 0.9) {
        const t = Math.max(this.ctx.currentTime, time);
        [0, 0.011, 0.022].forEach((offset, idx) => {
            const src = this.ctx.createBufferSource();
            src.buffer = this.noiseBuffer;
            const bp = this.ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.value = 1350;
            bp.Q.value = 1.2;
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.26 * vel, t + offset);
            g.gain.exponentialRampToValueAtTime(0.001, t + offset + (idx === 2 ? 0.14 : 0.025));
            src.connect(bp);
            bp.connect(g);
            g.connect(this.drumBus);
            src.start(t + offset);
            src.stop(t + offset + 0.16);
        });
    }

    /**
     * Planifica un compás completo de batería con grooving humano y redobles.
     *
     * @param {string} style Estilo de groove.
     * @param {number} barStartTime Tiempo AudioContext del inicio del compás.
     * @param {number} beatSec Duración de un pulso en segundos.
     * @param {number} beatsPerBar Tiempos por compás.
     * @param {{energy?: number, crash?: boolean, fill?: boolean}} meta Metadatos de sección.
     */
    scheduleBarGroove(style, barStartTime, beatSec, beatsPerBar, meta = {}) {
        const energy = meta.energy ?? 0.8;
        const safeStart = Math.max(this.ctx.currentTime + 0.004, barStartTime);
        // Micro-variación solo en subdivisiones para mantener el tiempo 1 bloqueado al reloj maestro
        const grooveOffset = () => (Math.random() - 0.5) * 0.002;

        if (meta.crash) {
            this.triggerCymbal(safeStart, 'crash', Math.min(1, 0.55 + energy * 0.4));
        }

        if (style === 'we_will_rock_you') {
            this.triggerKick(safeStart, 1.0);
            this.triggerTom(safeStart, 82, 0.8);
            this.triggerKick(safeStart + beatSec * 0.5, 0.9);
            this.triggerTom(safeStart + beatSec * 0.5, 82, 0.72);
            this.triggerClap(safeStart + beatSec * 1.0, 1.0);
            this.triggerSnare(safeStart + beatSec * 1.0, 0.45);
            this.triggerKick(safeStart + beatSec * 2.0, 1.0);
            this.triggerTom(safeStart + beatSec * 2.0, 82, 0.8);
            this.triggerKick(safeStart + beatSec * 2.5, 0.9);
            this.triggerTom(safeStart + beatSec * 2.5, 82, 0.72);
            this.triggerClap(safeStart + beatSec * 3.0, 1.0);
            this.triggerSnare(safeStart + beatSec * 3.0, 0.45);
            return;
        }

        if (style === 'seven_nation_stomp') {
            for (let b = 0; b < beatsPerBar; b++) {
                const bt = safeStart + b * beatSec + (b === 0 ? 0 : grooveOffset());
                this.triggerKick(bt, 0.95);
                if (energy < 0.75) {
                    this.triggerTom(bt, 88, 0.62);
                } else {
                    if (b === 1 || b === 3) this.triggerSnare(bt, 0.92);
                    this.triggerCymbal(bt, 'hat_open', 0.52);
                    this.triggerCymbal(bt + beatSec * 0.5, 'hat_closed', 0.42);
                }
            }
            if (meta.fill) {
                this.triggerSnare(safeStart + beatSec * 3.5, 0.78);
                this.triggerTom(safeStart + beatSec * 3.75, 130, 0.82);
            }
            return;
        }

        if (style === 'stoner_halftime') {
            this.triggerKick(safeStart, 1.0);
            this.triggerKick(safeStart + beatSec * 1.5, 0.85);
            this.triggerSnare(safeStart + beatSec * 2.0, 1.0);
            this.triggerKick(safeStart + beatSec * 2.5, 0.8);
            for (let step = 0; step < beatsPerBar * 2; step++) {
                this.triggerCymbal(safeStart + step * beatSec * 0.5 + grooveOffset(), step % 2 === 0 ? 'hat_closed' : 'hat_open', 0.42);
            }
            return;
        }

        if (style === 'math_7_8' || beatsPerBar === 7) {
            this.triggerKick(safeStart, 0.95);
            this.triggerSnare(safeStart + beatSec * 2, 0.9);
            this.triggerKick(safeStart + beatSec * 4, 0.9);
            this.triggerSnare(safeStart + beatSec * 6, 0.85);
            for (let b = 0; b < 7; b++) {
                this.triggerCymbal(safeStart + b * beatSec + (b === 0 ? 0 : grooveOffset()), b === 0 ? 'ride' : 'hat_closed', 0.6);
            }
            return;
        }

        if (style === 'indie_disco_4x4') {
            for (let b = 0; b < beatsPerBar; b++) {
                const bt = safeStart + b * beatSec + (b === 0 ? 0 : grooveOffset());
                this.triggerKick(bt, 0.9);
                if (b === 1 || b === 3) this.triggerSnare(bt, 0.9);
                this.triggerCymbal(bt, 'hat_closed', 0.48);
                this.triggerCymbal(bt + beatSec * 0.5, energy >= 0.85 ? 'hat_open' : 'hat_closed', 0.6);
            }
        } else {
            this.triggerKick(safeStart, 0.95);
            this.triggerSnare(safeStart + beatSec * 1.0 + grooveOffset(), 0.9);
            this.triggerKick(safeStart + beatSec * 1.5 + grooveOffset(), 0.72);
            this.triggerKick(safeStart + beatSec * 2.0 + grooveOffset(), 0.9);
            this.triggerKick(safeStart + beatSec * 2.5 + grooveOffset(), style === 'grunge_heavy' ? 0.84 : 0.62);
            this.triggerSnare(safeStart + beatSec * 3.0 + grooveOffset(), 0.92);

            const cymbal = energy >= 0.92 ? 'ride' : 'hat_closed';
            for (let step = 0; step < beatsPerBar * 2; step++) {
                const vel = step % 2 === 0 ? 0.65 : 0.42;
                this.triggerCymbal(safeStart + step * beatSec * 0.5 + (step === 0 ? 0 : grooveOffset()), cymbal, vel);
            }
        }

        if (meta.fill) {
            this.triggerSnare(safeStart + beatSec * 3.25, 0.72);
            this.triggerTom(safeStart + beatSec * 3.5, 138, 0.8);
            this.triggerTom(safeStart + beatSec * 3.75, 92, 0.86);
        }
    }

    /**
     * Dispara una nota de bajo eléctrico cálido y limpio en fundamental exacta (sin mezcla octavada artificial).
     *
     * @param {number} midi Nota MIDI del bajo.
     * @param {number} time Instante AudioContext.
     * @param {number} durationSec Duración en segundos.
     */
    triggerBass(midi, time, durationSec) {
        const t = Math.max(this.ctx.currentTime, time);
        const bassMidi = midi > 45 ? midi - 12 : midi;
        const freq = midiToFreq(bassMidi);

        const sub = this.ctx.createOscillator();
        const body = this.ctx.createOscillator();
        sub.type = 'sine';
        body.type = 'triangle';
        sub.frequency.setValueAtTime(freq, t);
        body.frequency.setValueAtTime(freq, t);

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.Q.value = 1.2;
        lp.frequency.setValueAtTime(920, t);
        lp.frequency.exponentialRampToValueAtTime(240, t + Math.min(0.14, durationSec));

        const subGain = this.ctx.createGain();
        subGain.gain.value = 0.55;
        const bodyGain = this.ctx.createGain();
        bodyGain.gain.value = 0.45;

        const env = this.ctx.createGain();
        const dur = Math.max(0.12, durationSec);
        env.gain.setValueAtTime(0.001, t);
        env.gain.linearRampToValueAtTime(0.62, t + 0.008);
        env.gain.setTargetAtTime(0.001, t + Math.max(0.05, dur - 0.04), 0.035);

        sub.connect(subGain);
        body.connect(lp);
        lp.connect(bodyGain);
        subGain.connect(env);
        bodyGain.connect(env);
        env.connect(this.bassBus);

        sub.start(t);
        body.start(t);
        sub.stop(t + dur + 0.07);
        body.stop(t + dur + 0.07);
    }

    /**
     * Dispara un colchón cálido de teclado/órgano (canal 'other', sin voces ni guitarra).
     *
     * @param {number[]} midis Notas MIDI del acorde.
     * @param {number} time Instante de inicio.
     * @param {number} durationSec Duración en segundos.
     * @param {number} level Nivel de mezcla.
     */
    triggerKeysChord(midis, time, durationSec, level = 0.13) {
        const t = Math.max(this.ctx.currentTime, time);
        const dur = Math.max(0.3, durationSec);
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1350;
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.001, t);
        env.gain.linearRampToValueAtTime(level, t + 0.05);
        env.gain.setTargetAtTime(0.001, t + dur - 0.12, 0.09);

        filter.connect(env);
        env.connect(this.otherOut);

        (midis || []).forEach((m) => {
            const osc = this.ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(midiToFreq(m), t);
            osc.connect(filter);
            osc.start(t);
            osc.stop(t + dur + 0.14);
        });
    }
}

```

### `public_html/js/audio/worklet_timeshift.js`

```javascript
/**
 * Procesador AudioWorklet nativo para reducción selectiva del canal central (banda media/alta)
 * y control de tono en audio MP3 importado sin destruir las frecuencias graves de bajo/bombo.
 */

const WORKLET_CODE = `
class GuitarLabAudioProcessor extends AudioWorkletProcessor {
    static get parameterDescriptors() {
        return [
            { name: 'pitchRatio', defaultValue: 1.0, minValue: 0.5, maxValue: 2.0 },
            { name: 'midSideCancel', defaultValue: 0.0, minValue: 0.0, maxValue: 1.0 }
        ];
    }

    constructor() {
        super();
        this.bufSize = 4096;
        this.ringL = new Float32Array(this.bufSize);
        this.ringR = new Float32Array(this.bufSize);
        this.writeIdx = 0;
        this.readPhaseA = 0;
        this.readPhaseB = this.bufSize / 2;
        this.grainSize = 1024;
        // Filtro interno 1er polo paso-alto (~180 Hz) para proteger siempre graves de bajo/bombo
        this.lpL = 0;
        this.lpR = 0;
    }

    process(inputs, outputs, parameters) {
        const input = inputs[0];
        const output = outputs[0];
        if (!input || input.length === 0 || !output || output.length === 0) {
            return true;
        }

        const inL = input[0];
        const inR = input[1] || input[0];
        const outL = output[0];
        const outR = output[1] || output[0];
        const pitchRatio = parameters.pitchRatio[0];
        const cancel = parameters.midSideCancel[0];
        const alpha = 0.025; // ~180 Hz @ 44.1kHz

        const frames = inL.length;
        for (let i = 0; i < frames; i++) {
            let l = inL[i];
            let r = inR[i];

            if (cancel > 0.01) {
                this.lpL += alpha * (l - this.lpL);
                this.lpR += alpha * (r - this.lpR);
                const hiL = l - this.lpL;
                const hiR = r - this.lpR;
                const side = (hiL - hiR) * 0.5;
                const mid = (hiL + hiR) * 0.5 * (1.0 - cancel * 0.88);
                // Conservar graves íntegros + reducir centro en medios/agudos
                l = this.lpL + mid + side;
                r = this.lpR + mid - side;
            }

            if (Math.abs(pitchRatio - 1.0) < 0.005) {
                outL[i] = l;
                outR[i] = r;
            } else {
                this.ringL[this.writeIdx] = l;
                this.ringR[this.writeIdx] = r;
                this.writeIdx = (this.writeIdx + 1) % this.bufSize;

                const idxA = Math.floor(this.readPhaseA) % this.bufSize;
                const idxB = Math.floor(this.readPhaseB) % this.bufSize;
                const posInGrain = (this.readPhaseA % this.grainSize) / this.grainSize;
                const winA = 0.5 - 0.5 * Math.cos(2 * Math.PI * posInGrain);
                const winB = 1.0 - winA;

                outL[i] = this.ringL[idxA] * winA + this.ringL[idxB] * winB;
                outR[i] = this.ringR[idxA] * winA + this.ringR[idxB] * winB;

                this.readPhaseA = (this.readPhaseA + pitchRatio) % this.bufSize;
                this.readPhaseB = (this.readPhaseB + pitchRatio) % this.bufSize;
            }
        }
        return true;
    }
}
registerProcessor('guitarlab-audio-processor', GuitarLabAudioProcessor);
`;

/**
 * Registra el AudioWorklet en el AudioContext indicado devolviendo un nodo listo para usar.
 *
 * @param {AudioContext} audioCtx Contexto Web Audio principal.
 * @returns {Promise<AudioWorkletNode | null>}
 */
export async function createTimePitchWorklet(audioCtx) {
    if (!audioCtx.audioWorklet) {
        return null;
    }
    const blob = new Blob([WORKLET_CODE], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    try {
        await audioCtx.audioWorklet.addModule(url);
        return new AudioWorkletNode(audioCtx, 'guitarlab-audio-processor', {
            numberOfInputs: 1,
            numberOfOutputs: 1,
            outputChannelCount: [2],
        });
    } finally {
        URL.revokeObjectURL(url);
    }
}

```

### `public_html/js/config/chords.js`

```js
/**
 * Diccionario de acordes, digitaciones para diagrama/mástil, clases de altura (chroma)
 * para detección polifónica y pares curados del Entrenador de Cambios en 1 Minuto.
 */

import { NOTE_NAMES } from './tunings.js';

/**
 * Definiciones de acordes: frets [cuerda6..cuerda1] (-1 = muteada X, 0 = al aire)
 * y fingers [cuerda6..cuerda1] (0 = aire/mute, 1..4 = dedos).
 */
export const CHORD_LIBRARY = {
    Em: { name: 'Em', label: 'Mi menor', frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0], pitchClasses: ['E', 'G', 'B'] },
    Am: { name: 'Am', label: 'La menor', frets: [-1, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0], pitchClasses: ['A', 'C', 'E'] },
    E: { name: 'E', label: 'Mi mayor', frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0], pitchClasses: ['E', 'Ab', 'B'] },
    A: { name: 'A', label: 'La mayor', frets: [-1, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0], pitchClasses: ['A', 'C#', 'E'] },
    D: { name: 'D', label: 'Re mayor', frets: [-1, -1, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2], pitchClasses: ['D', 'F#', 'A'] },
    C: { name: 'C', label: 'Do mayor', frets: [-1, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0], pitchClasses: ['C', 'E', 'G'] },
    G: { name: 'G', label: 'Sol mayor', frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3], pitchClasses: ['G', 'B', 'D'] },
    Dm: { name: 'Dm', label: 'Re menor', frets: [-1, -1, 0, 2, 3, 1], fingers: [0, 0, 0, 2, 3, 1], pitchClasses: ['D', 'F', 'A'] },
    F: { name: 'F', label: 'Fa mayor (cejilla)', frets: [1, 3, 3, 2, 1, 1], fingers: [1, 3, 4, 2, 1, 1], barre: 1, pitchClasses: ['F', 'A', 'C'] },
    Bm: { name: 'Bm', label: 'Si menor (cejilla)', frets: [-1, 2, 4, 4, 3, 2], fingers: [0, 1, 3, 4, 2, 1], barre: 2, pitchClasses: ['B', 'D', 'F#'] },
    'F#m': { name: 'F#m', label: 'Fa# menor (cejilla)', frets: [2, 4, 4, 2, 2, 2], fingers: [1, 3, 4, 1, 1, 1], barre: 2, pitchClasses: ['F#', 'A', 'C#'] },
    Bb: { name: 'Bb', label: 'Sib mayor (cejilla)', frets: [-1, 1, 3, 3, 3, 1], fingers: [0, 1, 2, 3, 4, 1], barre: 1, pitchClasses: ['Bb', 'D', 'F'] },
    B: { name: 'B', label: 'Si mayor (cejilla)', frets: [-1, 2, 4, 4, 4, 2], fingers: [0, 1, 2, 3, 4, 1], barre: 2, pitchClasses: ['B', 'Eb', 'F#'] },
    Cm: { name: 'Cm', label: 'Do menor (cejilla)', frets: [-1, 3, 5, 5, 4, 3], fingers: [0, 1, 3, 4, 2, 1], barre: 3, pitchClasses: ['C', 'Eb', 'G'] },
    'C#m': { name: 'C#m', label: 'Do# menor (cejilla)', frets: [-1, 4, 6, 6, 5, 4], fingers: [0, 1, 3, 4, 2, 1], barre: 4, pitchClasses: ['C#', 'E', 'Ab'] },
    'G#m': { name: 'G#m', label: 'Sol# menor (cejilla)', frets: [4, 6, 6, 4, 4, 4], fingers: [1, 3, 4, 1, 1, 1], barre: 4, pitchClasses: ['Ab', 'B', 'Eb'] },
    Gm: { name: 'Gm', label: 'Sol menor (cejilla)', frets: [3, 5, 5, 3, 3, 3], fingers: [1, 3, 4, 1, 1, 1], barre: 3, pitchClasses: ['G', 'Bb', 'D'] },
    Eb: { name: 'Eb', label: 'Mib mayor (cejilla)', frets: [-1, 6, 8, 8, 8, 6], fingers: [0, 1, 2, 3, 4, 1], barre: 6, pitchClasses: ['Eb', 'G', 'Bb'] },
    Em7: { name: 'Em7', label: 'Mi menor 7 (Oasis)', frets: [0, 2, 2, 0, 3, 3], fingers: [0, 1, 2, 0, 3, 4], pitchClasses: ['E', 'G', 'B', 'D'] },
    A7sus4: { name: 'A7sus4', label: 'La 7sus4 (Oasis)', frets: [-1, 0, 2, 0, 3, 3], fingers: [0, 0, 1, 0, 3, 4], pitchClasses: ['A', 'D', 'E', 'G'] },
    A7: { name: 'A7', label: 'La 7', frets: [-1, 0, 2, 0, 2, 0], fingers: [0, 0, 2, 0, 3, 0], pitchClasses: ['A', 'C#', 'E', 'G'] },
    D7: { name: 'D7', label: 'Re 7', frets: [-1, -1, 0, 2, 1, 2], fingers: [0, 0, 0, 2, 1, 3], pitchClasses: ['D', 'F#', 'A', 'C'] },
    Cadd9: { name: 'Cadd9', label: 'Do add9 (Indie)', frets: [-1, 3, 2, 0, 3, 3], fingers: [0, 2, 1, 0, 3, 4], pitchClasses: ['C', 'E', 'G', 'D'] },
    Dsus2: { name: 'Dsus2', label: 'Re sus2', frets: [-1, -1, 0, 2, 3, 0], fingers: [0, 0, 0, 1, 3, 0], pitchClasses: ['D', 'E', 'A'] },
    Dsus4: { name: 'Dsus4', label: 'Re sus4', frets: [-1, -1, 0, 2, 3, 3], fingers: [0, 0, 0, 1, 3, 4], pitchClasses: ['D', 'G', 'A'] },
    E5: { name: 'E5', label: 'Power Chord E5', frets: [0, 2, 2, -1, -1, -1], fingers: [0, 1, 3, 0, 0, 0], pitchClasses: ['E', 'B'] },
    A5: { name: 'A5', label: 'Power Chord A5', frets: [-1, 0, 2, 2, -1, -1], fingers: [0, 0, 1, 3, 0, 0], pitchClasses: ['A', 'E'] },
    G5: { name: 'G5', label: 'Power Chord G5', frets: [3, 5, 5, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], pitchClasses: ['G', 'D'] },
    D5: { name: 'D5', label: 'Power Chord D5', frets: [-1, 5, 7, 7, -1, -1], fingers: [0, 1, 3, 4, 0, 0], pitchClasses: ['D', 'A'] },
    C5: { name: 'C5', label: 'Power Chord C5', frets: [-1, 3, 5, 5, -1, -1], fingers: [0, 1, 3, 4, 0, 0], pitchClasses: ['C', 'G'] },
    B5: { name: 'B5', label: 'Power Chord B5', frets: [-1, 2, 4, 4, -1, -1], fingers: [0, 1, 3, 4, 0, 0], pitchClasses: ['B', 'F#'] },
    F5: { name: 'F5', label: 'Power Chord F5', frets: [1, 3, 3, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], pitchClasses: ['F', 'C'] },
    'F#5': { name: 'F#5', label: 'Power Chord F#5', frets: [2, 4, 4, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], pitchClasses: ['F#', 'C#'] },
    'Bb5': { name: 'Bb5', label: 'Power Chord Bb5', frets: [-1, 1, 3, 3, -1, -1], fingers: [0, 1, 3, 4, 0, 0], pitchClasses: ['Bb', 'F'] },
    'Ab5': { name: 'Ab5', label: 'Power Chord Ab5', frets: [4, 6, 6, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], pitchClasses: ['Ab', 'Eb'] },
    'Db5': { name: 'Db5', label: 'Power Chord Db5', frets: [-1, 4, 6, 6, -1, -1], fingers: [0, 1, 3, 4, 0, 0], pitchClasses: ['C#', 'Ab'] },
    Fmaj7: { name: 'Fmaj7', label: 'Fa maj7 (puente sin cejilla)', frets: [-1, -1, 3, 2, 1, 0], fingers: [0, 0, 3, 2, 1, 0], pitchClasses: ['F', 'A', 'C', 'E'] },
    Asus2: { name: 'Asus2', label: 'La sus2 (Indie)', frets: [-1, 0, 2, 2, 0, 0], fingers: [0, 0, 1, 2, 0, 0], pitchClasses: ['A', 'B', 'E'] },
    Asus4: { name: 'Asus4', label: 'La sus4', frets: [-1, 0, 2, 2, 3, 0], fingers: [0, 0, 1, 2, 3, 0], pitchClasses: ['A', 'D', 'E'] },
};

/**
 * Variantes simplificadas Anti-Cejilla (Mini-Cejilla en 4 cuerdas agudas) para principiantes.
 * Se activan automáticamente en la capa básica del reproductor sin alterar afinaciones Drop/Open.
 */
export const MINI_BARRE_VARIANTS = {
    F: { name: 'F_mini', base: 'F', label: 'Fa Mini-Cejilla (4 cuerdas)', frets: [-1, -1, 3, 2, 1, 1], fingers: [0, 0, 3, 2, 1, 1], pitchClasses: ['F', 'A', 'C'] },
    Bm: { name: 'Bm_mini', base: 'Bm', label: 'Sim Mini-Cejilla (4 cuerdas)', frets: [-1, -1, 4, 4, 3, 2], fingers: [0, 0, 3, 4, 2, 1], pitchClasses: ['B', 'D', 'F#'] },
    'F#m': { name: 'F#m_mini', base: 'F#m', label: 'Fa#m Mini-Cejilla (4 cuerdas)', frets: [-1, -1, 4, 2, 2, 2], fingers: [0, 0, 3, 1, 1, 1], pitchClasses: ['F#', 'A', 'C#'] },
    Bb: { name: 'Bb_mini', base: 'Bb', label: 'Sib Mini-Cejilla (4 cuerdas)', frets: [-1, -1, 3, 3, 3, 1], fingers: [0, 0, 2, 3, 4, 1], pitchClasses: ['Bb', 'D', 'F'] },
};

export const CURATED_CHANGE_PAIRS = [
    { a: 'Em', b: 'Am', level: 1, hint: 'Mantén la forma compacta de dedos 2 y 3 bajando una cuerda.' },
    { a: 'G', b: 'D', level: 1, hint: 'El dedo 3 (anular) en la cuerda 2 traste 3 puede servir de referencia.' },
    { a: 'C', b: 'G', level: 1, hint: 'Mueve los dedos 2 y 3 en bloque de cuerdas 4-5 a cuerdas 5-6.' },
    { a: 'D', b: 'A', level: 1, hint: 'El dedo 1 (índice) permanece cerca de la cuerda 3 traste 2 como pivote.' },
    { a: 'Am', b: 'C', level: 1, hint: 'Solo mueve el dedo 3 (anular) del traste 2 cuerda 3 al traste 3 cuerda 5.' },
    { a: 'E', b: 'A', level: 1, hint: 'Desplaza el conjunto un bloque hacia cuerdas más agudas.' },
    { a: 'F', b: 'C', level: 2, hint: 'Coloca primero la cejilla de F y aprovecha el anular como guía hacia C.' },
    { a: 'Bm', b: 'G', level: 2, hint: 'Prepara el índice en traste 2 antes de apoyar el resto de dedos de Bm.' },
    { a: 'Cadd9', b: 'G', level: 2, hint: 'Los dedos 3 y 4 quedan anclados en trastes 3 de cuerdas 1 y 2.' },
];

/**
 * Resuelve la definición de un acorde por su nombre estándar (ej. "F") o por su variante
 * explícita Anti-Cejilla (ej. "F_mini", "Bm_mini", "F#m_mini", "Bb_mini").
 *
 * @param {string} chordName Identificador del acorde.
 * @returns {object | null} Definición del acorde o null si no existe.
 */
export function resolveChordDefinition(chordName) {
    if (!chordName) return null;
    if (CHORD_LIBRARY[chordName]) return CHORD_LIBRARY[chordName];
    if (MINI_BARRE_VARIANTS[chordName]) return MINI_BARRE_VARIANTS[chordName];
    const miniByName = Object.values(MINI_BARRE_VARIANTS).find((v) => v.name === chordName);
    return miniByName || null;
}

/**
 * Devuelve un vector binario normalizado de 12 clases de altura para un acorde.
 *
 * @param {string} chordName Nombre del acorde (ej. "Em", "G", "C5").
 * @returns {number[]} Vector de 12 elementos (C=0 .. B=11).
 */
export function getChordChromaTemplate(chordName) {
    const vec = new Array(12).fill(0);
    const chord = CHORD_LIBRARY[chordName];
    if (!chord) {
        return vec;
    }

    for (const pc of chord.pitchClasses) {
        const idx = NOTE_NAMES.indexOf(pc);
        if (idx >= 0) {
            vec[idx] = 1;
        }
    }
    return vec;
}

/**
 * Detecta dedos pivote (ancla fija en misma cuerda/traste o dedo guía en mismo traste/cuerda)
 * entre dos acordes para acelerar los cambios en 1 minuto.
 *
 * @param {string} chordA Primer acorde.
 * @param {string} chordB Segundo acorde.
 * @returns {Array<{finger: number, stringA: number, fretA: number, stringB: number, fretB: number, type: 'anchor'|'guide'}>}
 */
export function findPivotFingers(chordA, chordB) {
    const a = CHORD_LIBRARY[chordA];
    const b = CHORD_LIBRARY[chordB];
    if (!a || !b || chordA === chordB) {
        return [];
    }

    const posA = [];
    const posB = [];
    for (let i = 0; i < 6; i++) {
        if (a.frets[i] > 0 && a.fingers[i] > 0) {
            posA.push({ string: 6 - i, fret: a.frets[i], finger: a.fingers[i] });
        }
        if (b.frets[i] > 0 && b.fingers[i] > 0) {
            posB.push({ string: 6 - i, fret: b.frets[i], finger: b.fingers[i] });
        }
    }

    const pivots = [];
    const usedFingers = new Set();

    // 1. Anclas exactas: mismo dedo en exactamente la misma cuerda y traste (ej. Am <-> C, Cadd9 <-> G)
    for (const pa of posA) {
        const exact = posB.find((pb) => pb.finger === pa.finger && pb.string === pa.string && pb.fret === pa.fret);
        if (exact && !usedFingers.has(pa.finger)) {
            usedFingers.add(pa.finger);
            pivots.push({
                finger: pa.finger,
                stringA: pa.string,
                fretA: pa.fret,
                stringB: exact.string,
                fretB: exact.fret,
                type: 'anchor',
            });
        }
    }

    // 2. Dedos guía: mismo dedo en el mismo traste en cuerda adyacente o misma cuerda (ej. G <-> D dedo 3 en traste 3, D <-> A dedo 1 en cuerda 3 traste 2)
    for (const pa of posA) {
        if (usedFingers.has(pa.finger)) continue;
        const guide = posB.find(
            (pb) => pb.finger === pa.finger && (
                (pb.fret === pa.fret && Math.abs(pb.string - pa.string) <= 1) ||
                (pb.string === pa.string && Math.abs(pb.fret - pa.fret) <= 1)
            )
        );
        if (guide) {
            usedFingers.add(pa.finger);
            pivots.push({
                finger: pa.finger,
                stringA: pa.string,
                fretA: pa.fret,
                stringB: guide.string,
                fretB: guide.fret,
                type: 'guide',
            });
        }
    }

    return pivots;
}

/**
 * Convierte una definición de acorde en lista de notas {string, fret, finger} adaptada
 * a la afinación de la canción (Drop D, Drop C, Open D, Open G) y con soporte opcional
 * de capa Anti-Cejilla (miniBarre) para F, Bm, F#m y Bb.
 *
 * @param {string} chordName Nombre del acorde.
 * @param {string} tuningName Afinación activa de la canción.
 * @param {{miniBarre?: boolean}} options Opciones de simplificación.
 * @returns {Array<{string: number, fret: number, finger: number, tech: string}>}
 */
export function chordToFretNotes(chordName, tuningName = 'Standard E', options = {}) {
    // En afinaciones abiertas (Open D / Open G), usar cejillas completas consonantes
    if (tuningName === 'Open D' || tuningName === 'Open G') {
        const openOffsets = { D: 0, E: 2, F: 3, G: 5, A: 7, B: 9, C: 10 };
        const baseLetter = chordName[0] || 'D';
        const fret = tuningName === 'Open G'
            ? ((openOffsets[baseLetter] ?? 0) + 7) % 12
            : (openOffsets[baseLetter] ?? 0);
        return [6, 5, 4, 3, 2, 1].map((s) => ({
            string: s,
            fret,
            finger: fret === 0 ? 0 : 1,
            tech: 'normal',
        }));
    }

    const isDrop = tuningName === 'Drop D' || tuningName === 'Drop C';
    // Power chords con barra en afinaciones Drop (cuerdas 6, 5 y 4 al mismo traste)
    const dropPowerFrets = { D5: 0, E5: 2, F5: 3, 'F#5': 4, G5: 5, Ab5: 6, A5: 7, Bb5: 8, B5: 9, C5: 10, Db5: 11 };
    if (isDrop && dropPowerFrets[chordName] !== undefined) {
        const f = dropPowerFrets[chordName];
        return [
            { string: 6, fret: f, finger: f === 0 ? 0 : 1, tech: 'normal' },
            { string: 5, fret: f, finger: f === 0 ? 0 : 1, tech: 'normal' },
            { string: 4, fret: f, finger: f === 0 ? 0 : 1, tech: 'normal' },
        ];
    }

    const useMini = Boolean(options && options.miniBarre && !isDrop && MINI_BARRE_VARIANTS[chordName]);
    const chord = useMini ? MINI_BARRE_VARIANTS[chordName] : resolveChordDefinition(chordName);
    if (!chord) {
        return [];
    }

    const result = [];
    // frets está indexado de cuerda 6 (idx 0) a cuerda 1 (idx 5)
    for (let i = 0; i < 6; i++) {
        let fret = chord.frets[i];
        if (fret >= 0) {
            // En Drop D/C la cuerda 6 baja 2 semitonos respecto a las cuerdas 1-5: compensar +2
            if (isDrop && i === 0) {
                fret += 2;
            }
            result.push({
                string: 6 - i,
                fret,
                finger: (isDrop && i === 0 && fret > 0) ? Math.max(1, chord.fingers[i] || 1) : (chord.fingers[i] || 0),
                tech: 'normal',
            });
        }
    }
    return result;
}
```

### `public_html/js/config/song_arrangements.js`

```javascript
/**
 * Constructor de arreglos completos (96–108 compases, ~3 minutos por canción)
 * con riffs reales, líneas de bajo fieles en temas insignia, secciones dinámicas y grooves de batería.
 */

import { chordToFretNotes } from './chords.js';
import { getTuningBaseOffset } from './tunings.js';

export const CHORD_ROOT_MIDI = {
    Em: 40, E: 40, E5: 40, Em7: 40,
    Am: 45, A: 45, A5: 45, A7: 45, A7sus4: 45,
    D: 38, Dm: 38, D5: 38, D7: 38, Dsus2: 38, Dsus4: 38,
    C: 36, Cm: 36, C5: 36, Cadd9: 36,
    G: 43, Gm: 43, G5: 43,
    F: 41, F5: 41, 'F#m': 42, 'F#5': 42,
    Bm: 47, B: 47, B5: 47, Bb: 46, Bb5: 46,
    Eb: 39, Ab5: 44, Db5: 37, 'C#m': 37, 'G#m': 44,
};

const CHORD_KEYS_VOICING = {
    Em: [52, 55, 59, 64], E: [52, 56, 59, 64], Em7: [52, 55, 59, 62],
    Am: [57, 60, 64, 69], A: [57, 61, 64, 69], A7: [57, 61, 64, 67], A7sus4: [57, 62, 64, 67],
    D: [50, 54, 57, 62], Dm: [50, 53, 57, 62], D7: [50, 54, 57, 60], Dsus2: [50, 52, 57, 62], Dsus4: [50, 55, 57, 62],
    C: [48, 52, 55, 60], Cm: [48, 51, 55, 60], Cadd9: [48, 52, 55, 62],
    G: [55, 59, 62, 67], Gm: [55, 58, 62, 67],
    F: [53, 57, 60, 65], 'F#m': [54, 57, 61, 66],
    Bm: [59, 62, 66, 71], B: [59, 63, 66, 71], Bb: [58, 62, 65, 70],
    Eb: [51, 55, 58, 63], 'C#m': [49, 52, 56, 61], 'G#m': [56, 59, 63, 68],
    E5: [52, 59, 64], A5: [57, 64, 69], G5: [55, 62, 67], D5: [50, 57, 62],
    C5: [48, 55, 60], B5: [59, 66, 71], F5: [53, 60, 65], 'F#5': [54, 61, 66],
    Bb5: [58, 65, 70], Ab5: [56, 63, 68], Db5: [49, 56, 61],
};

/**
 * Arreglos completos por secciones reales (duración completa ~3 min).
 */
const SIGNATURE_BLUEPRINTS = {
    'Seven Nation Army': {
        drumStyle: 'seven_nation_stomp',
        bassStyle: 'riff_sna',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Riff', bars: 8, chords: ['E5', 'C5'], density: 'riff_sna', energy: 0.45 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['E5', 'C5'], density: 'riff_sna', energy: 0.65 },
            { id: 'pre1', label: 'Pre-Estribillo', bars: 4, chords: ['G5', 'G5', 'A5', 'A5'], density: 'drive8', energy: 0.85 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['E5', 'C5'], density: 'chorus_sna', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['E5', 'C5'], density: 'riff_sna', energy: 0.7 },
            { id: 'pre2', label: 'Pre-Estribillo 2', bars: 4, chords: ['G5', 'G5', 'A5', 'A5'], density: 'drive8', energy: 0.85 },
            { id: 'solo', label: 'Solo', bars: 16, chords: ['E5', 'C5'], density: 'chorus_sna', energy: 1.0 },
            { id: 'verse3', label: 'Estrofa 3', bars: 12, chords: ['E5', 'C5'], density: 'riff_sna', energy: 0.65 },
            { id: 'outro', label: 'Estribillo Final', bars: 12, chords: ['E5', 'C5'], density: 'chorus_sna', energy: 1.0 },
        ],
    },
    'Smoke on the Water': {
        drumStyle: 'hard_rock_pocket',
        bassStyle: 'driving_8th',
        hasKeys: true,
        sections: [
            { id: 'intro', label: 'Intro Riff Clásico', bars: 12, chords: ['G5', 'Bb5', 'C5', 'G5'], density: 'riff_smoke', energy: 0.75 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['G5', 'G5', 'F5', 'G5'], density: 'drive8', energy: 0.7 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 8, chords: ['C5', 'Ab5', 'G5', 'G5'], density: 'power_chorus', energy: 1.0 },
            { id: 'riff2', label: 'Riff Interludio', bars: 8, chords: ['G5', 'Bb5', 'C5', 'G5'], density: 'riff_smoke', energy: 0.9 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['G5', 'G5', 'F5', 'G5'], density: 'drive8', energy: 0.75 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 8, chords: ['C5', 'Ab5', 'G5', 'G5'], density: 'power_chorus', energy: 1.0 },
            { id: 'solo', label: 'Solo / Riff Final', bars: 20, chords: ['G5', 'Bb5', 'C5', 'G5'], density: 'riff_smoke', energy: 1.0 },
            { id: 'outro', label: 'Outro', bars: 8, chords: ['C5', 'Ab5', 'G5', 'G5'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Come As You Are': {
        drumStyle: 'grunge_heavy',
        bassStyle: 'riff_caya',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Riff Limpio', bars: 8, chords: ['Em', 'D', 'Em', 'D'], density: 'riff_caya', energy: 0.35 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Em', 'D', 'Em', 'D'], density: 'riff_caya', energy: 0.65 },
            { id: 'pre1', label: 'Pre-Estribillo', bars: 8, chords: ['Em', 'D', 'Em', 'D'], density: 'riff_caya', energy: 0.8 },
            { id: 'chorus1', label: 'Estribillo (Memoria)', bars: 12, chords: ['Am', 'C', 'Am', 'C'], density: 'strum_indie', energy: 0.98 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Em', 'D', 'Em', 'D'], density: 'riff_caya', energy: 0.7 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 12, chords: ['Am', 'C', 'Am', 'C'], density: 'strum_indie', energy: 1.0 },
            { id: 'solo', label: 'Solo sobre Riff', bars: 16, chords: ['Em', 'D', 'Em', 'D'], density: 'riff_caya', energy: 0.92 },
            { id: 'outro', label: 'Outro (Memoria)', bars: 20, chords: ['Am', 'C', 'Em', 'D'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Smells Like Teen Spirit': {
        drumStyle: 'grunge_heavy',
        bassStyle: 'driving_8th',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Riff Principal', bars: 12, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], density: 'power_chorus', energy: 0.95 },
            { id: 'verse1', label: 'Estrofa Contenida', bars: 16, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], density: 'sparse_groove', energy: 0.4 },
            { id: 'pre1', label: 'Pre-Estribillo (Hello)', bars: 8, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], density: 'drive8', energy: 0.75 },
            { id: 'chorus1', label: 'Estribillo Explosivo', bars: 16, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], density: 'power_chorus', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], density: 'sparse_groove', energy: 0.45 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 16, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], density: 'power_chorus', energy: 1.0 },
            { id: 'solo', label: 'Solo / Final', bars: 16, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'We Will Rock You': {
        drumStyle: 'we_will_rock_you',
        bassStyle: 'minimal_stomp',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Stomp-Stomp-Clap Intro', bars: 8, chords: ['E5', 'E5', 'E5', 'E5'], density: 'sparse_groove', energy: 0.6 },
            { id: 'verse1', label: 'Estrofa 1', bars: 12, chords: ['E5', 'E5', 'E5', 'E5'], density: 'sparse_groove', energy: 0.72 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 8, chords: ['A5', 'G5', 'D5', 'E5'], density: 'power_chorus', energy: 0.92 },
            { id: 'verse2', label: 'Estrofa 2', bars: 12, chords: ['E5', 'E5', 'E5', 'E5'], density: 'sparse_groove', energy: 0.75 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 8, chords: ['A5', 'G5', 'D5', 'E5'], density: 'power_chorus', energy: 0.95 },
            { id: 'solo', label: 'Solo Final Guitarra', bars: 16, chords: ['A5', 'G5', 'A5', 'E5'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Do I Wanna Know?': {
        drumStyle: 'stoner_halftime',
        bassStyle: 'riff_diwk',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Bombo + Riff', bars: 8, chords: ['Gm', 'Eb', 'Cm', 'D'], density: 'riff_diwk', energy: 0.55 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Gm', 'Eb', 'Cm', 'D'], density: 'riff_diwk', energy: 0.75 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['Eb', 'Cm', 'Gm', 'D'], density: 'power_chorus', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Gm', 'Eb', 'Cm', 'D'], density: 'riff_diwk', energy: 0.8 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 12, chords: ['Eb', 'Cm', 'Gm', 'D'], density: 'power_chorus', energy: 1.0 },
            { id: 'outro', label: 'Clímax Final', bars: 16, chords: ['Eb', 'Cm', 'Gm', 'D'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Creep': {
        drumStyle: 'britpop_shuffle',
        bassStyle: 'driving_8th',
        hasKeys: true,
        sections: [
            { id: 'intro', label: 'Intro Limpio', bars: 8, chords: ['G', 'B', 'C', 'Cm'], density: 'arpeggio', energy: 0.45 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['G', 'B', 'C', 'Cm'], density: 'arpeggio', energy: 0.65 },
            { id: 'chorus1', label: 'Estribillo Explosivo', bars: 12, chords: ['G', 'B', 'C', 'Cm'], density: 'power_chorus', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['G', 'B', 'C', 'Cm'], density: 'arpeggio', energy: 0.7 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 12, chords: ['G', 'B', 'C', 'Cm'], density: 'power_chorus', energy: 1.0 },
            { id: 'bridge', label: 'Puente (Run)', bars: 16, chords: ['G', 'B', 'C', 'Cm'], density: 'power_chorus', energy: 1.0 },
            { id: 'outro', label: 'Outro Limpio', bars: 8, chords: ['G', 'B', 'C', 'Cm'], density: 'arpeggio', energy: 0.5 },
        ],
    },
    'Wonderwall': {
        drumStyle: 'britpop_shuffle',
        bassStyle: 'melodic_indie',
        hasKeys: true,
        sections: [
            { id: 'intro', label: 'Intro Acústico/Indie', bars: 8, chords: ['Em7', 'G', 'Dsus4', 'A7sus4'], density: 'strum_indie', energy: 0.45 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Em7', 'G', 'Dsus4', 'A7sus4'], density: 'strum_indie', energy: 0.65 },
            { id: 'pre1', label: 'Pre-Estribillo 1', bars: 8, chords: ['Cadd9', 'D', 'Em7', 'G'], density: 'strum_indie', energy: 0.8 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['Cadd9', 'Em7', 'G', 'Em7'], density: 'strum_indie', energy: 0.98 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Em7', 'G', 'Dsus4', 'A7sus4'], density: 'strum_indie', energy: 0.7 },
            { id: 'pre2', label: 'Pre-Estribillo 2', bars: 8, chords: ['Cadd9', 'D', 'Em7', 'G'], density: 'strum_indie', energy: 0.85 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 16, chords: ['Cadd9', 'Em7', 'G', 'Em7'], density: 'strum_indie', energy: 1.0 },
            { id: 'outro', label: 'Outro', bars: 12, chords: ['Cadd9', 'Em7', 'G', 'Em7'], density: 'arpeggio', energy: 0.75 },
        ],
    },
    'Californication': {
        drumStyle: 'rock_straight',
        bassStyle: 'melodic_indie',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Arpegio', bars: 8, chords: ['Am', 'F', 'Am', 'F'], density: 'arpeggio', energy: 0.5 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Am', 'F', 'Am', 'F'], density: 'arpeggio', energy: 0.7 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['C', 'G', 'Dm', 'Am'], density: 'strum_indie', energy: 0.95 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Am', 'F', 'Am', 'F'], density: 'arpeggio', energy: 0.75 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 12, chords: ['C', 'G', 'Dm', 'Am'], density: 'strum_indie', energy: 0.98 },
            { id: 'solo', label: 'Solo Melódico', bars: 16, chords: ['F#m', 'D', 'F#m', 'D'], density: 'arpeggio', energy: 0.88 },
            { id: 'outro', label: 'Estribillo Final', bars: 16, chords: ['C', 'G', 'Dm', 'Am'], density: 'strum_indie', energy: 1.0 },
        ],
    },
    'Back in Black': {
        drumStyle: 'hard_rock_pocket',
        bassStyle: 'driving_8th',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Riff AC/DC', bars: 8, chords: ['E5', 'D', 'A', 'E5'], density: 'power_chorus', energy: 0.9 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['E5', 'D', 'A', 'E5'], density: 'drive8', energy: 0.8 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['A5', 'E5', 'B5', 'A5'], density: 'power_chorus', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['E5', 'D', 'A', 'E5'], density: 'drive8', energy: 0.85 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 12, chords: ['A5', 'E5', 'B5', 'A5'], density: 'power_chorus', energy: 1.0 },
            { id: 'solo', label: 'Solo Rock', bars: 20, chords: ['E5', 'D', 'A', 'E5'], density: 'power_chorus', energy: 1.0 },
            { id: 'outro', label: 'Outro', bars: 12, chords: ['A5', 'E5', 'B5', 'E5'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Everlong': {
        drumStyle: 'indie_driving_8th',
        bassStyle: 'driving_8th',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Drop D', bars: 8, chords: ['Bm', 'G', 'D', 'A'], density: 'drive8', energy: 0.6 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Bm', 'G', 'D', 'A'], density: 'drive8', energy: 0.75 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['G5', 'D5', 'A5', 'Bm'], density: 'power_chorus', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Bm', 'G', 'D', 'A'], density: 'drive8', energy: 0.8 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 12, chords: ['G5', 'D5', 'A5', 'Bm'], density: 'power_chorus', energy: 1.0 },
            { id: 'bridge', label: 'Puente Dinámico', bars: 16, chords: ['Bm', 'G', 'D', 'A'], density: 'arpeggio', energy: 0.65 },
            { id: 'outro', label: 'Estribillo Final', bars: 16, chords: ['G5', 'D5', 'A5', 'D5'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Take Me Out': {
        drumStyle: 'indie_disco_4x4',
        bassStyle: 'disco_octave',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Rápido', bars: 8, chords: ['Em', 'Am', 'D', 'G'], density: 'drive8', energy: 0.7 },
            { id: 'verse1', label: 'Estrofa Disco-Indie', bars: 16, chords: ['Em', 'Am', 'Bm', 'Em'], density: 'strum_indie', energy: 0.85 },
            { id: 'chorus1', label: 'Estribillo Riff', bars: 12, chords: ['Em', 'C', 'G', 'D'], density: 'power_chorus', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Em', 'Am', 'Bm', 'Em'], density: 'strum_indie', energy: 0.9 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 16, chords: ['Em', 'C', 'G', 'D'], density: 'power_chorus', energy: 1.0 },
            { id: 'outro', label: 'Final', bars: 12, chords: ['Em', 'C', 'G', 'Em'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Copenhague (Intro/Base)': {
        drumStyle: 'indie_driving_8th',
        bassStyle: 'melodic_indie',
        hasKeys: true,
        sections: [
            { id: 'intro', label: 'Intro Arpegio Indie ES', bars: 8, chords: ['Em', 'C', 'G', 'D'], density: 'arpeggio', energy: 0.45 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Em', 'C', 'G', 'D'], density: 'arpeggio', energy: 0.65 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['C', 'G', 'D', 'Em'], density: 'strum_indie', energy: 0.92 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Em', 'C', 'G', 'D'], density: 'arpeggio', energy: 0.72 },
            { id: 'bridge', label: 'Puente Instrumental', bars: 16, chords: ['Am', 'Em', 'C', 'D'], density: 'drive8', energy: 0.88 },
            { id: 'outro', label: 'Clímax Final', bars: 16, chords: ['C', 'G', 'D', 'Em'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Under the Bridge': {
        drumStyle: 'rock_straight',
        bassStyle: 'melodic_indie',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Limpio', bars: 8, chords: ['D', 'F#m', 'D', 'F#m'], density: 'arpeggio', energy: 0.45 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['E', 'B', 'C#m', 'G#m'], density: 'arpeggio', energy: 0.65 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 8, chords: ['F#m', 'E', 'B', 'F#m'], density: 'strum_indie', energy: 0.85 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['E', 'B', 'C#m', 'G#m'], density: 'arpeggio', energy: 0.72 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 8, chords: ['F#m', 'E', 'B', 'F#m'], density: 'strum_indie', energy: 0.92 },
            { id: 'outro', label: 'Outro Coral', bars: 24, chords: ['A', 'Am', 'G', 'F'], density: 'strum_indie', energy: 1.0 },
        ],
    },
    '2 + 2 = 5': {
        drumStyle: 'math_7_8',
        bassStyle: 'driving_8th',
        hasKeys: true,
        timeSignature: '7/8',
        sections: [
            { id: 'intro', label: 'Intro Hipnótico 7/8', bars: 12, chords: ['F#m', 'Em', 'F#m', 'Em'], density: 'arpeggio', energy: 0.5 },
            { id: 'verse1', label: 'Estrofa Tensa 7/8', bars: 20, chords: ['F#m', 'Em', 'D', 'C#m'], density: 'arpeggio', energy: 0.7 },
            { id: 'chorus1', label: 'Estallido 1', bars: 20, chords: ['E5', 'G5', 'A5', 'C5'], density: 'power_chorus', energy: 1.0 },
            { id: 'bridge', label: 'Puente', bars: 16, chords: ['E5', 'G5', 'A5', 'C5'], density: 'drive8', energy: 0.9 },
            { id: 'outro', label: 'Cierre', bars: 16, chords: ['E5', 'G5', 'A5', 'E5'], density: 'power_chorus', energy: 1.0 },
        ],
    },
};

/**
 * Construye los eventos de guitarra de un compás según su densidad y riff específico.
 *
 * @param {number} bar Índice de compás (1..N).
 * @param {string} chordName Nombre de acorde.
 * @param {string} density Patrón rítmico o riff.
 * @param {number} beatsPerBar Pulsos por compás.
 * @param {string} layer Capa ('basic' | 'standard' | 'full').
 * @param {boolean} isSectionStart True si inicia una sección nueva.
 * @returns {Array<object>}
 */
function buildBarGuitarEvents(bar, chordName, density, beatsPerBar, layer, isSectionStart, tuningName = 'Standard E') {
    const notes = chordToFretNotes(chordName, tuningName);
    const evList = [];

    if (layer === 'basic') {
        evList.push({ bar, beat: 1, duration: beatsPerBar / 2, chord: isSectionStart || bar % 2 === 1 ? chordName : undefined, strum: 'D', notes });
        evList.push({ bar, beat: 1 + beatsPerBar / 2, duration: beatsPerBar / 2, strum: 'D', notes });
        return evList;
    }

    // Riff exacto de Come As You Are (en D Standard, ciclo de 2 compases)
    if (density === 'riff_caya') {
        if (bar % 2 === 1) {
            evList.push({ bar, beat: 1, duration: 0.5, chord: 'Em', notes: [{ string: 6, fret: 0, finger: 0, tech: 'normal' }] });
            evList.push({ bar, beat: 1.5, duration: 0.5, notes: [{ string: 6, fret: 0, finger: 0, tech: 'normal' }] });
            evList.push({ bar, beat: 2, duration: 0.5, notes: [{ string: 6, fret: 1, finger: 1, tech: 'normal' }] });
            evList.push({ bar, beat: 2.5, duration: 0.5, notes: [{ string: 6, fret: 2, finger: 2, tech: 'normal' }] });
            evList.push({ bar, beat: 3, duration: 0.5, notes: [{ string: 5, fret: 0, finger: 0, tech: 'normal' }] });
            evList.push({ bar, beat: 3.5, duration: 0.5, notes: [{ string: 6, fret: 2, finger: 2, tech: 'normal' }] });
            evList.push({ bar, beat: 4, duration: 0.5, notes: [{ string: 5, fret: 0, finger: 0, tech: 'normal' }] });
            evList.push({ bar, beat: 4.5, duration: 0.5, notes: [{ string: 6, fret: 2, finger: 2, tech: 'normal' }] });
        } else {
            evList.push({ bar, beat: 1, duration: 0.5, chord: 'D', notes: [{ string: 6, fret: 2, finger: 2, tech: 'normal' }] });
            evList.push({ bar, beat: 1.5, duration: 0.5, notes: [{ string: 6, fret: 1, finger: 1, tech: 'normal' }] });
            evList.push({ bar, beat: 2, duration: 0.5, notes: [{ string: 6, fret: 0, finger: 0, tech: 'normal' }] });
            evList.push({ bar, beat: 2.5, duration: 0.5, notes: [{ string: 5, fret: 2, finger: 2, tech: 'normal' }] });
            evList.push({ bar, beat: 3, duration: 0.5, notes: [{ string: 6, fret: 0, finger: 0, tech: 'normal' }] });
            evList.push({ bar, beat: 3.5, duration: 0.5, notes: [{ string: 6, fret: 0, finger: 0, tech: 'normal' }] });
            evList.push({ bar, beat: 4, duration: 0.5, notes: [{ string: 5, fret: 2, finger: 2, tech: 'normal' }] });
            evList.push({ bar, beat: 4.5, duration: 0.5, notes: [{ string: 6, fret: 0, finger: 0, tech: 'normal' }] });
        }
        return evList;
    }

    // Riff exacto de Do I Wanna Know?
    if (density === 'riff_diwk') {
        if (bar % 2 === 1) {
            evList.push({ bar, beat: 1, duration: 0.5, chord: 'Gm', notes: [{ string: 6, fret: 1, finger: 1, tech: 'normal' }] });
            evList.push({ bar, beat: 1.5, duration: 0.5, notes: [{ string: 6, fret: 3, finger: 3, tech: 'ho' }] });
            evList.push({ bar, beat: 2, duration: 1.0, notes: [{ string: 5, fret: 1, finger: 1, tech: 'normal' }] });
            evList.push({ bar, beat: 3, duration: 2.0, notes: [{ string: 6, fret: 3, finger: 3, tech: 'vibrato' }] });
        } else {
            evList.push({ bar, beat: 1, duration: 0.5, notes: [{ string: 6, fret: 1, finger: 1, tech: 'normal' }] });
            evList.push({ bar, beat: 1.5, duration: 0.5, notes: [{ string: 6, fret: 3, finger: 3, tech: 'normal' }] });
            evList.push({ bar, beat: 2, duration: 0.5, notes: [{ string: 5, fret: 1, finger: 1, tech: 'normal' }] });
            evList.push({ bar, beat: 2.5, duration: 0.5, notes: [{ string: 5, fret: 3, finger: 3, tech: 'slide_up' }] });
            evList.push({ bar, beat: 3, duration: 2.0, notes: [{ string: 5, fret: 5, finger: 3, tech: 'vibrato' }] });
        }
        return evList;
    }

    if (density === 'riff_sna' && bar % 2 === 1) {
        evList.push({ bar, beat: 1, duration: 1.5, chord: chordName, notes: [{ string: 5, fret: 7, finger: 1, tech: 'normal' }] });
        evList.push({ bar, beat: 2.5, duration: 0.5, notes: [{ string: 5, fret: 7, finger: 1, tech: 'normal' }] });
        evList.push({ bar, beat: 3, duration: 0.5, notes: [{ string: 5, fret: 10, finger: 4, tech: 'normal' }] });
        evList.push({ bar, beat: 3.5, duration: 0.5, notes: [{ string: 5, fret: 7, finger: 1, tech: 'normal' }] });
        evList.push({ bar, beat: 4, duration: 1, notes: [{ string: 5, fret: 5, finger: 1, tech: 'normal' }] });
        return evList;
    }
    if (density === 'riff_sna' && bar % 2 === 0) {
        evList.push({ bar, beat: 1, duration: 2, chord: 'C5', notes: [{ string: 5, fret: 3, finger: 1, tech: 'normal' }] });
        evList.push({ bar, beat: 3, duration: 2, chord: 'B5', notes: [{ string: 5, fret: 2, finger: 1, tech: 'vibrato' }] });
        return evList;
    }

    if (density === 'chorus_sna') {
        if (bar % 2 === 1) {
            const e5 = chordToFretNotes('E5', tuningName);
            const g5 = chordToFretNotes('G5', tuningName);
            const d5 = chordToFretNotes('D5', tuningName);
            evList.push({ bar, beat: 1, duration: 1.5, chord: 'E5', strum: 'D', notes: e5 });
            evList.push({ bar, beat: 2.5, duration: 0.5, strum: 'U', notes: e5 });
            evList.push({ bar, beat: 3, duration: 0.5, chord: 'G5', strum: 'D', notes: g5 });
            evList.push({ bar, beat: 3.5, duration: 0.5, strum: 'U', notes: e5 });
            evList.push({ bar, beat: 4, duration: 1, chord: 'D5', strum: 'D', notes: d5 });
        } else {
            const c5 = chordToFretNotes('C5', tuningName);
            const b5 = chordToFretNotes('B5', tuningName);
            evList.push({ bar, beat: 1, duration: 2, chord: 'C5', strum: 'D', notes: c5 });
            evList.push({ bar, beat: 3, duration: 2, chord: 'B5', strum: 'D', notes: b5 });
        }
        return evList;
    }

    if (density === 'riff_smoke') {
        if (bar % 2 === 1) {
            evList.push({ bar, beat: 1, duration: 1, chord: 'G5', notes: [{ string: 4, fret: 0, finger: 0, tech: 'normal' }, { string: 3, fret: 0, finger: 0, tech: 'normal' }] });
            evList.push({ bar, beat: 2, duration: 1, notes: [{ string: 4, fret: 3, finger: 1, tech: 'normal' }, { string: 3, fret: 3, finger: 2, tech: 'normal' }] });
            evList.push({ bar, beat: 3, duration: 1.5, notes: [{ string: 4, fret: 5, finger: 3, tech: 'normal' }, { string: 3, fret: 5, finger: 4, tech: 'normal' }] });
        } else {
            evList.push({ bar, beat: 1, duration: 1, notes: [{ string: 4, fret: 0, finger: 0, tech: 'normal' }, { string: 3, fret: 0, finger: 0, tech: 'normal' }] });
            evList.push({ bar, beat: 2, duration: 1, notes: [{ string: 4, fret: 3, finger: 1, tech: 'normal' }, { string: 3, fret: 3, finger: 2, tech: 'normal' }] });
            evList.push({ bar, beat: 3, duration: 0.5, notes: [{ string: 4, fret: 6, finger: 3, tech: 'normal' }, { string: 3, fret: 6, finger: 4, tech: 'normal' }] });
            evList.push({ bar, beat: 3.5, duration: 1.5, notes: [{ string: 4, fret: 5, finger: 2, tech: 'normal' }, { string: 3, fret: 5, finger: 3, tech: 'normal' }] });
        }
        return evList;
    }

    if (density === 'arpeggio') {
        const len = notes.length || 1;
        for (let step = 0; step < beatsPerBar * 2; step++) {
            evList.push({ bar, beat: 1 + step * 0.5, duration: 0.5, chord: step === 0 ? chordName : undefined, notes: [notes[step % len]] });
        }
        return evList;
    }

    if (density === 'sparse_groove') {
        evList.push({ bar, beat: 1, duration: 1, chord: chordName, strum: 'D', notes });
        return evList;
    }

    if (density === 'drive8' || density === 'power_chorus') {
        const tech = density === 'drive8' ? 'pm' : 'normal';
        const styledNotes = notes.map((n) => ({ ...n, tech }));
        for (let step = 0; step < beatsPerBar * 2; step++) {
            evList.push({
                bar, beat: 1 + step * 0.5, duration: 0.5,
                chord: step === 0 ? chordName : undefined,
                strum: step % 2 === 0 ? 'D' : 'U',
                notes: step === 0 && layer === 'full' ? notes : styledNotes,
            });
        }
        return evList;
    }

    if (beatsPerBar === 4) {
        evList.push({ bar, beat: 1, duration: 1, chord: chordName, strum: 'D', notes });
        evList.push({ bar, beat: 2, duration: 1, strum: 'D', notes });
        evList.push({ bar, beat: 3, duration: 0.5, strum: 'U', notes });
        evList.push({ bar, beat: 3.5, duration: 0.5, strum: 'U', notes });
        evList.push({ bar, beat: 4, duration: 0.5, strum: 'D', notes });
        evList.push({ bar, beat: 4.5, duration: 0.5, strum: 'U', notes });
    } else {
        for (let b = 1; b <= beatsPerBar; b++) {
            evList.push({ bar, beat: b, duration: 1, chord: b === 1 ? chordName : undefined, strum: b % 2 === 1 ? 'D' : 'U', notes });
        }
    }
    return evList;
}

/**
 * Construye la línea de bajo exacta por compás (incluyendo riffs reales como Come As You Are y Seven Nation Army).
 *
 * @param {number} bar Compás actual.
 * @param {string} chordName Acorde del compás.
 * @param {string} bassStyle Estilo de bajo.
 * @param {number} beatsPerBar Tiempos por compás.
 * @param {number} energy Energía de la sección (0..1).
 * @param {string} density Densidad de la sección actual.
 * @returns {Array<object>}
 */
function buildBarBassEvents(bar, chordName, bassStyle, beatsPerBar, energy, density, concertOffset = 0) {
    // Bajo exacto de Come As You Are (ya en D Standard: D2=38, Eb2=39, E2=40, G2=43, A1=33)
    if (bassStyle === 'riff_caya' && density === 'riff_caya') {
        if (bar % 2 === 1) {
            return [
                { bar, beat: 1, duration: 0.5, midi: 38 },
                { bar, beat: 1.5, duration: 0.5, midi: 38 },
                { bar, beat: 2, duration: 0.5, midi: 39 },
                { bar, beat: 2.5, duration: 0.5, midi: 40 },
                { bar, beat: 3, duration: 0.5, midi: 43 },
                { bar, beat: 3.5, duration: 0.5, midi: 40 },
                { bar, beat: 4, duration: 0.5, midi: 43 },
                { bar, beat: 4.5, duration: 0.5, midi: 40 },
            ];
        }
        return [
            { bar, beat: 1, duration: 0.5, midi: 40 },
            { bar, beat: 1.5, duration: 0.5, midi: 39 },
            { bar, beat: 2, duration: 0.5, midi: 38 },
            { bar, beat: 2.5, duration: 0.5, midi: 33 },
            { bar, beat: 3, duration: 0.5, midi: 38 },
            { bar, beat: 3.5, duration: 0.5, midi: 38 },
            { bar, beat: 4, duration: 0.5, midi: 33 },
            { bar, beat: 4.5, duration: 0.5, midi: 38 },
        ];
    }

    // Bajo exacto de Smoke on the Water siguiendo el riff en G5 -> Bb5 -> C5
    if (density === 'riff_smoke') {
        if (bar % 2 === 1) {
            return [
                { bar, beat: 1, duration: 0.9, midi: 43 + concertOffset },
                { bar, beat: 2, duration: 0.9, midi: 46 + concertOffset },
                { bar, beat: 3, duration: 1.8, midi: 36 + concertOffset },
            ];
        }
        return [
            { bar, beat: 1, duration: 0.9, midi: 43 + concertOffset },
            { bar, beat: 2, duration: 0.9, midi: 46 + concertOffset },
            { bar, beat: 3, duration: 0.45, midi: 37 + concertOffset },
            { bar, beat: 3.5, duration: 1.4, midi: 36 + concertOffset },
        ];
    }

    // Bajo exacto de Seven Nation Army (E2=40, G2=43, D2=38, C2=36, B1=35)
    if (bassStyle === 'riff_sna' && (density === 'riff_sna' || density === 'chorus_sna')) {
        if (bar % 2 === 1) {
            return [
                { bar, beat: 1, duration: 1.4, midi: 40 + concertOffset },
                { bar, beat: 2.5, duration: 0.45, midi: 40 + concertOffset },
                { bar, beat: 3, duration: 0.45, midi: 43 + concertOffset },
                { bar, beat: 3.5, duration: 0.45, midi: 40 + concertOffset },
                { bar, beat: 4, duration: 0.9, midi: 38 + concertOffset },
            ];
        }
        return [
            { bar, beat: 1, duration: 1.9, midi: 36 + concertOffset },
            { bar, beat: 3, duration: 1.9, midi: 35 + concertOffset },
        ];
    }

    // Bajo exacto de Do I Wanna Know? (F1=29, G1=31, Bb1=34, C2=36, D2=38)
    if (bassStyle === 'riff_diwk' && density === 'riff_diwk') {
        if (bar % 2 === 1) {
            return [
                { bar, beat: 1, duration: 0.5, midi: 29 + concertOffset },
                { bar, beat: 1.5, duration: 0.5, midi: 31 + concertOffset },
                { bar, beat: 2, duration: 1.0, midi: 34 + concertOffset },
                { bar, beat: 3, duration: 2.0, midi: 31 + concertOffset },
            ];
        }
        return [
            { bar, beat: 1, duration: 0.5, midi: 29 + concertOffset },
            { bar, beat: 1.5, duration: 0.5, midi: 31 + concertOffset },
            { bar, beat: 2, duration: 0.5, midi: 34 + concertOffset },
            { bar, beat: 2.5, duration: 0.5, midi: 36 + concertOffset },
            { bar, beat: 3, duration: 2.0, midi: 38 + concertOffset },
        ];
    }

    const root = (CHORD_ROOT_MIDI[chordName] || 40) + concertOffset;
    const events = [];

    if (bassStyle === 'minimal_stomp' && energy < 0.8) {
        return [{ bar, beat: 1, duration: 1, midi: root }];
    }

    if (bassStyle === 'disco_octave') {
        for (let step = 0; step < beatsPerBar * 2; step++) {
            events.push({ bar, beat: 1 + step * 0.5, duration: 0.45, midi: step % 2 === 0 ? root : root + 12 });
        }
        return events;
    }

    if (bassStyle === 'driving_8th' || energy >= 0.85) {
        for (let step = 0; step < beatsPerBar * 2; step++) {
            const isTurnaround = step === beatsPerBar * 2 - 1 && bar % 4 === 0;
            events.push({ bar, beat: 1 + step * 0.5, duration: 0.48, midi: isTurnaround ? root + 7 : root });
        }
        return events;
    }

    events.push({ bar, beat: 1, duration: 1.5, midi: root });
    events.push({ bar, beat: 2.5, duration: 1.0, midi: root });
    events.push({ bar, beat: 3.5, duration: 0.5, midi: root + 7 });
    if (beatsPerBar >= 4) {
        events.push({ bar, beat: 4, duration: 1.0, midi: root });
    }
    return events;
}

/**
 * Construye un arreglo completo (96–108 compases, ~3 min) para cualquier canción del catálogo.
 *
 * @param {object} song Registro de canción.
 * @returns {object} Objeto sync_notes_json v2 completo.
 */
export function buildFullSongChart(song) {
    const title = song.title || '';
    const level = song.difficulty_level ?? 0;
    const genre = song.genre || 'rock';

    let blueprint = SIGNATURE_BLUEPRINTS[title];
    if (!blueprint) {
        const timeSig = song.time_signature || (title === '2 + 2 = 5' ? '7/8' : (title === 'Nothing Else Matters' ? '6/8' : '4/4'));
        const progByStyle = {
            0: { rock: ['E5', 'G5', 'A5', 'E5'], indie_uk: ['E5', 'A5', 'D5', 'A5'], indie_es: ['Em', 'C', 'G', 'D'] },
            1: { rock: ['G', 'D', 'Em', 'C'], indie_uk: ['Em', 'G', 'D', 'A'], indie_es: ['C', 'G', 'Am', 'F'] },
            2: { rock: ['E5', 'C5', 'G5', 'D5'], indie_uk: ['Bm', 'G', 'D', 'A'], indie_es: ['Am', 'F', 'C', 'G'] },
            3: { rock: ['Am', 'F', 'C', 'G'], indie_uk: ['Cadd9', 'Em', 'Dsus2', 'A'], indie_es: ['F#m', 'D', 'A', 'E'] },
            4: { rock: ['Em', 'C', 'Am', 'B5'], indie_uk: ['Bm', 'F#m', 'G', 'D'], indie_es: ['Am', 'Dm', 'G', 'C'] },
        };
        const verseChords = (progByStyle[level] && progByStyle[level][genre]) || ['Em', 'C', 'G', 'D'];
        const chorusChords = [...verseChords.slice(2), ...verseChords.slice(0, 2)];

        blueprint = {
            timeSignature: timeSig,
            drumStyle: genre === 'rock' ? 'rock_straight' : (genre === 'indie_uk' ? 'indie_disco_4x4' : 'indie_driving_8th'),
            bassStyle: genre === 'indie_uk' ? 'disco_octave' : 'driving_8th',
            hasKeys: genre !== 'rock',
            sections: [
                { id: 'intro', label: 'Intro', bars: 8, chords: verseChords, density: level <= 1 ? 'strum_indie' : 'arpeggio', energy: 0.5 },
                { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: verseChords, density: level === 0 ? 'drive8' : 'strum_indie', energy: 0.68 },
                { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: chorusChords, density: 'power_chorus', energy: 1.0 },
                { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: verseChords, density: 'strum_indie', energy: 0.75 },
                { id: 'chorus2', label: 'Estribillo 2', bars: 12, chords: chorusChords, density: 'power_chorus', energy: 1.0 },
                { id: 'bridge', label: 'Puente / Solo', bars: 16, chords: chorusChords, density: 'drive8', energy: 0.88 },
                { id: 'outro', label: 'Estribillo Final', bars: 16, chords: chorusChords, density: 'power_chorus', energy: 1.0 },
            ],
        };
    }

    const tuningName = song.tuning || 'Standard E';
    const capoFret = Number(song.capo_fret) || 0;
    const tuningOffset = (tuningName === 'Open D' || tuningName === 'Open G') ? 0 : getTuningBaseOffset(tuningName);
    const concertOffset = tuningOffset + capoFret;

    const timeSig = blueprint.timeSignature || song.time_signature || '4/4';
    const beatsPerBar = Number(timeSig.split('/')[0]) || 4;
    const sections = [];
    const barMeta = [];
    const bassEvents = [];
    const keysEvents = [];
    const basic = [];
    const standard = [];
    const full = [];

    let cursorBar = 1;
    blueprint.sections.forEach((sec) => {
        const startBar = cursorBar;
        const endBar = cursorBar + sec.bars - 1;
        sections.push({ id: sec.id, label: sec.label, start_bar: startBar, end_bar: endBar, energy: sec.energy });

        for (let i = 0; i < sec.bars; i++) {
            const barNum = cursorBar + i;
            const chordName = sec.chords[i % sec.chords.length];
            barMeta.push({ bar: barNum, chord: chordName, energy: sec.energy, crash: i === 0, fill: i === sec.bars - 1 });

            bassEvents.push(...buildBarBassEvents(barNum, chordName, blueprint.bassStyle, beatsPerBar, sec.energy, sec.density, concertOffset));

            if (blueprint.hasKeys && sec.energy >= 0.45 && CHORD_KEYS_VOICING[chordName]) {
                keysEvents.push({
                    bar: barNum, beat: 1, duration: beatsPerBar,
                    midis: CHORD_KEYS_VOICING[chordName].map((m) => m + concertOffset),
                    gain: sec.energy >= 0.9 ? 0.18 : 0.11,
                });
            }

            basic.push(...buildBarGuitarEvents(barNum, chordName, sec.density, beatsPerBar, 'basic', i === 0, tuningName));
            standard.push(...buildBarGuitarEvents(barNum, chordName, sec.density, beatsPerBar, 'standard', i === 0, tuningName));
            full.push(...buildBarGuitarEvents(barNum, chordName, sec.density, beatsPerBar, 'full', i === 0, tuningName));
        }
        cursorBar = endBar + 1;
    });

    const totalBars = cursorBar - 1;
    return {
        version: 2,
        time_signature: timeSig,
        count_in_beats: beatsPerBar,
        total_bars: totalBars,
        sections,
        backing: {
            drum_style: blueprint.drumStyle,
            bar_meta: barMeta,
            bass_events: bassEvents,
            keys_events: keysEvents,
        },
        layers: { basic, standard, full },
    };
}

```

### `public_html/js/config/tone_defaults.js`

```javascript
/**
 * Perfiles predeterminados de amplificador y pedales para el Asistente de Tono
 * y el motor de síntesis Web Audio.
 */

export const AMP_PROFILES = {
    clean: {
        label: 'Clean (Limpio Cristalino)',
        gain: 18,
        bass: 55,
        mid: 52,
        treble: 68,
        driveAmount: 0.04,
        cabCutoffHz: 4200,
        defaultDelayMs: 220,
        defaultDelayMix: 15,
        tipsEs: 'Usa pastilla de mástil o intermedia para arpegios cálidos con buena definición.',
    },
    crunch: {
        label: 'Crunch (Saturación Británica)',
        gain: 45,
        bass: 58,
        mid: 65,
        treble: 64,
        driveAmount: 0.25,
        cabCutoffHz: 3600,
        defaultDelayMs: 110,
        defaultDelayMix: 10,
        tipsEs: 'Saturación dinámica ideal para indie y rock clásico: limpia al tocar suave con la púa.',
    },
    overdrive: {
        label: 'Overdrive (Rock con Pegada)',
        gain: 68,
        bass: 60,
        mid: 62,
        treble: 66,
        driveAmount: 0.48,
        cabCutoffHz: 3300,
        defaultDelayMs: 90,
        defaultDelayMix: 8,
        tipsEs: 'Pastilla de puente recomendada; recorta ligeramente medios si tocas power chords rápidos.',
    },
    fuzz: {
        label: 'Fuzz (Garage / Stoner / Indie)',
        gain: 84,
        bass: 68,
        mid: 48,
        treble: 60,
        driveAmount: 0.78,
        cabCutoffHz: 2700,
        defaultDelayMs: 75,
        defaultDelayMix: 6,
        tipsEs: 'Sube el volumen de la guitarra al 10 para riffs gruesos y usa notas sueltas o quintas.',
    },
    high_gain: {
        label: 'High Gain (Metal / Modern Rock)',
        gain: 92,
        bass: 66,
        mid: 42,
        treble: 72,
        driveAmount: 0.90,
        cabCutoffHz: 3100,
        defaultDelayMs: 60,
        defaultDelayMix: 5,
        tipsEs: 'Pastilla humbucker de puente y palm muting firme cerca de las selletas para controlar graves.',
    },
};

export const PICKUP_LABELS = {
    neck: 'Mástil (Cálida / Redonda)',
    middle: 'Centro (Equilibrada)',
    bridge: 'Puente (Brillante / Con ataque)',
    neck_middle: 'Mástil + Centro (Campana Indie)',
    bridge_middle: 'Puente + Centro (Funk / Brillante)',
};

/**
 * Normaliza un objeto tone_preset_json (como los de seed_songs.sql) rellenando
 * valores por defecto seguros para el Asistente de Tono y el sintetizador.
 *
 * @param {object | null | undefined} rawPreset Ficha parcial almacenada en base de datos.
 * @returns {object} Ficha completa con EQ, ganancia, delay, reverb y consejo.
 */
export function resolveTonePreset(rawPreset) {
    const preset = rawPreset || {};
    const ampKey = AMP_PROFILES[preset.amp] ? preset.amp : 'crunch';
    const base = AMP_PROFILES[ampKey];

    return {
        amp: ampKey,
        ampLabel: base.label,
        pickup: preset.pickup || 'bridge',
        pickupLabel: PICKUP_LABELS[preset.pickup] || PICKUP_LABELS.bridge,
        gain: preset.gain ?? base.gain,
        bass: preset.bass ?? base.bass,
        mid: preset.mid ?? base.mid,
        treble: preset.treble ?? base.treble,
        reverb: preset.reverb ?? 25,
        delay_ms: preset.delay_ms ?? base.defaultDelayMs,
        delay_mix: preset.delay_mix ?? base.defaultDelayMix,
        driveAmount: base.driveAmount,
        cabCutoffHz: base.cabCutoffHz,
        tips_es: preset.tips_es || base.tipsEs,
    };
}

```

### `public_html/js/config/tunings.js`

```javascript
/**
 * Configuración musical de afinaciones, escalas, frecuencias y cálculo de trastes.
 */

export const NOTE_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

/**
 * Definición de las 8 afinaciones soportadas por el catálogo maestro y afinador.
 * El orden de cada array corresponde a las cuerdas [1 (e aguda), 2, 3, 4, 5, 6 (E grave)].
 */
export const TUNINGS = {
    'Standard E': {
        label: 'Standard E (E A D G B e)',
        stringsMidi: [64, 59, 55, 50, 45, 40],
        names: ['e4', 'B3', 'G3', 'D3', 'A2', 'E2'],
    },
    'Eb Standard': {
        label: 'Eb Standard (Eb Ab Db Gb Bb eb)',
        stringsMidi: [63, 58, 54, 49, 44, 39],
        names: ['eb4', 'Bb3', 'Gb3', 'Db3', 'Ab2', 'Eb2'],
    },
    'D Standard': {
        label: 'D Standard (D G C F A d)',
        stringsMidi: [62, 57, 53, 48, 43, 38],
        names: ['d4', 'A3', 'F3', 'C3', 'G2', 'D2'],
    },
    'C Standard': {
        label: 'C Standard (C F Bb Eb G c)',
        stringsMidi: [60, 55, 51, 46, 41, 36],
        names: ['c4', 'G3', 'Eb3', 'Bb2', 'F2', 'C2'],
    },
    'Drop D': {
        label: 'Drop D (D A D G B e)',
        stringsMidi: [64, 59, 55, 50, 45, 38],
        names: ['e4', 'B3', 'G3', 'D3', 'A2', 'D2'],
    },
    'Drop C': {
        label: 'Drop C (C G C F A d)',
        stringsMidi: [62, 57, 53, 48, 43, 36],
        names: ['d4', 'A3', 'F3', 'C3', 'G2', 'C2'],
    },
    'Open D': {
        label: 'Open D (D A D F# A d)',
        stringsMidi: [62, 57, 54, 50, 45, 38],
        names: ['d4', 'A3', 'F#3', 'D3', 'A2', 'D2'],
    },
    'Open G': {
        label: 'Open G (D G D G B d)',
        stringsMidi: [62, 59, 55, 50, 43, 38],
        names: ['d4', 'B3', 'G3', 'D3', 'G2', 'D2'],
    },
};

export const SCALES = {
    minor_pentatonic: { label: 'Pentatónica Menor', intervals: [0, 3, 5, 7, 10] },
    blues: { label: 'Escala de Blues', intervals: [0, 3, 5, 6, 7, 10] },
    major: { label: 'Escala Mayor', intervals: [0, 2, 4, 5, 7, 9, 11] },
    natural_minor: { label: 'Menor Natural', intervals: [0, 2, 3, 5, 7, 8, 10] },
    dorian: { label: 'Modo Dórico', intervals: [0, 2, 3, 5, 7, 9, 10] },
    mixolydian: { label: 'Modo Mixolidio', intervals: [0, 2, 4, 5, 7, 9, 10] },
};

/**
 * Convierte un número MIDI en frecuencia en Hz usando la referencia A4 indicada.
 *
 * @param {number} midi Nota MIDI (ej. 69 = A4).
 * @param {number} a4Hz Frecuencia de calibración para A4 (por defecto 440).
 * @returns {number} Frecuencia en Hercios.
 */
export function midiToFreq(midi, a4Hz = 440) {
    return a4Hz * Math.pow(2, (midi - 69) / 12);
}

/**
 * Calcula la nota MIDI exacta correspondiente a una cuerda, traste, afinación, cejilla y transposición.
 *
 * @param {number} stringNum Número de cuerda (1 = e aguda ... 6 = E grave).
 * @param {number} fret Traste relativo (0 al aire o sobre la cejilla).
 * @param {string} tuningName Nombre de afinación registrada.
 * @param {number} capoFret Traste donde está colocada la cejilla (0 = sin cejilla).
 * @param {number} transposeSemitones Desplazamiento en semitonos (-6..+6).
 * @returns {number} Número MIDI resultante.
 */
export function getStringFretMidi(
    stringNum,
    fret,
    tuningName = 'Standard E',
    capoFret = 0,
    transposeSemitones = 0
) {
    const tuning = TUNINGS[tuningName] || TUNINGS['Standard E'];
    const stringIndex = Math.max(0, Math.min(5, stringNum - 1));
    const openMidi = tuning.stringsMidi[stringIndex];
    const effectiveFret = fret + capoFret;
    return openMidi + effectiveFret + transposeSemitones;
}

/**
 * Convierte una frecuencia detectada en nombre de nota, octava, MIDI más cercano y desviación en cents.
 *
 * @param {number} freq Frecuencia detectada en Hz.
 * @param {number} a4Hz Calibración A4 en Hz.
 * @returns {{note: string, octave: number, label: string, midi: number, cents: number, freq: number} | null}
 */
export function freqToNoteInfo(freq, a4Hz = 440) {
    if (!Number.isFinite(freq) || freq <= 20 || freq > 2500) {
        return null;
    }
    const midiFloat = 69 + 12 * Math.log2(freq / a4Hz);
    const midi = Math.round(midiFloat);
    const cents = Math.round((midiFloat - midi) * 100);
    const noteIndex = ((midi % 12) + 12) % 12;
    const octave = Math.floor(midi / 12) - 1;
    const note = NOTE_NAMES[noteIndex];

    return {
        note,
        octave,
        label: `${note}${octave}`,
        midi,
        cents,
        freq,
    };
}

/**
 * Comprueba si una nota MIDI pertenece a una escala dada y devuelve su nombre.
 *
 * @param {number} midi Nota MIDI a evaluar.
 * @param {string} rootName Tónica de la escala (ej. "A").
 * @param {string} scaleType Clave de escala dentro de SCALES.
 * @returns {{inScale: boolean, isRoot: boolean, noteName: string}}
 */
export function inspectScaleMembership(midi, rootName, scaleType) {
    const noteIdx = ((midi % 12) + 12) % 12;
    const rootIdx = NOTE_NAMES.indexOf(rootName);
    const scale = SCALES[scaleType] || SCALES.minor_pentatonic;
    const interval = ((noteIdx - (rootIdx >= 0 ? rootIdx : 0)) + 12) % 12;

    return {
        inScale: scale.intervals.includes(interval),
        isRoot: interval === 0,
        noteName: NOTE_NAMES[noteIdx],
    };
}

/**
 * Devuelve el desplazamiento tonal en semitonos de las cuerdas 1-5 de una afinación
 * respecto a Standard E, para alinear bajo y teclado con guitarra/cejilla.
 *
 * @param {string} tuningName Nombre de afinación.
 * @returns {number} Semitonos respecto a Standard E (ej. Eb Standard = -1, D Standard = -2, Drop C = -2).
 */
export function getTuningBaseOffset(tuningName = 'Standard E') {
    const tuning = TUNINGS[tuningName] || TUNINGS['Standard E'];
    // Cuerda 5 (índice 4) respecto a A2 (MIDI 45) refleja el transporte real de cuerdas agudas/medias
    return tuning.stringsMidi[4] - 45;
}

```

### `public_html/js/dsp/chord_hpcp.js`

```javascript
/**
 * Detector polifónico de acordes basado en Chromagrama (HPCP - Harmonic Pitch Class Profile)
 * y similitud coseno contra el diccionario de acordes. Resuelve la limitación monofónica de YIN.
 */

import { getChordChromaTemplate, CHORD_LIBRARY } from '../config/chords.js';
import { NOTE_NAMES } from '../config/tunings.js';

/**
 * Calcula un vector de 12 clases de altura (C=0 .. B=11) a partir de magnitudes FFT en dB o lineales.
 *
 * @param {Float32Array} freqDb Array devuelto por AnalyserNode.getFloatFrequencyData.
 * @param {number} sampleRate Frecuencia de muestreo en Hz.
 * @param {number} fftSize Tamaño FFT empleado en el AnalyserNode.
 * @param {number} a4Hz Calibración A4 en Hz.
 * @returns {number[]} Vector cromático normalizado de 12 componentes [0..1].
 */
export function computeChromagramFromFft(freqDb, sampleRate, fftSize, a4Hz = 440) {
    const chroma = new Array(12).fill(0);
    const binHz = sampleRate / fftSize;
    const minBin = Math.max(1, Math.floor(65 / binHz));
    const maxBin = Math.min(freqDb.length - 1, Math.ceil(1200 / binHz));

    for (let bin = minBin; bin <= maxBin; bin++) {
        const db = freqDb[bin];
        if (db < -85) continue;
        // Convertir dB a amplitud energética lineal suavizada
        const energy = Math.pow(10, db / 20);
        const freq = bin * binHz;
        const midi = 69 + 12 * Math.log2(freq / a4Hz);
        const roundedMidi = Math.round(midi);
        const distSemitones = Math.abs(midi - roundedMidi);

        // Ponderación tipo ventana coseno centrada en el semitono exacto
        if (distSemitones <= 0.45) {
            const weight = Math.cos((distSemitones / 0.45) * (Math.PI / 2));
            const pc = ((roundedMidi % 12) + 12) % 12;
            chroma[pc] += energy * weight;
        }
    }

    const norm = Math.sqrt(chroma.reduce((acc, v) => acc + v * v, 0));
    if (norm <= 1e-9) {
        return chroma;
    }
    return chroma.map((v) => v / norm);
}

/**
 * Calcula la similitud coseno entre dos vectores de 12 elementos.
 *
 * @param {number[]} vecA Primer vector cromático.
 * @param {number[]} vecB Segundo vector cromático.
 * @returns {number} Similitud en [0, 1].
 */
export function cosineSimilarity(vecA, vecB) {
    let dot = 0;
    let magA = 0;
    let magB = 0;
    for (let i = 0; i < 12; i++) {
        dot += vecA[i] * vecB[i];
        magA += vecA[i] * vecA[i];
        magB += vecB[i] * vecB[i];
    }
    const denom = Math.sqrt(magA) * Math.sqrt(magB);
    return denom > 1e-9 ? dot / denom : 0;
}

/**
 * Evalúa si el espectro captado coincide con un acorde objetivo dado o con un conjunto de notas MIDI.
 *
 * @param {number[]} chroma Vector cromático actual (12 bins).
 * @param {string | null} chordName Nombre del acorde esperado (si existe en CHORD_LIBRARY).
 * @param {number[]} expectedMidis Lista de notas MIDI esperadas como respaldo.
 * @returns {{matched: boolean, score: number, bestGuess: string}}
 */
export function matchChordSpectrum(chroma, chordName, expectedMidis = []) {
    let template = null;
    if (chordName && CHORD_LIBRARY[chordName]) {
        template = getChordChromaTemplate(chordName);
    } else if (expectedMidis.length > 0) {
        template = new Array(12).fill(0);
        expectedMidis.forEach((m) => {
            template[((m % 12) + 12) % 12] = 1;
        });
    }

    let bestGuess = '—';
    let bestScore = 0;
    for (const key of Object.keys(CHORD_LIBRARY)) {
        const sim = cosineSimilarity(chroma, getChordChromaTemplate(key));
        if (sim > bestScore) {
            bestScore = sim;
            bestGuess = key;
        }
    }

    if (!template) {
        return { matched: false, score: bestScore, bestGuess };
    }

    const targetScore = cosineSimilarity(chroma, template);
    // Umbral balanceado para guitarra eléctrica (incluye armónicos naturales)
    const matched = targetScore >= 0.72 || (bestGuess === chordName && targetScore >= 0.65);

    return { matched, score: targetScore, bestGuess };
}

/**
 * Construye una plantilla cromática directamente desde nombres de notas (ej. ['E','G','B']).
 *
 * @param {string[]} noteNames Nombres de notas.
 * @returns {number[]}
 */
export function buildChromaFromNotes(noteNames) {
    const vec = new Array(12).fill(0);
    noteNames.forEach((n) => {
        const idx = NOTE_NAMES.indexOf(n);
        if (idx >= 0) vec[idx] = 1;
    });
    return vec;
}

```

### `public_html/js/dsp/mic_input.js`

```javascript
/**
 * Gestor de entrada de audio por micrófono o interfaz USB sin procesamiento de voz
 * (desactiva cancelación de eco y AGC para mantener intactos los armónicos de la guitarra).
 */

import { detectPitchYin, computeRms } from './pitch_yin.js';
import { computeChromagramFromFft } from './chord_hpcp.js';
import { freqToNoteInfo } from '../config/tunings.js';

export class MicInputManager {
    constructor() {
        this.ctx = null;
        this.stream = null;
        this.source = null;
        this.analyser = null;
        this.timeBuffer = null;
        this.freqBuffer = null;
        this.isRunning = false;
        this.rafId = null;

        this.a4Hz = 440;
        this.noiseFloor = 0.012;
        this.prevRms = 0;
        this.listeners = new Set();
    }

    /**
     * Lista los dispositivos de entrada de audio disponibles tras conceder permiso.
     *
     * @returns {Promise<MediaDeviceInfo[]>}
     */
    async listInputDevices() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
            return [];
        }
        const all = await navigator.mediaDevices.enumerateDevices();
        return all.filter((d) => d.kind === 'audioinput');
    }

    /**
     * Inicia la captura de micrófono o interfaz USB con baja latencia y sin filtros de voz.
     *
     * @param {string | null} deviceId ID opcional del dispositivo de entrada.
     * @returns {Promise<void>}
     */
    async start(deviceId = null) {
        if (this.isRunning) return;
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error('Tu navegador no soporta captura de audio (getUserMedia).');
        }

        const audioConstraints = {
            echoCancellation: false,
            autoGainControl: false,
            noiseSuppression: false,
        };
        if (deviceId) {
            audioConstraints.deviceId = { exact: deviceId };
        }

        this.stream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints, video: false });
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!this.ctx) {
            this.ctx = new Ctx({ latencyHint: 'interactive' });
        }
        if (this.ctx.state === 'suspended') {
            await this.ctx.resume();
        }

        this.source = this.ctx.createMediaStreamSource(this.stream);
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 4096;
        this.analyser.smoothingTimeConstant = 0.25;
        this.source.connect(this.analyser);

        this.timeBuffer = new Float32Array(this.analyser.fftSize);
        this.freqBuffer = new Float32Array(this.analyser.frequencyBinCount);
        this.isRunning = true;
        this.loop();
    }

    /**
     * Detiene la captura del micrófono y libera las pistas del sistema.
     */
    stop() {
        this.isRunning = false;
        cancelAnimationFrame(this.rafId);
        if (this.source) {
            this.source.disconnect();
            this.source = null;
        }
        if (this.stream) {
            this.stream.getTracks().forEach((t) => t.stop());
            this.stream = null;
        }
    }

    /**
     * Suscribe un callback que recibirá {rms, isOnset, pitchInfo, chroma} en cada frame.
     *
     * @param {Function} fn Función receptora de datos DSP.
     * @returns {Function} Función para desuscribirse (detiene micrófono si no quedan oyentes).
     */
    subscribe(fn) {
        this.listeners.add(fn);
        return () => {
            this.listeners.delete(fn);
            if (this.listeners.size === 0) {
                this.stop();
            }
        };
    }

    /**
     * Bucle continuo rAF que ejecuta YIN, Chromagrama y detector de ataque (onset).
     */
    loop() {
        if (!this.isRunning) return;

        this.analyser.getFloatTimeDomainData(this.timeBuffer);
        this.analyser.getFloatFrequencyData(this.freqBuffer);

        const rms = computeRms(this.timeBuffer);
        const isOnset = rms > this.noiseFloor * 1.6 && rms > this.prevRms * 1.35;
        this.prevRms = rms * 0.7 + this.prevRms * 0.3;

        const pitch = detectPitchYin(this.timeBuffer, this.ctx.sampleRate, { rmsMin: this.noiseFloor });
        const pitchInfo = pitch ? { ...freqToNoteInfo(pitch.frequency, this.a4Hz), confidence: pitch.confidence } : null;
        const chroma = rms >= this.noiseFloor
            ? computeChromagramFromFft(this.freqBuffer, this.ctx.sampleRate, this.analyser.fftSize, this.a4Hz)
            : new Array(12).fill(0);

        const payload = { rms, isOnset, pitchInfo, chroma };
        this.listeners.forEach((fn) => fn(payload));

        this.rafId = requestAnimationFrame(() => this.loop());
    }
}

export const micInput = new MicInputManager();

```

### `public_html/js/dsp/mp3_local_analyzer.js`

```javascript
/**
 * Analizador DSP local en navegador para archivos MP3/WAV importados.
 * Estima BPM mediante envolvente de energía/autocorrelación y detecta una progresión
 * aproximada de acordes sin necesidad de clave API externa.
 */

import { CHORD_LIBRARY, chordToFretNotes, getChordChromaTemplate } from '../config/chords.js';
import { cosineSimilarity } from './chord_hpcp.js';

/**
 * Estima el tempo (BPM) de una pista de audio analizando picos de energía por ventana.
 *
 * @param {Float32Array} monoSamples Canal mono decodificado.
 * @param {number} sampleRate Frecuencia de muestreo.
 * @returns {number} BPM estimado en rango [65..180].
 */
export function estimateBpmFromBuffer(monoSamples, sampleRate) {
    const hop = Math.floor(sampleRate * 0.02); // 20ms por paso (~50 Hz de envolvente)
    const maxSamples = Math.min(monoSamples.length, sampleRate * 45); // Analizar primeros 45s
    const env = [];

    for (let i = 0; i + hop < maxSamples; i += hop) {
        let energy = 0;
        for (let j = 0; j < hop; j++) {
            const s = monoSamples[i + j];
            energy += s * s;
        }
        env.push(Math.sqrt(energy / hop));
    }

    // Diferencial positivo (flujo de ataque)
    const onset = env.map((v, idx) => (idx === 0 ? 0 : Math.max(0, v - env[idx - 1])));
    const envRate = sampleRate / hop;

    let bestBpm = 120;
    let bestCorr = -1;
    for (let bpm = 65; bpm <= 175; bpm++) {
        const lag = Math.round((60 / bpm) * envRate);
        if (lag <= 0 || lag >= onset.length) continue;
        let corr = 0;
        for (let i = 0; i + lag < onset.length; i++) {
            corr += onset[i] * onset[i + lag];
        }
        if (corr > bestCorr) {
            bestCorr = corr;
            bestBpm = bpm;
        }
    }

    return bestBpm;
}

/**
 * Estima el acorde dominante dentro de un segmento temporal usando filtros Goertzel cromáticos.
 *
 * @param {Float32Array} samples Muestras de un compás o fragmento.
 * @param {number} sampleRate Frecuencia de muestreo.
 * @returns {string} Nombre del acorde más cercano en CHORD_LIBRARY.
 */
function detectSegmentChord(samples, sampleRate) {
    const chroma = new Array(12).fill(0);
    const len = Math.min(samples.length, 4096);
    if (len < 512) return 'Em';

    // Evaluar energía en octavas 3 y 4 para cada semitono mediante producto escalar DFT puntual
    for (let pc = 0; pc < 12; pc++) {
        let pcEnergy = 0;
        for (const oct of [3, 4]) {
            const midi = 12 * (oct + 1) + pc;
            const freq = 440 * Math.pow(2, (midi - 69) / 12);
            const omega = (2 * Math.PI * freq) / sampleRate;
            let re = 0;
            let im = 0;
            for (let n = 0; n < len; n++) {
                const win = 0.5 - 0.5 * Math.cos((2 * Math.PI * n) / len);
                const s = samples[n] * win;
                re += s * Math.cos(omega * n);
                im -= s * Math.sin(omega * n);
            }
            pcEnergy += Math.sqrt(re * re + im * im);
        }
        chroma[pc] = pcEnergy;
    }

    let bestChord = 'Em';
    let bestSim = -1;
    const candidates = ['Em', 'Am', 'E', 'A', 'D', 'C', 'G', 'Dm', 'F', 'Bm'];
    for (const c of candidates) {
        const sim = cosineSimilarity(chroma, getChordChromaTemplate(c));
        if (sim > bestSim) {
            bestSim = sim;
            bestChord = c;
        }
    }
    return bestChord;
}

/**
 * Analiza un archivo de audio local completo y produce BPM + chart sync_notes_json reproducible.
 *
 * @param {File} file Archivo MP3/WAV/OGG seleccionado por el usuario.
 * @returns {Promise<{bpm: number, durationSec: number, arrayBuffer: ArrayBuffer, syncNotesJson: object}>}
 */
export async function analyzeAudioFileLocally(file) {
    const arrayBuffer = await file.arrayBuffer();
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const tmpCtx = new Ctx();
    const audioBuffer = await tmpCtx.decodeAudioData(arrayBuffer.slice(0));
    await tmpCtx.close();

    const mono = audioBuffer.getChannelData(0);
    const bpm = estimateBpmFromBuffer(mono, audioBuffer.sampleRate);
    const barDurationSec = (4 * 60) / bpm;
    // Sin límite artificial de 32 compases: mapear toda la duración real del MP3
    const totalBars = Math.max(4, Math.ceil(audioBuffer.duration / barDurationSec));

    const events = [];
    const bassEvents = [];
    for (let bar = 1; bar <= totalBars; bar++) {
        const startSample = Math.floor((bar - 1) * barDurationSec * audioBuffer.sampleRate);
        const slice = mono.subarray(startSample, Math.min(mono.length, startSample + 8192));
        const chord = slice.length >= 512 ? detectSegmentChord(slice, audioBuffer.sampleRate) : 'Em';
        const notes = chordToFretNotes(chord);

        events.push({ bar, beat: 1, duration: 2, chord, strum: 'D', notes });
        events.push({ bar, beat: 3, duration: 2, chord, strum: 'D', notes });
        bassEvents.push({ bar, beat: 1, duration: 4, midi: 40 });
    }

    return {
        bpm,
        durationSec: Math.round(audioBuffer.duration),
        arrayBuffer,
        syncNotesJson: {
            version: 2,
            time_signature: '4/4',
            count_in_beats: 4,
            total_bars: totalBars,
            sections: [{ id: 'imported', label: 'Pista Completa', start_bar: 1, end_bar: totalBars }],
            backing: { drum_style: 'rock_straight', bass_events: bassEvents, keys_events: [] },
            layers: { basic: events, standard: events, full: events },
        },
    };
}

```

### `public_html/js/dsp/pitch_yin.js`

```javascript
/**
 * Detector monofónico de frecuencia fundamental basado en el algoritmo YIN
 * (De Cheveigné & Kawahara, 2002) optimizado para el rango de guitarra eléctrica (55 Hz – 1400 Hz).
 */

/**
 * Calcula la raíz cuadrática media (RMS) de un bloque de audio para puerta de ruido.
 *
 * @param {Float32Array} buffer Muestras PCM en [-1, 1].
 * @returns {number} Nivel RMS.
 */
export function computeRms(buffer) {
    let sum = 0;
    for (let i = 0; i < buffer.length; i++) {
        sum += buffer[i] * buffer[i];
    }
    return Math.sqrt(sum / buffer.length);
}

/**
 * Estima la frecuencia fundamental en Hz de una nota pulsada en guitarra usando YIN.
 *
 * @param {Float32Array} buffer Ventana de muestras temporales (recomendado 2048 o 4096).
 * @param {number} sampleRate Frecuencia de muestreo del AudioContext (ej. 44100 o 48000).
 * @param {{threshold?: number, rmsMin?: number, minFreq?: number, maxFreq?: number}} options Parámetros opcionales.
 * @returns {{frequency: number, confidence: number, rms: number} | null}
 */
export function detectPitchYin(buffer, sampleRate, options = {}) {
    const threshold = options.threshold ?? 0.16;
    const rmsMin = options.rmsMin ?? 0.012;
    const minFreq = options.minFreq ?? 55;   // Cubre Drop C (~65.4 Hz) y margen
    const maxFreq = options.maxFreq ?? 1400; // Cubre traste 24 cuerda 1

    const rms = computeRms(buffer);
    if (rms < rmsMin) {
        return null;
    }

    const halfSize = Math.floor(buffer.length / 2);
    const tauMin = Math.max(2, Math.floor(sampleRate / maxFreq));
    const tauMax = Math.min(halfSize - 1, Math.ceil(sampleRate / minFreq));
    if (tauMax <= tauMin) {
        return null;
    }

    const diff = new Float32Array(tauMax + 1);
    const cmnd = new Float32Array(tauMax + 1);

    // 1. Función de diferencia d(tau)
    for (let tau = 1; tau <= tauMax; tau++) {
        let sum = 0;
        for (let i = 0; i < halfSize; i++) {
            const delta = buffer[i] - buffer[i + tau];
            sum += delta * delta;
        }
        diff[tau] = sum;
    }

    // 2. Diferencia normalizada acumulativa d'(tau)
    cmnd[0] = 1;
    let runningSum = 0;
    for (let tau = 1; tau <= tauMax; tau++) {
        runningSum += diff[tau];
        cmnd[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1;
    }

    // 3. Umbral absoluto: primer mínimo local bajo threshold
    let tauEstimate = -1;
    for (let tau = tauMin; tau < tauMax; tau++) {
        if (cmnd[tau] < threshold) {
            while (tau + 1 < tauMax && cmnd[tau + 1] < cmnd[tau]) {
                tau++;
            }
            tauEstimate = tau;
            break;
        }
    }

    // Respaldo: mínimo global en rango si no superó el umbral estricto
    if (tauEstimate === -1) {
        let bestVal = 1;
        for (let tau = tauMin; tau <= tauMax; tau++) {
            if (cmnd[tau] < bestVal) {
                bestVal = cmnd[tau];
                tauEstimate = tau;
            }
        }
        if (bestVal > 0.35 || tauEstimate === -1) {
            return null;
        }
    }

    // 4. Interpolación parabólica para precisión sub-muestra (< 1 cent)
    let betterTau = tauEstimate;
    if (tauEstimate > 1 && tauEstimate < tauMax) {
        const s0 = cmnd[tauEstimate - 1];
        const s1 = cmnd[tauEstimate];
        const s2 = cmnd[tauEstimate + 1];
        const denom = 2 * (2 * s1 - s2 - s0);
        if (Math.abs(denom) > 1e-9) {
            betterTau = tauEstimate + (s2 - s0) / denom;
        }
    }

    const frequency = sampleRate / betterTau;
    const confidence = Math.max(0, Math.min(1, 1 - cmnd[tauEstimate]));

    return { frequency, confidence, rms };
}

```

### `public_html/js/main.js`

```js
/**
 * Punto de entrada principal de la aplicación SPA en Vanilla JS (ES6 Modules).
 * Coordina navegación por rutas, barra superior persistente, afinador global y PWA.
 */

import { apiClient } from './store/api_client.js';
import { SEED_LESSONS } from './store/catalog_seed.js';
import { TunerModal } from './ui/tuner_modal.js';
import { DashboardView } from './ui/dashboard_view.js';
import { AcademyView } from './ui/academy_view.js';
import { SongsView } from './ui/songs_view.js';
import { PlayerView } from './ui/player_view.js';
import { ChangesView } from './ui/changes_view.js';
import { RoutineView } from './ui/routine_view.js';
import { Mp3ImportView } from './ui/mp3_import_view.js';

class AppController {
    constructor() {
        this.viewMount = document.getElementById('app-view-mount');
        this.tunerModal = new TunerModal(document.getElementById('tuner-modal-root'));
        this.currentView = null;

        const hooks = {
            onNavigate: (route, param) => this.navigate(route, param),
            onOpenSong: (songId) => this.navigate('player', songId),
            onOpenLesson: (lessonId) => this.navigate('academy', lessonId),
            onOpenTuner: (tuning) => this.tunerModal.open(tuning),
            onUserUpdated: () => this.refreshTopBar(),
        };

        this.views = {
            dashboard: new DashboardView(this.viewMount, hooks),
            academy: new AcademyView(this.viewMount, hooks),
            songs: new SongsView(this.viewMount, hooks),
            player: new PlayerView(this.viewMount, hooks),
            changes: new ChangesView(this.viewMount, hooks),
            routine: new RoutineView(this.viewMount, hooks),
            mp3: new Mp3ImportView(this.viewMount, hooks),
        };
    }

    /**
     * Arranca el cliente API/LocalStore, registra Service Worker y carga la ruta inicial.
     */
    async boot() {
        const acadNavBtn = document.getElementById('nav-btn-academy');
        if (acadNavBtn) {
            acadNavBtn.textContent = `Academia (${SEED_LESSONS.length})`;
        }
        await apiClient.init();
        this.refreshTopBar();
        this.bindTopBarEvents();
        this.registerServiceWorker();

        window.addEventListener('hashchange', () => this.handleHashRoute());
        this.handleHashRoute();
    }

    /**
     * Registra el Service Worker nativo si el navegador lo soporta.
     */
    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('./sw.js').catch(() => {});
        }
    }

    /**
     * Sincroniza la barra superior persistente con XP, racha y modo zurdos.
     */
    refreshTopBar() {
        const u = apiClient.currentUser || { xp: 0, level: 0, streak_days: 0, left_handed_mode: false };
        const xpEl = document.getElementById('topbar-xp');
        const streakEl = document.getElementById('topbar-streak');
        const lhBtn = document.getElementById('btn-toggle-lefthanded');

        if (xpEl) xpEl.textContent = `Niv. ${u.level} · ${u.xp} XP`;
        if (streakEl) streakEl.textContent = `🔥 ${u.streak_days}d`;
        if (lhBtn) {
            lhBtn.classList.toggle('active', Boolean(u.left_handed_mode));
            lhBtn.textContent = u.left_handed_mode ? 'Zurdo: ON' : 'Zurdo: OFF';
        }
    }

    /**
     * Conecta los botones globales de navegación, afinador y conmutador de zurdos.
     */
    bindTopBarEvents() {
        document.querySelectorAll('[data-route]').forEach((btn) => {
            btn.addEventListener('click', () => this.navigate(btn.dataset.route));
        });

        document.getElementById('btn-open-global-tuner').addEventListener('click', () => {
            this.tunerModal.open(apiClient.currentUser?.preferred_tuning || 'Standard E');
        });

        document.getElementById('btn-toggle-lefthanded').addEventListener('click', async () => {
            const next = !Boolean(apiClient.currentUser?.left_handed_mode);
            await apiClient.updateProfile({ left_handed_mode: next });
            this.refreshTopBar();
            if (this.currentView && this.currentView.fretboard) {
                this.currentView.fretboard.configure({ leftHanded: next });
                if (this.currentView.drawCurrentStaticFrame) this.currentView.drawCurrentStaticFrame();
            }
        });
    }

    /**
     * Navega hacia una ruta SPA actualizando el hash de navegador.
     *
     * @param {string} route Nombre de vista (dashboard, academy, songs, player, changes, routine, mp3).
     * @param {number | null} param Parámetro numérico opcional (ID canción o lección).
     */
    navigate(route, param = null) {
        const targetHash = param ? `#/${route}/${param}` : `#/${route}`;
        if (window.location.hash !== targetHash) {
            window.location.hash = targetHash;
        } else {
            this.handleHashRoute();
        }
    }

    /**
     * Resuelve el hash actual (#/ruta/id) y monta la vista correspondiente.
     */
    async handleHashRoute() {
        const clean = (window.location.hash || '#/dashboard').replace(/^#\/?/, '');
        const [routeRaw, paramRaw] = clean.split('/');
        const route = this.views[routeRaw] ? routeRaw : 'dashboard';
        const param = paramRaw ? Number(paramRaw) : null;

        if (this.currentView && this.currentView.unmount) {
            this.currentView.unmount();
        }

        document.querySelectorAll('[data-route]').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.route === route);
        });

        this.currentView = this.views[route];
        await this.currentView.mount(param);
        window.scrollTo({ top: 0, behavior: 'instant' });
    }
}

window.addEventListener('DOMContentLoaded', () => {
    const app = new AppController();
    app.boot();
});
```

### `public_html/js/store/api_client.js`

```js
/**
 * Cliente unificado de datos: conecta con la API PHP 8.2 cuando está disponible
 * y conmuta automáticamente a LocalStore cuando se ejecuta en modo estático u offline.
 */

import { LocalStore, saveLocalAudioBlob } from './local_store.js';
import { ensureSongChart } from './srs_engine.js';
import { SEED_MODULES, SEED_LESSONS, SEED_SONGS, SEED_UNLOCK_MAP } from './catalog_seed.js';
import { CURATED_CHANGE_PAIRS } from '../config/chords.js';

const TOKEN_STORAGE_KEY = 'guitarlab_auth_token';

/**
 * Sincroniza una canción devuelta por una BD MySQL previa con el catálogo curado v3
 * (asegurando los clásicos Indie & Rock ES/EN sin perder la maestría del alumno).
 *
 * @param {object} rawSong Canción procedente de API o LocalStore.
 * @returns {object} Canción actualizada con metadatos v3.
 */
export function ensureProSong(rawSong) {
    if (!rawSong || rawSong.is_custom) return rawSong;
    const seed = SEED_SONGS.find((s) => Number(s.id) === Number(rawSong.id));
    if (!seed) return rawSong;
    return {
        ...rawSong,
        title: seed.title,
        artist: seed.artist,
        genre: seed.genre,
        difficulty_level: seed.difficulty_level,
        bpm: seed.bpm,
        time_signature: seed.time_signature || rawSong.time_signature || '4/4',
        tuning: seed.tuning,
        capo_fret: seed.capo_fret,
        tone_preset_json: seed.tone_preset_json || rawSong.tone_preset_json,
    };
}

/**
 * Garantiza que cualquier lección devuelta por MySQL o LocalStore incorpore el esquema
 * enriquecido v3 completo (9 módulos / 72 clases: pro_trick, step_by_step_plan,
 * troubleshooting, pass_criteria, dedos pivote, mano péndulo y ejercicio v3).
 *
 * @param {object} rawLesson Lección procedente de API o LocalStore.
 * @returns {object} Lección enriquecida con esquema v3 completo.
 */
export function ensureProLesson(rawLesson) {
    if (!rawLesson) return rawLesson;
    const seed = SEED_LESSONS.find((l) => Number(l.id) === Number(rawLesson.id));
    if (!seed) return rawLesson;

    const unlockedIds = SEED_UNLOCK_MAP[String(seed.id)] || [];
    const unlockedSongs = SEED_SONGS.filter((s) => unlockedIds.includes(s.id));

    return {
        ...rawLesson,
        id: seed.id,
        module_id: seed.module_id,
        order_index: seed.order_index,
        slug: seed.slug,
        title: seed.title,
        duration_min: seed.duration_min || seed.estimated_minutes || 15,
        estimated_minutes: seed.duration_min || seed.estimated_minutes || 15,
        difficulty_tag: seed.difficulty_tag || 'Principiante',
        objective: seed.objective,
        pro_trick: seed.pro_trick,
        step_by_step_plan: seed.step_by_step_plan || [],
        troubleshooting: seed.troubleshooting || [],
        pass_criteria: seed.pass_criteria || '',
        pivot_fingers: seed.pivot_fingers || [],
        strum_pattern: seed.strum_pattern || [],
        bpm_default: seed.bpm_default,
        theory_md: seed.theory_md || rawLesson.theory_md,
        fretboard_json: seed.fretboard_json || rawLesson.fretboard_json,
        tone_preset_json: seed.tone_preset_json || rawLesson.tone_preset_json,
        unlocked_songs_count: unlockedIds.length,
        unlocked_songs: unlockedSongs,
    };
}

/**
 * Calcula la ruta base relativa de la aplicación para funcionar tanto en / como en /subcarpeta/.
 *
 * @returns {string} Prefijo de URL sin barra final.
 */
function detectBasePath() {
    const path = window.location.pathname;
    if (path.endsWith('/index.html')) {
        return path.slice(0, -'/index.html'.length);
    }
    return path.endsWith('/') ? path.slice(0, -1) : '';
}

class ApiClient {
    constructor() {
        this.basePath = detectBasePath();
        this.backendAvailable = false;
        this.token = localStorage.getItem(TOKEN_STORAGE_KEY) || null;
        this.currentUser = null;
    }

    /**
     * Comprueba conectividad con /api/health y restaura sesión si existe token.
     *
     * @returns {Promise<{backendAvailable: boolean, user: object}>}
     */
    async init() {
        try {
            const res = await fetch(`${this.basePath}/api/health`, { method: 'GET' });
            const data = await res.json();
            this.backendAvailable = Boolean(res.ok && data && data.ok);
        } catch {
            this.backendAvailable = false;
        }

        if (this.backendAvailable && this.token) {
            try {
                const me = await this.request('GET', 'auth/me');
                this.currentUser = me.user;
                return { backendAvailable: true, user: this.currentUser };
            } catch {
                this.setToken(null);
            }
        }

        const local = LocalStore.loadState();
        this.currentUser = local.user;
        return { backendAvailable: this.backendAvailable, user: this.currentUser };
    }

    /**
     * Almacena o limpia el token Bearer en localStorage.
     *
     * @param {string | null} token Token JWT/HMAC o null para cerrar sesión.
     */
    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem(TOKEN_STORAGE_KEY, token);
        } else {
            localStorage.removeItem(TOKEN_STORAGE_KEY);
        }
    }

    /**
     * Indica si el usuario tiene sesión autenticada en servidor PHP.
     *
     * @returns {boolean}
     */
    isServerAuthenticated() {
        return Boolean(this.backendAvailable && this.token && this.currentUser && this.currentUser.id > 0);
    }

    /**
     * Ejecuta una petición HTTP JSON contra la API PHP.
     *
     * @param {string} method Verbo HTTP.
     * @param {string} route Ruta relativa bajo /api/.
     * @param {object | FormData | null} body Carga útil opcional.
     * @returns {Promise<any>} Respuesta JSON decodificada.
     */
    async request(method, route, body = null) {
        const headers = {};
        if (this.token) {
            headers.Authorization = `Bearer ${this.token}`;
        }

        const options = { method, headers };
        if (body instanceof FormData) {
            options.body = body;
        } else if (body !== null) {
            headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(body);
        }

        const response = await fetch(`${this.basePath}/api/${route}`, options);
        const payload = await response.json();
        if (!response.ok) {
            throw new Error(payload.message || `Error HTTP ${response.status}`);
        }
        return payload;
    }

    /**
     * Inicia sesión en servidor PHP.
     *
     * @param {string} email Correo del alumno.
     * @param {string} password Contraseña.
     * @returns {Promise<object>} Usuario autenticado.
     */
    async login(email, password) {
        const res = await this.request('POST', 'auth/login', { email, password });
        this.setToken(res.token);
        this.currentUser = res.user;
        return res.user;
    }

    /**
     * Registra una nueva cuenta en servidor PHP.
     *
     * @param {string} email Correo del alumno.
     * @param {string} password Contraseña.
     * @param {string} displayName Nombre visible.
     * @returns {Promise<object>} Usuario creado.
     */
    async register(email, password, displayName) {
        const res = await this.request('POST', 'auth/register', {
            email,
            password,
            display_name: displayName,
        });
        this.setToken(res.token);
        this.currentUser = res.user;
        return res.user;
    }

    /**
     * Cierra la sesión remota y vuelve al perfil local.
     *
     * @returns {Promise<object>} Perfil local restaurado.
     */
    async logout() {
        if (this.backendAvailable && this.token) {
            try {
                await this.request('POST', 'auth/logout');
            } catch {
                // Ignorar error de red al cerrar sesión
            }
        }
        this.setToken(null);
        this.currentUser = LocalStore.loadState().user;
        return this.currentUser;
    }

    /**
     * Actualiza preferencias del perfil (ej. modo zurdos, meta diaria, calibración).
     *
     * @param {object} patch Campos a actualizar.
     * @returns {Promise<object>} Perfil actualizado.
     */
    async updateProfile(patch) {
        if (this.isServerAuthenticated()) {
            const res = await this.request('PATCH', 'auth/profile', patch);
            this.currentUser = res.user;
            return res.user;
        }
        const state = LocalStore.loadState();
        state.user = { ...state.user, ...patch };
        LocalStore.saveState(state);
        this.currentUser = state.user;
        return state.user;
    }

    /**
     * Obtiene los módulos y lecciones dinámicamente (SEED_MODULES / SEED_LESSONS)
     * fusionando el progreso de servidor o LocalStore para paridad 100%.
     *
     * @returns {Promise<{modules: Array}>}
     */
    async getCurriculum() {
        const localData = LocalStore.getCurriculum();
        if (!this.backendAvailable) {
            return {
                modules: localData.modules.map((mod) => ({
                    ...mod,
                    lessons: mod.lessons.map((l) => ensureProLesson(l)),
                })),
            };
        }

        const srvData = await this.request('GET', 'curriculum');
        const srvProgressByLesson = new Map();
        (srvData.modules || []).forEach((m) => {
            (m.lessons || []).forEach((l) => {
                if (l.progress) {
                    srvProgressByLesson.set(Number(l.id), l.progress);
                }
            });
        });

        const localState = LocalStore.loadState();
        const modules = SEED_MODULES.map((mod) => ({
            ...mod,
            lessons: SEED_LESSONS
                .filter((l) => l.module_id === mod.id)
                .map((seedLesson) => {
                    const progress = this.isServerAuthenticated()
                        ? (srvProgressByLesson.get(seedLesson.id) || localState.lessonProgress[seedLesson.id] || { status: 'available', best_accuracy: 0, attempts_count: 0 })
                        : (localState.lessonProgress[seedLesson.id] || srvProgressByLesson.get(seedLesson.id) || { status: 'available', best_accuracy: 0, attempts_count: 0 });
                    return ensureProLesson({ ...seedLesson, progress });
                }),
        }));

        return { modules };
    }

    /**
     * Obtiene detalle completo de una lección enriquecida al esquema v3.
     *
     * @param {number} lessonId ID de lección.
     * @returns {Promise<{lesson: object}>}
     */
    async getLesson(lessonId) {
        if (this.backendAvailable) {
            try {
                const data = await this.request('GET', `lessons/${lessonId}`);
                return { lesson: ensureProLesson(data.lesson) };
            } catch {
                const fallback = LocalStore.getLesson(lessonId);
                return { lesson: ensureProLesson(fallback.lesson) };
            }
        }
        const data = LocalStore.getLesson(lessonId);
        return { lesson: ensureProLesson(data.lesson) };
    }

    /**
     * Aplica diagnóstico inicial de nivel marcando como completados los módulos previos
     * para que el plan diario y la academia arranquen en el punto exacto del alumno.
     *
     * @param {number} startModuleLevel Nivel inicial deseado (0 .. SEED_MODULES.length - 1).
     * @returns {Promise<{nextLessonId: number}>}
     */
    async applyDiagnosticLevel(startModuleLevel) {
        const maxLevel = Math.max(0, SEED_MODULES.length - 1);
        const lvl = Math.max(0, Math.min(maxLevel, Number(startModuleLevel) || 0));
        const targetMod = SEED_MODULES.find((m) => m.level === lvl) || SEED_MODULES[0];
        const firstLesson = SEED_LESSONS.find((l) => l.module_id === targetMod.id) || SEED_LESSONS[0];
        const firstLessonId = firstLesson.id;

        if (this.isServerAuthenticated()) {
            for (let id = 1; id < firstLessonId; id++) {
                await this.saveLessonProgress(id, { accuracy: 90, duration_seconds: 120 });
            }
            return { nextLessonId: firstLessonId };
        }

        const state = LocalStore.loadState();
        state.lessonProgress = {};
        for (let id = 1; id < firstLessonId; id++) {
            state.lessonProgress[id] = {
                status: 'completed',
                best_accuracy: 90,
                attempts_count: 1,
                last_practiced_at: new Date().toISOString(),
            };
        }
        state.lessonProgress[firstLessonId] = {
            status: 'available',
            best_accuracy: 0,
            attempts_count: 0,
        };
        state.user.xp = Math.max(state.user.xp, lvl * 350);
        state.user.level = Math.max(state.user.level, lvl);
        LocalStore.saveState(state);
        this.currentUser = state.user;
        return { nextLessonId: firstLessonId };
    }

    /**
     * Guarda progreso de una lección completada o practicada.
     *
     * @param {number} lessonId ID de lección.
     * @param {{accuracy: number, duration_seconds: number}} payload Datos del intento.
     * @returns {Promise<object>}
     */
    async saveLessonProgress(lessonId, payload) {
        if (this.isServerAuthenticated()) {
            try {
                const res = await this.request('POST', `lessons/${lessonId}/progress`, payload);
                if (res.user_stats) {
                    Object.assign(this.currentUser, res.user_stats);
                }
                return res;
            } catch {
                // Si la BD remota aún no tiene la fila > 42, guardar en almacenamiento local
            }
        }
        const state = LocalStore.loadState();
        const prev = state.lessonProgress[lessonId] || { status: 'available', best_accuracy: 0, attempts_count: 0 };
        const acc = payload.accuracy || 0;
        const status = acc >= 95 ? 'mastered' : (acc >= 80 || prev.status === 'completed' || prev.status === 'mastered' ? 'completed' : 'in_progress');
        state.lessonProgress[lessonId] = {
            status,
            best_accuracy: Math.max(prev.best_accuracy, acc),
            attempts_count: prev.attempts_count + 1,
            last_practiced_at: new Date().toISOString(),
        };
        if (acc >= 80 && lessonId < SEED_LESSONS.length && !state.lessonProgress[lessonId + 1]) {
            state.lessonProgress[lessonId + 1] = { status: 'available', best_accuracy: 0, attempts_count: 0 };
        }
        if (acc < 85) {
            const lInfo = SEED_LESSONS.find((l) => l.id === Number(lessonId));
            LocalStore.upsertSrs(state, 'lesson', `lesson:${lessonId}`, `Lección: ${lInfo ? lInfo.title : lessonId}`, acc);
        }
        const xpGain = Math.max(10, Math.round((payload.duration_seconds || 60) / 60 * 10) + (acc >= 80 ? 50 : 0));
        const stats = LocalStore.awardXp(state, xpGain);
        LocalStore.saveState(state);
        this.currentUser = state.user;
        return { progress: state.lessonProgress[lessonId], xp_gained: xpGain, user_stats: stats };
    }

    /**
     * Lista canciones según filtros activos sincronizadas con el catálogo curado v3.
     *
     * @param {object} filters Filtros (level, genre, tuning, q).
     * @returns {Promise<{total: number, songs: Array}>}
     */
    async getSongs(filters = {}) {
        if (this.backendAvailable) {
            const qs = new URLSearchParams();
            Object.entries(filters).forEach(([k, v]) => {
                if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
            });
            const res = await this.request('GET', `songs?${qs.toString()}`);
            return { ...res, songs: (res.songs || []).map((s) => ensureProSong(s)) };
        }
        return LocalStore.getSongs(filters);
    }

    /**
     * Obtiene detalle completo y chart musical de una canción.
     *
     * @param {number} songId ID de canción.
     * @returns {Promise<{song: object}>}
     */
    async getSong(songId) {
        if (this.backendAvailable) {
            const res = await this.request('GET', `songs/${songId}`);
            res.song = ensureSongChart(ensureProSong(res.song));
            return res;
        }
        return LocalStore.getSong(songId);
    }

    /**
     * Guarda maestría, bucles A-B y compases débiles de una canción.
     *
     * @param {number} songId ID de canción.
     * @param {object} payload Métricas de práctica.
     * @returns {Promise<object>}
     */
    async saveSongMastery(songId, payload) {
        if (this.isServerAuthenticated()) {
            const res = await this.request('POST', `songs/${songId}/mastery`, payload);
            if (res.user_stats) Object.assign(this.currentUser, res.user_stats);
            return res;
        }
        const state = LocalStore.loadState();
        const prev = state.songMastery[songId] || { max_speed_pct: 0, best_accuracy_pct: 0, current_tier: 'standard', practice_seconds: 0, saved_loops_json: [], weak_bars_json: [], is_favorite: false };
        const updated = {
            max_speed_pct: Math.max(prev.max_speed_pct, payload.max_speed_pct || 0),
            best_accuracy_pct: Math.max(prev.best_accuracy_pct, payload.accuracy_pct || 0),
            current_tier: payload.tier || prev.current_tier,
            practice_seconds: prev.practice_seconds + (payload.practice_seconds || 0),
            saved_loops_json: payload.saved_loops_json ?? prev.saved_loops_json,
            weak_bars_json: payload.weak_bars ?? prev.weak_bars_json,
            is_favorite: payload.is_favorite ?? prev.is_favorite,
            last_played_at: new Date().toISOString(),
        };
        state.songMastery[songId] = updated;
        if (Array.isArray(payload.weak_bars)) {
            const sInfo = [...state.customSongs, ...SEED_SONGS].find((s) => s.id === Number(songId));
            payload.weak_bars.slice(0, 5).forEach((barNum) => {
                LocalStore.upsertSrs(state, 'song_bar', `song:${songId}:bar:${barNum}`, `${sInfo ? sInfo.title : 'Canción'} (Compás ${barNum})`, 65);
            });
        }
        const xpGain = Math.max(5, Math.round((payload.practice_seconds || 0) / 60 * 10));
        const stats = LocalStore.awardXp(state, xpGain);
        LocalStore.saveState(state);
        this.currentUser = state.user;
        return { mastery: updated, xp_gained: xpGain, user_stats: stats };
    }

    /**
     * Obtiene historial de cambios en 1 minuto.
     *
     * @param {string} chordA Primer acorde opcional.
     * @param {string} chordB Segundo acorde opcional.
     * @returns {Promise<{records: Array, personal_bests: Array}>}
     */
    async getChordChanges(chordA = '', chordB = '') {
        if (this.isServerAuthenticated()) {
            const qs = new URLSearchParams({ chord_a: chordA, chord_b: chordB });
            return this.request('GET', `chord-changes?${qs.toString()}`);
        }
        const state = LocalStore.loadState();
        const filtered = chordA && chordB
            ? state.chordChanges.filter((r) => (r.chord_a === chordA && r.chord_b === chordB) || (r.chord_a === chordB && r.chord_b === chordA))
            : state.chordChanges;
        const bestMap = {};
        state.chordChanges.forEach((r) => {
            const key = [r.chord_a, r.chord_b].sort().join('|');
            bestMap[key] = Math.max(bestMap[key] || 0, r.changes_per_minute);
        });
        return {
            records: [...filtered].reverse().slice(0, 40),
            personal_bests: Object.entries(bestMap).map(([k, v]) => {
                const [a, b] = k.split('|');
                return { chord_a: a, chord_b: b, best_cpm: v };
            }),
        };
    }

    /**
     * Registra un intento del Entrenador de Cambios en 1 Minuto.
     *
     * @param {{chord_a: string, chord_b: string, changes_per_minute: number, detection_mode: string}} payload
     * @returns {Promise<object>}
     */
    async saveChordChange(payload) {
        if (this.isServerAuthenticated()) {
            const res = await this.request('POST', 'chord-changes', payload);
            if (res.user_stats) Object.assign(this.currentUser, res.user_stats);
            return res;
        }
        const state = LocalStore.loadState();
        const prevBest = state.chordChanges
            .filter((r) => (r.chord_a === payload.chord_a && r.chord_b === payload.chord_b) || (r.chord_a === payload.chord_b && r.chord_b === payload.chord_a))
            .reduce((max, r) => Math.max(max, r.changes_per_minute), 0);

        state.chordChanges.push({ ...payload, id: Date.now(), recorded_at: new Date().toISOString() });
        if (payload.changes_per_minute < 30) {
            const ref = [payload.chord_a, payload.chord_b].sort().join('-');
            LocalStore.upsertSrs(state, 'chord_change', `chord:${ref}`, `Cambios ${payload.chord_a} ↔ ${payload.chord_b}`, Math.min(100, (payload.changes_per_minute / 40) * 100));
        }
        const isPr = payload.changes_per_minute > prevBest;
        const xpGain = 10 + (isPr ? 25 : 0);
        const stats = LocalStore.awardXp(state, xpGain);
        LocalStore.saveState(state);
        this.currentUser = state.user;
        return { is_new_pr: isPr, previous_best: prevBest, xp_gained: xpGain, user_stats: stats };
    }

    /**
     * Genera la micro-sesión diaria inteligente (15 / 20 / 30 min · regla 20% / 30% / 50%)
     * con filtro rápido de idioma Indie-Rock (all | es | en) y par de One-Minute Changes integrado.
     *
     * @param {number} minutes Duración total en minutos (15, 20 o 30).
     * @param {string} langFilter Filtro idioma/género ('all' | 'es' | 'en' | 'rock' | 'indie_uk' | 'indie_es').
     * @returns {Promise<{routine: object}>}
     */
    async generateRoutine(minutes = 15, langFilter = 'all') {
        const warmupMin = Math.max(3, Math.round(minutes * 0.2));
        const lessonMin = Math.max(4, Math.round(minutes * 0.3));
        const songMin = Math.max(5, minutes - warmupMin - lessonMin);

        let due = [];
        let targetLesson = null;

        if (this.backendAvailable && this.isServerAuthenticated()) {
            const srv = await this.request('GET', `routine/generate?minutes=${minutes}&genre=${encodeURIComponent(langFilter)}`);
            const rawBlocks = srv.routine?.blocks || [];
            due = rawBlocks[0]?.srs_items || [];
            targetLesson = ensureProLesson(rawBlocks[1]?.lesson || SEED_LESSONS[0]);
        } else {
            const state = LocalStore.loadState();
            const nowIso = new Date().toISOString();
            due = state.srsItems.filter((i) => i.next_review_at <= nowIso).slice(0, 3);
            const found = SEED_LESSONS.find((l) => {
                const st = state.lessonProgress[l.id]?.status;
                return !st || st === 'available' || st === 'in_progress';
            }) || SEED_LESSONS[SEED_LESSONS.length - 1];
            targetLesson = ensureProLesson(found);
        }

        const matchesLang = (s) => {
            if (langFilter === 'all') return true;
            if (langFilter === 'es' || langFilter === 'indie_es') return s.genre === 'indie_es';
            if (langFilter === 'en') return s.genre === 'rock' || s.genre === 'indie_uk';
            return s.genre === langFilter;
        };

        // Elegir canción directamente vinculada a la clase del día filtrada por idioma ES/EN
        const unlockedForLesson = (targetLesson.unlocked_songs || []).filter(matchesLang);
        const maxDiff = Math.min(4, Math.floor(((targetLesson.id - 1) / Math.max(1, SEED_LESSONS.length)) * 5));
        const fallbackPool = SEED_SONGS.filter((s) => s.difficulty_level <= maxDiff && matchesLang(s));
        const chosenPool = unlockedForLesson.length > 0 ? unlockedForLesson : (fallbackPool.length > 0 ? fallbackPool : SEED_SONGS);
        const rawSong = chosenPool[Math.floor(Math.random() * chosenPool.length)] || SEED_SONGS[0];
        const song = ensureSongChart(rawSong);

        // Par de cambios en 1 minuto adaptado al nivel de la clase del día
        const pairPool = targetLesson.id <= 16
            ? CURATED_CHANGE_PAIRS.filter((p) => p.level === 1)
            : CURATED_CHANGE_PAIRS;
        const oneMinutePair = pairPool[(targetLesson.id - 1) % pairPool.length] || CURATED_CHANGE_PAIRS[0];

        return {
            routine: {
                total_minutes: minutes,
                lang_filter: langFilter,
                blocks: [
                    {
                        id: 'warmup',
                        title: '1. Calentamiento + SRS + Cambios 1-Min',
                        minutes: warmupMin,
                        percentage: 20,
                        exercise: targetLesson.id <= 16
                            ? 'Pulso de púa a 45° + 1 minuto de cambios limpios con dedos pivote'
                            : 'Araña cromática 1-2-3-4 en corcheas + 1 minuto de cambios limpios',
                        one_minute_pair: oneMinutePair,
                        srs_items: due,
                    },
                    {
                        id: 'lesson',
                        title: '2. Clase del Día (Escalera 65% → 100%)',
                        minutes: lessonMin,
                        percentage: 30,
                        lesson: targetLesson,
                    },
                    {
                        id: 'repertoire',
                        title: '3. Canción Indie/Rock Aplicada',
                        minutes: songMin,
                        percentage: 50,
                        song,
                    },
                ],
            },
        };
    }

    /**
     * Registra una sesión de rutina diaria completada.
     *
     * @param {object} payload Duración y bloques completados.
     * @returns {Promise<object>}
     */
    async savePracticeSession(payload) {
        if (this.isServerAuthenticated()) {
            const res = await this.request('POST', 'practice-sessions', payload);
            if (res.user_stats) Object.assign(this.currentUser, res.user_stats);
            return res;
        }
        const state = LocalStore.loadState();
        const xp = Math.max(10, Math.round(((payload.duration_seconds || 600) / 60) * 10));
        state.practiceSessions.push({
            session_date: new Date().toISOString().slice(0, 10),
            duration_seconds: payload.duration_seconds || 600,
            xp_earned: xp,
        });
        const stats = LocalStore.awardXp(state, xp);
        LocalStore.saveState(state);
        this.currentUser = state.user;
        return { xp_gained: xp, user_stats: stats };
    }

    /**
     * Obtiene estadísticas para el panel principal.
     *
     * @returns {Promise<object>}
     */
    async getDashboardStats() {
        if (this.isServerAuthenticated()) {
            const res = await this.request('GET', 'stats/dashboard');
            if (res && res.summary) {
                res.summary.lessons_total = Math.max(SEED_LESSONS.length, Number(res.summary.lessons_total) || 0);
            }
            return res;
        }
        const state = LocalStore.loadState();
        const lessonsCompleted = Object.values(state.lessonProgress).filter((p) => p.status === 'completed' || p.status === 'mastered').length;
        const songsPracticed = Object.keys(state.songMastery).length;
        const totalSec = Object.values(state.songMastery).reduce((sum, m) => sum + (m.practice_seconds || 0), 0);
        const nowIso = new Date().toISOString();
        const dueSrs = state.srsItems.filter((i) => i.next_review_at <= nowIso).length;

        return {
            user: state.user,
            summary: {
                lessons_completed: lessonsCompleted,
                lessons_total: SEED_LESSONS.length,
                songs_practiced: songsPracticed,
                songs_total: 200 + state.customSongs.length,
                total_practice_minutes: Math.round(totalSec / 60),
                due_srs_count: dueSrs,
            },
            srs_items: state.srsItems,
            recent_activity: state.practiceSessions.slice(-14),
        };
    }

    /**
     * Guarda una canción importada desde MP3 en IndexedDB + servidor (si hay sesión).
     *
     * @param {{title: string, artist: string, bpm: number, arrayBuffer: ArrayBuffer, mimeType: string, sync_notes_json: object}} data
     * @returns {Promise<object>}
     */
    async saveImportedMp3Song(data) {
        const audioKey = `mp3_${Date.now()}`;
        await saveLocalAudioBlob(audioKey, data.arrayBuffer, data.mimeType || 'audio/mpeg');

        if (this.isServerAuthenticated()) {
            const form = new FormData();
            form.append('provider', 'local_browser');
            form.append('title', data.title);
            form.append('artist', data.artist);
            form.append('bpm', String(data.bpm));
            form.append('sync_notes_json', JSON.stringify(data.sync_notes_json));
            const res = await this.request('POST', 'mp3-jobs', form);
            return { ...res, localAudioKey: audioKey };
        }

        const state = LocalStore.loadState();
        const newId = 10000 + state.customSongs.length + 1;
        const newSong = {
            id: newId,
            title: data.title,
            artist: data.artist,
            genre: 'custom',
            difficulty_level: 1,
            bpm: data.bpm,
            time_signature: '4/4',
            tuning: 'Standard E',
            capo_fret: 0,
            is_custom: 1,
            tone_preset_json: { amp: 'crunch', pickup: 'bridge', reverb: 25 },
            stems_json: {
                mode: 'local_audio',
                localAudioKey: audioKey,
                tracks: { guitar: { gain: 1 }, drums: { gain: 0.9 }, bass: { gain: 0.85 }, other: { gain: 0.7 } },
            },
            sync_notes_json: data.sync_notes_json,
        };
        state.customSongs.unshift(newSong);
        state.mp3Jobs.unshift({ id: Date.now(), song_id: newId, title: data.title, status: 'completed', provider: 'local_browser', created_at: new Date().toISOString() });
        LocalStore.saveState(state);
        return { song_id: newId, song: newSong, status: 'completed', provider: 'local_browser' };
    }
}

export const apiClient = new ApiClient();
```

### `public_html/js/store/local_store.js`

```javascript
/**
 * Adaptador de almacenamiento local (localStorage + IndexedDB) que permite
 * ejecutar el 100% de la aplicación de forma autónoma sin servidor PHP/MySQL.
 */

import { SEED_MODULES, SEED_LESSONS, SEED_UNLOCK_MAP, SEED_SONGS } from './catalog_seed.js';
import { calculateLevelFromXp, computeSm2Schedule, ensureSongChart } from './srs_engine.js';

const STORAGE_KEY = 'guitarlab_local_state_v1';
const IDB_NAME = 'guitarlab_audio_db';
const IDB_STORE = 'audio_blobs';

/**
 * Abre o inicializa la base IndexedDB para guardar blobs de MP3 importados en modo local.
 *
 * @returns {Promise<IDBDatabase>} Instancia abierta de IndexedDB.
 */
function openAudioDb() {
    return new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') {
            reject(new Error('IndexedDB no disponible'));
            return;
        }
        const timer = setTimeout(() => reject(new Error('IndexedDB timeout')), 600);
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(IDB_STORE)) {
                db.createObjectStore(IDB_STORE, { keyPath: 'id' });
            }
        };
        req.onsuccess = () => { clearTimeout(timer); resolve(req.result); };
        req.onerror = () => { clearTimeout(timer); reject(req.error); };
        req.onblocked = () => { clearTimeout(timer); reject(new Error('IndexedDB bloqueado')); };
    });
}

/**
 * Guarda un ArrayBuffer de audio en IndexedDB asociado a una clave única.
 *
 * @param {string} id Clave del audio (ej. "custom_17000000").
 * @param {ArrayBuffer} buffer Bytes del audio original.
 * @param {string} mimeType Tipo MIME del archivo.
 * @returns {Promise<void>}
 */
export async function saveLocalAudioBlob(id, buffer, mimeType) {
    const db = await openAudioDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put({ id, buffer, mimeType, savedAt: Date.now() });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

/**
 * Recupera un ArrayBuffer de audio guardado previamente en IndexedDB.
 *
 * @param {string} id Clave del audio.
 * @returns {Promise<{id: string, buffer: ArrayBuffer, mimeType: string} | null>}
 */
export async function loadLocalAudioBlob(id) {
    const db = await openAudioDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
    });
}

/**
 * Elimina un ArrayBuffer de audio guardado en IndexedDB.
 *
 * @param {string} id Clave del audio.
 * @returns {Promise<void>}
 */
export async function deleteLocalAudioBlob(id) {
    const db = await openAudioDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

/**
 * Guarda pistas reales (stems separados o backing track MP3) asociadas a una canción del catálogo.
 *
 * @param {number} songId Identificador de canción.
 * @param {{mode: string, offsetSec: number, suppressCenter: boolean, tracks: object}} meta
 * @returns {Promise<void>}
 */
export async function saveSongRealStems(songId, meta) {
    const db = await openAudioDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put({ id: `song_stems_${songId}`, ...meta, savedAt: Date.now() });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

/**
 * Carga pistas reales asociadas a una canción del catálogo si el usuario las adjuntó.
 *
 * @param {number} songId Identificador de canción.
 * @returns {Promise<object | null>}
 */
export async function loadSongRealStems(songId) {
    return loadLocalAudioBlob(`song_stems_${songId}`);
}

/**
 * Elimina pistas reales adjuntas a una canción para volver al acompañamiento integrado.
 *
 * @param {number} songId Identificador de canción.
 * @returns {Promise<void>}
 */
export async function deleteSongRealStems(songId) {
    return deleteLocalAudioBlob(`song_stems_${songId}`);
}

/**
 * Crea el estado inicial por defecto para el modo local.
 *
 * @returns {object} Estado inicial serializable.
 */
function defaultState() {
    return {
        user: {
            id: 0,
            email: 'local@guitarlab.app',
            display_name: 'Guitarrista Local',
            level: 0,
            xp: 0,
            streak_days: 0,
            last_practice_date: null,
            left_handed_mode: false,
            daily_goal_minutes: 20,
            preferred_tuning: 'Standard E',
            tuner_a4_hz: 440,
            wait_tolerance_cents: 35,
            audio_latency_ms: 0,
            free_explore_mode: true,
        },
        lessonProgress: { 1: { status: 'available', best_accuracy: 0, attempts_count: 0 } },
        songMastery: {},
        chordChanges: [],
        practiceSessions: [],
        srsItems: [],
        customSongs: [],
        mp3Jobs: [],
    };
}

export const LocalStore = {
    /**
     * Lee el estado persistido en localStorage combinándolo con valores por defecto.
     *
     * @returns {object} Estado completo del usuario local.
     */
    loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                return defaultState();
            }
            return { ...defaultState(), ...JSON.parse(raw) };
        } catch {
            return defaultState();
        }
    },

    /**
     * Persiste el estado actualizado en localStorage.
     *
     * @param {object} state Estado completo a guardar.
     */
    saveState(state) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    },

    /**
     * Suma XP y actualiza la racha diaria en el perfil local.
     *
     * @param {object} state Estado actual.
     * @param {number} xpDelta Puntos a sumar.
     * @returns {object} Resumen de estadísticas actualizadas.
     */
    awardXp(state, xpDelta) {
        const today = new Date().toISOString().slice(0, 10);
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        const last = state.user.last_practice_date;

        if (last === today) {
            state.user.streak_days = Math.max(1, state.user.streak_days);
        } else if (last === yesterday) {
            state.user.streak_days += 1;
        } else {
            state.user.streak_days = 1;
        }

        state.user.last_practice_date = today;
        state.user.xp += Math.max(0, xpDelta);
        state.user.level = calculateLevelFromXp(state.user.xp);
        return { xp: state.user.xp, level: state.user.level, streak_days: state.user.streak_days };
    },

    /**
     * Crea o actualiza un elemento de repaso espaciado SM-2 en almacenamiento local.
     *
     * @param {object} state Estado actual.
     * @param {string} itemType Tipo de ítem SRS.
     * @param {string} itemRef Referencia única.
     * @param {string} label Nombre legible.
     * @param {number} scorePct Precisión obtenida.
     */
    upsertSrs(state, itemType, itemRef, label, scorePct) {
        let existing = state.srsItems.find((i) => i.item_type === itemType && i.item_ref === itemRef);
        const next = computeSm2Schedule(
            existing ? existing.ease_factor : 2.5,
            existing ? existing.interval_days : 1,
            existing ? existing.repetitions : 0,
            scorePct
        );
        if (existing) {
            Object.assign(existing, { label, last_score: scorePct, ...next });
        } else {
            state.srsItems.push({
                id: Date.now() + Math.floor(Math.random() * 1000),
                item_type: itemType,
                item_ref: itemRef,
                label,
                last_score: scorePct,
                ...next,
            });
        }
    },

    /**
     * Devuelve módulos y lecciones con progreso local combinado.
     *
     * @returns {{modules: Array}}
     */
    getCurriculum() {
        const state = this.loadState();
        const modules = SEED_MODULES.map((m) => ({
            ...m,
            lessons: SEED_LESSONS.filter((l) => l.module_id === m.id).map((l) => ({
                ...l,
                unlocked_songs_count: (SEED_UNLOCK_MAP[String(l.id)] || []).length,
                progress: state.lessonProgress[l.id] || {
                    status: 'available',
                    best_accuracy: 0,
                    attempts_count: 0,
                },
            })),
        }));
        return { modules };
    },

    /**
     * Devuelve el detalle de una lección y sus canciones desbloqueadas.
     *
     * @param {number} lessonId ID de lección.
     * @returns {{lesson: object}}
     */
    getLesson(lessonId) {
        const state = this.loadState();
        const lesson = SEED_LESSONS.find((l) => l.id === Number(lessonId));
        if (!lesson) {
            throw new Error('Lección no encontrada.');
        }
        const unlockedIds = SEED_UNLOCK_MAP[String(lesson.id)] || [];
        const unlockedSongs = SEED_SONGS.filter((s) => unlockedIds.includes(s.id));
        return {
            lesson: {
                ...lesson,
                progress: state.lessonProgress[lesson.id] || { status: 'available', best_accuracy: 0, attempts_count: 0 },
                unlocked_songs: unlockedSongs,
            },
        };
    },

    /**
     * Lista canciones filtradas combinando las 200 de catálogo con personalizadas locales.
     *
     * @param {object} filters Filtros de búsqueda.
     * @returns {{total: number, songs: Array}}
     */
    getSongs(filters = {}) {
        const state = this.loadState();
        const all = [...state.customSongs, ...SEED_SONGS].map((s) => {
            const mastery = state.songMastery[s.id] || {};
            return {
                ...s,
                max_speed_pct: mastery.max_speed_pct || 0,
                best_accuracy_pct: mastery.best_accuracy_pct || 0,
                practice_seconds: mastery.practice_seconds || 0,
                is_favorite: Boolean(mastery.is_favorite),
            };
        });

        const filtered = all.filter((s) => {
            if (filters.level !== undefined && filters.level !== '' && filters.level !== 'all' && Number(s.difficulty_level) !== Number(filters.level)) return false;
            if (filters.genre && filters.genre !== 'all' && s.genre !== filters.genre) return false;
            if (filters.tuning && filters.tuning !== 'all' && s.tuning !== filters.tuning) return false;
            if (filters.custom_only && !s.is_custom) return false;
            if (filters.q) {
                const q = filters.q.toLowerCase();
                if (!s.title.toLowerCase().includes(q) && !s.artist.toLowerCase().includes(q)) return false;
            }
            return true;
        });

        return { total: filtered.length, songs: filtered };
    },

    /**
     * Obtiene una canción completa con su chart musical garantizado y maestría del alumno.
     *
     * @param {number} songId ID de canción.
     * @returns {{song: object}}
     */
    getSong(songId) {
        const state = this.loadState();
        const raw = [...state.customSongs, ...SEED_SONGS].find((s) => Number(s.id) === Number(songId));
        if (!raw) {
            throw new Error('Canción no encontrada.');
        }
        const song = ensureSongChart(raw);
        const mastery = state.songMastery[song.id] || {
            max_speed_pct: 0,
            best_accuracy_pct: 0,
            current_tier: 'standard',
            practice_seconds: 0,
            saved_loops_json: [],
            weak_bars_json: [],
            is_favorite: false,
        };
        return { song: { ...song, mastery } };
    },
};

```

### `public_html/js/store/srs_engine.js`

```javascript
/**
 * Motor compartido de Repetición Espaciada (SM-2), cálculo de nivel XP
 * y expansor determinista de charts musicales para canciones en modo offline.
 */

import { buildFullSongChart } from '../config/song_arrangements.js';

/**
 * Calcula nivel a partir de XP acumulado.
 *
 * @param {number} xp Puntos de experiencia totales.
 * @returns {number} Nivel actual del alumno.
 */
export function calculateLevelFromXp(xp) {
    if (!xp || xp <= 0) {
        return 0;
    }
    return Math.floor(Math.sqrt(xp / 120));
}

/**
 * Implementa la programación SM-2 adaptada al aprendizaje de guitarra.
 *
 * @param {number} easeFactor Factor de facilidad previo (>= 1.3).
 * @param {number} intervalDays Intervalo previo en días.
 * @param {number} repetitions Repeticiones exitosas consecutivas.
 * @param {number} scorePct Precisión obtenida (0..100).
 * @returns {{ease_factor: number, interval_days: number, repetitions: number, next_review_at: string}}
 */
export function computeSm2Schedule(easeFactor, intervalDays, repetitions, scorePct) {
    let quality = 1;
    if (scorePct >= 95) quality = 5;
    else if (scorePct >= 85) quality = 4;
    else if (scorePct >= 75) quality = 3;
    else if (scorePct >= 60) quality = 2;

    let newReps = 0;
    let newInterval = 1;

    if (quality < 3) {
        newReps = 0;
        newInterval = scorePct < 60 ? 1 : 2;
    } else {
        newReps = repetitions + 1;
        if (newReps === 1) newInterval = 1;
        else if (newReps === 2) newInterval = 4;
        else newInterval = Math.max(1, Math.round(intervalDays * easeFactor));
    }

    const rawEase = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    const newEase = Math.max(1.3, Math.round(rawEase * 100) / 100);
    const nextDate = new Date(Date.now() + newInterval * 86400 * 1000);

    return {
        ease_factor: newEase,
        interval_days: newInterval,
        repetitions: newReps,
        next_review_at: nextDate.toISOString(),
    };
}

/**
 * Garantiza que toda canción cuente con un arreglo completo (48–64 compases, versión 2)
 * actualizando automáticamente versiones antiguas de 4 compases si vienen de base de datos.
 *
 * @param {object} song Registro de canción del catálogo.
 * @returns {object} Canción con sync_notes_json v2 y stems_json completos.
 */
export function ensureSongChart(song) {
    if (song.sync_notes_json && song.sync_notes_json.version >= 2 && song.sync_notes_json.layers && !song.is_custom) {
        // Garantizar que los temas insignia siempre utilicen sus riffs y secciones específicas
        const chart = buildFullSongChart(song);
        const beatsPerBar = Number((chart.time_signature || '4/4').split('/')[0]) || 4;
        return {
            ...song,
            time_signature: chart.time_signature,
            sync_notes_json: chart,
            stems_json: song.stems_json || {
                mode: 'synth',
                duration_sec: Math.round((chart.total_bars * beatsPerBar * 60) / (song.bpm || 120)),
                tracks: { guitar: { url: null, gain: 1 }, drums: { url: null, gain: 0.9 }, bass: { url: null, gain: 0.85 }, other: { url: null, gain: 0.55 } },
            },
        };
    }
    if (song.sync_notes_json && song.sync_notes_json.version >= 2 && song.sync_notes_json.layers) {
        return song;
    }

    const chart = buildFullSongChart(song);
    const beatsPerBar = Number((chart.time_signature || '4/4').split('/')[0]) || 4;
    const durationSec = Math.round((chart.total_bars * beatsPerBar * 60) / (song.bpm || 120));

    return {
        ...song,
        time_signature: chart.time_signature,
        sync_notes_json: chart,
        stems_json: song.stems_json || {
            mode: 'synth',
            duration_sec: durationSec,
            tracks: {
                guitar: { url: null, gain: 1 },
                drums: { url: null, gain: 0.9 },
                bass: { url: null, gain: 0.85 },
                other: { url: null, gain: 0.55 },
            },
        },
    };
}

```

### `public_html/js/ui/academy_view.js`

```js
/**
 * Vista de Academia Curricular Profesional (GuitarLab Studio v4 · 9 Módulos / 72 Clases):
 * - Ruta progresiva dinámica con tarjeta "Siguiente Paso Recomendado" y Diagnóstico de Nivel (0..8)
 * - Diagrama Interactivo SVG de Anatomía Eléctrica en Módulo 0 (Clases 1–8)
 * - Plan de Sesión de 15–30 min con Checklist + Desplegable "¿Suena mal? Solución rápida"
 * - Tarjeta destacada "El Truco Clave" encima del mástil + Barra sincronizada "Mano Péndulo" en vivo
 * - Criterio de Superación ("¿Cuándo pasar a la siguiente clase?") + Escalera 65% → 85% → 100% Solo Banda
 */

import { apiClient } from '../store/api_client.js';
import { SEED_MODULES, SEED_LESSONS } from '../store/catalog_seed.js';
import { audioEngine } from '../audio/audio_engine.js';
import { micInput } from '../dsp/mic_input.js';
import { matchChordSpectrum } from '../dsp/chord_hpcp.js';
import { FretboardView } from './fretboard_view.js';
import { TablatureView } from './tablature_view.js';
import { getStringFretMidi } from '../config/tunings.js';
import {
    mountZeroBeginnerGuide,
    pickAnimationForLesson,
    renderLessonAnimationCard,
    translateEventToPlainSpanish,
} from './lesson_animator.js';
import { mountGuitarAnatomyWidget } from './guitar_anatomy_widget.js';

/**
 * Convierte un texto Markdown sencillo y seguro (títulos, listas, negritas y código inline) en HTML escapado.
 *
 * @param {string} md Texto Markdown de la lección.
 * @returns {string} HTML seguro listo para renderizar.
 */
export function renderSafeMarkdown(md) {
    const escaped = String(md || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const lines = escaped.split('\n');
    let html = '';
    let inList = false;

    for (const raw of lines) {
        const line = raw
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.+?)\*/g, '<em>$1</em>')
            .replace(/`(.+?)`/g, '<code>$1</code>');

        if (line.startsWith('### ')) {
            if (inList) { html += '</ul>'; inList = false; }
            html += `<h4>${line.slice(4)}</h4>`;
        } else if (line.startsWith('## ')) {
            if (inList) { html += '</ul>'; inList = false; }
            html += `<h3>${line.slice(3)}</h3>`;
        } else if (line.startsWith('- ')) {
            if (!inList) { html += '<ul>'; inList = true; }
            html += `<li>${line.slice(2)}</li>`;
        } else if (line.trim() === '') {
            if (inList) { html += '</ul>'; inList = false; }
        } else {
            if (inList) { html += '</ul>'; inList = false; }
            html += `<p>${line}</p>`;
        }
    }
    if (inList) html += '</ul>';
    return html;
}

/**
 * Genera la barra visual HTML "Mano Péndulo" (Strumming Bar) para mostrar flechas grandes ↓, ↑
 * y golpes fantasma en el aire (↓)/(↑) sincronizados con el reloj de audio.
 *
 * @param {string[]} strumPattern Patrón de rasgueo (ej. ["D", "-", "D", "U", "-", "U", "D", "U"]).
 * @param {string} timeSignature Compás activo ("4/4", "6/8", "7/8").
 * @returns {string} HTML de la barra o cadena vacía si la lección no tiene patrón.
 */
export function renderPendulumStrummingBarHtml(strumPattern, timeSignature = '4/4') {
    if (!Array.isArray(strumPattern) || strumPattern.length === 0) return '';
    const beatsPerBar = Number(String(timeSignature).split('/')[0]) || 4;
    const isSubdivided = strumPattern.length === beatsPerBar * 2;

    const slotsHtml = strumPattern.map((token, idx) => {
        const isDownSlot = idx % 2 === 0;
        const isGhost = token === '-';
        const arrow = isGhost
            ? (isDownSlot ? '(↓)' : '(↑)')
            : (token === 'U' ? '↑' : '↓');
        const beatLabel = isSubdivided
            ? (isDownSlot ? String(Math.floor(idx / 2) + 1) : '&')
            : String(idx + 1);
        return `
            <div class="pendulum-slot ${isGhost ? 'is-ghost' : 'is-hit'}" data-pendulum-slot="${idx}">
                <span class="pendulum-arrow">${arrow}</span>
                <span class="pendulum-count">${beatLabel}</span>
            </div>
        `;
    }).join('');

    return `
        <div class="pendulum-strum-bar" id="lesson-pendulum-bar" aria-label="Guía visual Mano Péndulo">
            <div class="pendulum-bar-label">
                <strong>👋 MANO PÉNDULO</strong>
                <span class="muted">↓ Abajo · ↑ Arriba · (↓)/(↑) Pasa en el aire sin tocar</span>
            </div>
            <div class="pendulum-slots-row">
                ${slotsHtml}
            </div>
        </div>
    `;
}

/**
 * Ilumina en tiempo real el pulso exacto de la barra "Mano Péndulo" según el beat actual de AudioEngine.
 *
 * @param {HTMLElement | null} barEl Contenedor #lesson-pendulum-bar.
 * @param {number} currentBeat Beat actual del reloj maestro.
 * @param {number} beatsPerBar Pulsos por compás.
 * @param {number} patternLength Número de casillas del patrón.
 */
function updatePendulumStrummingBarDom(barEl, currentBeat, beatsPerBar, patternLength) {
    if (!barEl || !patternLength) return;
    const safeBeats = Math.max(1, beatsPerBar || 4);
    const beatInBar = ((currentBeat % safeBeats) + safeBeats) % safeBeats;
    const activeIdx = Math.floor((beatInBar / safeBeats) * patternLength) % patternLength;

    barEl.querySelectorAll('[data-pendulum-slot]').forEach((slotEl) => {
        slotEl.classList.toggle('is-active', Number(slotEl.dataset.pendulumSlot) === activeIdx);
    });
}

/**
 * Construye un objeto pseudo-canción compatible con AudioEngine a partir de una lección v3.
 *
 * @param {object} lesson Lección enriquecida v3.
 * @param {string} preferredTuning Afinación preferida del usuario.
 * @returns {{pseudoSong: object, totalBars: number, stages: Array<object>}}
 */
export function buildLessonPseudoSong(lesson, preferredTuning = 'Standard E') {
    const ex = lesson.fretboard_json || { events: [], time_signature: '4/4' };
    const events = ex.events || [];
    const totalBars = ex.total_bars || Math.max(...events.map((e) => e.bar || 1), 4);
    const backing = ex.backing || { drum_style: 'rock_straight', bass_events: [], keys_events: [] };
    const stages = Array.isArray(ex.practice_stages) && ex.practice_stages.length >= 3
        ? ex.practice_stages
        : [
            { id: 'phase1', label: 'Fase 1 · Técnica con Guía', speed_pct: 65, mute_guide: false, goal_loops: 2 },
            { id: 'phase2', label: 'Fase 2 · Fluidez Rítmica', speed_pct: 85, mute_guide: false, goal_loops: 2 },
            { id: 'phase3', label: 'Fase 3 · Prueba Solo Banda', speed_pct: 100, mute_guide: true, goal_loops: 2 },
        ];

    const pseudoSong = {
        id: 0,
        title: lesson.title,
        artist: `Clase #${lesson.order_index || lesson.id}`,
        bpm: lesson.bpm_default || 80,
        time_signature: ex.time_signature || '4/4',
        tuning: ex.tuning || preferredTuning || 'Standard E',
        capo_fret: 0,
        tone_preset_json: lesson.tone_preset_json,
        sync_notes_json: {
            version: 3,
            time_signature: ex.time_signature || '4/4',
            total_bars: totalBars,
            backing: {
                drum_style: backing.drum_style || 'rock_straight',
                bass_events: backing.bass_events || [],
                keys_events: backing.keys_events || [],
            },
            layers: { basic: events, standard: events, full: events },
        },
    };

    return { pseudoSong, totalBars, stages };
}

export class AcademyView {
    /**
     * Inicializa la vista de Academia Curricular.
     *
     * @param {HTMLElement} container Contenedor HTML anfitrión.
     * @param {{onOpenSong: Function, onUserUpdated: Function}} hooks Callbacks de navegación.
     */
    constructor(container, hooks = {}) {
        this.container = container;
        this.hooks = hooks;
        this.activeLesson = null;
        this.fretboard = null;
        this.tablature = null;
        this.unsubscribeMic = null;
        this.activeStageIdx = 0;
        this.stageLoopsCompleted = [0, 0, 0];
        this.lessonOpenedAtMs = 0;
    }

    /**
     * Carga el mapa curricular completo o abre directamente una clase concreta.
     *
     * @param {number | null} lessonId ID opcional de lección a abrir.
     */
    async mount(lessonId = null) {
        this.unmount();
        if (lessonId) {
            await this.openLesson(lessonId);
            return;
        }
        const { modules } = await apiClient.getCurriculum();
        this.renderModulesMap(modules);
    }

    /**
     * Detiene audio, micrófono y modos temporales al salir de la clase.
     */
    unmount() {
        audioEngine.stop();
        audioEngine.waitModeEnabled = false;
        audioEngine.setCoachDropOut(false);
        audioEngine.setMetronomeMode('off');
        if (audioEngine.mixer) {
            audioEngine.mixer.setMuted('guitar', false);
        }
        if (this.unsubscribeMic) {
            this.unsubscribeMic();
            this.unsubscribeMic = null;
        }
    }

    /**
     * Dibuja el mapa ordenado de los módulos y lecciones (dinámico según SEED_MODULES / SEED_LESSONS).
     *
     * @param {Array<object>} modules Lista de módulos con sus lecciones enriquecidas.
     */
    renderModulesMap(modules) {
        const allLessons = modules.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleTitle: m.title, moduleLevel: m.level })));
        const totalLessons = allLessons.length || SEED_LESSONS.length;
        const totalDone = allLessons.filter((l) => l.progress?.status === 'completed' || l.progress?.status === 'mastered').length;
        const pctTotal = Math.round((totalDone / Math.max(1, totalLessons)) * 100);
        const nextRecommended = allLessons.find((l) => l.progress?.status !== 'completed' && l.progress?.status !== 'mastered') || allLessons[allLessons.length - 1];

        const diagnosticLevels = SEED_MODULES.map((m) => {
            const firstL = SEED_LESSONS.find((l) => l.module_id === m.id);
            const shortName = m.title.replace(/^Módulo\s+\d+:\s*/i, '');
            return {
                level: m.level,
                label: `Mód. ${m.level} · ${shortName.split(':')[0].slice(0, 22)}`,
                desc: `Salta a Clase #${firstL ? firstL.order_index : 1} (${m.title})`,
            };
        });

        this.container.innerHTML = `
            <section class="academy-shell">
                <div id="zero-beginner-guide-mount"></div>

                <div class="academy-hero-grid">
                    <article class="card recommended-lesson-card">
                        <div class="lesson-head-row">
                            <div>
                                <span class="badge badge-accent">Siguiente Paso Recomendado</span>
                                <span class="badge">${nextRecommended.moduleTitle}</span>
                                <span class="badge">${nextRecommended.difficulty_tag || 'Principiante'} · ${nextRecommended.duration_min || 15} min</span>
                                <h2>Clase #${nextRecommended.order_index}: ${nextRecommended.title}</h2>
                                <p class="muted">${nextRecommended.objective || 'Domina la técnica paso a paso en 3 velocidades con banda real.'}</p>
                            </div>
                            <button type="button" class="btn btn-primary" data-lesson-id="${nextRecommended.id}">
                                ▶ Empezar Clase #${nextRecommended.order_index} (${nextRecommended.bpm_default} BPM)
                            </button>
                        </div>
                        <div class="module-progress-wrap">
                            <div class="module-progress-labels">
                                <span>Progreso Global del Plan Eléctrico (${modules.length} Módulos)</span>
                                <strong>${totalDone} / ${totalLessons} clases superadas (${pctTotal}%)</strong>
                            </div>
                            <div class="module-progress-track"><div class="module-progress-fill" style="width:${pctTotal}%"></div></div>
                        </div>
                    </article>

                    <article class="card diagnostic-card">
                        <h3>¿Ya tocas algo? Ubica tu Módulo Inicial</h3>
                        <p class="muted">Coloca tu ruta diaria en tu nivel real (las ${totalLessons} clases siguen abiertas para explorar libremente):</p>
                        <div class="diagnostic-bar">
                            ${diagnosticLevels.map((d) => `
                                <button type="button" class="btn btn-xs btn-secondary" data-diag-level="${d.level}" title="${d.desc}">
                                    ${d.label}
                                </button>
                            `).join('')}
                        </div>
                    </article>
                </div>

                <div class="modules-stack">
                    ${modules.map((m) => {
                        const modDone = m.lessons.filter((l) => l.progress?.status === 'completed' || l.progress?.status === 'mastered').length;
                        const modPct = Math.round((modDone / Math.max(1, m.lessons.length)) * 100);
                        return `
                            <article class="card module-card">
                                <div class="module-header">
                                    <div>
                                        <span class="badge badge-accent">Módulo ${m.level}</span>
                                        <span class="badge">${m.badge_name}</span>
                                        <span class="badge ${modDone === m.lessons.length ? 'badge-success' : ''}">${modDone}/${m.lessons.length} clases</span>
                                        <h3>${m.title}</h3>
                                        <p class="muted">${m.description}</p>
                                    </div>
                                    <div class="module-mini-bar">
                                        <div class="module-progress-track"><div class="module-progress-fill" style="width:${modPct}%"></div></div>
                                    </div>
                                </div>
                                <div class="lessons-grid">
                                    ${m.lessons.map((l) => {
                                        const st = l.progress?.status || 'available';
                                        const isNext = l.id === nextRecommended.id;
                                        const badgeTxt = st === 'mastered'
                                            ? '★ Dominada'
                                            : (st === 'completed' ? '✓ Superada' : (isNext ? '▶ Tu Siguiente Clase' : 'Disponible'));
                                        const bestAcc = l.progress?.best_accuracy ? ` · ${Math.round(l.progress.best_accuracy)}%` : '';
                                        return `
                                            <button type="button" class="lesson-tile status-${st} ${isNext ? 'status-recommended' : ''}" data-lesson-id="${l.id}">
                                                <div class="lesson-tile-top">
                                                    <span class="lesson-num">Clase #${l.order_index} · ${l.duration_min || 15}m</span>
                                                    <span class="lesson-status-pill">${badgeTxt}${bestAcc}</span>
                                                </div>
                                                <span class="lesson-title">${l.title}</span>
                                                <span class="lesson-objective">${l.objective || ''}</span>
                                                <span class="lesson-meta">${l.difficulty_tag || 'Paso a paso'} · ${l.bpm_default} BPM · ${l.unlocked_songs_count} canciones</span>
                                            </button>
                                        `;
                                    }).join('')}
                                </div>
                            </article>
                        `;
                    }).join('')}
                </div>
            </section>
        `;

        this.container.querySelectorAll('[data-lesson-id]').forEach((btn) => {
            btn.addEventListener('click', () => this.openLesson(Number(btn.dataset.lessonId)));
        });

        mountZeroBeginnerGuide(this.container.querySelector('#zero-beginner-guide-mount'), async (str, fret) => {
            await audioEngine.ensureContext(true);
            const midi = getStringFretMidi(str, fret, 'Standard E', 0, 0);
            audioEngine.guitarSynth.triggerNote(midi, audioEngine.ctx.currentTime, 0.9, 'normal', audioEngine.a4Hz);
        });

        this.container.querySelectorAll('[data-diag-level]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const lvl = Number(btn.dataset.diagLevel);
                const { nextLessonId } = await apiClient.applyDiagnosticLevel(lvl);
                if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();
                const { modules: refreshed } = await apiClient.getCurriculum();
                this.renderModulesMap(refreshed);
                const targetTile = this.container.querySelector(`[data-lesson-id="${nextLessonId}"]`);
                if (targetTile) targetTile.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });
        });
    }

    /**
     * Abre una clase individual con su guía sin jerga, checklist 15-30 min, troubleshooting,
     * tarjeta "El Truco Clave", barra Mano Péndulo en vivo, criterio de superación y banda activa.
     *
     * @param {number} lessonId Identificador de clase (1 .. SEED_LESSONS.length).
     */
    async openLesson(lessonId) {
        this.unmount();
        const { lesson } = await apiClient.getLesson(lessonId);
        this.activeLesson = lesson;
        this.activeStageIdx = 0;
        this.stageLoopsCompleted = [0, 0, 0];
        this.lessonOpenedAtMs = Date.now();

        const totalLessons = SEED_LESSONS.length;
        const user = apiClient.currentUser || {};
        const { pseudoSong, totalBars, stages } = buildLessonPseudoSong(lesson, user.preferred_tuning);
        const ex = lesson.fretboard_json || {};
        const strumPattern = lesson.strum_pattern || ex.strum_pattern || [];
        const pivotFingers = lesson.pivot_fingers || ex.pivot_fingers || [];
        const proTrick = lesson.pro_trick || (lesson.key_tip ? { title: 'Consejo técnico clave', source_method: 'GuitarLab Coach', body: lesson.key_tip } : null);
        const stepPlan = Array.isArray(lesson.step_by_step_plan) && lesson.step_by_step_plan.length > 0 ? lesson.step_by_step_plan : [];
        const troubleshooting = Array.isArray(lesson.troubleshooting) && lesson.troubleshooting.length > 0 ? lesson.troubleshooting : [];
        const passCriteria = lesson.pass_criteria || 'Completar 2 vueltas limpias al 85% sin detener la mano derecha.';
        const animScene = pickAnimationForLesson(lesson.id);
        const isModuleZero = Number(lesson.module_id) === 1;

        this.container.innerHTML = `
            <section class="lesson-detail-shell">
                <div class="lesson-topbar">
                    <button type="button" class="btn btn-secondary" id="btn-back-academy">← Mapa de ${totalLessons} Clases</button>
                    <div class="lesson-nav-btns">
                        ${lesson.id > 1 ? `<button type="button" class="btn btn-ghost" id="btn-prev-lesson">← Clase #${lesson.id - 1}</button>` : ''}
                        ${lesson.id < totalLessons ? `<button type="button" class="btn btn-ghost" id="btn-next-lesson">Clase #${lesson.id + 1} →</button>` : ''}
                    </div>
                </div>

                ${isModuleZero ? '<div id="lesson-anatomy-mount"></div>' : ''}

                <article class="card lesson-theory-card">
                    <div class="lesson-head-row">
                        <div>
                            <span class="badge badge-accent">Clase #${lesson.order_index} de ${totalLessons}</span>
                            <span class="badge">${lesson.difficulty_tag || 'Paso a paso'} · ${lesson.duration_min || 15} min</span>
                            <span class="badge">${lesson.bpm_default} BPM objetivo · ${pseudoSong.time_signature}</span>
                            <span class="badge">Afinación: ${pseudoSong.tuning}</span>
                            <h2>${lesson.title}</h2>
                            <p class="muted"><strong>Objetivo de hoy:</strong> ${lesson.objective || ''}</p>
                        </div>
                        <button type="button" class="btn btn-xs btn-secondary" id="btn-toggle-lesson-help">❓ ¿No entiendes los números? Ver Guía Cero</button>
                    </div>
                    <div id="lesson-inline-help-mount" class="hidden"></div>

                    <div class="lesson-explain-grid">
                        <div class="markdown-body">${renderSafeMarkdown(lesson.theory_md)}</div>
                        <div class="lesson-visual-col">
                            ${renderLessonAnimationCard(animScene)}

                            ${stepPlan.length > 0 ? `
                                <div class="lesson-tasks-box" id="lesson-step-plan-box">
                                    <h4>⏱️ Plan de Sesión de ${lesson.duration_min || 15} min (marca al completar)</h4>
                                    <div class="lesson-tasks-list">
                                        ${stepPlan.map((st, idx) => `
                                            <label class="lesson-task-item">
                                                <input type="checkbox" class="task-chk" data-step-chk="${idx}">
                                                <div>
                                                    <div class="step-plan-head">
                                                        <span class="badge badge-accent">${st.minutes}</span>
                                                        <strong>${st.title}</strong>
                                                    </div>
                                                    <p class="muted">${st.task}</p>
                                                </div>
                                            </label>
                                        `).join('')}
                                    </div>
                                </div>
                            ` : ''}

                            ${troubleshooting.length > 0 ? `
                                <details class="troubleshooting-box" id="lesson-troubleshooting-box">
                                    <summary>🛠️ ¿Suena mal? Solución rápida (${troubleshooting.length} respuestas)</summary>
                                    <div class="troubleshooting-list">
                                        ${troubleshooting.map((item) => `
                                            <div class="troubleshooting-item">
                                                <strong>❓ ${item.problem}</strong>
                                                <p>✅ ${item.fix}</p>
                                            </div>
                                        `).join('')}
                                    </div>
                                </details>
                            ` : ''}
                        </div>
                    </div>
                </article>

                <article class="card lesson-trainer-card">
                    <div class="panel-header-row">
                        <div>
                            <h3>Entrenador Progresivo con Banda (Bajo + Batería + Guía)</h3>
                            <p class="muted">Completa 2 vueltas limpias en cada escalón hasta tocar al 100% solo con la sección rítmica.</p>
                        </div>
                        <span class="badge badge-accent" id="lbl-coach-turn">🎸 Guitarra Guía + Banda Activa</span>
                    </div>

                    <!-- Escalera de 3 Fases -->
                    <div class="practice-ladder-bar" id="lesson-stages-bar">
                        ${stages.map((st, idx) => `
                            <button type="button" class="ladder-step-btn ${idx === 0 ? 'active' : ''}" data-stage-idx="${idx}">
                                <span class="ladder-step-title">${st.label}</span>
                                <span class="ladder-step-meta">${st.speed_pct}% (${Math.round(lesson.bpm_default * st.speed_pct / 100)} BPM) · ${st.mute_guide ? '🥁 Solo Banda' : '🎸 Con Guía'}</span>
                                <span class="ladder-step-loops" id="stage-loops-${idx}">0 / ${st.goal_loops || 2} vueltas</span>
                            </button>
                        `).join('')}
                    </div>

                    <div class="transport-main-btns lesson-transport-row">
                        <button type="button" class="btn btn-primary" id="btn-lesson-play">▶ Practicar Fase</button>
                        <button type="button" class="btn btn-secondary" id="btn-lesson-stop">■ Detener</button>
                        <label>Velocidad: <strong id="lbl-lesson-spd">${stages[0].speed_pct}%</strong>
                            <input type="range" id="rng-lesson-spd" min="50" max="125" step="5" value="${stages[0].speed_pct}">
                        </label>
                        <select id="sel-lesson-metro" title="Claqueta de subdivisión sincronizada con la batería">
                            <option value="quarters" selected>Claqueta: Pulso Negras</option>
                            <option value="eighths">Claqueta: Subdivisión Corcheas</option>
                            <option value="off">Claqueta: Off (Solo Batería)</option>
                        </select>
                        <label class="toggle-chip" title="Alterna automáticamente: 1 vuelta suena la guitarra guía, 1 vuelta tocas tú solo con bajo y batería">
                            <input type="checkbox" id="chk-lesson-coach"> Entrenador (1 Guía / 1 Solo Banda)
                        </label>
                        <label class="toggle-chip">
                            <input type="checkbox" id="chk-lesson-wait"> Modo Espera (Wait)
                        </label>
                        <button type="button" class="btn btn-accent-outline btn-xs" id="btn-lesson-mic">🎙 Micrófono: Off</button>
                    </div>

                    <div class="wait-banner hidden" id="lesson-wait-banner">
                        <span>⏸ <strong>Modo Espera:</strong> toca <span id="lesson-wait-target">la nota iluminada</span> en tu guitarra (o pulsa el traste en pantalla).</span>
                        <span id="lesson-wait-heard" class="muted">Escuchando...</span>
                    </div>

                    <!-- Tarjeta destacada "El Truco Clave" justo encima del mástil/tablatura -->
                    ${proTrick ? `
                        <div class="pro-trick-highlight-card" id="lesson-pro-trick-card">
                            <div class="pro-trick-head">
                                <span class="badge badge-pivot">💡 EL TRUCO CLAVE · ${proTrick.source_method}</span>
                                ${pivotFingers.length ? `<span class="badge badge-pivot">★ Dedo Pivote (no levantar): ${pivotFingers.join(', ')}</span>` : ''}
                            </div>
                            <h4>${proTrick.title}</h4>
                            <p>${proTrick.body}</p>
                        </div>
                    ` : ''}

                    <div class="live-translator-banner" id="lesson-live-translator">
                        👉 Pulsa <strong>▶ Practicar Fase</strong> o haz clic en cualquier traste del mástil para ver aquí en español qué cuerda y dedo toca en cada instante.
                    </div>

                    ${renderPendulumStrummingBarHtml(strumPattern, pseudoSong.time_signature)}

                    <div id="lesson-tab-mount" class="tablature-mount"></div>
                    <div id="lesson-fret-mount" class="fretboard-mount"></div>

                    <!-- Criterio de Superación justo antes de los botones de autoevaluación -->
                    <div class="pass-criteria-box" id="lesson-pass-criteria">
                        <span class="badge badge-success">🎯 ¿Cuándo pasar a la siguiente clase?</span>
                        <p><strong>Criterio de superación:</strong> ${passCriteria}</p>
                    </div>

                    <div class="lesson-eval-bar">
                        <div>
                            <strong>Evaluar y Guardar Progreso de la Clase</strong>
                            <p class="muted" id="lbl-eval-hint">Registra cómo te salió el ejercicio para programar tu repaso SRS o avanzar a la siguiente clase.</p>
                        </div>
                        <div class="eval-buttons-row">
                            <button type="button" class="btn btn-secondary" data-eval-acc="72">Repasar Mañana (72% · SRS)</button>
                            <button type="button" class="btn btn-primary" data-eval-acc="88">✓ Clase Superada (88% · +50 XP)</button>
                            <button type="button" class="btn btn-success" data-eval-acc="98">★ Dominada Solo Banda (98%)</button>
                        </div>
                    </div>
                </article>

                <article class="card">
                    <h3>Aplica esta Técnica en Canciones Reales (${(lesson.unlocked_songs || []).length})</h3>
                    <p class="muted">Estas canciones del catálogo Indie & Rock ES/EN usan directamente lo trabajado en la Clase #${lesson.order_index}:</p>
                    <div class="unlocked-songs-grid">
                        ${(lesson.unlocked_songs || []).map((s) => `
                            <button type="button" class="unlocked-song-chip" data-open-song="${s.id}">
                                <strong>${s.title}</strong>
                                <span class="muted">${s.artist} · ${s.bpm} BPM · ${s.tuning}</span>
                            </button>
                        `).join('')}
                    </div>
                </article>
            </section>
        `;

        if (isModuleZero) {
            const anatomyByLesson = {
                1: 'selector',
                2: 'trastes',
                3: 'clavijero',
                4: 'puente',
                5: 'trastes',
                6: 'cejuela',
                7: 'pastilla_puente',
                8: 'volumen_tono',
            };
            mountGuitarAnatomyWidget(this.container.querySelector('#lesson-anatomy-mount'), anatomyByLesson[lesson.id] || 'selector');
        }

        await audioEngine.loadSong(pseudoSong, 'standard');
        audioEngine.loopEnabled = true;
        audioEngine.loopStartBar = 1;
        audioEngine.loopEndBar = totalBars;
        audioEngine.setMetronomeMode('quarters');

        const turnBadge = this.container.querySelector('#lbl-coach-turn');
        const spdSlider = this.container.querySelector('#rng-lesson-spd');
        const spdLabel = this.container.querySelector('#lbl-lesson-spd');
        const pendulumBarEl = this.container.querySelector('#lesson-pendulum-bar');

        const applyStage = (idx) => {
            this.activeStageIdx = idx;
            const st = stages[idx];
            audioEngine.setSpeedPct(st.speed_pct);
            if (!audioEngine.coachDropOutEnabled) {
                audioEngine.mixer.setMuted('guitar', Boolean(st.mute_guide));
            }
            spdSlider.value = String(st.speed_pct);
            spdLabel.textContent = `${st.speed_pct}%`;
            this.container.querySelectorAll('[data-stage-idx]').forEach((b) => {
                b.classList.toggle('active', Number(b.dataset.stageIdx) === idx);
            });
            turnBadge.textContent = st.mute_guide
                ? '🥁 Fase Solo Banda (Tu guitarra lleva el protagonismo)'
                : '🎸 Guitarra Guía + Bajo y Batería';
        };
        applyStage(0);

        this.fretboard = new FretboardView(this.container.querySelector('#lesson-fret-mount'), {
            onNoteClick: async (str, fret) => {
                await audioEngine.ensureContext(true);
                const midi = getStringFretMidi(str, fret, pseudoSong.tuning, 0, 0);
                audioEngine.guitarSynth.triggerNote(midi, audioEngine.ctx.currentTime, 0.75, 'normal', audioEngine.a4Hz);
                if (audioEngine.isWaitingForNote && audioEngine.waitingEvent) {
                    const hit = (audioEngine.waitingEvent.notes || []).some((n) => n.string === str && n.fret === fret);
                    if (hit) audioEngine.resolveWaitingEvent(true);
                }
            },
        });
        this.fretboard.configure({
            leftHanded: Boolean(user.left_handed_mode),
            tuning: pseudoSong.tuning,
            scaleOverlay: ex.scale_overlay || null,
            pivotFingers,
        });
        this.tablature = new TablatureView(this.container.querySelector('#lesson-tab-mount'));

        const translatorEl = this.container.querySelector('#lesson-live-translator');
        const updateLiveTranslator = (beat, events) => {
            if (!translatorEl) return;
            const curEv = events.find((ev) => beat >= ev.startBeat && beat < ev.endBeat) || events[0] || null;
            translatorEl.textContent = translateEventToPlainSpanish(curEv);
        };

        const drawStatic = () => {
            const evs = audioEngine.getActiveEvents();
            const frame = {
                currentBeat: audioEngine.currentBeat,
                beatDurationSec: audioEngine.getBeatDurationSec(),
                beatsPerBar: audioEngine.beatsPerBar,
                totalBeats: audioEngine.totalBeats,
                events: evs,
                strumPattern,
                loopEnabled: true,
                loopStartBar: 1,
                loopEndBar: totalBars,
                isWaiting: audioEngine.isWaitingForNote,
                waitingEvent: audioEngine.waitingEvent,
            };
            this.fretboard.renderFrame(frame);
            this.tablature.renderFrame(frame);
            updateLiveTranslator(audioEngine.currentBeat, evs);
            updatePendulumStrummingBarDom(pendulumBarEl, audioEngine.currentBeat, audioEngine.beatsPerBar, strumPattern.length);
        };
        drawStatic();

        audioEngine.callbacks.onFrame = (frameData) => {
            const evs = audioEngine.getActiveEvents();
            const full = {
                ...frameData,
                events: evs,
                strumPattern,
                loopEnabled: true,
                loopStartBar: 1,
                loopEndBar: totalBars,
            };
            this.fretboard.renderFrame(full);
            this.tablature.renderFrame(full);
            updateLiveTranslator(frameData.currentBeat, evs);
            updatePendulumStrummingBarDom(pendulumBarEl, frameData.currentBeat, frameData.beatsPerBar, strumPattern.length);
        };

        const helpBtn = this.container.querySelector('#btn-toggle-lesson-help');
        const helpMount = this.container.querySelector('#lesson-inline-help-mount');
        let helpMounted = false;
        if (helpBtn && helpMount) {
            helpBtn.addEventListener('click', () => {
                helpMount.classList.toggle('hidden');
                if (!helpMounted) {
                    helpMounted = true;
                    mountZeroBeginnerGuide(helpMount, async (str, fret) => {
                        await audioEngine.ensureContext(true);
                        const midi = getStringFretMidi(str, fret, pseudoSong.tuning, 0, 0);
                        audioEngine.guitarSynth.triggerNote(midi, audioEngine.ctx.currentTime, 0.9, 'normal', audioEngine.a4Hz);
                    });
                }
            });
        }

        audioEngine.callbacks.onWaitStateChange = (isWaiting, event) => {
            const banner = this.container.querySelector('#lesson-wait-banner');
            const target = this.container.querySelector('#lesson-wait-target');
            if (!banner) return;
            if (isWaiting && event) {
                banner.classList.remove('hidden');
                target.textContent = event.chord
                    ? `el acorde ${event.chord}`
                    : `Cuerda ${event.notes?.[0]?.string} Traste ${event.notes?.[0]?.fret}`;
            } else {
                banner.classList.add('hidden');
            }
        };

        audioEngine.callbacks.onLoopComplete = (info) => {
            this.stageLoopsCompleted[this.activeStageIdx] += 1;
            const goal = stages[this.activeStageIdx].goal_loops || 2;
            const loopEl = this.container.querySelector(`#stage-loops-${this.activeStageIdx}`);
            if (loopEl) {
                loopEl.textContent = `${this.stageLoopsCompleted[this.activeStageIdx]} / ${goal} vueltas ✓`;
            }

            if (audioEngine.coachDropOutEnabled) {
                turnBadge.textContent = info.coachSoloTurn
                    ? '🔥 ¡TU TURNO SOLO CON BANDA! (Guía silenciada)'
                    : '🎸 Vuelta con Guitarra Guía (Escucha y clava el pulso)';
            } else if (this.stageLoopsCompleted[this.activeStageIdx] === goal && this.activeStageIdx < stages.length - 1) {
                applyStage(this.activeStageIdx + 1);
            }
        };

        const playBtn = this.container.querySelector('#btn-lesson-play');
        playBtn.addEventListener('click', async () => {
            if (audioEngine.isPlaying) {
                audioEngine.pause();
                playBtn.textContent = '▶ Practicar Fase';
            } else {
                await audioEngine.start();
                playBtn.textContent = '⏸ Pausar';
            }
        });

        this.container.querySelector('#btn-lesson-stop').addEventListener('click', () => {
            audioEngine.stop();
            playBtn.textContent = '▶ Practicar Fase';
            drawStatic();
        });

        this.container.querySelectorAll('[data-stage-idx]').forEach((btn) => {
            btn.addEventListener('click', () => applyStage(Number(btn.dataset.stageIdx)));
        });

        spdSlider.addEventListener('input', (e) => {
            const v = Number(e.target.value);
            audioEngine.setSpeedPct(v);
            spdLabel.textContent = `${v}%`;
        });

        this.container.querySelector('#sel-lesson-metro').addEventListener('change', (e) => {
            audioEngine.setMetronomeMode(e.target.value);
        });

        this.container.querySelector('#chk-lesson-coach').addEventListener('change', (e) => {
            const on = e.target.checked;
            audioEngine.setCoachDropOut(on);
            if (on) {
                audioEngine.mixer.setMuted('guitar', false);
                turnBadge.textContent = '🎸 Entrenador Alterno: Vuelta 1 con Guía → Vuelta 2 Solo Banda';
            } else {
                applyStage(this.activeStageIdx);
            }
        });

        this.container.querySelector('#chk-lesson-wait').addEventListener('change', (e) => {
            audioEngine.waitModeEnabled = e.target.checked;
            if (!e.target.checked && audioEngine.isWaitingForNote) {
                audioEngine.resolveWaitingEvent(true);
            }
        });

        const micBtn = this.container.querySelector('#btn-lesson-mic');
        micBtn.addEventListener('click', async () => {
            if (this.unsubscribeMic) {
                this.unsubscribeMic();
                this.unsubscribeMic = null;
                micBtn.textContent = '🎙 Micrófono: Off';
                micBtn.classList.remove('active');
                return;
            }
            try {
                await micInput.start();
                micBtn.textContent = '🎙 Micrófono: Activo';
                micBtn.classList.add('active');
                this.unsubscribeMic = micInput.subscribe((data) => this.evaluateLessonMic(data, pseudoSong.tuning));
            } catch (err) {
                alert(err.message);
            }
        });

        this.container.querySelectorAll('[data-eval-acc]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const accuracy = Number(btn.dataset.evalAcc);
                const elapsedSec = Math.max(60, Math.round((Date.now() - this.lessonOpenedAtMs) / 1000));
                const res = await apiClient.saveLessonProgress(lesson.id, { accuracy, duration_seconds: elapsedSec });
                if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();
                const hint = this.container.querySelector('#lbl-eval-hint');
                if (accuracy < 80) {
                    hint.textContent = `Añadida a tu cola de Repaso Espaciado (SRS) para mañana · +${res.xp_gained} XP.`;
                } else if (lesson.id < totalLessons) {
                    hint.innerHTML = `¡Clase #${lesson.order_index} registrada (${accuracy}%)! <strong>+${res.xp_gained} XP</strong> · Ya puedes avanzar a la Clase #${lesson.id + 1} o tocar una canción desbloqueada.`;
                } else {
                    hint.textContent = `¡Has completado la Clase #${totalLessons} (${accuracy}%)! +${res.xp_gained} XP.`;
                }
            });
        });

        this.container.querySelector('#btn-back-academy').addEventListener('click', () => this.mount(null));
        const prevBtn = this.container.querySelector('#btn-prev-lesson');
        if (prevBtn) prevBtn.addEventListener('click', () => this.openLesson(lesson.id - 1));
        const nextBtn = this.container.querySelector('#btn-next-lesson');
        if (nextBtn) nextBtn.addEventListener('click', () => this.openLesson(lesson.id + 1));

        this.container.querySelectorAll('[data-open-song]').forEach((btn) => {
            btn.addEventListener('click', () => {
                if (this.hooks.onOpenSong) this.hooks.onOpenSong(Number(btn.dataset.openSong));
            });
        });
    }

    /**
     * Valida en tiempo real la nota o acorde captado por el micrófono durante el ejercicio de clase.
     *
     * @param {{pitchInfo: object|null, chroma: number[]}} data Frame DSP del micrófono.
     * @param {string} tuning Afinación activa del ejercicio.
     */
    evaluateLessonMic(data, tuning) {
        if (!audioEngine.isWaitingForNote || !audioEngine.waitingEvent) return;
        const heard = this.container.querySelector('#lesson-wait-heard');
        if (heard && data.pitchInfo) heard.textContent = `Oído: ${data.pitchInfo.label}`;

        const ev = audioEngine.waitingEvent;
        const notes = ev.notes || [];
        if (notes.length === 0) return;
        const expectedMidis = notes.map((n) => getStringFretMidi(n.string, n.fret, tuning, 0, 0));

        let matched = false;
        if (notes.length === 1 && data.pitchInfo) {
            const tolerance = apiClient.currentUser?.wait_tolerance_cents || 35;
            const diffCents = Math.abs((data.pitchInfo.midi - expectedMidis[0]) * 100 + data.pitchInfo.cents);
            matched = diffCents <= tolerance;
        } else {
            const res = matchChordSpectrum(data.chroma, ev.chord || null, expectedMidis);
            matched = res.matched;
        }

        if (matched) {
            audioEngine.resolveWaitingEvent(true);
        }
    }
}
```

### `public_html/js/ui/changes_view.js`

```js
/**
 * Entrenador de Cambios en 1 Minuto (One-Minute Changes) estilo JustinGuitar & Fender Play:
 * - Diagramas SVG lado a lado con halo dorado automático en Dedos Pivote (Anchor / Guide Fingers)
 * - Modo "Air Changes": pulso lento guiado para formar el acorde en el aire y caer a tiempo en el beat 1
 * - Detección automática por micrófono (Chromagrama) o modo manual/Espacio, gráfica histórica SVG y récords
 */

import { CHORD_LIBRARY, CURATED_CHANGE_PAIRS, findPivotFingers, resolveChordDefinition } from '../config/chords.js';
import { audioEngine } from '../audio/audio_engine.js';
import { micInput } from '../dsp/mic_input.js';
import { matchChordSpectrum } from '../dsp/chord_hpcp.js';
import { apiClient } from '../store/api_client.js';

/**
 * Genera un diagrama SVG vertical de un acorde resaltando los dedos pivote con halo dorado.
 *
 * @param {string} chordName Nombre del acorde dentro de CHORD_LIBRARY.
 * @param {boolean} leftHanded True para invertir orden de cuerdas en modo zurdos.
 * @param {number[]} pivotFingerNums Lista de dedos (1..4) que actúan como pivote en este par.
 * @returns {string} SVG completo del diagrama.
 */
export function renderChordDiagramSvg(chordName, leftHanded = false, pivotFingerNums = []) {
    const chord = resolveChordDefinition(chordName) || CHORD_LIBRARY.Em;
    const minFret = Math.max(1, Math.min(...chord.frets.filter((f) => f > 0), 1));
    const startFret = minFret > 2 ? minFret : 1;

    const w = 158;
    const h = 188;
    const padX = 28;
    const padY = 34;
    const gridW = 102;
    const gridH = 115;
    const colGap = gridW / 5;
    const rowGap = gridH / 4;

    let svg = `<svg viewBox="0 0 ${w} ${h}" class="chord-diagram-svg" aria-label="Acorde ${chordName}">`;
    svg += `<text x="${w / 2}" y="16" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="800">${chordName}</text>`;

    // Trastes horizontales
    for (let r = 0; r <= 4; r++) {
        const y = padY + r * rowGap;
        svg += `<line x1="${padX}" y1="${y}" x2="${padX + gridW}" y2="${y}" stroke="${r === 0 && startFret === 1 ? '#f8fafc' : '#64748b'}" stroke-width="${r === 0 && startFret === 1 ? 4 : 1.5}"/>`;
    }

    // 6 cuerdas verticales
    let hasPivotShown = false;
    for (let i = 0; i < 6; i++) {
        const visualCol = leftHanded ? 5 - i : i;
        const x = padX + visualCol * colGap;
        svg += `<line x1="${x}" y1="${padY}" x2="${x}" y2="${padY + gridH}" stroke="#94a3b8" stroke-width="${1.8 - i * 0.15}"/>`;

        const fret = chord.frets[i];
        const finger = chord.fingers[i];
        if (fret === -1) {
            svg += `<text x="${x}" y="${padY - 7}" text-anchor="middle" fill="#ef4444" font-size="11" font-weight="700">✕</text>`;
        } else if (fret === 0) {
            svg += `<circle cx="${x}" cy="${padY - 10}" r="4.5" fill="none" stroke="#38bdf8" stroke-width="2"/>`;
        } else {
            const relRow = fret - startFret + 0.5;
            const cy = padY + relRow * rowGap;
            const colors = { 1: '#3B82F6', 2: '#22C55E', 3: '#F97316', 4: '#A855F7' };
            const isPivot = finger > 0 && pivotFingerNums.includes(finger);
            if (isPivot) {
                hasPivotShown = true;
                svg += `<circle cx="${x}" cy="${cy}" r="12.5" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="3 2"/>`;
            }
            svg += `<circle cx="${x}" cy="${cy}" r="8.5" fill="${colors[finger] || '#3B82F6'}" stroke="${isPivot ? '#fef08a' : 'none'}" stroke-width="${isPivot ? 2 : 0}"/>`;
            svg += `<text x="${x}" y="${cy + 3.5}" text-anchor="middle" fill="#0b0f17" font-size="10" font-weight="800">${finger || ''}</text>`;
        }
    }

    if (startFret > 1) {
        svg += `<text x="9" y="${padY + rowGap * 0.6}" fill="#fbbf24" font-size="11" font-weight="700">${startFret}fr</text>`;
    }
    if (hasPivotShown) {
        svg += `<text x="${w / 2}" y="${h - 8}" text-anchor="middle" fill="#fbbf24" font-size="9.5" font-weight="800">★ Dedo Pivote (no levantar)</text>`;
    }
    svg += `</svg>`;
    return svg;
}

export class ChangesView {
    /**
     * Inicializa el Entrenador de Cambios en 1 Minuto.
     *
     * @param {HTMLElement} container Contenedor HTML.
     * @param {{onUserUpdated: Function}} hooks Callbacks globales.
     */
    constructor(container, hooks = {}) {
        this.container = container;
        this.hooks = hooks;
        this.chordA = 'Am';
        this.chordB = 'C';
        this.timeLeft = 60;
        this.count = 0;
        this.isRunning = false;
        this.timerId = null;
        this.mode = 'manual';
        this.expectedTarget = 'A';
        this.unsubscribeMic = null;
        this.lastSwitchMs = 0;
        this.keyListener = null;

        // Estado del Modo Air Changes (pulso lento guiado)
        this.airChangesEnabled = false;
        this.airChangesBpm = 56;
        this.airTimerId = null;
        this.airBeatIndex = 0;
    }

    /**
     * Monta la vista y carga el historial de marcas personales.
     */
    async mount() {
        this.unmount();
        this.render();
        await this.loadHistory();
    }

    /**
     * Detiene temporizadores, pulso Air Changes y micrófono al abandonar la vista.
     */
    unmount() {
        clearInterval(this.timerId);
        this.stopAirChangesLoop();
        this.isRunning = false;
        if (this.unsubscribeMic) {
            this.unsubscribeMic();
            this.unsubscribeMic = null;
        }
        if (this.keyListener) {
            window.removeEventListener('keydown', this.keyListener);
            this.keyListener = null;
        }
    }

    /**
     * Dibuja los selectores, diagramas con halo dorado en dedos pivote, Modo Air Changes y gráfica histórica.
     */
    render() {
        const chordOpts = Object.keys(CHORD_LIBRARY).map((c) => `<option value="${c}">${c}</option>`).join('');
        const user = apiClient.currentUser || {};
        const leftHanded = Boolean(user.left_handed_mode);
        const pivots = findPivotFingers(this.chordA, this.chordB);
        const pivotNums = pivots.map((p) => p.finger);

        this.container.innerHTML = `
            <section class="changes-shell">
                <header class="section-header">
                    <div>
                        <h2>Entrenador de Cambios en 1 Minuto</h2>
                        <p class="muted">Meta sólida: 30 cambios/min · Meta dominada: 60+ cambios/min · Halo dorado = Dedo Pivote</p>
                    </div>
                </header>

                <div class="card curated-pairs-row">
                    ${CURATED_CHANGE_PAIRS.map((p) => `<button type="button" class="btn btn-xs btn-secondary" data-pair-a="${p.a}" data-pair-b="${p.b}">${p.a} ↔ ${p.b}</button>`).join('')}
                </div>

                <div class="card changes-arena">
                    <div class="changes-selectors">
                        <label>Acorde A <select id="sel-chord-a">${chordOpts}</select></label>
                        <label>Acorde B <select id="sel-chord-b">${chordOpts}</select></label>
                        <label>Modo de Conteo
                            <select id="sel-change-mode">
                                <option value="manual">Manual / Barra Espaciadora</option>
                                <option value="mic">Automático por Micrófono (Chromagrama)</option>
                            </select>
                        </label>
                        <label class="toggle-chip" title="Pulso lento guiado: levanta la mano, forma el acorde en el aire y cae limpio en el tiempo 1">
                            <input type="checkbox" id="chk-air-changes" ${this.airChangesEnabled ? 'checked' : ''}> Modo Air Changes
                        </label>
                        <label id="air-bpm-wrap" class="${this.airChangesEnabled ? '' : 'hidden'}">
                            Pulso Air: <strong id="lbl-air-bpm">${this.airChangesBpm} BPM</strong>
                            <input type="range" id="rng-air-bpm" min="40" max="80" step="4" value="${this.airChangesBpm}">
                        </label>
                    </div>

                    <div id="pivot-badge-row" class="pivot-badge-row"></div>
                    <p class="muted" id="pair-hint-text"></p>

                    <div class="air-changes-banner ${this.airChangesEnabled ? '' : 'hidden'}" id="air-changes-banner">
                        <span class="badge badge-warn" id="air-beat-pill">Pulso 1 / 4</span>
                        <strong id="air-cue-text">Pulsa "Iniciar Air Changes" para practicar caídas limpias en bloque sobre el tiempo 1.</strong>
                        <button type="button" class="btn btn-xs btn-primary" id="btn-toggle-air-loop">▶ Iniciar Air Changes</button>
                    </div>

                    <div class="changes-diagrams-row">
                        <div class="diagram-box active-target" id="box-chord-a">${renderChordDiagramSvg(this.chordA, leftHanded, pivotNums)}</div>
                        <div class="changes-counter-core">
                            <div class="timer-circle" id="lbl-timer">60s</div>
                            <div class="counter-big" id="lbl-count">0</div>
                            <span class="muted">cambios limpios</span>
                            <div class="changes-btns">
                                <button type="button" class="btn btn-primary" id="btn-start-1min">▶ Iniciar 60s</button>
                                <button type="button" class="btn btn-secondary" id="btn-tap-change" disabled>+1 Cambio (Espacio)</button>
                            </div>
                        </div>
                        <div class="diagram-box" id="box-chord-b">${renderChordDiagramSvg(this.chordB, leftHanded, pivotNums)}</div>
                    </div>
                </div>

                <div class="card">
                    <h3>Evolución Histórica y Récord Personal</h3>
                    <div id="changes-chart-mount" class="changes-chart-mount"></div>
                    <div id="changes-history-list" class="changes-history-list"></div>
                </div>
            </section>
        `;

        this.container.querySelector('#sel-chord-a').value = this.chordA;
        this.container.querySelector('#sel-chord-b').value = this.chordB;
        this.updatePairHintAndPivots();
        this.bindEvents();
    }

    /**
     * Actualiza la pista pedagógica y las etiquetas doradas de Dedos Pivote detectados automáticamente.
     */
    updatePairHintAndPivots() {
        const pivots = findPivotFingers(this.chordA, this.chordB);
        const pivotRow = this.container.querySelector('#pivot-badge-row');
        if (pivotRow) {
            if (pivots.length > 0) {
                pivotRow.innerHTML = pivots.map((p) => `
                    <span class="badge badge-pivot">
                        ★ ${p.type === 'anchor'
                            ? `Dedo Pivote (no levantar) · Dedo #${p.finger} fijo en cuerda ${p.stringA} traste ${p.fretA}`
                            : `Dedo Pivote/Guía #${p.finger} (desliza en traste ${p.fretA})`}
                    </span>
                `).join('');
            } else {
                pivotRow.innerHTML = '<span class="badge">Sin dedo fijo común: usa Modo Air Changes para caer en bloque</span>';
            }
        }

        const pair = CURATED_CHANGE_PAIRS.find(
            (p) => (p.a === this.chordA && p.b === this.chordB) || (p.a === this.chordB && p.b === this.chordA)
        );
        const el = this.container.querySelector('#pair-hint-text');
        if (el) {
            el.textContent = pair ? `Consejo de pivote: ${pair.hint}` : 'Alterna limpiamente asegurando que todas las cuerdas del acorde suenen claras.';
        }
    }

    /**
     * Inicia o detiene el pulso lento del Modo Air Changes (Beats 2-4 en el aire, Beat 1 caída a tiempo).
     */
    async startAirChangesLoop() {
        this.stopAirChangesLoop();
        await audioEngine.ensureContext(true);
        this.airBeatIndex = 0;
        this.expectedTarget = 'A';

        const tick = () => {
            const beatInBar = (this.airBeatIndex % 4) + 1;
            const targetChord = this.expectedTarget === 'A' ? this.chordA : this.chordB;
            const nextChord = this.expectedTarget === 'A' ? this.chordB : this.chordA;

            if (audioEngine.rhythmSynth) {
                audioEngine.rhythmSynth.triggerSubdivisionClick(
                    audioEngine.ctx.currentTime + 0.01,
                    beatInBar === 1 ? 'downbeat' : 'beat'
                );
            }

            const pill = this.container.querySelector('#air-beat-pill');
            const cue = this.container.querySelector('#air-cue-text');
            if (pill) pill.textContent = `Pulso ${beatInBar} / 4`;

            if (beatInBar === 1) {
                if (cue) cue.textContent = `🎸 Pulso 1: ¡CAE A TIEMPO sobre ${targetChord} y rasguea limpio!`;
                this.container.querySelector('#box-chord-a')?.classList.toggle('active-target', this.expectedTarget === 'A');
                this.container.querySelector('#box-chord-b')?.classList.toggle('active-target', this.expectedTarget === 'B');
            } else if (beatInBar === 2) {
                if (cue) cue.textContent = `✋ Pulso 2: Levanta todos los dedos del mástil y suelta tensión...`;
            } else if (beatInBar === 3) {
                if (cue) cue.textContent = `🖐 Pulso 3: Forma ${nextChord} EN EL AIRE antes de tocar las cuerdas...`;
            } else {
                if (cue) cue.textContent = `🎯 Pulso 4: ¡Preparado para caer a tiempo en ${nextChord} sobre el Pulso 1!`;
                this.expectedTarget = this.expectedTarget === 'A' ? 'B' : 'A';
            }

            this.airBeatIndex += 1;
        };

        tick();
        const intervalMs = Math.round((60 / this.airChangesBpm) * 1000);
        this.airTimerId = setInterval(tick, intervalMs);
        const btn = this.container.querySelector('#btn-toggle-air-loop');
        if (btn) btn.textContent = '■ Detener Air Changes';
    }

    /**
     * Detiene el bucle de pulso guiado Air Changes.
     */
    stopAirChangesLoop() {
        if (this.airTimerId) {
            clearInterval(this.airTimerId);
            this.airTimerId = null;
        }
        const btn = this.container.querySelector('#btn-toggle-air-loop');
        if (btn) btn.textContent = '▶ Iniciar Air Changes';
    }

    /**
     * Conecta los controles de pares, cronómetro, Air Changes, teclado y detección automática.
     */
    bindEvents() {
        const leftHanded = Boolean(apiClient.currentUser?.left_handed_mode);

        const refreshDiagrams = () => {
            this.chordA = this.container.querySelector('#sel-chord-a').value;
            this.chordB = this.container.querySelector('#sel-chord-b').value;
            const pivotNums = findPivotFingers(this.chordA, this.chordB).map((p) => p.finger);
            this.container.querySelector('#box-chord-a').innerHTML = renderChordDiagramSvg(this.chordA, leftHanded, pivotNums);
            this.container.querySelector('#box-chord-b').innerHTML = renderChordDiagramSvg(this.chordB, leftHanded, pivotNums);
            this.updatePairHintAndPivots();
            this.loadHistory();
        };

        this.container.querySelector('#sel-chord-a').addEventListener('change', refreshDiagrams);
        this.container.querySelector('#sel-chord-b').addEventListener('change', refreshDiagrams);
        this.container.querySelector('#sel-change-mode').addEventListener('change', (e) => {
            this.mode = e.target.value;
        });

        this.container.querySelector('#chk-air-changes').addEventListener('change', (e) => {
            this.airChangesEnabled = e.target.checked;
            this.container.querySelector('#air-changes-banner').classList.toggle('hidden', !this.airChangesEnabled);
            this.container.querySelector('#air-bpm-wrap').classList.toggle('hidden', !this.airChangesEnabled);
            if (!this.airChangesEnabled) this.stopAirChangesLoop();
        });

        this.container.querySelector('#rng-air-bpm').addEventListener('input', (e) => {
            this.airChangesBpm = Number(e.target.value);
            this.container.querySelector('#lbl-air-bpm').textContent = `${this.airChangesBpm} BPM`;
            if (this.airTimerId) this.startAirChangesLoop();
        });

        this.container.querySelector('#btn-toggle-air-loop').addEventListener('click', () => {
            if (this.airTimerId) this.stopAirChangesLoop();
            else this.startAirChangesLoop();
        });

        this.container.querySelectorAll('[data-pair-a]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.container.querySelector('#sel-chord-a').value = btn.dataset.pairA;
                this.container.querySelector('#sel-chord-b').value = btn.dataset.pairB;
                refreshDiagrams();
            });
        });

        this.container.querySelector('#btn-start-1min').addEventListener('click', () => this.startSession());
        this.container.querySelector('#btn-tap-change').addEventListener('click', () => this.incrementChange());

        this.keyListener = (e) => {
            if (e.code === 'Space' && this.isRunning && this.mode === 'manual') {
                e.preventDefault();
                this.incrementChange();
            }
        };
        window.addEventListener('keydown', this.keyListener);
    }

    /**
     * Inicia una ronda de 60 segundos, activando micrófono si el usuario eligió modo automático.
     */
    async startSession() {
        if (this.chordA === this.chordB) {
            alert('Elige dos acordes diferentes para practicar el cambio.');
            return;
        }
        clearInterval(this.timerId);
        this.stopAirChangesLoop();
        this.timeLeft = 60;
        this.count = 0;
        this.expectedTarget = 'A';
        this.isRunning = true;

        this.container.querySelector('#lbl-count').textContent = '0';
        this.container.querySelector('#lbl-timer').textContent = '60s';
        this.container.querySelector('#btn-tap-change').disabled = false;
        this.container.querySelector('#btn-start-1min').disabled = true;

        if (this.mode === 'mic') {
            try {
                await micInput.start();
                this.unsubscribeMic = micInput.subscribe((data) => {
                    if (!this.isRunning || data.rms < 0.015) return;
                    const now = performance.now();
                    if (now - this.lastSwitchMs < 350) return;

                    const targetChord = this.expectedTarget === 'A' ? this.chordA : this.chordB;
                    const match = matchChordSpectrum(data.chroma, targetChord);
                    if (match.matched) {
                        this.lastSwitchMs = now;
                        this.incrementChange();
                    }
                });
            } catch (err) {
                alert(`No se pudo activar el micrófono: ${err.message}. Se usará modo manual.`);
                this.mode = 'manual';
            }
        }

        this.timerId = setInterval(() => {
            this.timeLeft -= 1;
            const timerEl = this.container.querySelector('#lbl-timer');
            if (timerEl) timerEl.textContent = `${this.timeLeft}s`;
            if (this.timeLeft <= 0) {
                this.finishSession();
            }
        }, 1000);
    }

    /**
     * Incrementa el contador de cambios y alterna el acorde objetivo iluminado.
     */
    incrementChange() {
        if (!this.isRunning) return;
        this.count += 1;
        this.expectedTarget = this.expectedTarget === 'A' ? 'B' : 'A';
        this.container.querySelector('#lbl-count').textContent = String(this.count);
        this.container.querySelector('#box-chord-a').classList.toggle('active-target', this.expectedTarget === 'A');
        this.container.querySelector('#box-chord-b').classList.toggle('active-target', this.expectedTarget === 'B');
    }

    /**
     * Finaliza el minuto, guarda la marca en base de datos/LocalStore y recarga la gráfica.
     */
    async finishSession() {
        clearInterval(this.timerId);
        this.isRunning = false;
        if (this.unsubscribeMic) {
            this.unsubscribeMic();
            this.unsubscribeMic = null;
        }
        this.container.querySelector('#btn-tap-change').disabled = true;
        this.container.querySelector('#btn-start-1min').disabled = false;

        const res = await apiClient.saveChordChange({
            chord_a: this.chordA,
            chord_b: this.chordB,
            changes_per_minute: this.count,
            detection_mode: this.mode,
        });
        if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();
        await this.loadHistory();
        const msg = res.is_new_pr
            ? `¡Nuevo récord personal: ${this.count} cambios/min! (+${res.xp_gained} XP)`
            : `Sesión guardada: ${this.count} cambios/min (+${res.xp_gained} XP)`;
        this.container.querySelector('#pair-hint-text').textContent = msg;
    }

    /**
     * Carga historial y dibuja una gráfica SVG de evolución para el par actual.
     */
    async loadHistory() {
        const data = await apiClient.getChordChanges(this.chordA, this.chordB);
        const chartMount = this.container.querySelector('#changes-chart-mount');
        const listMount = this.container.querySelector('#changes-history-list');
        const recs = [...data.records].reverse();

        if (recs.length === 0) {
            chartMount.innerHTML = '<p class="muted">Aún no hay registros para este par de acordes.</p>';
            listMount.innerHTML = '';
            return;
        }

        const w = 520;
        const h = 130;
        const maxVal = Math.max(60, ...recs.map((r) => r.changes_per_minute));
        const points = recs.map((r, idx) => {
            const x = recs.length === 1 ? w / 2 : 24 + (idx / (recs.length - 1)) * (w - 48);
            const y = h - 20 - (r.changes_per_minute / maxVal) * (h - 36);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
        }).join(' ');

        chartMount.innerHTML = `
            <svg viewBox="0 0 ${w} ${h}" class="history-svg">
                <line x1="20" y1="${h - 20 - (30 / maxVal) * (h - 36)}" x2="${w - 20}" y2="${h - 20 - (30 / maxVal) * (h - 36)}" stroke="#22c55e" stroke-dasharray="4 4" opacity="0.5"/>
                <polyline fill="none" stroke="#38bdf8" stroke-width="3" points="${points}"/>
                ${recs.map((r, idx) => {
                    const x = recs.length === 1 ? w / 2 : 24 + (idx / (recs.length - 1)) * (w - 48);
                    const y = h - 20 - (r.changes_per_minute / maxVal) * (h - 36);
                    return `<circle cx="${x}" cy="${y}" r="4.5" fill="#f8fafc" stroke="#38bdf8" stroke-width="2"><title>${r.changes_per_minute} cpm</title></circle>`;
                }).join('')}
            </svg>
        `;

        listMount.innerHTML = data.records.slice(0, 6).map((r) => `
            <span class="badge">${r.changes_per_minute} cpm (${r.detection_mode})</span>
        `).join('');
    }
}
```

### `public_html/js/ui/dashboard_view.js`

```js
/**
 * Panel Principal (Dashboard): muestra estadísticas de XP, Nivel, Racha,
 * cola de Repetición Espaciada (SRS), ajustes de perfil (zurdos, calibración A4/latencia)
 * y acceso opcional a cuenta de servidor PHP.
 */

import { apiClient } from '../store/api_client.js';
import { SEED_MODULES, SEED_LESSONS } from '../store/catalog_seed.js';
import { TUNINGS } from '../config/tunings.js';

export class DashboardView {
    /**
     * Inicializa el Dashboard.
     *
     * @param {HTMLElement} container Contenedor destino.
     * @param {{onNavigate: Function, onUserUpdated: Function}} hooks Callbacks globales.
     */
    constructor(container, hooks = {}) {
        this.container = container;
        this.hooks = hooks;
    }

    /**
     * Carga estadísticas del servidor o almacenamiento local y renderiza el panel.
     */
    async mount() {
        const stats = await apiClient.getDashboardStats();
        this.render(stats);
    }

    /**
     * Limpia recursos si fuera necesario al cambiar de pantalla.
     */
    unmount() {}

    /**
     * Dibuja tarjetas de métricas, accesos rápidos, cola SRS y formulario de preferencias/cuenta.
     *
     * @param {object} data Datos de resumen y usuario.
     */
    render(data) {
        const u = data.user || apiClient.currentUser;
        const totalLessons = SEED_LESSONS.length;
        const totalModules = SEED_MODULES.length;
        const s = data.summary || { lessons_completed: 0, lessons_total: totalLessons, songs_practiced: 0, songs_total: 200, total_practice_minutes: 0, due_srs_count: 0 };
        const lessonsTotalDisplay = Math.max(totalLessons, Number(s.lessons_total) || totalLessons);
        const tuningOpts = Object.keys(TUNINGS).map((t) => `<option value="${t}" ${u.preferred_tuning === t ? 'selected' : ''}>${t}</option>`).join('');
        const isServerAuth = apiClient.isServerAuthenticated();

        this.container.innerHTML = `
            <section class="dashboard-shell">
                <article class="card hero-banner">
                    <div>
                        <span class="badge badge-accent">${apiClient.backendAvailable ? (isServerAuth ? 'Sincronizado MySQL' : 'Servidor conectado (Invitado)') : 'Modo Autónomo Local (HTML/JS/CSS)'}</span>
                        <h1>Hola, ${u.display_name}</h1>
                        <p class="muted">Nivel ${u.level} · ${u.xp} XP acumulados · Racha actual: <strong>${u.streak_days} días</strong></p>
                    </div>
                    <div class="hero-actions">
                        <button type="button" class="btn btn-primary" data-nav="routine">▶ Rutina de Hoy (${u.daily_goal_minutes}m)</button>
                        <button type="button" class="btn btn-secondary" data-nav="academy">Explorar ${totalLessons} Lecciones</button>
                        <button type="button" class="btn btn-secondary" data-nav="songs">Catálogo 200 Canciones</button>
                    </div>
                </article>

                <div class="kpi-grid">
                    <article class="card kpi-card">
                        <span class="muted">Currículo Completado</span>
                        <strong>${s.lessons_completed} / ${lessonsTotalDisplay}</strong>
                        <small class="muted">${totalModules} Módulos de 0 a Avanzado</small>
                    </article>
                    <article class="card kpi-card">
                        <span class="muted">Repertorio Practicado</span>
                        <strong>${s.songs_practiced} / ${s.songs_total}</strong>
                        <small class="muted">Rock · Indie UK · Indie ES</small>
                    </article>
                    <article class="card kpi-card">
                        <span class="muted">Tiempo Total</span>
                        <strong>${s.total_practice_minutes} min</strong>
                        <small class="muted">Práctica enfocada</small>
                    </article>
                    <article class="card kpi-card">
                        <span class="muted">Repasos SRS Pendientes</span>
                        <strong>${s.due_srs_count}</strong>
                        <small class="muted">Compases y cambios débiles</small>
                    </article>
                </div>

                <div class="dashboard-two-col">
                    <article class="card">
                        <h3>Preferencias de Guitarra y Calibración</h3>
                        <form id="profile-settings-form" class="settings-form">
                            <label>
                                <span>Nombre visible</span>
                                <input type="text" id="prof-name" value="${u.display_name}">
                            </label>
                            <label class="toggle-chip">
                                <input type="checkbox" id="prof-lefthand" ${u.left_handed_mode ? 'checked' : ''}> Modo Zurdos (invertir mástil y diagramas)
                            </label>
                            <label>
                                <span>Meta diaria (min)</span>
                                <select id="prof-goal">
                                    ${[10, 15, 20, 30, 45].map((m) => `<option value="${m}" ${Number(u.daily_goal_minutes) === m ? 'selected' : ''}>${m} minutos${m === 15 ? ' (Hábito recomendado)' : ''}</option>`).join('')}
                                </select>
                            </label>
                            <label>
                                <span>Afinación predeterminada</span>
                                <select id="prof-tuning">${tuningOpts}</select>
                            </label>
                            <label>
                                <span>Calibración A4 (Hz)</span>
                                <input type="number" id="prof-a4" min="430" max="450" value="${u.tuner_a4_hz || 440}">
                            </label>
                            <label>
                                <span>Compensación latencia audio (ms)</span>
                                <input type="number" id="prof-latency" min="-200" max="200" value="${u.audio_latency_ms || 0}">
                            </label>
                            <button type="submit" class="btn btn-primary">Guardar Preferencias</button>
                        </form>
                    </article>

                    <article class="card">
                        <h3>Cuenta en Nube / Servidor PHP</h3>
                        ${apiClient.backendAvailable ? (isServerAuth ? `
                            <p>Sesión iniciada como <strong>${u.email}</strong>. Tu progreso se guarda en MySQL.</p>
                            <button type="button" class="btn btn-secondary" id="btn-logout">Cerrar Sesión</button>
                        ` : `
                            <p class="muted">El servidor PHP/MySQL está activo. Inicia sesión o regístrate para sincronizar tu progreso entre dispositivos.</p>
                            <form id="auth-form" class="settings-form">
                                <label><span>Email</span><input type="email" id="auth-email" required></label>
                                <label><span>Contraseña</span><input type="password" id="auth-pass" required minlength="6"></label>
                                <div class="auth-btns">
                                    <button type="submit" class="btn btn-primary" data-auth-action="login">Entrar</button>
                                    <button type="button" class="btn btn-secondary" id="btn-register">Crear Cuenta</button>
                                </div>
                                <p id="auth-msg" class="muted"></p>
                            </form>
                        `) : `
                            <p class="muted">Actualmente estás ejecutando la plataforma en <strong>Modo Estático/Offline</strong>. Todo tu progreso, récords y MP3 importados se guardan localmente en este navegador sin necesidad de instalar servidor.</p>
                        `}
                    </article>
                </div>
            </section>
        `;

        this.container.querySelectorAll('[data-nav]').forEach((btn) => {
            btn.addEventListener('click', () => this.hooks.onNavigate(btn.dataset.nav));
        });

        this.container.querySelector('#profile-settings-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await apiClient.updateProfile({
                display_name: this.container.querySelector('#prof-name').value.trim(),
                left_handed_mode: this.container.querySelector('#prof-lefthand').checked,
                daily_goal_minutes: Number(this.container.querySelector('#prof-goal').value),
                preferred_tuning: this.container.querySelector('#prof-tuning').value,
                tuner_a4_hz: Number(this.container.querySelector('#prof-a4').value),
                audio_latency_ms: Number(this.container.querySelector('#prof-latency').value),
            });
            if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();
            this.mount();
        });

        const logoutBtn = this.container.querySelector('#btn-logout');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
                await apiClient.logout();
                if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();
                this.mount();
            });
        }

        const authForm = this.container.querySelector('#auth-form');
        if (authForm) {
            authForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const msg = this.container.querySelector('#auth-msg');
                try {
                    await apiClient.login(
                        this.container.querySelector('#auth-email').value,
                        this.container.querySelector('#auth-pass').value
                    );
                    if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();
                    this.mount();
                } catch (err) {
                    msg.textContent = err.message;
                }
            });

            this.container.querySelector('#btn-register').addEventListener('click', async () => {
                const msg = this.container.querySelector('#auth-msg');
                try {
                    await apiClient.register(
                        this.container.querySelector('#auth-email').value,
                        this.container.querySelector('#auth-pass').value,
                        this.container.querySelector('#prof-name').value || 'Guitarrista'
                    );
                    if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();
                    this.mount();
                } catch (err) {
                    msg.textContent = err.message;
                }
            });
        }
    }
}
```

### `public_html/js/ui/fretboard_view.js`

```javascript
/**
 * Mástil Interactivo 2D SVG de 22 trastes sincronizado con el reloj de audio.
 * Soporta previsualización fantasma (opacidad 30%, 1s antes), código de colores + número,
 * modo zurdos, cejilla (Capo), superposición de escalas y clic simulado sin micrófono.
 */

import { TUNINGS, getStringFretMidi, inspectScaleMembership } from '../config/tunings.js';

const FINGER_COLORS = {
    0: '#38BDF8',
    1: '#3B82F6',
    2: '#22C55E',
    3: '#F97316',
    4: '#A855F7',
};

const INLAY_FRETS = [3, 5, 7, 9, 12, 15, 17, 19, 21];

export class FretboardView {
    /**
     * Crea el componente de mástil SVG dentro del contenedor especificado.
     *
     * @param {HTMLElement} container Elemento HTML anfitrión.
     * @param {{onNoteClick?: Function}} options Opciones de interacción.
     */
    constructor(container, options = {}) {
        this.container = container;
        this.onNoteClick = options.onNoteClick || null;
        this.totalFrets = 22;
        this.leftHanded = false;
        this.tuning = 'Standard E';
        this.capoFret = 0;
        this.scaleOverlay = null;
        this.showNoteNames = false;

        this.width = 1120;
        this.height = 230;
        this.padLeft = 56;
        this.padRight = 24;
        this.padTop = 28;
        this.padBottom = 28;

        this.svg = null;
        this.notesLayer = null;
        this.scaleLayer = null;
        this.capoLayer = null;
        this.renderBase();
    }

    /**
     * Actualiza la configuración visual del mástil y lo redibuja si cambian geometría o modo zurdos.
     *
     * @param {{leftHanded?: boolean, tuning?: string, capoFret?: number, scaleOverlay?: object|null, showNoteNames?: boolean}} cfg
     */
    configure(cfg) {
        const needsBaseRedraw =
            (cfg.leftHanded !== undefined && cfg.leftHanded !== this.leftHanded) ||
            (cfg.tuning !== undefined && cfg.tuning !== this.tuning);

        if (cfg.leftHanded !== undefined) this.leftHanded = Boolean(cfg.leftHanded);
        if (cfg.tuning !== undefined) this.tuning = cfg.tuning || 'Standard E';
        if (cfg.capoFret !== undefined) this.capoFret = Number(cfg.capoFret) || 0;
        if (cfg.scaleOverlay !== undefined) this.scaleOverlay = cfg.scaleOverlay;
        if (cfg.showNoteNames !== undefined) this.showNoteNames = Boolean(cfg.showNoteNames);

        if (needsBaseRedraw) {
            this.renderBase();
        } else {
            this.renderCapoAndScale();
        }
    }

    /**
     * Calcula la coordenada X de la línea del traste (soporta modo diestros y zurdos).
     *
     * @param {number} fret Número de traste (0..22).
     * @returns {number} Coordenada X en píxeles SVG.
     */
    getFretLineX(fret) {
        const boardW = this.width - this.padLeft - this.padRight;
        const ratio = fret / this.totalFrets;
        if (this.leftHanded) {
            return this.width - this.padRight - ratio * boardW;
        }
        return this.padLeft + ratio * boardW;
    }

    /**
     * Calcula el centro X donde se dibuja el dedo en un traste concreto.
     *
     * @param {number} fret Traste (0 = cejuela, 1..22 = espacio del traste).
     * @returns {number} Coordenada X en píxeles SVG.
     */
    getFretCenterX(fret) {
        if (fret <= 0) {
            return this.leftHanded ? this.width - this.padRight + 16 : this.padLeft - 18;
        }
        const x1 = this.getFretLineX(fret - 1);
        const x2 = this.getFretLineX(fret);
        return (x1 + x2) / 2;
    }

    /**
     * Calcula la coordenada Y de una cuerda (1 = e aguda arriba, 6 = E grave abajo).
     *
     * @param {number} stringNum Número de cuerda (1..6).
     * @returns {number} Coordenada Y en píxeles SVG.
     */
    getStringY(stringNum) {
        const boardH = this.height - this.padTop - this.padBottom;
        const step = boardH / 5;
        return this.padTop + (stringNum - 1) * step;
    }

    /**
     * Dibuja el diapasón base: madera, cejuela, 22 varillas de traste, incrustaciones y 6 cuerdas.
     */
    renderBase() {
        const tuningObj = TUNINGS[this.tuning] || TUNINGS['Standard E'];
        const boardW = this.width - this.padLeft - this.padRight;
        const boardH = this.height - this.padTop - this.padBottom;
        const boardX = this.padLeft;

        let html = `<svg viewBox="0 0 ${this.width} ${this.height}" class="fretboard-svg" role="img" aria-label="Mástil interactivo de guitarra de 22 trastes">`;
        // Fondo de madera oscura tipo ébano/palisandro
        html += `<defs>
            <linearGradient id="fretwoodGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#221b18"/>
                <stop offset="50%" stop-color="#2e231d"/>
                <stop offset="100%" stop-color="#1b1512"/>
            </linearGradient>
        </defs>`;
        html += `<rect x="${boardX}" y="${this.padTop - 8}" width="${boardW}" height="${boardH + 16}" rx="6" fill="url(#fretwoodGrad)" stroke="#3f332c" stroke-width="1.5"/>`;

        // Incrustaciones de trastes
        INLAY_FRETS.forEach((f) => {
            const cx = this.getFretCenterX(f);
            if (f === 12) {
                html += `<circle cx="${cx}" cy="${this.padTop + boardH * 0.3}" r="5" fill="#94a3b8" opacity="0.45"/>`;
                html += `<circle cx="${cx}" cy="${this.padTop + boardH * 0.7}" r="5" fill="#94a3b8" opacity="0.45"/>`;
            } else {
                html += `<circle cx="${cx}" cy="${this.padTop + boardH * 0.5}" r="5" fill="#94a3b8" opacity="0.4"/>`;
            }
        });

        // Varillas metálicas de trastes y numeración
        for (let f = 0; f <= this.totalFrets; f++) {
            const x = this.getFretLineX(f);
            const isNut = f === 0;
            html += `<line x1="${x}" y1="${this.padTop - 8}" x2="${x}" y2="${this.padTop + boardH + 8}" stroke="${isNut ? '#f1f5f9' : '#78716c'}" stroke-width="${isNut ? 5 : 2}"/>`;
            if (f > 0) {
                const labelX = this.getFretCenterX(f);
                const highlight = INLAY_FRETS.includes(f) ? '#e2e8f0' : '#64748b';
                html += `<text x="${labelX}" y="${this.height - 6}" text-anchor="middle" font-size="11" fill="${highlight}" font-weight="${INLAY_FRETS.includes(f) ? '700' : '400'}">${f}</text>`;
            }
        }

        // Cuerdas y nombres de afinación
        for (let s = 1; s <= 6; s++) {
            const y = this.getStringY(s);
            const thickness = 1 + (s - 1) * 0.45;
            const labelX = this.leftHanded ? this.width - 10 : 12;
            const anchor = this.leftHanded ? 'end' : 'start';
            html += `<line x1="${boardX}" y1="${y}" x2="${boardX + boardW}" y2="${y}" stroke="#cbd5e1" stroke-width="${thickness}" opacity="0.72"/>`;
            html += `<text x="${labelX}" y="${y + 4}" text-anchor="${anchor}" font-size="11" fill="#94a3b8" font-weight="600">${tuningObj.names[s - 1]}</text>`;
        }

        html += `<g class="layer-scale"></g><g class="layer-capo"></g><g class="layer-notes"></g></svg>`;
        this.container.innerHTML = html;

        this.svg = this.container.querySelector('svg');
        this.scaleLayer = this.svg.querySelector('.layer-scale');
        this.capoLayer = this.svg.querySelector('.layer-capo');
        this.notesLayer = this.svg.querySelector('.layer-notes');

        this.svg.addEventListener('click', (e) => this.handleSvgClick(e));
        this.renderCapoAndScale();
    }

    /**
     * Dibuja la barra visual de cejilla (Capo) y los puntos guía de escala si están activos.
     */
    renderCapoAndScale() {
        if (!this.capoLayer || !this.scaleLayer) return;

        if (this.capoFret > 0 && this.capoFret <= this.totalFrets) {
            const cx = this.getFretCenterX(this.capoFret);
            const boardH = this.height - this.padTop - this.padBottom;
            this.capoLayer.innerHTML = `
                <rect x="${cx - 6}" y="${this.padTop - 12}" width="12" height="${boardH + 24}" rx="4" fill="#f59e0b" opacity="0.88" stroke="#fef3c7" stroke-width="1.5"/>
                <text x="${cx}" y="${this.padTop - 16}" text-anchor="middle" font-size="10" fill="#fbbf24" font-weight="700">CAPO ${this.capoFret}</text>
            `;
        } else {
            this.capoLayer.innerHTML = '';
        }

        if (this.scaleOverlay && this.scaleOverlay.root) {
            let scaleSvg = '';
            for (let s = 1; s <= 6; s++) {
                const y = this.getStringY(s);
                for (let f = 0; f <= 15; f++) {
                    const midi = getStringFretMidi(s, f, this.tuning, this.capoFret, 0);
                    const info = inspectScaleMembership(midi, this.scaleOverlay.root, this.scaleOverlay.type);
                    if (info.inScale) {
                        const x = this.getFretCenterX(f + this.capoFret);
                        scaleSvg += `<circle cx="${x}" cy="${y}" r="${info.isRoot ? 6 : 4}" fill="${info.isRoot ? '#eab308' : '#64748b'}" opacity="0.42"/>`;
                    }
                }
            }
            this.scaleLayer.innerHTML = scaleSvg;
        } else {
            this.scaleLayer.innerHTML = '';
        }
    }

    /**
     * Traduce un clic sobre el mástil a (cuerda, traste) para escucha o simulación en Wait Mode.
     *
     * @param {MouseEvent} e Evento de clic sobre el SVG.
     */
    handleSvgClick(e) {
        if (!this.svg || !this.onNoteClick) return;
        const rect = this.svg.getBoundingClientRect();
        const svgX = ((e.clientX - rect.left) / rect.width) * this.width;
        const svgY = ((e.clientY - rect.top) / rect.height) * this.height;

        let bestString = 1;
        let bestDistY = Infinity;
        for (let s = 1; s <= 6; s++) {
            const d = Math.abs(svgY - this.getStringY(s));
            if (d < bestDistY) {
                bestDistY = d;
                bestString = s;
            }
        }

        let bestFret = 0;
        let bestDistX = Infinity;
        for (let f = 0; f <= this.totalFrets; f++) {
            const d = Math.abs(svgX - this.getFretCenterX(f));
            if (d < bestDistX) {
                bestDistX = d;
                bestFret = f;
            }
        }

        const relativeFret = Math.max(0, bestFret - this.capoFret);
        this.onNoteClick(bestString, relativeFret);
    }

    /**
     * Actualiza en tiempo real las notas activas, las notas fantasma (1s antes) y el estado Wait Mode.
     *
     * @param {{currentBeat: number, beatDurationSec: number, events: Array, isWaiting: boolean, waitingEvent: object|null}} frame
     */
    renderFrame(frame) {
        if (!this.notesLayer) return;

        const lookaheadBeats = 1.0 / Math.max(0.15, frame.beatDurationSec);
        const activeNotes = [];
        const ghostNotes = [];

        for (const ev of frame.events) {
            const isWaitTarget = frame.isWaiting && frame.waitingEvent && frame.waitingEvent.id === ev.id;
            const isActive = isWaitTarget || (frame.currentBeat >= ev.startBeat && frame.currentBeat < ev.endBeat);
            const dtBeats = ev.startBeat - frame.currentBeat;

            if (isActive) {
                (ev.notes || []).forEach((n) => activeNotes.push({ ...n, isWaitTarget }));
            } else if (dtBeats > 0 && dtBeats <= lookaheadBeats) {
                const progress = 1 - dtBeats / lookaheadBeats;
                (ev.notes || []).forEach((n) => ghostNotes.push({ ...n, progress }));
            }
        }

        let markup = '';

        // 1. Previsualizaciones fantasma (opacidad 30% + anillo que se contrae)
        for (const g of ghostNotes) {
            const absFret = g.fret + this.capoFret;
            if (absFret > this.totalFrets) continue;
            const x = this.getFretCenterX(absFret);
            const y = this.getStringY(g.string);
            const color = FINGER_COLORS[g.finger] || FINGER_COLORS[1];
            const ringR = 11 + (1 - g.progress) * 14;
            markup += `
                <g opacity="0.30">
                    <circle cx="${x}" cy="${y}" r="${ringR.toFixed(1)}" fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="3 2"/>
                    <circle cx="${x}" cy="${y}" r="10" fill="${color}"/>
                    <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">${g.finger ?? 0}</text>
                </g>
            `;
        }

        // 2. Notas activas en este instante
        for (const a of activeNotes) {
            const absFret = a.fret + this.capoFret;
            if (absFret > this.totalFrets) continue;
            const x = this.getFretCenterX(absFret);
            const y = this.getStringY(a.string);
            const color = FINGER_COLORS[a.finger] || FINGER_COLORS[1];
            const label = this.showNoteNames
                ? String(a.fret)
                : String(a.finger !== undefined ? a.finger : a.fret);

            markup += `
                <g class="${a.isWaitTarget ? 'fret-note-waiting' : ''}">
                    <circle cx="${x}" cy="${y}" r="16" fill="${color}" opacity="0.24"/>
                    <circle cx="${x}" cy="${y}" r="12" fill="${color}" stroke="${a.isWaitTarget ? '#fde047' : '#ffffff'}" stroke-width="${a.isWaitTarget ? 3 : 2}"/>
                    <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="#0b0f17">${label}</text>
                </g>
            `;
        }

        this.notesLayer.innerHTML = markup;
    }
}

```

### `public_html/js/ui/mp3_import_view.js`

```javascript
/**
 * Importador de MP3 con análisis DSP local inmediato (BPM + progresión de acordes +
 * separación estéreo Mid/Side en tiempo real) y envío opcional a backend PHP/Replicate.
 */

import { analyzeAudioFileLocally } from '../dsp/mp3_local_analyzer.js';
import { apiClient } from '../store/api_client.js';

export class Mp3ImportView {
    /**
     * Inicializa la vista de importación de archivos MP3/WAV.
     *
     * @param {HTMLElement} container Contenedor destino.
     * @param {{onOpenSong: Function}} hooks Callback para abrir la canción generada en el reproductor.
     */
    constructor(container, hooks = {}) {
        this.container = container;
        this.hooks = hooks;
    }

    /**
     * Monta el formulario de importación y escucha eventos de archivo.
     */
    mount() {
        this.container.innerHTML = `
            <section class="mp3-shell">
                <header class="section-header">
                    <div>
                        <h2>Importador MP3 / Audio Personal</h2>
                        <p class="muted">Analiza tempo (BPM), detecta acordes por compás y habilita atenuación Mid/Side de guitarra sin depender de servicios externos.</p>
                    </div>
                </header>

                <article class="card mp3-form-card">
                    <form id="mp3-import-form" class="mp3-form">
                        <label>
                            <span>Título de la canción</span>
                            <input type="text" id="mp3-title" required placeholder="Ej. Mi Maqueta Indie">
                        </label>
                        <label>
                            <span>Artista / Banda</span>
                            <input type="text" id="mp3-artist" placeholder="Ej. Banda Local" value="Importación Personal">
                        </label>
                        <label>
                            <span>Archivo de audio (MP3, WAV, OGG · máx. 25 MB)</span>
                            <input type="file" id="mp3-file" accept="audio/*" required>
                        </label>
                        <button type="submit" class="btn btn-primary" id="mp3-submit-btn">Analizar e Importar Pista</button>
                    </form>
                    <div id="mp3-status-box" class="mp3-status-box hidden"></div>
                </article>
            </section>
        `;

        this.container.querySelector('#mp3-import-form').addEventListener('submit', (e) => this.handleImport(e));
    }

    /**
     * Limpia recursos si fuera necesario al cambiar de pantalla.
     */
    unmount() {}

    /**
     * Decodifica el archivo seleccionado, estima BPM y acordes en el navegador y guarda la canción.
     *
     * @param {SubmitEvent} e Evento de envío del formulario.
     */
    async handleImport(e) {
        e.preventDefault();
        const fileInput = this.container.querySelector('#mp3-file');
        const titleInput = this.container.querySelector('#mp3-title');
        const artistInput = this.container.querySelector('#mp3-artist');
        const statusBox = this.container.querySelector('#mp3-status-box');
        const submitBtn = this.container.querySelector('#mp3-submit-btn');

        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        if (file.size > 25 * 1024 * 1024) {
            statusBox.classList.remove('hidden');
            statusBox.innerHTML = '<p class="error-text">El archivo supera los 25 MB permitidos.</p>';
            return;
        }

        submitBtn.disabled = true;
        statusBox.classList.remove('hidden');
        statusBox.innerHTML = '<p>Decodificando audio y calculando BPM + acordes por compás...</p>';

        try {
            const analysis = await analyzeAudioFileLocally(file);
            const saved = await apiClient.saveImportedMp3Song({
                title: titleInput.value.trim() || file.name,
                artist: artistInput.value.trim() || 'Importación Personal',
                bpm: analysis.bpm,
                arrayBuffer: analysis.arrayBuffer,
                mimeType: file.type,
                sync_notes_json: analysis.syncNotesJson,
            });

            const songId = saved.song_id;
            statusBox.innerHTML = `
                <div class="import-success">
                    <p><strong>¡Pista lista!</strong> BPM detectado: <strong>${analysis.bpm}</strong> · Compases mapeados: <strong>${analysis.syncNotesJson.total_bars}</strong>.</p>
                    <button type="button" class="btn btn-primary" id="btn-open-imported">▶ Abrir en Reproductor</button>
                </div>
            `;
            statusBox.querySelector('#btn-open-imported').addEventListener('click', () => {
                if (this.hooks.onOpenSong) this.hooks.onOpenSong(songId);
            });
        } catch (err) {
            statusBox.innerHTML = `<p class="error-text">No se pudo procesar el audio: ${err.message}</p>`;
        } finally {
            submitBtn.disabled = false;
        }
    }
}

```

### `public_html/js/ui/player_view.js`

```js
/**
 * Vista principal del Reproductor de Canciones:
 * integra Tablatura + Mástil 2D sincronizados, línea temporal por secciones/compases,
 * modo Solo Acompañamiento, Riff Repeater A-B, Wait Mode, Mezclador de 4 Stems,
 * Asistente de Tono y carga directa de Stems/MP3 reales sobre cualquier canción.
 */

import { audioEngine } from '../audio/audio_engine.js';
import { micInput } from '../dsp/mic_input.js';
import { matchChordSpectrum } from '../dsp/chord_hpcp.js';
import { getStringFretMidi } from '../config/tunings.js';
import { resolveTonePreset } from '../config/tone_defaults.js';
import { FretboardView } from './fretboard_view.js';
import { TablatureView } from './tablature_view.js';
import { apiClient } from '../store/api_client.js';
import { saveSongRealStems, deleteSongRealStems } from '../store/local_store.js';

export class PlayerView {
    /**
     * Inicializa el reproductor sobre su contenedor HTML.
     *
     * @param {HTMLElement} container Contenedor de vista.
     * @param {{onOpenTuner: Function, onUserUpdated: Function}} hooks Callbacks de navegación global.
     */
    constructor(container, hooks = {}) {
        this.container = container;
        this.hooks = hooks;
        this.song = null;
        this.fretboard = null;
        this.tablature = null;
        this.unsubscribeMic = null;
        this.practiceStartMs = 0;
        this.lastNoteMatchAt = 0;
        this.lastMatchedEventId = null;
        this.portraitBypassed = false;
        this.keyListener = null;
    }

    /**
     * Carga una canción por ID desde API/LocalStore y renderiza la interfaz completa.
     *
     * @param {number} songId Identificador de canción.
     */
    async mount(songId) {
        this.unmount();
        const { song } = await apiClient.getSong(songId);
        this.song = song;
        this.practiceStartMs = Date.now();
        this.portraitBypassed = false;

        const user = apiClient.currentUser || {};
        audioEngine.a4Hz = user.tuner_a4_hz || 440;
        audioEngine.userLatencyMs = user.audio_latency_ms || 0;

        // Renderizar interfaz al instante sin bloquear por IndexedDB o AudioWorklet
        this.render();
        await audioEngine.loadSong(song, song.mastery?.current_tier || 'standard');
        this.setupEngines();
        this.drawCurrentStaticFrame();
    }

    /**
     * Libera listeners, detiene reproducción y registra el tiempo practicado al salir.
     */
    unmount() {
        const elapsedSec = this.song ? Math.round((Date.now() - this.practiceStartMs) / 1000) : 0;
        if (this.song && elapsedSec >= 5) {
            apiClient.saveSongMastery(this.song.id, {
                max_speed_pct: audioEngine.speedPct,
                accuracy_pct: 90,
                tier: audioEngine.tier,
                practice_seconds: elapsedSec,
                weak_bars: Array.from(audioEngine.missedBars),
            }).then(() => {
                if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();
            }).catch(() => {});
        }
        audioEngine.stop();
        if (this.unsubscribeMic) {
            this.unsubscribeMic();
            this.unsubscribeMic = null;
        }
        if (this.keyListener) {
            window.removeEventListener('keydown', this.keyListener);
            this.keyListener = null;
        }
    }

    /**
     * Renderiza el HTML completo del reproductor, barra temporal por compases y paneles.
     */
    render() {
        const s = this.song;
        const tone = resolveTonePreset(s.tone_preset_json);
        const totalBars = s.sync_notes_json?.total_bars || 48;
        const sections = s.sync_notes_json?.sections || [];
        const savedLoops = s.mastery?.saved_loops_json || [];
        const user = apiClient.currentUser || {};
        const hasRealAudio = audioEngine.hasRealAudioAttached();
        const estMinutes = Math.floor(((totalBars * audioEngine.beatsPerBar * 60) / s.bpm) / 60);
        const estSeconds = Math.round(((totalBars * audioEngine.beatsPerBar * 60) / s.bpm) % 60);

        this.container.innerHTML = `
            <div class="landscape-lock-overlay" id="player-landscape-overlay">
                <div class="landscape-lock-card">
                    <div class="rotate-icon">📱↻</div>
                    <h3>Gira tu dispositivo a horizontal</h3>
                    <p>El mástil de 22 trastes y la tablatura deslizante aprovechan todo el ancho en modo paisaje.</p>
                    <button type="button" class="btn btn-secondary" id="bypass-landscape-btn">Continuar en vista compacta vertical</button>
                </div>
            </div>

            <section class="player-shell">
                <header class="player-header card">
                    <div class="player-song-meta">
                        <span class="badge badge-accent">Nivel ${s.difficulty_level}</span>
                        <span class="badge">${s.genre.toUpperCase()}</span>
                        <span class="badge">${s.bpm} BPM · ${s.time_signature} · ${totalBars} compases (~${estMinutes}:${String(estSeconds).padStart(2, '0')})</span>
                        <span class="badge">Afinación: ${s.tuning}</span>
                        ${s.capo_fret > 0 ? `<span class="badge badge-warn">Capo Traste ${s.capo_fret}</span>` : ''}
                        ${hasRealAudio ? `<span class="badge badge-success">Audio Real Adjunto</span>` : ''}
                        <span class="badge badge-warn hidden" id="badge-mini-barre">🛡 Versión Mini-Cejilla activa (4 cuerdas)</span>
                        <h2>${s.title} <span class="muted">— ${s.artist}</span></h2>
                    </div>
                    <div class="player-header-actions">
                        <button type="button" class="btn btn-secondary" id="player-open-tuner">Afinar (${s.tuning})</button>
                        <button type="button" class="btn btn-ghost" id="player-toggle-names">Ver Trastes/Dedos</button>
                    </div>
                </header>

                <div class="player-transport card">
                    <div class="transport-main-btns">
                        <button type="button" class="btn btn-primary" id="btn-play-pause">▶ Reproducir</button>
                        <button type="button" class="btn btn-secondary" id="btn-stop">■ Detener</button>
                        <button type="button" class="btn btn-accent-outline" id="btn-backing-only" title="Silencia la guitarra y deja solo batería, bajo y acompañamiento">🥁 Solo Acompañamiento (Sin Guitarra)</button>
                        <label class="toggle-chip">
                            <input type="checkbox" id="chk-count-in" checked> Count-in (${audioEngine.beatsPerBar})
                        </label>
                        <label class="toggle-chip">
                            <input type="checkbox" id="chk-wait-mode"> Modo Espera (Wait)
                        </label>
                        <button type="button" class="btn btn-accent-outline" id="btn-mic-practice">🎙 Micrófono: Off</button>
                        <button type="button" class="btn btn-ghost hidden" id="btn-skip-wait">Saltar Nota (Espacio)</button>
                    </div>

                    <!-- Línea temporal por compás y salto directo por sección -->
                    <div class="timeline-scrubber-row">
                        <span class="badge" id="lbl-current-bar">Compás 1 / ${totalBars}</span>
                        <input type="range" id="rng-seek-bar" min="1" max="${totalBars}" value="1" class="seek-slider" title="Saltar a compás">
                        <div class="sections-jump-pills">
                            ${sections.map((sec) => `<button type="button" class="btn btn-xs btn-ghost" data-jump-bar="${sec.start_bar}" title="Saltar a ${sec.label}">${sec.label}</button>`).join('')}
                        </div>
                    </div>

                    <div class="transport-sliders">
                        <div class="control-group">
                            <label for="rng-speed">Velocidad: <strong id="lbl-speed">100%</strong></label>
                            <input type="range" id="rng-speed" min="50" max="125" step="5" value="100">
                        </div>
                        <div class="control-group">
                            <label for="rng-transpose">Tono: <strong id="lbl-transpose">0 st</strong></label>
                            <input type="range" id="rng-transpose" min="-6" max="6" step="1" value="0">
                        </div>
                        <div class="control-group">
                            <label for="sel-tier">Dificultad Dinámica</label>
                            <select id="sel-tier">
                                <option value="basic" ${audioEngine.tier === 'basic' ? 'selected' : ''}>Básica (Raíces)</option>
                                <option value="standard" ${audioEngine.tier === 'standard' ? 'selected' : ''}>Estándar (Original)</option>
                                <option value="full" ${audioEngine.tier === 'full' ? 'selected' : ''}>Completa (Adornos/Solo)</option>
                            </select>
                        </div>
                        <div class="control-group">
                            <label for="sel-metronome">Claqueta Subdivisión</label>
                            <select id="sel-metronome">
                                <option value="off" ${audioEngine.metronomeMode === 'off' ? 'selected' : ''}>Claqueta: Off</option>
                                <option value="quarters" ${audioEngine.metronomeMode === 'quarters' ? 'selected' : ''}>Pulso Negras (1-2-3-4)</option>
                                <option value="eighths" ${audioEngine.metronomeMode === 'eighths' ? 'selected' : ''}>Subdivisión Corcheas (1-&-2-&)</option>
                            </select>
                        </div>
                        <label class="toggle-chip" title="En bucle A-B: 1 vuelta suena la guitarra guía, en la siguiente se silencia para que toques tú solo con batería y bajo">
                            <input type="checkbox" id="chk-coach-dropout" ${audioEngine.coachDropOutEnabled ? 'checked' : ''}> Entrenador (1 Guía / 1 Solo Banda)
                        </label>
                    </div>
                </div>

                <div class="wait-banner hidden" id="wait-status-banner">
                    <span>⏸ <strong>Modo Espera activo:</strong> toca <span id="wait-target-label">la nota</span> (o haz clic en el traste iluminado del mástil para simular).</span>
                    <span id="wait-heard-label" class="muted">Escuchando...</span>
                </div>

                <div class="visual-stage card">
                    <div id="tablature-mount" class="tablature-mount"></div>
                    <div id="fretboard-mount" class="fretboard-mount"></div>
                    <div class="finger-legend">
                        <span class="dot-legend"><i style="background:#38BDF8">0</i> Aire</span>
                        <span class="dot-legend"><i style="background:#3B82F6">1</i> Índice</span>
                        <span class="dot-legend"><i style="background:#22C55E">2</i> Medio</span>
                        <span class="dot-legend"><i style="background:#F97316">3</i> Anular</span>
                        <span class="dot-legend"><i style="background:#A855F7">4</i> Meñique</span>
                        <span class="muted">· Haz clic en el mástil para probar notas o simular en Wait Mode</span>
                    </div>
                </div>

                <div class="player-panels-grid">
                    <!-- Panel 1: Riff Repeater -->
                    <article class="card panel-box">
                        <h3>Riff Repeater (Bucle A-B)</h3>
                        <div class="repeater-sections">
                            ${sections.map((sec) => `<button type="button" class="btn btn-xs btn-secondary" data-sec-start="${sec.start_bar}" data-sec-end="${sec.end_bar}">Bucle: ${sec.label} (${sec.start_bar}-${sec.end_bar})</button>`).join('')}
                        </div>
                        <div class="repeater-form">
                            <label class="toggle-chip"><input type="checkbox" id="chk-loop"> Activar Bucle A-B</label>
                            <label>A: <input type="number" id="inp-loop-a" min="1" max="${totalBars}" value="1"></label>
                            <label>B: <input type="number" id="inp-loop-b" min="1" max="${totalBars}" value="${Math.min(8, totalBars)}"></label>
                        </div>
                        <div class="repeater-form">
                            <label class="toggle-chip"><input type="checkbox" id="chk-autospeed"> Auto-Speed (+5% / 3 limpias)</label>
                            <label>Objetivo: <input type="number" id="inp-target-speed" min="60" max="125" step="5" value="100">%</label>
                            <button type="button" class="btn btn-xs btn-primary" id="btn-save-loop">Guardar Bucle</button>
                        </div>
                        <p class="muted" id="lbl-loop-status">Racha limpia: 0/3 · Selecciona un tramo o sección</p>
                        <div class="saved-loops-list" id="saved-loops-list">
                            ${savedLoops.map((l, idx) => `<button type="button" class="btn btn-xs btn-ghost" data-load-loop="${idx}">${l.name} (${l.a}-${l.b} @ ${l.speed}%)</button>`).join('')}
                        </div>
                    </article>

                    <!-- Panel 2: Mezclador de Pistas -->
                    <article class="card panel-box">
                        <div class="panel-header-row">
                            <h3>Mezclador Multicanal (Stems)</h3>
                            <button type="button" class="btn btn-xs btn-danger-outline" id="btn-mute-guitar">Mute Guitarra (1 Clic)</button>
                        </div>
                        <div class="stems-list">
                            ${['guitar', 'drums', 'bass', 'other'].map((ch) => {
                                const names = { guitar: 'Guitarra', drums: 'Batería', bass: 'Bajo', other: 'Teclado / Guía' };
                                const defVal = Math.round((audioEngine.mixer?.state[ch]?.volume ?? 0.8) * 100);
                                return `
                                    <div class="stem-row" data-stem="${ch}">
                                        <span class="stem-name">${names[ch]}</span>
                                        <input type="range" min="0" max="100" value="${defVal}" class="stem-slider" data-stem-vol="${ch}">
                                        <button type="button" class="btn btn-xs btn-ghost" data-stem-mute="${ch}">M</button>
                                        <button type="button" class="btn btn-xs btn-ghost" data-stem-solo="${ch}">S</button>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </article>

                    <!-- Panel 3: Asistente de Tono -->
                    <article class="card panel-box">
                        <h3>Asistente de Tono</h3>
                        <div class="tone-badges">
                            <span class="badge badge-accent">${tone.ampLabel}</span>
                            <span class="badge">Pastilla: ${tone.pickupLabel}</span>
                        </div>
                        <div class="tone-knobs-grid">
                            <div><span>Gain</span><strong>${tone.gain}</strong></div>
                            <div><span>Bass</span><strong>${tone.bass}</strong></div>
                            <div><span>Mid</span><strong>${tone.mid}</strong></div>
                            <div><span>Treble</span><strong>${tone.treble}</strong></div>
                            <div><span>Reverb</span><strong>${tone.reverb}%</strong></div>
                            <div><span>Delay</span><strong>${tone.delay_ms}ms</strong></div>
                        </div>
                        <p class="muted tone-tip">${tone.tips_es}</p>
                    </article>
                </div>

                <!-- Panel 4: Adjuntar Pistas Reales / Backing Track Original (sin voces ni guitarra) -->
                <article class="card real-audio-card">
                    <div class="panel-header-row">
                        <div>
                            <h3>Audio Original Sin Voces y Sin Guitarra (Stems Locales / Backing Track)</h3>
                            <p class="muted">Por derechos de autor la web no distribuye MP3 comerciales, pero puedes adjuntar directamente a <strong>${s.title}</strong> tus pistas separadas (Moises, Demucs <code>htdemucs_6s</code>, Lalal.ai) o un MP3 original con atenuación central.</p>
                        </div>
                        ${hasRealAudio ? `<button type="button" class="btn btn-xs btn-danger-outline" id="btn-clear-real-audio">Quitar Audio Adjunto</button>` : ''}
                    </div>

                    <div class="real-audio-grid">
                        <div class="real-audio-box">
                            <h4>Opción A: Cargar Stems Separados (Recomendado)</h4>
                            <div class="stem-file-inputs">
                                <label>Batería (drums): <input type="file" id="inp-stem-drums" accept="audio/*"></label>
                                <label>Bajo (bass): <input type="file" id="inp-stem-bass" accept="audio/*"></label>
                                <label>Teclados/Otros (sin voz): <input type="file" id="inp-stem-other" accept="audio/*"></label>
                                <label>Guitarra original (opcional): <input type="file" id="inp-stem-guitar" accept="audio/*"></label>
                            </div>
                            <button type="button" class="btn btn-primary btn-xs" id="btn-save-multi-stems">Guardar Stems en esta Canción</button>
                        </div>

                        <div class="real-audio-box">
                            <h4>Opción B: Cargar 1 Backing Track o MP3</h4>
                            <label>Archivo MP3 / WAV: <input type="file" id="inp-single-backing" accept="audio/*"></label>
                            <label class="toggle-chip"><input type="checkbox" id="chk-suppress-center" checked> Atenuar Voz y Guitarra central (conserva bajo/bombo)</label>
                            <label>Intensidad atenuación central: <strong id="lbl-center-cancel">75%</strong>
                                <input type="range" id="rng-center-cancel" min="0" max="100" step="5" value="75">
                            </label>
                            <label class="toggle-chip"><input type="checkbox" id="chk-synth-over-real"> Oír guitarra guía sintética encima del MP3</label>
                            <label>Desfase inicial (seg): <input type="number" id="inp-audio-offset" step="0.1" value="0" style="width:85px"></label>
                            <button type="button" class="btn btn-secondary btn-xs" id="btn-save-single-mp3">Adjuntar MP3 a esta Canción</button>
                        </div>
                    </div>
                    <p class="muted" id="real-audio-status"></p>
                </article>
            </section>
        `;

        this.fretboard = new FretboardView(this.container.querySelector('#fretboard-mount'), {
            onNoteClick: (str, fret) => this.handleFretboardClick(str, fret),
        });
        this.fretboard.configure({
            leftHanded: Boolean(user.left_handed_mode),
            tuning: s.tuning,
            capoFret: s.capo_fret || 0,
        });

        this.tablature = new TablatureView(this.container.querySelector('#tablature-mount'));
        this.drawCurrentStaticFrame();
    }

    /**
     * Dibuja el estado inicial del mástil y tablatura antes de iniciar el reloj.
     */
    drawCurrentStaticFrame() {
        const events = audioEngine.getActiveEvents();
        const miniBadge = this.container.querySelector('#badge-mini-barre');
        if (miniBadge) {
            miniBadge.classList.toggle('hidden', !audioEngine.isMiniBarreActive());
        }
        const frame = {
            currentBeat: audioEngine.currentBeat,
            beatDurationSec: audioEngine.getBeatDurationSec(),
            beatsPerBar: audioEngine.beatsPerBar,
            totalBeats: audioEngine.totalBeats,
            events,
            loopEnabled: audioEngine.loopEnabled,
            loopStartBar: audioEngine.loopStartBar,
            loopEndBar: audioEngine.loopEndBar,
            isWaiting: audioEngine.isWaitingForNote,
            waitingEvent: audioEngine.waitingEvent,
        };
        this.fretboard.renderFrame(frame);
        this.tablature.renderFrame(frame);
    }

    /**
     * Conecta callbacks de AudioEngine, controles UI, atajos de teclado y detección por micrófono.
     */
    setupEngines() {
        const totalBars = Math.max(
            this.song.sync_notes_json?.total_bars || 48,
            Math.ceil(audioEngine.totalBeats / Math.max(1, audioEngine.beatsPerBar))
        );
        const barBadge = this.container.querySelector('#lbl-current-bar');
        const seekSlider = this.container.querySelector('#rng-seek-bar');
        if (seekSlider) seekSlider.max = String(totalBars);
        if (barBadge) barBadge.textContent = `Compás 1 / ${totalBars}`;

        audioEngine.callbacks.onFrame = (frameData) => {
            const dynTotalBars = Math.ceil(frameData.totalBeats / frameData.beatsPerBar);
            const events = audioEngine.getActiveEvents();
            const fullFrame = {
                ...frameData,
                events,
                loopEnabled: audioEngine.loopEnabled,
                loopStartBar: audioEngine.loopStartBar,
                loopEndBar: audioEngine.loopEndBar,
            };
            this.fretboard.renderFrame(fullFrame);
            this.tablature.renderFrame(fullFrame);

            const curBar = Math.min(dynTotalBars, Math.floor(frameData.currentBeat / frameData.beatsPerBar) + 1);
            if (barBadge) barBadge.textContent = `Compás ${curBar} / ${dynTotalBars}`;
            if (seekSlider && document.activeElement !== seekSlider) seekSlider.value = String(curBar);
        };

        audioEngine.callbacks.onWaitStateChange = (isWaiting, event) => {
            const banner = this.container.querySelector('#wait-status-banner');
            const skipBtn = this.container.querySelector('#btn-skip-wait');
            const targetLbl = this.container.querySelector('#wait-target-label');
            if (!banner) return;
            if (isWaiting && event) {
                banner.classList.remove('hidden');
                skipBtn.classList.remove('hidden');
                targetLbl.textContent = event.chord
                    ? `el acorde ${event.chord}`
                    : `Cuerda ${event.notes?.[0]?.string} Traste ${event.notes?.[0]?.fret}`;
            } else {
                banner.classList.add('hidden');
                skipBtn.classList.add('hidden');
            }
        };

        audioEngine.callbacks.onLoopComplete = (info) => {
            const lblSpeed = this.container.querySelector('#lbl-speed');
            const rngSpeed = this.container.querySelector('#rng-speed');
            const status = this.container.querySelector('#lbl-loop-status');
            if (lblSpeed) lblSpeed.textContent = `${info.speedPct}%`;
            if (rngSpeed) rngSpeed.value = String(info.speedPct);
            if (status) {
                const coachTxt = audioEngine.coachDropOutEnabled
                    ? (info.coachSoloTurn ? ' · 🔥 ¡TU TURNO SOLO CON BANDA!' : ' · 🎸 Vuelta con Guitarra Guía')
                    : '';
                status.textContent = `Vuelta #${info.loopIteration}: ${Math.round(info.accuracy)}% · Racha limpia: ${info.cleanStreak}/3 · ${info.speedPct}%${coachTxt}`;
            }
        };

        audioEngine.callbacks.onPlaybackEnd = () => {
            const btn = this.container.querySelector('#btn-play-pause');
            if (btn) btn.textContent = '▶ Reproducir';
            this.drawCurrentStaticFrame();
        };

        this.bindControls();
    }

    /**
     * Conecta botones de transporte, línea temporal, stems reales, mezclador y atajos.
     */
    bindControls() {
        const playBtn = this.container.querySelector('#btn-play-pause');
        const muteGtrBtn = this.container.querySelector('#btn-mute-guitar');
        const backingBtn = this.container.querySelector('#btn-backing-only');
        const totalBars = this.song.sync_notes_json?.total_bars || 48;

        playBtn.addEventListener('click', async () => {
            if (audioEngine.isPlaying) {
                audioEngine.pause();
                playBtn.textContent = '▶ Reproducir';
            } else {
                await audioEngine.start();
                playBtn.textContent = '⏸ Pausar';
            }
        });

        this.container.querySelector('#btn-stop').addEventListener('click', () => {
            audioEngine.stop();
            playBtn.textContent = '▶ Reproducir';
            this.drawCurrentStaticFrame();
        });

        // Botón rápido: Solo Acompañamiento (silencia guitarra y deja banda base)
        backingBtn.addEventListener('click', () => {
            const nextMuted = !audioEngine.mixer.state.guitar.muted;
            audioEngine.mixer.setMuted('guitar', nextMuted);
            backingBtn.classList.toggle('active', nextMuted);
            muteGtrBtn.classList.toggle('active', nextMuted);
            muteGtrBtn.textContent = nextMuted ? 'Guitarra Silenciada ✓' : 'Mute Guitarra (1 Clic)';
            backingBtn.textContent = nextMuted ? '🥁 Acompañamiento Activo ✓' : '🥁 Solo Acompañamiento (Sin Guitarra)';
        });

        // Scrubber y botones de salto por sección
        const seekSlider = this.container.querySelector('#rng-seek-bar');
        seekSlider.addEventListener('change', (e) => {
            const bar = Number(e.target.value) || 1;
            audioEngine.seekToBar(bar);
            this.container.querySelector('#lbl-current-bar').textContent = `Compás ${bar} / ${totalBars}`;
            if (!audioEngine.isPlaying) this.drawCurrentStaticFrame();
        });

        this.container.querySelectorAll('[data-jump-bar]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const bar = Number(btn.dataset.jumpBar) || 1;
                audioEngine.seekToBar(bar);
                seekSlider.value = String(bar);
                this.container.querySelector('#lbl-current-bar').textContent = `Compás ${bar} / ${totalBars}`;
                if (!audioEngine.isPlaying) this.drawCurrentStaticFrame();
            });
        });

        this.container.querySelector('#chk-count-in').addEventListener('change', (e) => {
            audioEngine.countInEnabled = e.target.checked;
        });

        this.container.querySelector('#chk-wait-mode').addEventListener('change', (e) => {
            audioEngine.waitModeEnabled = e.target.checked;
            if (!e.target.checked && audioEngine.isWaitingForNote) {
                audioEngine.resolveWaitingEvent(true);
            }
        });

        this.container.querySelector('#btn-skip-wait').addEventListener('click', () => {
            audioEngine.resolveWaitingEvent(false);
        });

        this.container.querySelector('#rng-speed').addEventListener('input', (e) => {
            const val = Number(e.target.value);
            audioEngine.setSpeedPct(val);
            this.container.querySelector('#lbl-speed').textContent = `${val}%`;
        });

        this.container.querySelector('#rng-transpose').addEventListener('input', (e) => {
            const val = Number(e.target.value);
            audioEngine.setTranspose(val);
            this.container.querySelector('#lbl-transpose').textContent = `${val > 0 ? '+' : ''}${val} st`;
        });

        this.container.querySelector('#sel-tier').addEventListener('change', (e) => {
            audioEngine.setTier(e.target.value);
            const miniBadge = this.container.querySelector('#badge-mini-barre');
            if (miniBadge) {
                miniBadge.classList.toggle('hidden', !audioEngine.isMiniBarreActive());
            }
            if (!audioEngine.isPlaying) this.drawCurrentStaticFrame();
        });

        this.container.querySelector('#sel-metronome').addEventListener('change', (e) => {
            audioEngine.setMetronomeMode(e.target.value);
        });

        this.container.querySelector('#chk-coach-dropout').addEventListener('change', (e) => {
            const on = e.target.checked;
            audioEngine.setCoachDropOut(on);
            if (on && !audioEngine.loopEnabled) {
                this.container.querySelector('#chk-loop').checked = true;
                audioEngine.loopEnabled = true;
            }
        });

        // Riff Repeater
        const syncLoop = () => {
            audioEngine.loopEnabled = this.container.querySelector('#chk-loop').checked;
            const a = Number(this.container.querySelector('#inp-loop-a').value) || 1;
            const b = Number(this.container.querySelector('#inp-loop-b').value) || a;
            audioEngine.loopStartBar = Math.min(a, b);
            audioEngine.loopEndBar = Math.max(a, b);
            audioEngine.autoSpeedEnabled = this.container.querySelector('#chk-autospeed').checked;
            audioEngine.targetSpeedPct = Number(this.container.querySelector('#inp-target-speed').value) || 100;
            if (!audioEngine.isPlaying) this.drawCurrentStaticFrame();
        };
        ['#chk-loop', '#inp-loop-a', '#inp-loop-b', '#chk-autospeed', '#inp-target-speed'].forEach((sel) => {
            this.container.querySelector(sel).addEventListener('change', syncLoop);
        });

        this.container.querySelectorAll('[data-sec-start]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.container.querySelector('#chk-loop').checked = true;
                this.container.querySelector('#inp-loop-a').value = btn.dataset.secStart;
                this.container.querySelector('#inp-loop-b').value = btn.dataset.secEnd;
                syncLoop();
            });
        });

        this.container.querySelector('#btn-save-loop').addEventListener('click', async () => {
            const loops = [...(this.song.mastery?.saved_loops_json || [])];
            loops.push({
                name: `Bucle ${loops.length + 1}`,
                a: audioEngine.loopStartBar,
                b: audioEngine.loopEndBar,
                speed: audioEngine.speedPct,
            });
            await apiClient.saveSongMastery(this.song.id, { saved_loops_json: loops });
            this.song.mastery.saved_loops_json = loops;
            this.container.querySelector('#saved-loops-list').innerHTML = loops
                .map((l, i) => `<button type="button" class="btn btn-xs btn-ghost" data-load-loop="${i}">${l.name} (${l.a}-${l.b} @ ${l.speed}%)</button>`)
                .join('');
        });

        this.container.querySelector('#saved-loops-list').addEventListener('click', (e) => {
            const btn = e.target.closest('[data-load-loop]');
            if (!btn) return;
            const loop = this.song.mastery?.saved_loops_json?.[Number(btn.dataset.loadLoop)];
            if (!loop) return;
            this.container.querySelector('#chk-loop').checked = true;
            this.container.querySelector('#inp-loop-a').value = loop.a;
            this.container.querySelector('#inp-loop-b').value = loop.b;
            this.container.querySelector('#rng-speed').value = loop.speed;
            this.container.querySelector('#lbl-speed').textContent = `${loop.speed}%`;
            audioEngine.setSpeedPct(loop.speed);
            syncLoop();
        });

        // Mezclador
        muteGtrBtn.addEventListener('click', () => {
            const muted = audioEngine.mixer.toggleMuteGuitar();
            muteGtrBtn.classList.toggle('active', muted);
            backingBtn.classList.toggle('active', muted);
            muteGtrBtn.textContent = muted ? 'Guitarra Silenciada ✓' : 'Mute Guitarra (1 Clic)';
            backingBtn.textContent = muted ? '🥁 Acompañamiento Activo ✓' : '🥁 Solo Acompañamiento (Sin Guitarra)';
        });

        this.container.querySelectorAll('[data-stem-vol]').forEach((slider) => {
            slider.addEventListener('input', (e) => {
                audioEngine.mixer.setVolume(slider.dataset.stemVol, Number(e.target.value) / 100);
            });
        });

        this.container.querySelectorAll('[data-stem-mute]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const ch = btn.dataset.stemMute;
                const next = !audioEngine.mixer.state[ch].muted;
                audioEngine.mixer.setMuted(ch, next);
                btn.classList.toggle('active', next);
            });
        });

        this.container.querySelectorAll('[data-stem-solo]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const ch = btn.dataset.stemSolo;
                const next = !audioEngine.mixer.state[ch].solo;
                audioEngine.mixer.setSolo(ch, next);
                btn.classList.toggle('active', next);
            });
        });

        // Adjuntar Stems / MP3 real a la canción actual
        const statusEl = this.container.querySelector('#real-audio-status');
        this.container.querySelector('#btn-save-multi-stems').addEventListener('click', async () => {
            const tracks = {};
            const map = { drums: '#inp-stem-drums', bass: '#inp-stem-bass', other: '#inp-stem-other', guitar: '#inp-stem-guitar' };
            for (const [ch, sel] of Object.entries(map)) {
                const f = this.container.querySelector(sel).files?.[0];
                if (f) tracks[ch] = await f.arrayBuffer();
            }
            if (Object.keys(tracks).length === 0) {
                statusEl.textContent = 'Selecciona al menos un archivo de audio (ej. drums o bass).';
                return;
            }
            const offsetSec = Number(this.container.querySelector('#inp-audio-offset').value) || 0;
            await saveSongRealStems(this.song.id, { mode: 'multi_stems', offsetSec, suppressCenter: false, tracks });
            await audioEngine.reloadAttachedAudio();
            statusEl.textContent = 'Stems reales guardados y sincronizados. ¡Pulsa Reproducir!';
        });

        this.container.querySelector('#btn-save-single-mp3').addEventListener('click', async () => {
            const f = this.container.querySelector('#inp-single-backing').files?.[0];
            if (!f) {
                statusEl.textContent = 'Selecciona un archivo MP3 o WAV primero.';
                return;
            }
            const offsetSec = Number(this.container.querySelector('#inp-audio-offset').value) || 0;
            const suppressCenter = this.container.querySelector('#chk-suppress-center').checked;
            const buf = await f.arrayBuffer();
            await saveSongRealStems(this.song.id, { mode: 'single_mp3', offsetSec, suppressCenter, tracks: { backing: buf } });
            await audioEngine.reloadAttachedAudio();
            const fullBars = Math.ceil(audioEngine.totalBeats / audioEngine.beatsPerBar);
            seekSlider.max = String(fullBars);
            this.container.querySelector('#lbl-current-bar').textContent = `Compás 1 / ${fullBars}`;
            statusEl.textContent = `Audio completo adjuntado (${fullBars} compases). ¡Pulsa Reproducir!`;
        });

        this.container.querySelector('#rng-center-cancel').addEventListener('input', (e) => {
            const val = Number(e.target.value);
            this.container.querySelector('#lbl-center-cancel').textContent = `${val}%`;
            audioEngine.setCenterSuppression(val / 100);
        });

        this.container.querySelector('#chk-suppress-center').addEventListener('change', (e) => {
            const lvl = e.target.checked ? Number(this.container.querySelector('#rng-center-cancel').value) / 100 : 0;
            audioEngine.setCenterSuppression(lvl);
        });

        this.container.querySelector('#chk-synth-over-real').addEventListener('change', (e) => {
            audioEngine.playSynthGuitarOverRealAudio = e.target.checked;
        });

        const clearBtn = this.container.querySelector('#btn-clear-real-audio');
        if (clearBtn) {
            clearBtn.addEventListener('click', async () => {
                await deleteSongRealStems(this.song.id);
                await audioEngine.reloadAttachedAudio();
                this.mount(this.song.id);
            });
        }

        // Micrófono en vivo para Wait Mode
        const micBtn = this.container.querySelector('#btn-mic-practice');
        micBtn.addEventListener('click', () => this.toggleMicListener(micBtn));

        this.container.querySelector('#player-open-tuner').addEventListener('click', () => {
            if (this.hooks.onOpenTuner) this.hooks.onOpenTuner(this.song.tuning);
        });

        this.container.querySelector('#player-toggle-names').addEventListener('click', () => {
            this.fretboard.configure({ showNoteNames: !this.fretboard.showNoteNames });
            this.drawCurrentStaticFrame();
        });

        this.container.querySelector('#bypass-landscape-btn').addEventListener('click', () => {
            this.portraitBypassed = true;
            this.container.querySelector('#player-landscape-overlay').classList.add('bypassed');
        });

        this.keyListener = (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
            if (e.code === 'Space') {
                e.preventDefault();
                if (audioEngine.isWaitingForNote) {
                    audioEngine.resolveWaitingEvent(false);
                } else {
                    playBtn.click();
                }
            }
        };
        window.addEventListener('keydown', this.keyListener);
    }

    /**
     * Activa o desactiva la escucha por micrófono para Wait Mode.
     *
     * @param {HTMLButtonElement} btn Botón de micrófono.
     */
    async toggleMicListener(btn) {
        if (this.unsubscribeMic) {
            this.unsubscribeMic();
            this.unsubscribeMic = null;
            btn.textContent = '🎙 Micrófono: Off';
            btn.classList.remove('active');
            return;
        }

        try {
            await micInput.start();
            btn.textContent = '🎙 Micrófono: Escuchando';
            btn.classList.add('active');
            this.unsubscribeMic = micInput.subscribe((data) => this.evaluateMicFrame(data));
        } catch (err) {
            alert(err.message);
        }
    }

    /**
     * Evalúa cada frame del micrófono contra la nota o acorde esperado en Wait Mode.
     *
     * @param {{rms: number, isOnset: boolean, pitchInfo: object|null, chroma: number[]}} data
     */
    evaluateMicFrame(data) {
        if (!audioEngine.isWaitingForNote || !audioEngine.waitingEvent) return;

        const heardEl = this.container.querySelector('#wait-heard-label');
        if (heardEl && data.pitchInfo) heardEl.textContent = `Oído: ${data.pitchInfo.label}`;

        const ev = audioEngine.waitingEvent;
        const notes = ev.notes || [];
        if (notes.length === 0) return;

        const now = performance.now();
        if (this.lastMatchedEventId !== ev.id && now - this.lastNoteMatchAt < 140 && !data.isOnset) return;

        const expectedMidis = notes.map((n) =>
            getStringFretMidi(n.string, n.fret, this.song.tuning, this.song.capo_fret || 0, audioEngine.transposeSemitones)
        );

        let matched = false;
        if (notes.length === 1 && data.pitchInfo) {
            const targetMidi = expectedMidis[0];
            const tolerance = apiClient.currentUser?.wait_tolerance_cents || 35;
            const diffCents = Math.abs((data.pitchInfo.midi - targetMidi) * 100 + data.pitchInfo.cents);
            matched = diffCents <= tolerance;
        } else {
            const res = matchChordSpectrum(data.chroma, ev.chord || null, expectedMidis);
            if (heardEl && res.bestGuess !== '—') {
                heardEl.textContent = `Acorde oído: ${res.bestGuess} (${Math.round(res.score * 100)}%)`;
            }
            matched = res.matched;
        }

        if (matched) {
            this.lastMatchedEventId = ev.id;
            this.lastNoteMatchAt = now;
            audioEngine.resolveWaitingEvent(true);
        }
    }

    /**
     * Reproduce la nota pulsada en el mástil y valida Wait Mode si coincide.
     *
     * @param {number} stringNum Cuerda (1..6).
     * @param {number} relativeFret Traste relativo.
     */
    async handleFretboardClick(stringNum, relativeFret) {
        await audioEngine.ensureContext(true);
        const midi = getStringFretMidi(
            stringNum,
            relativeFret,
            this.song.tuning,
            this.song.capo_fret || 0,
            audioEngine.transposeSemitones
        );
        audioEngine.guitarSynth.triggerNote(midi, audioEngine.ctx.currentTime, 0.85, 'normal', audioEngine.a4Hz);

        if (audioEngine.isWaitingForNote && audioEngine.waitingEvent) {
            const expected = audioEngine.waitingEvent.notes || [];
            const hit = expected.some((n) => n.string === stringNum && n.fret === relativeFret);
            if (hit) audioEngine.resolveWaitingEvent(true);
        }
    }
}
```

### `public_html/js/ui/routine_view.js`

```js
/**
 * Micro-Sesión Diaria Inteligente (15 / 20 / 30 min · Regla 20% / 30% / 50%):
 * - Bloque 1 (20%): Calentamiento + SRS + 1 minuto integrado de One-Minute Changes con halo dorado en dedos pivote
 * - Bloque 2 (30%): Clase del Día en escalera (65% Guía -> 85% Fluidez -> 100% Solo Banda) con "El truco clave" visible
 * - Bloque 3 (50%): Canción Indie/Rock desbloqueada vinculada a la clase del día con filtro rápido ES / EN
 */

import { apiClient } from '../store/api_client.js';
import { audioEngine } from '../audio/audio_engine.js';
import { FretboardView } from './fretboard_view.js';
import { TablatureView } from './tablature_view.js';
import { buildLessonPseudoSong } from './academy_view.js';
import { renderChordDiagramSvg } from './changes_view.js';
import { findPivotFingers } from '../config/chords.js';
import { getStringFretMidi } from '../config/tunings.js';

/**
 * Construye un ejercicio interactivo de calentamiento de 4 compases adaptado al nivel actual del alumno.
 *
 * @param {number} currentLessonId ID de la clase activa (1..42).
 * @param {string} tuning Afinación preferida.
 * @returns {object} Pseudo-canción lista para AudioEngine.
 */
function buildWarmupPseudoSong(currentLessonId, tuning = 'Standard E') {
    const isBeginner = currentLessonId <= 16;
    const events = [];

    if (isBeginner) {
        const pattern = [
            [1, 6, [0, 2, 3, 2], 'Em'],
            [2, 6, [0, 2, 3, 0], 'Em'],
            [3, 5, [0, 2, 3, 2], 'Am'],
            [4, 5, [0, 2, 3, 0], 'Am'],
        ];
        for (const [bar, str, frets, lbl] of pattern) {
            frets.forEach((fr, idx) => {
                events.push({
                    bar,
                    beat: idx + 1,
                    duration: 1,
                    chord: idx === 0 ? lbl : null,
                    strum: idx % 2 === 0 ? 'D' : 'U',
                    notes: [{ string: str, fret: fr, finger: fr === 0 ? 0 : Math.min(4, fr), tech: 'normal' }],
                });
            });
        }
    } else {
        const barStrings = [[1, 6, 5], [2, 4, 3], [3, 5, 4], [4, 6, 5]];
        for (const [bar, strA, strB] of barStrings) {
            [1, 2, 3, 4].forEach((f, idx) => {
                events.push({
                    bar,
                    beat: 1 + idx * 0.5,
                    duration: 0.5,
                    strum: idx % 2 === 0 ? 'D' : 'U',
                    notes: [{ string: strA, fret: 4 + f, finger: f, tech: 'normal' }],
                });
            });
            [1, 2, 3, 4].forEach((f, idx) => {
                events.push({
                    bar,
                    beat: 3 + idx * 0.5,
                    duration: 0.5,
                    strum: idx % 2 === 0 ? 'D' : 'U',
                    notes: [{ string: strB, fret: 4 + f, finger: f, tech: 'normal' }],
                });
            });
        }
    }

    const bassEvents = [1, 2, 3, 4].flatMap((bar) => [
        { bar, beat: 1, duration: 2, midi: isBeginner ? (bar <= 2 ? 40 : 45) : 45 },
        { bar, beat: 3, duration: 2, midi: isBeginner ? (bar <= 2 ? 40 : 45) : 43 },
    ]);

    return {
        id: 0,
        title: isBeginner ? 'Calentamiento: Pulso de Púa a 45° y Sincronía' : 'Calentamiento: Araña Cromática 1-2-3-4 en Corcheas',
        artist: 'Entrenador Diario',
        bpm: isBeginner ? 76 : 92,
        time_signature: '4/4',
        tuning,
        capo_fret: 0,
        tone_preset_json: { amp: 'clean', pickup: 'neck', gain: 3, reverb: 15 },
        sync_notes_json: {
            version: 2,
            time_signature: '4/4',
            total_bars: 4,
            backing: { drum_style: 'rock_straight', bass_events: bassEvents, keys_events: [] },
            layers: { basic: events, standard: events, full: events },
        },
    };
}

export class RoutineView {
    /**
     * Inicializa la vista de Micro-Sesión Diaria Inteligente.
     *
     * @param {HTMLElement} container Contenedor destino.
     * @param {{onOpenLesson: Function, onOpenSong: Function, onUserUpdated: Function}} hooks
     */
    constructor(container, hooks = {}) {
        this.container = container;
        this.hooks = hooks;
        this.routine = null;
        this.activeBlockIdx = 0;
        this.remainingSec = 0;
        this.timerId = null;
        this.omcTimerId = null;
        this.omcTimeLeft = 60;
        this.omcCount = 0;
        this.fretboard = null;
        this.tablature = null;
        this.completedBlockFlags = [false, false, false];
        this.chosenMin = 15;
        this.langFilter = 'all';
    }

    /**
     * Monta el entrenador diario con la meta del usuario (15, 20 o 30 min).
     */
    async mount() {
        this.unmount();
        const rawGoal = Number(apiClient.currentUser?.daily_goal_minutes) || 15;
        this.chosenMin = [15, 20, 30].includes(rawGoal) ? rawGoal : 15;
        this.renderControls();
        await this.generate(this.chosenMin, this.langFilter);
    }

    /**
     * Detiene cronómetros y motor de audio al salir de la pantalla.
     */
    unmount() {
        clearInterval(this.timerId);
        clearInterval(this.omcTimerId);
        this.timerId = null;
        this.omcTimerId = null;
        audioEngine.stop();
        audioEngine.setCoachDropOut(false);
        audioEngine.setMetronomeMode('off');
        if (audioEngine.mixer) {
            audioEngine.mixer.setMuted('guitar', false);
        }
    }

    /**
     * Dibuja los selectores de duración (15 / 20 / 30 min) y filtro rápido de idioma (Todos / ES / EN).
     */
    renderControls() {
        const presets = [
            { min: 15, label: '15 min · Hábito Diario' },
            { min: 20, label: '20 min · Estándar' },
            { min: 30, label: '30 min · Intensivo' },
        ];
        const langs = [
            { id: 'all', label: 'Todos (ES + EN)' },
            { id: 'es', label: 'Indie-Rock ES' },
            { id: 'en', label: 'Indie-Rock EN' },
        ];

        this.container.innerHTML = `
            <section class="routine-shell">
                <header class="section-header">
                    <div>
                        <h2>Entrenamiento Diario Guiado (Micro-Sesión 15–30 min)</h2>
                        <p class="muted">Regla 20% Calentamiento/1-Min Changes · 30% Clase del Día · 50% Canción Indie/Rock aplicada</p>
                    </div>
                </header>

                <div class="card routine-config-bar">
                    <div class="duration-pills">
                        ${presets.map((p) => `<button type="button" class="btn ${p.min === this.chosenMin ? 'btn-primary' : 'btn-secondary'}" data-dur="${p.min}">${p.label}</button>`).join('')}
                    </div>
                    <div class="duration-pills">
                        ${langs.map((lg) => `<button type="button" class="btn btn-xs ${lg.id === this.langFilter ? 'btn-primary' : 'btn-ghost'}" data-lang="${lg.id}">${lg.label}</button>`).join('')}
                    </div>
                    <button type="button" class="btn btn-accent-outline btn-xs" id="btn-regen-routine">↻ Otra Canción</button>
                </div>

                <div id="routine-plan-mount"></div>
            </section>
        `;

        this.container.querySelectorAll('[data-dur]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.chosenMin = Number(btn.dataset.dur);
                this.container.querySelectorAll('[data-dur]').forEach((b) => {
                    b.className = Number(b.dataset.dur) === this.chosenMin ? 'btn btn-primary' : 'btn btn-secondary';
                });
                this.generate(this.chosenMin, this.langFilter);
            });
        });

        this.container.querySelectorAll('[data-lang]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.langFilter = btn.dataset.lang;
                this.container.querySelectorAll('[data-lang]').forEach((b) => {
                    b.className = b.dataset.lang === this.langFilter ? 'btn btn-xs btn-primary' : 'btn btn-xs btn-ghost';
                });
                this.generate(this.chosenMin, this.langFilter);
            });
        });

        this.container.querySelector('#btn-regen-routine').addEventListener('click', () => {
            this.generate(this.chosenMin, this.langFilter);
        });
    }

    /**
     * Genera la sesión diaria y carga el bloque inicial en el mástil interactivo integrado.
     *
     * @param {number} minutes Duración total.
     * @param {string} langFilter Filtro idioma ('all' | 'es' | 'en').
     */
    async generate(minutes, langFilter) {
        clearInterval(this.timerId);
        clearInterval(this.omcTimerId);
        this.timerId = null;
        this.omcTimerId = null;
        audioEngine.stop();

        const res = await apiClient.generateRoutine(minutes, langFilter);
        this.routine = res.routine;
        this.activeBlockIdx = 0;
        this.completedBlockFlags = [false, false, false];
        this.remainingSec = this.routine.blocks[0].minutes * 60;
        await this.renderPlanAndLoadStage();
    }

    /**
     * Formatea segundos en mm:ss.
     *
     * @param {number} sec Segundos restantes.
     * @returns {string}
     */
    formatMmSs(sec) {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    /**
     * Inicia el cronómetro del bloque si aún no está corriendo.
     */
    ensureBlockTimerRunning() {
        if (this.timerId) return;
        const startBtn = this.container.querySelector('#btn-routine-timer');
        if (startBtn) startBtn.textContent = '⏸ Pausar Reloj';
        this.timerId = setInterval(() => {
            if (this.remainingSec > 0) {
                this.remainingSec -= 1;
                const clk = this.container.querySelector('#routine-clock');
                if (clk) clk.textContent = this.formatMmSs(this.remainingSec);
            } else {
                this.completeCurrentBlockAndAdvance();
            }
        }, 1000);
    }

    /**
     * Renderiza los 3 bloques y monta el escenario activo (con One-Minute Changes en Bloque 1 y Truco Clave en Bloque 2).
     */
    async renderPlanAndLoadStage() {
        clearInterval(this.omcTimerId);
        this.omcTimerId = null;
        this.omcTimeLeft = 60;
        this.omcCount = 0;

        const mount = this.container.querySelector('#routine-plan-mount');
        const blocks = this.routine.blocks;
        const activeBlock = blocks[this.activeBlockIdx];
        const lessonBlock = blocks[1];
        const user = apiClient.currentUser || {};
        const leftHanded = Boolean(user.left_handed_mode);

        let stageSong = null;
        let loopBars = 4;
        let initialSpeed = 100;
        let stageSubtitle = '';
        let strumPattern = [];
        let pivotFingers = [];
        let keyTip = '';

        if (activeBlock.id === 'warmup') {
            stageSong = buildWarmupPseudoSong(lessonBlock.lesson?.id || 1, user.preferred_tuning || 'Standard E');
            loopBars = 4;
            initialSpeed = 90;
            strumPattern = ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U'];
            stageSubtitle = `${activeBlock.exercise} · Haz primero 1 minuto de cambios abajo y luego 2 minutos con la banda.`;
        } else if (activeBlock.id === 'lesson' && activeBlock.lesson) {
            const built = buildLessonPseudoSong(activeBlock.lesson, user.preferred_tuning || 'Standard E');
            stageSong = built.pseudoSong;
            loopBars = built.totalBars;
            initialSpeed = 65;
            strumPattern = activeBlock.lesson.strum_pattern || activeBlock.lesson.fretboard_json?.strum_pattern || [];
            pivotFingers = activeBlock.lesson.pivot_fingers || activeBlock.lesson.fretboard_json?.pivot_fingers || [];
            const pt = activeBlock.lesson.pro_trick;
            keyTip = pt ? `${pt.title} (${pt.source_method}): ${pt.body}` : (activeBlock.lesson.key_tip || '');
            stageSubtitle = `Clase #${activeBlock.lesson.order_index}: ${activeBlock.lesson.objective || activeBlock.lesson.title}`;
        } else if (activeBlock.id === 'repertoire' && activeBlock.song) {
            stageSong = activeBlock.song;
            loopBars = Math.min(16, stageSong.sync_notes_json?.total_bars || 16);
            initialSpeed = 80;
            strumPattern = ['D', '-', 'D', 'U', '-', 'U', 'D', 'U'];
            stageSubtitle = `${stageSong.title} (${stageSong.artist}) · Bucle de 16 compases al 80% con Bajo y Batería (${stageSong.tuning}).`;
        }

        const omcPair = activeBlock.id === 'warmup' ? activeBlock.one_minute_pair : null;
        const omcPivots = omcPair ? findPivotFingers(omcPair.a, omcPair.b).map((p) => p.finger) : [];

        mount.innerHTML = `
            <div class="card routine-timer-bar">
                <div>
                    <span class="badge badge-accent">Paso ${this.activeBlockIdx + 1} de 3</span>
                    <strong id="routine-active-title">${activeBlock.title}</strong>
                </div>
                <div class="routine-timer-controls">
                    <span class="timer-readout" id="routine-clock">${this.formatMmSs(this.remainingSec)}</span>
                    <button type="button" class="btn btn-secondary" id="btn-routine-timer">${this.timerId ? '⏸ Pausar Reloj' : '⏱ Iniciar Reloj'}</button>
                    <button type="button" class="btn btn-primary" id="btn-routine-next">
                        ${this.activeBlockIdx < 2 ? '✓ Completar Paso y Seguir →' : '★ Finalizar Entrenamiento (+XP)'}
                    </button>
                </div>
            </div>

            <div class="routine-blocks-grid">
                ${blocks.map((b, idx) => `
                    <article class="card routine-block-card ${idx === this.activeBlockIdx ? 'active-block' : ''} ${this.completedBlockFlags[idx] ? 'done-block' : ''}" data-select-block="${idx}">
                        <div class="block-head">
                            <span class="badge ${idx === this.activeBlockIdx ? 'badge-accent' : ''}">${b.minutes} min (${b.percentage}%)</span>
                            ${this.completedBlockFlags[idx] ? '<span class="badge badge-success">✓ Hecho</span>' : ''}
                            <h3>${b.title}</h3>
                        </div>
                        ${b.id === 'warmup' ? `
                            <p class="muted">${b.exercise}</p>
                            ${b.one_minute_pair ? `<small class="badge badge-pivot">★ 1-Min Changes: ${b.one_minute_pair.a} ↔ ${b.one_minute_pair.b}</small>` : ''}
                            ${b.srs_items && b.srs_items.length > 0
                                ? `<small class="badge badge-warn">${b.srs_items.length} repaso(s) SRS hoy</small>`
                                : '<small class="muted">Cola SRS al día ✓</small>'}
                        ` : ''}
                        ${b.id === 'lesson' && b.lesson ? `
                            <p><strong>Clase #${b.lesson.order_index}:</strong> ${b.lesson.title}</p>
                            <p class="muted">${b.lesson.bpm_default} BPM · 65% → 85% → 100% Solo Banda</p>
                        ` : ''}
                        ${b.id === 'repertoire' && b.song ? `
                            <p><strong>${b.song.title}</strong> — ${b.song.artist}</p>
                            <p class="muted">${b.song.genre === 'indie_es' ? '🇪🇸 Indie/Rock ES' : '🇬🇧🇺🇸 Indie/Rock EN'} · ${b.song.bpm} BPM · ${b.song.tuning}</p>
                        ` : ''}
                    </article>
                `).join('')}
            </div>

            ${omcPair ? `
                <article class="card inline-omc-card">
                    <div class="panel-header-row">
                        <div>
                            <span class="badge badge-pivot">⚡ Reto 1-Minuto Integrado</span>
                            <h3>Cambios Limpios: ${omcPair.a} ↔ ${omcPair.b}</h3>
                            <p class="muted">${omcPair.hint}</p>
                        </div>
                        <div class="routine-timer-controls">
                            <span class="badge badge-warn" id="inline-omc-clock">60s</span>
                            <strong id="inline-omc-count" style="font-size:1.35rem;color:var(--accent-primary);">0</strong>
                            <button type="button" class="btn btn-xs btn-primary" id="btn-inline-omc-start">▶ Iniciar 60s</button>
                            <button type="button" class="btn btn-xs btn-secondary" id="btn-inline-omc-tap" disabled>+1 Cambio</button>
                        </div>
                    </div>
                    <div class="inline-omc-diagrams">
                        <div class="diagram-box">${renderChordDiagramSvg(omcPair.a, leftHanded, omcPivots)}</div>
                        <div class="diagram-box">${renderChordDiagramSvg(omcPair.b, leftHanded, omcPivots)}</div>
                    </div>
                </article>
            ` : ''}

            <!-- Escenario Interactivo Integrado (sin salir de la rutina) -->
            <article class="card routine-stage-card">
                <div class="panel-header-row">
                    <div>
                        <span class="badge badge-accent">${stageSong.bpm} BPM base · ${stageSong.tuning}</span>
                        <h3>${stageSong.title}</h3>
                        <p class="muted">${stageSubtitle}</p>
                    </div>
                    <div class="routine-stage-jumps">
                        ${activeBlock.id === 'lesson' && activeBlock.lesson ? `<button type="button" class="btn btn-xs btn-ghost" id="btn-open-full-lesson">Ver Teoría Completa ↗</button>` : ''}
                        ${activeBlock.id === 'repertoire' && activeBlock.song ? `<button type="button" class="btn btn-xs btn-ghost" id="btn-open-full-song">Abrir Canción Completa (${activeBlock.song.sync_notes_json?.total_bars || 64} compases) ↗</button>` : ''}
                    </div>
                </div>

                ${keyTip ? `<div class="key-tip-banner"><strong>💡 El truco clave de hoy:</strong> ${keyTip}</div>` : ''}

                <div class="transport-main-btns">
                    <button type="button" class="btn btn-primary" id="btn-stage-play">▶ Tocar Ahora con Banda</button>
                    <button type="button" class="btn btn-secondary" id="btn-stage-stop">■ Detener</button>
                    <div class="stage-speed-pills">
                        <button type="button" class="btn btn-xs ${initialSpeed <= 65 ? 'btn-primary' : 'btn-secondary'}" data-spd-pill="65" data-mute="0">65% Guía</button>
                        <button type="button" class="btn btn-xs ${initialSpeed === 85 ? 'btn-primary' : 'btn-secondary'}" data-spd-pill="85" data-mute="0">85% Fluidez</button>
                        <button type="button" class="btn btn-xs btn-secondary" data-spd-pill="100" data-mute="1">100% Solo Banda</button>
                    </div>
                    <select id="sel-stage-metro">
                        <option value="quarters" ${activeBlock.id !== 'repertoire' ? 'selected' : ''}>Claqueta: Pulso Negras</option>
                        <option value="eighths">Claqueta: Corcheas</option>
                        <option value="off" ${activeBlock.id === 'repertoire' ? 'selected' : ''}>Claqueta: Off</option>
                    </select>
                    <label class="toggle-chip">
                        <input type="checkbox" id="chk-stage-coach"> Entrenador (1 Guía / 1 Solo Banda)
                    </label>
                </div>

                <div id="routine-tab-mount" class="tablature-mount"></div>
                <div id="routine-fret-mount" class="fretboard-mount"></div>
            </article>
        `;

        // Conectar widget inline de One-Minute Changes (Bloque 1)
        if (omcPair) {
            const omcStartBtn = mount.querySelector('#btn-inline-omc-start');
            const omcTapBtn = mount.querySelector('#btn-inline-omc-tap');
            const omcClk = mount.querySelector('#inline-omc-clock');
            const omcCnt = mount.querySelector('#inline-omc-count');

            omcStartBtn.addEventListener('click', () => {
                clearInterval(this.omcTimerId);
                this.omcTimeLeft = 60;
                this.omcCount = 0;
                omcCnt.textContent = '0';
                omcClk.textContent = '60s';
                omcTapBtn.disabled = false;
                omcStartBtn.disabled = true;
                this.ensureBlockTimerRunning();

                this.omcTimerId = setInterval(async () => {
                    this.omcTimeLeft -= 1;
                    omcClk.textContent = `${this.omcTimeLeft}s`;
                    if (this.omcTimeLeft <= 0) {
                        clearInterval(this.omcTimerId);
                        this.omcTimerId = null;
                        omcTapBtn.disabled = true;
                        omcStartBtn.disabled = false;
                        await apiClient.saveChordChange({
                            chord_a: omcPair.a,
                            chord_b: omcPair.b,
                            changes_per_minute: this.omcCount,
                            detection_mode: 'manual',
                        }).catch(() => {});
                        if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();
                    }
                }, 1000);
            });

            omcTapBtn.addEventListener('click', () => {
                this.omcCount += 1;
                omcCnt.textContent = String(this.omcCount);
            });
        }

        await audioEngine.loadSong(stageSong, 'standard');
        audioEngine.loopEnabled = true;
        audioEngine.loopStartBar = 1;
        audioEngine.loopEndBar = loopBars;
        audioEngine.setSpeedPct(initialSpeed);
        audioEngine.setMetronomeMode(activeBlock.id === 'repertoire' ? 'off' : 'quarters');
        audioEngine.mixer.setMuted('guitar', false);

        this.fretboard = new FretboardView(mount.querySelector('#routine-fret-mount'), {
            onNoteClick: async (str, fret) => {
                await audioEngine.ensureContext(true);
                const midi = getStringFretMidi(str, fret, stageSong.tuning, stageSong.capo_fret || 0, 0);
                audioEngine.guitarSynth.triggerNote(midi, audioEngine.ctx.currentTime, 0.75, 'normal', audioEngine.a4Hz);
            },
        });
        this.fretboard.configure({
            leftHanded,
            tuning: stageSong.tuning,
            capoFret: stageSong.capo_fret || 0,
            scaleOverlay: activeBlock.lesson?.fretboard_json?.scale_overlay || null,
            pivotFingers,
        });
        this.tablature = new TablatureView(mount.querySelector('#routine-tab-mount'));

        const drawFrame = (beat = audioEngine.currentBeat) => {
            const frame = {
                currentBeat: beat,
                beatDurationSec: audioEngine.getBeatDurationSec(),
                beatsPerBar: audioEngine.beatsPerBar,
                totalBeats: audioEngine.totalBeats,
                events: audioEngine.getActiveEvents(),
                strumPattern,
                loopEnabled: true,
                loopStartBar: 1,
                loopEndBar: loopBars,
                isWaiting: false,
                waitingEvent: null,
            };
            this.fretboard.renderFrame(frame);
            this.tablature.renderFrame(frame);
        };
        drawFrame(0);

        audioEngine.callbacks.onFrame = (frameData) => {
            const full = {
                ...frameData,
                events: audioEngine.getActiveEvents(),
                strumPattern,
                loopEnabled: true,
                loopStartBar: 1,
                loopEndBar: loopBars,
            };
            this.fretboard.renderFrame(full);
            this.tablature.renderFrame(full);
        };

        const playBtn = mount.querySelector('#btn-stage-play');
        playBtn.addEventListener('click', async () => {
            if (audioEngine.isPlaying) {
                audioEngine.pause();
                playBtn.textContent = '▶ Tocar Ahora con Banda';
            } else {
                this.ensureBlockTimerRunning();
                await audioEngine.start();
                playBtn.textContent = '⏸ Pausar Audio';
            }
        });

        mount.querySelector('#btn-stage-stop').addEventListener('click', () => {
            audioEngine.stop();
            playBtn.textContent = '▶ Tocar Ahora con Banda';
            drawFrame(0);
        });

        mount.querySelectorAll('[data-spd-pill]').forEach((pill) => {
            pill.addEventListener('click', () => {
                const spd = Number(pill.dataset.spdPill);
                const muteGuide = pill.dataset.mute === '1';
                audioEngine.setSpeedPct(spd);
                if (!audioEngine.coachDropOutEnabled) {
                    audioEngine.mixer.setMuted('guitar', muteGuide);
                }
                mount.querySelectorAll('[data-spd-pill]').forEach((p) => {
                    p.className = p === pill ? 'btn btn-xs btn-primary' : 'btn btn-xs btn-secondary';
                });
            });
        });

        mount.querySelector('#sel-stage-metro').addEventListener('change', (e) => {
            audioEngine.setMetronomeMode(e.target.value);
        });

        mount.querySelector('#chk-stage-coach').addEventListener('change', (e) => {
            audioEngine.setCoachDropOut(e.target.checked);
            if (e.target.checked) audioEngine.mixer.setMuted('guitar', false);
        });

        mount.querySelectorAll('[data-select-block]').forEach((card) => {
            card.addEventListener('click', () => {
                const idx = Number(card.dataset.selectBlock);
                if (idx === this.activeBlockIdx) return;
                audioEngine.stop();
                this.activeBlockIdx = idx;
                this.remainingSec = this.routine.blocks[idx].minutes * 60;
                this.renderPlanAndLoadStage();
            });
        });

        const timerBtn = mount.querySelector('#btn-routine-timer');
        timerBtn.addEventListener('click', () => {
            if (this.timerId) {
                clearInterval(this.timerId);
                this.timerId = null;
                timerBtn.textContent = '⏱ Reanudar Reloj';
            } else {
                this.ensureBlockTimerRunning();
            }
        });

        mount.querySelector('#btn-routine-next').addEventListener('click', () => {
            this.completeCurrentBlockAndAdvance();
        });

        const fullLessonBtn = mount.querySelector('#btn-open-full-lesson');
        if (fullLessonBtn && activeBlock.lesson) {
            fullLessonBtn.addEventListener('click', () => this.hooks.onOpenLesson(activeBlock.lesson.id));
        }

        const fullSongBtn = mount.querySelector('#btn-open-full-song');
        if (fullSongBtn && activeBlock.song) {
            fullSongBtn.addEventListener('click', () => this.hooks.onOpenSong(activeBlock.song.id));
        }
    }

    /**
     * Registra el progreso real del bloque completado y avanza al siguiente paso.
     */
    async completeCurrentBlockAndAdvance() {
        clearInterval(this.timerId);
        clearInterval(this.omcTimerId);
        this.timerId = null;
        this.omcTimerId = null;
        audioEngine.stop();

        const block = this.routine.blocks[this.activeBlockIdx];
        this.completedBlockFlags[this.activeBlockIdx] = true;

        if (block.id === 'lesson' && block.lesson) {
            await apiClient.saveLessonProgress(block.lesson.id, {
                accuracy: 88,
                duration_seconds: block.minutes * 60,
            }).catch(() => {});
        } else if (block.id === 'repertoire' && block.song) {
            await apiClient.saveSongMastery(block.song.id, {
                max_speed_pct: audioEngine.speedPct,
                accuracy_pct: 90,
                tier: 'standard',
                practice_seconds: block.minutes * 60,
            }).catch(() => {});
        }

        if (this.activeBlockIdx < 2) {
            this.activeBlockIdx += 1;
            this.remainingSec = this.routine.blocks[this.activeBlockIdx].minutes * 60;
            await this.renderPlanAndLoadStage();
            this.ensureBlockTimerRunning();
        } else {
            await this.finishRoutine();
        }
    }

    /**
     * Concluye el entrenamiento diario, otorga XP, actualiza la racha y muestra resumen.
     */
    async finishRoutine() {
        clearInterval(this.timerId);
        clearInterval(this.omcTimerId);
        this.timerId = null;
        this.omcTimerId = null;
        audioEngine.stop();

        const lessonDone = this.routine.blocks[1]?.lesson;
        const songDone = this.routine.blocks[2]?.song;
        const res = await apiClient.savePracticeSession({
            duration_seconds: this.routine.total_minutes * 60,
            routine_config: { minutes: this.routine.total_minutes, lang: this.langFilter },
            completed_blocks: this.routine.blocks.map((b) => b.id),
        });
        if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();

        const mount = this.container.querySelector('#routine-plan-mount');
        mount.innerHTML = `
            <div class="card routine-done-card">
                <span class="badge badge-success">✓ Entrenamiento Diario Completado</span>
                <h3>¡Gran sesión de ${this.routine.total_minutes} minutos!</h3>
                <p>Has ganado <strong>+${res.xp_gained} XP</strong>, mantenido tu racha diaria y registrado progreso real en:</p>
                <ul>
                    ${lessonDone ? `<li><strong>Clase #${lessonDone.order_index}:</strong> ${lessonDone.title}</li>` : ''}
                    ${songDone ? `<li><strong>Repertorio:</strong> ${songDone.title} — ${songDone.artist}</li>` : ''}
                </ul>
                <div class="hero-actions">
                    <button type="button" class="btn btn-primary" id="btn-new-routine">Nueva Micro-Sesión</button>
                    ${songDone ? `<button type="button" class="btn btn-secondary" id="btn-go-song">Tocar ${songDone.title} Completa</button>` : ''}
                </div>
            </div>
        `;
        mount.querySelector('#btn-new-routine').addEventListener('click', () => this.mount());
        const goSong = mount.querySelector('#btn-go-song');
        if (goSong && songDone) {
            goSong.addEventListener('click', () => this.hooks.onOpenSong(songDone.id));
        }
    }
}
```

### `public_html/js/ui/songs_view.js`

```javascript
/**
 * Vista del Catálogo Maestro de 200+ canciones con filtros por Nivel, Género, Afinación y búsqueda.
 */

import { apiClient } from '../store/api_client.js';
import { TUNINGS } from '../config/tunings.js';

export class SongsView {
    /**
     * Inicializa el catálogo de canciones.
     *
     * @param {HTMLElement} container Contenedor destino.
     * @param {{onOpenSong: Function}} hooks Callbacks de navegación.
     */
    constructor(container, hooks = {}) {
        this.container = container;
        this.hooks = hooks;
        this.filters = { level: 'all', genre: 'all', tuning: 'all', q: '' };
    }

    /**
     * Monta la vista y ejecuta la primera carga de canciones.
     */
    async mount() {
        this.renderSkeleton();
        await this.refreshSongs();
    }

    /**
     * Limpia recursos si fuera necesario al cambiar de vista.
     */
    unmount() {}

    /**
     * Dibuja la cabecera y barra de filtros del catálogo.
     */
    renderSkeleton() {
        const tuningOpts = Object.keys(TUNINGS)
            .map((t) => `<option value="${t}">${t}</option>`)
            .join('');

        this.container.innerHTML = `
            <section class="songs-shell">
                <header class="section-header">
                    <div>
                        <h2>Repertorio Maestro de Canciones</h2>
                        <p class="muted" id="songs-count-label">Cargando catálogo...</p>
                    </div>
                </header>

                <div class="card filters-bar">
                    <input type="search" id="flt-search" placeholder="Buscar título o artista (ej. Arctic Monkeys, Vetusta, AC/DC)...">
                    <select id="flt-level">
                        <option value="all">Todos los niveles</option>
                        <option value="0">Nivel 0 · Iniciación</option>
                        <option value="1">Nivel 1 · Básico</option>
                        <option value="2">Nivel 2 · Intermedio</option>
                        <option value="3">Nivel 3 · Intermedio-Alto</option>
                        <option value="4">Nivel 4 · Avanzado</option>
                    </select>
                    <select id="flt-genre">
                        <option value="all">Todos los géneros</option>
                        <option value="rock">Rock (70)</option>
                        <option value="indie_uk">Indie Inglés (65)</option>
                        <option value="indie_es">Indie Español (65)</option>
                        <option value="custom">Mis Importaciones MP3</option>
                    </select>
                    <select id="flt-tuning">
                        <option value="all">Todas las afinaciones</option>
                        ${tuningOpts}
                    </select>
                </div>

                <div class="songs-grid" id="songs-grid"></div>
            </section>
        `;

        const trigger = () => {
            this.filters.q = this.container.querySelector('#flt-search').value.trim();
            this.filters.level = this.container.querySelector('#flt-level').value;
            this.filters.genre = this.container.querySelector('#flt-genre').value;
            this.filters.tuning = this.container.querySelector('#flt-tuning').value;
            this.refreshSongs();
        };

        this.container.querySelector('#flt-search').addEventListener('input', trigger);
        this.container.querySelector('#flt-level').addEventListener('change', trigger);
        this.container.querySelector('#flt-genre').addEventListener('change', trigger);
        this.container.querySelector('#flt-tuning').addEventListener('change', trigger);
    }

    /**
     * Consulta las canciones filtradas y renderiza las tarjetas de repertorio.
     */
    async refreshSongs() {
        const res = await apiClient.getSongs(this.filters);
        const label = this.container.querySelector('#songs-count-label');
        const grid = this.container.querySelector('#songs-grid');

        if (label) {
            label.textContent = `Mostrando ${res.songs.length} de ${res.total} canciones disponibles`;
        }

        const genreLabels = { rock: 'Rock', indie_uk: 'Indie UK', indie_es: 'Indie ES', custom: 'Personal' };
        grid.innerHTML = res.songs.map((s) => {
            const amp = s.tone_preset_json?.amp || 'crunch';
            const speedBadge = s.max_speed_pct > 0 ? `<span class="badge badge-success">${s.max_speed_pct}% vel.</span>` : '';
            return `
                <article class="card song-card">
                    <div class="song-card-top">
                        <span class="badge badge-accent">Niv. ${s.difficulty_level}</span>
                        <span class="badge">${genreLabels[s.genre] || s.genre}</span>
                        ${speedBadge}
                    </div>
                    <h3>${s.title}</h3>
                    <p class="muted">${s.artist}</p>
                    <div class="song-card-specs">
                        <span>${s.bpm} BPM</span>
                        <span>${s.tuning}</span>
                        ${s.capo_fret > 0 ? `<span>Capo ${s.capo_fret}</span>` : ''}
                        <span>Ampli: ${amp}</span>
                    </div>
                    <button type="button" class="btn btn-primary btn-full" data-play-song="${s.id}">▶ Practicar en Reproductor</button>
                </article>
            `;
        }).join('');

        grid.querySelectorAll('[data-play-song]').forEach((btn) => {
            btn.addEventListener('click', () => {
                if (this.hooks.onOpenSong) this.hooks.onOpenSong(Number(btn.dataset.playSong));
            });
        });
    }
}

```

### `public_html/js/ui/tablature_view.js`

```js
/**
 * Tablatura deslizante sincronizada en Canvas de alta resolución via requestAnimationFrame.
 * Muestra las 6 cuerdas, compases, técnicas (PM, h, p, /, b, ~), flechas de rasgueo y bucle A-B.
 */

const FINGER_COLORS = {
    0: '#38BDF8',
    1: '#3B82F6',
    2: '#22C55E',
    3: '#F97316',
    4: '#A855F7',
};

const TECH_GLYPHS = {
    pm: 'PM',
    ho: 'h',
    po: 'p',
    slide_up: '/',
    slide_down: '\\',
    bend_half: 'b½',
    bend_full: 'b1',
    vibrato: '~',
    harmonic: '<>',
    pinch: 'PH',
    tap: 'T',
    ghost: '()',
};

export class TablatureView {
    /**
     * Inicializa el lienzo Canvas de tablatura dentro del contenedor HTML.
     *
     * @param {HTMLElement} container Contenedor destino.
     */
    constructor(container) {
        this.container = container;
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'tablature-canvas';
        this.container.innerHTML = '';
        this.container.appendChild(this.canvas);
        this.ctx = this.canvas.getContext('2d');
        this.pixelsPerBeat = 110;
        this.playheadX = 160;
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    /**
     * Ajusta el tamaño físico del Canvas al DPR de pantalla para nitidez Retina/HiDPI.
     */
    resize() {
        const rect = this.container.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const w = Math.max(320, rect.width || 900);
        const h = 225;
        this.canvas.width = Math.floor(w * dpr);
        this.canvas.height = Math.floor(h * dpr);
        this.canvas.style.width = `${w}px`;
        this.canvas.style.height = `${h}px`;
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.logicalWidth = w;
        this.logicalHeight = h;
    }

    /**
     * Dibuja la fila superior "Mano Péndulo" (Strumming Guide) sincronizada con el pulso activo.
     * Muestra flechas grandes ↓ (Down), ↑ (Up) y (↓)/(↑) en gris tenue para golpes fantasma en el aire.
     *
     * @param {CanvasRenderingContext2D} ctx Contexto 2D.
     * @param {number} w Ancho lógico.
     * @param {object} frame Estado actual del reloj de audio.
     */
    renderPendulumStrip(ctx, w, frame) {
        const pattern = Array.isArray(frame.strumPattern) && frame.strumPattern.length > 0 ? frame.strumPattern : null;
        if (!pattern) return 0;

        const stripH = 30;
        ctx.fillStyle = '#141e30';
        ctx.fillRect(0, 0, w, stripH);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, stripH);
        ctx.lineTo(w, stripH);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '700 10px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('MANO PÉNDULO', 10, 19);

        const beatsInBar = frame.beatsPerBar || 4;
        const beatMod = ((frame.currentBeat % beatsInBar) + beatsInBar) % beatsInBar;
        const stepsPerBeat = pattern.length / beatsInBar;
        const activeIdx = Math.floor(beatMod * stepsPerBeat) % pattern.length;

        const startX = 118;
        const usableW = Math.min(480, Math.max(200, w - startX - 16));
        const slotW = usableW / pattern.length;

        pattern.forEach((token, idx) => {
            const cx = startX + idx * slotW + slotW / 2;
            const isActive = idx === activeIdx;
            const isDownSlot = idx % 2 === 0;
            const isGhost = token === '-';
            const glyph = isGhost
                ? (isDownSlot ? '(↓)' : '(↑)')
                : (token === 'U' ? '↑' : '↓');

            if (isActive) {
                ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
                ctx.beginPath();
                ctx.roundRect(cx - 18, 3, 36, 24, 6);
                ctx.fill();
            }

            ctx.fillStyle = isActive
                ? '#fbbf24'
                : (isGhost ? 'rgba(148, 163, 184, 0.42)' : '#38bdf8');
            ctx.font = `${isActive ? '900 16px' : (isGhost ? '600 13px' : '800 15px')} system-ui, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(glyph, cx, 20);
        });

        return stripH;
    }

    /**
     * Dibuja el fotograma actual de la tablatura deslizante sincronizado con currentBeat.
     *
     * @param {{currentBeat: number, beatsPerBar: number, totalBeats: number, events: Array, loopEnabled: boolean, loopStartBar: number, loopEndBar: number, isWaiting: boolean, strumPattern?: string[]}} frame
     */
    renderFrame(frame) {
        const ctx = this.ctx;
        const w = this.logicalWidth;
        const h = this.logicalHeight;
        if (!w || !h) return;

        ctx.clearRect(0, 0, w, h);

        // Fondo oscuro de estudio
        ctx.fillStyle = '#0f1623';
        ctx.fillRect(0, 0, w, h);

        const stripOffset = this.renderPendulumStrip(ctx, w, frame);
        const topY = stripOffset + 40;
        const bottomY = h - 26;
        const stringGap = (bottomY - topY) / 5;
        const pxPerBeat = this.pixelsPerBeat;
        const originX = this.playheadX - frame.currentBeat * pxPerBeat;

        // Sombrear región de bucle A-B
        if (frame.loopEnabled) {
            const loopStartX = originX + (frame.loopStartBar - 1) * frame.beatsPerBar * pxPerBeat;
            const loopEndX = originX + frame.loopEndBar * frame.beatsPerBar * pxPerBeat;
            ctx.fillStyle = 'rgba(56, 189, 248, 0.09)';
            ctx.fillRect(loopStartX, topY - 12, loopEndX - loopStartX, bottomY - topY + 24);
        }

        // Líneas de las 6 cuerdas con etiqueta clara para principiantes (1ª fina arriba .. 6ª gruesa abajo)
        const labels = ['1ª e', '2ª B', '3ª G', '4ª D', '5ª A', '6ª E'];
        ctx.font = '700 10px system-ui, sans-serif';
        for (let s = 1; s <= 6; s++) {
            const y = topY + (s - 1) * stringGap;
            ctx.strokeStyle = s === 6 ? 'rgba(148, 163, 184, 0.55)' : 'rgba(148, 163, 184, 0.35)';
            ctx.lineWidth = s >= 5 ? 1.6 : 1;
            ctx.beginPath();
            ctx.moveTo(40, y);
            ctx.lineTo(w, y);
            ctx.stroke();

            ctx.fillStyle = s === 6 ? '#e2e8f0' : '#94a3b8';
            ctx.textAlign = 'left';
            ctx.fillText(labels[s - 1], 6, y + 3.5);
        }

        // Líneas divisorias de compás y tiempos
        const totalBars = Math.ceil(frame.totalBeats / frame.beatsPerBar);
        for (let bar = 1; bar <= totalBars + 1; bar++) {
            const beatPos = (bar - 1) * frame.beatsPerBar;
            const x = originX + beatPos * pxPerBeat;
            if (x < 25 || x > w + 40) continue;

            ctx.strokeStyle = 'rgba(226, 232, 240, 0.38)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x, topY - 8);
            ctx.lineTo(x, bottomY + 8);
            ctx.stroke();

            if (bar <= totalBars) {
                ctx.fillStyle = '#64748b';
                ctx.font = '600 11px system-ui, sans-serif';
                ctx.textAlign = 'left';
                ctx.fillText(`Compás ${bar}`, x + 5, stripOffset + 15);
            }
        }

        // Eventos (notas, acordes, rasgueo y técnica)
        for (const ev of frame.events) {
            const x = originX + ev.startBeat * pxPerBeat;
            if (x < -40 || x > w + 40) continue;

            const isCurrent = frame.currentBeat >= ev.startBeat && frame.currentBeat < ev.endBeat;
            if (ev.chord) {
                ctx.fillStyle = isCurrent ? '#fbbf24' : '#e2e8f0';
                ctx.font = '700 13px system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(ev.chord, x, stripOffset + 28);
            }

            if (ev.strum) {
                ctx.fillStyle = '#38bdf8';
                ctx.font = '700 12px system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(ev.strum === 'U' ? '↑' : '↓', x, bottomY + 20);
            }

            (ev.notes || []).forEach((n) => {
                const y = topY + (n.string - 1) * stringGap;
                const color = FINGER_COLORS[n.finger] || FINGER_COLORS[1];

                ctx.roundRect(x - 12, y - 10, 24, 20, 5);
                ctx.fill();
                ctx.stroke();

                const techText = TECH_GLYPHS[n.tech] || '';
                ctx.fillStyle = isCurrent ? '#0b0f17' : '#f8fafc';
                ctx.font = '700 12px system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(`${n.fret}${techText}`, x, y + 4);
            });
        }

        // Leyenda clara en pie para principiantes absolutos
        ctx.fillStyle = '#64748b';
        ctx.font = '600 10px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('TAB: Línea = Cuerda (6ª abajo = la más gruesa) · Número = Traste (0 = al aire sin pisar) · Color = Dedo', 10, h - 5);

        // Cursor vertical fijo de reproducción (Playhead)
        ctx.strokeStyle = frame.isWaiting ? '#facc15' : '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(this.playheadX, 10);
        ctx.lineTo(this.playheadX, h - 6);
        ctx.stroke();
    }
}
```

### `public_html/js/ui/tuner_modal.js`

```javascript
/**
 * Modal global de Afinador Cromático con aguja SVG ±50 cents, calibración A4,
 * soporte para las 8 afinaciones del proyecto y tonos de referencia audibles.
 */

import { TUNINGS, midiToFreq } from '../config/tunings.js';
import { micInput } from '../dsp/mic_input.js';
import { audioEngine } from '../audio/audio_engine.js';

export class TunerModal {
    /**
     * Inicializa el modal del afinador sobre el nodo raíz proporcionado.
     *
     * @param {HTMLElement} modalRoot Contenedor del diálogo modal.
     */
    constructor(modalRoot) {
        this.root = modalRoot;
        this.isOpen = false;
        this.tuningName = 'Standard E';
        this.a4Hz = 440;
        this.unsubscribeMic = null;
        this.render();
    }

    /**
     * Dibuja la estructura HTML del afinador cromático.
     */
    render() {
        const tuningOptions = Object.entries(TUNINGS)
            .map(([key, obj]) => `<option value="${key}" ${key === this.tuningName ? 'selected' : ''}>${obj.label}</option>`)
            .join('');

        this.root.innerHTML = `
            <div class="modal-backdrop" data-close-tuner></div>
            <div class="modal-card tuner-card" role="dialog" aria-modal="true" aria-label="Afinador cromático">
                <header class="modal-header">
                    <div>
                        <h3>Afinador Cromático de Precisión</h3>
                        <p class="muted">Detección YIN en tiempo real · 8 afinaciones integradas</p>
                    </div>
                    <button type="button" class="btn btn-ghost" data-close-tuner aria-label="Cerrar afinador">✕</button>
                </header>

                <div class="tuner-controls-row">
                    <label>
                        <span>Afinación</span>
                        <select id="tuner-tuning-select">${tuningOptions}</select>
                    </label>
                    <label>
                        <span>Referencia A4 (Hz)</span>
                        <input id="tuner-a4-input" type="number" min="430" max="450" step="1" value="${this.a4Hz}">
                    </label>
                    <button type="button" id="tuner-mic-btn" class="btn btn-primary">Activar Micrófono</button>
                </div>

                <div class="tuner-gauge-box">
                    <svg viewBox="0 0 320 150" class="tuner-svg">
                        <path d="M 40 130 A 120 120 0 0 1 280 130" fill="none" stroke="#334155" stroke-width="10" stroke-linecap="round"/>
                        <path d="M 145 11 A 120 120 0 0 1 175 11" fill="none" stroke="#22c55e" stroke-width="12" stroke-linecap="round"/>
                        <line id="tuner-needle" x1="160" y1="130" x2="160" y2="24" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
                        <circle cx="160" cy="130" r="8" fill="#e2e8f0"/>
                    </svg>
                    <div class="tuner-readout">
                        <span id="tuner-note-display" class="tuner-note">—</span>
                        <span id="tuner-cents-display" class="tuner-cents">Toca una cuerda o pulsa una referencia</span>
                    </div>
                </div>

                <div class="tuner-strings-grid" id="tuner-strings-grid"></div>
            </div>
        `;

        this.renderStringButtons();
        this.bindEvents();
    }

    /**
     * Dibuja los 6 botones de cuerda para la afinación actual (pulsar reproduce tono de referencia).
     */
    renderStringButtons() {
        const grid = this.root.querySelector('#tuner-strings-grid');
        const tuning = TUNINGS[this.tuningName] || TUNINGS['Standard E'];
        // Mostrar de cuerda 6 (E grave) a cuerda 1 (e aguda) de izquierda a derecha
        const items = [];
        for (let i = 5; i >= 0; i--) {
            const stringNum = i + 1;
            const midi = tuning.stringsMidi[i];
            const name = tuning.names[i];
            items.push(`
                <button type="button" class="tuner-string-btn" data-midi="${midi}">
                    <span class="str-num">Cuerda ${stringNum}</span>
                    <strong>${name}</strong>
                </button>
            `);
        }
        grid.innerHTML = items.join('');
    }

    /**
     * Conecta los eventos de UI del modal y los botones de cierre/afinación.
     */
    bindEvents() {
        this.root.querySelectorAll('[data-close-tuner]').forEach((el) => {
            el.addEventListener('click', () => this.close());
        });

        this.root.querySelector('#tuner-tuning-select').addEventListener('change', (e) => {
            this.tuningName = e.target.value;
            this.renderStringButtons();
        });

        this.root.querySelector('#tuner-a4-input').addEventListener('change', (e) => {
            this.a4Hz = Math.max(430, Math.min(450, Number(e.target.value) || 440));
            micInput.a4Hz = this.a4Hz;
        });

        this.root.querySelector('#tuner-mic-btn').addEventListener('click', () => this.toggleMic());

        this.root.querySelector('#tuner-strings-grid').addEventListener('click', async (e) => {
            const btn = e.target.closest('.tuner-string-btn');
            if (!btn) return;
            const midi = Number(btn.dataset.midi);
            await audioEngine.ensureContext();
            const freq = midiToFreq(midi, this.a4Hz);
            const osc = audioEngine.ctx.createOscillator();
            const gain = audioEngine.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = freq;
            const now = audioEngine.ctx.currentTime;
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.28, now + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
            osc.connect(gain);
            gain.connect(audioEngine.ctx.destination);
            osc.start(now);
            osc.stop(now + 1.45);
        });
    }

    /**
     * Abre el modal del afinador opcionalmente preseleccionando una afinación concreta.
     *
     * @param {string | null} preferredTuning Afinación de la canción actual.
     */
    open(preferredTuning = null) {
        if (preferredTuning && TUNINGS[preferredTuning]) {
            this.tuningName = preferredTuning;
            this.root.querySelector('#tuner-tuning-select').value = preferredTuning;
            this.renderStringButtons();
        }
        this.isOpen = true;
        this.root.classList.add('open');
    }

    /**
     * Cierra el modal del afinador y desuscribe la actualización visual.
     */
    close() {
        this.isOpen = false;
        this.root.classList.remove('open');
        if (this.unsubscribeMic) {
            this.unsubscribeMic();
            this.unsubscribeMic = null;
        }
    }

    /**
     * Activa o desactiva el micrófono para actualizar la aguja en tiempo real.
     */
    async toggleMic() {
        const btn = this.root.querySelector('#tuner-mic-btn');
        if (micInput.isRunning && this.unsubscribeMic) {
            this.unsubscribeMic();
            this.unsubscribeMic = null;
            btn.textContent = 'Activar Micrófono';
            return;
        }

        try {
            micInput.a4Hz = this.a4Hz;
            await micInput.start();
            btn.textContent = 'Micrófono Activo (Pausar)';
            this.unsubscribeMic = micInput.subscribe((data) => this.updateNeedle(data.pitchInfo));
        } catch (err) {
            this.root.querySelector('#tuner-cents-display').textContent = err.message;
        }
    }

    /**
     * Actualiza el ángulo de la aguja SVG y el color según desviación en cents.
     *
     * @param {object | null} pitchInfo Resultado devuelto por YIN + freqToNoteInfo.
     */
    updateNeedle(pitchInfo) {
        if (!this.isOpen || !pitchInfo) return;
        const noteEl = this.root.querySelector('#tuner-note-display');
        const centsEl = this.root.querySelector('#tuner-cents-display');
        const needle = this.root.querySelector('#tuner-needle');

        const clamped = Math.max(-50, Math.min(50, pitchInfo.cents));
        const angleDeg = (clamped / 50) * 55;
        const inTune = Math.abs(clamped) <= 5;

        noteEl.textContent = pitchInfo.label;
        noteEl.style.color = inTune ? '#22c55e' : '#f8fafc';
        centsEl.textContent = inTune
            ? `Afinada (${pitchInfo.freq.toFixed(1)} Hz)`
            : `${clamped > 0 ? '+' : ''}${clamped} cents · ${clamped > 0 ? 'Baja tensión' : 'Sube tensión'}`;

        needle.setAttribute('transform', `rotate(${angleDeg} 160 130)`);
        needle.setAttribute('stroke', inTune ? '#22c55e' : (Math.abs(clamped) <= 15 ? '#f59e0b' : '#ef4444'));
    }
}

```

### `public_html/manifest.json`

```json
{
  "name": "GuitarLab Studio — Plataforma de Guitarra Eléctrica",
  "short_name": "GuitarLab",
  "description": "Plataforma interactiva de aprendizaje de guitarra eléctrica: 42 lecciones, 200 canciones Rock/Indie, mástil en tiempo real, Riff Repeater, Wait Mode y afinador.",
  "start_url": "./index.html",
  "display": "standalone",
  "background_color": "#0b0f17",
  "theme_color": "#0b0f17",
  "orientation": "any",
  "icons": []
}

```

### `public_html/sw.js`

```js
/**
 * Service Worker nativo sin dependencias:
 * Network-First para el App Shell y API (evita cachés obsoletas al actualizar código)
 * con respaldo en caché para uso completamente offline.
 */

const CACHE_NAME = 'guitarlab-shell-v8';
const SHELL_ASSETS = [
    './',
    './index.html',
    './manifest.json',
    './css/tokens.css',
    './css/layout.css',
    './css/components.css',
    './js/main.js',
    './js/store/catalog_seed.js',
    './js/store/curriculum/index.js',
    './js/ui/guitar_anatomy_widget.js',
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).catch(() => {})
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        )
    );
    self.clients.claim();
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);
    if (url.pathname.includes('/api/')) {
        event.respondWith(
            fetch(req).catch(() => new Response(JSON.stringify({ ok: false, offline: true }), {
                headers: { 'Content-Type': 'application/json' },
            }))
        );
        return;
    }

    // Network-First para servir siempre código actualizado y guardar copia offline
    event.respondWith(
        fetch(req)
            .then((res) => {
                if (res && res.status === 200 && res.type === 'basic') {
                    const clone = res.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
                }
                return res;
            })
            .catch(() => caches.match(req))
    );
});
```

### `scripts/separate_stems.py`

```python
#!/usr/bin/env python3
"""
Utilidad opcional local para separar un MP3 en pistas reales (sin guitarra y sin voz)
usando Meta Demucs (modelo htdemucs_6s de 6 stems: drums, bass, guitar, vocals, piano, other).
Los archivos generados pueden cargarse directamente en la Opción A del reproductor.

Uso:
    pip install demucs
    python3 scripts/separate_stems.py "/ruta/a/cancion.mp3" ./stems_salida
"""

import os
import shutil
import subprocess
import sys


def separate_mp3_into_backing_stems(input_mp3: str, output_dir: str) -> None:
    """Ejecuta Demucs htdemucs_6s y exporta drums, bass y backing_sin_voz_ni_guitarra."""
    if not os.path.isfile(input_mp3):
        raise FileNotFoundError(f"No existe el archivo: {input_mp3}")
    if shutil.which("demucs") is None:
        raise RuntimeError("Demucs no está instalado. Instálalo con: pip install demucs")

    os.makedirs(output_dir, exist_ok=True)
    cmd = ["demucs", "-n", "htdemucs_6s", "--mp3", "-o", output_dir, input_mp3]
    subprocess.run(cmd, check=True)

    song_folder = os.path.splitext(os.path.basename(input_mp3))[0]
    stem_dir = os.path.join(output_dir, "htdemucs_6s", song_folder)
    print(f"\nPistas generadas en: {stem_dir}")
    print("Para tocar sin voces ni guitarra, carga en el reproductor (Opción A):")
    print(f"  - Batería (drums): {os.path.join(stem_dir, 'drums.mp3')}")
    print(f"  - Bajo (bass):     {os.path.join(stem_dir, 'bass.mp3')}")
    print(f"  - Otros (other):   {os.path.join(stem_dir, 'other.mp3')} (o piano.mp3)")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Uso: python3 scripts/separate_stems.py <archivo.mp3> [carpeta_salida]")
        sys.exit(1)
    mp3_path = sys.argv[1]
    out_path = sys.argv[2] if len(sys.argv) >= 3 else "./stems_output"
    separate_mp3_into_backing_stems(mp3_path, out_path)

```

### `sql/01_schema.sql`

```sql
-- ============================================================================
-- 01_schema.sql - Esquema Relacional Completo MySQL 8.0 (UTF8MB4)
-- Compatible 100% con seed_songs.sql
-- ============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(190) NOT NULL UNIQUE,
    display_name VARCHAR(80) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    level SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    xp INT UNSIGNED NOT NULL DEFAULT 0,
    streak_days INT UNSIGNED NOT NULL DEFAULT 0,
    last_practice_date DATE NULL,
    left_handed_mode TINYINT(1) NOT NULL DEFAULT 0,
    daily_goal_minutes SMALLINT UNSIGNED NOT NULL DEFAULT 20,
    preferred_tuning VARCHAR(32) NOT NULL DEFAULT 'Standard E',
    tuner_a4_hz DECIMAL(5,1) NOT NULL DEFAULT 440.0,
    wait_tolerance_cents TINYINT UNSIGNED NOT NULL DEFAULT 35,
    audio_latency_ms SMALLINT NOT NULL DEFAULT 0,
    free_explore_mode TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_tokens (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    token_hash CHAR(64) NOT NULL UNIQUE,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_tokens_user (user_id),
    INDEX idx_tokens_exp (expires_at),
    CONSTRAINT fk_tokens_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS modules (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_index TINYINT UNSIGNED NOT NULL UNIQUE,
    slug VARCHAR(64) NOT NULL UNIQUE,
    title VARCHAR(160) NOT NULL,
    level TINYINT UNSIGNED NOT NULL,
    description TEXT NOT NULL,
    badge_name VARCHAR(80) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS lessons (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    module_id INT UNSIGNED NOT NULL,
    order_index SMALLINT UNSIGNED NOT NULL UNIQUE,
    slug VARCHAR(96) NOT NULL UNIQUE,
    title VARCHAR(180) NOT NULL,
    theory_md MEDIUMTEXT NOT NULL,
    fretboard_json JSON NOT NULL,
    bpm_default SMALLINT UNSIGNED NOT NULL DEFAULT 80,
    tone_preset_json JSON NOT NULL,
    estimated_minutes TINYINT UNSIGNED NOT NULL DEFAULT 10,
    INDEX idx_lessons_module (module_id, order_index),
    CONSTRAINT fk_lessons_module FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS songs (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(180) NOT NULL,
    artist VARCHAR(150) NOT NULL,
    genre ENUM('rock','indie_uk','indie_es','custom') NOT NULL DEFAULT 'rock',
    difficulty_level TINYINT UNSIGNED NOT NULL DEFAULT 0,
    bpm SMALLINT UNSIGNED NOT NULL DEFAULT 120,
    time_signature VARCHAR(12) NOT NULL DEFAULT '4/4',
    tuning VARCHAR(32) NOT NULL DEFAULT 'Standard E',
    capo_fret TINYINT UNSIGNED NOT NULL DEFAULT 0,
    is_custom TINYINT(1) NOT NULL DEFAULT 0,
    owner_user_id INT UNSIGNED NULL DEFAULT NULL,
    stems_json JSON NULL DEFAULT NULL,
    sync_notes_json JSON NULL DEFAULT NULL,
    tone_preset_json JSON NULL DEFAULT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_songs_level_genre (difficulty_level, genre),
    INDEX idx_songs_owner (is_custom, owner_user_id),
    INDEX idx_songs_tuning (tuning),
    FULLTEXT INDEX idx_songs_search (title, artist),
    CONSTRAINT fk_songs_owner FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS lesson_unlocked_songs (
    lesson_id INT UNSIGNED NOT NULL,
    song_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (lesson_id, song_id),
    CONSTRAINT fk_lus_lesson FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
    CONSTRAINT fk_lus_song FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_lesson_progress (
    user_id INT UNSIGNED NOT NULL,
    lesson_id INT UNSIGNED NOT NULL,
    status ENUM('locked','available','in_progress','completed','mastered') NOT NULL DEFAULT 'available',
    best_accuracy DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    attempts_count INT UNSIGNED NOT NULL DEFAULT 0,
    last_practiced_at DATETIME NULL,
    next_review_at DATETIME NULL,
    PRIMARY KEY (user_id, lesson_id),
    CONSTRAINT fk_ulp_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_ulp_lesson FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_song_mastery (
    user_id INT UNSIGNED NOT NULL,
    song_id INT UNSIGNED NOT NULL,
    max_speed_pct SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    best_accuracy_pct DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    current_tier ENUM('basic','standard','full') NOT NULL DEFAULT 'standard',
    practice_seconds INT UNSIGNED NOT NULL DEFAULT 0,
    saved_loops_json JSON NULL,
    weak_bars_json JSON NULL,
    is_favorite TINYINT(1) NOT NULL DEFAULT 0,
    last_played_at DATETIME NULL,
    PRIMARY KEY (user_id, song_id),
    CONSTRAINT fk_usm_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_usm_song FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS chord_change_records (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    chord_a VARCHAR(24) NOT NULL,
    chord_b VARCHAR(24) NOT NULL,
    changes_per_minute SMALLINT UNSIGNED NOT NULL,
    detection_mode ENUM('mic','manual') NOT NULL DEFAULT 'manual',
    recorded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_chord_pair_user (user_id, chord_a, chord_b, recorded_at),
    CONSTRAINT fk_ccr_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS practice_sessions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    session_date DATE NOT NULL,
    duration_seconds INT UNSIGNED NOT NULL,
    xp_earned INT UNSIGNED NOT NULL DEFAULT 0,
    routine_config_json JSON NULL,
    completed_blocks_json JSON NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_sessions_user_date (user_id, session_date),
    CONSTRAINT fk_ps_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS srs_review_items (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    item_type ENUM('lesson','song_bar','chord_change') NOT NULL,
    item_ref VARCHAR(120) NOT NULL,
    label VARCHAR(180) NOT NULL,
    ease_factor DECIMAL(4,2) NOT NULL DEFAULT 2.50,
    interval_days SMALLINT UNSIGNED NOT NULL DEFAULT 1,
    repetitions SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    last_score DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    next_review_at DATETIME NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_srs_user_item (user_id, item_type, item_ref),
    INDEX idx_srs_due (user_id, next_review_at),
    CONSTRAINT fk_srs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS mp3_jobs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    song_id INT UNSIGNED NULL,
    title VARCHAR(180) NOT NULL,
    artist VARCHAR(150) NOT NULL DEFAULT 'Importación Personal',
    original_file VARCHAR(255) NOT NULL,
    provider ENUM('replicate','local_browser') NOT NULL DEFAULT 'replicate',
    status ENUM('queued','processing','completed','failed') NOT NULL DEFAULT 'queued',
    progress_pct TINYINT UNSIGNED NOT NULL DEFAULT 0,
    external_provider_id VARCHAR(128) NULL,
    result_stems_json JSON NULL,
    error_message TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_mp3_user (user_id, created_at),
    CONSTRAINT fk_mp3_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_mp3_song FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

```

### `sql/02_seed_songs.sql`

```sql
-- ============================================================================
-- seed_songs.sql - Catálogo Maestro de 200 Canciones (Rock, Indie UK, Indie ES)
-- Compatible con MySQL 8.0+ (UTF8MB4)
-- ============================================================================

SET NAMES utf8mb4;
START TRANSACTION;

-- ============================================================================
-- NIVEL 0: INICIACIÓN (40 canciones)
-- ============================================================================
INSERT INTO songs (title, artist, genre, difficulty_level, bpm, tuning, capo_fret, is_custom, tone_preset_json) VALUES
-- Rock (15)
('Seven Nation Army', 'The White Stripes', 'rock', 0, 124, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":15}'),
('Smoke on the Water', 'Deep Purple', 'rock', 0, 112, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('Come As You Are', 'Nirvana', 'rock', 0, 120, 'D Standard', 0, 0, '{"amp":"clean","pickup":"neck","reverb":30}'),
('Iron Man', 'Black Sabbath', 'rock', 0, 104, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":15}'),
('Zombie', 'The Cranberries', 'rock', 0, 84, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Brain Stew', 'Green Day', 'rock', 0, 76, 'Eb Standard', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":10}'),
('Blitzkrieg Bop', 'Ramones', 'rock', 0, 176, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":10}'),
('Highway to Hell', 'AC/DC', 'rock', 0, 116, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":15}'),
('Smells Like Teen Spirit', 'Nirvana', 'rock', 0, 117, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('Boulevard of Broken Dreams', 'Green Day', 'rock', 0, 84, 'Standard E', 1, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('TNT', 'AC/DC', 'rock', 0, 126, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":15}'),
('Breaking the Law', 'Judas Priest', 'rock', 0, 138, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":15}'),
('Psycho Killer', 'Talking Heads', 'rock', 0, 123, 'Standard E', 0, 0, '{"amp":"clean","pickup":"middle","reverb":20}'),
('We Will Rock You', 'Queen', 'rock', 0, 81, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('Wild Thing', 'The Troggs', 'rock', 0, 104, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":20}'),
-- Indie Inglés (13)
('Do I Wanna Know?', 'Arctic Monkeys', 'indie_uk', 0, 85, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"neck","reverb":30}'),
('Song 2', 'Blur', 'indie_uk', 0, 130, 'Eb Standard', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":15}'),
('Creep', 'Radiohead', 'indie_uk', 0, 92, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":35}'),
('Molly\'s Chambers', 'Kings of Leon', 'indie_uk', 0, 160, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('R U Mine? (Versión básica)', 'Arctic Monkeys', 'indie_uk', 0, 97, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":20}'),
('Chelsea Dagger', 'The Fratellis', 'indie_uk', 0, 154, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":20}'),
('Club Foot', 'Kasabian', 'indie_uk', 0, 105, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":20}'),
('Fluorescent Adolescent', 'Arctic Monkeys', 'indie_uk', 0, 112, 'Standard E', 0, 0, '{"amp":"clean","pickup":"middle","reverb":30}'),
('Dakota', 'Stereophonics', 'indie_uk', 0, 147, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Boys Don\'t Cry', 'The Cure', 'indie_uk', 0, 169, 'Standard E', 0, 0, '{"amp":"clean","pickup":"bridge","reverb":35}'),
('Just Like Heaven (Riff)', 'The Cure', 'indie_uk', 0, 151, 'Standard E', 0, 0, '{"amp":"clean","pickup":"middle","reverb":40}'),
('Are You Gonna Be My Girl (Riff)', 'Jet', 'indie_uk', 0, 105, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":15}'),
('Parklife', 'Blur', 'indie_uk', 0, 139, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":20}'),
-- Indie Español (12)
('Copenhague (Intro/Base)', 'Vetusta Morla', 'indie_es', 0, 126, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":40}'),
('Emborracharme', 'Lori Meyers', 'indie_es', 0, 125, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Qué Bien', 'Izal', 'indie_es', 0, 128, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"middle","reverb":30}'),
('Turnedo', 'Iván Ferreiro', 'indie_es', 0, 118, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":35}'),
('Mi Realidad', 'Lori Meyers', 'indie_es', 0, 134, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Años 80', 'Los Piratas', 'indie_es', 0, 122, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Cayetano', 'Carolina Durante', 'indie_es', 0, 155, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":15}'),
('La Tormenta de Arena', 'Dorian', 'indie_es', 0, 130, 'Standard E', 0, 0, '{"amp":"clean","pickup":"bridge","reverb":35}'),
('Club de Fans de John Boy (Base)', 'Love of Lesbian', 'indie_es', 0, 126, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"middle","reverb":30}'),
('Supersubmarina', 'Supersubmarina', 'indie_es', 0, 138, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Bienvenido Mr. Marshall', 'Viva Suecia', 'indie_es', 0, 132, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":35}'),
('Ser Brigada', 'León Benavente', 'indie_es', 0, 124, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":20}');

-- ============================================================================
-- NIVEL 1: BÁSICO (40 canciones)
-- ============================================================================
INSERT INTO songs (title, artist, genre, difficulty_level, bpm, tuning, capo_fret, is_custom, tone_preset_json) VALUES
-- Rock (14)
('Knockin\' on Heaven\'s Door', 'Guns N\' Roses', 'rock', 1, 66, 'Eb Standard', 0, 0, '{"amp":"clean","pickup":"neck","reverb":35}'),
('Californication', 'Red Hot Chili Peppers', 'rock', 1, 96, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":25}'),
('Otherside', 'Red Hot Chili Peppers', 'rock', 1, 123, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":20}'),
('Basket Case', 'Green Day', 'rock', 1, 170, 'Eb Standard', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":10}'),
('Learn to Fly', 'Foo Fighters', 'rock', 1, 136, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":20}'),
('Times Like These', 'Foo Fighters', 'rock', 1, 145, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":20}'),
('Use Somebody', 'Kings of Leon', 'rock', 1, 137, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"middle","reverb":35}'),
('Sex on Fire', 'Kings of Leon', 'rock', 1, 153, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Mr. Brightside (Rítmica)', 'The Killers', 'rock', 1, 148, 'Eb Standard', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('When You Were Young', 'The Killers', 'rock', 1, 130, 'Eb Standard', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":30}'),
('Back in Black', 'AC/DC', 'rock', 1, 94, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":15}'),
('Yellow', 'Coldplay', 'rock', 1, 87, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":40}'),
('Fix You', 'Coldplay', 'rock', 1, 138, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":45}'),
('Wish You Were Here', 'Pink Floyd', 'rock', 1, 60, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":35}'),
-- Indie Inglés (13)
('Wonderwall', 'Oasis', 'indie_uk', 1, 87, 'Standard E', 2, 0, '{"amp":"clean","pickup":"middle","reverb":30}'),
('Don\'t Look Back in Anger (Rítmica)', 'Oasis', 'indie_uk', 1, 82, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Live Forever', 'Oasis', 'indie_uk', 1, 90, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Champagne Supernova', 'Oasis', 'indie_uk', 1, 75, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":40}'),
('Common People', 'Pulp', 'indie_uk', 1, 145, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":20}'),
('Disco 2000', 'Pulp', 'indie_uk', 1, 132, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('High and Dry', 'Radiohead', 'indie_uk', 1, 88, 'Standard E', 0, 0, '{"amp":"clean","pickup":"middle","reverb":30}'),
('Fake Plastic Trees', 'Radiohead', 'indie_uk', 1, 74, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":40}'),
('Last Nite', 'The Strokes', 'indie_uk', 1, 104, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":15}'),
('Someday', 'The Strokes', 'indie_uk', 1, 106, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":20}'),
('505', 'Arctic Monkeys', 'indie_uk', 1, 140, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":35}'),
('Mardy Bum', 'Arctic Monkeys', 'indie_uk', 1, 114, 'Standard E', 0, 0, '{"amp":"clean","pickup":"middle","reverb":25}'),
('Naive', 'The Kooks', 'indie_uk', 1, 103, 'Standard E', 4, 0, '{"amp":"clean","pickup":"bridge","reverb":25}'),
-- Indie Español (13)
('Valiente', 'Vetusta Morla', 'indie_es', 1, 128, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Maldita Dulzura', 'Vetusta Morla', 'indie_es', 1, 108, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":40}'),
('La Mujer de Verde', 'Izal', 'indie_es', 1, 130, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Copacabana', 'Izal', 'indie_es', 1, 124, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"middle","reverb":30}'),
('El Baile', 'Izal', 'indie_es', 1, 128, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Luces de Neón', 'Lori Meyers', 'indie_es', 1, 135, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Siempre Brilla el Sol', 'Lori Meyers', 'indie_es', 1, 126, 'Standard E', 0, 0, '{"amp":"clean","pickup":"middle","reverb":30}'),
('Allí Donde Solíamos Gritar', 'Love of Lesbian', 'indie_es', 1, 118, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":40}'),
('1999', 'Love of Lesbian', 'indie_es', 1, 122, 'Standard E', 0, 0, '{"amp":"clean","pickup":"middle","reverb":35}'),
('Los Perros', 'Arde Bogotá', 'indie_es', 1, 128, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('La Salvación', 'Arde Bogotá', 'indie_es', 1, 114, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":35}'),
('A Mí Me Gusta', 'Viva Suecia', 'indie_es', 1, 128, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":35}'),
('Cualquier Otra Parte', 'Dorian', 'indie_es', 1, 132, 'Standard E', 0, 0, '{"amp":"clean","pickup":"bridge","reverb":35}');

-- ============================================================================
-- NIVEL 2: INTERMEDIO (40 canciones)
-- ============================================================================
INSERT INTO songs (title, artist, genre, difficulty_level, bpm, tuning, capo_fret, is_custom, tone_preset_json) VALUES
-- Rock (14)
('Everlong', 'Foo Fighters', 'rock', 2, 158, 'Drop D', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('The Pretender', 'Foo Fighters', 'rock', 2, 173, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":15}'),
('Best of You', 'Foo Fighters', 'rock', 2, 130, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('Scar Tissue', 'Red Hot Chili Peppers', 'rock', 2, 89, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":25}'),
('Dani California', 'Red Hot Chili Peppers', 'rock', 2, 96, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":20}'),
('By the Way', 'Red Hot Chili Peppers', 'rock', 2, 122, 'Drop D', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":20}'),
('No One Knows', 'Queens of the Stone Age', 'rock', 2, 171, 'C Standard', 0, 0, '{"amp":"fuzz","pickup":"neck","reverb":15}'),
('Go With the Flow', 'Queens of the Stone Age', 'rock', 2, 158, 'C Standard', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":15}'),
('Enter Sandman', 'Metallica', 'rock', 2, 123, 'Standard E', 0, 0, '{"amp":"high_gain","pickup":"bridge","reverb":15}'),
('Nothing Else Matters', 'Metallica', 'rock', 2, 142, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":35}'),
('American Idiot', 'Green Day', 'rock', 2, 186, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":10}'),
('Alive', 'Pearl Jam', 'rock', 2, 75, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Even Flow', 'Pearl Jam', 'rock', 2, 105, 'Open D', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('Killing in the Name', 'Rage Against the Machine', 'rock', 2, 84, 'Drop D', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":10}'),
-- Indie Inglés (13)
('Take Me Out', 'Franz Ferdinand', 'indie_uk', 2, 105, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":15}'),
('Do You Want To', 'Franz Ferdinand', 'indie_uk', 2, 124, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":15}'),
('Reptilia', 'The Strokes', 'indie_uk', 2, 158, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":15}'),
('Hard to Explain', 'The Strokes', 'indie_uk', 2, 165, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":15}'),
('Juicebox', 'The Strokes', 'indie_uk', 2, 152, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":15}'),
('I Bet You Look Good on the Dancefloor', 'Arctic Monkeys', 'indie_uk', 2, 203, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":15}'),
('Brianstorm', 'Arctic Monkeys', 'indie_uk', 2, 165, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":15}'),
('Crying Lightning', 'Arctic Monkeys', 'indie_uk', 2, 107, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"neck","reverb":30}'),
('What You Know', 'Two Door Cinema Club', 'indie_uk', 2, 139, 'Standard E', 0, 0, '{"amp":"clean","pickup":"bridge","reverb":25}'),
('Undercover Martyn', 'Two Door Cinema Club', 'indie_uk', 2, 159, 'Standard E', 0, 0, '{"amp":"clean","pickup":"bridge","reverb":25}'),
('Somebody Told Me', 'The Killers', 'indie_uk', 2, 138, 'Eb Standard', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Fire', 'Kasabian', 'indie_uk', 2, 118, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":20}'),
('Evil', 'Interpol', 'indie_uk', 2, 128, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":35}'),
-- Indie Español (13)
('Un Día en el Mundo', 'Vetusta Morla', 'indie_es', 2, 120, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Saharabbey Road', 'Vetusta Morla', 'indie_es', 2, 132, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Exoplaneta', 'Arde Bogotá', 'indie_es', 2, 134, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Antiaéreo', 'Arde Bogotá', 'indie_es', 2, 136, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Cowboys de la A3', 'Arde Bogotá', 'indie_es', 2, 124, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Magia y Efectos Especiales', 'Izal', 'indie_es', 2, 128, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Pausa', 'Izal', 'indie_es', 2, 118, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":35}'),
('Lady Madrid', 'Pereza', 'indie_es', 2, 126, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":20}'),
('Terriblemente Cruel', 'Leiva', 'indie_es', 2, 132, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Fascinado', 'Sidonie', 'indie_es', 2, 128, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Estáis Aquí', 'Sidonie', 'indie_es', 2, 134, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Te Quiero Igual', 'Nena Daconte', 'indie_es', 2, 120, 'Standard E', 0, 0, '{"amp":"clean","pickup":"middle","reverb":30}'),
('El Fin del Mundo', 'La La Love You', 'indie_es', 2, 160, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}');

-- ============================================================================
-- NIVEL 3: INTERMEDIO-ALTO (40 canciones)
-- ============================================================================
INSERT INTO songs (title, artist, genre, difficulty_level, bpm, tuning, capo_fret, is_custom, tone_preset_json) VALUES
-- Rock (14)
('Under the Bridge', 'Red Hot Chili Peppers', 'rock', 3, 84, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":30}'),
('Can\'t Stop', 'Red Hot Chili Peppers', 'rock', 3, 91, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":15}'),
('Sweet Child O\' Mine', 'Guns N\' Roses', 'rock', 3, 125, 'Eb Standard', 0, 0, '{"amp":"overdrive","pickup":"neck","reverb":25}'),
('November Rain', 'Guns N\' Roses', 'rock', 3, 80, 'Eb Standard', 0, 0, '{"amp":"overdrive","pickup":"neck","reverb":35}'),
('Bohemian Rhapsody', 'Queen', 'rock', 3, 72, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Don\'t Stop Me Now', 'Queen', 'rock', 3, 156, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('Stairway to Heaven', 'Led Zeppelin', 'rock', 3, 82, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Whole Lotta Love', 'Led Zeppelin', 'rock', 3, 90, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('Comfortably Numb', 'Pink Floyd', 'rock', 3, 127, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":40}'),
('Time', 'Pink Floyd', 'rock', 3, 120, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":40}'),
('Hotel California', 'Eagles', 'rock', 3, 75, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Black Hole Sun', 'Soundgarden', 'rock', 3, 105, 'Drop D', 0, 0, '{"amp":"clean","pickup":"neck","reverb":40}'),
('Aerials', 'System of a Down', 'rock', 3, 150, 'Drop C', 0, 0, '{"amp":"high_gain","pickup":"bridge","reverb":15}'),
('Chop Suey!', 'System of a Down', 'rock', 3, 127, 'Drop C', 0, 0, '{"amp":"high_gain","pickup":"bridge","reverb":10}'),
-- Indie Inglés (13)
('Paranoid Android', 'Radiohead', 'indie_uk', 3, 84, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Just', 'Radiohead', 'indie_uk', 3, 175, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('There There', 'Radiohead', 'indie_uk', 3, 126, 'Drop D', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Supersonic (Solo)', 'Oasis', 'indie_uk', 3, 102, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Slide Away', 'Oasis', 'indie_uk', 3, 96, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":30}'),
('This Charming Man', 'The Smiths', 'indie_uk', 3, 104, 'Standard E', 2, 0, '{"amp":"clean","pickup":"bridge","reverb":30}'),
('There Is a Light That Never Goes Out', 'The Smiths', 'indie_uk', 3, 136, 'Standard E', 4, 0, '{"amp":"clean","pickup":"middle","reverb":35}'),
('How Soon Is Now?', 'The Smiths', 'indie_uk', 3, 113, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":45}'),
('Banquet', 'Bloc Party', 'indie_uk', 3, 150, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":20}'),
('Helicopter', 'Bloc Party', 'indie_uk', 3, 171, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":15}'),
('Obstacle 1', 'Interpol', 'indie_uk', 3, 144, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":35}'),
('My Number', 'Foals', 'indie_uk', 3, 128, 'Standard E', 0, 0, '{"amp":"clean","pickup":"bridge","reverb":25}'),
('Mountain at My Gates', 'Foals', 'indie_uk', 3, 110, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
-- Indie Español (13)
('Sálvese Quien Pueda', 'Vetusta Morla', 'indie_es', 3, 140, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Consejo de Sabios', 'Vetusta Morla', 'indie_es', 3, 124, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Los Días Raros', 'Vetusta Morla', 'indie_es', 3, 128, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":40}'),
('Cariño', 'Arde Bogotá', 'indie_es', 3, 138, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Qué Vida Tan Dura', 'Arde Bogotá', 'indie_es', 3, 142, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('Segundo Premio', 'Los Planetas', 'indie_es', 3, 128, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":35}'),
('Un Buen Día', 'Los Planetas', 'indie_es', 3, 134, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Incendios de Nieve', 'Love of Lesbian', 'indie_es', 3, 122, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":35}'),
('Bajo el Volcán', 'Love of Lesbian', 'indie_es', 3, 130, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":35}'),
('Dinamita', 'La Bien Querida', 'indie_es', 3, 126, 'Standard E', 0, 0, '{"amp":"clean","pickup":"middle","reverb":35}'),
('Lo Que Te Mereces', 'Viva Suecia', 'indie_es', 3, 134, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":35}'),
('La Sonrisa Intacta', 'Shinova', 'indie_es', 3, 130, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Te Debo Una Canción', 'Shinova', 'indie_es', 3, 126, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":35}');

-- ============================================================================
-- NIVEL 4: AVANZADO (40 canciones)
-- ============================================================================
INSERT INTO songs (title, artist, genre, difficulty_level, bpm, tuning, capo_fret, is_custom, tone_preset_json) VALUES
-- Rock (13)
('Plug In Baby', 'Muse', 'rock', 4, 136, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":20}'),
('Knights of Cydonia', 'Muse', 'rock', 4, 138, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":35}'),
('Hysteria', 'Muse', 'rock', 4, 93, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":20}'),
('Stockholm Syndrome', 'Muse', 'rock', 4, 128, 'Drop D', 0, 0, '{"amp":"high_gain","pickup":"bridge","reverb":15}'),
('Snow (Hey Oh)', 'Red Hot Chili Peppers', 'rock', 4, 105, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":25}'),
('Sultans of Swing', 'Dire Straits', 'rock', 4, 148, 'Standard E', 0, 0, '{"amp":"clean","pickup":"middle","reverb":25}'),
('Money for Nothing', 'Dire Straits', 'rock', 4, 134, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('Master of Puppets', 'Metallica', 'rock', 4, 212, 'Standard E', 0, 0, '{"amp":"high_gain","pickup":"bridge","reverb":10}'),
('Fade to Black', 'Metallica', 'rock', 4, 113, 'Standard E', 0, 0, '{"amp":"high_gain","pickup":"bridge","reverb":25}'),
('Panama', 'Van Halen', 'rock', 4, 141, 'Eb Standard', 0, 0, '{"amp":"high_gain","pickup":"bridge","reverb":25}'),
('Little Wing', 'Jimi Hendrix', 'rock', 4, 71, 'Eb Standard', 0, 0, '{"amp":"clean","pickup":"neck","reverb":35}'),
('Voodoo Child (Slight Return)', 'Jimi Hendrix', 'rock', 4, 88, 'Eb Standard', 0, 0, '{"amp":"fuzz","pickup":"neck","reverb":25}'),
('Cliffs of Dover', 'Eric Johnson', 'rock', 4, 190, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":30}'),
-- Indie Inglés (13)
('Bigmouth Strikes Again', 'The Smiths', 'indie_uk', 4, 134, 'Standard E', 4, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Some Might Say (Lead)', 'Oasis', 'indie_uk', 4, 112, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Beetlebum', 'Blur', 'indie_uk', 4, 116, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":25}'),
('Coffee & TV (Solo)', 'Blur', 'indie_uk', 4, 114, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":20}'),
('2 + 2 = 5', 'Radiohead', 'indie_uk', 4, 148, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Weird Fishes/Arpeggi', 'Radiohead', 'indie_uk', 4, 153, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":40}'),
('Vision of Division', 'The Strokes', 'indie_uk', 4, 144, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":15}'),
('You Only Live Once (Doble Guitarra)', 'The Strokes', 'indie_uk', 4, 120, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":20}'),
('Inhaler', 'Foals', 'indie_uk', 4, 130, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Two Steps, Twice', 'Foals', 'indie_uk', 4, 152, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Elephant', 'Tame Impala', 'indie_uk', 4, 123, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":30}'),
('Let It Happen', 'Tame Impala', 'indie_uk', 4, 125, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"neck","reverb":40}'),
('Sex', 'The 1975', 'indie_uk', 4, 152, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
-- Indie Español (14)
('La Deriva', 'Vetusta Morla', 'indie_es', 4, 138, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":30}'),
('Finisterre', 'Vetusta Morla', 'indie_es', 4, 132, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":35}'),
('Fuego', 'Vetusta Morla', 'indie_es', 4, 128, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":30}'),
('Sin Vergüenza', 'Arde Bogotá', 'indie_es', 4, 136, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Virtud y Castigo', 'Arde Bogotá', 'indie_es', 4, 140, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Pequeña Gran Revolución', 'Izal', 'indie_es', 4, 135, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Despedida', 'Izal', 'indie_es', 4, 124, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":35}'),
('En el Aire', 'Supersubmarina', 'indie_es', 4, 142, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Viento de Cara', 'Supersubmarina', 'indie_es', 4, 138, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('El Poeta Halley', 'Love of Lesbian', 'indie_es', 4, 118, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":40}'),
('Quiero Morir en Venecia', 'Shinova', 'indie_es', 4, 134, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":30}'),
('Ámsterdam', 'León Benavente', 'indie_es', 4, 136, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":25}'),
('Gloria Bendita', 'Sexy Zebras', 'indie_es', 4, 148, 'Drop D', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":15}'),
('Nena', 'Sexy Zebras', 'indie_es', 4, 154, 'Drop D', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":15}');

COMMIT;
```

### `tests/js/run_dsp_tests.js`

```js
/**
 * Suite de pruebas unitarias pura en ES6 Modules (cero Node.js, ejecutable en navegador).
 * Verifica las 8 afinaciones, algoritmo YIN, Chromagrama HPCP, SM-2, 200 canciones
 * y la arquitectura modular v4 (9 módulos independientes, 72 lecciones v3 y widget de anatomía).
 */

import { TUNINGS, getStringFretMidi, freqToNoteInfo, midiToFreq } from '../../public_html/js/config/tunings.js';
import { CHORD_LIBRARY, getChordChromaTemplate, chordToFretNotes, findPivotFingers, MINI_BARRE_VARIANTS, resolveChordDefinition } from '../../public_html/js/config/chords.js';
import { detectPitchYin } from '../../public_html/js/dsp/pitch_yin.js';
import { matchChordSpectrum } from '../../public_html/js/dsp/chord_hpcp.js';
import { synthesizeKarplusSamples } from '../../public_html/js/audio/synth_guitar.js';
import { computeSm2Schedule, calculateLevelFromXp, ensureSongChart } from '../../public_html/js/store/srs_engine.js';
import { SEED_MODULES, SEED_LESSONS, SEED_SONGS, SEED_UNLOCK_MAP } from '../../public_html/js/store/catalog_seed.js';
import { SEED_MODULES as INDEX_MODULES, SEED_LESSONS as INDEX_LESSONS } from '../../public_html/js/store/curriculum/index.js';
import { ensureProLesson } from '../../public_html/js/store/api_client.js';
import { audioEngine } from '../../public_html/js/audio/audio_engine.js';
import { GUITAR_ANATOMY_PARTS, renderElectricGuitarSvg } from '../../public_html/js/ui/guitar_anatomy_widget.js';

/**
 * Aserción mínima sin dependencias externas.
 *
 * @param {boolean} condition Condición que debe cumplirse.
 * @param {string} message Mensaje de error si falla.
 */
function assert(condition, message) {
    if (!condition) {
        throw new Error(`Assertion failed: ${message}`);
    }
}

/**
 * Ejecuta todas las pruebas DSP, SM-2 y de integridad del catálogo v4 y devuelve el resumen.
 *
 * @returns {{passed: number, details: string[]}}
 */
export function runAllTests() {
    const details = [];

    // 1. Afinaciones y cálculo MIDI
    assert(Object.keys(TUNINGS).length === 8, 'Deben existir exactamente 8 afinaciones');
    assert(getStringFretMidi(6, 0, 'Standard E', 0, 0) === 40, 'Cuerda 6 Standard E debe ser MIDI 40');
    assert(getStringFretMidi(6, 0, 'Drop D', 0, 0) === 38, 'Cuerda 6 Drop D debe ser MIDI 38');
    assert(getStringFretMidi(5, 3, 'Standard E', 2, 0) === 50, 'Capo 2 + traste 3 cuerda 5 debe ser MIDI 50');
    details.push('✓ 8 afinaciones y cálculo MIDI/Capo verificados');

    // 2. Algoritmo YIN sobre señales armónicas sintéticas
    const sampleRate = 44100;
    for (const targetFreq of [82.41, 110.0, 146.83, 196.0, 246.94, 329.63]) {
        const buf = new Float32Array(4096);
        for (let i = 0; i < buf.length; i++) {
            buf[i] = 0.7 * Math.sin(2 * Math.PI * targetFreq * (i / sampleRate))
                   + 0.25 * Math.sin(2 * Math.PI * targetFreq * 2 * (i / sampleRate));
        }
        const yin = detectPitchYin(buf, sampleRate);
        assert(yin !== null, `YIN debe detectar ${targetFreq} Hz`);
        const info = freqToNoteInfo(yin.frequency, 440);
        assert(Math.abs(yin.frequency - targetFreq) < 1.2, `Error YIN > 1.2Hz en ${targetFreq}`);
        assert(Math.abs(info.cents) <= 20, `Error cents excesivo en ${targetFreq}`);
    }
    details.push('✓ Algoritmo YIN preciso en las 6 cuerdas (82.4 Hz – 329.6 Hz)');

    // 2b. Verificar afinación exacta del sintetizador físico Karplus-Strong (< 10 cents desde E2 hasta E5)
    for (const midi of [40, 45, 50, 55, 59, 64, 76]) {
        const targetFreq = midiToFreq(midi, 440);
        const ks = synthesizeKarplusSamples(sampleRate, targetFreq, 12000);
        const slice = ks.subarray(2048, 6144);
        const yin = detectPitchYin(slice, sampleRate, { rmsMin: 0.002 });
        assert(yin !== null, `YIN debe detectar cuerda Karplus MIDI ${midi}`);
        const centsErr = Math.abs(1200 * Math.log2(yin.frequency / targetFreq));
        assert(centsErr <= 10, `Error de afinación Karplus excesivo en MIDI ${midi}: ${centsErr.toFixed(1)} cents`);
    }
    details.push('✓ Afinación exacta Karplus-Strong verificada con YIN (< 10 cents de E2 a E5)');

    // 3. Chromagrama HPCP en acordes polifónicos
    for (const chordName of ['Em', 'Am', 'G', 'C', 'D', 'F', 'Bm']) {
        const template = getChordChromaTemplate(chordName);
        const res = matchChordSpectrum(template, chordName);
        assert(res.matched === true && res.bestGuess === chordName, `HPCP falló para ${chordName}`);
    }
    details.push(`✓ Chromagrama HPCP verificado (${Object.keys(CHORD_LIBRARY).length} acordes)`);

    // 4. SM-2 y XP
    const failSrs = computeSm2Schedule(2.5, 6, 3, 45);
    assert(failSrs.interval_days === 1 && failSrs.repetitions === 0, 'SM-2 fallo debe volver a 1 día');
    const passSrs = computeSm2Schedule(2.5, 4, 2, 95);
    assert(passSrs.interval_days >= 8, 'SM-2 acierto >=95% debe ampliar intervalo');
    assert(calculateLevelFromXp(480) === 2, '480 XP debe ser nivel 2');
    details.push('✓ Algoritmo SM-2 y cálculo XP verificados');

    // 5. Currículo modular v4: 9 módulos independientes (mod_00..mod_08), 72 lecciones v3 y 200 canciones
    assert(SEED_MODULES === INDEX_MODULES && SEED_LESSONS === INDEX_LESSONS, 'catalog_seed.js debe re-exportar SEED_MODULES y SEED_LESSONS desde ./curriculum/index.js');
    assert(SEED_MODULES.length === 9, `Deben existir 9 módulos, encontrados ${SEED_MODULES.length}`);
    assert(SEED_LESSONS.length === 72, `Deben existir 72 lecciones, encontradas ${SEED_LESSONS.length}`);
    assert(SEED_SONGS.length === 200, 'Deben existir 200 canciones');

    for (let mIdx = 0; mIdx < 9; mIdx++) {
        const mod = SEED_MODULES[mIdx];
        assert(mod.id === mIdx + 1 && mod.level === mIdx, `Módulo ${mIdx} con id/level incoherente`);
        const modLessons = SEED_LESSONS.filter((l) => l.module_id === mod.id);
        assert(modLessons.length === 8, `Módulo ${mIdx} debe tener 8 clases, tiene ${modLessons.length}`);
    }

    const unlockedSet = new Set(Object.values(SEED_UNLOCK_MAP).flat());
    assert(unlockedSet.size === 200, 'Las 200 canciones deben estar vinculadas al currículo de 72 clases');

    // 5b. Verificar esquema obligatorio v3 en las 72 lecciones
    const lessonSignatures = new Set();
    const lessonSlugs = new Set();
    for (let i = 0; i < SEED_LESSONS.length; i++) {
        const lesson = SEED_LESSONS[i];
        const expectedId = i + 1;
        assert(lesson.id === expectedId && lesson.order_index === expectedId, `Lección en posición ${i} debe tener id/order_index ${expectedId}`);
        assert(lesson.slug && !lessonSlugs.has(lesson.slug), `Slug inválido o duplicado en Lección #${lesson.id}`);
        lessonSlugs.add(lesson.slug);

        assert(lesson.duration_min >= 15 && lesson.duration_min <= 30, `Lección #${lesson.id}: duration_min fuera de 15..30`);
        assert(typeof lesson.difficulty_tag === 'string' && lesson.difficulty_tag.length >= 4, `Lección #${lesson.id}: falta difficulty_tag`);
        assert(typeof lesson.objective === 'string' && lesson.objective.length >= 20, `Lección #${lesson.id}: falta objective claro`);
        assert(lesson.pro_trick && lesson.pro_trick.title && lesson.pro_trick.source_method && lesson.pro_trick.body, `Lección #${lesson.id}: falta pro_trick completo`);
        assert(typeof lesson.theory_md === 'string' && lesson.theory_md.length >= 120, `Lección #${lesson.id}: theory_md demasiado breve`);
        assert(Array.isArray(lesson.step_by_step_plan) && lesson.step_by_step_plan.length === 3, `Lección #${lesson.id}: step_by_step_plan debe tener 3 bloques`);
        assert(lesson.step_by_step_plan.every((s) => s.minutes && s.title && s.task), `Lección #${lesson.id}: bloque incompleto en step_by_step_plan`);
        assert(Array.isArray(lesson.troubleshooting) && lesson.troubleshooting.length >= 3, `Lección #${lesson.id}: troubleshooting debe tener al menos 3 ítems`);
        assert(lesson.troubleshooting.every((t) => t.problem && t.fix), `Lección #${lesson.id}: ítem incompleto en troubleshooting`);
        assert(typeof lesson.pass_criteria === 'string' && lesson.pass_criteria.length >= 20, `Lección #${lesson.id}: falta pass_criteria`);
        assert(Array.isArray(lesson.pivot_fingers), `Lección #${lesson.id}: pivot_fingers debe ser array`);
        assert(
            lesson.strum_pattern === null ||
            lesson.strum_pattern === undefined ||
            (Array.isArray(lesson.strum_pattern) && lesson.strum_pattern.length >= 6),
            `Lección #${lesson.id}: strum_pattern inválido`
        );

        const fj = lesson.fretboard_json;
        assert(fj && fj.version === 3, `Lección #${lesson.id} debe tener fretboard_json.version === 3`);
        assert(fj.time_signature && fj.total_bars >= 4 && fj.total_bars <= 8, `Lección #${lesson.id}: time_signature/total_bars inválido`);
        assert(Array.isArray(fj.events) && fj.events.length >= 4, `Lección #${lesson.id} sin suficientes eventos`);
        assert(Array.isArray(fj.backing?.bass_events) && fj.backing.bass_events.length >= 4, `Lección #${lesson.id} sin acompañamiento de bajo`);
        assert(Array.isArray(fj.practice_stages) && fj.practice_stages.length === 3, `Lección #${lesson.id} debe tener 3 practice_stages`);

        const unlockedForL = SEED_UNLOCK_MAP[String(lesson.id)] || [];
        const wordCount = lesson.theory_md.trim().split(/\s+/).length;
        assert(wordCount >= 180, `Fase 2 Lección #${lesson.id}: theory_md tiene ${wordCount} palabras (mínimo 180)`);
        assert(unlockedForL.length >= 2 && unlockedForL.length <= 4, `Fase 2 Lección #${lesson.id}: requiere 2 a 4 canciones vinculadas (tiene ${unlockedForL.length})`);

        const sig = JSON.stringify(fj.events.map((e) => [e.bar, e.beat, e.notes]));
        assert(!lessonSignatures.has(sig), `Ejercicio duplicado detectado en Lección #${lesson.id}`);
        lessonSignatures.add(sig);
    }

    const upgradedLegacy = ensureProLesson({ id: 15, title: 'Vieja', fretboard_json: { version: 1, events: [] } });
    assert(
        upgradedLegacy.fretboard_json.version === 3 &&
        upgradedLegacy.pro_trick?.title &&
        upgradedLegacy.step_by_step_plan.length === 3 &&
        upgradedLegacy.unlocked_songs.length >= 1,
        'ensureProLesson debe enriquecer cualquier fila previa al esquema v3 completo'
    );
    details.push('✓ 9 módulos (mod_00..mod_08) y 72 clases v3 verificadas con esquema completo y ejercicios únicos');

    // 5b1. Verificar widget SVG de Anatomía Eléctrica (Módulo 0)
    assert(GUITAR_ANATOMY_PARTS.length === 8, 'Widget de anatomía debe cubrir las 8 partes clave de la guitarra eléctrica');
    const anatomySvg = renderElectricGuitarSvg('pastilla_puente');
    assert(anatomySvg.includes('<svg') && anatomySvg.includes('data-guitar-part="clavijero"') && anatomySvg.includes('data-guitar-part="puente"'), 'SVG de anatomía eléctrica incompleto');
    details.push('✓ Widget interactivo SVG de Anatomía de la Guitarra Eléctrica verificado (8 zonas clicables)');

    // 5b2. Verificar variantes Anti-Cejilla (mini_barre) sin romper afinaciones Drop / Open
    for (const barreChord of Object.keys(MINI_BARRE_VARIANTS)) {
        const miniNotes = chordToFretNotes(barreChord, 'Standard E', { miniBarre: true });
        assert(miniNotes.length === 4 && miniNotes.every((n) => n.string <= 4), `Mini-cejilla ${barreChord} debe usar solo cuerdas 1-4`);
        assert(resolveChordDefinition(`${barreChord}_mini`) !== null, `resolveChordDefinition debe resolver ${barreChord}_mini`);
        const dropNotes = chordToFretNotes(barreChord, 'Drop D', { miniBarre: true });
        assert(dropNotes.length >= 5, `Drop D no debe romper el acorde ${barreChord}`);
        const openNotes = chordToFretNotes(barreChord, 'Open D', { miniBarre: true });
        assert(openNotes.length === 6, `Open D debe mantener cejilla consonante en ${barreChord}`);
    }
    details.push('✓ Capa Anti-Cejilla (mini_barre para F, Bm, F#m, Bb) compatible con afinaciones Standard/Drop/Open');

    // 5b3. Verificar cálculo automático de Dedos Pivote en pares curados
    const pivAmC = findPivotFingers('Am', 'C').map((p) => p.finger);
    assert(pivAmC.includes(1) && pivAmC.includes(2), `Am <-> C debe detectar dedos pivote 1 y 2 (obtenido: ${pivAmC})`);
    const pivGD = findPivotFingers('G', 'D').map((p) => p.finger);
    assert(pivGD.includes(3), `G <-> D debe detectar dedo pivote/guía 3 (obtenido: ${pivGD})`);
    const pivCadd9G = findPivotFingers('Cadd9', 'G').map((p) => p.finger);
    assert(pivCadd9G.includes(3), `Cadd9 <-> G debe detectar dedo pivote 3 (obtenido: ${pivCadd9G})`);
    details.push('✓ Detección automática de Dedos Pivote verificada (Am↔C, G↔D, Cadd9↔G)');

    // 5b4. Verificar presencia de clásicos Indie & Rock ES/EN curados en las 200 canciones
    const songTitles = new Set(SEED_SONGS.map((s) => s.title));
    for (const mustHave of [
        'Copenhague (Intro/Base)', 'La Mujer de Verde', 'Supersubmarina', 'Bienvenidos al Temporal',
        'Los Perros', 'Club de Fans de John Boy (Base)', 'So Payaso', 'Standby',
        'El Roce de tu Cuerpo', 'Soldadito Marinero', 'Entre Dos Tierras', 'Maldito Duende',
        'Años 80', 'La Chica de Ayer', 'Seven Nation Army', 'Come As You Are',
        'Smells Like Teen Spirit', 'Wonderwall', 'Do I Wanna Know?', 'Take Me Out',
        'Last Nite', 'Creep', '2 + 2 = 5', 'Everlong', 'Californication',
        'Under the Bridge', 'Back in Black', 'We Will Rock You',
    ]) {
        assert(songTitles.has(mustHave), `Falta canción imprescindible en catálogo: ${mustHave}`);
    }
    details.push('✓ Repertorio Indie & Rock ES/EN imprescindible verificado en catálogo');

    // 5c. Verificar modos de acompañamiento activo del AudioEngine (Claqueta subdivisión + Entrenador Alterno)
    audioEngine.setMetronomeMode('eighths');
    assert(audioEngine.metronomeMode === 'eighths', 'Claqueta debe aceptar modo eighths');
    audioEngine.setMetronomeMode('off');
    audioEngine.setCoachDropOut(true);
    assert(audioEngine.loopIteration === 1 && audioEngine.isGuideSuppressedByCoach() === false, 'Vuelta 1 debe sonar con guía');
    audioEngine.loopIteration = 2;
    assert(audioEngine.isGuideSuppressedByCoach() === true, 'Vuelta 2 debe silenciar guía automáticamente (Solo Banda)');
    audioEngine.setCoachDropOut(false);
    details.push('✓ Entrenador Alterno (1 Guía / 1 Solo Banda) y Claqueta de Subdivisión verificados');

    for (const song of SEED_SONGS) {
        const full = ensureSongChart(song);
        assert(full.sync_notes_json?.version === 2, `${song.title} debe usar arreglo completo v2`);
        assert(full.sync_notes_json?.total_bars >= 64, `${song.title} debe tener al menos 64 compases completos (tiene ${full.sync_notes_json?.total_bars})`);
        assert(full.sync_notes_json?.sections?.length >= 5, `${song.title} debe tener múltiples secciones`);
        assert(full.sync_notes_json?.backing?.bass_events?.length > 40, `${song.title} debe tener línea de bajo completa`);
        assert(full.sync_notes_json?.layers?.basic?.length > 0, `${song.title} sin capa basic`);
        assert(full.sync_notes_json?.layers?.standard?.length > 0, `${song.title} sin capa standard`);
        assert(full.sync_notes_json?.layers?.full?.length > 0, `${song.title} sin capa full`);

        // Verificar coherencia armónica Guitarra <-> Bajo en beat 1 de TODOS los compases de las 200 canciones
        const bassByBar = new Map();
        for (const be of full.sync_notes_json.backing.bass_events) {
            if (be.beat === 1 && !bassByBar.has(be.bar)) bassByBar.set(be.bar, be.midi);
        }
        for (const ev of full.sync_notes_json.layers.standard) {
            if (ev.beat !== 1) continue;
            const bassMidi = bassByBar.get(ev.bar);
            if (bassMidi === undefined) continue;
            const gNotes = ev.notes && ev.notes.length > 0
                ? ev.notes
                : chordToFretNotes(ev.chord, song.tuning);
            const guitarPitchClasses = new Set(
                gNotes.map((n) => ((getStringFretMidi(n.string, n.fret, song.tuning, song.capo_fret || 0, 0) % 12) + 12) % 12)
            );
            const bassPc = ((bassMidi % 12) + 12) % 12;
            assert(
                guitarPitchClasses.has(bassPc),
                `Desajuste tonal guitarra/bajo en "${song.title}" compás ${ev.bar} (${song.tuning}, capo ${song.capo_fret}): bajo pc=${bassPc}, guitarra=${[...guitarPitchClasses]}`
            );
        }
    }

    const caya = ensureSongChart(SEED_SONGS.find((s) => s.title === 'Come As You Are'));
    assert(caya.sync_notes_json.total_bars === 108, `Come As You Are debe tener 108 compases, tiene ${caya.sync_notes_json.total_bars}`);
    const cayaBassMidis = new Set(caya.sync_notes_json.backing.bass_events.slice(0, 16).map((b) => b.midi));
    assert(cayaBassMidis.has(38) && cayaBassMidis.has(39) && cayaBassMidis.has(40) && cayaBassMidis.has(43), 'Bajo de Come As You Are debe seguir el riff cromático');

    details.push('✓ 9 módulos, 72 lecciones v3 y 200 canciones completas (coherencia armónica 100% validada)');

    return { passed: details.length, details };
}
```

### `tests/js/test_runner.html`

```html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>GuitarLab Studio — Test Runner ESM</title>
</head>
<body style="background:#0b0f17;color:#f8fafc;font-family:system-ui,sans-serif;padding:2rem;">
    <h1>GuitarLab Studio — Pruebas Unitarias DSP &amp; Catálogo</h1>
    <pre id="test-output">Ejecutando pruebas...</pre>
    <script type="module">
        import { runAllTests } from './run_dsp_tests.js';
        const out = document.getElementById('test-output');
        try {
            const res = runAllTests();
            out.textContent = `ALL_JS_DSP_AND_CATALOG_TESTS_PASSED (${res.passed} suites)\n` + res.details.join('\n');
        } catch (err) {
            out.style.color = '#ef4444';
            out.textContent = `TEST_FAILED: ${err.message}\n${err.stack || ''}`;
        }
    </script>
</body>
</html>

```

### `tests/php/run_api_tests.php`

```php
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

```


### `public_html/js/store/curriculum/index.js`

```js
/**
 * Agregador modular del currículo GuitarLab Studio v4:
 * Combina los 9 módulos independientes (mod_00.js .. mod_08.js) con 72 lecciones en total.
 */

import { MODULE_00, LESSONS_00 } from './mod_00.js';
import { MODULE_01, LESSONS_01 } from './mod_01.js';
import { MODULE_02, LESSONS_02 } from './mod_02.js';
import { MODULE_03, LESSONS_03 } from './mod_03.js';
import { MODULE_04, LESSONS_04 } from './mod_04.js';
import { MODULE_05, LESSONS_05 } from './mod_05.js';
import { MODULE_06, LESSONS_06 } from './mod_06.js';
import { MODULE_07, LESSONS_07 } from './mod_07.js';
import { MODULE_08, LESSONS_08 } from './mod_08.js';

export const SEED_MODULES = [
    MODULE_00,
    MODULE_01,
    MODULE_02,
    MODULE_03,
    MODULE_04,
    MODULE_05,
    MODULE_06,
    MODULE_07,
    MODULE_08,
];

export const SEED_LESSONS = [
    ...LESSONS_00,
    ...LESSONS_01,
    ...LESSONS_02,
    ...LESSONS_03,
    ...LESSONS_04,
    ...LESSONS_05,
    ...LESSONS_06,
    ...LESSONS_07,
    ...LESSONS_08,
];
```

### `public_html/js/ui/guitar_anatomy_widget.js`

```js
/**
 * Diagrama Interactivo SVG de Anatomía de la Guitarra Eléctrica (Módulo 0 · Principiante Absoluto).
 * Permite hacer clic sobre cada pieza física de la guitarra eléctrica para entender qué hace
 * y cómo ajustarla paso a paso para sonar Indie o Rock, sin instalar ninguna librería externa.
 */

export const GUITAR_ANATOMY_PARTS = [
    {
        id: 'clavijero',
        number: 1,
        label: 'Clavijero (6 Clavijas)',
        shortLabel: '1. Clavijero',
        whatItDoes: 'Aquí se enrollan las 6 cuerdas. Al girar cada clavija tensas la cuerda (suena más aguda) o la aflojas (suena más grave) para afinarla.',
        indieSetting: 'Revisa la afinación antes de empezar y siempre que pongas un Capo (como en Wonderwall o The Smiths).',
        rockSetting: 'Para himnos en Drop D (Everlong, Killing in the Name), solo giras la clavija de la 6ª cuerda bajándola de Mi (E) a Re (D).',
        tip: 'Gira siempre despacio mientras la cuerda vibra para oír cómo cambia la nota en el Afinador.',
    },
    {
        id: 'cejuela',
        number: 2,
        label: 'Cejuela (El "Traste 0")',
        shortLabel: '2. Cejuela',
        whatItDoes: 'Pieza blanca o negra con 6 ranuras que separa el clavijero del mástil. Cuando una tablatura marca un "0", la cuerda vibra libre desde esta pieza.',
        indieSetting: 'Los acordes abiertos y arpegios con cuerdas al aire (0) aprovechan la cejuela para sonar brillantes como un piano.',
        rockSetting: 'En riffs en 1 cuerda (Come As You Are, Enter Sandman) el "0" en 6ª cuerda es tu nota pedal más potente.',
        tip: 'Nunca necesitas pisar detrás de la cejuela: "0" significa que tu mano izquierda no toca esa cuerda.',
    },
    {
        id: 'trastes',
        number: 3,
        label: 'Mástil y Trastes Metálicos',
        shortLabel: '3. Trastes',
        whatItDoes: 'Cada espacio numerado (1, 2, 3...) sube la nota medio tono. Los puntos blancos en los trastes 3, 5, 7, 9 y los dos puntos del 12 son tu GPS visual.',
        indieSetting: 'Entre los trastes 5 y 12 en las 3 cuerdas finas nacen las tríadas brillantes de Supersubmarina, Vetusta Morla y The Strokes.',
        rockSetting: 'En los trastes 1 a 7 de las cuerdas gruesas viven casi todos los Power Chords de AC/DC, Nirvana y Green Day.',
        tip: 'Pisa siempre pegado al borde derecho del hueco (justo antes del metal), nunca encima del hierro ni lejos en el centro.',
    },
    {
        id: 'pastilla_mastil',
        number: 4,
        label: 'Pastilla de Mástil (Neck)',
        shortLabel: '4. Pastilla Mástil',
        whatItDoes: 'Micrófono magnético situado cerca del mástil, donde la cuerda vibra con más amplitud. Captura un sonido cálido, redondo, dulce y con cuerpo.',
        indieSetting: '¡La favorita para arpegios limpios con reverb (Copenhague, Turnedo, Californication) y fraseos cálidos!',
        rockSetting: 'Ideal para solos cremosos y redondos con overdrive (Slash en Sweet Child O\' Mine, Pink Floyd) o fuzz gordo (Do I Wanna Know?).',
        tip: 'Si tu guitarra suena demasiado chillona o metálica al rasguear acordes limpios, cambia a esta pastilla.',
    },
    {
        id: 'pastilla_puente',
        number: 5,
        label: 'Pastilla de Puente (Bridge)',
        shortLabel: '5. Pastilla Puente',
        whatItDoes: 'Micrófono magnético pegado al puente, donde la cuerda está más tensa. Da máxima definición, brillo, ataque y mordida para distorsión.',
        indieSetting: 'Perfecta para riffs cortantes y bailables que deben destacar sobre toda la banda (Take Me Out, Reptilia, Los Perros).',
        rockSetting: 'La reina absoluta del Rock: úsala siempre para Power Chords, Palm Mute y riffs con crunch u overdrive (Back in Black, Smells Like Teen Spirit).',
        tip: 'Cuando actives distorsión o Palm Mute, selecciona casi siempre la pastilla de puente para que no suene borroso.',
    },
    {
        id: 'selector',
        number: 6,
        label: 'Selector de Pastillas',
        shortLabel: '6. Selector',
        whatItDoes: 'Palanca de 3 o 5 posiciones que elige qué pastilla escucha tu guitarra: hacia arriba/adelante activa Mástil, en medio combina ambas, hacia abajo/atrás activa Puente.',
        indieSetting: 'La posición intermedia (Mástil + Puente/Central) da ese timbre cristalino "jangle" clásico del Indie español y británico.',
        rockSetting: 'Posición atrás del todo (Puente) para la base rítmica cañera, y golpe rápido hacia arriba (Mástil) al entrar a un solo melódico.',
        tip: 'Haz la prueba hoy mismo: rasguea Mi menor y mueve la palanca de punta a punta para oír cómo cambia el carácter al instante.',
    },
    {
        id: 'volumen_tono',
        number: 7,
        label: 'Ruedas de Volumen y Tono',
        shortLabel: '7. Volumen y Tono',
        whatItDoes: 'VOLUMEN regula cuánta señal (y cuánta saturación) sale hacia el ampli. TONO recorta agudos si lo bajas o deja todo el brillo abierto al 10.',
        indieSetting: 'Volumen al 7–8 y Tono al 8–9 limpia un ampli saturado para las estrofas suaves sin necesidad de pisar ningún pedal.',
        rockSetting: 'En el estribillo sube Volumen al 10 para desatar toda la ganancia; al terminar de tocar, bájalo a 0 para evitar zumbidos.',
        tip: 'Si conectas el cable y no suena nada, lo primero que debes comprobar siempre es que la rueda de Volumen esté al 10.',
    },
    {
        id: 'puente',
        number: 8,
        label: 'Puente y Selletas',
        shortLabel: '8. Puente (Palm Mute)',
        whatItDoes: 'Ancla metálica donde terminan las cuerdas sobre 6 piezas individuales (selletas). Además de sostener la tensión, es el punto de apoyo de tu mano derecha.',
        indieSetting: 'Apoyar suavemente el borde de la muñeca junto al puente te da precisión quirúrgica para arpegiar o tocar octavas sin mirar.',
        rockSetting: 'Apoya el filo blando de tu palma justo donde la cuerda toca las selletas para lograr el mítico sonido Palm Mute ("chug-chug").',
        tip: 'Si tu guitarra lleva palanca de vibrato (trémolo), déjala quitada las primeras semanas para mantener la afinación estable.',
    },
];

/**
 * Construye el dibujo SVG interactivo de una guitarra eléctrica horizontal con sus 8 zonas clicables.
 *
 * @param {string} activePartId Identificador de la pieza actualmente seleccionada.
 * @returns {string} Código SVG listo para inyectar.
 */
export function renderElectricGuitarSvg(activePartId = 'pastilla_puente') {
    const isSel = (id) => activePartId === id;
    const strokeFor = (id, defColor = '#64748b') => (isSel(id) ? '#fbbf24' : defColor);
    const widthFor = (id, defW = 2) => (isSel(id) ? 3.2 : defW);

    const hotspots = [
        { id: 'clavijero', num: 1, x: 74, y: 74 },
        { id: 'cejuela', num: 2, x: 146, y: 58 },
        { id: 'trastes', num: 3, x: 275, y: 66 },
        { id: 'pastilla_mastil', num: 4, x: 468, y: 74 },
        { id: 'pastilla_puente', num: 5, x: 548, y: 74 },
        { id: 'selector', num: 6, x: 525, y: 158 },
        { id: 'volumen_tono', num: 7, x: 598, y: 162 },
        { id: 'puente', num: 8, x: 598, y: 82 },
    ];

    return `
        <svg viewBox="0 0 700 215" class="anatomy-guitar-svg" role="img" aria-label="Diagrama interactivo de las partes de una guitarra eléctrica">
            <rect width="700" height="215" rx="12" fill="#0c1322"/>

            <!-- Cuerpo eléctrico estilo Indie/Rock (doble cutaway) -->
            <path d="M 412 58
                     C 418 22, 482 18, 518 44
                     C 545 62, 578 32, 628 38
                     C 676 46, 684 105, 676 146
                     C 666 192, 594 202, 535 186
                     C 494 175, 444 192, 416 154
                     C 402 135, 405 84, 412 58 Z"
                  fill="#1e293b" stroke="#38bdf8" stroke-width="2.2"/>

            <!-- Golpeador (Pickguard) -->
            <path d="M 442 66 C 472 45, 555 48, 578 75 C 602 104, 626 145, 595 174 C 556 184, 495 172, 456 144 Z"
                  fill="#131c2e" stroke="#334155" stroke-width="1.5"/>

            <!-- 1. Clavijero -->
            <g class="anatomy-clickable" data-guitar-part="clavijero">
                <path d="M 24 80 C 26 56, 78 46, 132 68 L 144 78 L 144 114 L 46 114 C 28 112, 22 98, 24 80 Z"
                      fill="${isSel('clavijero') ? '#3b2f13' : '#292018'}"
                      stroke="${strokeFor('clavijero', '#94a3b8')}" stroke-width="${widthFor('clavijero')}"/>
                ${[42, 58, 74, 90, 106, 122].map((cx, i) => `
                    <circle cx="${cx}" cy="${60 + i * 2}" r="4.2" fill="#cbd5e1"/>
                    <rect x="${cx - 2}" y="${47 + i * 2}" width="4" height="8" rx="1.5" fill="#94a3b8"/>
                `).join('')}
            </g>

            <!-- 3. Mástil y Trastes -->
            <g class="anatomy-clickable" data-guitar-part="trastes">
                <rect x="148" y="76" width="298" height="44" rx="3"
                      fill="${isSel('trastes') ? '#3b2a1a' : '#2b2019'}"
                      stroke="${strokeFor('trastes', '#64748b')}" stroke-width="${widthFor('trastes')}"/>
                ${Array.from({ length: 15 }, (_, idx) => {
                    const fx = 172 + idx * 18.5;
                    return `<line x1="${fx}" y1="76" x2="${fx}" y2="120" stroke="#cbd5e1" stroke-width="1.5" opacity="0.75"/>`;
                }).join('')}
                ${[2, 4, 6, 8].map((idx) => `<circle cx="${163 + idx * 18.5}" cy="98" r="3" fill="#e2e8f0" opacity="0.7"/>`).join('')}
                <circle cx="${163 + 11 * 18.5}" cy="89" r="2.8" fill="#fbbf24" opacity="0.85"/>
                <circle cx="${163 + 11 * 18.5}" cy="107" r="2.8" fill="#fbbf24" opacity="0.85"/>
            </g>

            <!-- 2. Cejuela -->
            <g class="anatomy-clickable" data-guitar-part="cejuela">
                <rect x="143" y="74" width="7" height="48" rx="2"
                      fill="${isSel('cejuela') ? '#fbbf24' : '#f8fafc'}"
                      stroke="${strokeFor('cejuela', '#38bdf8')}" stroke-width="${widthFor('cejuela')}"/>
            </g>

            <!-- 4. Pastilla de Mástil -->
            <g class="anatomy-clickable" data-guitar-part="pastilla_mastil">
                <rect x="458" y="73" width="20" height="50" rx="6"
                      fill="${isSel('pastilla_mastil') ? '#3b2f13' : '#0f172a'}"
                      stroke="${strokeFor('pastilla_mastil', '#38bdf8')}" stroke-width="${widthFor('pastilla_mastil')}"/>
                ${[79, 87, 95, 103, 111, 118].map((cy) => `<circle cx="468" cy="${cy}" r="2.2" fill="#cbd5e1"/>`).join('')}
            </g>

            <!-- 5. Pastilla de Puente (Humbucker rockera) -->
            <g class="anatomy-clickable" data-guitar-part="pastilla_puente">
                <rect x="532" y="73" width="32" height="50" rx="5"
                      fill="${isSel('pastilla_puente') ? '#3b2f13' : '#0f172a'}"
                      stroke="${strokeFor('pastilla_puente', '#38bdf8')}" stroke-width="${widthFor('pastilla_puente')}"/>
                ${[79, 87, 95, 103, 111, 118].map((cy) => `
                    <circle cx="541" cy="${cy}" r="2.1" fill="#cbd5e1"/>
                    <circle cx="555" cy="${cy}" r="2.1" fill="#cbd5e1"/>
                `).join('')}
            </g>

            <!-- 8. Puente y Selletas -->
            <g class="anatomy-clickable" data-guitar-part="puente">
                <rect x="586" y="71" width="26" height="54" rx="4"
                      fill="${isSel('puente') ? '#475569' : '#334155'}"
                      stroke="${strokeFor('puente', '#cbd5e1')}" stroke-width="${widthFor('puente')}"/>
                ${[78, 86, 94, 102, 110, 117].map((cy) => `<rect x="590" y="${cy - 2}" width="16" height="4" rx="1" fill="#e2e8f0"/>`).join('')}
            </g>

            <!-- 6 Cuerdas horizontales -->
            ${[80, 87, 94, 101, 108, 115].map((cy, idx) => `
                <line x1="144" y1="${cy}" x2="598" y2="${cy}" stroke="#e2e8f0" stroke-width="${0.9 + idx * 0.25}" opacity="0.72" pointer-events="none"/>
            `).join('')}

            <!-- 6. Selector de Pastillas -->
            <g class="anatomy-clickable" data-guitar-part="selector">
                <rect x="510" y="148" width="30" height="14" rx="7"
                      fill="#0f172a" stroke="${strokeFor('selector', '#94a3b8')}" stroke-width="${widthFor('selector')}"/>
                <circle cx="527" cy="155" r="5.5" fill="${isSel('selector') ? '#fbbf24' : '#38bdf8'}"/>
            </g>

            <!-- 7. Volumen y Tono -->
            <g class="anatomy-clickable" data-guitar-part="volumen_tono">
                <circle cx="578" cy="156" r="11" fill="#0f172a" stroke="${strokeFor('volumen_tono', '#94a3b8')}" stroke-width="${widthFor('volumen_tono')}"/>
                <text x="578" y="160" text-anchor="middle" fill="#f8fafc" font-size="8" font-weight="800">VOL</text>
                <circle cx="614" cy="164" r="11" fill="#0f172a" stroke="${strokeFor('volumen_tono', '#94a3b8')}" stroke-width="${widthFor('volumen_tono')}"/>
                <text x="614" y="168" text-anchor="middle" fill="#f8fafc" font-size="8" font-weight="800">TONE</text>
            </g>

            <!-- Marcadores numerados interactivos -->
            ${hotspots.map((hs) => {
                const active = isSel(hs.id);
                return `
                    <g class="anatomy-clickable anatomy-hotspot" data-guitar-part="${hs.id}">
                        <circle cx="${hs.x}" cy="${hs.y}" r="${active ? 13 : 10.5}"
                                fill="${active ? '#fbbf24' : '#0284c7'}"
                                stroke="#f8fafc" stroke-width="2"/>
                        <text x="${hs.x}" y="${hs.y + 4}" text-anchor="middle"
                              fill="${active ? '#0b0f17' : '#ffffff'}"
                              font-size="11" font-weight="900">${hs.num}</text>
                    </g>
                `;
            }).join('')}

            <text x="18" y="202" fill="#94a3b8" font-size="11" font-weight="600">
                👆 Haz clic en cualquier número (1–8) de la guitarra para descubrir para qué sirve y cómo ajustarla
            </text>
        </svg>
    `;
}

/**
 * Monta el widget interactivo completo de Anatomía de la Guitarra Eléctrica dentro de un contenedor DOM.
 *
 * @param {HTMLElement | null} mountEl Elemento contenedor donde renderizar el diagrama.
 * @param {string} initialPartId Pieza seleccionada por defecto al abrir.
 */
export function mountGuitarAnatomyWidget(mountEl, initialPartId = 'pastilla_puente') {
    if (!mountEl) return;

    let activeId = GUITAR_ANATOMY_PARTS.some((p) => p.id === initialPartId)
        ? initialPartId
        : GUITAR_ANATOMY_PARTS[0].id;

    const render = () => {
        const current = GUITAR_ANATOMY_PARTS.find((p) => p.id === activeId) || GUITAR_ANATOMY_PARTS[0];

        mountEl.innerHTML = `
            <section class="card guitar-anatomy-widget" aria-label="Anatomía interactiva de la guitarra eléctrica">
                <div class="panel-header-row">
                    <div>
                        <span class="badge badge-accent">🎸 Mapa Interactivo Módulo 0 · Desde Cero</span>
                        <h3>Anatomía de tu Guitarra Eléctrica: Toca cada parte (1–8)</h3>
                        <p class="muted">Aprende en 1 minuto qué hace cada pieza y cómo colocarla para sonar a Indie o a Rock.</p>
                    </div>
                </div>

                <div class="anatomy-pills-bar" role="tablist" aria-label="Partes de la guitarra eléctrica">
                    ${GUITAR_ANATOMY_PARTS.map((part) => `
                        <button type="button"
                                class="btn btn-xs ${part.id === activeId ? 'btn-primary' : 'btn-secondary'}"
                                data-select-part="${part.id}">
                            ${part.shortLabel}
                        </button>
                    `).join('')}
                </div>

                <div class="anatomy-svg-stage">
                    ${renderElectricGuitarSvg(activeId)}
                </div>

                <div class="anatomy-detail-card" id="anatomy-part-detail">
                    <div class="anatomy-detail-header">
                        <span class="badge badge-pivot">Pieza #${current.number} de 8</span>
                        <h4>${current.label}</h4>
                    </div>
                    <p class="anatomy-what"><strong>¿Para qué sirve?</strong> ${current.whatItDoes}</p>
                    <div class="anatomy-styles-grid">
                        <div class="anatomy-style-box indie-box">
                            <strong>✨ Ajuste para sonar Indie (Vetusta, Strokes, Oasis)</strong>
                            <p>${current.indieSetting}</p>
                        </div>
                        <div class="anatomy-style-box rock-box">
                            <strong>🔥 Ajuste para sonar Rock (AC/DC, Nirvana, Arde Bogotá)</strong>
                            <p>${current.rockSetting}</p>
                        </div>
                    </div>
                    <p class="anatomy-tip">💡 <strong>Consejo de primer día:</strong> ${current.tip}</p>
                </div>
            </section>
        `;

        mountEl.querySelectorAll('[data-select-part]').forEach((btn) => {
            btn.addEventListener('click', () => {
                activeId = btn.dataset.selectPart;
                render();
            });
        });

        mountEl.querySelectorAll('[data-guitar-part]').forEach((zone) => {
            zone.addEventListener('click', () => {
                activeId = zone.getAttribute('data-guitar-part');
                render();
            });
        });
    };

    render();
}
```

### `public_html/js/ui/lesson_animator.js`

```js
/**
 * Profesor Visual Animado (100% SVG + CSS Keyframes + Vanilla JS, cero librerías):
 * - Animaciones paso a paso para principiantes absolutos (púa a 45°, presión junto al traste,
 *   lector interactivo de tablatura, mano péndulo, dedos pivote, palm mute, cejilla y expresión).
 * - Traductor en lenguaje sencillo en tiempo real: traduce cualquier evento de tablatura
 *   a instrucciones humanas ("Cuerda 6 gruesa · Traste 0 al aire · Púa hacia ABAJO ↓").
 */

import { mountGuitarAnatomyWidget } from './guitar_anatomy_widget.js';

const STRING_DESCRIPTIONS = {
    1: '1ª cuerda (la más fina, abajo en tu guitarra)',
    2: '2ª cuerda (fina)',
    3: '3ª cuerda (intermedia)',
    4: '4ª cuerda (intermedia-gruesa)',
    5: '5ª cuerda (gruesa)',
    6: '6ª cuerda (la más gruesa, arriba cerca de tu cara)',
};

const FINGER_NAMES = {
    0: 'Al aire (no pises con la mano izquierda)',
    1: 'Dedo 1 · Índice (Azul)',
    2: 'Dedo 2 · Medio (Verde)',
    3: 'Dedo 3 · Anular (Naranja)',
    4: 'Dedo 4 · Meñique (Morado)',
};

const TECH_EXPLANATIONS = {
    normal: '',
    pm: ' · Palm Mute (apoya suavemente el canto de la mano derecha en el puente)',
    ho: ' · Hammer-On (golpea el traste con el dedo izquierdo sin volver a usar la púa)',
    po: ' · Pull-Off (suelta pellizcando suavemente hacia abajo)',
    slide_up: ' · Slide ↑ (desliza el dedo sin despegarlo hasta el traste)',
    slide_down: ' · Slide ↓ (desliza hacia atrás sin soltar presión)',
    bend_half: ' · Bend ½ tono (empuja la cuerda hacia arriba un poco)',
    bend_full: ' · Bend 1 tono (empuja la cuerda hacia arriba apoyado con dedos 1+2+3)',
    vibrato: ' · Vibrato (balancea suavemente la muñeca para dar sustain)',
    harmonic: ' · Armónico natural (roza la cuerda justo encima de la varilla sin apretar)',
    tap: ' · Tapping (golpea el traste con dedo de la mano derecha)',
};

/**
 * Traduce un evento musical del playhead a una instrucción clara en español para alguien que empieza de cero.
 *
 * @param {object | null} ev Evento activo de AudioEngine.
 * @returns {string} Frase directa con cuerda, traste, dedo y dirección de púa.
 */
export function translateEventToPlainSpanish(ev) {
    if (!ev || !ev.notes || ev.notes.length === 0) {
        return '👀 Mira el mástil y prepárate: en cuanto llegue la siguiente caja azul a la línea vertical, toca.';
    }

    const dir = ev.strum === 'U' ? 'Púa hacia ARRIBA ↑' : 'Púa hacia ABAJO ↓';

    if (ev.chord && ev.notes.length >= 3) {
        const fingerList = ev.notes
            .filter((n) => n.fret > 0)
            .slice(0, 4)
            .map((n) => `Dedo ${n.finger || 1} → Cuerda ${n.string} Traste ${n.fret}`)
            .join(' · ');
        return `🎸 ACORDE ${ev.chord}: ${fingerList || 'Cuerdas al aire'} · ${dir}`;
    }

    if (ev.notes.length === 1) {
        const n = ev.notes[0];
        const sDesc = STRING_DESCRIPTIONS[n.string] || `Cuerda ${n.string}`;
        const fretDesc = n.fret === 0
            ? 'Traste 0 (AL AIRE — no pises nada con la mano izquierda)'
            : `Traste ${n.fret} con ${FINGER_NAMES[n.finger] || `Dedo ${n.finger}`}`;
        const tech = TECH_EXPLANATIONS[n.tech] || '';
        return `👉 TOCA AHORA: ${sDesc} · ${fretDesc} · ${dir}${tech}`;
    }

    const pair = ev.notes.map((n) => `Cuerda ${n.string} Traste ${n.fret}`).join(' + ');
    return `🎸 TOCA A LA VEZ: ${pair} · ${dir}`;
}

/**
 * Elige la animación pedagógica más útil según el número de clase (1..72 en 9 módulos).
 *
 * @param {number} lessonId ID de lección (1..72).
 * @returns {string} Clave de escena animada.
 */
export function pickAnimationForLesson(lessonId) {
    const id = Number(lessonId) || 1;
    if (id === 1 || id === 4 || id === 41) return 'pick_45';
    if (id === 2 || id === 5) return 'fret_pressure';
    if (id === 7 || id === 29 || id === 30 || id === 60) return 'palm_mute';
    if (id <= 8) return 'tab_decoder';
    if (id >= 9 && id <= 14) return 'pivot_fingers';
    if (id === 15 || id === 16) return 'pendulum_strum';
    if (id === 20 || id === 21 || id === 43) return 'pivot_fingers';
    if (id <= 24) return 'pendulum_strum';
    if (id <= 32) return 'power_chord';
    if (id <= 40 || id === 65) return 'barre_bridge';
    if (id === 45 || id === 47 || id === 71) return 'pendulum_strum';
    if (id <= 48) return 'arpeggio_hand';
    if (id === 54 || id === 55) return 'bending_vibrato';
    if (id <= 59) return 'legato_slide';
    if (id === 61 || id === 62 || id === 67 || id === 69) return 'arpeggio_hand';
    if (id === 68) return 'legato_slide';
    if (id >= 70) return 'bending_vibrato';
    return 'legato_slide';
}

/**
 * Devuelve una tarjeta HTML con animación SVG + explicación sencilla para la técnica de una lección.
 *
 * @param {string} scene Clave de animación (pick_45, fret_pressure, tab_decoder, etc.).
 * @returns {string} HTML listo para inyectar.
 */
export function renderLessonAnimationCard(scene) {
    const scenes = {
        pick_45: {
            title: 'Animación: Cómo sujetar la púa a 45° sin que se enganche',
            caption: 'La púa entra inclinada 45° hacia abajo para deslizarse suave sobre la cuerda (nunca plana a 90°). Muñeca relajada, recorrido corto.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación de púa a 45 grados">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <text x="16" y="24" fill="#38bdf8" font-size="12" font-weight="800">✓ CORRECTO: Púa a 45° (resbala suave)</text>
                    <text x="230" y="24" fill="#94a3b8" font-size="11" font-weight="700">6ª Cuerda (gruesa)</text>
                    <!-- Cuerda vibrante -->
                    <line x1="24" y1="95" x2="396" y2="95" stroke="#cbd5e1" stroke-width="3.5" class="anim-string-vibrate"/>
                    <!-- Púa animada bajando y subiendo a 45° -->
                    <g class="anim-pick-stroke">
                        <polygon points="150,42 178,52 162,84" fill="#fbbf24" stroke="#fef08a" stroke-width="2"/>
                        <text x="184" y="62" fill="#fef08a" font-size="11" font-weight="800">45°</text>
                    </g>
                    <!-- Flecha dirección -->
                    <path d="M 110 52 L 110 124" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="4 3"/>
                    <polygon points="104,120 116,120 110,132" fill="#38bdf8"/>
                    <text x="26" y="142" fill="#94a3b8" font-size="11">1. Sujeta entre pulgar e índice doblado · 2. Solo asoma la puntita (3-4 mm)</text>
                </svg>
            `,
        },
        fret_pressure: {
            title: 'Animación: Dónde pisar el traste para que NO trastee',
            caption: 'El secreto de todo guitarrista: pisa pegado al borde derecho (justo detrás de la varilla metálica). Necesitas la mitad de fuerza y suena cristalino.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación de dónde pisar el traste">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <!-- Madera mástil -->
                    <rect x="28" y="42" width="364" height="72" rx="6" fill="#2b2019" stroke="#475569"/>
                    <!-- Varillas -->
                    <line x1="90" y1="42" x2="90" y2="114" stroke="#94a3b8" stroke-width="3"/>
                    <line x1="210" y1="42" x2="210" y2="114" stroke="#e2e8f0" stroke-width="4"/>
                    <line x1="330" y1="42" x2="330" y2="114" stroke="#94a3b8" stroke-width="3"/>
                    <!-- Cuerda -->
                    <line x1="28" y1="78" x2="392" y2="78" stroke="#cbd5e1" stroke-width="2.8"/>
                    <!-- Zona incorrecta -->
                    <circle cx="132" cy="78" r="14" fill="rgba(239,68,68,0.22)" stroke="#ef4444" stroke-width="2" stroke-dasharray="3 2"/>
                    <text x="132" y="82" text-anchor="middle" fill="#ef4444" font-size="11" font-weight="800">✕</text>
                    <text x="132" y="34" text-anchor="middle" fill="#fca5a5" font-size="10" font-weight="700">Centro = Trastea</text>
                    <!-- Zona correcta animada -->
                    <g class="anim-pulse-ok">
                        <circle cx="192" cy="78" r="16" fill="rgba(34,197,94,0.28)" stroke="#22c55e" stroke-width="2.5"/>
                        <circle cx="192" cy="78" r="10" fill="#22c55e"/>
                        <text x="192" y="82" text-anchor="middle" fill="#052e16" font-size="11" font-weight="900">1</text>
                    </g>
                    <text x="208" y="34" text-anchor="middle" fill="#4ade80" font-size="11" font-weight="800">✓ Pegado a la varilla</text>
                    <text x="26" y="140" fill="#94a3b8" font-size="11">Pulgar apoyado detrás del centro del mástil · Dedos arqueados en puente</text>
                </svg>
            `,
        },
        tab_decoder: {
            title: 'Animación: Cómo leer una Tablatura (NO es solfeo, es un mapa)',
            caption: 'Las 6 líneas son tus 6 cuerdas (arriba la más fina, abajo la más gruesa). El número NO es el dedo: es el NÚMERO DE TRASTE. El 0 significa tocar sin pisar nada.',
            svg: `
                <svg viewBox="0 0 420 165" class="anim-demo-svg" role="img" aria-label="Cómo leer tablatura desde cero">
                    <rect width="420" height="165" rx="10" fill="#0d1524"/>
                    <text x="14" y="20" fill="#38bdf8" font-size="11" font-weight="800">Línea arriba = 1ª fina (e)</text>
                    <text x="235" y="20" fill="#fbbf24" font-size="11" font-weight="800">Número = Traste (0 = Al aire)</text>
                    <!-- 6 cuerdas TAB -->
                    <line x1="48" y1="36" x2="395" y2="36" stroke="#475569" stroke-width="1"/>
                    <line x1="48" y1="54" x2="395" y2="54" stroke="#475569" stroke-width="1.2"/>
                    <line x1="48" y1="72" x2="395" y2="72" stroke="#475569" stroke-width="1.5"/>
                    <line x1="48" y1="90" x2="395" y2="90" stroke="#475569" stroke-width="1.8"/>
                    <line x1="48" y1="108" x2="395" y2="108" stroke="#64748b" stroke-width="2.2"/>
                    <line x1="48" y1="126" x2="395" y2="126" stroke="#94a3b8" stroke-width="2.8"/>
                    <text x="12" y="40" fill="#94a3b8" font-size="10">1ª e</text>
                    <text x="12" y="130" fill="#e2e8f0" font-size="10" font-weight="700">6ª E</text>
                    <!-- Notas secuenciales -->
                    <g class="anim-tab-step1"><rect x="92" y="116" width="26" height="20" rx="5" fill="#38bdf8"/><text x="105" y="130" text-anchor="middle" fill="#0b0f17" font-size="12" font-weight="900">0</text></g>
                    <g class="anim-tab-step2"><rect x="178" y="116" width="26" height="20" rx="5" fill="#3b82f6"/><text x="191" y="130" text-anchor="middle" fill="#fff" font-size="12" font-weight="900">3</text></g>
                    <g class="anim-tab-step3"><rect x="268" y="98" width="26" height="20" rx="5" fill="#22c55e"/><text x="281" y="112" text-anchor="middle" fill="#052e16" font-size="12" font-weight="900">2</text></g>
                    <!-- Playhead animado -->
                    <line x1="70" y1="28" x2="70" y2="138" stroke="#fbbf24" stroke-width="2.5" class="anim-playhead-scan"/>
                    <text x="14" y="154" fill="#cbd5e1" font-size="11">Se lee de IZQUIERDA → DERECHA: primero 6ª al aire (0), luego 6ª traste 3, luego 5ª traste 2.</text>
                </svg>
            `,
        },
        pendulum_strum: {
            title: 'Animación: La "Mano Péndulo" (El secreto del ritmo natural)',
            caption: 'Tu mano derecha sube y baja SIEMPRE como un reloj (1-&-2-&-3-&-4-&). En los golpes grises "(↓)" pasa por el aire sin rozar las cuerdas.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación mano péndulo">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <text x="16" y="24" fill="#38bdf8" font-size="12" font-weight="800">Patrón Universal Indie/Rock:  ↓  (↑)  ↓  ↑  (↓)  ↑  ↓  ↑</text>
                    <!-- Cuerdas de fondo -->
                    <line x1="25" y1="68" x2="395" y2="68" stroke="#334155" stroke-width="1.5"/>
                    <line x1="25" y1="82" x2="395" y2="82" stroke="#334155" stroke-width="2"/>
                    <line x1="25" y1="96" x2="395" y2="96" stroke="#334155" stroke-width="2.5"/>
                    <!-- Péndulo animado -->
                    <g class="anim-pendulum-arm">
                        <rect x="190" y="38" width="40" height="22" rx="11" fill="#fbbf24"/>
                        <text x="210" y="53" text-anchor="middle" fill="#0b0f17" font-size="11" font-weight="900">PÚA</text>
                    </g>
                    <text x="20" y="138" fill="#cbd5e1" font-size="11">Nunca frenes la muñeca: si no toca golpear, deja que pase en el aire "(↓)" para volver a tiempo.</text>
                </svg>
            `,
        },
        pivot_fingers: {
            title: 'Animación: Dedos Pivote (Cambiar acordes en la mitad de tiempo)',
            caption: 'No levantes todos los dedos al cambiar de acorde. El dedo con halo dorado se queda PEGADO al traste como ancla mientras solo mueves 1 dedo.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación dedos pivote Am a C">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <text x="16" y="24" fill="#fbbf24" font-size="12" font-weight="800">Ejemplo Am ↔ C: Dedos 1 y 2 NO SE MUEVEN (solo salta el dedo 3)</text>
                    <rect x="36" y="42" width="348" height="76" rx="6" fill="#2b2019" stroke="#475569"/>
                    <line x1="150" y1="42" x2="150" y2="118" stroke="#94a3b8" stroke-width="2"/>
                    <line x1="264" y1="42" x2="264" y2="118" stroke="#94a3b8" stroke-width="2"/>
                    <line x1="36" y1="60" x2="384" y2="60" stroke="#cbd5e1" stroke-width="1.5"/>
                    <line x1="36" y1="80" x2="384" y2="80" stroke="#cbd5e1" stroke-width="2"/>
                    <line x1="36" y1="100" x2="384" y2="100" stroke="#cbd5e1" stroke-width="2.6"/>
                    <!-- Pivote 1 -->
                    <circle cx="95" cy="60" r="14" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="3 2"/>
                    <circle cx="95" cy="60" r="10" fill="#3b82f6"/><text x="95" y="64" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">1</text>
                    <!-- Pivote 2 -->
                    <circle cx="206" cy="80" r="14" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="3 2"/>
                    <circle cx="206" cy="80" r="10" fill="#22c55e"/><text x="206" y="84" text-anchor="middle" fill="#052e16" font-size="11" font-weight="800">2</text>
                    <!-- Dedo 3 móvil animado -->
                    <g class="anim-finger-hop">
                        <circle cx="206" cy="100" r="11" fill="#f97316" stroke="#fff" stroke-width="2"/>
                        <text x="206" y="104" text-anchor="middle" fill="#0b0f17" font-size="11" font-weight="900">3</text>
                    </g>
                    <text x="24" y="142" fill="#94a3b8" font-size="11">Halo dorado = ancla fija · Practica en "Cambios 1-Min" con Modo Air Changes</text>
                </svg>
            `,
        },
        palm_mute: {
            title: 'Animación: Palm Mute (Sonido rockero percusivo sin ruido)',
            caption: 'Apoya el borde blando de tu palma derecha justo sobre donde nacen las cuerdas en el puente. Ni muy atrás (no mutea) ni muy adelante (apaga todo).',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación Palm Mute">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <text x="16" y="24" fill="#38bdf8" font-size="12" font-weight="800">Punto dulce del Palm Mute: justo sobre las selletas del puente</text>
                    <rect x="44" y="50" width="46" height="68" rx="4" fill="#475569" stroke="#cbd5e1"/>
                    <text x="67" y="44" text-anchor="middle" fill="#cbd5e1" font-size="10" font-weight="700">PUENTE</text>
                    <line x1="90" y1="68" x2="390" y2="68" stroke="#cbd5e1" stroke-width="2.5"/>
                    <line x1="90" y1="86" x2="390" y2="86" stroke="#cbd5e1" stroke-width="3.2"/>
                    <line x1="90" y1="104" x2="390" y2="104" stroke="#cbd5e1" stroke-width="3.8"/>
                    <g class="anim-palm-rest">
                        <ellipse cx="104" cy="86" rx="22" ry="30" fill="rgba(251,191,36,0.3)" stroke="#fbbf24" stroke-width="2.5"/>
                        <text x="104" y="90" text-anchor="middle" fill="#fef08a" font-size="10" font-weight="800">PALMA</text>
                    </g>
                    <text x="148" y="80" fill="#4ade80" font-size="11" font-weight="700">← Apoya suave (sonido "chug-chug")</text>
                    <text x="20" y="142" fill="#94a3b8" font-size="11">Para abrir el acorde, gira ligeramente la muñeca 3 mm sin despegar el brazo.</text>
                </svg>
            `,
        },
        power_chord: {
            title: 'Animación: Power Chord (Acorde de Quinta Móvil)',
            caption: 'Solo usas 2 o 3 cuerdas graves (Dedo 1 en la raíz + Dedo 3 dos trastes arriba en la cuerda siguiente). El índice roza las agudas para silenciarlas.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación Power Chord móvil">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <text x="16" y="24" fill="#38bdf8" font-size="12" font-weight="800">Misma forma en todo el mástil: desliza sin levantar los dedos</text>
                    <rect x="30" y="42" width="360" height="72" rx="6" fill="#2b2019" stroke="#475569"/>
                    <line x1="30" y1="66" x2="390" y2="66" stroke="#cbd5e1" stroke-width="2"/>
                    <line x1="30" y1="92" x2="390" y2="92" stroke="#cbd5e1" stroke-width="3.2"/>
                    <g class="anim-slide-box">
                        <circle cx="96" cy="92" r="11" fill="#3b82f6" stroke="#fff" stroke-width="2"/><text x="96" y="96" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">1</text>
                        <circle cx="176" cy="66" r="11" fill="#f97316" stroke="#fff" stroke-width="2"/><text x="176" y="70" text-anchor="middle" fill="#0b0f17" font-size="11" font-weight="800">3</text>
                        <line x1="107" y1="88" x2="165" y2="70" stroke="#fbbf24" stroke-width="2" stroke-dasharray="3 2"/>
                    </g>
                    <text x="20" y="140" fill="#94a3b8" font-size="11">En Drop D es aún más fácil: 1 solo dedo plano cubre cuerdas 6-5-4 en el mismo traste.</text>
                </svg>
            `,
        },
        barre_bridge: {
            title: 'Animación: Puente Anti-Cejilla (Fmaj7 → Mini-F → Cejilla Completa)',
            caption: 'Nadie domina el Fa con cejilla el primer día. Sube estos 3 escalones y rota el dedo índice ligeramente hacia su costado óseo.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Escalera progresiva de cejilla">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <rect x="16" y="34" width="118" height="82" rx="8" fill="#162338" stroke="#38bdf8"/>
                    <text x="75" y="56" text-anchor="middle" fill="#38bdf8" font-size="12" font-weight="800">1. Fmaj7</text>
                    <text x="75" y="76" text-anchor="middle" fill="#cbd5e1" font-size="10">Sin cejilla</text>
                    <text x="75" y="96" text-anchor="middle" fill="#94a3b8" font-size="10">1ª cuerda al aire</text>
                    <rect x="151" y="34" width="118" height="82" rx="8" fill="#1e293b" stroke="#fbbf24" class="anim-pulse-ok"/>
                    <text x="210" y="56" text-anchor="middle" fill="#fbbf24" font-size="12" font-weight="800">2. Mini-F</text>
                    <text x="210" y="76" text-anchor="middle" fill="#fef3c7" font-size="10">Solo 4 cuerdas</text>
                    <text x="210" y="96" text-anchor="middle" fill="#cbd5e1" font-size="10">Índice pisa 1ª y 2ª</text>
                    <rect x="286" y="34" width="118" height="82" rx="8" fill="#162338" stroke="#22c55e"/>
                    <text x="345" y="56" text-anchor="middle" fill="#4ade80" font-size="12" font-weight="800">3. F Completo</text>
                    <text x="345" y="76" text-anchor="middle" fill="#cbd5e1" font-size="10">Costado del índice</text>
                    <text x="345" y="96" text-anchor="middle" fill="#94a3b8" font-size="10">Palanca con brazo</text>
                    <text x="16" y="142" fill="#94a3b8" font-size="11">Consejo: activa la capa "Básica" en canciones para usar Mini-Cejilla automáticamente.</text>
                </svg>
            `,
        },
        arpeggio_hand: {
            title: 'Animación: Arpegio Indie (Deja sonar las notas como un piano)',
            caption: 'Coloca el acorde completo y pulsa cuerda por cuerda sin levantar los dedos izquierdos, para que las notas se mezclen con reverb.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación arpegio indie">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <text x="16" y="24" fill="#38bdf8" font-size="12" font-weight="800">Efecto Piano: Mantén el acorde puesto mientras arpegias</text>
                    <line x1="30" y1="52" x2="390" y2="52" stroke="#64748b" stroke-width="1.4"/>
                    <line x1="30" y1="74" x2="390" y2="74" stroke="#64748b" stroke-width="1.8"/>
                    <line x1="30" y1="96" x2="390" y2="96" stroke="#64748b" stroke-width="2.2"/>
                    <line x1="30" y1="118" x2="390" y2="118" stroke="#94a3b8" stroke-width="2.8"/>
                    <circle cx="95" cy="118" r="9" fill="#38bdf8" class="anim-tab-step1"/>
                    <circle cx="175" cy="96" r="9" fill="#3b82f6" class="anim-tab-step2"/>
                    <circle cx="255" cy="74" r="9" fill="#22c55e" class="anim-tab-step3"/>
                    <circle cx="335" cy="52" r="9" fill="#fbbf24" class="anim-tab-step3"/>
                    <text x="16" y="144" fill="#94a3b8" font-size="11">Púa alterna suave (↓ ↑ ↓ ↑) · Todas las cuerdas siguen vibrando juntas.</text>
                </svg>
            `,
        },
        bending_vibrato: {
            title: 'Animación: Bend Afinado con Refuerzo (Dedos 1 + 2 + 3 juntos)',
            caption: 'Nunca estires la cuerda con un solo dedo. Coloca los dedos 1 y 2 detrás del dedo 3 y empuja girando la muñeca hasta igualar la nota objetivo.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación bend afinado">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <text x="16" y="24" fill="#fbbf24" font-size="12" font-weight="800">Refuerzo de 3 dedos: empuja girando la muñeca hacia arriba</text>
                    <path d="M 30 96 Q 210 96 390 96" fill="none" stroke="#475569" stroke-width="2" stroke-dasharray="4 3"/>
                    <path d="M 30 96 Q 210 46 390 96" fill="none" stroke="#fbbf24" stroke-width="3" class="anim-pulse-ok"/>
                    <g class="anim-bend-push">
                        <circle cx="166" cy="84" r="9" fill="#3b82f6"/><text x="166" y="88" text-anchor="middle" fill="#fff" font-size="10" font-weight="800">1</text>
                        <circle cx="188" cy="79" r="9" fill="#22c55e"/><text x="188" y="83" text-anchor="middle" fill="#052e16" font-size="10" font-weight="800">2</text>
                        <circle cx="210" cy="72" r="11" fill="#f97316" stroke="#fff" stroke-width="2"/><text x="210" y="76" text-anchor="middle" fill="#0b0f17" font-size="11" font-weight="900">3</text>
                    </g>
                    <text x="20" y="140" fill="#94a3b8" font-size="11">Escucha primero el traste destino (+2 trastes) para afinar el bend con el oído.</text>
                </svg>
            `,
        },
        legato_slide: {
            title: 'Animación: Ligados (h / p) y Slides (/) con Fluidez',
            caption: 'Hammer-on (h) golpea el traste con firmeza; Pull-off (p) pellizca suavemente hacia abajo; Slide (/) desliza sin perder presión mirando el traste destino.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación ligados y slides">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <text x="16" y="24" fill="#38bdf8" font-size="12" font-weight="800">1 golpe de púa → 2 o 3 notas fluidas con la mano izquierda</text>
                    <rect x="30" y="46" width="360" height="62" rx="6" fill="#2b2019" stroke="#475569"/>
                    <line x1="30" y1="77" x2="390" y2="77" stroke="#cbd5e1" stroke-width="2.5"/>
                    <circle cx="115" cy="77" r="11" fill="#3b82f6"/><text x="115" y="81" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">1</text>
                    <path d="M 126 65 Q 190 36 254 65" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="4 2"/>
                    <g class="anim-slide-box">
                        <circle cx="265" cy="77" r="11" fill="#f97316" stroke="#fff" stroke-width="2"/><text x="265" y="81" text-anchor="middle" fill="#0b0f17" font-size="11" font-weight="800">3</text>
                    </g>
                    <text x="18" y="140" fill="#94a3b8" font-size="11">Mantén el dedo 1 anclado durante el Hammer-On para que el Pull-Off vuelva limpio.</text>
                </svg>
            `,
        },
    };

    const chosen = scenes[scene] || scenes.tab_decoder;
    return `
        <div class="lesson-anim-card">
            <div class="lesson-anim-head">
                <span class="badge badge-accent">🎬 Demostración Visual Animada</span>
                <h4>${chosen.title}</h4>
            </div>
            <div class="lesson-anim-stage">${chosen.svg}</div>
            <p class="muted lesson-anim-caption">${chosen.caption}</p>
        </div>
    `;
}

/**
 * Renderiza la "Guía Visual desde Cero" (para personas que nunca han tocado guitarra)
 * con 4 pestañas interactivas y animadas + traductor clicable de Tablatura.
 *
 * @param {HTMLElement} mountEl Contenedor destino.
 * @param {(stringNum: number, fret: number) => void} onDemoPlay Callback para hacer sonar la nota al hacer clic.
 */
export function mountZeroBeginnerGuide(mountEl, onDemoPlay) {
    if (!mountEl) return;

    const tabs = [
        { id: 'tab', label: '1. ¿Qué son esas líneas con números? (TAB)' },
        { id: 'anatomy', label: '2. Partes de tu Guitarra Eléctrica (Indie/Rock)' },
        { id: 'hands', label: '3. Nombres de Dedos y Cuerdas' },
        { id: 'pick', label: '4. Púa a 45° y Pisar sin Trasteo' },
        { id: 'strum', label: '5. Cómo llevar el Ritmo (Péndulo)' },
    ];

    let activeTab = 'tab';

    const renderBody = () => {
        if (activeTab === 'tab') {
            return `
                <div class="zero-guide-body">
                    <p><strong>No necesitas saber solfeo ni leer pentagramas clásicos.</strong> Lo que ves en esta app es una <strong>Tablatura (TAB)</strong>: un dibujo directo de las 6 cuerdas de tu guitarra.</p>
                    <ul class="zero-guide-list">
                        <li><strong>Las 6 líneas horizontales</strong> son las 6 cuerdas: la línea de <strong>arriba</strong> es la 1ª cuerda (la más fina) y la de <strong>abajo</strong> es la 6ª (la más gruesa).</li>
                        <li><strong>El número dentro del cuadro</strong> te dice en qué <strong>traste (espacio del mástil)</strong> debes pisar.</li>
                        <li><strong>El número 0</strong> significa <strong>cuerda al aire</strong> (la tocas con la púa sin pisar nada con la mano izquierda).</li>
                        <li><strong>El color del cuadro</strong> te dice qué dedo de la mano izquierda usar (Azul = 1 Índice, Verde = 2 Medio, Naranja = 3 Anular, Morado = 4 Meñique).</li>
                    </ul>
                    <div class="interactive-tab-sandbox">
                        <p class="muted"><strong>👇 Haz clic en cualquier número para oírlo y ver qué significa:</strong></p>
                        <div class="tab-demo-buttons">
                            <button type="button" class="btn btn-xs btn-secondary" data-demo-s="6" data-demo-f="0">Línea 6 · Número <strong>0</strong> (6ª gruesa al aire)</button>
                            <button type="button" class="btn btn-xs btn-secondary" data-demo-s="6" data-demo-f="3">Línea 6 · Número <strong>3</strong> (6ª gruesa, traste 3)</button>
                            <button type="button" class="btn btn-xs btn-secondary" data-demo-s="5" data-demo-f="2">Línea 5 · Número <strong>2</strong> (5ª cuerda, traste 2)</button>
                            <button type="button" class="btn btn-xs btn-secondary" data-demo-s="1" data-demo-f="0">Línea 1 · Número <strong>0</strong> (1ª fina al aire)</button>
                        </div>
                        <p id="zero-tab-feedback" class="key-tip-banner" style="margin-top:0.6rem;margin-bottom:0;">Pulsa un botón arriba para escuchar cómo suena y traducirlo al instante.</p>
                    </div>
                    ${renderLessonAnimationCard('tab_decoder')}
                </div>
            `;
        }
        if (activeTab === 'anatomy') {
            return `<div class="zero-guide-body"><div id="zero-anatomy-mount"></div></div>`;
        }
        if (activeTab === 'hands') {
            return `
                <div class="zero-guide-body">
                    <p>En guitarra usamos números del <strong>1 al 4</strong> para tus dedos de la mano izquierda (la que pisa el mástil) y del <strong>1 al 6</strong> para las cuerdas:</p>
                    <div class="zero-two-col">
                        <div class="zero-info-box">
                            <h4>🖐 Mano Izquierda (Colores en pantalla)</h4>
                            <ul>
                                <li><span class="dot-legend"><i style="background:#38BDF8">0</i></span> <strong>Cero (Celeste):</strong> Cuerda al aire (no pisas nada)</li>
                                <li><span class="dot-legend"><i style="background:#3B82F6">1</i></span> <strong>Dedo 1 (Azul):</strong> Índice</li>
                                <li><span class="dot-legend"><i style="background:#22C55E">2</i></span> <strong>Dedo 2 (Verde):</strong> Medio (corazón)</li>
                                <li><span class="dot-legend"><i style="background:#F97316">3</i></span> <strong>Dedo 3 (Naranja):</strong> Anular</li>
                                <li><span class="dot-legend"><i style="background:#A855F7">4</i></span> <strong>Dedo 4 (Morado):</strong> Meñique</li>
                            </ul>
                        </div>
                        <div class="zero-info-box">
                            <h4>🎸 Tus 6 Cuerdas (de fina a gruesa)</h4>
                            <ul>
                                <li><strong>1ª (e):</strong> La más fina, abajo del todo</li>
                                <li><strong>2ª (B):</strong> Si</li>
                                <li><strong>3ª (G):</strong> Sol</li>
                                <li><strong>4ª (D):</strong> Re</li>
                                <li><strong>5ª (A):</strong> La</li>
                                <li><strong>6ª (E):</strong> La más gruesa, arriba junto a tu cara</li>
                            </ul>
                        </div>
                    </div>
                </div>
            `;
        }
        if (activeTab === 'pick') {
            return `
                <div class="zero-guide-body zero-two-col">
                    ${renderLessonAnimationCard('pick_45')}
                    ${renderLessonAnimationCard('fret_pressure')}
                </div>
            `;
        }
        return `
            <div class="zero-guide-body">
                ${renderLessonAnimationCard('pendulum_strum')}
                <p class="muted"><strong>Regla de oro del ritmo:</strong> empieza siempre en <strong>Fase 1 (65% lento)</strong> con la claqueta activada. Nunca pases al 100% hasta que te salga relajado despacio.</p>
            </div>
        `;
    };

    const draw = () => {
        mountEl.innerHTML = `
            <article class="card zero-beginner-card">
                <div class="panel-header-row">
                    <div>
                        <span class="badge badge-warn">🐣 ¿Empiezas completamente desde CERO?</span>
                        <h3>Guía Visual Interactiva: Entiende la Guitarra y la Tablatura en 2 Minutos</h3>
                    </div>
                    <button type="button" class="btn btn-xs btn-ghost" id="btn-toggle-zero-guide">Ocultar / Mostrar Guía</button>
                </div>
                <div id="zero-guide-content">
                    <div class="duration-pills" style="margin-bottom:0.75rem;">
                        ${tabs.map((t) => `<button type="button" class="btn btn-xs ${t.id === activeTab ? 'btn-primary' : 'btn-secondary'}" data-zero-tab="${t.id}">${t.label}</button>`).join('')}
                    </div>
                    ${renderBody()}
                </div>
            </article>
        `;

        mountEl.querySelector('#btn-toggle-zero-guide').addEventListener('click', () => {
            mountEl.querySelector('#zero-guide-content').classList.toggle('hidden');
        });

        mountEl.querySelectorAll('[data-zero-tab]').forEach((btn) => {
            btn.addEventListener('click', () => {
                activeTab = btn.dataset.zeroTab;
                draw();
            });
        });

        const anatomyMount = mountEl.querySelector('#zero-anatomy-mount');
        if (anatomyMount) {
            mountGuitarAnatomyWidget(anatomyMount);
        }

        mountEl.querySelectorAll('[data-demo-s]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const s = Number(btn.dataset.demoS);
                const f = Number(btn.dataset.demoF);
                const fb = mountEl.querySelector('#zero-tab-feedback');
                if (fb) {
                    fb.textContent = f === 0
                        ? `🔊 Sonando ${STRING_DESCRIPTIONS[s]} al AIRE (traste 0: no pises con la mano izquierda, solo toca la cuerda con la púa).`
                        : `🔊 Sonando ${STRING_DESCRIPTIONS[s]} pisando el TRASTE ${f} (espacio ${f} desde el clavijero, pegado a la varilla metálica).`;
                }
                if (onDemoPlay) onDemoPlay(s, f);
            });
        });
    };

    draw();
}
```

### `scripts/sync_curriculum_to_sql.py`

```python
#!/usr/bin/env python3
"""
Sincronizador y validador de calidad «Anti-Pereza» (GuitarLab Studio v4 · Fase 2 Completa):
- Lee directamente los 9 archivos fuente public_html/js/store/curriculum/mod_00.js .. mod_08.js
- Verifica integridad, unicidad de los 72 ejercicios, longitud mínima (>=180 palabras) en las 72 clases,
  3 bloques de práctica, >=3 ítems de troubleshooting, y cobertura 200/200 canciones en SEED_UNLOCK_MAP
  con entre 2 y 4 canciones reales vinculadas por clase.
- Actualiza public_html/js/store/catalog_seed.js y sql/03_seed_curriculum.sql sin sobrescribir mod_0X.js.
"""

import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CURR_DIR = os.path.join(ROOT, "public_html", "js", "store", "curriculum")
SONGS_SQL = os.path.join(ROOT, "sql", "02_seed_songs.sql")
CATALOG_JS = os.path.join(ROOT, "public_html", "js", "store", "catalog_seed.js")
CURR_SQL = os.path.join(ROOT, "sql", "03_seed_curriculum.sql")

# Las 72 lecciones (Módulos 0 a 8) tienen contenido profundo Fase 2 completado al 100%
PHASE2_COMPLETED_MAX_LESSON = 72

# Mapeo curado (2 a 4 canciones reales del catálogo de 200 canciones) para las 72 clases
CURATED_PHASE2_UNLOCKS = {
    # Módulo 0 — Primer Contacto Eléctrico (Clases 1–8)
    1: ["Psycho Killer", "Turnedo", "Highway to Hell"],
    2: ["La Tormenta de Arena", "Fluorescent Adolescent"],
    3: ["Copenhague (Intro/Base)", "Wish You Were Here", "Qué Bien"],
    4: ["We Will Rock You", "Wild Thing", "Cayetano"],
    5: ["Brain Stew", "Breaking the Law", "Emborracharme"],
    6: ["Seven Nation Army", "Iron Man", "Club Foot"],
    7: ["Smoke on the Water", "Come As You Are", "Do I Wanna Know?"],
    8: ["Seven Nation Army", "Smoke on the Water", "Come As You Are", "Are You Gonna Be My Girl (Riff)"],

    # Módulo 1 — Primeros Acordes y Cambios Sin Sufrir (Clases 9–16)
    9: ["Zombie", "Valiente"],
    10: ["Turnedo", "505"],
    11: ["La Chica de Ayer", "Live Forever", "Mi Realidad"],
    12: ["Wild Thing", "Boys Don't Cry"],
    13: ["Back in Black", "Highway to Hell", "El Roce de tu Cuerpo"],
    14: ["Años 80", "High and Dry", "A Mí Me Gusta"],
    15: ["We Will Rock You", "Knockin' on Heaven's Door", "Yellow"],
    16: ["La Chica de Ayer", "Knockin' on Heaven's Door", "Soldadito Marinero", "Champagne Supernova"],

    # Módulo 2 — Mano Péndulo, Ritmo Indie y Acordes Esenciales (Clases 17–24)
    17: ["Años 80", "Dakota"],
    18: ["Mardy Bum", "Chelsea Dagger"],
    19: ["505", "Copacabana"],
    20: ["La Chica de Ayer", "Californication"],
    21: ["Wonderwall", "Soldadito Marinero"],
    22: ["Cualquier Otra Parte", "Fake Plastic Trees"],
    23: ["Naive", "Wonderwall"],
    24: ["La Mujer de Verde", "Wonderwall", "Soldadito Marinero"],

    # Módulo 3 — Guitarra Eléctrica Rock: Power Chords y Palm Mute (Clases 25–32)
    25: ["TNT", "Molly's Chambers"],
    26: ["Blitzkrieg Bop", "Song 2"],
    27: ["Smells Like Teen Spirit", "Boulevard of Broken Dreams"],
    28: ["Basket Case", "Parklife"],
    29: ["Cayetano", "Mr. Brightside (Rítmica)"],
    30: ["American Idiot", "Los Perros"],
    31: ["Everlong", "Killing in the Name"],
    32: ["Smells Like Teen Spirit", "So Payaso", "El Roce de tu Cuerpo"],

    # Módulo 4 — El Puente Anti-Cejilla (Clases 33–40)
    33: ["Fake Plastic Trees", "Fix You"],
    34: ["Californication", "Allí Donde Solíamos Gritar"],
    35: ["La Mujer de Verde", "1999"],
    36: ["Creep", "Last Nite"],
    37: ["Standby", "Entre Dos Tierras"],
    38: ["Hotel California", "La Salvación"],
    39: ["The Pretender", "Common People"],
    40: ["Creep", "Copenhague (Intro/Base)", "Maldito Duende"],

    # Módulo 5 — Sonido Indie Moderno: Arpegios, Tríadas y Groove (Clases 41–48)
    41: ["Just Like Heaven (Riff)", "Someday"],
    42: ["Maldito Duende", "Maldita Dulzura"],
    43: ["Champagne Supernova", "Luces de Neón"],
    44: ["Supersubmarina", "What You Know"],
    45: ["Take Me Out", "Last Nite"],
    46: ["Supersubmarina", "Bienvenidos al Temporal"],
    47: ["Valiente", "Use Somebody"],
    48: ["Californication", "Supersubmarina", "Bienvenidos al Temporal", "Club de Fans de John Boy (Base)"],

    # Módulo 6 — Primeros Solos: Pentatónica y Expresión (Clases 49–56)
    49: ["Otherside", "Dani California"],
    50: ["Whole Lotta Love", "Sex on Fire"],
    51: ["Alive", "Learn to Fly"],
    52: ["Scar Tissue", "Times Like These"],
    53: ["Lady Madrid", "Someday"],
    54: ["Comfortably Numb", "So Payaso"],
    55: ["Wish You Were Here", "Standby"],
    56: ["Do I Wanna Know?", "Back in Black", "Entre Dos Tierras", "Los Perros"],

    # Módulo 7 — Navegación del Mástil y Técnicas Intermedias (Clases 57–64)
    57: ["Plug In Baby", "Best of You"],
    58: ["Don't Look Back in Anger (Rítmica)", "Terriblemente Cruel"],
    59: ["Last Nite", "Soldadito Marinero"],
    60: ["Can't Stop", "By the Way"],
    61: ["Nothing Else Matters", "Un Buen Día"],
    62: ["Sweet Child O' Mine", "Consejo de Sabios"],
    63: ["How Soon Is Now?", "Segundo Premio"],
    64: ["Años 80", "R U Mine? (Versión básica)", "Nothing Else Matters"],

    # Módulo 8 — Dominio Eléctrico y Repertorio Avanzado (Clases 65–72)
    65: ["Under the Bridge", "There Is a Light That Never Goes Out"],
    66: ["Time", "Sálvese Quien Pueda"],
    67: ["Weird Fishes/Arpeggi", "Stairway to Heaven"],
    68: ["My Number", "Banquet"],
    69: ["2 + 2 = 5", "Paranoid Android"],
    70: ["November Rain", "Comfortably Numb"],
    71: ["Los Días Raros", "Knights of Cydonia"],
    72: ["Under the Bridge", "Standby", "2 + 2 = 5"],
}


def parse_songs():
    """Lee las 200 canciones desde sql/02_seed_songs.sql."""
    text = open(SONGS_SQL, "r", encoding="utf-8").read()
    pattern = re.compile(
        r"\('((?:[^'\\]|\\')*)'\s*,\s*'((?:[^'\\]|\\')*)'\s*,\s*'([^']+)'\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*'([^']+)'\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*'(\{[^']*\})'\)"
    )
    songs = []
    for idx, m in enumerate(pattern.finditer(text), start=1):
        songs.append({
            "id": idx,
            "title": m.group(1).replace("\\'", "'"),
            "artist": m.group(2).replace("\\'", "'"),
            "genre": m.group(3),
            "difficulty_level": int(m.group(4)),
            "bpm": int(m.group(5)),
            "time_signature": "7/8" if m.group(1) == "2 + 2 = 5" else "4/4",
            "tuning": m.group(6),
            "capo_fret": int(m.group(7)),
            "is_custom": int(m.group(8)),
            "tone_preset_json": json.loads(m.group(9)),
        })
    assert len(songs) == 200, f"Esperadas 200 canciones, leídas {len(songs)}"
    return songs


def parse_module_file(mod_idx):
    """Extrae MODULE_0X y LESSONS_0X de public_html/js/store/curriculum/mod_0X.js."""
    fpath = os.path.join(CURR_DIR, f"mod_0{mod_idx}.js")
    raw = open(fpath, "r", encoding="utf-8").read()

    mod_match = re.search(rf"export\s+const\s+MODULE_0{mod_idx}\s*=\s*(\{{.*?\}})\s*;\s*export\s+const\s+LESSONS_0{mod_idx}", raw, re.S)
    les_match = re.search(rf"export\s+const\s+LESSONS_0{mod_idx}\s*=\s*(\[.*\])\s*;\s*$", raw, re.S)
    assert mod_match, f"No se pudo extraer MODULE_0{mod_idx} en {fpath}"
    assert les_match, f"No se pudo extraer LESSONS_0{mod_idx} en {fpath}"

    mod_obj = json.loads(mod_match.group(1))
    lessons_arr = json.loads(les_match.group(1))
    return mod_obj, lessons_arr


def build_unlock_map(songs):
    """Construye SEED_UNLOCK_MAP garantizando 2 a 4 canciones reales por clase (1..72) y cobertura 200/200."""
    by_title = {s["title"]: s["id"] for s in songs}
    unlock = {str(i): [] for i in range(1, 73)}
    covered = set()

    for lid, titles in CURATED_PHASE2_UNLOCKS.items():
        for t in titles:
            sid = by_title.get(t)
            assert sid is not None, f"Canción '{t}' no existe en catálogo (clase #{lid})"
            if sid not in unlock[str(lid)]:
                unlock[str(lid)].append(sid)
                covered.add(sid)
        assert 2 <= len(unlock[str(lid)]) <= 4, f"Clase #{lid} debe tener entre 2 y 4 canciones base"

    # Distribuir el resto de canciones del catálogo respetando su difficulty_level y el tope estricto de 4 por clase
    level_ranges = {
        0: list(range(1, 25)),
        1: list(range(17, 41)),
        2: list(range(29, 57)),
        3: list(range(45, 69)),
        4: list(range(57, 73)),
    }
    for s in songs:
        if s["id"] in covered:
            continue
        lvl = s["difficulty_level"]
        preferred = [x for x in level_ranges.get(lvl, list(range(1, 73))) if len(unlock[str(x)]) < 4]
        if not preferred:
            preferred = [x for x in range(1, 73) if len(unlock[str(x)]) < 4]
        assert preferred, f"Sin hueco (<4 canciones) para asignar canción #{s['id']} ({s['title']})"
        target = sorted(preferred, key=lambda x: (len(unlock[str(x)]), x))[0]
        unlock[str(target)].append(s["id"])
        covered.add(s["id"])

    assert len(covered) == 200, f"Cobertura incompleta de canciones: {len(covered)}/200"
    for i in range(1, 73):
        count = len(unlock[str(i)])
        assert 2 <= count <= 4, f"Clase #{i} tiene {count} canciones (debe estar entre 2 y 4)"
    return unlock


def sql_esc(s: str) -> str:
    return s.replace("\\", "\\\\").replace("'", "\\'")


def validate_lessons(modules, lessons):
    """Valida reglas estrictas de esquema v3 y reglas Anti-Pereza en las 72 clases."""
    assert len(modules) == 9, f"Esperados 9 módulos, hay {len(modules)}"
    assert len(lessons) == 72, f"Esperadas 72 clases, hay {len(lessons)}"

    sigs = set()
    slugs = set()
    for idx, l in enumerate(lessons, start=1):
        assert l["id"] == idx and l["order_index"] == idx, f"ID/order_index desalineado en #{idx}"
        assert l["slug"] not in slugs, f"Slug duplicado: {l['slug']}"
        slugs.add(l["slug"])

        fj = l["fretboard_json"]
        assert fj["version"] == 3, f"Clase #{idx} no es version 3"
        assert 4 <= fj["total_bars"] <= 8, f"Clase #{idx}: total_bars={fj['total_bars']} fuera de 4..8"
        sig = json.dumps([[e["bar"], e["beat"], e["notes"]] for e in fj["events"]], sort_keys=True)
        assert sig not in sigs, f"Ejercicio duplicado detectado en Clase #{idx} ({l['title']})"
        sigs.add(sig)

        if idx <= PHASE2_COMPLETED_MAX_LESSON:
            words = len(l["theory_md"].split())
            assert words >= 180, f"Clase #{idx} tiene solo {words} palabras en theory_md (mínimo 180)"
            assert len(l["step_by_step_plan"]) == 3, f"Clase #{idx} debe tener 3 bloques en step_by_step_plan"
            assert len(l["troubleshooting"]) >= 3, f"Clase #{idx} debe tener mínimo 3 problemas en troubleshooting"
            assert l.get("pro_trick") and l["pro_trick"].get("title") and l["pro_trick"].get("source_method") and l["pro_trick"].get("body"), f"Clase #{idx} sin pro_trick completo"
            assert isinstance(l.get("pass_criteria"), str) and len(l["pass_criteria"]) >= 20, f"Clase #{idx} sin pass_criteria válido"


def main():
    songs = parse_songs()
    modules = []
    lessons = []
    for i in range(9):
        m, ls = parse_module_file(i)
        assert len(ls) == 8, f"mod_0{i}.js debe tener 8 lecciones"
        modules.append(m)
        lessons.extend(ls)

    validate_lessons(modules, lessons)
    unlock_map = build_unlock_map(songs)

    # 1. Actualizar public_html/js/store/catalog_seed.js
    catalog_content = (
        "/**\n"
        " * Semilla principal del catálogo offline/cliente (GuitarLab Studio v4).\n"
        " * Re-exporta SEED_MODULES (9 módulos) y SEED_LESSONS (72 clases) desde ./curriculum/index.js\n"
        " * manteniendo compatibilidad 100% con api_client.js, local_store.js y tests.\n"
        " */\n\n"
        "export { SEED_MODULES, SEED_LESSONS } from './curriculum/index.js';\n\n"
        f"export const SEED_UNLOCK_MAP = {json.dumps(unlock_map, ensure_ascii=False)};\n\n"
        f"export const SEED_SONGS = {json.dumps(songs, ensure_ascii=False)};\n"
    )
    with open(CATALOG_JS, "w", encoding="utf-8") as f:
        f.write(catalog_content)

    # 2. Actualizar sql/03_seed_curriculum.sql
    sql_lines = [
        "-- ============================================================================",
        "-- 03_seed_curriculum.sql - 9 Módulos, 72 Clases v3 (GuitarLab Studio v4 · Fase 2 Completa)",
        "-- Sincronizado por scripts/sync_curriculum_to_sql.py",
        "-- ============================================================================",
        "SET NAMES utf8mb4;",
        "START TRANSACTION;",
        "-- Evitar colisiones UNIQUE en order_index/slug al actualizar bases existentes v3 -> v4 sin borrar progreso:",
        "UPDATE modules SET order_index = id + 100, slug = CONCAT('tmp-mod-', id);",
        "UPDATE lessons SET order_index = id + 1000, slug = CONCAT('tmp-les-', id);",
        "",
    ]
    for m in modules:
        sql_lines.append(
            f"INSERT INTO modules (id, order_index, slug, title, level, description, badge_name) VALUES "
            f"({m['id']}, {m['order_index']}, '{sql_esc(m['slug'])}', '{sql_esc(m['title'])}', {m['level']}, "
            f"'{sql_esc(m['description'])}', '{sql_esc(m['badge_name'])}') "
            f"ON DUPLICATE KEY UPDATE order_index=VALUES(order_index), slug=VALUES(slug), title=VALUES(title), "
            f"level=VALUES(level), description=VALUES(description), badge_name=VALUES(badge_name);"
        )
    sql_lines.append("")
    for l in lessons:
        fj_str = sql_esc(json.dumps(l["fretboard_json"], ensure_ascii=False))
        tone_str = sql_esc(json.dumps(l["tone_preset_json"], ensure_ascii=False))
        dur = int(l.get("duration_min") or l.get("estimated_minutes") or 18)
        sql_lines.append(
            f"INSERT INTO lessons (id, module_id, order_index, slug, title, theory_md, fretboard_json, bpm_default, tone_preset_json, estimated_minutes) VALUES "
            f"({l['id']}, {l['module_id']}, {l['order_index']}, '{sql_esc(l['slug'])}', '{sql_esc(l['title'])}', "
            f"'{sql_esc(l['theory_md'])}', '{fj_str}', {l['bpm_default']}, '{tone_str}', {dur}) "
            f"ON DUPLICATE KEY UPDATE module_id=VALUES(module_id), order_index=VALUES(order_index), slug=VALUES(slug), "
            f"title=VALUES(title), theory_md=VALUES(theory_md), fretboard_json=VALUES(fretboard_json), "
            f"bpm_default=VALUES(bpm_default), tone_preset_json=VALUES(tone_preset_json), estimated_minutes=VALUES(estimated_minutes);"
        )
    sql_lines.append("")
    sql_lines.append("DELETE FROM lesson_unlocked_songs;")
    for lid_str, sids in unlock_map.items():
        for sid in sids:
            sql_lines.append(f"INSERT INTO lesson_unlocked_songs (lesson_id, song_id) VALUES ({int(lid_str)}, {sid});")
    sql_lines.append("\nCOMMIT;\n")

    with open(CURR_SQL, "w", encoding="utf-8") as f:
        f.write("\n".join(sql_lines))

    p2_words = [len(l["theory_md"].split()) for l in lessons[:PHASE2_COMPLETED_MAX_LESSON]]
    print(
        f"SYNC OK: 9 módulos, 72 clases únicas, 200 canciones vinculadas (2..4 por clase). "
        f"Fase 2 (Clases 1..{PHASE2_COMPLETED_MAX_LESSON}): min={min(p2_words)} palabras, "
        f"media={sum(p2_words)//len(p2_words)} palabras, max={max(p2_words)} palabras."
    )


if __name__ == "__main__":
    main()
```

## 5. Variables de entorno y configuración

### Variables en `.env` / `.env.example`

| Variable | Obligatoria | Formato / Ejemplo | Uso |
|---|---|---|---|
| `APP_ENV` | Sí | `local` \| `production` | Controla si `/api/health` expone detalle de error DB |
| `APP_PORT` | No (default `8060`) | Entero puerto TCP (`8060`) | Puerto expuesto en host por `guitarlab_web` |
| `APP_SECRET` | Sí | Cadena aleatoria ≥64 chars | Clave HMAC-SHA256 para hashear tokens Bearer (`user_tokens.token_hash`) |
| `DB_HOST` | Sí | `database` (Docker) o `127.0.0.1` | Host MySQL |
| `DB_PORT` | Sí | `3306` | Puerto interno MySQL |
| `DB_EXPOSE_PORT` | No (default `3307`) | `3307` | Puerto MySQL expuesto en host |
| `DB_NAME` | Sí | `guitarlab` | Nombre de la base de datos |
| `DB_USER` | Sí | `guitarlab_user` | Usuario de aplicación MySQL |
| `DB_PASS` | Sí | Cadena segura | Contraseña del usuario MySQL |
| `DB_ROOT_PASS` | Solo Docker | Cadena segura | Contraseña root de MySQL 8.0 |
| `REPLICATE_API_TOKEN` | No (opcional) | Token `r8_...` (vacío por defecto) | Si se configura, habilita separación de stems en nube con Replicate `htdemucs_6s` |
| `REPLICATE_WEBHOOK_SECRET` | No (opcional) | Cadena secreta HMAC | Firma `sha256` verificada en `POST /api/webhooks/mp3` |

- **Configuración PHP (`docker/php/Dockerfile`):** `upload_max_filesize = 26M`, `post_max_size = 28M`, `max_execution_time = 60`.
- **Seguridad Apache (`public_html/.htaccess` y `public_html/api/storage/.htaccess`):** bloquea acceso HTTP directo a `config.php`, `db.php`, `auth.php`, `helpers.php`, `controllers/`, `storage/`, `.env`, `.git`, `.sql`, `.md`, `.log`. Desactiva PHP en `api/storage/`.

---

## 6. Modelo de datos y APIs

### 6.1 Esquema relacional MySQL 8.0 (`sql/01_schema.sql`)

| Tabla | Propósito | Claves / Índices destacados |
|---|---|---|
| `users` | Perfil, XP, nivel, racha, modo zurdos, meta diaria, afinación, A4, latencia | `PK(id)`, `UNIQUE(email)` |
| `user_tokens` | Tokens opacos de sesión (almacenados como HMAC-SHA256, caducan en 30 días) | `PK(id)`, `UNIQUE(token_hash)`, `FK(user_id)` |
| `modules` | **9 módulos curriculares** (nivel 0–8) | `PK(id)`, `UNIQUE(order_index, slug)` |
| `lessons` | **72 lecciones v3** (`theory_md`, `fretboard_json`, `tone_preset_json`, `bpm_default`, `estimated_minutes`) | `PK(id)`, `FK(module_id)` |
| `songs` | 200 canciones catálogo + canciones custom (`is_custom=1`, `owner_user_id`) | `PK(id)`, `FULLTEXT(title, artist)`, índices nivel/género/afinación |
| `lesson_unlocked_songs` | Relación N:M lección → canciones desbloqueadas (**246 enlaces**, 200/200 canciones únicas, 2–4 por clase, gating estricto de nivel por módulo) | `PK(lesson_id, song_id)` |
| `user_lesson_progress` | Estado (`locked|available|in_progress|completed|mastered`), precisión, intentos | `PK(user_id, lesson_id)` |
| `user_song_mastery` | Velocidad máxima, precisión, capa (`basic|standard|full`), bucles A–B, compases débiles | `PK(user_id, song_id)` |
| `chord_change_records` | Historial del entrenador de cambios en 1 minuto (`mic|manual`) | `PK(id)`, índice `(user_id, chord_a, chord_b, recorded_at)` |
| `practice_sessions` | Sesiones diarias completadas y XP otorgado | `PK(id)`, índice `(user_id, session_date)` |
| `srs_review_items` | Cola SM-2 (`lesson|song_bar|chord_change`), `ease_factor`, `interval_days`, `next_review_at` | `PK(id)`, `UNIQUE(user_id, item_type, item_ref)` |
| `mp3_jobs` | Trabajos de importación/separación MP3 (`replicate|local_browser`) | `PK(id)`, `FK(user_id, song_id)` |

### 6.2 Esquema enriquecido de lección v3 (`mod_00.js`..`mod_08.js`)

Cada lección (`id` 1..72, `module_id` 1..9, `order_index` 1..72) incluye:
- `slug`, `title`, `duration_min` (15–30), `estimated_minutes`, `difficulty_tag`, `objective`
- `pro_trick`: `{ title, source_method, body }`
- `theory_md`: 185–320 palabras (media 233 palabras) en español claro para principiante absoluto
- `step_by_step_plan`: array de exactamente 3 bloques `[{ minutes, title, task }]`
- `troubleshooting`: array de ≥3 problemas reales `[{ problem, fix }]`
- `pass_criteria`: criterio claro de superación
- `strum_pattern`: array opcional (ej. `["D", "-", "D", "U", "-", "U", "D", "U"]`) o `null`
- `pivot_fingers`: array de dedos ancla (ej. `[1, 3]`)
- `bpm_default`, `tone_preset_json`
- `fretboard_json`: `{ version: 3, time_signature, tuning, total_bars (4..8), scale_overlay, pivot_fingers, strum_pattern, practice_stages (3), backing: { drum_style, bass_events, keys_events }, events }`

### 6.3 Endpoints REST (`public_html/api/index.php`)

Todas las rutas responden `application/json; charset=utf-8` bajo `/api/`. Autenticación por cabecera `Authorization: Bearer <token>`.

| Método | Ruta | Auth | Entrada | Salida |
|---|---|---|---|---|
| `GET` | `/api/health` | Pública | — | `{ ok, db, songs_count }` |
| `POST` | `/api/auth/register` | Pública | `{ email, password, display_name }` | `201 { token, user }` |
| `POST` | `/api/auth/login` | Pública | `{ email, password }` | `200 { token, user }` |
| `POST` | `/api/auth/logout` | Bearer opc. | — | `{ ok: true }` |
| `GET` | `/api/auth/me` | Requerida | — | `{ user }` |
| `PATCH`/`PUT` | `/api/auth/profile` | Requerida | `display_name`, `left_handed_mode`, `daily_goal_minutes`, `preferred_tuning`, `tuner_a4_hz`, `wait_tolerance_cents`, `audio_latency_ms`, `free_explore_mode` | `{ user }` |
| `GET` | `/api/curriculum` | Opcional | — | `{ modules: [...] }` (**9 módulos + 72 lecciones** + progreso) |
| `GET` | `/api/lessons/:id` | Opcional | `id` entero | `{ lesson }` (con `unlocked_songs`) |
| `POST` | `/api/lessons/:id/progress` | Requerida | `{ accuracy, duration_seconds }` | Progreso actualizado, XP, SRS |
| `GET` | `/api/songs` | Opcional | Query: `level`, `genre`, `tuning`, `q`, `custom_only` | `{ total, songs }` |
| `POST` | `/api/songs` | Requerida | Metadatos de canción custom | Canción creada |
| `GET` | `/api/songs/:id` | Opcional | `id` entero | `{ song }` (con `sync_notes_json`, `mastery`) |
| `POST` | `/api/songs/:id/mastery` | Requerida | `max_speed_pct`, `accuracy_pct`, `tier`, `practice_seconds`, `saved_loops_json`, `weak_bars`, `is_favorite` | Maestría actualizada, XP, SRS |
| `GET` | `/api/chord-changes` | Requerida | Query: `chord_a`, `chord_b` | `{ records, personal_bests }` |
| `POST` | `/api/chord-changes` | Requerida | `{ chord_a, chord_b, changes_per_minute, detection_mode }` | `{ is_new_pr, previous_best, xp_gained, user_stats }` |
| `GET` | `/api/routine/generate` | Opcional | Query: `minutes`, `genre` | `{ routine: { total_minutes, blocks } }` (regla 70/30) |
| `POST` | `/api/practice-sessions` | Requerida | `{ duration_seconds, routine_config, completed_blocks }` | `{ xp_gained, user_stats }` |
| `GET` | `/api/srs/due` | Requerida | — | Lista de ítems SRS vencidos |
| `POST` | `/api/srs/review` | Requerida | `item_type`, `item_ref`, `score_pct` | Intervalo SM-2 actualizado |
| `GET` | `/api/stats/dashboard` | Requerida | — | `{ user, summary, srs_items, recent_activity }` |
| `POST` | `/api/mp3-jobs` | Requerida | `multipart/form-data` | Trabajo MP3 creado |
| `GET` | `/api/mp3-jobs` | Requerida | — | Historial de trabajos del usuario |
| `GET` | `/api/mp3-jobs/:id` | Requerida | `id` entero | Estado (polling a Replicate si procede) |
| `POST` | `/api/webhooks/mp3` | Firma HMAC | Webhook Replicate | Actualiza estado del job |

### 6.4 Persistencia Offline / Local (`LocalStore` + `IndexedDB`)

- `localStorage` key: `guitarlab_local_state_v1` y `guitarlab_auth_token`.
- `IndexedDB` DB: `guitarlab_audio_db`, store: `audio_blobs` (`keyPath: 'id'`), guarda MP3 importados y stems reales adjuntos. Timeout guard de `600ms`.
- `api_client.js` aplica `ensureProLesson()` (enriquece cualquier fila de BD con la semilla `v3` de `curriculum/index.js`) y `ensureSongChart()`.

---

## 7. Diseño y UX

- **Tema visual:** *Dark Studio / Pedalboard*.
- **Paleta de colores (`public_html/css/tokens.css`):**
  - Fondos: `--bg-app: #0b0f17`, `--bg-surface: #131a26`, `--bg-elevated: #1a2333`, `--bg-input: #0e141f`
  - Texto: `--text-primary: #f8fafc`, `--text-muted: #94a3b8`
  - Acentos: `--accent-primary: #38bdf8`, `--accent-secondary: #818cf8`, `--accent-success: #22c55e`, `--accent-warn: #f59e0b`, `--accent-danger: #ef4444`
  - Bordes: `--border-subtle: rgba(148, 163, 184, 0.18)`, `--border-strong: rgba(56, 189, 248, 0.45)`
  - Código cromático de digitación: Aire `#38bdf8`, Dedo 1 `#3b82f6`, Dedo 2 `#22c55e`, Dedo 3 `#f97316`, Dedo 4 `#a855f7`, **Dedo Pivote**: halo dorado `#f59e0b`
- **Tipografía:** `system-ui, -apple-system, 'Segoe UI', Roboto, Ubuntu, sans-serif` (cero descargas externas).
- **Layout global:** Barra superior fija (`sticky`, `backdrop-filter: blur(12px)`, `max-width: 1340px`) con marca, 6 pestañas dinámicas (`Panel`, `Academia (72)`, `Repertorio (200)`, `Rutina Hoy`, `Cambios 1-Min`, `Importar MP3`), píldoras de XP/nivel y racha, botón `Zurdo: ON/OFF` y botón `Afinador`.
- **Nuevos componentes UI v4 (`components.css`):**
  - Barra `.pendulum-strum-bar` con iluminación del pulso activo (`is-active`) y golpes fantasma (`is-ghost`).
  - Widget `.guitar-anatomy-widget` con 8 zonas SVG clicables y fichas de ajuste Indie vs Rock.
  - Tarjeta destacada *"El Truco Clave"* (`pro_trick`), Checklist de sesión `step_by_step_plan`, acordeón `troubleshooting` y recuadro `pass_criteria`.
  - Indicador dorado `"★ Dedo Pivote (no levantar)"` y modo **Air Changes** en `changes_view.js`.
  - Aviso `"Versión Mini-Cejilla activa"` en `player_view.js` (`F_mini`, `Bm_mini`, `F#m_mini`, `Bb_mini`).
- **Responsive y móvil:** Grids `auto-fit` / `auto-fill` con media queries en `900px`, `820px`, `700px` y `520px`, más overlay de orientación horizontal en `PlayerView`.

---

## 8. Instalación y arranque

### Opción A: Docker local (PHP 8.2 Apache + MySQL 8.0)

```bash
cd guitarra3
cp .env.example .env
chmod -R a+rX public_html/ tests/ sql/ scripts/
docker compose up -d --build
curl -s http://127.0.0.1:8060/api/health
# Esperado: {"ok":true,"db":"connected","songs_count":200}
```

### Sincronizar currículo modular (`mod_00..08.js`) con `catalog_seed.js` y MySQL

```bash
python3 scripts/sync_curriculum_to_sql.py
docker exec -i guitarlab_db sh -c 'mysql --default-character-set=utf8mb4 -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE"' < sql/03_seed_curriculum.sql
```

> Nota: `sql/03_seed_curriculum.sql` desplaza temporalmente `order_index` (`id + 100` / `id + 1000`) y `slug` (`tmp-mod-`/`tmp-les-`) antes del `INSERT ... ON DUPLICATE KEY UPDATE` para actualizar bases existentes sin error `1062` ni pérdida de progreso.

Abrir `http://127.0.0.1:8060` en el navegador (recarga dura `Ctrl+Shift+R` tras cambios por Service Worker `guitarlab-shell-v9`).

### Opción B: Modo estático sin servidor ni Docker (offline)

```bash
python3 -m http.server 8080 --directory public_html
```

---

## 9. Guía de reconstrucción paso a paso (para otra IA sin contexto)

1. **Scaffolding:** Crear la estructura exacta de directorios (`docker/php`, `sql`, `public_html/api/controllers`, `public_html/api/storage`, `public_html/css`, `public_html/js/{audio,config,dsp,store,store/curriculum,ui}`, `scripts`, `tests/{js,php}`).
2. **Modelo de datos y currículo modular:** Escribir `sql/01_schema.sql`, `sql/02_seed_songs.sql`, los 9 módulos `public_html/js/store/curriculum/mod_00.js..mod_08.js` (JSON estricto dentro de `export const MODULE_0X` y `export const LESSONS_0X`) y `curriculum/index.js`. Ejecutar `python3 scripts/sync_curriculum_to_sql.py` para validar y generar `catalog_seed.js` + `sql/03_seed_curriculum.sql`.
3. **Backend PHP 8.2:** Escribir `.htaccess`, `config.php`, `db.php`, `helpers.php`, `auth.php`, `index.php` y los 6 controladores (incluyendo rutina 70/30 en `RoutineSrsController.php`).
4. **Configuración musical y DSP:** Crear `tunings.js`, `chords.js` (`MINI_BARRE_VARIANTS`, `resolveChordDefinition`, `findPivotFingers`), `tone_defaults.js`, `song_arrangements.js`, `pitch_yin.js`, `chord_hpcp.js`, `mic_input.js`, `mp3_local_analyzer.js`.
5. **Motor de audio:** Crear `stems_mixer.js`, `synth_guitar.js`, `synth_rhythm.js`, `worklet_timeshift.js` y `audio_engine.js`.
6. **Capa de datos cliente:** Crear `srs_engine.js`, `local_store.js`, `api_client.js` (con `ensureProLesson()` v3).
7. **Estilos y Shell PWA:** Crear `index.html`, `manifest.json`, `sw.js` (`guitarlab-shell-v9`), `tokens.css`, `layout.css` y `components.css`.
8. **Vistas UI:** Implementar `main.js` y las 12 vistas/widgets UI (`guitar_anatomy_widget.js`, `lesson_animator.js`, `academy_view.js`, `changes_view.js`, `dashboard_view.js`, `fretboard_view.js`, `mp3_import_view.js`, `player_view.js`, `routine_view.js`, `songs_view.js`, `tablature_view.js`, `tuner_modal.js`).
9. **Permisos y verificación:** `chmod -R a+rX public_html/ tests/ sql/ scripts/`, levantar Docker o servidor estático, ejecutar `php tests/php/run_api_tests.php` y abrir `tests/js/test_runner.html` en Chrome headless verificando las **12 suites**.

---

## 10. Criterios de aceptación

### Pruebas automatizadas existentes

1. **Tests unitarios PHP CLI:** `php tests/php/run_api_tests.php` → `ALL_PHP_UNIT_TESTS_PASSED`.
2. **Tests unitarios JS ESM (12 suites en Chrome headless, cero Node.js):**
   - Servir raíz por HTTP y abrir `/tests/js/test_runner.html`.
   - Esperado: `ALL_JS_DSP_AND_CATALOG_TESTS_PASSED (12 suites)`:
     1. 8 afinaciones y cálculo MIDI/Capo verificados.
     2. Algoritmo YIN preciso en las 6 cuerdas (82.4 Hz – 329.6 Hz).
     3. Afinación exacta Karplus-Strong verificada con YIN (`< 10 cents` de `E2` a `E5`).
     4. Chromagrama HPCP verificado (39 acordes).
     5. Algoritmo SM-2 y cálculo XP verificados.
     6. **9 módulos (`mod_00..mod_08`) y 72 clases v3** verificadas con esquema completo, ≥180 palabras en `theory_md`, 3 bloques `step_by_step_plan`, ≥3 `troubleshooting`, 2–4 canciones vinculadas y ejercicios únicos.
     7. Widget interactivo SVG de Anatomía de la Guitarra Eléctrica (8 zonas clicables).
     8. Capa Anti-Cejilla (`mini_barre` para `F`, `Bm`, `F#m`, `Bb`) compatible con afinaciones Standard/Drop/Open.
     9. Detección automática de Dedos Pivote (`Am↔C`, `G↔D`, `Cadd9↔G`).
     10. Repertorio Indie & Rock ES/EN imprescindible verificado en catálogo.
     11. Entrenador Alterno (`1 Guía / 1 Solo Banda`) y Claqueta de Subdivisión.
     12. 9 módulos, 72 lecciones v3 y 200 canciones completas `v2` (coherencia armónica 100% validada).

### Pruebas manuales / E2E clave

1. **Healthcheck:** `GET http://127.0.0.1:8060/api/health` → `songs_count: 200`.
2. **Academia (`#/academy`, `#/academy/1`, `#/academy/61`, `#/academy/69`, `#/academy/72`):** Verificar 9 módulos, 72 clases, widget SVG de anatomía en Módulo 0, tarjeta *Truco Clave*, barra *Mano Péndulo*, compás `6/8` en Clase 61 (*Nothing Else Matters*), compás `7/8` en Clase 69 (*2 + 2 = 5*) y Graduación Maestra en Clase 72.
3. **Cambios 1-Min (`#/changes`):** Verificar halo dorado `"★ Dedo Pivote (no levantar)"` y toggle **Modo Air Changes**.
4. **Rutina diaria (`#/routine`):** Verificar regla 70/30 (15/20/30 min) y filtro rápido `Todos` / `Indie-Rock ES` / `Indie-Rock EN`.
5. **Reproductor (`#/player/18`):** Verificar toggle *Versión Mini-Cejilla activa* para acordes con cejilla, Riff Repeater A–B, Mute Guitarra y stems.

---

## 11. Estado actual y deudas técnicas

### Estado actual verificado (v4 · Fase 1 + Fase 2 completadas)
- `http://127.0.0.1:8060` operativo (`guitarlab_web` + `guitarlab_db`).
- **MySQL sincronizado:** `9` módulos, `72` clases `v3`, `200/200` canciones únicas vinculadas (`246` enlaces `lesson_unlocked_songs`, gating estricto por nivel: `<=1` en M0–M1, `<=2` en M2–M3, `<=3` en M4–M6, Nivel 4 solo en M7–M8).
- **Métricas currículo (Clases 1..72):** `theory_md` entre `185` y `320` palabras (media `234`), `3` bloques `step_by_step_plan`, `3` ítems `troubleshooting`, `72` ejercicios únicos (`4..8` compases), sin `vibrato` prematuro en M0, `Asus2` explicado en Clase 17 y armonía corregida en Clase 59 compás 4.
- **Seguridad y optimización endurecidas:** webhook MP3 fail-closed (`HTTP 403` si `REPLICATE_WEBHOOK_SECRET` vacío), MIME allowlist estricta sin `application/octet-stream`, CSP + `mod_deflate` (gzip) en `.htaccess`, `.env` desrastreado de Git e incluido en `.gitignore`, `escapeHtml()` anti-XSS en vistas UI y caché de diff SVG (`lastNotesMarkup`) en `FretboardView`.
- **`ALL_PHP_UNIT_TESTS_PASSED`** y **`12/12` suites JS ESM** pasando en Chrome headless (`tests/js/test_runner.html`).
- Rutas E2E verificadas en `http://127.0.0.1:8060`: `#/dashboard`, `#/academy/1`, `#/academy/6`, `#/academy/17`, `#/academy/59`, `#/academy/72`, `#/songs`, `#/player/18`, `#/routine`, `#/mp3`.
- Service Worker actualizado a `guitarlab-shell-v9` (estrategia Network-First con precarga de `mod_00..08.js`, `lesson_animator.js` y `html_utils.js`).

### Deudas técnicas y riesgos conocidos
1. **Permisos de archivo para Apache Docker:** tras editar archivos en `public_html/`, ejecutar `chmod -R a+rX public_html/ tests/ sql/ scripts/` para evitar `HTTP 403` en `www-data`.
3. **Duplicación de semillas:** `seed_songs.sql` en la raíz duplica `sql/02_seed_songs.sql`. `scripts/sync_curriculum_to_sql.py` ya resuelve la sincronización reproducible de `mod_00..08.js` → `catalog_seed.js` + `sql/03_seed_curriculum.sql`.
4. **Scripts históricos:** `scripts/build_v3_curriculum.py` y `scripts/build_v4_curriculum.py` quedaron como referencia histórica; el sincronizador oficial es `scripts/sync_curriculum_to_sql.py`.
5. **Mejoras sugeridas:** icono PNG real en `manifest.json`, exportación/importación JSON del progreso offline, reemplazo de `alert()` por toasts no bloqueantes y tests HTTP de integración contra la API PHP/MySQL.
