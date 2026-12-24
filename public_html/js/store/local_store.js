/**
 * Adaptador de almacenamiento local (localStorage + IndexedDB) que permite
 * ejecutar el 100% de la aplicación de forma autónoma sin servidor PHP/MySQL.
 */

import { SEED_MODULES, SEED_LESSONS, SEED_UNLOCK_MAP, SEED_SONGS } from './catalog_seed.js';
import { calculateLevelFromXp, computeSm2Schedule, ensureSongChart } from './srs_engine.js';

const STORAGE_KEY = 'guitarlab_local_state_v1';
const IDB_NAME = 'guitarlab_audio_db';
const IDB_STORE = 'audio_blobs';

/**
 * Abre o inicializa la base IndexedDB para guardar blobs de MP3 importados en modo local.
 *
 * @returns {Promise<IDBDatabase>} Instancia abierta de IndexedDB.
 */
function openAudioDb() {
    return new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') {
            reject(new Error('IndexedDB no disponible'));
            return;
        }
        const timer = setTimeout(() => reject(new Error('IndexedDB timeout')), 600);
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(IDB_STORE)) {
                db.createObjectStore(IDB_STORE, { keyPath: 'id' });
            }
        };
        req.onsuccess = () => { clearTimeout(timer); resolve(req.result); };
        req.onerror = () => { clearTimeout(timer); reject(req.error); };
        req.onblocked = () => { clearTimeout(timer); reject(new Error('IndexedDB bloqueado')); };
    });
}

/**
 * Guarda un ArrayBuffer de audio en IndexedDB asociado a una clave única.
 *
 * @param {string} id Clave del audio (ej. "custom_17000000").
 * @param {ArrayBuffer} buffer Bytes del audio original.
 * @param {string} mimeType Tipo MIME del archivo.
 * @returns {Promise<void>}
 */
export async function saveLocalAudioBlob(id, buffer, mimeType) {
    const db = await openAudioDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put({ id, buffer, mimeType, savedAt: Date.now() });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

/**
 * Recupera un ArrayBuffer de audio guardado previamente en IndexedDB.
 *
 * @param {string} id Clave del audio.
 * @returns {Promise<{id: string, buffer: ArrayBuffer, mimeType: string} | null>}
 */
export async function loadLocalAudioBlob(id) {
    const db = await openAudioDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
    });
}

/**
 * Elimina un ArrayBuffer de audio guardado en IndexedDB.
 *
 * @param {string} id Clave del audio.
 * @returns {Promise<void>}
 */
