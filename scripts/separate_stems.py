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
