# projectmem - guitarra3

_Last updated: 2026-12-27_

## Project purpose
Replace this placeholder with a concise description of what this project does, who it serves, and the main technologies or runtime assumptions.

## Recent issues
- [DONE] #0001 MySQL v3->v4 curriculum re-seed hits ERROR 1062 Duplicate entry on modules.order_index and slug UNIQUE constraints [sql/03_seed_curriculum.sql:8] (fixed)

## Decisions
- Modularize v4 curriculum into 9 independent ESM files (mod_00.js..mod_08.js, 72 v3 lessons) re-exported via catalog_seed.js with guitar_anatomy_widget.js and sw.js v8 [public_html/js/store/curriculum/index.js]

## Notes
- Phase 2 Mod 0-1 (lessons 1..16) deep content authored directly in mod_00.js and mod_01.js; run scripts/sync_curriculum_to_sql.py after each Phase 2 batch to sync catalog_seed.js and sql/03_seed_curriculum.sql without overwriting authored modules [scripts/sync_curriculum_to_sql.py]
- note: Completed Fase 2 full deep curriculum across all 9 modules (mod_00.js..mod_08.js, 72 unique v3 lessons, 185-320 words theory_md each, 2-4 curated songs/lesson covering 200/200 songs, synced to catalog_seed.js and MySQL 03_seed_curriculum.sql) [public_html/js/store/curriculum/index.js:1]

## Key files
- `catalog_seed.js`
- `sql/03_seed_curriculum.sql`
- `public_html/js/store/curriculum/index.js`
- `mod_00.js..mod_08.js`
- `scripts/sync_curriculum_to_sql.py`
- `guitar_anatomy_widget.js`
- `sw.js`
- `mod_00.js`
- `mod_01.js`
- `03_seed_curriculum.sql`

## Open questions
- None logged yet.
