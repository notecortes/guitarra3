#!/usr/bin/env python3
"""Genera public_html/js/config/real_stems_manifest.js vinculando SEED_SONGS con public_html/canciones/."""

from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SEED_FILE = ROOT / "public_html" / "js" / "store" / "catalog_seed.js"
CANCIONES_DIR = ROOT / "public_html" / "canciones"
OUTPUT_FILE = ROOT / "public_html" / "js" / "config" / "real_stems_manifest.js"

REQUIRED_STEMS = {
    "drums": "bateria.mp3",
    "bass": "bajo.mp3",
    "guitar": "guitarra.mp3",
    "other": "teclados_otros.mp3",
    "melody": "voz.mp3",
}
REQUIRED_FILENAMES = set(REQUIRED_STEMS.values())


def normalize_text(text: str) -> str:
    """Normaliza texto eliminando diacríticos, signos y aplicando alias comunes de bandas."""
    text = unicodedata.normalize("NFKD", text)
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    text = text.lower()
    text = text.replace("ac_dc", "acdc").replace("ac/dc", "acdc").replace("ac dc", "acdc")
    text = text.replace("r.e.m.", "rem").replace("r.e.m", "rem")
    text = text.replace("red hot chili peppers", "rhcp")
    text = text.replace("the white stripes", "white stripes")
    return re.sub(r"[^a-z0-9]+", " ", text).strip()


def strip_parens(text: str) -> str:
    """Elimina anotaciones entre paréntesis como (Riff), (Base) o (Solo)."""
    return re.sub(r"\([^)]*\)", "", text).strip()


def load_seed_songs() -> list[dict]:
    """Extrae el array SEED_SONGS desde catalog_seed.js."""
    seed_text = SEED_FILE.read_text(encoding="utf-8")
    match = re.search(r"export const SEED_SONGS = (\[.*?\]);", seed_text, re.S)
    if not match:
        raise RuntimeError("No se encontró SEED_SONGS en catalog_seed.js")
    return json.loads(match.group(1))


def scan_valid_folders() -> list[dict]:
    """Devuelve metadatos normalizados de carpetas con los 5 MP3 requeridos (>= 1 KB)."""
    if not CANCIONES_DIR.is_dir():
        raise RuntimeError(f"No existe el directorio {CANCIONES_DIR}")

    folder_info: list[dict] = []
    for entry in sorted(CANCIONES_DIR.iterdir()):
        if not entry.is_dir():
            continue
        valid_files = {
            p.name
            for p in entry.iterdir()
            if p.is_file() and not p.name.endswith(".tmp.mp3") and p.stat().st_size >= 1000
        }
        if not REQUIRED_FILENAMES.issubset(valid_files):
            continue

        name = entry.name
        m_pa = re.match(r"^(.*?)\s*\(([^()]+)\)\s*$", name)
        f_title_pa = m_pa.group(1).strip() if m_pa else None
        f_artist_pa = m_pa.group(2).strip() if m_pa else None
        folder_info.append(
            {
                "name": name,
                "norm_full": normalize_text(name),
                "title_pa": normalize_text(f_title_pa) if f_title_pa else None,
                "title_pa_stripped": normalize_text(strip_parens(f_title_pa)) if f_title_pa else None,
                "artist_pa": normalize_text(f_artist_pa) if f_artist_pa else None,
            }
        )
    return folder_info


def find_best_folder(song: dict, folder_info: list[dict]) -> tuple[str | None, list[tuple[int, str, str]]]:
    """Busca la mejor carpeta válida verificando coincidencia estricta de título y artista."""
    title = song["title"]
    artist = song["artist"]
    nt = normalize_text(title)
    nts = normalize_text(strip_parens(title))
    na = normalize_text(artist)
    candidates: list[tuple[int, str, str]] = []

    for fi in folder_info:
        score = 0
        reason = ""
        if fi["title_pa"] == nt and fi["artist_pa"] == na:
            score, reason = 100, "exact_title_artist"
        elif fi["title_pa"] == nts and fi["artist_pa"] == na:
            score, reason = 95, "stripped_title_exact_artist"
        elif fi["title_pa_stripped"] == nts and fi["artist_pa"] == na:
            score, reason = 92, "both_stripped_exact_artist"
        elif fi["norm_full"] in (f"{na} {nt}", f"{nt} {na}"):
            score, reason = 90, "artist_dash_title"
        elif fi["norm_full"] in (f"{na} {nts}", f"{nts} {na}"):
            score, reason = 88, "artist_dash_stripped_title"
        elif (
            na
            and nt
            and na in fi["norm_full"]
            and nt in fi["norm_full"]
            and "remix" not in fi["norm_full"]
            and "edit" not in fi["norm_full"]
        ):
            score, reason = 85, "contains_artist_and_title"
        elif (
            na
            and nts
            and len(nts) >= 3
            and na in fi["norm_full"]
            and nts in fi["norm_full"]
            and "remix" not in fi["norm_full"]
            and "edit" not in fi["norm_full"]
        ):
            score, reason = 82, "contains_artist_and_stripped_title"
        elif fi["norm_full"] == nt:
            score, reason = 75, "bare_exact_title"
        elif fi["norm_full"] == nts and len(nts) >= 3:
            score, reason = 70, "bare_stripped_title"

        if score > 0:
            candidates.append((score, reason, fi["name"]))

    candidates.sort(key=lambda item: (-item[0], len(item[2]), item[2]))
    if candidates and candidates[0][0] >= 70:
        return candidates[0][2], candidates
    return None, candidates


