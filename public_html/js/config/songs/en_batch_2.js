/**
 * Bloque EN-2 (5 canciones emblemáticas en inglés · Formato v3 de 16 pasos):
 * 6. Do I Wanna Know? (Arctic Monkeys)
 * 7. Take Me Out (Franz Ferdinand)
 * 8. Last Nite (The Strokes)
 * 9. Californication (Red Hot Chili Peppers)
 * 10. Back in Black (AC/DC)
 */

export const EN_BATCH_2 = {
    'Do I Wanna Know?': {
        drumStyle: 'stoner_halftime',
        hasKeys: false,
        drums: {
            intro: {
                kick: [[0, 0.98], [6, 0.84], [10, 0.82]],
                clap: [[8, 0.85]],
            },
            verse: {
                kick: [[0, 1.0], [6, 0.86], [10, 0.84]],
                snare: [[8, 1.0]],
                hat_closed: [[0, 0.7], [4, 0.58], [8, 0.7], [12, 0.58]],
            },
            chorus: {
                kick: [[0, 1.0], [6, 0.88], [8, 0.72], [10, 0.88]],
                snare: [[8, 1.0]],
                hat_open: [[0, 0.74], [4, 0.68], [8, 0.74], [12, 0.68]],
                hat_closed: [[2, 0.42], [6, 0.42], [10, 0.42], [14, 0.42]],
            },
        },
        bass: {
            riff_diwk: {
                kind: 'riff',
                cycleBars: 2,
                events: [
                    [0, 0, 2, 29, { abs: true }], [0, 2, 2, 31, { abs: true }], [0, 4, 4, 34, { abs: true }], [0, 8, 8, 31, { abs: true }],
                    [1, 0, 2, 29, { abs: true }], [1, 2, 2, 31, { abs: true }], [1, 4, 2, 34, { abs: true }], [1, 6, 2, 36, { abs: true }], [1, 8, 8, 38, { abs: true }],
                ],
            },
            chorus: {
                kind: 'grid',
                steps: [[0, 6, 0], [6, 2, 0], [8, 4, 0], [12, 4, 7]],
            },
        },
        guitars: {
            riff_diwk: {
                kind: 'riff',
                cycleBars: 2,
                events: [
                    [0, 0, 2, [{ string: 6, fret: 1, finger: 1, tech: 'normal' }], 'Gm', 'D'],
                    [0, 2, 2, [{ string: 6, fret: 3, finger: 3, tech: 'ho' }], null, 'D'],
                    [0, 4, 4, [{ string: 5, fret: 1, finger: 1, tech: 'normal' }], null, 'D'],
                    [0, 8, 8, [{ string: 6, fret: 3, finger: 3, tech: 'vibrato' }], null, 'D'],
                    [1, 0, 2, [{ string: 6, fret: 1, finger: 1, tech: 'normal' }], null, 'D'],
                    [1, 2, 2, [{ string: 6, fret: 3, finger: 3, tech: 'normal' }], null, 'D'],
                    [1, 4, 2, [{ string: 5, fret: 1, finger: 1, tech: 'normal' }], null, 'D'],
                    [1, 6, 2, [{ string: 5, fret: 3, finger: 3, tech: 'slide_up' }], null, 'D'],
                    [1, 8, 8, [{ string: 5, fret: 5, finger: 3, tech: 'vibrato' }], null, 'D'],
                ],
            },
            chorus: {
                kind: 'strum',
                steps: [[0, 6, 'D', 'normal'], [6, 2, 'U', 'normal'], [8, 4, 'D', 'normal'], [12, 2, 'D', 'pm'], [14, 2, 'U', 'normal']],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [[0, 0, 3, 0], [0, 4, 3, 3], [0, 8, 6, 5], [1, 0, 4, 3], [1, 8, 6, 0]],
            },
            chorus: {
                cycleBars: 2,
                events: [[0, 0, 2, 7, 0.25], [0, 2, 2, 5, 0.24], [0, 4, 4, 3, 0.24], [0, 8, 6, 0, 0.25], [1, 0, 4, 7, 0.25], [1, 8, 6, 3, 0.24]],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Bombo + Riff', bars: 8, chords: ['Gm', 'Eb', 'Cm', 'D'], drums: 'intro', bass: 'riff_diwk', guitar: 'riff_diwk', melody: 'verse', energy: 0.55 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Gm', 'Eb', 'Cm', 'D'], drums: 'verse', bass: 'riff_diwk', guitar: 'riff_diwk', melody: 'verse', energy: 0.75 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['Eb', 'Cm', 'Gm', 'D'], drums: 'chorus', bass: 'chorus', guitar: 'chorus', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Gm', 'Eb', 'Cm', 'D'], drums: 'verse', bass: 'riff_diwk', guitar: 'riff_diwk', melody: 'verse', energy: 0.8 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 12, chords: ['Eb', 'Cm', 'Gm', 'D'], drums: 'chorus', bass: 'chorus', guitar: 'chorus', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'outro', label: 'Clímax Final', bars: 16, chords: ['Eb', 'Cm', 'Gm', 'D'], drums: 'chorus', bass: 'chorus', guitar: 'chorus', melody: 'chorus', energy: 1.0, isChorus: true },
        ],
    },

    'Take Me Out': {
        drumStyle: 'indie_disco_4x4',
        hasKeys: false,
        drums: {
            intro: {
                kick: [[0, 0.9], [4, 0.9], [8, 0.9], [12, 0.9]],
                hat_closed: [[0, 0.65], [2, 0.5], [4, 0.65], [6, 0.5], [8, 0.65], [10, 0.5], [12, 0.65], [14, 0.5]],
            },
            disco: {
                kick: [[0, 0.98], [4, 0.96], [8, 0.98], [12, 0.96]],
                snare: [[4, 0.94], [12, 0.94]],
                hat_closed: [[0, 0.68], [4, 0.66], [8, 0.68], [12, 0.66]],
                hat_open: [[2, 0.68], [6, 0.68], [10, 0.68], [14, 0.68]],
            },
        },
        bass: {
            octave: {
                kind: 'grid',
                steps: [[0, 2, 0], [2, 2, 12], [4, 2, 0], [6, 2, 12], [8, 2, 0], [10, 2, 12], [12, 2, 0], [14, 2, 12, { muted: true }]],
            },
        },
        guitars: {
            choppy: {
                kind: 'strum',
                steps: [[0, 2, 'D', 'normal'], [2, 2, 'U', 'pm'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'normal'], [8, 2, 'D', 'pm'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'pm']],
            },
            riff_chorus: {
                kind: 'strum',
                steps: [[0, 2, 'D', 'normal'], [2, 2, 'D', 'normal'], [4, 2, 'U', 'normal'], [6, 2, 'D', 'normal'], [8, 2, 'D', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [[0, 0, 2, 0], [0, 2, 2, 0], [0, 4, 2, 3], [0, 6, 2, 0], [0, 8, 4, 7], [1, 0, 4, 3], [1, 8, 4, 0]],
            },
            chorus: {
                cycleBars: 2,
                events: [[0, 0, 2, 7, 0.25], [0, 2, 2, 7, 0.25], [0, 4, 4, 3, 0.24], [0, 8, 4, 0, 0.25], [1, 0, 4, 7, 0.25], [1, 8, 6, 3, 0.24]],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Rápido', bars: 8, chords: ['Em', 'Am', 'D', 'G'], drums: 'intro', bass: 'octave', guitar: 'choppy', melody: 'verse', energy: 0.7 },
            { id: 'verse1', label: 'Estrofa Disco-Indie', bars: 16, chords: ['Em', 'Am', 'Bm', 'Em'], drums: 'disco', bass: 'octave', guitar: 'choppy', melody: 'verse', energy: 0.85 },
            { id: 'chorus1', label: 'Estribillo Riff (Take Me Out)', bars: 12, chords: ['Em', 'C', 'G', 'D'], drums: 'disco', bass: 'octave', guitar: 'riff_chorus', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Em', 'Am', 'Bm', 'Em'], drums: 'disco', bass: 'octave', guitar: 'choppy', melody: 'verse', energy: 0.88 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 16, chords: ['Em', 'C', 'G', 'D'], drums: 'disco', bass: 'octave', guitar: 'riff_chorus', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'outro', label: 'Final', bars: 12, chords: ['Em', 'C', 'G', 'Em'], drums: 'disco', bass: 'octave', guitar: 'riff_chorus', melody: 'chorus', energy: 1.0, isChorus: true },
        ],
    },

    'Last Nite': {
        drumStyle: 'rock_straight',
        hasKeys: false,
        drums: {
            garage: {
                kick: [[0, 0.96], [6, 0.72], [8, 0.90], [10, 0.76]],
                snare: [[4, 0.95], [12, 0.95]],
                hat_closed: [[0, 0.74], [2, 0.48], [4, 0.70], [6, 0.48], [8, 0.74], [10, 0.48], [12, 0.70], [14, 0.48]],
            },
            chorus: {
                kick: [[0, 1.0], [6, 0.8], [8, 0.96], [10, 0.8]],
                snare: [[4, 0.98], [12, 0.98]],
                hat_open: [[0, 0.76], [2, 0.52], [4, 0.72], [6, 0.52], [8, 0.76], [10, 0.52], [12, 0.72], [14, 0.52]],
            },
        },
        bass: {
            bouncy: {
                kind: 'grid',
                steps: [[0, 2, 0], [2, 2, 0], [4, 2, 0], [6, 2, 0], [8, 2, 0], [10, 2, 0], [12, 2, 7], [14, 2, 0, { muted: true }]],
            },
        },
        guitars: {
            intro_stabs: {
                kind: 'strum',
                steps: [[0, 2, 'D', 'normal'], [3, 1, 'U', 'normal'], [6, 2, 'D', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal']],
            },
            chorus: {
                kind: 'strum',
                steps: [[0, 2, 'D', 'normal'], [2, 2, 'U', 'normal'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'normal'], [8, 2, 'D', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [[0, 0, 2, 0], [0, 2, 2, 4], [0, 4, 2, 7], [0, 8, 4, 4], [1, 0, 4, 7], [1, 8, 6, 4]],
            },
            chorus: {
                cycleBars: 2,
                events: [[0, 0, 3, 7, 0.25], [0, 3, 3, 7, 0.25], [0, 6, 3, 5, 0.24], [0, 10, 6, 0, 0.25], [1, 0, 4, 4, 0.24], [1, 8, 6, 7, 0.24]],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Garage Strokes', bars: 8, chords: ['C', 'C', 'Dm', 'G'], drums: 'garage', bass: 'bouncy', guitar: 'intro_stabs', melody: 'verse', energy: 0.78 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['C', 'Dm', 'G', 'C'], drums: 'garage', bass: 'bouncy', guitar: 'intro_stabs', melody: 'verse', energy: 0.82 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['F', 'G', 'C', 'Am'], drums: 'chorus', bass: 'bouncy', guitar: 'chorus', melody: 'chorus', energy: 0.98, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['C', 'Dm', 'G', 'C'], drums: 'garage', bass: 'bouncy', guitar: 'intro_stabs', melody: 'verse', energy: 0.85 },
            { id: 'solo', label: 'Solo Garage', bars: 16, chords: ['F', 'G', 'C', 'Am'], drums: 'chorus', bass: 'bouncy', guitar: 'chorus', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'outro', label: 'Final', bars: 12, chords: ['C', 'Dm', 'G', 'C'], drums: 'chorus', bass: 'bouncy', guitar: 'chorus', melody: 'chorus', energy: 1.0, isChorus: true },
        ],
    },

    'Californication': {
        drumStyle: 'rock_straight',
        hasKeys: false,
        drums: {
            verse: {
                kick: [[0, 0.92], [10, 0.76]],
                snare: [[4, 0.90], [12, 0.90]],
                snare_ghost: [[7, 0.36], [15, 0.38]],
                hat_closed: [[0, 0.70], [2, 0.44], [4, 0.66], [6, 0.44], [8, 0.70], [10, 0.44], [12, 0.66], [14, 0.44]],
            },
            chorus: {
                kick: [[0, 0.98], [6, 0.78], [8, 0.92], [10, 0.78]],
                snare: [[4, 0.96], [12, 0.96]],
                ride: [[0, 0.76], [2, 0.48], [4, 0.72], [6, 0.48], [8, 0.76], [10, 0.48], [12, 0.72], [14, 0.48]],
            },
        },
        bass: {
            flea: {
                kind: 'grid',
                steps: [[0, 6, 0], [6, 2, 7], [8, 4, 0], [12, 2, 3], [14, 2, 0, { muted: true }]],
            },
        },
        guitars: {
            arp_cali: {
                kind: 'arp',
                steps: [[0, 2, 0], [2, 2, 1], [4, 2, 2], [6, 2, 3], [8, 2, 2], [10, 2, 3], [12, 2, 1], [14, 2, 2]],
            },
            chorus_strum: {
                kind: 'strum',
                steps: [[0, 4, 'D', 'normal'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'normal'], [8, 2, 'D', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [[0, 0, 3, 0], [0, 3, 3, 3], [0, 6, 4, 7], [0, 12, 4, 5], [1, 0, 4, 3], [1, 8, 6, 0]],
            },
            chorus: {
                cycleBars: 2,
                events: [[0, 0, 4, 7, 0.25], [0, 4, 4, 4, 0.24], [0, 8, 6, 0, 0.25], [1, 0, 4, 7, 0.24], [1, 8, 6, 4, 0.23]],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Arpegio RHCP', bars: 8, chords: ['Am', 'F', 'Am', 'F'], drums: 'verse', bass: 'flea', guitar: 'arp_cali', melody: 'verse', energy: 0.5 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Am', 'F', 'Am', 'F'], drums: 'verse', bass: 'flea', guitar: 'arp_cali', melody: 'verse', energy: 0.7 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['C', 'G', 'Dm', 'Am'], drums: 'chorus', bass: 'flea', guitar: 'chorus_strum', melody: 'chorus', energy: 0.96, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Am', 'F', 'Am', 'F'], drums: 'verse', bass: 'flea', guitar: 'arp_cali', melody: 'verse', energy: 0.75 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 12, chords: ['C', 'G', 'Dm', 'Am'], drums: 'chorus', bass: 'flea', guitar: 'chorus_strum', melody: 'chorus', energy: 0.98, isChorus: true },
            { id: 'solo', label: 'Solo Melódico', bars: 16, chords: ['F#m', 'D', 'F#m', 'D'], drums: 'chorus', bass: 'flea', guitar: 'arp_cali', melody: 'chorus', energy: 0.90, isChorus: true },
            { id: 'outro', label: 'Estribillo Final', bars: 16, chords: ['C', 'G', 'Dm', 'Am'], drums: 'chorus', bass: 'flea', guitar: 'chorus_strum', melody: 'chorus', energy: 1.0, isChorus: true },
        ],
    },

    'Back in Black': {
        drumStyle: 'hard_rock_pocket',
        hasKeys: false,
        drums: {
            pocket: {
                kick: [[0, 1.0], [8, 0.96]],
                snare: [[4, 0.98], [12, 0.98]],
                hat_closed: [[0, 0.78], [2, 0.48], [4, 0.74], [6, 0.48], [8, 0.78], [10, 0.48], [12, 0.74], [14, 0.48]],
            },
            chorus: {
                kick: [[0, 1.0], [6, 0.74], [8, 0.98]],
                snare: [[4, 1.0], [12, 1.0]],
                hat_open: [[0, 0.8], [4, 0.74], [8, 0.8], [12, 0.74]],
                hat_closed: [[2, 0.48], [6, 0.48], [10, 0.48], [14, 0.48]],
            },
        },
        bass: {
            acdc: {
                kind: 'grid',
                steps: [[0, 2, 0], [4, 2, 0], [6, 2, 0], [8, 2, 0], [10, 2, 0], [12, 2, 0], [14, 2, 7]],
            },
        },
        guitars: {
            acdc_riff: {
                kind: 'strum',
                steps: [[0, 3, 'D', 'normal'], [4, 2, 'D', 'normal'], [6, 1, 'U', 'normal'], [7, 1, 'D', 'normal'], [10, 2, 'D', 'normal'], [12, 2, 'U', 'normal']],
            },
            chorus: {
                kind: 'strum',
                steps: [[0, 2, 'D', 'normal'], [2, 2, 'D', 'pm'], [4, 2, 'D', 'normal'], [6, 2, 'D', 'pm'], [8, 2, 'D', 'normal'], [10, 2, 'D', 'pm'], [12, 4, 'D', 'normal']],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [[0, 0, 2, 0], [0, 4, 2, 3], [0, 8, 2, 5], [0, 10, 4, 3], [1, 0, 4, 0], [1, 8, 6, 3]],
            },
            chorus: {
                cycleBars: 2,
                events: [[0, 0, 3, 7, 0.25], [0, 3, 3, 5, 0.25], [0, 6, 3, 3, 0.24], [0, 10, 6, 0, 0.25], [1, 0, 4, 7, 0.25], [1, 8, 6, 0, 0.24]],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Riff AC/DC', bars: 8, chords: ['E5', 'D', 'A', 'E5'], drums: 'pocket', bass: 'acdc', guitar: 'acdc_riff', melody: 'verse', energy: 0.9, isChorus: true },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['E5', 'D', 'A', 'E5'], drums: 'pocket', bass: 'acdc', guitar: 'acdc_riff', melody: 'verse', energy: 0.8 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['A5', 'E5', 'B5', 'A5'], drums: 'chorus', bass: 'acdc', guitar: 'chorus', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['E5', 'D', 'A', 'E5'], drums: 'pocket', bass: 'acdc', guitar: 'acdc_riff', melody: 'verse', energy: 0.84 },
            { id: 'chorus2', label: 'Estribillo 2', bars: 12, chords: ['A5', 'E5', 'B5', 'A5'], drums: 'chorus', bass: 'acdc', guitar: 'chorus', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'solo', label: 'Solo Rock', bars: 20, chords: ['E5', 'D', 'A', 'E5'], drums: 'chorus', bass: 'acdc', guitar: 'chorus', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'outro', label: 'Outro', bars: 12, chords: ['A5', 'E5', 'B5', 'E5'], drums: 'chorus', bass: 'acdc', guitar: 'chorus', melody: 'chorus', energy: 1.0, isChorus: true },
        ],
    },
};
