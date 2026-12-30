/**
 * Bloque EN-1 (5 canciones emblemáticas en inglés · Formato v3 de 16 pasos):
 * 1. Seven Nation Army (The White Stripes)
 * 2. Come As You Are (Nirvana) — preserva 108 compases exactos y afinación D Standard
 * 3. Smells Like Teen Spirit (Nirvana)
 * 4. Wonderwall (Oasis) — Capo Traste 2
 * 5. Creep (Radiohead)
 */

export const EN_BATCH_1 = {
    'Seven Nation Army': {
        drumStyle: 'seven_nation_stomp',
        hasKeys: false,
        drums: {
            verse: {
                kick: [[0, 0.96], [4, 0.92], [8, 0.96], [12, 0.92]],
                tom_floor: [[0, 0.62], [4, 0.56], [8, 0.62], [12, 0.56]],
                hat_closed: [[0, 0.52], [4, 0.48], [8, 0.52], [12, 0.48]],
            },
            build: {
                kick: [[0, 1.0], [4, 0.95], [8, 1.0], [12, 0.95]],
                snare: [[0, 0.62], [4, 0.68], [8, 0.78], [12, 0.88]],
                tom_floor: [[0, 0.72], [2, 0.52], [4, 0.74], [6, 0.56], [8, 0.78], [10, 0.64], [12, 0.82], [14, 0.7]],
            },
            chorus: {
                kick: [[0, 1.0], [4, 0.96], [8, 1.0], [12, 0.96]],
                snare: [[4, 0.96], [12, 0.96]],
                hat_open: [[0, 0.74], [4, 0.7], [8, 0.74], [12, 0.7]],
                hat_closed: [[2, 0.44], [6, 0.44], [10, 0.44], [14, 0.44]],
            },
        },
        bass: {
            riff_sna: {
                kind: 'riff',
                cycleBars: 2,
                events: [
                    [0, 0, 6, 40], [0, 6, 2, 40], [0, 8, 2, 43], [0, 10, 2, 40], [0, 12, 4, 38],
                    [1, 0, 8, 36], [1, 8, 8, 35],
                ],
            },
            drive: {
                kind: 'grid',
                steps: [[0, 2, 0], [2, 2, 0], [4, 2, 0], [6, 2, 0], [8, 2, 0], [10, 2, 0], [12, 2, 0], [14, 2, 0]],
            },
        },
        guitars: {
            riff_sna: {
                kind: 'riff',
                cycleBars: 2,
                events: [
                    [0, 0, 6, [{ string: 5, fret: 7, finger: 1, tech: 'normal' }], 'E5', 'D'],
                    [0, 6, 2, [{ string: 5, fret: 7, finger: 1, tech: 'normal' }], null, 'D'],
                    [0, 8, 2, [{ string: 5, fret: 10, finger: 4, tech: 'normal' }], null, 'D'],
                    [0, 10, 2, [{ string: 5, fret: 7, finger: 1, tech: 'normal' }], null, 'U'],
                    [0, 12, 4, [{ string: 5, fret: 5, finger: 1, tech: 'normal' }], null, 'D'],
                    [1, 0, 8, [{ string: 5, fret: 3, finger: 1, tech: 'normal' }], 'C5', 'D'],
                    [1, 8, 8, [{ string: 5, fret: 2, finger: 1, tech: 'vibrato' }], 'B5', 'D'],
                ],
            },
            chorus_sna: {
                kind: 'power_riff',
                cycleBars: 2,
                steps: [
                    [0, 0, 6, 'normal', 'D', 'E5'],
                    [0, 6, 2, 'normal', 'U', 'E5'],
                    [0, 8, 2, 'normal', 'D', 'G5'],
                    [0, 10, 2, 'normal', 'U', 'E5'],
                    [0, 12, 4, 'normal', 'D', 'D5'],
                    [1, 0, 8, 'normal', 'D', 'C5'],
                    [1, 8, 8, 'normal', 'D', 'B5'],
                ],
            },
            drive: {
                kind: 'strum',
                steps: [
                    [0, 2, 'D', 'pm'], [2, 2, 'D', 'pm'], [4, 2, 'D', 'pm'], [6, 2, 'D', 'pm'],
                    [8, 2, 'D', 'normal'], [10, 2, 'D', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'D', 'normal'],
                ],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [
                    [0, 0, 4, 0], [0, 6, 2, 0], [0, 8, 2, 3], [0, 10, 2, 0], [0, 12, 4, -2],
                    [1, 0, 6, 0], [1, 8, 6, 0],
                ],
            },
            chorus: {
                cycleBars: 2,
                events: [
                    [0, 0, 3, 0, 0.25], [0, 3, 3, 0, 0.24], [0, 6, 2, 3, 0.24], [0, 8, 4, 5, 0.25], [0, 12, 4, 3, 0.24],
                    [1, 0, 6, 0, 0.25], [1, 8, 6, 2, 0.23],
                ],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Riff', bars: 8, chords: ['E5', 'C5'], drums: 'verse', bass: 'riff_sna', guitar: 'riff_sna', melody: 'verse', energy: 0.5 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['E5', 'C5'], drums: 'verse', bass: 'riff_sna', guitar: 'riff_sna', melody: 'verse', energy: 0.65 },
            { id: 'pre1', label: 'Pre-Estribillo', bars: 4, chords: ['G5', 'G5', 'A5', 'A5'], drums: 'build', bass: 'drive', guitar: 'drive', melody: 'chorus', energy: 0.85, isPreChorus: true },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['E5', 'C5'], drums: 'chorus', bass: 'riff_sna', guitar: 'chorus_sna', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['E5', 'C5'], drums: 'verse', bass: 'riff_sna', guitar: 'riff_sna', melody: 'verse', energy: 0.7 },
            { id: 'pre2', label: 'Pre-Estribillo 2', bars: 4, chords: ['G5', 'G5', 'A5', 'A5'], drums: 'build', bass: 'drive', guitar: 'drive', melody: 'chorus', energy: 0.88, isPreChorus: true },
            { id: 'solo', label: 'Solo', bars: 16, chords: ['E5', 'C5'], drums: 'chorus', bass: 'riff_sna', guitar: 'chorus_sna', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'verse3', label: 'Estrofa 3', bars: 12, chords: ['E5', 'C5'], drums: 'verse', bass: 'riff_sna', guitar: 'riff_sna', melody: 'verse', energy: 0.65 },
            { id: 'outro', label: 'Estribillo Final', bars: 12, chords: ['E5', 'C5'], drums: 'chorus', bass: 'riff_sna', guitar: 'chorus_sna', melody: 'chorus', energy: 1.0, isChorus: true },
        ],
    },

    'Come As You Are': {
        drumStyle: 'grunge_heavy',
        hasKeys: false,
        drums: {
            intro: {
                hat_closed: [[0, 0.35], [4, 0.32], [8, 0.35], [12, 0.32]],
            },
            verse: {
                kick: [[0, 0.96], [10, 0.82]],
                snare: [[4, 0.92], [12, 0.92]],
                snare_ghost: [[7, 0.36], [15, 0.40]],
                hat_closed: [[0, 0.72], [2, 0.46], [4, 0.68], [6, 0.44], [8, 0.72], [10, 0.46], [12, 0.68], [14, 0.44]],
            },
            chorus: {
                kick: [[0, 1.0], [6, 0.8], [8, 0.92], [10, 0.84]],
                snare: [[4, 0.98], [12, 0.98]],
                ride: [[0, 0.78], [2, 0.48], [4, 0.72], [6, 0.48], [8, 0.78], [10, 0.48], [12, 0.72], [14, 0.48]],
            },
        },
        bass: {
            riff_caya: {
                kind: 'riff',
                cycleBars: 2,
                events: [
                    [0, 0, 2, 38, { abs: true }], [0, 2, 2, 38, { abs: true }], [0, 4, 2, 39, { abs: true }], [0, 6, 2, 40, { abs: true }],
                    [0, 8, 2, 43, { abs: true }], [0, 10, 2, 40, { abs: true }], [0, 12, 2, 43, { abs: true }], [0, 14, 2, 40, { abs: true }],
                    [1, 0, 2, 40, { abs: true }], [1, 2, 2, 39, { abs: true }], [1, 4, 2, 38, { abs: true }], [1, 6, 2, 33, { abs: true }],
                    [1, 8, 2, 38, { abs: true }], [1, 10, 2, 38, { abs: true }], [1, 12, 2, 33, { abs: true }], [1, 14, 2, 38, { abs: true }],
                ],
            },
            chorus: {
                kind: 'grid',
                steps: [[0, 4, 0], [4, 2, 0], [6, 2, 0], [8, 4, 0], [12, 2, 7], [14, 2, 0, { muted: true }]],
            },
        },
        guitars: {
            riff_caya: {
                kind: 'riff',
                cycleBars: 2,
                events: [
                    [0, 0, 2, [{ string: 6, fret: 0, finger: 0, tech: 'normal' }], 'Em', 'D'],
                    [0, 2, 2, [{ string: 6, fret: 0, finger: 0, tech: 'normal' }], null, 'D'],
                    [0, 4, 2, [{ string: 6, fret: 1, finger: 1, tech: 'normal' }], null, 'D'],
                    [0, 6, 2, [{ string: 6, fret: 2, finger: 2, tech: 'normal' }], null, 'D'],
                    [0, 8, 2, [{ string: 5, fret: 0, finger: 0, tech: 'normal' }], null, 'D'],
                    [0, 10, 2, [{ string: 6, fret: 2, finger: 2, tech: 'normal' }], null, 'U'],
                    [0, 12, 2, [{ string: 5, fret: 0, finger: 0, tech: 'normal' }], null, 'D'],
                    [0, 14, 2, [{ string: 6, fret: 2, finger: 2, tech: 'normal' }], null, 'U'],
                    [1, 0, 2, [{ string: 6, fret: 2, finger: 2, tech: 'normal' }], 'D', 'D'],
                    [1, 2, 2, [{ string: 6, fret: 1, finger: 1, tech: 'normal' }], null, 'D'],
                    [1, 4, 2, [{ string: 6, fret: 0, finger: 0, tech: 'normal' }], null, 'D'],
                    [1, 6, 2, [{ string: 5, fret: 2, finger: 2, tech: 'normal' }], null, 'U'],
                    [1, 8, 2, [{ string: 6, fret: 0, finger: 0, tech: 'normal' }], null, 'D'],
                    [1, 10, 2, [{ string: 6, fret: 0, finger: 0, tech: 'normal' }], null, 'D'],
                    [1, 12, 2, [{ string: 5, fret: 2, finger: 2, tech: 'normal' }], null, 'U'],
                    [1, 14, 2, [{ string: 6, fret: 0, finger: 0, tech: 'normal' }], null, 'D'],
                ],
            },
            chorus: {
                kind: 'strum',
                steps: [
                    [0, 4, 'D', 'normal'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'normal'],
                    [8, 2, 'D', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal'],
                ],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [
                    [0, 0, 3, 0], [0, 4, 3, 3], [0, 8, 4, 5], [0, 12, 4, 3],
                    [1, 0, 4, 2], [1, 6, 4, 0], [1, 12, 4, 3],
                ],
            },
            chorus: {
                cycleBars: 2,
                events: [
                    [0, 0, 6, 0, 0.25], [0, 8, 6, 3, 0.24],
                    [1, 0, 6, 5, 0.25], [1, 8, 6, 3, 0.23],
                ],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Riff Limpio', bars: 8, chords: ['Em', 'D', 'Em', 'D'], drums: 'intro', bass: 'riff_caya', guitar: 'riff_caya', melody: 'verse', energy: 0.4, noFill: true },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Em', 'D', 'Em', 'D'], drums: 'verse', bass: 'riff_caya', guitar: 'riff_caya', melody: 'verse', energy: 0.65 },
            { id: 'pre1', label: 'Pre-Estribillo', bars: 8, chords: ['Em', 'D', 'Em', 'D'], drums: 'verse', bass: 'riff_caya', guitar: 'riff_caya', melody: 'verse', energy: 0.8, isPreChorus: true },
            { id: 'chorus1', label: 'Estribillo (Memoria)', bars: 12, chords: ['Am', 'C', 'Am', 'C'], drums: 'chorus', bass: 'chorus', guitar: 'chorus', melody: 'chorus', energy: 0.98, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Em', 'D', 'Em', 'D'], drums: 'verse', bass: 'riff_caya', guitar: 'riff_caya', melody: 'verse', energy: 0.7 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 12, chords: ['Am', 'C', 'Am', 'C'], drums: 'chorus', bass: 'chorus', guitar: 'chorus', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'solo', label: 'Solo sobre Riff', bars: 16, chords: ['Em', 'D', 'Em', 'D'], drums: 'chorus', bass: 'riff_caya', guitar: 'riff_caya', melody: 'chorus', energy: 0.92, isChorus: true },
            { id: 'outro', label: 'Outro (Memoria)', bars: 20, chords: ['Am', 'C', 'Em', 'D'], drums: 'chorus', bass: 'chorus', guitar: 'chorus', melody: 'chorus', energy: 1.0, isChorus: true },
        ],
    },

    'Smells Like Teen Spirit': {
        drumStyle: 'grunge_heavy',
        hasKeys: false,
        drums: {
            verse: {
                kick: [[0, 0.86], [8, 0.82]],
                snare: [[4, 0.86], [12, 0.86]],
                hat_closed: [[0, 0.62], [4, 0.56], [8, 0.62], [12, 0.56]],
            },
            pre: {
                kick: [[0, 0.95], [6, 0.75], [8, 0.95], [14, 0.75]],
                snare: [[4, 0.92], [12, 0.92]],
                hat_closed: [[0, 0.74], [2, 0.45], [4, 0.70], [6, 0.45], [8, 0.74], [10, 0.45], [12, 0.70], [14, 0.45]],
            },
            chorus: {
                kick: [[0, 1.0], [3, 0.74], [6, 0.82], [8, 0.96], [11, 0.76]],
                snare: [[4, 1.0], [12, 1.0]],
                hat_open: [[0, 0.8], [2, 0.56], [4, 0.74], [6, 0.56], [8, 0.8], [10, 0.56], [12, 0.74], [14, 0.56]],
            },
        },
        bass: {
            verse: {
                kind: 'grid',
                steps: [[0, 6, 0], [8, 6, 0]],
            },
            drive: {
                kind: 'grid',
                steps: [[0, 2, 0], [2, 1, 0], [3, 2, 0], [8, 2, 0], [10, 2, 0], [12, 2, 0, { muted: true }], [14, 2, 0]],
            },
        },
        guitars: {
            riff_slts: {
                kind: 'power_riff',
                cycleBars: 1,
                steps: [
                    [0, 0, 2, 'normal', 'D'],
                    [0, 2, 1, 'normal', 'U'],
                    [0, 3, 2, 'normal', 'D'],
                    [0, 5, 1, 'pm', 'U'],
                    [0, 6, 1, 'pm', 'D'],
                    [0, 7, 1, 'pm', 'U'],
                    [0, 8, 2, 'normal', 'D'],
                    [0, 10, 2, 'normal', 'U'],
                    [0, 12, 1, 'pm', 'D'],
                    [0, 13, 1, 'pm', 'U'],
                    [0, 14, 2, 'normal', 'D'],
                ],
            },
            sparse: {
                kind: 'strum',
                steps: [[0, 6, 'D', 'normal'], [8, 6, 'U', 'normal']],
            },
            drive: {
                kind: 'strum',
                steps: [[0, 2, 'D', 'pm'], [2, 2, 'U', 'pm'], [4, 2, 'D', 'pm'], [6, 2, 'U', 'pm'], [8, 2, 'D', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [
                    [0, 0, 3, 0], [0, 4, 2, 0], [0, 6, 3, 3], [0, 12, 4, 0],
                    [1, 0, 4, 0], [1, 8, 4, 3],
                ],
            },
            chorus: {
                cycleBars: 2,
                events: [
                    [0, 0, 2, 7, 0.25], [0, 2, 2, 7, 0.24], [0, 4, 2, 5, 0.24], [0, 6, 2, 3, 0.24], [0, 8, 6, 0, 0.25],
                    [1, 0, 2, 7, 0.25], [1, 2, 2, 7, 0.24], [1, 4, 2, 5, 0.24], [1, 6, 2, 3, 0.24], [1, 8, 6, 0, 0.25],
                ],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Riff Chicka-Chicka', bars: 12, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], drums: 'chorus', bass: 'drive', guitar: 'riff_slts', melody: 'chorus', energy: 0.95, isChorus: true },
            { id: 'verse1', label: 'Estrofa Contenida', bars: 16, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], drums: 'verse', bass: 'verse', guitar: 'sparse', melody: 'verse', energy: 0.45 },
            { id: 'pre1', label: 'Pre-Estribillo (Hello)', bars: 8, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], drums: 'pre', bass: 'drive', guitar: 'drive', melody: 'verse', energy: 0.78, isPreChorus: true },
            { id: 'chorus1', label: 'Estribillo Explosivo', bars: 16, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], drums: 'chorus', bass: 'drive', guitar: 'riff_slts', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], drums: 'verse', bass: 'verse', guitar: 'sparse', melody: 'verse', energy: 0.48 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 16, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], drums: 'chorus', bass: 'drive', guitar: 'riff_slts', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'solo', label: 'Solo / Final', bars: 16, chords: ['F5', 'Bb5', 'Ab5', 'Db5'], drums: 'chorus', bass: 'drive', guitar: 'riff_slts', melody: 'chorus', energy: 1.0, isChorus: true },
        ],
    },

    'Wonderwall': {
        drumStyle: 'britpop_shuffle',
        hasKeys: true,
        drums: {
            intro: {
                hat_closed: [[0, 0.36], [4, 0.32], [8, 0.36], [12, 0.32]],
            },
            verse: {
                kick: [[0, 0.92], [6, 0.68], [10, 0.76]],
                snare: [[4, 0.88], [12, 0.88]],
                snare_ghost: [[7, 0.38], [14, 0.36]],
                hat_closed: [[0, 0.72], [2, 0.42], [4, 0.66], [6, 0.42], [8, 0.72], [10, 0.42], [12, 0.66], [14, 0.42]],
            },
            chorus: {
                kick: [[0, 0.98], [6, 0.76], [8, 0.86], [10, 0.78]],
                snare: [[4, 0.95], [12, 0.95]],
                ride: [[0, 0.74], [2, 0.46], [4, 0.70], [6, 0.46], [8, 0.74], [10, 0.46], [12, 0.70], [14, 0.46]],
            },
        },
        bass: {
            groove: {
                kind: 'grid',
                steps: [[0, 6, 0], [6, 4, 0], [10, 4, 7], [14, 2, 0, { muted: true }]],
            },
        },
        guitars: {
            wonder_strum: {
                kind: 'strum',
                steps: [
                    [0, 4, 'D', 'normal'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'normal'],
                    [8, 1, 'D', 'normal'], [9, 1, 'U', 'normal'], [10, 2, 'U', 'normal'],
                    [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal'],
                ],
            },
            soft: {
                kind: 'strum',
                steps: [[0, 6, 'D', 'normal'], [6, 2, 'U', 'normal'], [10, 2, 'U', 'normal'], [12, 4, 'D', 'normal']],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [
                    [0, 0, 2, 3], [0, 2, 2, 3], [0, 4, 4, 0], [0, 8, 2, 3], [0, 10, 4, 7],
                    [1, 0, 4, 5], [1, 4, 4, 3], [1, 8, 6, 0],
                ],
            },
            chorus: {
                cycleBars: 2,
                events: [
                    [0, 0, 6, 7, 0.25], [0, 6, 2, 5, 0.24], [0, 8, 6, 3, 0.24],
                    [1, 0, 6, 7, 0.25], [1, 8, 6, 3, 0.23],
                ],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Acústico/Indie', bars: 8, chords: ['Em7', 'G', 'Dsus4', 'A7sus4'], drums: 'intro', bass: 'groove', guitar: 'soft', melody: 'verse', energy: 0.45, noFill: true },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Em7', 'G', 'Dsus4', 'A7sus4'], drums: 'verse', bass: 'groove', guitar: 'wonder_strum', melody: 'verse', energy: 0.68 },
            { id: 'pre1', label: 'Pre-Estribillo 1', bars: 8, chords: ['Cadd9', 'D', 'Em7', 'G'], drums: 'verse', bass: 'groove', guitar: 'wonder_strum', melody: 'verse', energy: 0.82, isPreChorus: true },
            { id: 'chorus1', label: 'Estribillo 1 (Maybe)', bars: 12, chords: ['Cadd9', 'Em7', 'G', 'Em7'], drums: 'chorus', bass: 'groove', guitar: 'wonder_strum', melody: 'chorus', energy: 0.98, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Em7', 'G', 'Dsus4', 'A7sus4'], drums: 'verse', bass: 'groove', guitar: 'wonder_strum', melody: 'verse', energy: 0.72 },
            { id: 'pre2', label: 'Pre-Estribillo 2', bars: 8, chords: ['Cadd9', 'D', 'Em7', 'G'], drums: 'verse', bass: 'groove', guitar: 'wonder_strum', melody: 'verse', energy: 0.85, isPreChorus: true },
            { id: 'chorus2', label: 'Estribillo 2', bars: 16, chords: ['Cadd9', 'Em7', 'G', 'Em7'], drums: 'chorus', bass: 'groove', guitar: 'wonder_strum', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'outro', label: 'Outro', bars: 12, chords: ['Cadd9', 'Em7', 'G', 'Em7'], drums: 'verse', bass: 'groove', guitar: 'soft', melody: 'chorus', energy: 0.74 },
        ],
    },

    'Creep': {
        drumStyle: 'britpop_shuffle',
        hasKeys: true,
        drums: {
            clean: {
                kick: [[0, 0.88], [10, 0.70]],
                snare: [[4, 0.84], [12, 0.84]],
                hat_closed: [[0, 0.68], [2, 0.42], [4, 0.64], [6, 0.42], [8, 0.68], [10, 0.42], [12, 0.64], [14, 0.42]],
            },
            chorus: {
                kick: [[0, 1.0], [6, 0.78], [8, 0.92], [10, 0.80]],
                snare: [[4, 0.98], [12, 0.98]],
                hat_open: [[0, 0.78], [2, 0.50], [4, 0.72], [6, 0.50], [8, 0.78], [10, 0.50], [12, 0.72], [14, 0.50]],
            },
        },
        bass: {
            steady: {
                kind: 'grid',
                steps: [[0, 2, 0], [2, 2, 0], [4, 2, 0], [6, 2, 0], [8, 2, 0], [10, 2, 0], [12, 2, 0], [14, 2, 0]],
            },
        },
        guitars: {
            arp: {
                kind: 'arp',
                steps: [[0, 2, 0], [2, 2, 1], [4, 2, 2], [6, 2, 3], [8, 2, 4], [10, 2, 3], [12, 2, 2], [14, 2, 1]],
            },
            creep_chorus: {
                kind: 'strum',
                steps: [
                    [0, 2, 'D', 'normal'], [2, 2, 'U', 'normal'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'normal'],
                    [8, 2, 'D', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'pm'], [14, 2, 'D', 'pm'],
                ],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [
                    [0, 0, 6, 4], [0, 8, 2, 2], [0, 10, 6, 0],
                    [1, 0, 6, 4], [1, 8, 6, 2],
                ],
            },
            chorus: {
                cycleBars: 2,
                events: [
                    [0, 0, 4, 7, 0.26], [0, 4, 4, 9, 0.26], [0, 8, 8, 7, 0.25],
                    [1, 0, 4, 7, 0.25], [1, 4, 4, 4, 0.24], [1, 8, 8, 0, 0.24],
                ],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Limpio', bars: 8, chords: ['G', 'B', 'C', 'Cm'], drums: 'clean', bass: 'steady', guitar: 'arp', melody: 'verse', energy: 0.48 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['G', 'B', 'C', 'Cm'], drums: 'clean', bass: 'steady', guitar: 'arp', melody: 'verse', energy: 0.65 },
            { id: 'chorus1', label: 'Estribillo Explosivo (Ka-Chunk)', bars: 12, chords: ['G', 'B', 'C', 'Cm'], drums: 'chorus', bass: 'steady', guitar: 'creep_chorus', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['G', 'B', 'C', 'Cm'], drums: 'clean', bass: 'steady', guitar: 'arp', melody: 'verse', energy: 0.7 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 12, chords: ['G', 'B', 'C', 'Cm'], drums: 'chorus', bass: 'steady', guitar: 'creep_chorus', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'bridge', label: 'Puente (Run)', bars: 16, chords: ['G', 'B', 'C', 'Cm'], drums: 'chorus', bass: 'steady', guitar: 'creep_chorus', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'outro', label: 'Outro Limpio', bars: 8, chords: ['G', 'B', 'C', 'Cm'], drums: 'clean', bass: 'steady', guitar: 'arp', melody: 'verse', energy: 0.5 },
        ],
    },
};