def write_manifest(manifest: dict[str, str]) -> None:
    """Escribe el módulo ES6 real_stems_manifest.js con helpers de consulta y URLs codificadas."""
    manifest_json = json.dumps(manifest, ensure_ascii=False, indent=4)
    files_json = json.dumps(REQUIRED_STEMS, ensure_ascii=False, indent=4)

    content = f"""/**
 * Manifiesto generado automáticamente por scripts/map_real_stems.py.
 * Vincula IDs de SEED_SONGS con carpetas reales en public_html/canciones/.
 */

export const REAL_STEMS_BASE_URL = './canciones';

export const REAL_STEMS_FILES = {files_json};

export const REAL_STEMS_MANIFEST = {manifest_json};

export const REAL_STEMS_COUNT = Object.keys(REAL_STEMS_MANIFEST).length;

/**
 * Resuelve el ID numérico o textual a partir de una canción o identificador.
 *
 * @param {{number|string|object|null|undefined}} songOrId Canción o ID.
 * @returns {{string|null}}
 */
function resolveSongKey(songOrId) {{
    if (songOrId === null || songOrId === undefined) return null;
    const rawId = typeof songOrId === 'object' ? songOrId.id : songOrId;
    if (rawId === null || rawId === undefined) return null;
    return String(rawId);
}}

/**
 * Indica si la canción tiene una carpeta de 5 stems reales integrada.
 *
 * @param {{number|string|object}} songOrId Canción o ID de canción.
 * @returns {{boolean}}
 */
export function hasBuiltInSongStems(songOrId) {{
    const key = resolveSongKey(songOrId);
    return Boolean(key && Object.prototype.hasOwnProperty.call(REAL_STEMS_MANIFEST, key));
}}

/**
 * Construye las rutas HTTP seguras de los 5 stems reales para una canción.
 *
 * @param {{number|string|object}} songOrId Canción o ID de canción.
 * @returns {{{{folder: string, baseUrl: string, urls: Record<string, string>}}|null}}
 */
export function getBuiltInSongStems(songOrId) {{
    const key = resolveSongKey(songOrId);
    if (!key || !Object.prototype.hasOwnProperty.call(REAL_STEMS_MANIFEST, key)) {{
        return null;
    }}
    const folder = REAL_STEMS_MANIFEST[key];
    const encodedFolder = encodeURIComponent(folder);
    const urls = {{}};
    for (const [channel, filename] of Object.entries(REAL_STEMS_FILES)) {{
        urls[channel] = `${{REAL_STEMS_BASE_URL}}/${{encodedFolder}}/${{encodeURIComponent(filename)}}`;
    }}
    return {{
        folder,
        baseUrl: `${{REAL_STEMS_BASE_URL}}/${{encodedFolder}}`,
        urls,
    }};
}}
"""
    OUTPUT_FILE.write_text(content, encoding="utf-8")


def main() -> None:
    """Ejecuta el escaneo, emparejamiento y escritura del manifiesto."""
    songs = load_seed_songs()
    folders = scan_valid_folders()
    manifest: dict[str, str] = {}
    unmatched: list[str] = []

    for song in songs:
        best, _ = find_best_folder(song, folders)
        if best is not None:
            manifest[str(song["id"])] = best
        else:
            unmatched.append(f"#{song['id']} {song['title']} — {song['artist']}")

    write_manifest(manifest)
    print(f"Generado {OUTPUT_FILE.relative_to(ROOT)}: {len(manifest)} / {len(songs)} canciones vinculadas.")
    if unmatched:
        print(f"Sin carpeta coincidente válida ({len(unmatched)}):")
        for item in unmatched:
            print(f"  - {item}")


if __name__ == "__main__":
    main()