export async function deleteLocalAudioBlob(id) {
    const db = await openAudioDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

/**
 * Guarda pistas reales (stems separados o backing track MP3) asociadas a una canción del catálogo.
 *
 * @param {number} songId Identificador de canción.
 * @param {{mode: string, offsetSec: number, suppressCenter: boolean, tracks: object}} meta
 * @returns {Promise<void>}
 */
export async function saveSongRealStems(songId, meta) {
    const db = await openAudioDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put({ id: `song_stems_${songId}`, ...meta, savedAt: Date.now() });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

/**
 * Carga pistas reales asociadas a una canción del catálogo si el usuario las adjuntó.
 *
 * @param {number} songId Identificador de canción.
 * @returns {Promise<object | null>}
 */
export async function loadSongRealStems(songId) {
    return loadLocalAudioBlob(`song_stems_${songId}`);
}

/**
 * Elimina pistas reales adjuntas a una canción para volver al acompañamiento integrado.
 *
 * @param {number} songId Identificador de canción.
 * @returns {Promise<void>}
 */
export async function deleteSongRealStems(songId) {
    return deleteLocalAudioBlob(`song_stems_${songId}`);
}

/**
 * Crea el estado inicial por defecto para el modo local.
 *
 * @returns {object} Estado inicial serializable.
 */
function defaultState() {
    return {
        user: {
            id: 0,
            email: 'local@guitarlab.app',
            display_name: 'Guitarrista Local',
            level: 0,
            xp: 0,
            streak_days: 0,
            last_practice_date: null,
            left_handed_mode: false,
            daily_goal_minutes: 20,
            preferred_tuning: 'Standard E',
            tuner_a4_hz: 440,
            wait_tolerance_cents: 35,
            audio_latency_ms: 0,
            free_explore_mode: true,
        },
        lessonProgress: { 1: { status: 'available', best_accuracy: 0, attempts_count: 0 } },
        songMastery: {},
        chordChanges: [],
        practiceSessions: [],
        srsItems: [],
        customSongs: [],
        mp3Jobs: [],
    };
}

export const LocalStore = {
    /**
     * Lee el estado persistido en localStorage combinándolo con valores por defecto.
     *
     * @returns {object} Estado completo del usuario local.
     */
    loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                return defaultState();
            }
            return { ...defaultState(), ...JSON.parse(raw) };
        } catch {
            return defaultState();
        }
    },

    /**
     * Persiste el estado actualizado en localStorage.
     *
     * @param {object} state Estado completo a guardar.
     */
    saveState(state) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    },

    /**
     * Suma XP y actualiza la racha diaria en el perfil local.
     *
     * @param {object} state Estado actual.
     * @param {number} xpDelta Puntos a sumar.
     * @returns {object} Resumen de estadísticas actualizadas.
     */
    awardXp(state, xpDelta) {
        const today = new Date().toISOString().slice(0, 10);
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        const last = state.user.last_practice_date;

        if (last === today) {
            state.user.streak_days = Math.max(1, state.user.streak_days);
        } else if (last === yesterday) {
            state.user.streak_days += 1;
        } else {
            state.user.streak_days = 1;
        }

        state.user.last_practice_date = today;
        state.user.xp += Math.max(0, xpDelta);
        state.user.level = calculateLevelFromXp(state.user.xp);
        return { xp: state.user.xp, level: state.user.level, streak_days: state.user.streak_days };
    },

    /**
     * Crea o actualiza un elemento de repaso espaciado SM-2 en almacenamiento local.
     *
     * @param {object} state Estado actual.
     * @param {string} itemType Tipo de ítem SRS.
     * @param {string} itemRef Referencia única.
     * @param {string} label Nombre legible.
     * @param {number} scorePct Precisión obtenida.
     */
    upsertSrs(state, itemType, itemRef, label, scorePct) {
        let existing = state.srsItems.find((i) => i.item_type === itemType && i.item_ref === itemRef);
        const next = computeSm2Schedule(
            existing ? existing.ease_factor : 2.5,
            existing ? existing.interval_days : 1,
            existing ? existing.repetitions : 0,
            scorePct
        );
        if (existing) {
            Object.assign(existing, { label, last_score: scorePct, ...next });
        } else {
            state.srsItems.push({
                id: Date.now() + Math.floor(Math.random() * 1000),
                item_type: itemType,
                item_ref: itemRef,
                label,
                last_score: scorePct,
                ...next,
            });
        }
    },

    /**
     * Devuelve módulos y lecciones con progreso local combinado.
     *
     * @returns {{modules: Array}}
     */
    getCurriculum() {
        const state = this.loadState();
        const modules = SEED_MODULES.map((m) => ({
            ...m,
            lessons: SEED_LESSONS.filter((l) => l.module_id === m.id).map((l) => ({
                ...l,
                unlocked_songs_count: (SEED_UNLOCK_MAP[String(l.id)] || []).length,
                progress: state.lessonProgress[l.id] || {
                    status: 'available',
                    best_accuracy: 0,
                    attempts_count: 0,
                },
            })),
        }));
        return { modules };
    },

    /**
     * Devuelve el detalle de una lección y sus canciones desbloqueadas.
     *
     * @param {number} lessonId ID de lección.
     * @returns {{lesson: object}}
     */
    getLesson(lessonId) {
        const state = this.loadState();
        const lesson = SEED_LESSONS.find((l) => l.id === Number(lessonId));
        if (!lesson) {
            throw new Error('Lección no encontrada.');
        }
        const unlockedIds = SEED_UNLOCK_MAP[String(lesson.id)] || [];
        const unlockedSongs = SEED_SONGS.filter((s) => unlockedIds.includes(s.id));
        return {
            lesson: {
                ...lesson,
                progress: state.lessonProgress[lesson.id] || { status: 'available', best_accuracy: 0, attempts_count: 0 },
                unlocked_songs: unlockedSongs,
            },
        };
    },

    /**
     * Lista canciones filtradas combinando las 200 de catálogo con personalizadas locales.
     *
     * @param {object} filters Filtros de búsqueda.
     * @returns {{total: number, songs: Array}}
     */
    getSongs(filters = {}) {
        const state = this.loadState();
        const all = [...state.customSongs, ...SEED_SONGS].map((s) => {
            const mastery = state.songMastery[s.id] || {};
            return {
                ...s,
                max_speed_pct: mastery.max_speed_pct || 0,
                best_accuracy_pct: mastery.best_accuracy_pct || 0,
                practice_seconds: mastery.practice_seconds || 0,
                is_favorite: Boolean(mastery.is_favorite),
            };
        });

        const filtered = all.filter((s) => {
            if (filters.level !== undefined && filters.level !== '' && filters.level !== 'all' && Number(s.difficulty_level) !== Number(filters.level)) return false;
            if (filters.genre && filters.genre !== 'all' && s.genre !== filters.genre) return false;
            if (filters.tuning && filters.tuning !== 'all' && s.tuning !== filters.tuning) return false;
            if (filters.custom_only && !s.is_custom) return false;
            if (filters.q) {
                const q = filters.q.toLowerCase();
                if (!s.title.toLowerCase().includes(q) && !s.artist.toLowerCase().includes(q)) return false;
            }
            return true;
        });

        return { total: filtered.length, songs: filtered };
    },

    /**
     * Obtiene una canción completa con su chart musical garantizado y maestría del alumno.
     *
     * @param {number} songId ID de canción.
     * @returns {{song: object}}
     */
    getSong(songId) {
        const state = this.loadState();
        const raw = [...state.customSongs, ...SEED_SONGS].find((s) => Number(s.id) === Number(songId));
        if (!raw) {
            throw new Error('Canción no encontrada.');
        }
        const song = ensureSongChart(raw);
        const mastery = state.songMastery[song.id] || {
            max_speed_pct: 0,
            best_accuracy_pct: 0,
            current_tier: 'standard',
            practice_seconds: 0,
            saved_loops_json: [],
            weak_bars_json: [],
            is_favorite: false,
        };
        return { song: { ...song, mastery } };
    },
};
