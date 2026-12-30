# projectmem - guitarra3

_Last updated: 2026-12-30_

## Project purpose
Replace this placeholder with a concise description of what this project does, who it serves, and the main technologies or runtime assumptions.

## Recent issues
- [DONE] #0001 MySQL v3->v4 curriculum re-seed hits ERROR 1062 Duplicate entry on modules.order_index and slug UNIQUE constraints [sql/03_seed_curriculum.sql:8] (fixed)

## Decisions
- Modularize v4 curriculum into 9 independent ESM files (mod_00.js..mod_08.js, 72 v3 lessons) re-exported via catalog_seed.js with guitar_anatomy_widget.js and sw.js v8 [public_html/js/store/curriculum/index.js]
- Auto-load 5 real MP3 stems from public_html/canciones/ via generated real_stems_manifest.js (193/200 songs), LRU cache (2 songs), sw.js bypass for /canciones/, and .gitignore exclusion. [public_html/js/config/real_stems_manifest.js:1]
- Replaced 6 misattributed/non-existent catalog songs (#39 Robe, #79 Estopa, #194 Supersubmarina En mis venas, #197 Shinova Te Debo Una Canción, #198 Nothing But Thieves Amsterdam, #199 Sexy Zebras Tonterías), added F# chord and dedicated arrangements, fixed lessons 14/46/48, synced MySQL, and... [sql/02_seed_songs.sql:54]
- Enforced strict pedagogical prerequisites across 72 lessons and 200 songs (no Capo before L23, no Drop/C/Open D before L31, no Eb Standard in M0-M1, no Level 0 songs in M7-M8), gated One-Minute Changes to learned chords via getLearnedChangePairs(), added Step 0 tuner, consolidation buttons... [scripts/sync_curriculum_to_sql.py:160]
- Simplified lesson view for zero beginners: added 30s quick-start strip, folded theory into <details>, added posture_thumb and tuning_pegs SVG animations, chord diagram strip, curated YouTube ES/EN links, and interactive step-by-step slow demo with sound. [public_html/js/ui/academy_view.js:390]

## Notes
- Phase 2 Mod 0-1 (lessons 1..16) deep content authored directly in mod_00.js and mod_01.js; run scripts/sync_curriculum_to_sql.py after each Phase 2 batch to sync catalog_seed.js and sql/03_seed_curriculum.sql without overwriting authored modules [scripts/sync_curriculum_to_sql.py]
- note: Completed Fase 2 full deep curriculum across all 9 modules (mod_00.js..mod_08.js, 72 unique v3 lessons, 185-320 words theory_md each, 2-4 curated songs/lesson covering 200/200 songs, synced to catalog_seed.js and MySQL 03_seed_curriculum.sql) [public_html/js/store/curriculum/index.js:1]
- Updated REBUILD_SPEC.md to GuitarLab Studio v4 state (9 modules, 72 v3 lessons, guitar_anatomy_widget.js, lesson_animator.js, sync_curriculum_to_sql.py, sw.js v8, 12 JS test suites, MySQL synced 9/72/200) [REBUILD_SPEC.md:1]
- Hardened security (fail-closed MP3 webhook 403, strict audio MIME list, CSP + mod_deflate gzip in .htaccess, untracked .env, escapeHtml anti-XSS across UI), performance (FretboardView lastNotesMarkup diff, sw.js v9 full precache), and pedagogy (zero premature vibrato in M0, Asus2 inline note... [public_html/api/controllers/Mp3JobsController.php:283]
- Upgraded studio band engine: preRenderDrumKit (12 normalized 44.1kHz OfflineAudioContext samples, hi-hat choke, stereo kit panning, +-4ms human timing, section dynamics/fills), Precision/Jazz Bass model (15ms attack, dynamic LP, muted/slide), 5-channel stereo StemsMixer (HPF 35Hz, glue comp... [public_html/js/audio/synth_rhythm.js:1]
- Implemented Section 2 v3 16-step grid engine for 20 flagship EN/ES songs (grid_compiler.js, en_batch_1.js, en_batch_2.js, es_batch_1.js, es_batch_2.js, index.js) with exact drum_events, bass riffs, guitar riffs/strums/arpeggios, vocal guide melody_events, AudioEngine drum_events scheduler... [public_html/js/config/songs/grid_compiler.js:1]
- New feature: feat: add auto-load support for real built-in mp3 stems and audio cache [public_html/css/components.css]
- New feature: feat: simplify academy lesson UI for zero beginners with quick-start, SVGs, and audio demo
- New feature: feat: improve pedagogy, beginner animations, video links, and step-by-step demo [public_html/css/components.css]

## Key files
- `sw.js`
- `scripts/sync_curriculum_to_sql.py`
- `sql/03_seed_curriculum.sql`
- `catalog_seed.js`
- `mod_00.js..mod_08.js`
- `public_html/js/store/curriculum/index.js`
- `guitar_anatomy_widget.js`
- `player_view.js`
- `public_html/js/config/real_stems_manifest.js`
- `public_html/css/components.css`
- `public_html/js/store/catalog_seed.js`
- `public_html/js/config/chords.js`
- `public_html/js/ui/academy_view.js`
- `mod_00.js`
- `mod_01.js`
- `03_seed_curriculum.sql`
- `lesson_animator.js`
- `REBUILD_SPEC.md`
- `sync_curriculum_to_sql.py`
- `public_html/api/controllers/Mp3JobsController.php`

## Open questions
- None logged yet.
