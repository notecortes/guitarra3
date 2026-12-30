/**
 * Bloque ES-2 (5 canciones emblemáticas Indie/Rock Español · Formato v3 de 16 pasos):
 * 16. Soldadito Marinero (Fito & Fitipaldis)
 * 17. So Payaso (Extremoduro)
 * 18. Entre Dos Tierras (Héroes del Silencio)
 * 19. La Chica de Ayer (Nacha Pop)
 * 20. Años 80 (Los Piratas)
 */

export const ES_BATCH_2 = {
    'Soldadito Marinero': {
        drumStyle: 'britpop_shuffle',
        hasKeys: true,
        drums: {
            verse: {
                kick: [[0, 0.92], [6, 0.72], [10, 0.78]],
                snare: [[4, 0.90], [12, 0.90]],
                snare_ghost: [[7, 0.38], [15, 0.38]],
                hat_closed: [[0, 0.72], [2, 0.44], [4, 0.68], [6, 0.44], [8, 0.72], [10, 0.44], [12, 0.68], [14, 0.44]],
            },
            chorus: {
                kick: [[0, 0.98], [6, 0.78], [8, 0.88], [10, 0.78]],
                snare: [[4, 0.96], [12, 0.96]],
                ride: [[0, 0.78], [2, 0.48], [4, 0.72], [6, 0.48], [8, 0.78], [10, 0.48], [12, 0.72], [14, 0.48]],
            },
        },
        bass: {
            groove: {
                kind: 'grid',
                steps: [[0, 4, 0], [4, 2, 0], [6, 2, 4], [8, 4, 7], [12, 2, 0], [14, 2, 0, { muted: true }]],
            },
        },
        guitars: {
            strum_fito: {
                kind: 'strum',
                steps: [[0, 4, 'D', 'normal'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
            solo_drive: {
                kind: 'strum',
                steps: [[0, 2, 'D', 'normal'], [2, 2, 'U', 'normal'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'normal'], [8, 2, 'D', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [[0, 0, 3, 0], [0, 3, 3, 2], [0, 6, 4, 4], [0, 10, 6, 7], [1, 0, 4, 4], [1, 8, 6, 2]],
            },
            chorus: {
                cycleBars: 2,
                events: [[0, 0, 4, 7, 0.25], [0, 4, 2, 4, 0.24], [0, 6, 2, 2, 0.24], [0, 8, 6, 0, 0.25], [1, 0, 4, 7, 0.25], [1, 8, 6, 4, 0.24]],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Acústica/Eléctrica', bars: 8, chords: ['G', 'D', 'Em', 'C'], drums: 'verse', bass: 'groove', guitar: 'strum_fito', melody: 'verse', energy: 0.55 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['G', 'D', 'Em', 'C'], drums: 'verse', bass: 'groove', guitar: 'strum_fito', melody: 'verse', energy: 0.72 },
            { id: 'chorus1', label: 'Estribillo 1 (Por la Boca Vive el Pez)', bars: 12, chords: ['C', 'D', 'G', 'Em'], drums: 'chorus', bass: 'groove', guitar: 'strum_fito', melody: 'chorus', energy: 0.94, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['G', 'D', 'Em', 'C'], drums: 'verse', bass: 'groove', guitar: 'strum_fito', melody: 'verse', energy: 0.76 },
            { id: 'solo', label: 'Solo Fito (Blues-Rock)', bars: 16, chords: ['C', 'D', 'G', 'Em'], drums: 'chorus', bass: 'groove', guitar: 'solo_drive', melody: 'chorus', energy: 0.96, isChorus: true },
            { id: 'outro', label: 'Estribillo Final', bars: 12, chords: ['G', 'D', 'Em', 'C'], drums: 'chorus', bass: 'groove', guitar: 'strum_fito', melody: 'chorus', energy: 0.98, isChorus: true },
        ],
    },

    'So Payaso': {
        drumStyle: 'rock_straight',
        hasKeys: false,
        drums: {
            intro: {
                hat_closed: [[0, 0.42], [4, 0.38], [8, 0.42], [12, 0.38]],
            },
            verse: {
                kick: [[0, 0.95], [6, 0.76], [8, 0.92]],
                snare: [[4, 0.92], [12, 0.92]],
                hat_closed: [[0, 0.72], [2, 0.46], [4, 0.68], [6, 0.46], [8, 0.72], [10, 0.46], [12, 0.68], [14, 0.46]],
            },
            chorus: {
                kick: [[0, 1.0], [6, 0.84], [8, 0.96], [10, 0.82]],
                snare: [[4, 0.98], [12, 0.98]],
                hat_open: [[0, 0.8], [2, 0.54], [4, 0.76], [6, 0.54], [8, 0.8], [10, 0.54], [12, 0.76], [14, 0.54]],
            },
        },
        bass: {
            drive: {
                kind: 'grid',
                steps: [[0, 2, 0], [2, 2, 0], [4, 2, 0], [6, 2, 0], [8, 2, 0], [10, 2, 0], [12, 2, 7], [14, 2, 0, { muted: true }]],
            },
        },
        guitars: {
            arp: {
                kind: 'arp',
                steps: [[0, 2, 0], [2, 2, 1], [4, 2, 2], [6, 2, 3], [8, 2, 2], [10, 2, 1], [12, 2, 2], [14, 2, 3]],
            },
            urbano: {
                kind: 'strum',
                steps: [[0, 4, 'D', 'normal'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'normal'], [8, 2, 'D', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
            power: {
                kind: 'strum',
                steps: [[0, 2, 'D', 'normal'], [2, 2, 'D', 'normal'], [4, 2, 'U', 'normal'], [6, 2, 'D', 'normal'], [8, 2, 'D', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [[0, 0, 4, 0], [0, 4, 2, 3], [0, 6, 2, 2], [0, 8, 6, 0], [1, 0, 4, 3], [1, 8, 6, 2]],
            },
            chorus: {
                cycleBars: 2,
                events: [[0, 0, 4, 7, 0.25], [0, 4, 2, 5, 0.25], [0, 6, 2, 3, 0.24], [0, 8, 6, 7, 0.25], [1, 0, 4, 3, 0.24], [1, 8, 6, 0, 0.24]],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Arpegio Limpio', bars: 8, chords: ['Em', 'C', 'G', 'D'], drums: 'intro', bass: 'drive', guitar: 'arp', melody: 'verse', energy: 0.45, noFill: true },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Em', 'C', 'G', 'D'], drums: 'verse', bass: 'drive', guitar: 'urbano', melody: 'verse', energy: 0.72 },
            { id: 'chorus1', label: 'Estribillo 1 (Rock Urbano)', bars: 12, chords: ['G5', 'D5', 'E5', 'C5'], drums: 'chorus', bass: 'drive', guitar: 'power', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Em', 'C', 'G', 'D'], drums: 'verse', bass: 'drive', guitar: 'urbano', melody: 'verse', energy: 0.8 },
            { id: 'solo', label: 'Solo Extremoduro', bars: 16, chords: ['G5', 'D5', 'E5', 'C5'], drums: 'chorus', bass: 'drive', guitar: 'power', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'outro', label: 'Final', bars: 12, chords: ['Em', 'C', 'G', 'D'], drums: 'chorus', bass: 'drive', guitar: 'power', melody: 'chorus', energy: 1.0, isChorus: true },
        ],
    },

    'Entre Dos Tierras': {
        drumStyle: 'indie_driving_8th',
        hasKeys: false,
        drums: {
            intro: {
                tom_floor: [[0, 0.65], [6, 0.56], [8, 0.65], [14, 0.56]],
                hat_closed: [[0, 0.58], [2, 0.42], [4, 0.54], [6, 0.42], [8, 0.58], [10, 0.42], [12, 0.54], [14, 0.42]],
            },
            verse: {
                kick: [[0, 0.96], [6, 0.78], [8, 0.92], [14, 0.72]],
                snare: [[4, 0.94], [12, 0.94]],
                hat_closed: [[0, 0.74], [2, 0.48], [4, 0.70], [6, 0.48], [8, 0.74], [10, 0.48], [12, 0.70], [14, 0.48]],
            },
            chorus: {
                kick: [[0, 1.0], [6, 0.84], [8, 0.96], [10, 0.80]],
                snare: [[4, 0.98], [12, 0.98]],
                ride: [[0, 0.8], [2, 0.54], [4, 0.76], [6, 0.54], [8, 0.8], [10, 0.54], [12, 0.76], [14, 0.54]],
            },
        },
        bass: {
            postpunk: {
                kind: 'grid',
                steps: [[0, 2, 0], [2, 2, 0], [4, 2, 0], [6, 2, 0], [8, 2, 0], [10, 2, 0], [12, 2, 0], [14, 2, 7]],
            },
        },
        guitars: {
            arp_heroes: {
                kind: 'arp',
                steps: [[0, 2, 0], [2, 2, 1], [4, 2, 2], [6, 2, 3], [8, 2, 4], [10, 2, 3], [12, 2, 2], [14, 2, 1]],
            },
            power: {
                kind: 'strum',
                steps: [[0, 2, 'D', 'normal'], [2, 2, 'U', 'normal'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'normal'], [8, 2, 'D', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [[0, 0, 2, 0], [0, 2, 2, 3], [0, 4, 2, 7], [0, 6, 2, 3], [0, 8, 6, 2], [1, 0, 4, 0], [1, 8, 6, 3]],
            },
            chorus: {
                cycleBars: 2,
                events: [[0, 0, 4, 7, 0.25], [0, 4, 2, 10, 0.25], [0, 6, 2, 7, 0.24], [0, 8, 6, 3, 0.25], [1, 0, 4, 7, 0.25], [1, 8, 6, 2, 0.24]],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Arpegio Héroes', bars: 8, chords: ['Bm', 'G', 'A', 'Bm'], drums: 'intro', bass: 'postpunk', guitar: 'arp_heroes', melody: 'verse', energy: 0.62 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['Bm', 'G', 'A', 'Bm'], drums: 'verse', bass: 'postpunk', guitar: 'arp_heroes', melody: 'verse', energy: 0.78 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['G', 'A', 'Bm', 'D'], drums: 'chorus', bass: 'postpunk', guitar: 'power', melody: 'chorus', energy: 1.0, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['Bm', 'G', 'A', 'Bm'], drums: 'verse', bass: 'postpunk', guitar: 'arp_heroes', melody: 'verse', energy: 0.82 },
            { id: 'solo', label: 'Puente / Solo Arpegiado', bars: 16, chords: ['G', 'A', 'F#m', 'Bm'], drums: 'chorus', bass: 'postpunk', guitar: 'arp_heroes', melody: 'chorus', energy: 0.95, isChorus: true },
            { id: 'outro', label: 'Estribillo Final', bars: 12, chords: ['G', 'A', 'Bm', 'Bm'], drums: 'chorus', bass: 'postpunk', guitar: 'power', melody: 'chorus', energy: 1.0, isChorus: true },
        ],
    },

    'La Chica de Ayer': {
        drumStyle: 'rock_straight',
        hasKeys: true,
        drums: {
            verse: {
                kick: [[0, 0.92], [6, 0.70], [8, 0.86]],
                snare: [[4, 0.90], [12, 0.90]],
                hat_closed: [[0, 0.72], [2, 0.45], [4, 0.68], [6, 0.45], [8, 0.72], [10, 0.45], [12, 0.68], [14, 0.45]],
            },
            chorus: {
                kick: [[0, 0.98], [6, 0.76], [8, 0.92]],
                snare: [[4, 0.94], [12, 0.94]],
                ride: [[0, 0.74], [2, 0.46], [4, 0.70], [6, 0.46], [8, 0.74], [10, 0.46], [12, 0.70], [14, 0.46]],
            },
        },
        bass: {
            movida: {
                kind: 'grid',
                steps: [[0, 6, 0], [6, 2, 0], [8, 4, 0], [12, 4, 7]],
            },
        },
        guitars: {
            pop_strum: {
                kind: 'strum',
                steps: [[0, 4, 'D', 'normal'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
            arp: {
                kind: 'arp',
                steps: [[0, 2, 0], [2, 2, 1], [4, 2, 2], [6, 2, 3], [8, 2, 2], [10, 2, 1], [12, 2, 2], [14, 2, 3]],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [[0, 0, 4, 4], [0, 4, 2, 2], [0, 6, 2, 4], [0, 8, 6, 7], [1, 0, 4, 4], [1, 8, 6, 2]],
            },
            chorus: {
                cycleBars: 2,
                events: [[0, 0, 4, 7, 0.25], [0, 4, 4, 2, 0.24], [0, 8, 6, 0, 0.25], [1, 0, 4, 4, 0.24], [1, 8, 6, 2, 0.24]],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Movida Pop-Rock', bars: 8, chords: ['G', 'Em', 'C', 'D'], drums: 'verse', bass: 'movida', guitar: 'pop_strum', melody: 'verse', energy: 0.55 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['G', 'Em', 'C', 'D'], drums: 'verse', bass: 'movida', guitar: 'pop_strum', melody: 'verse', energy: 0.72 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['C', 'D', 'G', 'Em'], drums: 'chorus', bass: 'movida', guitar: 'pop_strum', melody: 'chorus', energy: 0.94, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['G', 'Em', 'C', 'D'], drums: 'verse', bass: 'movida', guitar: 'pop_strum', melody: 'verse', energy: 0.76 },
            { id: 'solo', label: 'Solo Melódico', bars: 12, chords: ['G', 'Em', 'C', 'D'], drums: 'chorus', bass: 'movida', guitar: 'arp', melody: 'chorus', energy: 0.88, isChorus: true },
            { id: 'outro', label: 'Outro', bars: 12, chords: ['C', 'D', 'G', 'G'], drums: 'chorus', bass: 'movida', guitar: 'pop_strum', melody: 'chorus', energy: 0.92, isChorus: true },
        ],
    },

    'Años 80': {
        drumStyle: 'indie_driving_8th',
        hasKeys: true,
        drums: {
            verse: {
                kick: [[0, 0.94], [6, 0.74], [8, 0.88]],
                snare: [[4, 0.92], [12, 0.92]],
                hat_closed: [[0, 0.72], [2, 0.46], [4, 0.68], [6, 0.46], [8, 0.72], [10, 0.46], [12, 0.68], [14, 0.46]],
            },
            chorus: {
                kick: [[0, 1.0], [6, 0.8], [8, 0.94], [10, 0.78]],
                snare: [[4, 0.96], [12, 0.96]],
                hat_open: [[0, 0.76], [2, 0.5], [4, 0.72], [6, 0.5], [8, 0.76], [10, 0.5], [12, 0.72], [14, 0.5]],
            },
        },
        bass: {
            piratas: {
                kind: 'grid',
                steps: [[0, 2, 0], [2, 2, 0], [4, 2, 0], [6, 2, 0], [8, 2, 0], [10, 2, 0], [12, 2, 7], [14, 2, 0, { muted: true }]],
            },
        },
        guitars: {
            indie80: {
                kind: 'strum',
                steps: [[0, 4, 'D', 'normal'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
            drive: {
                kind: 'strum',
                steps: [[0, 2, 'D', 'pm'], [2, 2, 'D', 'pm'], [4, 2, 'D', 'normal'], [6, 2, 'U', 'pm'], [8, 2, 'D', 'normal'], [10, 2, 'U', 'normal'], [12, 2, 'D', 'normal'], [14, 2, 'U', 'normal']],
            },
        },
        melodies: {
            verse: {
                cycleBars: 2,
                events: [[0, 0, 3, 4], [0, 3, 3, 2], [0, 6, 4, 0], [0, 12, 4, 2], [1, 0, 4, 4], [1, 8, 6, 7]],
            },
            chorus: {
                cycleBars: 2,
                events: [[0, 0, 4, 7, 0.25], [0, 4, 4, 4, 0.24], [0, 8, 6, 2, 0.24], [1, 0, 4, 7, 0.25], [1, 8, 6, 0, 0.24]],
            },
        },
        sections: [
            { id: 'intro', label: 'Intro Piratas', bars: 8, chords: ['G', 'Em', 'C', 'D'], drums: 'verse', bass: 'piratas', guitar: 'indie80', melody: 'verse', energy: 0.6 },
            { id: 'verse1', label: 'Estrofa 1', bars: 16, chords: ['G', 'Em', 'C', 'D'], drums: 'verse', bass: 'piratas', guitar: 'indie80', melody: 'verse', energy: 0.74 },
            { id: 'chorus1', label: 'Estribillo 1', bars: 12, chords: ['C', 'D', 'G', 'Em'], drums: 'chorus', bass: 'piratas', guitar: 'indie80', melody: 'chorus', energy: 0.96, isChorus: true },
            { id: 'verse2', label: 'Estrofa 2', bars: 16, chords: ['G', 'Em', 'C', 'D'], drums: 'verse', bass: 'piratas', guitar: 'indie80', melody: 'verse', energy: 0.78 },
            { id: 'bridge', label: 'Puente', bars: 8, chords: ['Am', 'C', 'G', 'D'], drums: 'verse', bass: 'piratas', guitar: 'drive', melody: 'chorus', energy: 0.88, isPreChorus: true },
            { id: 'outro', label: 'Estribillo Final', bars: 16, chords: ['C', 'D', 'G', 'G'], drums: 'chorus', bass: 'piratas', guitar: 'indie80', melody: 'chorus', energy: 1.0, isChorus: true },
        ],
    },
};
