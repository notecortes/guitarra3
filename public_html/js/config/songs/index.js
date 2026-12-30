/**
 * Agregador de los 20 arreglos emblemáticos v3 (10 EN + 10 ES) en cuadrícula de 16 pasos.
 */

import { EN_BATCH_1 } from './en_batch_1.js';
import { EN_BATCH_2 } from './en_batch_2.js';
import { ES_BATCH_1 } from './es_batch_1.js';
import { ES_BATCH_2 } from './es_batch_2.js';
import { compileSongV3 } from './grid_compiler.js';

export const FLAGSHIP_SONGS_V3 = {
    ...EN_BATCH_1,
    ...EN_BATCH_2,
    ...ES_BATCH_1,
    ...ES_BATCH_2,
};

export const FLAGSHIP_TITLES = new Set(Object.keys(FLAGSHIP_SONGS_V3));

/**
 * Indica si una canción pertenece a los 20 arreglos curados de banda completa v3.
 *
 * @param {string} title Título exacto del catálogo.
 * @returns {boolean}
 */
export function isFlagshipBandSong(title) {
    return FLAGSHIP_TITLES.has(title);
}

export { compileSongV3 };
