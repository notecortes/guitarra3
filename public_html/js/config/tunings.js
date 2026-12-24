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
