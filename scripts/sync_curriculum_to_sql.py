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
    1: ["Psycho Killer", "Turnedo"],
    2: ["La Tormenta de Arena", "Fluorescent Adolescent"],
    3: ["Copenhague (Intro/Base)", "Wish You Were Here", "Qué Bien"],
    4: ["We Will Rock You", "Wild Thing"],
    5: ["Emborracharme", "Breaking the Law"],
    6: ["Seven Nation Army", "Iron Man", "Club Foot"],
    7: ["Smoke on the Water", "Come As You Are", "Do I Wanna Know?"],
    8: ["Seven Nation Army", "Smoke on the Water", "Come As You Are", "Are You Gonna Be My Girl (Riff)"],

    # Módulo 1 — Primeros Acordes y Cambios Sin Sufrir (Clases 9–16)
    9: ["Zombie", "Valiente"],
    10: ["Turnedo", "505"],
    11: ["La Chica de Ayer", "Live Forever", "Mi Realidad"],
    12: ["Wild Thing", "Disco 2000"],
    13: ["Back in Black", "Highway to Hell", "El Roce de tu Cuerpo"],
    14: ["Años 80", "High and Dry", "A Mí Me Gusta"],
    15: ["We Will Rock You", "Yellow"],
    16: ["La Chica de Ayer", "A Mí Me Gusta", "Live Forever"],

    # Módulo 2 — Mano Péndulo, Ritmo Indie y Acordes Esenciales (Clases 17–24)
    17: ["Años 80", "Dakota"],
    18: ["Mardy Bum", "Chelsea Dagger"],
    19: ["505", "Copacabana"],
    20: ["La Chica de Ayer", "Californication"],
    21: ["Soldadito Marinero", "Live Forever"],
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
    36: ["Creep", "Last Nite", "Don't Look Back in Anger (Rítmica)"],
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
    57: ["Plug In Baby", "Hysteria"],
    58: ["Some Might Say (Lead)", "Coffee & TV (Solo)"],
    59: ["Little Wing", "Voodoo Child (Slight Return)"],
    60: ["Can't Stop", "Snow (Hey Oh)"],
    61: ["Nothing Else Matters", "Un Buen Día"],
    62: ["Sweet Child O' Mine", "Consejo de Sabios"],
    63: ["How Soon Is Now?", "Segundo Premio"],
    64: ["Nothing Else Matters", "Sweet Child O' Mine", "Can't Stop"],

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

    # Distribuir el resto de canciones respetando dificultad, afinación, capo y BPM
    level_ranges = {
        0: list(range(1, 33)),   # M0–M3 (nunca en M7–M8)
        1: list(range(9, 49)),   # M1–M5
        2: list(range(25, 57)),  # M3–M6
        3: list(range(41, 69)),  # M5–M8
        4: list(range(57, 73)),  # M7–M8
    }

    def is_valid_lesson_for_song(song, lid):
        tuning = song["tuning"]
        capo = song["capo_fret"]
        lvl = song["difficulty_level"]
        bpm = song["bpm"]
        if capo > 0 and lid < 23:
            return False
        if tuning in ("Drop D", "Drop C", "C Standard", "Open D") and lid < 31:
            return False
        if tuning in ("Eb Standard", "D Standard") and lid < 25:
            return False
        if lvl == 0 and lid > 56:
            return False
        if lvl <= 1 and bpm >= 145 and lid < 17:
            return False
        return True

    uncovered = sorted(
        [s for s in songs if s["id"] not in covered],
        key=lambda x: (-x["difficulty_level"], x["id"]),
    )
    for s in uncovered:
        lvl = s["difficulty_level"]
        preferred = [
            x for x in level_ranges.get(lvl, list(range(1, 73)))
            if len(unlock[str(x)]) < 4 and is_valid_lesson_for_song(s, x)
        ]
        if not preferred:
            preferred = [
                x for x in range(1, 73)
                if len(unlock[str(x)]) < 4 and is_valid_lesson_for_song(s, x)
            ]
        assert preferred, f"Sin hueco (<4 canciones) válido para asignar canción #{s['id']} ({s['title']}, {s['tuning']}, capo {s['capo_fret']})"
        target = sorted(preferred, key=lambda x: (len(unlock[str(x)]), x))[0]
        unlock[str(target)].append(s["id"])
        covered.add(s["id"])

    by_id = {s["id"]: s for s in songs}
    assert len(covered) == 200, f"Cobertura incompleta de canciones: {len(covered)}/200"
    for i in range(1, 73):
        count = len(unlock[str(i)])
        assert 2 <= count <= 4, f"Clase #{i} tiene {count} canciones (debe estar entre 2 y 4)"
        for sid in unlock[str(i)]:
            s = by_id[sid]
            slvl = s["difficulty_level"]
            if i <= 16:
                assert slvl <= 1, f"Clase #{i} (M0–M1) no debe desbloquear canción Nivel {slvl}: {s['title']}"
                assert s["tuning"] != "Eb Standard", f"Clase #{i} (M0–M1) no debe desbloquear Eb Standard: {s['title']}"
            elif i <= 32:
                assert slvl <= 2, f"Clase #{i} (M2–M3) no debe desbloquear canción Nivel {slvl}: {s['title']}"
            elif i <= 56:
                assert slvl <= 3, f"Clase #{i} (M4–M6) no debe desbloquear canción Nivel {slvl}: {s['title']}"
            if i <= 22:
                assert s["capo_fret"] == 0, f"Clase #{i} no debe desbloquear canción con Capo antes de L23: {s['title']}"
            if i <= 30:
                assert s["tuning"] not in ("Drop D", "Drop C", "C Standard", "Open D"), f"Clase #{i} no debe desbloquear afinación alternativa {s['tuning']} antes de L31: {s['title']}"
            if i >= 57:
                assert slvl >= 1, f"Clase #{i} (M7–M8) no debe desbloquear canción Nivel 0: {s['title']}"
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
