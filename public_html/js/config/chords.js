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
    'F#': { name: 'F#', label: 'Fa# mayor (cejilla)', frets: [2, 4, 4, 3, 2, 2], fingers: [1, 3, 4, 2, 1, 1], barre: 2, pitchClasses: ['F#', 'Bb', 'C#'] },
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
    { a: 'Em', b: 'Em7', level: 1, minLesson: 9, hint: 'Mantén dedos 1-2 en Em y apoya dedos 3-4 en traste 3.' },
    { a: 'Em', b: 'Am', level: 1, minLesson: 10, hint: 'Mantén la forma compacta de dedos 2 y 3 bajando una cuerda.' },
    { a: 'Em', b: 'D', level: 1, minLesson: 11, hint: 'Usa el índice en cuerda 3 traste 2 como guía hacia Re.' },
    { a: 'D', b: 'A', level: 1, minLesson: 12, hint: 'El dedo 1 (índice) permanece cerca de la cuerda 3 traste 2 como pivote.' },
    { a: 'E', b: 'A', level: 1, minLesson: 13, hint: 'Desplaza el conjunto un bloque hacia cuerdas más agudas.' },
    { a: 'Am', b: 'C', level: 1, minLesson: 20, hint: 'Solo mueve el dedo 3 (anular) del traste 2 cuerda 3 al traste 3 cuerda 5.' },
    { a: 'C', b: 'G', level: 1, minLesson: 21, hint: 'Mueve los dedos 2 y 3 en bloque de cuerdas 4-5 a cuerdas 5-6.' },
    { a: 'G', b: 'D', level: 1, minLesson: 21, hint: 'El dedo 3 (anular) en la cuerda 2 traste 3 puede servir de referencia.' },
    { a: 'Cadd9', b: 'G', level: 2, minLesson: 21, hint: 'Los dedos 3 y 4 quedan anclados en trastes 3 de cuerdas 1 y 2.' },
    { a: 'F', b: 'C', level: 2, minLesson: 35, hint: 'Coloca primero la cejilla de F y aprovecha el anular como guía hacia C.' },
    { a: 'Bm', b: 'G', level: 2, minLesson: 37, hint: 'Prepara el índice en traste 2 antes de apoyar el resto de dedos de Bm.' },
];

/**
 * Devuelve únicamente los pares de cambios cuyos acordes ya se enseñaron hasta la clase indicada.
 * En Módulo 0 (clases 1–8) devuelve [] porque aún no se estudian acordes.
 *
 * @param {number} lessonId ID de la clase actual (1..72).
 * @returns {Array<object>} Pares desbloqueados pedagógicamente.
 */
export function getLearnedChangePairs(lessonId) {
    const id = Number(lessonId) || 1;
    if (id < 9) return [];
    return CURATED_CHANGE_PAIRS.filter((pair) => pair.minLesson <= id);
}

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
