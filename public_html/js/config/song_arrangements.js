/**
 * Constructor de arreglos completos (96–108 compases, ~3 minutos por canción)
 * con riffs reales, líneas de bajo fieles en temas insignia, secciones dinámicas y grooves de batería.
 */

import { chordToFretNotes } from './chords.js';
import { getTuningBaseOffset } from './tunings.js';

export const CHORD_ROOT_MIDI = {
    Em: 40, E: 40, E5: 40, Em7: 40,
    Am: 45, A: 45, A5: 45, A7: 45, A7sus4: 45,
    D: 38, Dm: 38, D5: 38, D7: 38, Dsus2: 38, Dsus4: 38,
    C: 36, Cm: 36, C5: 36, Cadd9: 36,
    G: 43, Gm: 43, G5: 43,
    F: 41, F5: 41, 'F#m': 42, 'F#5': 42,
    Bm: 47, B: 47, B5: 47, Bb: 46, Bb5: 46,
    Eb: 39, Ab5: 44, Db5: 37, 'C#m': 37, 'G#m': 44,
};

const CHORD_KEYS_VOICING = {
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
 * Arreglos completos por secciones reales (duración completa ~3 min).
 */
const SIGNATURE_BLUEPRINTS = {
    'Seven Nation Army': {
        drumStyle: 'seven_nation_stomp',
        bassStyle: 'riff_sna',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Riff', bars: 8, chords: ['E5', 'C5'], density: 'riff_sna', energy: 0.45 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['E5', 'C5'], density: 'riff_sna', energy: 0.65 },
            { id: 'pre1', label: 'Pre-Estribillo', bars: 4, chords: ['G5', 'G5', 'A5', 'A5'], density: 'drive8', energy: 0.85 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['E5', 'C5'], density: 'chorus_sna', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['E5', 'C5'], density: 'riff_sna', energy: 0.7 },
            { id: 'pre2', label: 'Pre-Estribillo 2', bars: 4, chords: ['G5', 'G5', 'A5', 'A5'], density: 'drive8', energy: 0.85 },
            { id: 'solo', label: 'Solo', bars: 16, chords: ['E5', 'C5'], density: 'chorus_sna', energy: 1.0 },
            { id: 'verse3', label: 'Estrofa 3', bars: 12, chords: ['E5', 'C5'], density: 'riff_sna', energy: 0.65 },
            { id: 'outro', label: 'Estribillo Final', bars: 12, chords: ['E5', 'C5'], density: 'chorus_sna', energy: 1.0 },
        ],
    },
    'Smoke on the Water': {
        drumStyle: 'hard_rock_pocket',
        bassStyle: 'driving_8th',
        hasKeys: true,
        sections: [
            { id: 'intro', label: 'Intro Riff Clásico', bars: 12, chords: ['G5', 'Bb5', 'C5', 'G5'], density: 'riff_smoke', energy: 0.75 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['G5', 'G5', 'F5', 'G5'], density: 'drive8', energy: 0.7 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 8, chords: ['C5', 'Ab5', 'G5', 'G5'], density: 'power_chorus', energy: 1.0 },
            { id: 'riff2', label: 'Riff Interludio', bars: 8, chords: ['G5', 'Bb5', 'C5', 'G5'], density: 'riff_smoke', energy: 0.9 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['G5', 'G5', 'F5', 'G5'], density: 'drive8', energy: 0.75 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 8, chords: ['C5', 'Ab5', 'G5', 'G5'], density: 'power_chorus', energy: 1.0 },
            { id: 'solo', label: 'Solo / Riff Final', bars: 20, chords: ['G5', 'Bb5', 'C5', 'G5'], density: 'riff_smoke', energy: 1.0 },
            { id: 'outro', label: 'Outro', bars: 8, chords: ['C5', 'Ab5', 'G5', 'G5'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Come As You Are': {
        drumStyle: 'grunge_heavy',
        bassStyle: 'riff_caya',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Riff Limpio', bars: 8, chords: ['Em', 'D', 'Em', 'D'], density: 'riff_caya', energy: 0.35 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Em', 'D', 'Em', 'D'], density: 'riff_caya', energy: 0.65 },
            { id: 'pre1', label: 'Pre-Estribillo', bars: 8, chords: ['Em', 'D', 'Em', 'D'], density: 'riff_caya', energy: 0.8 },
            { id: 'chorus1', label: 'Estribillo (Memoria)', bars: 12, chords: ['Am', 'C', 'Am', 'C'], density: 'strum_indie', energy: 0.98 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Em', 'D', 'Em', 'D'], density: 'riff_caya', energy: 0.7 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 12, chords: ['Am', 'C', 'Am', 'C'], density: 'strum_indie', energy: 1.0 },
            { id: 'solo', label: 'Solo sobre Riff', bars: 16, chords: ['Em', 'D', 'Em', 'D'], density: 'riff_caya', energy: 0.92 },
            { id: 'outro', label: 'Outro (Memoria)', bars: 20, chords: ['Am', 'C', 'Em', 'D'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Smells Like Teen Spirit': {
        drumStyle: 'grunge_heavy',
        bassStyle: 'driving_8th',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Riff Principal', bars: 12, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], density: 'power_chorus', energy: 0.95 },
            { id: 'verse1', label: 'Estrofa Contenida', bars: 16, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], density: 'sparse_groove', energy: 0.4 },
            { id: 'pre1', label: 'Pre-Estribillo (Hello)', bars: 8, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], density: 'drive8', energy: 0.75 },
            { id: 'chorus1', label: 'Estribillo Explosivo', bars: 16, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], density: 'power_chorus', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], density: 'sparse_groove', energy: 0.45 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 16, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], density: 'power_chorus', energy: 1.0 },
            { id: 'solo', label: 'Solo / Final', bars: 16, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'We Will Rock You': {
        drumStyle: 'we_will_rock_you',
        bassStyle: 'minimal_stomp',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Stomp-Stomp-Clap Intro', bars: 8, chords: ['E5', 'E5', 'E5', 'E5'], density: 'sparse_groove', energy: 0.6 },
            { id: 'verse1', label: 'Estrofa 1', bars: 12, chords: ['E5', 'E5', 'E5', 'E5'], density: 'sparse_groove', energy: 0.72 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 8, chords: ['A5', 'G5', 'D5', 'E5'], density: 'power_chorus', energy: 0.92 },
            { id: 'verse2', label: 'Estrofa 2', bars: 12, chords: ['E5', 'E5', 'E5', 'E5'], density: 'sparse_groove', energy: 0.75 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 8, chords: ['A5', 'G5', 'D5', 'E5'], density: 'power_chorus', energy: 0.95 },
            { id: 'solo', label: 'Solo Final Guitarra', bars: 16, chords: ['A5', 'G5', 'A5', 'E5'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Do I Wanna Know?': {
        drumStyle: 'stoner_halftime',
        bassStyle: 'riff_diwk',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Bombo + Riff', bars: 8, chords: ['Gm', 'Eb', 'Cm', 'D'], density: 'riff_diwk', energy: 0.55 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Gm', 'Eb', 'Cm', 'D'], density: 'riff_diwk', energy: 0.75 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['Eb', 'Cm', 'Gm', 'D'], density: 'power_chorus', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Gm', 'Eb', 'Cm', 'D'], density: 'riff_diwk', energy: 0.8 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 12, chords: ['Eb', 'Cm', 'Gm', 'D'], density: 'power_chorus', energy: 1.0 },
            { id: 'outro', label: 'Clímax Final', bars: 16, chords: ['Eb', 'Cm', 'Gm', 'D'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Creep': {
        drumStyle: 'britpop_shuffle',
        bassStyle: 'driving_8th',
        hasKeys: true,
        sections: [
            { id: 'intro', label: 'Intro Limpio', bars: 8, chords: ['G', 'B', 'C', 'Cm'], density: 'arpeggio', energy: 0.45 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['G', 'B', 'C', 'Cm'], density: 'arpeggio', energy: 0.65 },
            { id: 'chorus1', label: 'Estribillo Explosivo', bars: 12, chords: ['G', 'B', 'C', 'Cm'], density: 'power_chorus', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['G', 'B', 'C', 'Cm'], density: 'arpeggio', energy: 0.7 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 12, chords: ['G', 'B', 'C', 'Cm'], density: 'power_chorus', energy: 1.0 },
            { id: 'bridge', label: 'Puente (Run)', bars: 16, chords: ['G', 'B', 'C', 'Cm'], density: 'power_chorus', energy: 1.0 },
            { id: 'outro', label: 'Outro Limpio', bars: 8, chords: ['G', 'B', 'C', 'Cm'], density: 'arpeggio', energy: 0.5 },
        ],
    },
    'Wonderwall': {
        drumStyle: 'britpop_shuffle',
        bassStyle: 'melodic_indie',
        hasKeys: true,
        sections: [
            { id: 'intro', label: 'Intro Acústico/Indie', bars: 8, chords: ['Em7', 'G', 'Dsus4', 'A7sus4'], density: 'strum_indie', energy: 0.45 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Em7', 'G', 'Dsus4', 'A7sus4'], density: 'strum_indie', energy: 0.65 },
            { id: 'pre1', label: 'Pre-Estribillo 1', bars: 8, chords: ['Cadd9', 'D', 'Em7', 'G'], density: 'strum_indie', energy: 0.8 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['Cadd9', 'Em7', 'G', 'Em7'], density: 'strum_indie', energy: 0.98 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Em7', 'G', 'Dsus4', 'A7sus4'], density: 'strum_indie', energy: 0.7 },
            { id: 'pre2', label: 'Pre-Estribillo 2', bars: 8, chords: ['Cadd9', 'D', 'Em7', 'G'], density: 'strum_indie', energy: 0.85 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 16, chords: ['Cadd9', 'Em7', 'G', 'Em7'], density: 'strum_indie', energy: 1.0 },
            { id: 'outro', label: 'Outro', bars: 12, chords: ['Cadd9', 'Em7', 'G', 'Em7'], density: 'arpeggio', energy: 0.75 },
        ],
    },
    'Californication': {
        drumStyle: 'rock_straight',
        bassStyle: 'melodic_indie',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Arpegio', bars: 8, chords: ['Am', 'F', 'Am', 'F'], density: 'arpeggio', energy: 0.5 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Am', 'F', 'Am', 'F'], density: 'arpeggio', energy: 0.7 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['C', 'G', 'Dm', 'Am'], density: 'strum_indie', energy: 0.95 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Am', 'F', 'Am', 'F'], density: 'arpeggio', energy: 0.75 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 12, chords: ['C', 'G', 'Dm', 'Am'], density: 'strum_indie', energy: 0.98 },
            { id: 'solo', label: 'Solo Melódico', bars: 16, chords: ['F#m', 'D', 'F#m', 'D'], density: 'arpeggio', energy: 0.88 },
            { id: 'outro', label: 'Estribillo Final', bars: 16, chords: ['C', 'G', 'Dm', 'Am'], density: 'strum_indie', energy: 1.0 },
        ],
    },
    'Back in Black': {
        drumStyle: 'hard_rock_pocket',
        bassStyle: 'driving_8th',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Riff AC/DC', bars: 8, chords: ['E5', 'D', 'A', 'E5'], density: 'power_chorus', energy: 0.9 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['E5', 'D', 'A', 'E5'], density: 'drive8', energy: 0.8 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['A5', 'E5', 'B5', 'A5'], density: 'power_chorus', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['E5', 'D', 'A', 'E5'], density: 'drive8', energy: 0.85 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 12, chords: ['A5', 'E5', 'B5', 'A5'], density: 'power_chorus', energy: 1.0 },
            { id: 'solo', label: 'Solo Rock', bars: 20, chords: ['E5', 'D', 'A', 'E5'], density: 'power_chorus', energy: 1.0 },
            { id: 'outro', label: 'Outro', bars: 12, chords: ['A5', 'E5', 'B5', 'E5'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Everlong': {
        drumStyle: 'indie_driving_8th',
        bassStyle: 'driving_8th',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Drop D', bars: 8, chords: ['Bm', 'G', 'D', 'A'], density: 'drive8', energy: 0.6 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Bm', 'G', 'D', 'A'], density: 'drive8', energy: 0.75 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['G5', 'D5', 'A5', 'Bm'], density: 'power_chorus', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Bm', 'G', 'D', 'A'], density: 'drive8', energy: 0.8 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 12, chords: ['G5', 'D5', 'A5', 'Bm'], density: 'power_chorus', energy: 1.0 },
            { id: 'bridge', label: 'Puente Dinámico', bars: 16, chords: ['Bm', 'G', 'D', 'A'], density: 'arpeggio', energy: 0.65 },
            { id: 'outro', label: 'Estribillo Final', bars: 16, chords: ['G5', 'D5', 'A5', 'D5'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Take Me Out': {
        drumStyle: 'indie_disco_4x4',
        bassStyle: 'disco_octave',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Rápido', bars: 8, chords: ['Em', 'Am', 'D', 'G'], density: 'drive8', energy: 0.7 },
            { id: 'verse1', label: 'Estrofa Disco-Indie', bars: 16, chords: ['Em', 'Am', 'Bm', 'Em'], density: 'strum_indie', energy: 0.85 },
            { id: 'chorus1', label: 'Estribillo Riff', bars: 12, chords: ['Em', 'C', 'G', 'D'], density: 'power_chorus', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Em', 'Am', 'Bm', 'Em'], density: 'strum_indie', energy: 0.9 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 16, chords: ['Em', 'C', 'G', 'D'], density: 'power_chorus', energy: 1.0 },
            { id: 'outro', label: 'Final', bars: 12, chords: ['Em', 'C', 'G', 'Em'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Copenhague (Intro/Base)': {
        drumStyle: 'indie_driving_8th',
        bassStyle: 'melodic_indie',
        hasKeys: true,
        sections: [
            { id: 'intro', label: 'Intro Arpegio Indie ES', bars: 8, chords: ['Em', 'C', 'G', 'D'], density: 'arpeggio', energy: 0.45 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Em', 'C', 'G', 'D'], density: 'arpeggio', energy: 0.65 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['C', 'G', 'D', 'Em'], density: 'strum_indie', energy: 0.92 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Em', 'C', 'G', 'D'], density: 'arpeggio', energy: 0.72 },
            { id: 'bridge', label: 'Puente Instrumental', bars: 16, chords: ['Am', 'Em', 'C', 'D'], density: 'drive8', energy: 0.88 },
            { id: 'outro', label: 'Clímax Final', bars: 16, chords: ['C', 'G', 'D', 'Em'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'La Mujer de Verde': {
        drumStyle: 'indie_disco_4x4',
        bassStyle: 'disco_octave',
        hasKeys: true,
        sections: [
            { id: 'intro', label: 'Intro Riff Izal', bars: 8, chords: ['Am', 'F', 'C', 'G'], density: 'strum_indie', energy: 0.55 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Am', 'F', 'C', 'G'], density: 'drive8', energy: 0.72 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['F', 'G', 'Am', 'C'], density: 'power_chorus', energy: 0.98 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Am', 'F', 'C', 'G'], density: 'drive8', energy: 0.78 },
            { id: 'bridge', label: 'Puente Festival', bars: 8, chords: ['Dm', 'Am', 'F', 'G'], density: 'arpeggio', energy: 0.7 },
            { id: 'outro', label: 'Estribillo Final', bars: 16, chords: ['F', 'G', 'Am', 'C'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Supersubmarina': {
        drumStyle: 'indie_driving_8th',
        bassStyle: 'driving_8th',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Guitarra Indie', bars: 8, chords: ['Em', 'G', 'D', 'A'], density: 'drive8', energy: 0.6 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Em', 'G', 'D', 'A'], density: 'strum_indie', energy: 0.75 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['C', 'G', 'D', 'Em'], density: 'power_chorus', energy: 0.98 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Em', 'G', 'D', 'A'], density: 'strum_indie', energy: 0.8 },
            { id: 'bridge', label: 'Puente Instrumental', bars: 8, chords: ['C', 'D', 'Em', 'G'], density: 'drive8', energy: 0.85 },
            { id: 'outro', label: 'Estribillo Final', bars: 16, chords: ['C', 'G', 'D', 'Em'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Bienvenidos al Temporal': {
        drumStyle: 'indie_driving_8th',
        bassStyle: 'melodic_indie',
        hasKeys: true,
        sections: [
            { id: 'intro', label: 'Intro Atmósfera Reverb', bars: 8, chords: ['G', 'D', 'Em', 'C'], density: 'arpeggio', energy: 0.45 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['G', 'D', 'Em', 'C'], density: 'strum_indie', energy: 0.7 },
            { id: 'chorus1', label: 'Estribillo Épico 1', bars: 12, chords: ['C', 'G', 'D', 'Em'], density: 'power_chorus', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['G', 'D', 'Em', 'C'], density: 'strum_indie', energy: 0.76 },
            { id: 'bridge', label: 'Crescendo Instrumental', bars: 8, chords: ['Am', 'C', 'G', 'D'], density: 'drive8', energy: 0.9 },
            { id: 'outro', label: 'Clímax Final', bars: 16, chords: ['C', 'G', 'D', 'G'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Los Perros': {
        drumStyle: 'hard_rock_pocket',
        bassStyle: 'driving_8th',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Riff Arde Bogotá', bars: 8, chords: ['E5', 'G5', 'A5', 'E5'], density: 'drive8', energy: 0.72 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Em', 'G', 'A', 'Em'], density: 'drive8', energy: 0.78 },
            { id: 'chorus1', label: 'Estribillo 1 (Soltad a los Perros)', bars: 12, chords: ['C5', 'G5', 'D5', 'E5'], density: 'power_chorus', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Em', 'G', 'A', 'Em'], density: 'drive8', energy: 0.82 },
            { id: 'solo', label: 'Puente / Riff', bars: 12, chords: ['A5', 'G5', 'D5', 'E5'], density: 'power_chorus', energy: 0.95 },
            { id: 'outro', label: 'Estribillo Final', bars: 16, chords: ['C5', 'G5', 'D5', 'E5'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Club de Fans de John Boy (Base)': {
        drumStyle: 'indie_disco_4x4',
        bassStyle: 'disco_octave',
        hasKeys: true,
        sections: [
            { id: 'intro', label: 'Intro Disco-Indie', bars: 8, chords: ['A', 'D', 'E', 'A'], density: 'strum_indie', energy: 0.65 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['A', 'F#m', 'D', 'E'], density: 'strum_indie', energy: 0.78 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['D', 'E', 'A', 'F#m'], density: 'power_chorus', energy: 0.98 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['A', 'F#m', 'D', 'E'], density: 'strum_indie', energy: 0.82 },
            { id: 'bridge', label: 'Puente', bars: 8, chords: ['Bm', 'E', 'A', 'F#m'], density: 'drive8', energy: 0.85 },
            { id: 'outro', label: 'Estribillo Final', bars: 16, chords: ['D', 'E', 'A', 'A'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'So Payaso': {
        drumStyle: 'rock_straight',
        bassStyle: 'driving_8th',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Arpegio Limpio', bars: 8, chords: ['Em', 'C', 'G', 'D'], density: 'arpeggio', energy: 0.45 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Em', 'C', 'G', 'D'], density: 'strum_indie', energy: 0.72 },
            { id: 'chorus1', label: 'Estribillo 1 (Rock Urbano)', bars: 12, chords: ['G5', 'D5', 'E5', 'C5'], density: 'power_chorus', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Em', 'C', 'G', 'D'], density: 'drive8', energy: 0.82 },
            { id: 'solo', label: 'Solo Extremoduro', bars: 16, chords: ['G5', 'D5', 'E5', 'C5'], density: 'power_chorus', energy: 1.0 },
            { id: 'outro', label: 'Final', bars: 12, chords: ['Em', 'C', 'G', 'D'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Standby': {
        drumStyle: 'rock_straight',
        bassStyle: 'melodic_indie',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Arpegio', bars: 8, chords: ['Am', 'F', 'C', 'G'], density: 'arpeggio', energy: 0.48 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Am', 'F', 'C', 'G'], density: 'arpeggio', energy: 0.68 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['F', 'G', 'Am', 'Em'], density: 'power_chorus', energy: 0.96 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Am', 'F', 'C', 'G'], density: 'drive8', energy: 0.8 },
            { id: 'solo', label: 'Solo Melódico', bars: 16, chords: ['F', 'G', 'Am', 'C'], density: 'power_chorus', energy: 1.0 },
            { id: 'outro', label: 'Outro', bars: 12, chords: ['Am', 'F', 'C', 'G'], density: 'arpeggio', energy: 0.6 },
        ],
    },
    'El Roce de tu Cuerpo': {
        drumStyle: 'hard_rock_pocket',
        bassStyle: 'driving_8th',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Riff Rock & Roll', bars: 8, chords: ['A5', 'D5', 'E5', 'A5'], density: 'drive8', energy: 0.82 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['A', 'D', 'E', 'A'], density: 'drive8', energy: 0.8 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['D5', 'E5', 'A5', 'F#5'], density: 'power_chorus', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['A', 'D', 'E', 'A'], density: 'drive8', energy: 0.85 },
            { id: 'solo', label: 'Solo Platero', bars: 16, chords: ['A5', 'D5', 'E5', 'A5'], density: 'power_chorus', energy: 1.0 },
            { id: 'outro', label: 'Estribillo Final', bars: 12, chords: ['D5', 'E5', 'A5', 'A5'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Soldadito Marinero': {
        drumStyle: 'britpop_shuffle',
        bassStyle: 'melodic_indie',
        hasKeys: true,
        sections: [
            { id: 'intro', label: 'Intro Acústica/Eléctrica', bars: 8, chords: ['G', 'D', 'Em', 'C'], density: 'strum_indie', energy: 0.52 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['G', 'D', 'Em', 'C'], density: 'strum_indie', energy: 0.7 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['C', 'D', 'G', 'Em'], density: 'strum_indie', energy: 0.92 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['G', 'D', 'Em', 'C'], density: 'strum_indie', energy: 0.76 },
            { id: 'solo', label: 'Solo Fito (Blues-Rock)', bars: 16, chords: ['C', 'D', 'G', 'Em'], density: 'drive8', energy: 0.94 },
            { id: 'outro', label: 'Estribillo Final', bars: 12, chords: ['G', 'D', 'Em', 'C'], density: 'strum_indie', energy: 0.95 },
        ],
    },
    'Entre Dos Tierras': {
        drumStyle: 'indie_driving_8th',
        bassStyle: 'driving_8th',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Arpegio Héroes', bars: 8, chords: ['Bm', 'G', 'A', 'Bm'], density: 'arpeggio', energy: 0.6 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Bm', 'G', 'A', 'Bm'], density: 'arpeggio', energy: 0.78 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['G', 'A', 'Bm', 'D'], density: 'power_chorus', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Bm', 'G', 'A', 'Bm'], density: 'arpeggio', energy: 0.82 },
            { id: 'solo', label: 'Puente / Solo Arpegiado', bars: 16, chords: ['G', 'A', 'F#m', 'Bm'], density: 'drive8', energy: 0.95 },
            { id: 'outro', label: 'Estribillo Final', bars: 12, chords: ['G', 'A', 'Bm', 'Bm'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Maldito Duende': {
        drumStyle: 'rock_straight',
        bassStyle: 'melodic_indie',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Arpegio Clásico', bars: 8, chords: ['Em', 'C', 'D', 'Em'], density: 'arpeggio', energy: 0.52 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Em', 'C', 'D', 'Em'], density: 'strum_indie', energy: 0.74 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['G', 'D', 'Am', 'C'], density: 'power_chorus', energy: 0.98 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Em', 'C', 'D', 'Em'], density: 'strum_indie', energy: 0.8 },
            { id: 'solo', label: 'Solo Intermedio', bars: 12, chords: ['G', 'D', 'C', 'Em'], density: 'drive8', energy: 0.95 },
            { id: 'outro', label: 'Estribillo Final', bars: 16, chords: ['G', 'D', 'Am', 'Em'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Años 80': {
        drumStyle: 'indie_driving_8th',
        bassStyle: 'melodic_indie',
        hasKeys: true,
        sections: [
            { id: 'intro', label: 'Intro Piratas', bars: 8, chords: ['G', 'Em', 'C', 'D'], density: 'strum_indie', energy: 0.58 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['G', 'Em', 'C', 'D'], density: 'strum_indie', energy: 0.72 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['C', 'D', 'G', 'Em'], density: 'power_chorus', energy: 0.96 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['G', 'Em', 'C', 'D'], density: 'strum_indie', energy: 0.78 },
            { id: 'bridge', label: 'Puente', bars: 8, chords: ['Am', 'C', 'G', 'D'], density: 'drive8', energy: 0.88 },
            { id: 'outro', label: 'Estribillo Final', bars: 16, chords: ['C', 'D', 'G', 'G'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'La Chica de Ayer': {
        drumStyle: 'rock_straight',
        bassStyle: 'melodic_indie',
        hasKeys: true,
        sections: [
            { id: 'intro', label: 'Intro Movida Pop-Rock', bars: 8, chords: ['G', 'Em', 'C', 'D'], density: 'strum_indie', energy: 0.55 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['G', 'Em', 'C', 'D'], density: 'strum_indie', energy: 0.7 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['C', 'D', 'G', 'Em'], density: 'strum_indie', energy: 0.92 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['G', 'Em', 'C', 'D'], density: 'strum_indie', energy: 0.76 },
            { id: 'solo', label: 'Solo Melódico', bars: 12, chords: ['G', 'Em', 'C', 'D'], density: 'arpeggio', energy: 0.86 },
            { id: 'outro', label: 'Outro', bars: 12, chords: ['C', 'D', 'G', 'G'], density: 'strum_indie', energy: 0.9 },
        ],
    },
    'Last Nite': {
        drumStyle: 'rock_straight',
        bassStyle: 'driving_8th',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Garage Strokes', bars: 8, chords: ['C', 'C', 'Dm', 'G'], density: 'drive8', energy: 0.78 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['C', 'Dm', 'G', 'C'], density: 'strum_indie', energy: 0.82 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['F', 'G', 'C', 'Am'], density: 'power_chorus', energy: 0.98 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['C', 'Dm', 'G', 'C'], density: 'strum_indie', energy: 0.85 },
            { id: 'solo', label: 'Solo Garage', bars: 16, chords: ['F', 'G', 'C', 'Am'], density: 'power_chorus', energy: 1.0 },
            { id: 'outro', label: 'Final', bars: 12, chords: ['C', 'Dm', 'G', 'C'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'R U Mine? (Versión básica)': {
        drumStyle: 'stoner_halftime',
        bassStyle: 'driving_8th',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Riff F#m', bars: 8, chords: ['F#5', 'D5', 'A5', 'E5'], density: 'drive8', energy: 0.8 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['F#m', 'D', 'A', 'E'], density: 'drive8', energy: 0.82 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['F#5', 'D5', 'E5', 'F#5'], density: 'power_chorus', energy: 1.0 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['F#m', 'D', 'A', 'E'], density: 'drive8', energy: 0.85 },
            { id: 'solo', label: 'Solo / Riff Final', bars: 16, chords: ['F#5', 'D5', 'A5', 'E5'], density: 'power_chorus', energy: 1.0 },
        ],
    },
    'Under the Bridge': {
        drumStyle: 'rock_straight',
        bassStyle: 'melodic_indie',
        hasKeys: false,
        sections: [
            { id: 'intro', label: 'Intro Limpio', bars: 8, chords: ['D', 'F#m', 'D', 'F#m'], density: 'arpeggio', energy: 0.45 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['E', 'B', 'C#m', 'G#m'], density: 'arpeggio', energy: 0.65 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 8, chords: ['F#m', 'E', 'B', 'F#m'], density: 'strum_indie', energy: 0.85 },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['E', 'B', 'C#m', 'G#m'], density: 'arpeggio', energy: 0.72 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 8, chords: ['F#m', 'E', 'B', 'F#m'], density: 'strum_indie', energy: 0.92 },
            { id: 'outro', label: 'Outro Coral', bars: 24, chords: ['A', 'Am', 'G', 'F'], density: 'strum_indie', energy: 1.0 },
        ],
    },
    '2 + 2 = 5': {
        drumStyle: 'math_7_8',
        bassStyle: 'driving_8th',
        hasKeys: true,
        timeSignature: '7/8',
        sections: [
            { id: 'intro', label: 'Intro Hipnótico 7/8', bars: 12, chords: ['F#m', 'Em', 'F#m', 'Em'], density: 'arpeggio', energy: 0.5 },
            { id: 'verse1', label: 'Estrofa Tensa 7/8', bars: 20, chords: ['F#m', 'Em', 'D', 'C#m'], density: 'arpeggio', energy: 0.7 },
            { id: 'chorus1', label: 'Estallido 1', bars: 20, chords: ['E5', 'G5', 'A5', 'C5'], density: 'power_chorus', energy: 1.0 },
            { id: 'bridge', label: 'Puente', bars: 16, chords: ['E5', 'G5', 'A5', 'C5'], density: 'drive8', energy: 0.9 },
            { id: 'outro', label: 'Cierre', bars: 16, chords: ['E5', 'G5', 'A5', 'E5'], density: 'power_chorus', energy: 1.0 },
        ],
    },
};

/**
 * Construye los eventos de guitarra de un compás según su densidad y riff específico.
 *
 * @param {number} bar Índice de compás (1..N).
 * @param {string} chordName Nombre de acorde.
 * @param {string} density Patrón rítmico o riff.
 * @param {number} beatsPerBar Pulsos por compás.
 * @param {string} layer Capa ('basic' | 'standard' | 'full').
 * @param {boolean} isSectionStart True si inicia una sección nueva.
 * @returns {Array<object>}
 */
function buildBarGuitarEvents(bar, chordName, density, beatsPerBar, layer, isSectionStart, tuningName = 'Standard E') {
    const notes = chordToFretNotes(chordName, tuningName, { miniBarre: layer === 'basic' });
    const evList = [];

    if (layer === 'basic') {
        evList.push({ bar, beat: 1, duration: beatsPerBar / 2, chord: isSectionStart || bar % 2 === 1 ? chordName : undefined, strum: 'D', notes });
        evList.push({ bar, beat: 1 + beatsPerBar / 2, duration: beatsPerBar / 2, strum: 'D', notes });
        return evList;
    }

    // Riff exacto de Come As You Are (en D Standard, ciclo de 2 compases)
    if (density === 'riff_caya') {
        if (bar % 2 === 1) {
            evList.push({ bar, beat: 1, duration: 0.5, chord: 'Em', notes: [{ string: 6, fret: 0, finger: 0, tech: 'normal' }] });
            evList.push({ bar, beat: 1.5, duration: 0.5, notes: [{ string: 6, fret: 0, finger: 0, tech: 'normal' }] });
            evList.push({ bar, beat: 2, duration: 0.5, notes: [{ string: 6, fret: 1, finger: 1, tech: 'normal' }] });
            evList.push({ bar, beat: 2.5, duration: 0.5, notes: [{ string: 6, fret: 2, finger: 2, tech: 'normal' }] });
            evList.push({ bar, beat: 3, duration: 0.5, notes: [{ string: 5, fret: 0, finger: 0, tech: 'normal' }] });
            evList.push({ bar, beat: 3.5, duration: 0.5, notes: [{ string: 6, fret: 2, finger: 2, tech: 'normal' }] });
            evList.push({ bar, beat: 4, duration: 0.5, notes: [{ string: 5, fret: 0, finger: 0, tech: 'normal' }] });
            evList.push({ bar, beat: 4.5, duration: 0.5, notes: [{ string: 6, fret: 2, finger: 2, tech: 'normal' }] });
        } else {
            evList.push({ bar, beat: 1, duration: 0.5, chord: 'D', notes: [{ string: 6, fret: 2, finger: 2, tech: 'normal' }] });
            evList.push({ bar, beat: 1.5, duration: 0.5, notes: [{ string: 6, fret: 1, finger: 1, tech: 'normal' }] });
            evList.push({ bar, beat: 2, duration: 0.5, notes: [{ string: 6, fret: 0, finger: 0, tech: 'normal' }] });
            evList.push({ bar, beat: 2.5, duration: 0.5, notes: [{ string: 5, fret: 2, finger: 2, tech: 'normal' }] });
            evList.push({ bar, beat: 3, duration: 0.5, notes: [{ string: 6, fret: 0, finger: 0, tech: 'normal' }] });
            evList.push({ bar, beat: 3.5, duration: 0.5, notes: [{ string: 6, fret: 0, finger: 0, tech: 'normal' }] });
            evList.push({ bar, beat: 4, duration: 0.5, notes: [{ string: 5, fret: 2, finger: 2, tech: 'normal' }] });
            evList.push({ bar, beat: 4.5, duration: 0.5, notes: [{ string: 6, fret: 0, finger: 0, tech: 'normal' }] });
        }
        return evList;
    }

    // Riff exacto de Do I Wanna Know?
    if (density === 'riff_diwk') {
        if (bar % 2 === 1) {
            evList.push({ bar, beat: 1, duration: 0.5, chord: 'Gm', notes: [{ string: 6, fret: 1, finger: 1, tech: 'normal' }] });
            evList.push({ bar, beat: 1.5, duration: 0.5, notes: [{ string: 6, fret: 3, finger: 3, tech: 'ho' }] });
            evList.push({ bar, beat: 2, duration: 1.0, notes: [{ string: 5, fret: 1, finger: 1, tech: 'normal' }] });
            evList.push({ bar, beat: 3, duration: 2.0, notes: [{ string: 6, fret: 3, finger: 3, tech: 'vibrato' }] });
        } else {
            evList.push({ bar, beat: 1, duration: 0.5, notes: [{ string: 6, fret: 1, finger: 1, tech: 'normal' }] });
            evList.push({ bar, beat: 1.5, duration: 0.5, notes: [{ string: 6, fret: 3, finger: 3, tech: 'normal' }] });
            evList.push({ bar, beat: 2, duration: 0.5, notes: [{ string: 5, fret: 1, finger: 1, tech: 'normal' }] });
            evList.push({ bar, beat: 2.5, duration: 0.5, notes: [{ string: 5, fret: 3, finger: 3, tech: 'slide_up' }] });
            evList.push({ bar, beat: 3, duration: 2.0, notes: [{ string: 5, fret: 5, finger: 3, tech: 'vibrato' }] });
        }
        return evList;
    }

    if (density === 'riff_sna' && bar % 2 === 1) {
        evList.push({ bar, beat: 1, duration: 1.5, chord: chordName, notes: [{ string: 5, fret: 7, finger: 1, tech: 'normal' }] });
        evList.push({ bar, beat: 2.5, duration: 0.5, notes: [{ string: 5, fret: 7, finger: 1, tech: 'normal' }] });
        evList.push({ bar, beat: 3, duration: 0.5, notes: [{ string: 5, fret: 10, finger: 4, tech: 'normal' }] });
        evList.push({ bar, beat: 3.5, duration: 0.5, notes: [{ string: 5, fret: 7, finger: 1, tech: 'normal' }] });
        evList.push({ bar, beat: 4, duration: 1, notes: [{ string: 5, fret: 5, finger: 1, tech: 'normal' }] });
        return evList;
    }
    if (density === 'riff_sna' && bar % 2 === 0) {
        evList.push({ bar, beat: 1, duration: 2, chord: 'C5', notes: [{ string: 5, fret: 3, finger: 1, tech: 'normal' }] });
        evList.push({ bar, beat: 3, duration: 2, chord: 'B5', notes: [{ string: 5, fret: 2, finger: 1, tech: 'vibrato' }] });
        return evList;
    }

    if (density === 'chorus_sna') {
        if (bar % 2 === 1) {
            const e5 = chordToFretNotes('E5', tuningName);
            const g5 = chordToFretNotes('G5', tuningName);
            const d5 = chordToFretNotes('D5', tuningName);
            evList.push({ bar, beat: 1, duration: 1.5, chord: 'E5', strum: 'D', notes: e5 });
            evList.push({ bar, beat: 2.5, duration: 0.5, strum: 'U', notes: e5 });
            evList.push({ bar, beat: 3, duration: 0.5, chord: 'G5', strum: 'D', notes: g5 });
            evList.push({ bar, beat: 3.5, duration: 0.5, strum: 'U', notes: e5 });
            evList.push({ bar, beat: 4, duration: 1, chord: 'D5', strum: 'D', notes: d5 });
        } else {
            const c5 = chordToFretNotes('C5', tuningName);
            const b5 = chordToFretNotes('B5', tuningName);
            evList.push({ bar, beat: 1, duration: 2, chord: 'C5', strum: 'D', notes: c5 });
            evList.push({ bar, beat: 3, duration: 2, chord: 'B5', strum: 'D', notes: b5 });
        }
        return evList;
    }

    if (density === 'riff_smoke') {
        if (bar % 2 === 1) {
            evList.push({ bar, beat: 1, duration: 1, chord: 'G5', notes: [{ string: 4, fret: 0, finger: 0, tech: 'normal' }, { string: 3, fret: 0, finger: 0, tech: 'normal' }] });
            evList.push({ bar, beat: 2, duration: 1, notes: [{ string: 4, fret: 3, finger: 1, tech: 'normal' }, { string: 3, fret: 3, finger: 2, tech: 'normal' }] });
            evList.push({ bar, beat: 3, duration: 1.5, notes: [{ string: 4, fret: 5, finger: 3, tech: 'normal' }, { string: 3, fret: 5, finger: 4, tech: 'normal' }] });
        } else {
            evList.push({ bar, beat: 1, duration: 1, notes: [{ string: 4, fret: 0, finger: 0, tech: 'normal' }, { string: 3, fret: 0, finger: 0, tech: 'normal' }] });
            evList.push({ bar, beat: 2, duration: 1, notes: [{ string: 4, fret: 3, finger: 1, tech: 'normal' }, { string: 3, fret: 3, finger: 2, tech: 'normal' }] });
            evList.push({ bar, beat: 3, duration: 0.5, notes: [{ string: 4, fret: 6, finger: 3, tech: 'normal' }, { string: 3, fret: 6, finger: 4, tech: 'normal' }] });
            evList.push({ bar, beat: 3.5, duration: 1.5, notes: [{ string: 4, fret: 5, finger: 2, tech: 'normal' }, { string: 3, fret: 5, finger: 3, tech: 'normal' }] });
        }
        return evList;
    }

    if (density === 'arpeggio') {
        const len = notes.length || 1;
        for (let step = 0; step < beatsPerBar * 2; step++) {
            evList.push({ bar, beat: 1 + step * 0.5, duration: 0.5, chord: step === 0 ? chordName : undefined, notes: [notes[step % len]] });
        }
        return evList;
    }

    if (density === 'sparse_groove') {
        evList.push({ bar, beat: 1, duration: 1, chord: chordName, strum: 'D', notes });
        return evList;
    }

    if (density === 'drive8' || density === 'power_chorus') {
        const tech = density === 'drive8' ? 'pm' : 'normal';
        const styledNotes = notes.map((n) => ({ ...n, tech }));
        for (let step = 0; step < beatsPerBar * 2; step++) {
            evList.push({
                bar, beat: 1 + step * 0.5, duration: 0.5,
                chord: step === 0 ? chordName : undefined,
                strum: step % 2 === 0 ? 'D' : 'U',
                notes: step === 0 && layer === 'full' ? notes : styledNotes,
            });
        }
        return evList;
    }

    if (beatsPerBar === 4) {
        evList.push({ bar, beat: 1, duration: 1, chord: chordName, strum: 'D', notes });
        evList.push({ bar, beat: 2, duration: 1, strum: 'D', notes });
        evList.push({ bar, beat: 3, duration: 0.5, strum: 'U', notes });
        evList.push({ bar, beat: 3.5, duration: 0.5, strum: 'U', notes });
        evList.push({ bar, beat: 4, duration: 0.5, strum: 'D', notes });
        evList.push({ bar, beat: 4.5, duration: 0.5, strum: 'U', notes });
    } else {
        for (let b = 1; b <= beatsPerBar; b++) {
            evList.push({ bar, beat: b, duration: 1, chord: b === 1 ? chordName : undefined, strum: b % 2 === 1 ? 'D' : 'U', notes });
        }
    }
    return evList;
}

/**
 * Construye la línea de bajo exacta por compás (incluyendo riffs reales como Come As You Are y Seven Nation Army).
 *
 * @param {number} bar Compás actual.
 * @param {string} chordName Acorde del compás.
 * @param {string} bassStyle Estilo de bajo.
 * @param {number} beatsPerBar Tiempos por compás.
 * @param {number} energy Energía de la sección (0..1).
 * @param {string} density Densidad de la sección actual.
 * @returns {Array<object>}
 */
function buildBarBassEvents(bar, chordName, bassStyle, beatsPerBar, energy, density, concertOffset = 0) {
    // Bajo exacto de Come As You Are (ya en D Standard: D2=38, Eb2=39, E2=40, G2=43, A1=33)
    if (bassStyle === 'riff_caya' && density === 'riff_caya') {
        if (bar % 2 === 1) {
            return [
                { bar, beat: 1, duration: 0.5, midi: 38 },
                { bar, beat: 1.5, duration: 0.5, midi: 38 },
                { bar, beat: 2, duration: 0.5, midi: 39 },
                { bar, beat: 2.5, duration: 0.5, midi: 40 },
                { bar, beat: 3, duration: 0.5, midi: 43 },
                { bar, beat: 3.5, duration: 0.5, midi: 40 },
                { bar, beat: 4, duration: 0.5, midi: 43 },
                { bar, beat: 4.5, duration: 0.5, midi: 40 },
            ];
        }
        return [
            { bar, beat: 1, duration: 0.5, midi: 40 },
            { bar, beat: 1.5, duration: 0.5, midi: 39 },
            { bar, beat: 2, duration: 0.5, midi: 38 },
            { bar, beat: 2.5, duration: 0.5, midi: 33 },
            { bar, beat: 3, duration: 0.5, midi: 38 },
            { bar, beat: 3.5, duration: 0.5, midi: 38 },
            { bar, beat: 4, duration: 0.5, midi: 33 },
            { bar, beat: 4.5, duration: 0.5, midi: 38 },
        ];
    }

    // Bajo exacto de Smoke on the Water siguiendo el riff en G5 -> Bb5 -> C5
    if (density === 'riff_smoke') {
        if (bar % 2 === 1) {
            return [
                { bar, beat: 1, duration: 0.9, midi: 43 + concertOffset },
                { bar, beat: 2, duration: 0.9, midi: 46 + concertOffset },
                { bar, beat: 3, duration: 1.8, midi: 36 + concertOffset },
            ];
        }
        return [
            { bar, beat: 1, duration: 0.9, midi: 43 + concertOffset },
            { bar, beat: 2, duration: 0.9, midi: 46 + concertOffset },
            { bar, beat: 3, duration: 0.45, midi: 37 + concertOffset },
            { bar, beat: 3.5, duration: 1.4, midi: 36 + concertOffset },
        ];
    }

    // Bajo exacto de Seven Nation Army (E2=40, G2=43, D2=38, C2=36, B1=35)
    if (bassStyle === 'riff_sna' && (density === 'riff_sna' || density === 'chorus_sna')) {
        if (bar % 2 === 1) {
            return [
                { bar, beat: 1, duration: 1.4, midi: 40 + concertOffset },
                { bar, beat: 2.5, duration: 0.45, midi: 40 + concertOffset },
                { bar, beat: 3, duration: 0.45, midi: 43 + concertOffset },
                { bar, beat: 3.5, duration: 0.45, midi: 40 + concertOffset },
                { bar, beat: 4, duration: 0.9, midi: 38 + concertOffset },
            ];
        }
        return [
            { bar, beat: 1, duration: 1.9, midi: 36 + concertOffset },
            { bar, beat: 3, duration: 1.9, midi: 35 + concertOffset },
        ];
    }

    // Bajo exacto de Do I Wanna Know? (F1=29, G1=31, Bb1=34, C2=36, D2=38)
    if (bassStyle === 'riff_diwk' && density === 'riff_diwk') {
        if (bar % 2 === 1) {
            return [
                { bar, beat: 1, duration: 0.5, midi: 29 + concertOffset },
                { bar, beat: 1.5, duration: 0.5, midi: 31 + concertOffset },
                { bar, beat: 2, duration: 1.0, midi: 34 + concertOffset },
                { bar, beat: 3, duration: 2.0, midi: 31 + concertOffset },
            ];
        }
        return [
            { bar, beat: 1, duration: 0.5, midi: 29 + concertOffset },
            { bar, beat: 1.5, duration: 0.5, midi: 31 + concertOffset },
            { bar, beat: 2, duration: 0.5, midi: 34 + concertOffset },
            { bar, beat: 2.5, duration: 0.5, midi: 36 + concertOffset },
            { bar, beat: 3, duration: 2.0, midi: 38 + concertOffset },
        ];
    }

    const root = (CHORD_ROOT_MIDI[chordName] || 40) + concertOffset;
    const events = [];

    if (bassStyle === 'minimal_stomp' && energy < 0.8) {
        return [{ bar, beat: 1, duration: 1, midi: root }];
    }

    if (bassStyle === 'disco_octave') {
        for (let step = 0; step < beatsPerBar * 2; step++) {
            events.push({ bar, beat: 1 + step * 0.5, duration: 0.45, midi: step % 2 === 0 ? root : root + 12 });
        }
        return events;
    }

    if (bassStyle === 'driving_8th' || energy >= 0.85) {
        for (let step = 0; step < beatsPerBar * 2; step++) {
            const isTurnaround = step === beatsPerBar * 2 - 1 && bar % 4 === 0;
            events.push({ bar, beat: 1 + step * 0.5, duration: 0.48, midi: isTurnaround ? root + 7 : root });
        }
        return events;
    }

    events.push({ bar, beat: 1, duration: 1.5, midi: root });
    events.push({ bar, beat: 2.5, duration: 1.0, midi: root });
    events.push({ bar, beat: 3.5, duration: 0.5, midi: root + 7 });
    if (beatsPerBar >= 4) {
        events.push({ bar, beat: 4, duration: 1.0, midi: root });
    }
    return events;
}

/**
 * Construye un arreglo completo (96–108 compases, ~3 min) para cualquier canción del catálogo.
 *
 * @param {object} song Registro de canción.
 * @returns {object} Objeto sync_notes_json v2 completo.
 */
export function buildFullSongChart(song) {
    const title = song.title || '';
    const level = song.difficulty_level ?? 0;
    const genre = song.genre || 'rock';

    let blueprint = SIGNATURE_BLUEPRINTS[title];
    if (!blueprint) {
        const timeSig = song.time_signature || (title === '2 + 2 = 5' ? '7/8' : (title === 'Nothing Else Matters' ? '6/8' : '4/4'));
        const progByStyle = {
            0: { rock: ['E5', 'G5', 'A5', 'E5'], indie_uk: ['E5', 'A5', 'D5', 'A5'], indie_es: ['Em', 'C', 'G', 'D'] },
            1: { rock: ['G', 'D', 'Em', 'C'], indie_uk: ['Em', 'G', 'D', 'A'], indie_es: ['C', 'G', 'Am', 'F'] },
            2: { rock: ['E5', 'C5', 'G5', 'D5'], indie_uk: ['Bm', 'G', 'D', 'A'], indie_es: ['Am', 'F', 'C', 'G'] },
            3: { rock: ['Am', 'F', 'C', 'G'], indie_uk: ['Cadd9', 'Em', 'Dsus2', 'A'], indie_es: ['F#m', 'D', 'A', 'E'] },
            4: { rock: ['Em', 'C', 'Am', 'B5'], indie_uk: ['Bm', 'F#m', 'G', 'D'], indie_es: ['Am', 'Dm', 'G', 'C'] },
        };
        const verseChords = (progByStyle[level] && progByStyle[level][genre]) || ['Em', 'C', 'G', 'D'];
        const chorusChords = [...verseChords.slice(2), ...verseChords.slice(0, 2)];

        blueprint = {
            timeSignature: timeSig,
            drumStyle: genre === 'rock' ? 'rock_straight' : (genre === 'indie_uk' ? 'indie_disco_4x4' : 'indie_driving_8th'),
            bassStyle: genre === 'indie_uk' ? 'disco_octave' : 'driving_8th',
            hasKeys: genre !== 'rock',
            sections: [
                { id: 'intro', label: 'Intro', bars: 8, chords: verseChords, density: level <= 1 ? 'strum_indie' : 'arpeggio', energy: 0.5 },
                { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: verseChords, density: level === 0 ? 'drive8' : 'strum_indie', energy: 0.68 },
                { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: chorusChords, density: 'power_chorus', energy: 1.0 },
                { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: verseChords, density: 'strum_indie', energy: 0.75 },
                { id: 'chorus2', label: 'Estribillo 2', bars: 12, chords: chorusChords, density: 'power_chorus', energy: 1.0 },
                { id: 'bridge', label: 'Puente / Solo', bars: 16, chords: chorusChords, density: 'drive8', energy: 0.88 },
                { id: 'outro', label: 'Estribillo Final', bars: 16, chords: chorusChords, density: 'power_chorus', energy: 1.0 },
            ],
        };
    }

    const tuningName = song.tuning || 'Standard E';
    const capoFret = Number(song.capo_fret) || 0;
    const tuningOffset = (tuningName === 'Open D' || tuningName === 'Open G') ? 0 : getTuningBaseOffset(tuningName);
    const concertOffset = tuningOffset + capoFret;

    const timeSig = blueprint.timeSignature || song.time_signature || '4/4';
    const beatsPerBar = Number(timeSig.split('/')[0]) || 4;
    const sections = [];
    const barMeta = [];
    const bassEvents = [];
    const keysEvents = [];
    const basic = [];
    const standard = [];
    const full = [];

    let cursorBar = 1;
    blueprint.sections.forEach((sec) => {
        const startBar = cursorBar;
        const endBar = cursorBar + sec.bars - 1;
        sections.push({ id: sec.id, label: sec.label, start_bar: startBar, end_bar: endBar, energy: sec.energy });

        for (let i = 0; i < sec.bars; i++) {
            const barNum = cursorBar + i;
            const chordName = sec.chords[i % sec.chords.length];
            barMeta.push({ bar: barNum, chord: chordName, energy: sec.energy, crash: i === 0, fill: i === sec.bars - 1 });

            bassEvents.push(...buildBarBassEvents(barNum, chordName, blueprint.bassStyle, beatsPerBar, sec.energy, sec.density, concertOffset));

            if (blueprint.hasKeys && sec.energy >= 0.45 && CHORD_KEYS_VOICING[chordName]) {
                keysEvents.push({
                    bar: barNum, beat: 1, duration: beatsPerBar,
                    midis: CHORD_KEYS_VOICING[chordName].map((m) => m + concertOffset),
                    gain: sec.energy >= 0.9 ? 0.18 : 0.11,
                });
            }

            basic.push(...buildBarGuitarEvents(barNum, chordName, sec.density, beatsPerBar, 'basic', i === 0, tuningName));
            standard.push(...buildBarGuitarEvents(barNum, chordName, sec.density, beatsPerBar, 'standard', i === 0, tuningName));
            full.push(...buildBarGuitarEvents(barNum, chordName, sec.density, beatsPerBar, 'full', i === 0, tuningName));
        }
        cursorBar = endBar + 1;
    });

    const totalBars = cursorBar - 1;
    return {
        version: 2,
        time_signature: timeSig,
        count_in_beats: beatsPerBar,
        total_bars: totalBars,
        sections,
        backing: {
            drum_style: blueprint.drumStyle,
            bar_meta: barMeta,
            bass_events: bassEvents,
            keys_events: keysEvents,
        },
        layers: { basic, standard, full },
    };
}
