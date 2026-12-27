# #0001 MySQL v3->v4 curriculum re-seed hits ERROR 1062 Duplicate entry on modules.order_index and slug UNIQUE constraints

- 2026-12-27T10:44:53Z `issue`: MySQL v3->v4 curriculum re-seed hits ERROR 1062 Duplicate entry on modules.order_index and slug UNIQUE constraints [sql/03_seed_curriculum.sql:8]
- 2026-12-27T10:45:05Z `attempt`: Offset existing modules/lessons order_index and slug to temporary values before INSERT ON DUPLICATE KEY UPDATE [scripts/sync_curriculum_to_sql.py:267] (worked)
- 2026-12-27T10:45:13Z `fix`: MySQL re-seed succeeded cleanly: 9 modules, 72 lessons, 200 unique unlocked songs (248 links) with zero user progress loss [sql/03_seed_curriculum.sql:6]
