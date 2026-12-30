/**
 * Compilador de arreglos de alta fidelidad (versión 3 · cuadrícula de 16 pasos por compás en 4/4).
 * Cada paso representa 1 semicorchea (step 0..15 -> beat = 1 + step * 0.25, duration = len * 0.25).
 * Soporta riffs nota por nota, rasgueos sincopados, arpegios, bajo articulado,
 * batería específica de 16 pasos con fills/crashes, teclado estéreo y Guía Vocal.
 */

import { chordToFretNotes } from '../chords.js';
import { getTuningBaseOffset } from '../tunings.js';

export const V3_CHORD_ROOT_MIDI = {
    Em: 40, E: 40, E5: 40, Em7: 40,
    Am: 45, A: 45, A5: 45, A7: 45, A7sus4: 45, Asus2: 45, Asus4: 45,
    D: 38, Dm: 38, D5: 38, D7: 38, Dsus2: 38, Dsus4: 38,
    C: 36, Cm: 36, C5: 36, Cadd9: 36,
    G: 43, Gm: 43, G5: 43,
    F: 41, F5: 41, 'F#m': 42, 'F#5': 42,
    Bm: 47, B: 47, B5: 47, B7: 47, Bb: 46, Bb5: 46,
    Eb: 39, Ab5: 44, Db5: 37, 'C#m': 37, 'G#m': 44,
};

const V3_KEYS_VOICING = {
    Em: [52, 55, 59, 64], E: [52, 56, 59, 64], Em7: [52, 55, 59, 62],
    Am: [57, 60, 64, 69], A: [57, 61, 64, 69], A7: [57, 61, 64, 67], A7sus4: [57, 62, 64, 67],
    D: [50, 54, 57, 62], Dm: [50, 53, 57, 62], D7: [50, 54, 57, 60], Dsus2: [50, 52, 57, 62], Dsus4: [50, 55, 57, 62],
    C: [48, 52, 55, 60], Cm: [48, 51, 55, 60], Cadd9: [48, 52, 55, 62],
    G: [55, 59, 62, 67], Gm: [55, 58, 62, 67],
    F: [53, 57, 60, 65], 'F#m': [54, 57, 61, 66],
    Bm: [59, 62, 66, 71], B: [59, 63, 66, 71], Bb: [58, 62, 65, 70],
    Eb: [51, 55, 58, 63], 'C#m': [49, 52, 56, 61], 'G#m': [56, 59, 63, 68],
    E5: [52, 59, 64], A5: [57, 64, 69], G5: [55, 62, 67], D5: [50, 57, 62],
    C5: [48, 55, 60], B5: [59, 66, 71], F5: [53, 60, 65], 'F#5': [54, 61, 66],
    Bb5: [58, 65, 70], Ab5: [56, 63, 68], Db5: [49, 56, 61],
};

/**
 * Convierte un paso de semicorchea (0..15) a beat musical (1.0..4.75).
 *
 * @param {number} step Paso dentro del compás (0..15).
 * @returns {number} Beat 1-indexed.
 */
function stepToBeat(step) {
    return 1 + step * 0.25;
}

/**
 * Genera eventos de batería de 16 pasos para un compás a partir de un drum_grid.
 *
 * @param {number} bar Índice de compás (1..N).
 * @param {Record<string, Array<number|[number, number]>>} drumGrid Mapa pieza -> pasos.
 * @param {number} energy Energía de la sección (0.35..1.0).
 * @param {boolean} crash True si entra con plato crash en el paso 0.
 * @param {boolean} fill True si añade redoble musical al final del compás.
 * @param {boolean} isPreChorus True si es un compás de pre-estribillo.
 * @returns {Array<{bar: number, beat: number, step: number, piece: string, vel: number}>}
 */
