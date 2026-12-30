/**
 * Cliente unificado de datos: conecta con la API PHP 8.2 cuando está disponible
 * y conmuta automáticamente a LocalStore cuando se ejecuta en modo estático u offline.
 */

import { LocalStore, saveLocalAudioBlob } from './local_store.js';
import { ensureSongChart } from './srs_engine.js';
import { SEED_MODULES, SEED_LESSONS, SEED_SONGS, SEED_UNLOCK_MAP } from './catalog_seed.js';
import { CURATED_CHANGE_PAIRS, getLearnedChangePairs } from '../config/chords.js';

const TOKEN_STORAGE_KEY = 'guitarlab_auth_token';

/**
 * Sincroniza una canción devuelta por una BD MySQL previa con el catálogo curado v3
 * (asegurando los clásicos Indie & Rock ES/EN sin perder la maestría del alumno).
 *
 * @param {object} rawSong Canción procedente de API o LocalStore.
 * @returns {object} Canción actualizada con metadatos v3.
 */
export function ensureProSong(rawSong) {
    if (!rawSong || rawSong.is_custom) return rawSong;
    const seed = SEED_SONGS.find((s) => Number(s.id) === Number(rawSong.id));
    if (!seed) return rawSong;
    return {
        ...rawSong,
        title: seed.title,
        artist: seed.artist,
        genre: seed.genre,
        difficulty_level: seed.difficulty_level,
        bpm: seed.bpm,
        time_signature: seed.time_signature || rawSong.time_signature || '4/4',
        tuning: seed.tuning,
        capo_fret: seed.capo_fret,
        tone_preset_json: seed.tone_preset_json || rawSong.tone_preset_json,
    };
}

/**
 * Garantiza que cualquier lección devuelta por MySQL o LocalStore incorpore el esquema
 * enriquecido v3 completo (9 módulos / 72 clases: pro_trick, step_by_step_plan,
 * troubleshooting, pass_criteria, dedos pivote, mano péndulo y ejercicio v3).
 *
 * @param {object} rawLesson Lección procedente de API o LocalStore.
 * @returns {object} Lección enriquecida con esquema v3 completo.
 */
export function ensureProLesson(rawLesson) {
    if (!rawLesson) return rawLesson;
    const seed = SEED_LESSONS.find((l) => Number(l.id) === Number(rawLesson.id));
    if (!seed) return rawLesson;

    const unlockedIds = SEED_UNLOCK_MAP[String(seed.id)] || [];
    const unlockedSongs = SEED_SONGS.filter((s) => unlockedIds.includes(s.id));

    return {
        ...rawLesson,
        id: seed.id,
        module_id: seed.module_id,
        order_index: seed.order_index,
        slug: seed.slug,
        title: seed.title,
        duration_min: seed.duration_min || seed.estimated_minutes || 15,
        estimated_minutes: seed.duration_min || seed.estimated_minutes || 15,
        difficulty_tag: seed.difficulty_tag || 'Principiante',
        objective: seed.objective,
        pro_trick: seed.pro_trick,
        step_by_step_plan: seed.step_by_step_plan || [],
        troubleshooting: seed.troubleshooting || [],
        pass_criteria: seed.pass_criteria || '',
        pivot_fingers: seed.pivot_fingers || [],
        strum_pattern: seed.strum_pattern || [],
        bpm_default: seed.bpm_default,
        theory_md: seed.theory_md || rawLesson.theory_md,
        fretboard_json: seed.fretboard_json || rawLesson.fretboard_json,
        tone_preset_json: seed.tone_preset_json || rawLesson.tone_preset_json,
        unlocked_songs_count: unlockedIds.length,
        unlocked_songs: unlockedSongs,
    };
}

/**
 * Calcula la ruta base relativa de la aplicación para funcionar tanto en / como en /subcarpeta/.
 *
 * @returns {string} Prefijo de URL sin barra final.
 */
function detectBasePath() {
    const path = window.location.pathname;
    if (path.endsWith('/index.html')) {
        return path.slice(0, -'/index.html'.length);
    }
    return path.endsWith('/') ? path.slice(0, -1) : '';
}

class ApiClient {
    constructor() {
        this.basePath = detectBasePath();
        this.backendAvailable = false;
        this.token = localStorage.getItem(TOKEN_STORAGE_KEY) || null;
        this.currentUser = null;
    }

