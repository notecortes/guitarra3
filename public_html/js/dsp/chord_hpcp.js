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