function expandDrumGrid(bar, drumGrid, energy, crash, fill, isPreChorus) {
    const out = [];
    const dyn = energy >= 0.90 ? 1.0 : (energy >= 0.74 ? 0.85 : 0.72);

    if (crash) {
        out.push({ bar, beat: 1, step: 0, piece: 'crash', vel: Math.min(1.0, 0.62 + energy * 0.38) });
    }

    Object.entries(drumGrid || {}).forEach(([piece, entries]) => {
        (entries || []).forEach((entry) => {
            const step = Array.isArray(entry) ? entry[0] : entry;
            const rawVel = Array.isArray(entry) ? entry[1] : 0.85;
            if (fill && step >= 12 && (piece === 'hat_closed' || piece === 'hat_open' || piece === 'ride')) {
                return;
            }
            if (fill && step >= 12 && piece === 'snare') {
                return;
            }
            out.push({
                bar,
                beat: stepToBeat(step),
                step,
                piece,
                vel: Math.max(0.15, Math.min(1.0, rawVel * dyn)),
            });
        });
    });

    if (fill) {
        if (isPreChorus) {
            out.push({ bar, beat: stepToBeat(12), step: 12, piece: 'snare', vel: 0.84 });
            out.push({ bar, beat: stepToBeat(13), step: 13, piece: 'snare', vel: 0.88 });
            out.push({ bar, beat: stepToBeat(14), step: 14, piece: 'tom_high', vel: 0.88 });
            out.push({ bar, beat: stepToBeat(15), step: 15, piece: 'tom_floor', vel: 0.94 });
        } else {
            out.push({ bar, beat: stepToBeat(12), step: 12, piece: 'snare', vel: 0.78 * dyn });
            out.push({ bar, beat: stepToBeat(13), step: 13, piece: 'tom_high', vel: 0.80 * dyn });
            out.push({ bar, beat: stepToBeat(14), step: 14, piece: 'tom_mid', vel: 0.84 * dyn });
            out.push({ bar, beat: stepToBeat(15), step: 15, piece: 'tom_floor', vel: 0.88 * dyn });
        }
    }

    return out;
}

/**
 * Compila un blueprint v3 (cuadrícula exacta de 16 pasos) en el formato sync_notes_json
 * consumido por AudioEngine, FretboardView y TablatureView.
 *
 * @param {object} blueprint Definición v3 de canción emblemática.
 * @param {object} song Registro del catálogo maestro (título, afinación, capo, BPM).
 * @returns {object} Objeto sync_notes_json version 3 completo.
 */
