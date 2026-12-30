/**
 * Bloque ES-1 (5 canciones emblemáticas Indie/Rock Español · Formato v3 de 16 pasos):
 * 11. Copenhague (Vetusta Morla)
 * 12. La Mujer de Verde (Izal)
 * 13. Supersubmarina (Supersubmarina)
 * 14. Bienvenidos al Temporal (Robe)
 * 15. Los Perros (Arde Bogotá)
 */

export const ES_BATCH_1 = {
    'Copenhague (Intro/Base)': {
        drumStyle: 'indie_driving_8th',
        hasKeys: true,
        drums: {
            intro: {
                hat_closed: [[0, 0.45], [4, 0.4], [8, 0.45], [12, 0.4]],
            },
            verse: {
                kick: [[0, 0.92], [6, 0.68], [8, 0.88], [14, 0.62]],
                snare: [[4, 0.88], [12, 0.88]],
                snare_ghost: [[7, 0.35], [15, 0.38]],
                hat_closed: [[0, 0.70], [2, 0.45], [4, 0.66], [6, 0.45], [8, 0.70], [10, 0.45], [12, 0.66], [14, 0.45]],
            },
            chorus: {
                kick: [[0, 0.98], [6, 0.78], [8, 0.94], [10, 0.76]],
                snare: [[4, 0.96], [12, 0.96]],
                ride: [[0, 0.78], [2, 0.5], [4, 0.72], [6, 0.5], [8, 0.78], [10, 0.5], [12, 0.72], [14, 0.5]],
            },
        },
        bass: {
            pulse: {
                kind: 'grid',
                steps: [[0, 4, 0], [4, 2, 0], [6, 2, 7], [8, 4, 0], [12, 2, 0], [14, 2, 0, { muted: true }]],
            },
        },
        guitars: {
            arp: {
                kind: 'arp',
                steps: [[0, 2, 0], [2, 2, 2], [4, 2, 3], [6, 2, 4], [8, 2, 3], [10, 2, 2], [12, 2, 1], [14, 2, 2]],
            },
            anthem: {
                kind: 'strum',
                steps: [[0, 4, 'D', 'normal'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'normal'], [8, 2, 'D', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
            drive: {
                kind: 'strum',
                steps: [[0, 2, 'D', 'pm'], [2, 2, 'D', 'pm'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'pm'], [8, 2, 'D', 'pm'], [10, 2, 'D', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [[0, 0, 4, 0], [0, 4, 2, 2], [0, 6, 2, 3], [0, 8, 6, 7], [1, 0, 4, 3], [1, 8, 6, 0]],
            },
            chorus: {
                cycleBars: 2,
                events: [[0, 0, 4, 7, 0.25], [0, 4, 4, 5, 0.24], [0, 8, 6, 3, 0.24], [1, 0, 4, 7, 0.25], [1, 8, 6, 0, 0.24]],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Arpegio Indie ES', bars: 8, chords: ['Em', 'C', 'G', 'D'], drums: 'intro', bass: 'pulse', guitar: 'arp', melody: 'verse', energy: 0.45, noFill: true },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Em', 'C', 'G', 'D'], drums: 'verse', bass: 'pulse', guitar: 'arp', melody: 'verse', energy: 0.68 },
            { id: 'chorus1', label: 'Estribillo 1 (Un Día Cualquiera)', bars: 12, chords: ['C', 'G', 'D', 'Em'], drums: 'chorus', bass: 'pulse', guitar: 'anthem', melody: 'chorus', energy: 0.94, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Em', 'C', 'G', 'D'], drums: 'verse', bass: 'pulse', guitar: 'arp', melody: 'verse', energy: 0.72 },
            { id: 'bridge', label: 'Puente Instrumental', bars: 16, chords: ['Am', 'Em', 'C', 'D'], drums: 'verse', bass: 'pulse', guitar: 'drive', melody: 'chorus', energy: 0.88, isPreChorus: true },
            { id: 'outro', label: 'Clímax Final', bars: 16, chords: ['C', 'G', 'D', 'Em'], drums: 'chorus', bass: 'pulse', guitar: 'anthem', melody: 'chorus', energy: 1.0, isChorus: true },
        ],
    },

    'La Mujer de Verde': {
        drumStyle: 'indie_disco_4x4',
        hasKeys: true,
        drums: {
            intro: {
                kick: [[0, 0.92], [4, 0.92], [8, 0.92], [12, 0.92]],
                hat_closed: [[0, 0.6], [4, 0.6], [8, 0.6], [12, 0.6]],
            },
            disco: {
                kick: [[0, 0.98], [4, 0.96], [8, 0.98], [12, 0.96]],
                snare: [[4, 0.94], [12, 0.94]],
                hat_closed: [[0, 0.68], [4, 0.64], [8, 0.68], [12, 0.64]],
                hat_open: [[2, 0.66], [6, 0.66], [10, 0.66], [14, 0.66]],
            },
        },
        bass: {
            octave: {
                kind: 'grid',
                steps: [[0, 2, 0], [2, 2, 12], [4, 2, 0], [6, 2, 12], [8, 2, 0], [10, 2, 12], [12, 2, 0], [14, 2, 12, { muted: true }]],
            },
        },
        guitars: {
            sync: {
                kind: 'strum',
                steps: [[0, 2, 'D', 'normal'], [3, 1, 'U', 'normal'], [6, 2, 'U', 'normal'], [8, 2, 'D', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
            festival: {
                kind: 'strum',
                steps: [[0, 2, 'D', 'normal'], [2, 2, 'U', 'normal'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'normal'], [8, 2, 'D', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [[0, 0, 2, 0], [0, 2, 2, 3], [0, 4, 4, 5], [0, 8, 4, 3], [1, 0, 4, 0], [1, 8, 6, 3]],
            },
            chorus: {
                cycleBars: 2,
                events: [[0, 0, 3, 7, 0.25], [0, 3, 3, 7, 0.25], [0, 6, 3, 5, 0.24], [0, 10, 6, 0, 0.25], [1, 0, 4, 7, 0.24], [1, 8, 6, 3, 0.24]],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Riff Izal', bars: 8, chords: ['Am', 'F', 'C', 'G'], drums: 'intro', bass: 'octave', guitar: 'sync', melody: 'verse', energy: 0.58 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Am', 'F', 'C', 'G'], drums: 'disco', bass: 'octave', guitar: 'sync', melody: 'verse', energy: 0.74 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['F', 'G', 'Am', 'C'], drums: 'disco', bass: 'octave', guitar: 'festival', melody: 'chorus', energy: 0.98, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Am', 'F', 'C', 'G'], drums: 'disco', bass: 'octave', guitar: 'sync', melody: 'verse', energy: 0.78 },
            { id: 'bridge', label: 'Puente Festival', bars: 8, chords: ['Dm', 'Am', 'F', 'G'], drums: 'intro', bass: 'octave', guitar: 'sync', melody: 'verse', energy: 0.7, isPreChorus: true },
            { id: 'outro', label: 'Estribillo Final', bars: 16, chords: ['F', 'G', 'Am', 'C'], drums: 'disco', bass: 'octave', guitar: 'festival', melody: 'chorus', energy: 1.0, isChorus: true },
        ],
    },

    'Supersubmarina': {
        drumStyle: 'indie_driving_8th',
        hasKeys: false,
        drums: {
            drive: {
                kick: [[0, 0.96], [6, 0.74], [8, 0.92], [14, 0.7]],
                snare: [[4, 0.94], [12, 0.94]],
                hat_closed: [[0, 0.74], [2, 0.5], [4, 0.7], [6, 0.5], [8, 0.74], [10, 0.5], [12, 0.7], [14, 0.5]],
            },
            chorus: {
                kick: [[0, 1.0], [4, 0.65], [6, 0.8], [8, 0.96], [10, 0.78]],
                snare: [[4, 0.98], [12, 0.98]],
                hat_open: [[0, 0.76], [2, 0.5], [4, 0.72], [6, 0.5], [8, 0.76], [10, 0.5], [12, 0.72], [14, 0.5]],
            },
        },
        bass: {
            eighths: {
                kind: 'grid',
                steps: [[0, 2, 0], [2, 2, 0], [4, 2, 0], [6, 2, 0], [8, 2, 0], [10, 2, 0], [12, 2, 7], [14, 2, 0, { muted: true }]],
            },
        },
        guitars: {
            indie_drive: {
                kind: 'strum',
                steps: [[0, 2, 'D', 'normal'], [2, 2, 'U', 'pm'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'normal'], [8, 2, 'D', 'pm'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
            chorus: {
                kind: 'strum',
                steps: [[0, 2, 'D', 'normal'], [2, 2, 'U', 'normal'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'normal'], [8, 2, 'D', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [[0, 0, 2, 0], [0, 2, 2, 2], [0, 4, 4, 7], [0, 8, 4, 3], [1, 0, 4, 0], [1, 8, 6, 3]],
            },
            chorus: {
                cycleBars: 2,
                events: [[0, 0, 4, 7, 0.25], [0, 4, 2, 9, 0.25], [0, 6, 2, 7, 0.24], [0, 8, 6, 4, 0.25], [1, 0, 4, 7, 0.25], [1, 8, 6, 0, 0.24]],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Guitarra Indie', bars: 8, chords: ['Em', 'G', 'D', 'A'], drums: 'drive', bass: 'eighths', guitar: 'indie_drive', melody: 'verse', energy: 0.65 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Em', 'G', 'D', 'A'], drums: 'drive', bass: 'eighths', guitar: 'indie_drive', melody: 'verse', energy: 0.76 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['C', 'G', 'D', 'Em'], drums: 'chorus', bass: 'eighths', guitar: 'chorus', melody: 'chorus', energy: 0.98, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Em', 'G', 'D', 'A'], drums: 'drive', bass: 'eighths', guitar: 'indie_drive', melody: 'verse', energy: 0.8 },
            { id: 'bridge', label: 'Puente Instrumental', bars: 8, chords: ['C', 'D', 'Em', 'G'], drums: 'drive', bass: 'eighths', guitar: 'indie_drive', melody: 'chorus', energy: 0.86, isPreChorus: true },
            { id: 'outro', label: 'Estribillo Final', bars: 16, chords: ['C', 'G', 'D', 'Em'], drums: 'chorus', bass: 'eighths', guitar: 'chorus', melody: 'chorus', energy: 1.0, isChorus: true },
        ],
    },

    'Bienvenidos al Temporal': {
        drumStyle: 'indie_driving_8th',
        hasKeys: true,
        drums: {
            intro: {
                hat_closed: [[0, 0.4], [4, 0.36], [8, 0.4], [12, 0.36]],
            },
            verse: {
                kick: [[0, 0.94], [6, 0.72], [8, 0.90]],
                snare: [[4, 0.90], [12, 0.90]],
                hat_closed: [[0, 0.7], [2, 0.44], [4, 0.66], [6, 0.44], [8, 0.7], [10, 0.44], [12, 0.66], [14, 0.44]],
            },
            chorus: {
                kick: [[0, 1.0], [6, 0.82], [8, 0.96], [10, 0.82]],
                snare: [[4, 0.98], [12, 0.98]],
                ride: [[0, 0.8], [2, 0.52], [4, 0.74], [6, 0.52], [8, 0.8], [10, 0.52], [12, 0.74], [14, 0.52]],
            },
        },
        bass: {
            warm: {
                kind: 'grid',
                steps: [[0, 6, 0], [6, 2, 0], [8, 4, 0], [12, 4, 7]],
            },
            drive: {
                kind: 'grid',
                steps: [[0, 2, 0], [2, 2, 0], [4, 2, 0], [6, 2, 0], [8, 2, 0], [10, 2, 0], [12, 2, 0], [14, 2, 7]],
            },
        },
        guitars: {
            arp: {
                kind: 'arp',
                steps: [[0, 2, 0], [2, 2, 2], [4, 2, 3], [6, 2, 4], [8, 2, 3], [10, 2, 2], [12, 2, 3], [14, 2, 4]],
            },
            epic: {
                kind: 'strum',
                steps: [[0, 4, 'D', 'normal'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'normal'], [8, 2, 'D', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [[0, 0, 4, 4], [0, 4, 4, 2], [0, 8, 6, 0], [1, 0, 4, 4], [1, 8, 6, 7]],
            },
            chorus: {
                cycleBars: 2,
                events: [[0, 0, 4, 7, 0.25], [0, 4, 4, 9, 0.26], [0, 8, 6, 7, 0.25], [1, 0, 4, 4, 0.24], [1, 8, 6, 0, 0.24]],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Rock Progresivo (Robe)', bars: 8, chords: ['G', 'D', 'Em', 'C'], drums: 'intro', bass: 'warm', guitar: 'arp', melody: 'verse', energy: 0.45, noFill: true },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['G', 'D', 'Em', 'C'], drums: 'verse', bass: 'warm', guitar: 'epic', melody: 'verse', energy: 0.72 },
            { id: 'chorus1', label: 'Estribillo Rock Épico 1', bars: 12, chords: ['C', 'G', 'D', 'Em'], drums: 'chorus', bass: 'drive', guitar: 'epic', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['G', 'D', 'Em', 'C'], drums: 'verse', bass: 'warm', guitar: 'epic', melody: 'verse', energy: 0.76 },
            { id: 'bridge', label: 'Puente Progresivo', bars: 8, chords: ['Am', 'C', 'G', 'D'], drums: 'verse', bass: 'drive', guitar: 'epic', melody: 'chorus', energy: 0.90, isPreChorus: true },
            { id: 'outro', label: 'Coda / Clímax Final', bars: 16, chords: ['C', 'G', 'D', 'G'], drums: 'chorus', bass: 'drive', guitar: 'epic', melody: 'chorus', energy: 1.0, isChorus: true },
        ],
    },

    'Los Perros': {
        drumStyle: 'hard_rock_pocket',
        hasKeys: false,
        drums: {
            rock: {
                kick: [[0, 1.0], [3, 0.72], [8, 0.96], [10, 0.80]],
                snare: [[4, 0.96], [12, 0.96]],
                hat_closed: [[0, 0.76], [2, 0.48], [4, 0.72], [6, 0.48], [8, 0.76], [10, 0.48], [12, 0.72], [14, 0.48]],
            },
            chorus: {
                kick: [[0, 1.0], [3, 0.78], [6, 0.82], [8, 0.98], [10, 0.82]],
                snare: [[4, 1.0], [12, 1.0]],
                hat_open: [[0, 0.82], [2, 0.56], [4, 0.76], [6, 0.56], [8, 0.82], [10, 0.56], [12, 0.76], [14, 0.56]],
            },
        },
        bass: {
            drive: {
                kind: 'grid',
                steps: [[0, 2, 0], [2, 2, 0], [4, 2, 0], [6, 2, 0], [8, 2, 0], [10, 2, 0], [12, 2, 0], [14, 2, 7]],
            },
        },
        guitars: {
            riff: {
                kind: 'strum',
                steps: [[0, 3, 'D', 'normal'], [3, 1, 'U', 'pm'], [4, 2, 'D', 'pm'], [6, 2, 'D', 'normal'], [8, 2, 'D', 'pm'], [10, 2, 'D', 'normal'], [12, 2, 'D', 'pm'], [14, 2, 'D', 'normal']],
            },
            chorus: {
                kind: 'strum',
                steps: [[0, 2, 'D', 'normal'], [2, 2, 'D', 'normal'], [4, 2, 'U', 'normal'], [6, 2, 'D', 'normal'], [8, 2, 'D', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [[0, 0, 2, 0], [0, 2, 2, 0], [0, 4, 4, 3], [0, 8, 4, 5], [1, 0, 4, 3], [1, 8, 6, 0]],
            },
            chorus: {
                cycleBars: 2,
                events: [[0, 0, 3, 7, 0.25], [0, 4, 3, 5, 0.25], [0, 8, 6, 0, 0.26], [1, 0, 4, 7, 0.25], [1, 8, 6, 3, 0.24]],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Riff Arde Bogotá', bars: 8, chords: ['E5', 'G5', 'A5', 'E5'], drums: 'rock', bass: 'drive', guitar: 'riff', melody: 'verse', energy: 0.74 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Em', 'G', 'A', 'Em'], drums: 'rock', bass: 'drive', guitar: 'riff', melody: 'verse', energy: 0.78 },
            { id: 'chorus1', label: 'Estribillo 1 (Soltad a los Perros)', bars: 12, chords: ['C5', 'G5', 'D5', 'E5'], drums: 'chorus', bass: 'drive', guitar: 'chorus', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Em', 'G', 'A', 'Em'], drums: 'rock', bass: 'drive', guitar: 'riff', melody: 'verse', energy: 0.82 },
            { id: 'solo', label: 'Puente / Riff', bars: 12, chords: ['A5', 'G5', 'D5', 'E5'], drums: 'chorus', bass: 'drive', guitar: 'chorus', melody: 'chorus', energy: 0.96, isChorus: true },
            { id: 'outro', label: 'Estribillo Final', bars: 16, chords: ['C5', 'G5', 'D5', 'E5'], drums: 'chorus', bass: 'drive', guitar: 'chorus', melody: 'chorus', energy: 1.0, isChorus: true },
        ],
    },
};
