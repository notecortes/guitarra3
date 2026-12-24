/**
 * Analizador DSP local en navegador para archivos MP3/WAV importados.
 * Estima BPM mediante envolvente de energía/autocorrelación y detecta una progresión
 * aproximada de acordes sin necesidad de clave API externa.
 */

import { CHORD_LIBRARY, chordToFretNotes, getChordChromaTemplate } from '../config/chords.js';
import { cosineSimilarity } from './chord_hpcp.js';

/**
 * Estima el tempo (BPM) de una pista de audio analizando picos de energía por ventana.
 *
 * @param {Float32Array} monoSamples Canal mono decodificado.
 * @param {number} sampleRate Frecuencia de muestreo.
 * @returns {number} BPM estimado en rango [65..180].
 */
export function estimateBpmFromBuffer(monoSamples, sampleRate) {
    const hop = Math.floor(sampleRate * 0.02); // 20ms por paso (~50 Hz de envolvente)
    const maxSamples = Math.min(monoSamples.length, sampleRate * 45); // Analizar primeros 45s
    const env = [];

    for (let i = 0; i + hop < maxSamples; i += hop) {
        let energy = 0;
        for (let j = 0; j < hop; j++) {
            const s = monoSamples[i + j];
            energy += s * s;
        }
        env.push(Math.sqrt(energy / hop));
    }

    // Diferencial positivo (flujo de ataque)
    const onset = env.map((v, idx) => (idx === 0 ? 0 : Math.max(0, v - env[idx - 1])));
    const envRate = sampleRate / hop;

    let bestBpm = 120;
    let bestCorr = -1;
    for (let bpm = 65; bpm <= 175; bpm++) {
        const lag = Math.round((60 / bpm) * envRate);
        if (lag <= 0 || lag >= onset.length) continue;
        let corr = 0;
        for (let i = 0; i + lag < onset.length; i++) {
            corr += onset[i] * onset[i + lag];
        }
        if (corr > bestCorr) {
            bestCorr = corr;
            bestBpm = bpm;
        }
    }

    return bestBpm;
}

/**
 * Estima el acorde dominante dentro de un segmento temporal usando filtros Goertzel cromáticos.
 *
 * @param {Float32Array} samples Muestras de un compás o fragmento.
 * @param {number} sampleRate Frecuencia de muestreo.
 * @returns {string} Nombre del acorde más cercano en CHORD_LIBRARY.
 */
function detectSegmentChord(samples, sampleRate) {
    const chroma = new Array(12).fill(0);
    const len = Math.min(samples.length, 4096);
    if (len < 512) return 'Em';

    // Evaluar energía en octavas 3 y 4 para cada semitono mediante producto escalar DFT puntual
    for (let pc = 0; pc < 12; pc++) {
        let pcEnergy = 0;
        for (const oct of [3, 4]) {
            const midi = 12 * (oct + 1) + pc;
            const freq = 440 * Math.pow(2, (midi - 69) / 12);
            const omega = (2 * Math.PI * freq) / sampleRate;
            let re = 0;
            let im = 0;
            for (let n = 0; n < len; n++) {
                const win = 0.5 - 0.5 * Math.cos((2 * Math.PI * n) / len);
                const s = samples[n] * win;
                re += s * Math.cos(omega * n);
                im -= s * Math.sin(omega * n);
            }
            pcEnergy += Math.sqrt(re * re + im * im);
        }
        chroma[pc] = pcEnergy;
    }

    let bestChord = 'Em';
    let bestSim = -1;
    const candidates = ['Em', 'Am', 'E', 'A', 'D', 'C', 'G', 'Dm', 'F', 'Bm'];
    for (const c of candidates) {
        const sim = cosineSimilarity(chroma, getChordChromaTemplate(c));
        if (sim > bestSim) {
            bestSim = sim;
            bestChord = c;
        }
    }
    return bestChord;
}

/**
 * Analiza un archivo de audio local completo y produce BPM + chart sync_notes_json reproducible.
 *
 * @param {File} file Archivo MP3/WAV/OGG seleccionado por el usuario.
 * @returns {Promise<{bpm: number, durationSec: number, arrayBuffer: ArrayBuffer, syncNotesJson: object}>}
 */
export async function analyzeAudioFileLocally(file) {
    const arrayBuffer = await file.arrayBuffer();
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const tmpCtx = new Ctx();
    const audioBuffer = await tmpCtx.decodeAudioData(arrayBuffer.slice(0));
    await tmpCtx.close();

    const mono = audioBuffer.getChannelData(0);
    const bpm = estimateBpmFromBuffer(mono, audioBuffer.sampleRate);
    const barDurationSec = (4 * 60) / bpm;
    // Sin límite artificial de 32 compases: mapear toda la duración real del MP3
    const totalBars = Math.max(4, Math.ceil(audioBuffer.duration / barDurationSec));

    const events = [];
    const bassEvents = [];
    for (let bar = 1; bar <= totalBars; bar++) {
        const startSample = Math.floor((bar - 1) * barDurationSec * audioBuffer.sampleRate);
        const slice = mono.subarray(startSample, Math.min(mono.length, startSample + 8192));
        const chord = slice.length >= 512 ? detectSegmentChord(slice, audioBuffer.sampleRate) : 'Em';
        const notes = chordToFretNotes(chord);

        events.push({ bar, beat: 1, duration: 2, chord, strum: 'D', notes });
        events.push({ bar, beat: 3, duration: 2, chord, strum: 'D', notes });
        bassEvents.push({ bar, beat: 1, duration: 4, midi: 40 });
    }

    return {
        bpm,
        durationSec: Math.round(audioBuffer.duration),
        arrayBuffer,
        syncNotesJson: {
            version: 2,
            time_signature: '4/4',
            count_in_beats: 4,
            total_bars: totalBars,
            sections: [{ id: 'imported', label: 'Pista Completa', start_bar: 1, end_bar: totalBars }],
            backing: { drum_style: 'rock_straight', bass_events: bassEvents, keys_events: [] },
            layers: { basic: events, standard: events, full: events },
        },
    };
}