export function compileSongV3(blueprint, song) {
    const tuningName = song.tuning || blueprint.tuning || 'Standard E';
    const capoFret = Number(song.capo_fret) || 0;
    const tuningOffset = (tuningName === 'Open D' || tuningName === 'Open G') ? 0 : getTuningBaseOffset(tuningName);
    const concertOffset = tuningOffset + capoFret;
    const stepsPerBar = blueprint.steps_per_bar || 16;
    const beatsPerBar = 4;

    const sections = [];
    const barMeta = [];
    const drumEvents = [];
    const bassEvents = [];
    const keysEvents = [];
    const melodyEvents = [];
    const basic = [];
    const standard = [];
    const full = [];

    let cursorBar = 1;
    let prevRootMidi = null;

    blueprint.sections.forEach((sec, secIdx) => {
        const startBar = cursorBar;
        const endBar = cursorBar + sec.bars - 1;
        const isPreChorus = Boolean(sec.isPreChorus || sec.id.startsWith('pre') || sec.id === 'bridge');
        const isChorus = Boolean(sec.isChorus || sec.id.startsWith('chorus') || sec.id === 'solo' || sec.id === 'outro' || sec.energy >= 0.90);
        const nextSec = blueprint.sections[secIdx + 1] || blueprint.sections[0];
        sections.push({ id: sec.id, label: sec.label, start_bar: startBar, end_bar: endBar, energy: sec.energy });

        for (let i = 0; i < sec.bars; i++) {
            const barNum = cursorBar + i;
            const chordName = sec.chords[i % sec.chords.length];
            const nextChord = (i + 1 < sec.bars)
                ? sec.chords[(i + 1) % sec.chords.length]
                : (nextSec ? nextSec.chords[0] : chordName);
            const isSectionStart = i === 0;
            const isSectionEnd = i === sec.bars - 1;
            const isPhraseEnd = ((i + 1) % 4 === 0) || isSectionEnd;
            const shouldCrash = isSectionStart && (isChorus || barNum === 1);
            const shouldFill = isPhraseEnd && sec.noFill !== true;

            barMeta.push({
                bar: barNum,
                chord: chordName,
                nextChord,
                sectionId: sec.id,
                sectionLabel: sec.label,
                isPreChorus,
                isChorus,
                energy: sec.energy,
                crash: shouldCrash,
                fill: shouldFill,
            });

            // 1. Batería específica de 16 pasos
            const dGrid = blueprint.drums[sec.drums] || blueprint.drums.verse;
            drumEvents.push(...expandDrumGrid(barNum, dGrid, sec.energy, shouldCrash, shouldFill, isPreChorus));

            // 2. Bajo fiel de 16 pasos
            const rootMidi = (V3_CHORD_ROOT_MIDI[chordName] || 40) + concertOffset;
            const slideFrom = (isSectionStart && prevRootMidi !== null && prevRootMidi !== rootMidi) ? prevRootMidi : undefined;
            const bSpec = sec.bass ? blueprint.bass[sec.bass] : null;
            if (bSpec && bSpec.kind === 'riff') {
                const modLen = bSpec.cycleBars || 2;
                const bIdx = i % modLen;
                bSpec.events
                    .filter(([bm]) => bm === bIdx)
                    .forEach(([, step, len, midiVal, opts]) => {
                        const isAbs = Boolean(opts && opts.abs);
                        const finalMidi = isAbs ? midiVal : (midiVal + concertOffset);
                        bassEvents.push({
                            bar: barNum,
                            beat: stepToBeat(step),
                            duration: len * 0.25,
                            midi: finalMidi,
                            muted: Boolean(opts && opts.muted),
                            slideFromMidi: opts && opts.slideFrom !== undefined ? (isAbs ? opts.slideFrom : opts.slideFrom + concertOffset) : (step === 0 ? slideFrom : undefined),
                            energy: sec.energy,
                        });
                    });
            } else {
                const bGrid = (bSpec && bSpec.steps) || [[0, 4, 0], [6, 2, 0], [8, 4, 0], [12, 2, 7], [14, 2, 0, { muted: true }]];
                bGrid.forEach(([step, len, semi, opts]) => {
                    bassEvents.push({
                        bar: barNum,
                        beat: stepToBeat(step),
                        duration: len * 0.25,
                        midi: rootMidi + (semi || 0),
                        muted: Boolean(opts && opts.muted),
                        slideFromMidi: step === 0 ? slideFrom : undefined,
                        energy: sec.energy,
                    });
                });
            }
            prevRootMidi = rootMidi;

            // 3. Guía Vocal / Melodía principal en la tonalidad real
            const mSpec = sec.melody ? blueprint.melodies[sec.melody] : null;
            if (mSpec && mSpec.events) {
                const modLen = mSpec.cycleBars || 2;
                const mIdx = i % modLen;
                mSpec.events
                    .filter(([bm]) => bm === mIdx)
                    .forEach(([, step, len, semiFromRoot, gainOpt]) => {
                        const baseMidi = rootMidi + 24;
                        let targetMidi = baseMidi + semiFromRoot;
                        if (targetMidi > 76) targetMidi -= 12;
                        if (targetMidi < 55) targetMidi += 12;
                        melodyEvents.push({
                            bar: barNum,
                            beat: stepToBeat(step),
                            duration: Math.max(0.25, len * 0.25),
                            midi: targetMidi,
                            gain: gainOpt ?? (isChorus ? 0.24 : 0.19),
                        });
                    });
            }

            // 4. Teclado / Órgano estéreo cuando el tema lo lleva
            if (blueprint.hasKeys && sec.energy >= 0.45 && V3_KEYS_VOICING[chordName]) {
                keysEvents.push({
                    bar: barNum,
                    beat: 1,
                    duration: beatsPerBar,
                    midis: V3_KEYS_VOICING[chordName].map((m) => m + concertOffset),
                    gain: isChorus ? 0.15 : 0.10,
                });
            }

            // 5. Capas de guitarra (basic / standard / full) en cuadrícula de 16 pasos
            const basicNotes = chordToFretNotes(chordName, tuningName, { miniBarre: true });
            const stdNotes = chordToFretNotes(chordName, tuningName, { miniBarre: false });
            basic.push({
                bar: barNum, beat: 1, duration: 2,
                chord: isSectionStart || i % 2 === 0 ? chordName : undefined,
                strum: 'D', notes: basicNotes,
            });
            basic.push({ bar: barNum, beat: 3, duration: 2, strum: 'D', notes: basicNotes });

            const gSpec = sec.guitar ? blueprint.guitars[sec.guitar] : null;
            if (gSpec && gSpec.kind === 'riff') {
                const modLen = gSpec.cycleBars || 2;
                const gIdx = i % modLen;
                gSpec.events
                    .filter(([bm]) => bm === gIdx)
                    .forEach(([_, step, len, rawNotes, chordLbl, strumDir]) => {
                        const resolvedNotes = Array.isArray(rawNotes) ? rawNotes : stdNotes;
                        const ev = {
                            bar: barNum,
                            beat: stepToBeat(step),
                            duration: len * 0.25,
                            chord: chordLbl || (step === 0 && isSectionStart ? chordName : undefined),
                            strum: strumDir,
                            notes: resolvedNotes,
                        };
                        standard.push(ev);
                        full.push(ev);
                    });
            } else if (gSpec && gSpec.kind === 'power_riff') {
                // Convierte acordes de un ciclo de pasos (ej. Smells Like Teen Spirit / Back in Black)
                const cycleBars = gSpec.cycleBars || 1;
                const gIdx = i % cycleBars;
                gSpec.steps
                    .filter(([bm]) => bm === gIdx)
                    .forEach(([, step, len, tech, strumDir, customChord]) => {
                        const targetChord = customChord || chordName;
                        const targetNotes = chordToFretNotes(targetChord, tuningName, { miniBarre: false });
                        const styled = targetNotes.map((n) => ({ ...n, tech: tech || 'normal' }));
                        const ev = {
                            bar: barNum,
                            beat: stepToBeat(step),
                            duration: len * 0.25,
                            chord: step === 0 ? targetChord : undefined,
                            strum: strumDir || 'D',
                            notes: styled,
                        };
                        standard.push(ev);
                        full.push({
                            ...ev,
                            notes: step === 0 && tech === 'pm' ? targetNotes : styled,
                        });
                    });
            } else if (gSpec && gSpec.kind === 'arp') {
                const nLen = Math.max(1, stdNotes.length);
                gSpec.steps.forEach(([step, len, noteIdx, tech]) => {
                    const picked = stdNotes[noteIdx % nLen];
                    const ev = {
                        bar: barNum,
                        beat: stepToBeat(step),
                        duration: len * 0.25,
                        chord: step === 0 ? chordName : undefined,
                        notes: [{ ...picked, tech: tech || picked.tech || 'normal' }],
                    };
                    standard.push(ev);
                    full.push(ev);
                });
            } else {
                const sSteps = (gSpec && gSpec.steps) || [
                    [0, 4, 'D', 'normal'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'normal'],
                    [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal'],
                ];
                sSteps.forEach(([step, len, dir, tech]) => {
                    const styled = stdNotes.map((n) => ({ ...n, tech: tech || 'normal' }));
                    const ev = {
                        bar: barNum,
                        beat: stepToBeat(step),
                        duration: len * 0.25,
                        chord: step === 0 ? chordName : undefined,
                        strum: dir || 'D',
                        notes: styled,
                    };
                    standard.push(ev);
                    full.push(ev);
                });
            }
        }
        cursorBar = endBar + 1;
    });

    const totalBars = cursorBar - 1;
    return {
        version: 3,
        is_flagship_band: true,
        steps_per_bar: stepsPerBar,
        time_signature: '4/4',
        count_in_beats: beatsPerBar,
        total_bars: totalBars,
        sections,
        backing: {
            drum_style: blueprint.drumStyle || 'rock_straight',
            drum_events: drumEvents,
            bar_meta: barMeta,
            bass_events: bassEvents,
            keys_events: keysEvents,
            melody_events: melodyEvents,
        },
        layers: { basic, standard, full },
    };
}
