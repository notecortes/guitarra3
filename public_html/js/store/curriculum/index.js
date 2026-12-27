/**
 * Agregador modular del currículo GuitarLab Studio v4:
 * Combina los 9 módulos independientes (mod_00.js .. mod_08.js) con 72 lecciones en total.
 */

import { MODULE_00, LESSONS_00 } from './mod_00.js';
import { MODULE_01, LESSONS_01 } from './mod_01.js';
import { MODULE_02, LESSONS_02 } from './mod_02.js';
import { MODULE_03, LESSONS_03 } from './mod_03.js';
import { MODULE_04, LESSONS_04 } from './mod_04.js';
import { MODULE_05, LESSONS_05 } from './mod_05.js';
import { MODULE_06, LESSONS_06 } from './mod_06.js';
import { MODULE_07, LESSONS_07 } from './mod_07.js';
import { MODULE_08, LESSONS_08 } from './mod_08.js';

export const SEED_MODULES = [
    MODULE_00,
    MODULE_01,
    MODULE_02,
    MODULE_03,
    MODULE_04,
    MODULE_05,
    MODULE_06,
    MODULE_07,
    MODULE_08,
];

export const SEED_LESSONS = [
    ...LESSONS_00,
    ...LESSONS_01,
    ...LESSONS_02,
    ...LESSONS_03,
    ...LESSONS_04,
    ...LESSONS_05,
    ...LESSONS_06,
    ...LESSONS_07,
    ...LESSONS_08,
];