    /**
     * Comprueba conectividad con /api/health y restaura sesión si existe token.
     *
     * @returns {Promise<{backendAvailable: boolean, user: object}>}
     */
    async init() {
        try {
            const res = await fetch(`${this.basePath}/api/health`, { method: 'GET' });
            const data = await res.json();
            this.backendAvailable = Boolean(res.ok && data && data.ok);
        } catch {
            this.backendAvailable = false;
        }

        if (this.backendAvailable && this.token) {
            try {
                const me = await this.request('GET', 'auth/me');
                this.currentUser = me.user;
                return { backendAvailable: true, user: this.currentUser };
            } catch {
                this.setToken(null);
            }
        }

        const local = LocalStore.loadState();
        this.currentUser = local.user;
        return { backendAvailable: this.backendAvailable, user: this.currentUser };
    }

    /**
     * Almacena o limpia el token Bearer en localStorage.
     *
     * @param {string | null} token Token JWT/HMAC o null para cerrar sesión.
     */
    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem(TOKEN_STORAGE_KEY, token);
        } else {
            localStorage.removeItem(TOKEN_STORAGE_KEY);
        }
    }

    /**
     * Indica si el usuario tiene sesión autenticada en servidor PHP.
     *
     * @returns {boolean}
     */
    isServerAuthenticated() {
        return Boolean(this.backendAvailable && this.token && this.currentUser && this.currentUser.id > 0);
    }

    /**
     * Ejecuta una petición HTTP JSON contra la API PHP.
     *
     * @param {string} method Verbo HTTP.
     * @param {string} route Ruta relativa bajo /api/.
     * @param {object | FormData | null} body Carga útil opcional.
     * @returns {Promise<any>} Respuesta JSON decodificada.
     */
    async request(method, route, body = null) {
        const headers = {};
        if (this.token) {
            headers.Authorization = `Bearer ${this.token}`;
        }

        const options = { method, headers };
        if (body instanceof FormData) {
            options.body = body;
        } else if (body !== null) {
            headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(body);
        }

        const response = await fetch(`${this.basePath}/api/${route}`, options);
        const payload = await response.json();
        if (!response.ok) {
            throw new Error(payload.message || `Error HTTP ${response.status}`);
        }
        return payload;
    }

    /**
     * Inicia sesión en servidor PHP.
     *
     * @param {string} email Correo del alumno.
     * @param {string} password Contraseña.
     * @returns {Promise<object>} Usuario autenticado.
     */
    async login(email, password) {
        const res = await this.request('POST', 'auth/login', { email, password });
        this.setToken(res.token);
        this.currentUser = res.user;
        return res.user;
    }

    /**
     * Registra una nueva cuenta en servidor PHP.
     *
     * @param {string} email Correo del alumno.
     * @param {string} password Contraseña.
     * @param {string} displayName Nombre visible.
     * @returns {Promise<object>} Usuario creado.
     */
    async register(email, password, displayName) {
        const res = await this.request('POST', 'auth/register', {
            email,
            password,
            display_name: displayName,
        });
        this.setToken(res.token);
        this.currentUser = res.user;
        return res.user;
    }

    /**
     * Cierra la sesión remota y vuelve al perfil local.
     *
     * @returns {Promise<object>} Perfil local restaurado.
     */
    async logout() {
        if (this.backendAvailable && this.token) {
            try {
                await this.request('POST', 'auth/logout');
            } catch {
                // Ignorar error de red al cerrar sesión
            }
        }
        this.setToken(null);
        this.currentUser = LocalStore.loadState().user;
        return this.currentUser;
    }

    /**
     * Actualiza preferencias del perfil (ej. modo zurdos, meta diaria, calibración).
     *
     * @param {object} patch Campos a actualizar.
     * @returns {Promise<object>} Perfil actualizado.
     */
    async updateProfile(patch) {
        if (this.isServerAuthenticated()) {
            const res = await this.request('PATCH', 'auth/profile', patch);
            this.currentUser = res.user;
            return res.user;
        }
        const state = LocalStore.loadState();
        state.user = { ...state.user, ...patch };
        LocalStore.saveState(state);
        this.currentUser = state.user;
        return state.user;
    }

    /**
     * Obtiene los módulos y lecciones dinámicamente (SEED_MODULES / SEED_LESSONS)
     * fusionando el progreso de servidor o LocalStore para paridad 100%.
     *
     * @returns {Promise<{modules: Array}>}
     */
    async getCurriculum() {
        const localData = LocalStore.getCurriculum();
        if (!this.backendAvailable) {
            return {
                modules: localData.modules.map((mod) => ({
                    ...mod,
                    lessons: mod.lessons.map((l) => ensureProLesson(l)),
                })),
            };
        }

        const srvData = await this.request('GET', 'curriculum');
        const srvProgressByLesson = new Map();
        (srvData.modules || []).forEach((m) => {
            (m.lessons || []).forEach((l) => {
                if (l.progress) {
                    srvProgressByLesson.set(Number(l.id), l.progress);
                }
            });
        });

        const localState = LocalStore.loadState();
        const modules = SEED_MODULES.map((mod) => ({
            ...mod,
            lessons: SEED_LESSONS
                .filter((l) => l.module_id === mod.id)
                .map((seedLesson) => {
                    const progress = this.isServerAuthenticated()
                        ? (srvProgressByLesson.get(seedLesson.id) || localState.lessonProgress[seedLesson.id] || { status: 'available', best_accuracy: 0, attempts_count: 0 })
                        : (localState.lessonProgress[seedLesson.id] || srvProgressByLesson.get(seedLesson.id) || { status: 'available', best_accuracy: 0, attempts_count: 0 });
                    return ensureProLesson({ ...seedLesson, progress });
                }),
        }));

        return { modules };
    }

    /**
     * Obtiene detalle completo de una lección enriquecida al esquema v3.
     *
     * @param {number} lessonId ID de lección.
     * @returns {Promise<{lesson: object}>}
     */
    async getLesson(lessonId) {
        if (this.backendAvailable) {
            try {
                const data = await this.request('GET', `lessons/${lessonId}`);
                return { lesson: ensureProLesson(data.lesson) };
            } catch {
                const fallback = LocalStore.getLesson(lessonId);
                return { lesson: ensureProLesson(fallback.lesson) };
            }
        }
        const data = LocalStore.getLesson(lessonId);
        return { lesson: ensureProLesson(data.lesson) };
    }

    /**
     * Aplica diagnóstico inicial de nivel marcando como completados los módulos previos
     * para que el plan diario y la academia arranquen en el punto exacto del alumno.
     *
     * @param {number} startModuleLevel Nivel inicial deseado (0 .. SEED_MODULES.length - 1).
     * @returns {Promise<{nextLessonId: number}>}
     */
    async applyDiagnosticLevel(startModuleLevel) {
        const maxLevel = Math.max(0, SEED_MODULES.length - 1);
        const lvl = Math.max(0, Math.min(maxLevel, Number(startModuleLevel) || 0));
        const targetMod = SEED_MODULES.find((m) => m.level === lvl) || SEED_MODULES[0];
        const firstLesson = SEED_LESSONS.find((l) => l.module_id === targetMod.id) || SEED_LESSONS[0];
        const firstLessonId = firstLesson.id;

        if (this.isServerAuthenticated()) {
            for (let id = 1; id < firstLessonId; id++) {
                await this.saveLessonProgress(id, { accuracy: 90, duration_seconds: 120 });
            }
            return { nextLessonId: firstLessonId };
        }

        const state = LocalStore.loadState();
        state.lessonProgress = {};
        for (let id = 1; id < firstLessonId; id++) {
            state.lessonProgress[id] = {
                status: 'completed',
                best_accuracy: 90,
                attempts_count: 1,
                last_practiced_at: new Date().toISOString(),
            };
        }
        state.lessonProgress[firstLessonId] = {
            status: 'available',
            best_accuracy: 0,
            attempts_count: 0,
        };
        state.user.xp = Math.max(state.user.xp, lvl * 350);
        state.user.level = Math.max(state.user.level, lvl);
        LocalStore.saveState(state);
        this.currentUser = state.user;
        return { nextLessonId: firstLessonId };
    }

    /**
     * Guarda progreso de una lección completada o practicada.
     *
     * @param {number} lessonId ID de lección.
     * @param {{accuracy: number, duration_seconds: number}} payload Datos del intento.
     * @returns {Promise<object>}
     */
    async saveLessonProgress(lessonId, payload) {
        if (this.isServerAuthenticated()) {
            try {
                const res = await this.request('POST', `lessons/${lessonId}/progress`, payload);
                if (res.user_stats) {
                    Object.assign(this.currentUser, res.user_stats);
                }
                return res;
            } catch {
                // Si la BD remota aún no tiene la fila > 42, guardar en almacenamiento local
            }
        }
        const state = LocalStore.loadState();
        const prev = state.lessonProgress[lessonId] || { status: 'available', best_accuracy: 0, attempts_count: 0 };
        const acc = payload.accuracy || 0;
        const status = acc >= 95 ? 'mastered' : (acc >= 80 || prev.status === 'completed' || prev.status === 'mastered' ? 'completed' : 'in_progress');
        state.lessonProgress[lessonId] = {
            status,
            best_accuracy: Math.max(prev.best_accuracy, acc),
            attempts_count: prev.attempts_count + 1,
            last_practiced_at: new Date().toISOString(),
        };
        if (acc >= 80 && lessonId < SEED_LESSONS.length && !state.lessonProgress[lessonId + 1]) {
            state.lessonProgress[lessonId + 1] = { status: 'available', best_accuracy: 0, attempts_count: 0 };
        }
        if (acc < 85) {
            const lInfo = SEED_LESSONS.find((l) => l.id === Number(lessonId));
            LocalStore.upsertSrs(state, 'lesson', `lesson:${lessonId}`, `Lección: ${lInfo ? lInfo.title : lessonId}`, acc);
        }
        const xpGain = Math.max(10, Math.round((payload.duration_seconds || 60) / 60 * 10) + (acc >= 80 ? 50 : 0));
        const stats = LocalStore.awardXp(state, xpGain);
        LocalStore.saveState(state);
        this.currentUser = state.user;
        return { progress: state.lessonProgress[lessonId], xp_gained: xpGain, user_stats: stats };
    }

    /**
     * Lista canciones según filtros activos sincronizadas con el catálogo curado v3.
     *
     * @param {object} filters Filtros (level, genre, tuning, q).
     * @returns {Promise<{total: number, songs: Array}>}
     */
    async getSongs(filters = {}) {
        if (this.backendAvailable) {
            const qs = new URLSearchParams();
            Object.entries(filters).forEach(([k, v]) => {
                if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
            });
            const res = await this.request('GET', `songs?${qs.toString()}`);
            return { ...res, songs: (res.songs || []).map((s) => ensureProSong(s)) };
        }
        return LocalStore.getSongs(filters);
    }

    /**
     * Obtiene detalle completo y chart musical de una canción.
     *
     * @param {number} songId ID de canción.
     * @returns {Promise<{song: object}>}
     */
    async getSong(songId) {
        if (this.backendAvailable) {
            const res = await this.request('GET', `songs/${songId}`);
            res.song = ensureSongChart(ensureProSong(res.song));
            return res;
        }
        return LocalStore.getSong(songId);
    }

    /**
     * Guarda maestría, bucles A-B y compases débiles de una canción.
     *
     * @param {number} songId ID de canción.
     * @param {object} payload Métricas de práctica.
     * @returns {Promise<object>}
     */
    async saveSongMastery(songId, payload) {
        if (this.isServerAuthenticated()) {
            const res = await this.request('POST', `songs/${songId}/mastery`, payload);
            if (res.user_stats) Object.assign(this.currentUser, res.user_stats);
            return res;
        }
        const state = LocalStore.loadState();
        const prev = state.songMastery[songId] || { max_speed_pct: 0, best_accuracy_pct: 0, current_tier: 'standard', practice_seconds: 0, saved_loops_json: [], weak_bars_json: [], is_favorite: false };
        const updated = {
            max_speed_pct: Math.max(prev.max_speed_pct, payload.max_speed_pct || 0),
            best_accuracy_pct: Math.max(prev.best_accuracy_pct, payload.accuracy_pct || 0),
            current_tier: payload.tier || prev.current_tier,
            practice_seconds: prev.practice_seconds + (payload.practice_seconds || 0),
            saved_loops_json: payload.saved_loops_json ?? prev.saved_loops_json,
            weak_bars_json: payload.weak_bars ?? prev.weak_bars_json,
            is_favorite: payload.is_favorite ?? prev.is_favorite,
            last_played_at: new Date().toISOString(),
        };
        state.songMastery[songId] = updated;
        if (Array.isArray(payload.weak_bars)) {
            const sInfo = [...state.customSongs, ...SEED_SONGS].find((s) => s.id === Number(songId));
            payload.weak_bars.slice(0, 5).forEach((barNum) => {
                LocalStore.upsertSrs(state, 'song_bar', `song:${songId}:bar:${barNum}`, `${sInfo ? sInfo.title : 'Canción'} (Compás ${barNum})`, 65);
            });
        }
        const xpGain = Math.max(5, Math.round((payload.practice_seconds || 0) / 60 * 10));
        const stats = LocalStore.awardXp(state, xpGain);
        LocalStore.saveState(state);
        this.currentUser = state.user;
        return { mastery: updated, xp_gained: xpGain, user_stats: stats };
    }

    /**
     * Obtiene historial de cambios en 1 minuto.
     *
     * @param {string} chordA Primer acorde opcional.
     * @param {string} chordB Segundo acorde opcional.
     * @returns {Promise<{records: Array, personal_bests: Array}>}
     */
    async getChordChanges(chordA = '', chordB = '') {
        if (this.isServerAuthenticated()) {
            const qs = new URLSearchParams({ chord_a: chordA, chord_b: chordB });
            return this.request('GET', `chord-changes?${qs.toString()}`);
        }
        const state = LocalStore.loadState();
        const filtered = chordA && chordB
            ? state.chordChanges.filter((r) => (r.chord_a === chordA && r.chord_b === chordB) || (r.chord_a === chordB && r.chord_b === chordA))
            : state.chordChanges;
        const bestMap = {};
        state.chordChanges.forEach((r) => {
            const key = [r.chord_a, r.chord_b].sort().join('|');
            bestMap[key] = Math.max(bestMap[key] || 0, r.changes_per_minute);
        });
        return {
            records: [...filtered].reverse().slice(0, 40),
            personal_bests: Object.entries(bestMap).map(([k, v]) => {
                const [a, b] = k.split('|');
                return { chord_a: a, chord_b: b, best_cpm: v };
            }),
        };
    }

    /**
     * Registra un intento del Entrenador de Cambios en 1 Minuto.
     *
     * @param {{chord_a: string, chord_b: string, changes_per_minute: number, detection_mode: string}} payload
     * @returns {Promise<object>}
     */
    async saveChordChange(payload) {
        if (this.isServerAuthenticated()) {
            const res = await this.request('POST', 'chord-changes', payload);
            if (res.user_stats) Object.assign(this.currentUser, res.user_stats);
            return res;
        }
        const state = LocalStore.loadState();
        const prevBest = state.chordChanges
            .filter((r) => (r.chord_a === payload.chord_a && r.chord_b === payload.chord_b) || (r.chord_a === payload.chord_b && r.chord_b === payload.chord_a))
            .reduce((max, r) => Math.max(max, r.changes_per_minute), 0);

        state.chordChanges.push({ ...payload, id: Date.now(), recorded_at: new Date().toISOString() });
        if (payload.changes_per_minute < 30) {
            const ref = [payload.chord_a, payload.chord_b].sort().join('-');
            LocalStore.upsertSrs(state, 'chord_change', `chord:${ref}`, `Cambios ${payload.chord_a} ↔ ${payload.chord_b}`, Math.min(100, (payload.changes_per_minute / 40) * 100));
        }
        const isPr = payload.changes_per_minute > prevBest;
        const xpGain = 10 + (isPr ? 25 : 0);
        const stats = LocalStore.awardXp(state, xpGain);
        LocalStore.saveState(state);
        this.currentUser = state.user;
        return { is_new_pr: isPr, previous_best: prevBest, xp_gained: xpGain, user_stats: stats };
    }

    /**
     * Genera la micro-sesión diaria inteligente (15 / 20 / 30 min · regla 20% / 30% / 50%)
     * con filtro rápido de idioma Indie-Rock (all | es | en) y par de One-Minute Changes integrado.
     *
     * @param {number} minutes Duración total en minutos (15, 20 o 30).
     * @param {string} langFilter Filtro idioma/género ('all' | 'es' | 'en' | 'rock' | 'indie_uk' | 'indie_es').
     * @returns {Promise<{routine: object}>}
     */
    async generateRoutine(minutes = 15, langFilter = 'all') {
        const warmupMin = Math.max(3, Math.round(minutes * 0.2));
        const lessonMin = Math.max(4, Math.round(minutes * 0.3));
        const songMin = Math.max(5, minutes - warmupMin - lessonMin);

        let due = [];
        let targetLesson = null;

        if (this.backendAvailable && this.isServerAuthenticated()) {
            const srv = await this.request('GET', `routine/generate?minutes=${minutes}&genre=${encodeURIComponent(langFilter)}`);
            const rawBlocks = srv.routine?.blocks || [];
            due = rawBlocks[0]?.srs_items || [];
            targetLesson = ensureProLesson(rawBlocks[1]?.lesson || SEED_LESSONS[0]);
        } else {
            const state = LocalStore.loadState();
            const nowIso = new Date().toISOString();
            due = state.srsItems.filter((i) => i.next_review_at <= nowIso).slice(0, 3);
            const found = SEED_LESSONS.find((l) => {
                const st = state.lessonProgress[l.id]?.status;
                return !st || st === 'available' || st === 'in_progress';
            }) || SEED_LESSONS[SEED_LESSONS.length - 1];
            targetLesson = ensureProLesson(found);
        }

        const matchesLang = (s) => {
            if (langFilter === 'all') return true;
            if (langFilter === 'es' || langFilter === 'indie_es') return s.genre === 'indie_es';
            if (langFilter === 'en') return s.genre === 'rock' || s.genre === 'indie_uk';
            return s.genre === langFilter;
        };

        // Elegir canción directamente vinculada a la clase del día filtrada por idioma ES/EN
        const unlockedForLesson = (targetLesson.unlocked_songs || []).filter(matchesLang);
        const maxDiff = Math.min(4, Math.floor(((targetLesson.id - 1) / Math.max(1, SEED_LESSONS.length)) * 5));
        const fallbackPool = SEED_SONGS.filter((s) => s.difficulty_level <= maxDiff && matchesLang(s));
        const chosenPool = unlockedForLesson.length > 0 ? unlockedForLesson : (fallbackPool.length > 0 ? fallbackPool : SEED_SONGS);
        const rawSong = chosenPool[Math.floor(Math.random() * chosenPool.length)] || SEED_SONGS[0];
        const song = ensureSongChart(rawSong);

        // Par de cambios en 1 minuto solo cuando el alumno ya conoce esos acordes (nunca en Módulo 0)
        const learnedPairs = getLearnedChangePairs(targetLesson.id);
        let oneMinutePair = null;
        if (learnedPairs.length > 0) {
            const newestPairs = learnedPairs.filter((p) => p.minLesson === targetLesson.id);
            oneMinutePair = newestPairs.length > 0
                ? newestPairs[0]
                : learnedPairs[(targetLesson.id - 1) % learnedPairs.length];
        }

        const warmupExercise = oneMinutePair
            ? (targetLesson.id <= 16
                ? 'Pulso de púa a 45° + 1 minuto de cambios limpios con dedos pivote'
                : 'Araña cromática 1-2-3-4 en corcheas + 1 minuto de cambios limpios')
            : 'Afinación + pulso de púa a 45° y dedos 1-2-3-4 lentos (sin acordes aún)';

        return {
            routine: {
                total_minutes: minutes,
                lang_filter: langFilter,
                blocks: [
                    {
                        id: 'warmup',
                        title: oneMinutePair
                            ? '1. Calentamiento + SRS + Cambios 1-Min'
                            : '1. Calentamiento: Púa 45° y Sincronía',
                        minutes: warmupMin,
                        percentage: 20,
                        exercise: warmupExercise,
                        one_minute_pair: oneMinutePair,
                        srs_items: due,
                    },
                    {
                        id: 'lesson',
                        title: '2. Clase del Día (Escalera 65% → 100%)',
                        minutes: lessonMin,
                        percentage: 30,
                        lesson: targetLesson,
                    },
                    {
                        id: 'repertoire',
                        title: '3. Canción Indie/Rock Aplicada',
                        minutes: songMin,
                        percentage: 50,
                        song,
                    },
                ],
            },
        };
    }

    /**
     * Registra una sesión de rutina diaria completada.
     *
     * @param {object} payload Duración y bloques completados.
     * @returns {Promise<object>}
     */
    async savePracticeSession(payload) {
        if (this.isServerAuthenticated()) {
            const res = await this.request('POST', 'practice-sessions', payload);
            if (res.user_stats) Object.assign(this.currentUser, res.user_stats);
            return res;
        }
        const state = LocalStore.loadState();
        const xp = Math.max(10, Math.round(((payload.duration_seconds || 600) / 60) * 10));
        state.practiceSessions.push({
            session_date: new Date().toISOString().slice(0, 10),
            duration_seconds: payload.duration_seconds || 600,
            xp_earned: xp,
        });
        const stats = LocalStore.awardXp(state, xp);
        LocalStore.saveState(state);
        this.currentUser = state.user;
        return { xp_gained: xp, user_stats: stats };
    }

    /**
     * Obtiene estadísticas para el panel principal.
     *
     * @returns {Promise<object>}
     */
    async getDashboardStats() {
        if (this.isServerAuthenticated()) {
            const res = await this.request('GET', 'stats/dashboard');
            if (res && res.summary) {
                res.summary.lessons_total = Math.max(SEED_LESSONS.length, Number(res.summary.lessons_total) || 0);
            }
            return res;
        }
        const state = LocalStore.loadState();
        const lessonsCompleted = Object.values(state.lessonProgress).filter((p) => p.status === 'completed' || p.status === 'mastered').length;
        const songsPracticed = Object.keys(state.songMastery).length;
        const totalSec = Object.values(state.songMastery).reduce((sum, m) => sum + (m.practice_seconds || 0), 0);
        const nowIso = new Date().toISOString();
        const dueSrs = state.srsItems.filter((i) => i.next_review_at <= nowIso).length;

        return {
            user: state.user,
            summary: {
                lessons_completed: lessonsCompleted,
                lessons_total: SEED_LESSONS.length,
                songs_practiced: songsPracticed,
                songs_total: 200 + state.customSongs.length,
                total_practice_minutes: Math.round(totalSec / 60),
                due_srs_count: dueSrs,
            },
            srs_items: state.srsItems,
            recent_activity: state.practiceSessions.slice(-14),
        };
    }

    /**
     * Guarda una canción importada desde MP3 en IndexedDB + servidor (si hay sesión).
     *
     * @param {{title: string, artist: string, bpm: number, arrayBuffer: ArrayBuffer, mimeType: string, sync_notes_json: object}} data
     * @returns {Promise<object>}
     */
    async saveImportedMp3Song(data) {
        const audioKey = `mp3_${Date.now()}`;
        await saveLocalAudioBlob(audioKey, data.arrayBuffer, data.mimeType || 'audio/mpeg');

        if (this.isServerAuthenticated()) {
            const form = new FormData();
            form.append('provider', 'local_browser');
            form.append('title', data.title);
            form.append('artist', data.artist);
            form.append('bpm', String(data.bpm));
            form.append('sync_notes_json', JSON.stringify(data.sync_notes_json));
            const res = await this.request('POST', 'mp3-jobs', form);
            return { ...res, localAudioKey: audioKey };
        }

        const state = LocalStore.loadState();
        const newId = 10000 + state.customSongs.length + 1;
        const newSong = {
            id: newId,
            title: data.title,
            artist: data.artist,
            genre: 'custom',
            difficulty_level: 1,
            bpm: data.bpm,
            time_signature: '4/4',
            tuning: 'Standard E',
            capo_fret: 0,
            is_custom: 1,
            tone_preset_json: { amp: 'crunch', pickup: 'bridge', reverb: 25 },
            stems_json: {
                mode: 'local_audio',
                localAudioKey: audioKey,
                tracks: { guitar: { gain: 1 }, drums: { gain: 0.9 }, bass: { gain: 0.85 }, other: { gain: 0.7 } },
            },
            sync_notes_json: data.sync_notes_json,
        };
        state.customSongs.unshift(newSong);
        state.mp3Jobs.unshift({ id: Date.now(), song_id: newId, title: data.title, status: 'completed', provider: 'local_browser', created_at: new Date().toISOString() });
        LocalStore.saveState(state);
        return { song_id: newId, song: newSong, status: 'completed', provider: 'local_browser' };
    }
}

export const apiClient = new ApiClient();
