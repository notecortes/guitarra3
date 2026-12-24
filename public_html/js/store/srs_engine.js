/**
 * Motor compartido de Repetición Espaciada (SM-2), cálculo de nivel XP
 * y expansor determinista de charts musicales para canciones en modo offline.
 */

import { buildFullSongChart } from '../config/song_arrangements.js';

/**
 * Calcula nivel a partir de XP acumulado.
 *
 * @param {number} xp Puntos de experiencia totales.
 * @returns {number} Nivel actual del alumno.
 */
export function calculateLevelFromXp(xp) {
    if (!xp || xp <= 0) {
        return 0;
    }
    return Math.floor(Math.sqrt(xp / 120));
}

/**
 * Implementa la programación SM-2 adaptada al aprendizaje de guitarra.
 *
 * @param {number} easeFactor Factor de facilidad previo (>= 1.3).
 * @param {number} intervalDays Intervalo previo en días.
 * @param {number} repetitions Repeticiones exitosas consecutivas.
 * @param {number} scorePct Precisión obtenida (0..100).
 * @returns {{ease_factor: number, interval_days: number, repetitions: number, next_review_at: string}}
 */
export function computeSm2Schedule(easeFactor, intervalDays, repetitions, scorePct) {
    let quality = 1;
    if (scorePct >= 95) quality = 5;
    else if (scorePct >= 85) quality = 4;
    else if (scorePct >= 75) quality = 3;
    else if (scorePct >= 60) quality = 2;

    let newReps = 0;
    let newInterval = 1;

    if (quality < 3) {
        newReps = 0;
        newInterval = scorePct < 60 ? 1 : 2;
    } else {
        newReps = repetitions + 1;
        if (newReps === 1) newInterval = 1;
        else if (newReps === 2) newInterval = 4;
        else newInterval = Math.max(1, Math.round(intervalDays * easeFactor));
    }

    const rawEase = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    const newEase = Math.max(1.3, Math.round(rawEase * 100) / 100);
    const nextDate = new Date(Date.now() + newInterval * 86400 * 1000);

    return {
        ease_factor: newEase,
        interval_days: newInterval,
        repetitions: newReps,
        next_review_at: nextDate.toISOString(),
    };
}

/**
 * Garantiza que toda canción cuente con un arreglo completo (48–64 compases, versión 2)
 * actualizando automáticamente versiones antiguas de 4 compases si vienen de base de datos.
 *
 * @param {object} song Registro de canción del catálogo.
 * @returns {object} Canción con sync_notes_json v2 y stems_json completos.
 */
export function ensureSongChart(song) {
    if (song.sync_notes_json && song.sync_notes_json.version >= 2 && song.sync_notes_json.layers && !song.is_custom) {
        // Garantizar que los temas insignia siempre utilicen sus riffs y secciones específicas
        const chart = buildFullSongChart(song);
        const beatsPerBar = Number((chart.time_signature || '4/4').split('/')[0]) || 4;
        return {
            ...song,
            time_signature: chart.time_signature,
            sync_notes_json: chart,
            stems_json: song.stems_json || {
                mode: 'synth',
                duration_sec: Math.round((chart.total_bars * beatsPerBar * 60) / (song.bpm || 120)),
                tracks: { guitar: { url: null, gain: 1 }, drums: { url: null, gain: 0.9 }, bass: { url: null, gain: 0.85 }, other: { url: null, gain: 0.55 } },
            },
        };
    }
    if (song.sync_notes_json && song.sync_notes_json.version >= 2 && song.sync_notes_json.layers) {
        return song;
    }

    const chart = buildFullSongChart(song);
    const beatsPerBar = Number((chart.time_signature || '4/4').split('/')[0]) || 4;
    const durationSec = Math.round((chart.total_bars * beatsPerBar * 60) / (song.bpm || 120));

    return {
        ...song,
        time_signature: chart.time_signature,
        sync_notes_json: chart,
        stems_json: song.stems_json || {
            mode: 'synth',
            duration_sec: durationSec,
            tracks: {
                guitar: { url: null, gain: 1 },
                drums: { url: null, gain: 0.9 },
                bass: { url: null, gain: 0.85 },
                other: { url: null, gain: 0.55 },
            },
        },
    };
}
