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
