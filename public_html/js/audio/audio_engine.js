/**
 * Motor Maestro de Audio y Reloj Sincronizado (<15ms).
 * Usa un ancla temporal hardware única (playbackOriginTime en AudioContext.currentTime)
 * para garantizar sincronización perfecta entre Batería, Bajo, Teclados, Guitarra y Tablatura.
 */

import { StemsMixer } from './stems_mixer.js';
import { GuitarSynth } from './synth_guitar.js';
import { RhythmSynth } from './synth_rhythm.js';
import { createTimePitchWorklet } from './worklet_timeshift.js';
import { getStringFretMidi } from '../config/tunings.js';
import { chordToFretNotes, MINI_BARRE_VARIANTS } from '../config/chords.js';
import { getBuiltInSongStems } from '../config/real_stems_manifest.js';
import { loadLocalAudioBlob, loadSongRealStems } from '../store/local_store.js';

export class AudioEngine {
    constructor() {
        this.ctx = null;
        this.mixer = null;
        this.guitarSynth = null;
        this.rhythmSynth = null;
        this.workletNode = null;

        this.isPlaying = false;
        this.isWaitingForNote = false;
        this.waitingEvent = null;

        this.song = null;
        this.chart = null;
        this.tier = 'standard';
        this.cachedEventsKey = '';
        this.cachedEventsList = [];

        this.speedPct = 100;
        this.transposeSemitones = 0;
        this.a4Hz = 440;
        this.userLatencyMs = 0;
        this.countInEnabled = true;

        this.loopEnabled = false;
        this.loopStartBar = 1;
        this.loopEndBar = 4;
        this.autoSpeedEnabled = false;
        this.targetSpeedPct = 100;
        this.cleanLoopsStreak = 0;

        // Entrenamiento activo: claqueta de subdivisión y modo alterno Guía / Solo Banda
        this.metronomeMode = 'off'; // 'off' | 'quarters' | 'eighths'
        this.coachDropOutEnabled = false;
        this.loopIteration = 1;

        this.waitModeEnabled = false;
        this.currentBeat = 0;
        this.totalBeats = 16;
        this.beatsPerBar = 4;

        // Ancla temporal única en segundos de AudioContext (evita deriva y jitter)
        this.playbackOriginTime = 0;
        this.entryCtxTime = 0;
        this.countInStartCtxTime = 0;
        this.countInTotalBeats = 4;
        this.schedulerTimerId = null;
        this.rafId = null;
        this.scheduledEvents = new Set();
        this.lastScheduledBeat = -0.01;

        this.importedBuffer = null;
        this.importedSource = null;
        this.customStemBuffers = null;
        this.customStemSources = [];
        this.customAudioOffsetSec = 0;
        this.centerSuppressionLevel = 0.75;
        this.playSynthGuitarOverRealAudio = false;
        this.useBuiltInStems = true;
        this.stemsSourceMode = 'none'; // 'none' | 'indexeddb' | 'builtin'
        this.stemBufferCache = new Map(); // LRU (máximo 2 canciones decodificadas)
        this.loadGeneration = 0;
        this.activeFetchAbort = null;

        this.loopHits = 0;
        this.loopTotal = 0;
        this.missedBars = new Set();

        this.callbacks = {
            onFrame: null,
            onLoopComplete: null,
            onWaitStateChange: null,
            onPlaybackEnd: null,
            onAudioSourceChange: null,
        };
    }

    /**
     * Inicializa el AudioContext y el grafo de mezcla; solo reanuda el audio si proviene de gesto de usuario.
     *
     * @param {boolean} resumeNow True cuando el usuario pulsa Play o interactúa directamente.
     * @returns {Promise<AudioContext>}
     */
    async ensureContext(resumeNow = true) {
        if (!this.ctx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new Ctx({ latencyHint: 'interactive' });
            this.mixer = new StemsMixer(this.ctx);
            this.guitarSynth = new GuitarSynth(this.ctx, this.mixer.getChannelNode('guitar'));
            this.rhythmSynth = new RhythmSynth(this.ctx, this.mixer);
            this.workletNode = await Promise.race([
                createTimePitchWorklet(this.ctx),
                new Promise((resolve) => setTimeout(() => resolve(null), 500)),
            ]).catch(() => null);
            if (this.workletNode) {
                this.workletNode.connect(this.mixer.getChannelNode('other'));
            }
        }
        if (resumeNow && this.ctx.state === 'suspended') {
            await this.ctx.resume().catch(() => {});
        }
        return this.ctx;
    }

    /**
     * Carga una canción o ejercicio y resuelve pistas reales adjuntas en IndexedDB si existen.
     *
     * @param {object} song Registro completo con sync_notes_json y tone_preset_json.
     * @param {string} tier Capa inicial (basic, standard, full).
     */
    async loadSong(song, tier = 'standard') {
        this.stop();
        await this.ensureContext(false);

        this.song = song;
        this.chart = song.sync_notes_json;
        this.tier = tier;
        this.cachedEventsKey = '';
        this.cachedEventsList = [];
        this.guitarSynth.applyTonePreset(song.tone_preset_json);

        const ts = (this.chart && this.chart.time_signature) || song.time_signature || '4/4';
        this.beatsPerBar = Number(ts.split('/')[0]) || 4;
        const totalBars = (this.chart && this.chart.total_bars) || 4;
        this.totalBeats = totalBars * this.beatsPerBar;

        this.loopStartBar = 1;
        this.loopEndBar = totalBars;
        this.currentBeat = 0;
        this.loopIteration = 1;

        await this.reloadAttachedAudio();
    }

    /**
     * Configura la claqueta pedagógica sincronizada al reloj maestro.
     *
     * @param {'off'|'quarters'|'eighths'} mode Modo de claqueta.
     */
    setMetronomeMode(mode) {
        this.metronomeMode = ['off', 'quarters', 'eighths'].includes(mode) ? mode : 'off';
    }

    /**
     * Activa o desactiva el Modo Entrenador Alterno (1 vuelta con guitarra guía, 1 vuelta solo banda).
     *
     * @param {boolean} enabled True para alternar guía/banda en cada bucle.
     */
    setCoachDropOut(enabled) {
        this.coachDropOutEnabled = Boolean(enabled);
        this.loopIteration = 1;
    }

    /**
     * Indica si en la vuelta actual el entrenador silencia automáticamente la guitarra guía.
     *
     * @returns {boolean}
     */
    isGuideSuppressedByCoach() {
        return Boolean(this.coachDropOutEnabled && (this.loopIteration % 2 === 0));
    }

    /**
     * Activa o desactiva la carga automática de los 5 stems reales integrados.
     *
     * @param {boolean} enabled True para usar stems reales de public_html/canciones/.
     * @returns {Promise<boolean>} True si hay audio real cargado tras el cambio.
     */
    async setUseBuiltInStems(enabled) {
        this.useBuiltInStems = Boolean(enabled);
        if (!this.song) return false;
        if (this.isPlaying) this.pause();
        return this.reloadAttachedAudio();
    }

    /**
     * Notifica al UI el origen de audio activo (loading, builtin, indexeddb o synth).
     *
     * @param {'loading'|'builtin'|'indexeddb'|'synth'} mode Estado del origen de audio.
     * @param {object} meta Metadatos adicionales (count, folder, fallback).
     */
    emitAudioSourceChange(mode, meta = {}) {
        if (this.callbacks.onAudioSourceChange) {
            this.callbacks.onAudioSourceChange(mode, meta);
        }
    }

    /**
     * Restablece totalBeats a la duración base del chart antes de aplicar audio real.
     */
    resetTotalBeatsToChart() {
        const totalBars = (this.chart && this.chart.total_bars) || 4;
        this.totalBeats = totalBars * this.beatsPerBar;
    }

    /**
     * Guarda una entrada en la caché LRU de stems decodificados (máximo 2 canciones en RAM).
     *
     * @param {string} folder Nombre de carpeta de la canción.
     * @param {Record<string, AudioBuffer>} buffers Mapa canal -> AudioBuffer.
     * @param {number} maxDur Duración máxima en segundos.
     */
    cacheDecodedStems(folder, buffers, maxDur) {
        if (this.stemBufferCache.has(folder)) {
            this.stemBufferCache.delete(folder);
        }
        while (this.stemBufferCache.size >= 2) {
            const oldestKey = this.stemBufferCache.keys().next().value;
            this.stemBufferCache.delete(oldestKey);
        }
        this.stemBufferCache.set(folder, { buffers, maxDur });
    }

    /**
     * Carga audio real (IndexedDB manual, MP3 importado o stems integrados en ./canciones/)
     * asociado a la canción actual. Si falla o está desactivado, vuelve a banda sintetizada.
     *
     * @returns {Promise<boolean>}
     */
    async reloadAttachedAudio() {
        const gen = ++this.loadGeneration;
        if (this.activeFetchAbort) {
            this.activeFetchAbort.abort();
            this.activeFetchAbort = null;
        }

        this.importedBuffer = null;
        this.customStemBuffers = null;
        this.customAudioOffsetSec = 0;
        this.stemsSourceMode = 'none';
        this.resetTotalBeatsToChart();

        if (!this.song) {
            this.emitAudioSourceChange('synth', {});
            return false;
        }

        // Prioridad 1: Stems o MP3 subidos manualmente en IndexedDB
        if (this.song.id > 0) {
            const realStems = await loadSongRealStems(this.song.id).catch(() => null);
            if (gen !== this.loadGeneration) return false;
            if (realStems && realStems.tracks) {
                this.customAudioOffsetSec = Number(realStems.offsetSec) || 0;
                this.centerSuppressionLevel = realStems.suppressCenter === false ? 0 : 0.75;
                if (realStems.mode === 'single_mp3' && realStems.tracks.backing) {
                    this.importedBuffer = await this.ctx.decodeAudioData(realStems.tracks.backing.slice(0));
                    if (gen !== this.loadGeneration) return false;
                    this.stemsSourceMode = 'indexeddb';
                    this.syncTotalBeatsToRealAudio(this.importedBuffer.duration);
                    this.emitAudioSourceChange('indexeddb', { count: 1, mode: 'single_mp3' });
                    return true;
                }
                if (realStems.mode === 'multi_stems') {
                    const decoded = {};
                    let maxDur = 0;
                    for (const ch of ['drums', 'bass', 'other', 'guitar', 'melody']) {
                        if (realStems.tracks[ch]) {
                            decoded[ch] = await this.ctx.decodeAudioData(realStems.tracks[ch].slice(0));
                            if (gen !== this.loadGeneration) return false;
                            maxDur = Math.max(maxDur, decoded[ch].duration);
                        }
                    }
                    if (Object.keys(decoded).length > 0) {
                        this.customStemBuffers = decoded;
                        this.stemsSourceMode = 'indexeddb';
                        this.syncTotalBeatsToRealAudio(maxDur);
                        this.emitAudioSourceChange('indexeddb', { count: Object.keys(decoded).length, mode: 'multi_stems' });
                        return true;
                    }
                }
            }
        }

        // Prioridad 2: MP3 importado en el navegador
        if (this.song.stems_json && this.song.stems_json.localAudioKey) {
            const blobRec = await loadLocalAudioBlob(this.song.stems_json.localAudioKey).catch(() => null);
            if (gen !== this.loadGeneration) return false;
            if (blobRec && blobRec.buffer) {
                this.importedBuffer = await this.ctx.decodeAudioData(blobRec.buffer.slice(0));
                if (gen !== this.loadGeneration) return false;
                this.stemsSourceMode = 'indexeddb';
                this.syncTotalBeatsToRealAudio(this.importedBuffer.duration);
                this.emitAudioSourceChange('indexeddb', { count: 1, mode: 'local_import' });
                return true;
            }
        }

        // Prioridad 3: Stems reales integrados en public_html/canciones/
        const spec = this.useBuiltInStems ? getBuiltInSongStems(this.song) : null;
        if (spec) {
            if (this.stemBufferCache.has(spec.folder)) {
                const cached = this.stemBufferCache.get(spec.folder);
                this.stemBufferCache.delete(spec.folder);
                this.stemBufferCache.set(spec.folder, cached);
                this.customStemBuffers = cached.buffers;
                this.stemsSourceMode = 'builtin';
                this.syncTotalBeatsToRealAudio(cached.maxDur);
                this.emitAudioSourceChange('builtin', { count: Object.keys(cached.buffers).length, folder: spec.folder, cached: true });
                return true;
            }

            this.emitAudioSourceChange('loading', { folder: spec.folder });
            const controller = new AbortController();
            this.activeFetchAbort = controller;

            try {
                const entries = Object.entries(spec.urls);
                const settled = await Promise.allSettled(entries.map(async ([channel, url]) => {
                    const res = await fetch(url, { signal: controller.signal });
                    if (!res.ok) throw new Error(`HTTP ${res.status} en ${url}`);
                    const rawBuf = await res.arrayBuffer();
                    if (gen !== this.loadGeneration) throw new Error('stale_load');
                    const audioBuf = await this.ctx.decodeAudioData(rawBuf);
                    return { channel, audioBuf };
                }));

                if (gen !== this.loadGeneration) return false;

                const decoded = {};
                let maxDur = 0;
                for (const item of settled) {
                    if (item.status === 'fulfilled') {
                        decoded[item.value.channel] = item.value.audioBuf;
                        maxDur = Math.max(maxDur, item.value.audioBuf.duration);
                    }
                }

                if (Object.keys(decoded).length > 0) {
                    this.cacheDecodedStems(spec.folder, decoded, maxDur);
                    this.customStemBuffers = decoded;
                    this.stemsSourceMode = 'builtin';
                    this.syncTotalBeatsToRealAudio(maxDur);
                    this.emitAudioSourceChange('builtin', { count: Object.keys(decoded).length, folder: spec.folder });
                    return true;
                }
            } catch {
                if (gen !== this.loadGeneration) return false;
            } finally {
                if (this.activeFetchAbort === controller) {
                    this.activeFetchAbort = null;
                }
            }

            this.emitAudioSourceChange('synth', { fallback: true });
            return false;
        }

        this.emitAudioSourceChange('synth', {});
        return false;
    }

    /**
     * Ajusta totalBeats a la duración real del audio adjunto para no cortar la canción.
     *
     * @param {number} durationSec Duración total del AudioBuffer en segundos.
     */
    syncTotalBeatsToRealAudio(durationSec) {
        if (!durationSec || durationSec <= 0) return;
        const beatSec = this.getBeatDurationSec();
        const audioBeats = Math.ceil(Math.max(1, durationSec - this.customAudioOffsetSec) / beatSec);
        if (audioBeats > this.totalBeats) {
            this.totalBeats = audioBeats;
        }
    }

    /**
     * Ajusta en vivo el nivel de atenuación del canal central (0..1) sin cortar graves.
     *
     * @param {number} level Nivel entre 0 y 1.
     */
    setCenterSuppression(level) {
        this.centerSuppressionLevel = Math.max(0, Math.min(1, Number(level) || 0));
        if (this.workletNode && this.ctx) {
            this.workletNode.parameters.get('midSideCancel').setValueAtTime(this.centerSuppressionLevel, this.ctx.currentTime);
        }
    }

    /**
     * Indica si la canción actual usa pistas reales adjuntas por el usuario.
     *
     * @returns {boolean}
     */
    hasRealAudioAttached() {
        return Boolean(this.importedBuffer || this.customStemBuffers);
    }

    /**
     * Devuelve los eventos de la capa activa con caché y adaptación a la afinación de la canción.
     *
     * @returns {Array<object>}
     */
    getActiveEvents() {
        if (!this.chart || !this.chart.layers) {
            return [];
        }
        const cacheKey = `${this.song?.id || 0}_${this.tier}_${this.chart.version || 1}`;
        if (this.cachedEventsKey === cacheKey) {
            return this.cachedEventsList;
        }

        const layers = this.chart.layers;
        let list = layers[this.tier];
        if (!list || list.length === 0) {
            list = layers.standard && layers.standard.length > 0 ? layers.standard : (layers.basic || []);
        }

        const tuning = (this.song && this.song.tuning) || 'Standard E';
        const useMiniBarre = this.tier === 'basic';
        this.cachedEventsList = list.map((ev, index) => {
            const startBeat = (ev.bar - 1) * this.beatsPerBar + (ev.beat - 1);
            const hasMiniReplacement = Boolean(useMiniBarre && ev.chord && MINI_BARRE_VARIANTS[ev.chord] && tuning !== 'Drop D' && tuning !== 'Drop C' && tuning !== 'Open D' && tuning !== 'Open G');
            const notes = hasMiniReplacement
                ? chordToFretNotes(ev.chord, tuning, { miniBarre: true })
                : (ev.notes && ev.notes.length > 0 ? ev.notes : (ev.chord ? chordToFretNotes(ev.chord, tuning, { miniBarre: useMiniBarre }) : []));
            return {
                ...ev,
                notes,
                isMiniBarre: hasMiniReplacement,
                id: `${this.tier}_${index}`,
                startBeat,
                endBeat: startBeat + (ev.duration || 1),
            };
        }).sort((a, b) => a.startBeat - b.startBeat);

        this.cachedEventsKey = cacheKey;
        return this.cachedEventsList;
    }

    /**
     * Indica si la capa activa está aplicando simplificación Mini-Cejilla en algún acorde de la canción.
     *
     * @returns {boolean}
     */
    isMiniBarreActive() {
        return this.getActiveEvents().some((ev) => ev.isMiniBarre);
    }

    /**
     * Salta directamente a un compás concreto manteniendo el ancla temporal exacta.
     *
     * @param {number} barNumber Compás destino (1..totalBars).
     */
    seekToBar(barNumber) {
        const totalBars = Math.ceil(this.totalBeats / this.beatsPerBar);
        const targetBar = Math.max(1, Math.min(totalBars, Math.round(barNumber)));
        const wasPlaying = this.isPlaying;
        this.pause();
        this.currentBeat = (targetBar - 1) * this.beatsPerBar;
        this.lastScheduledBeat = this.currentBeat - 0.001;
        this.scheduledEvents.clear();
        if (wasPlaying) {
            this.isPlaying = true;
            this.beginAudioClock(this.ctx.currentTime + 0.03);
        }
    }

    /**
     * Inicia o reanuda la reproducción sincronizada.
     */
    async start() {
        await this.ensureContext(true);
        if (this.isPlaying) return;

        this.isPlaying = true;
        this.isWaitingForNote = false;
        this.waitingEvent = null;
        this.scheduledEvents.clear();
        this.loopHits = 0;
        this.loopTotal = 0;
        this.mixer.setSuspendedGain(false);

        // Esperar brevemente a que los samples de batería pre-renderizados estén listos
        if (this.rhythmSynth && this.rhythmSynth.ready) {
            await Promise.race([
                this.rhythmSynth.ready,
                new Promise((resolve) => setTimeout(resolve, 500)),
            ]).catch(() => {});
        }

        if (this.loopEnabled) {
            this.currentBeat = (this.loopStartBar - 1) * this.beatsPerBar;
        }
        this.lastScheduledBeat = this.currentBeat - 0.001;

        if (this.countInEnabled) {
            this.scheduleCountIn();
        } else {
            this.countInStartCtxTime = 0;
            this.beginAudioClock(this.ctx.currentTime + 0.04);
        }
    }

    /**
     * Activa o desactiva el "Modo Banda (Sin mi guitarra)" manteniendo batería, bajo, teclado y guía vocal.
     *
     * @param {boolean} enabled True para activar Modo Banda.
     * @returns {boolean} Estado final.
     */
    setBandMode(enabled) {
        if (!this.mixer) return false;
        return this.mixer.setBandMode(enabled);
    }

    /**
     * Activa o desactiva la Guía Vocal / Melodía Guía.
     *
     * @param {boolean} enabled True para oír la melodía guía.
     */
    setVocalGuideEnabled(enabled) {
        if (!this.mixer) return;
        this.mixer.setMuted('melody', !enabled);
    }

    /**
     * Agenda la cuenta atrás realista de baquetas de batería previa al tiempo 1 exacto de entrada.
     */
    scheduleCountIn() {
        const beatSec = this.getBeatDurationSec();
        const startCtx = this.ctx.currentTime + 0.05;
        this.countInStartCtxTime = startCtx;
        this.countInTotalBeats = this.beatsPerBar;
        for (let i = 0; i < this.beatsPerBar; i++) {
            this.rhythmSynth.triggerStick(startCtx + i * beatSec, i === 0);
        }
        const entryTime = startCtx + this.beatsPerBar * beatSec;
        this.beginAudioClock(entryTime);
    }

    /**
     * Devuelve la posición visual actual en beats sincronizada al reloj hardware con compensación de latencia.
     *
     * @returns {number} Beat actual compensado (>= 0).
     */
    getCurrentBeat() {
        if (!this.ctx || !this.isPlaying || this.isWaitingForNote || this.ctx.currentTime < this.entryCtxTime) {
            return Math.max(0, this.currentBeat);
        }
        const rawBeat = this.getBeatAtTime(this.ctx.currentTime);
        const latencyBeats = (this.userLatencyMs / 1000) / this.getBeatDurationSec();
        return Math.max(0, rawBeat - latencyBeats);
    }

    /**
     * Calcula el beat exacto correspondiente a un instante hardware AudioContext.currentTime.
     *
     * @param {number} ctxTime Instante AudioContext.currentTime.
     * @returns {number} Posición en beats.
     */
    getBeatAtTime(ctxTime) {
        return (ctxTime - this.playbackOriginTime) / this.getBeatDurationSec();
    }

    /**
     * Calcula el instante hardware exacto AudioContext.currentTime para un beat musical dado.
     *
     * @param {number} beat Beat musical.
     * @returns {number} Segundos en AudioContext.currentTime.
     */
    getTimeForBeat(beat) {
        return this.playbackOriginTime + beat * this.getBeatDurationSec();
    }

    /**
     * Arranca el bucle rAF y el Lookahead Scheduler anclados a playbackOriginTime.
     *
     * @param {number} entryTime Instante hardware exacto en el que comienza currentBeat.
     */
    beginAudioClock(entryTime) {
        const beatSec = this.getBeatDurationSec();
        this.entryCtxTime = entryTime;
        this.playbackOriginTime = entryTime - this.currentBeat * beatSec;

        if (this.customStemBuffers) {
            this.startCustomStemsBuffers(entryTime);
        } else if (this.importedBuffer) {
            this.startImportedAudioBuffer(entryTime);
        }

        clearInterval(this.schedulerTimerId);
        this.schedulerTimerId = setInterval(() => this.runAudioLookahead(), 25);
        this.runAudioLookahead();

        const tickVisual = () => {
            if (!this.isPlaying) return;
            const now = this.ctx.currentTime;

            if (now >= this.entryCtxTime && !this.isWaitingForNote) {
                this.currentBeat = Math.max(0, this.getBeatAtTime(now));

                if (this.waitModeEnabled) {
                    const pending = this.findPendingWaitEvent();
                    if (pending) {
                        this.enterWaitState(pending);
                    }
                }

                const loopEndBeat = this.loopEnabled ? this.loopEndBar * this.beatsPerBar : this.totalBeats;
                if (this.currentBeat >= loopEndBeat) {
                    if (this.loopEnabled) {
                        this.handleLoopBoundary();
                    } else {
                        this.currentBeat = 0;
                        this.stop();
                        if (this.callbacks.onPlaybackEnd) this.callbacks.onPlaybackEnd();
                        return;
                    }
                }
            }

            if (this.callbacks.onFrame) {
                const beatSec = this.getBeatDurationSec();
                const latencyBeats = (this.userLatencyMs / 1000) / beatSec;
                let countInStep = null;
                if (this.countInStartCtxTime > 0) {
                    if (now < this.entryCtxTime) {
                        const elapsedCountBeats = Math.max(0, (now - this.countInStartCtxTime) / beatSec);
                        countInStep = Math.max(1, Math.ceil(this.countInTotalBeats - elapsedCountBeats));
                    } else if (now < this.entryCtxTime + beatSec * 0.45) {
                        countInStep = 'GO';
                    }
                }
                this.callbacks.onFrame({
                    currentBeat: Math.max(0, this.currentBeat - latencyBeats),
                    beatsPerBar: this.beatsPerBar,
                    totalBeats: this.totalBeats,
                    beatDurationSec: beatSec,
                    isWaiting: this.isWaitingForNote,
                    waitingEvent: this.waitingEvent,
                    countingIn: now < this.entryCtxTime,
                    countInStep,
                    loopIteration: this.loopIteration,
                    coachSoloTurn: this.isGuideSuppressedByCoach(),
                });
            }

            this.rafId = requestAnimationFrame(tickVisual);
        };

        cancelAnimationFrame(this.rafId);
        this.rafId = requestAnimationFrame(tickVisual);
    }

    /**
     * Inicia los BufferSource sincronizados cuando el usuario cargó stems reales separados.
     *
     * @param {number} startAtCtxTime Instante exacto AudioContext.currentTime.
     */
    startCustomStemsBuffers(startAtCtxTime) {
        this.stopAllRealBuffers();
        if (!this.customStemBuffers) return;
        const offsetSec = Math.max(0, this.currentBeat * this.getBeatDurationSec() + this.customAudioOffsetSec);
        const rate = this.speedPct / 100;

        Object.entries(this.customStemBuffers).forEach(([channel, audioBuf]) => {
            if (offsetSec >= audioBuf.duration - 0.05) return;
            const src = this.ctx.createBufferSource();
            src.buffer = audioBuf;
            src.playbackRate.value = rate;
            src.preservesPitch = true;
            src.connect(this.mixer.getChannelNode(channel));
            src.start(Math.max(this.ctx.currentTime, startAtCtxTime), offsetSec);
            this.customStemSources.push(src);
        });
    }

    /**
     * Inicia un MP3 único preservando graves y atenuando centro en banda media/alta.
     *
     * @param {number} startAtCtxTime Instante AudioContext.currentTime.
     */
    startImportedAudioBuffer(startAtCtxTime) {
        this.stopAllRealBuffers();
        if (!this.importedBuffer) return;

        const src = this.ctx.createBufferSource();
        src.buffer = this.importedBuffer;
        src.playbackRate.value = this.speedPct / 100;
        src.preservesPitch = true;

        if (this.workletNode) {
            const pitchRatio = Math.pow(2, this.transposeSemitones / 12);
            this.workletNode.parameters.get('pitchRatio').setValueAtTime(pitchRatio, this.ctx.currentTime);
            this.workletNode.parameters.get('midSideCancel').setValueAtTime(this.centerSuppressionLevel, this.ctx.currentTime);
            src.connect(this.workletNode);
        } else {
            src.connect(this.mixer.getChannelNode('other'));
        }

        const offsetSec = Math.max(0, this.currentBeat * this.getBeatDurationSec() + this.customAudioOffsetSec);
        if (offsetSec < this.importedBuffer.duration - 0.05) {
            src.start(Math.max(this.ctx.currentTime, startAtCtxTime), offsetSec);
        }
        this.importedSource = src;
    }

    /**
     * Detiene todos los BufferSource de audio real en curso.
     */
    stopAllRealBuffers() {
        if (this.importedSource) {
            try { this.importedSource.stop(); this.importedSource.disconnect(); } catch {}
            this.importedSource = null;
        }
        this.customStemSources.forEach((src) => {
            try { src.stop(); src.disconnect(); } catch {}
        });
        this.customStemSources = [];
    }

    /**
     * Planifica eventos futuros exactamente sobre playbackOriginTime sin saltos ni jitter.
     */
    runAudioLookahead() {
        if (!this.isPlaying || this.isWaitingForNote || !this.chart) return;
        const now = this.ctx.currentTime;
        const beatSec = this.getBeatDurationSec();
        const stepDuration = beatSec / 4; // cuadrícula de semicorcheas exacta
        const lookaheadSec = 0.12;          // ventana lookahead de 120ms

        if (now + lookaheadSec < this.entryCtxTime) return;

        const beatNow = Math.max(this.currentBeat, this.getBeatAtTime(now));
        const windowStart = Math.min(beatNow, this.lastScheduledBeat);
        const rawEnd = Math.max(beatNow, this.getBeatAtTime(now + lookaheadSec));
        const gridStepBeats = stepDuration / beatSec;
        const windowEnd = Math.ceil(rawEnd / gridStepBeats) * gridStepBeats;
        const hasRealAudio = this.hasRealAudioAttached();

        // 0. Claqueta pedagógica de pulso y subdivisión (Negras o Corcheas)
        if (this.metronomeMode !== 'off') {
            const step = this.metronomeMode === 'eighths' ? 0.5 : 1.0;
            const firstStep = Math.max(0, Math.floor(windowStart / step) * step);
            for (let b = firstStep; b < windowEnd; b += step) {
                const clickKey = `metro_${Math.round(b * 2)}`;
                if (b >= windowStart - 0.005 && !this.scheduledEvents.has(clickKey)) {
                    this.scheduledEvents.add(clickKey);
                    const exactTime = this.getTimeForBeat(b);
                    if (exactTime < now - 0.06) continue;
                    const when = Math.max(now + 0.004, exactTime);
                    const isIntBeat = Math.abs(b - Math.round(b)) < 0.001;
                    const beatInBar = Math.round(b) % this.beatsPerBar;
                    const kind = !isIntBeat ? 'sub' : (beatInBar === 0 ? 'downbeat' : 'beat');
                    this.rhythmSynth.triggerSubdivisionClick(when, kind);
                }
            }
        }

        // 1. Guitarra Karplus-Strong (se silencia en las vueltas pares del Modo Entrenador Alterno)
        if ((!hasRealAudio || this.playSynthGuitarOverRealAudio) && !this.isGuideSuppressedByCoach()) {
            const events = this.getActiveEvents();
            const tuning = this.song.tuning || 'Standard E';
            const capo = this.song.capo_fret || 0;
            for (const ev of events) {
                if (ev.startBeat >= windowStart && ev.startBeat < windowEnd && !this.scheduledEvents.has(ev.id)) {
                    this.scheduledEvents.add(ev.id);
                    const exactTime = this.getTimeForBeat(ev.startBeat);
                    if (exactTime < now - 0.08) continue;
                    const when = Math.max(now + 0.004, exactTime);
                    const durSec = Math.max(0.12, (ev.duration || 1) * beatSec);
                    const notesWithMidi = (ev.notes || []).map((n) => ({
                        midi: getStringFretMidi(n.string, n.fret, tuning, capo, this.transposeSemitones),
                        string: n.string,
                        tech: n.tech || 'normal',
                    }));
                    if (notesWithMidi.length > 1 && ev.strum) {
                        this.guitarSynth.triggerChordStrum(notesWithMidi, when, durSec, ev.strum, this.a4Hz);
                    } else {
                        notesWithMidi.forEach((nm, idx) => {
                            const strumOffset = ev.strum ? idx * 0.014 : 0;
                            this.guitarSynth.triggerNote(nm.midi, when + strumOffset, durSec, nm.tech, this.a4Hz);
                        });
                    }
                }
            }
        }

        if (hasRealAudio) {
            this.lastScheduledBeat = windowEnd;
            return;
        }

        // 2. Batería de estudio sincronizada al mismo tiempo exacto (cuadrícula 16 pasos v3 o groove v2)
        const drumEvents = this.chart.backing && this.chart.backing.drum_events;
        if (Array.isArray(drumEvents) && drumEvents.length > 0) {
            for (let idx = 0; idx < drumEvents.length; idx++) {
                const de = drumEvents[idx];
                const startBeat = (de.bar - 1) * this.beatsPerBar + (de.beat - 1);
                if (startBeat < windowStart || startBeat >= windowEnd) continue;
                const dKey = `drum16_${idx}`;
                if (this.scheduledEvents.has(dKey)) continue;
                this.scheduledEvents.add(dKey);
                const exactTime = this.getTimeForBeat(startBeat);
                if (exactTime < now - 0.08) continue;
                const humanShift = de.step > 0 ? (Math.random() - 0.5) * 0.008 : 0;
                const when = Math.max(now + 0.004, exactTime + humanShift);
                const vel = de.vel ?? 0.85;
                switch (de.piece) {
                    case 'kick':
                        this.rhythmSynth.triggerKick(when, vel);
                        break;
                    case 'snare':
                        this.rhythmSynth.triggerSnare(when, vel, false);
                        break;
                    case 'snare_ghost':
                        this.rhythmSynth.triggerSnare(when, vel, true);
                        break;
                    case 'hat_closed':
                    case 'hat_open':
                    case 'crash':
                    case 'ride':
                        this.rhythmSynth.triggerCymbal(when, de.piece, vel);
                        break;
                    case 'tom_high':
                        this.rhythmSynth.triggerTom(when, 168, vel);
                        break;
                    case 'tom_mid':
                        this.rhythmSynth.triggerTom(when, 126, vel);
                        break;
                    case 'tom_floor':
                        this.rhythmSynth.triggerTom(when, 86, vel);
                        break;
                    case 'clap':
                        this.rhythmSynth.triggerClap(when, vel);
                        break;
                    default:
                        break;
                }
            }
        } else {
            const totalBars = Math.ceil(this.totalBeats / this.beatsPerBar);
            const drumStyle = (this.chart.backing && this.chart.backing.drum_style) || 'rock_straight';
            const barMetaList = (this.chart.backing && this.chart.backing.bar_meta) || [];

            const startBarIdx = Math.max(1, Math.floor(windowStart / this.beatsPerBar) + 1);
            const endBarIdx = Math.min(totalBars, Math.floor(windowEnd / this.beatsPerBar) + 1);

            for (let bar = startBarIdx; bar <= endBarIdx; bar++) {
                const barBeat = (bar - 1) * this.beatsPerBar;
                const barKey = `bar_groove_${bar}`;
                if (barBeat >= windowStart - 0.01 && barBeat < windowEnd && !this.scheduledEvents.has(barKey)) {
                    this.scheduledEvents.add(barKey);
                    const exactTime = this.getTimeForBeat(barBeat);
                    if (exactTime < now - 0.08) continue;
                    const when = Math.max(now + 0.004, exactTime);
                    const meta = barMetaList.find((m) => m.bar === bar) || { energy: 0.8, crash: bar === 1, fill: bar % 4 === 0 };
                    this.rhythmSynth.scheduleBarGroove(drumStyle, when, beatSec, this.beatsPerBar, meta);
                }
            }
        }

        // 3. Bajo eléctrico (modelo Precision/Jazz Bass) alineado al reloj exacto
        const bassEvents = (this.chart.backing && this.chart.backing.bass_events) || [];
        bassEvents.forEach((be, idx) => {
            const startBeat = (be.bar - 1) * this.beatsPerBar + (be.beat - 1);
            const bKey = `bass_${idx}`;
            if (startBeat >= windowStart && startBeat < windowEnd && !this.scheduledEvents.has(bKey)) {
                this.scheduledEvents.add(bKey);
                const exactTime = this.getTimeForBeat(startBeat);
                if (exactTime < now - 0.08) return;
                const when = Math.max(now + 0.004, exactTime);
                const slideFrom = be.slideFromMidi !== undefined ? be.slideFromMidi + this.transposeSemitones : undefined;
                this.rhythmSynth.triggerBass(be.midi + this.transposeSemitones, when, (be.duration || 1) * beatSec, {
                    muted: Boolean(be.muted),
                    slideFromMidi: slideFrom,
                    energy: be.energy ?? 0.85,
                });
            }
        });

        // 4. Teclado / Órgano armónico estéreo en canal 'other'
        const keysEvents = (this.chart.backing && this.chart.backing.keys_events) || [];
        keysEvents.forEach((ke, idx) => {
            const startBeat = (ke.bar - 1) * this.beatsPerBar + (ke.beat - 1);
            const kKey = `keys_${idx}`;
            if (startBeat >= windowStart && startBeat < windowEnd && !this.scheduledEvents.has(kKey)) {
                this.scheduledEvents.add(kKey);
                const exactTime = this.getTimeForBeat(startBeat);
                if (exactTime < now - 0.08) return;
                const when = Math.max(now + 0.004, exactTime);
                const transposed = (ke.midis || []).map((m) => m + this.transposeSemitones);
                this.rhythmSynth.triggerKeysChord(transposed, when, (ke.duration || this.beatsPerBar) * beatSec, ke.gain || 0.12);
            }
        });

        // 5. Guía Vocal / Melodía Guía reconocible en canal 'melody'
        const melodyEvents = (this.chart.backing && this.chart.backing.melody_events) || [];
        melodyEvents.forEach((me, idx) => {
            const startBeat = (me.bar - 1) * this.beatsPerBar + (me.beat - 1);
            const mKey = `melody_${idx}`;
            if (startBeat >= windowStart && startBeat < windowEnd && !this.scheduledEvents.has(mKey)) {
                this.scheduledEvents.add(mKey);
                const exactTime = this.getTimeForBeat(startBeat);
                if (exactTime < now - 0.08) return;
                const when = Math.max(now + 0.004, exactTime);
                this.rhythmSynth.triggerGuideMelody(me.midi + this.transposeSemitones, when, (me.duration || 1) * beatSec, me.gain || 0.20);
            }
        });

        this.lastScheduledBeat = windowEnd;
    }

    /**
     * Busca el siguiente evento pendiente en Wait Mode.
     *
     * @returns {object | null}
     */
    findPendingWaitEvent() {
        const events = this.getActiveEvents();
        const minBeat = this.loopEnabled ? (this.loopStartBar - 1) * this.beatsPerBar : 0;
        for (const ev of events) {
            if (!this.scheduledEvents.has(`wait_done_${ev.id}`) && this.currentBeat >= ev.startBeat && ev.startBeat >= minBeat) {
                return ev;
            }
        }
        return null;
    }

    /**
     * Congela el reloj virtual al entrar en Wait Mode.
     *
     * @param {object} event Evento esperado.
     */
    enterWaitState(event) {
        this.isWaitingForNote = true;
        this.waitingEvent = event;
        this.currentBeat = event.startBeat;
        this.mixer.setSuspendedGain(true);
        if (this.callbacks.onWaitStateChange) {
            this.callbacks.onWaitStateChange(true, event);
        }
    }

    /**
     * Valida y reanuda el reloj hardware exacto tras superar un evento en Wait Mode.
     *
     * @param {boolean} hitClean True si se acertó, false si se saltó.
     */
    resolveWaitingEvent(hitClean = true) {
        if (!this.isWaitingForNote || !this.waitingEvent) return;
        this.scheduledEvents.add(`wait_done_${this.waitingEvent.id}`);
        this.loopTotal += 1;
        if (hitClean) this.loopHits += 1;
        else this.missedBars.add(this.waitingEvent.bar);

        this.isWaitingForNote = false;
        this.waitingEvent = null;
        this.entryCtxTime = this.ctx.currentTime;
        this.playbackOriginTime = this.ctx.currentTime - this.currentBeat * this.getBeatDurationSec();
        this.lastScheduledBeat = this.currentBeat - 0.001;
        this.mixer.setSuspendedGain(false);
        if (this.callbacks.onWaitStateChange) {
            this.callbacks.onWaitStateChange(false, null);
        }
    }

    /**
     * Gestiona el reinicio del bucle A-B sin perder la referencia temporal.
     */
    handleLoopBoundary() {
        const accuracy = this.loopTotal > 0 ? (this.loopHits / this.loopTotal) * 100 : 100;
        const isClean = accuracy >= 90;

        if (this.autoSpeedEnabled && isClean) {
            this.cleanLoopsStreak += 1;
            if (this.cleanLoopsStreak >= 3 && this.speedPct < this.targetSpeedPct) {
                this.speedPct = Math.min(this.targetSpeedPct, this.speedPct + 5);
                this.cleanLoopsStreak = 0;
            }
        } else if (!isClean) {
            this.cleanLoopsStreak = 0;
        }

        this.currentBeat = (this.loopStartBar - 1) * this.beatsPerBar;
        this.lastScheduledBeat = this.currentBeat - 0.001;
        this.scheduledEvents.clear();
        this.loopHits = 0;
        this.loopTotal = 0;
        this.loopIteration += 1;

        if (this.coachDropOutEnabled && this.hasRealAudioAttached() && this.mixer) {
            this.mixer.setMuted('guitar', this.isGuideSuppressedByCoach());
        }

        const now = this.ctx.currentTime;
        this.entryCtxTime = now;
        this.playbackOriginTime = now - this.currentBeat * this.getBeatDurationSec();

        if (this.customStemBuffers) {
            this.startCustomStemsBuffers(now);
        } else if (this.importedBuffer) {
            this.startImportedAudioBuffer(now);
        }

        if (this.callbacks.onLoopComplete) {
            this.callbacks.onLoopComplete({
                accuracy,
                isClean,
                speedPct: this.speedPct,
                cleanStreak: this.cleanLoopsStreak,
                loopIteration: this.loopIteration,
                coachSoloTurn: this.isGuideSuppressedByCoach(),
            });
        }
    }

    /**
     * Pausa la reproducción manteniendo el compás actual.
     */
    pause() {
        if (this.isPlaying && this.ctx && this.ctx.currentTime >= this.entryCtxTime && !this.isWaitingForNote) {
            this.currentBeat = Math.max(0, this.getBeatAtTime(this.ctx.currentTime));
        }
        this.isPlaying = false;
        clearInterval(this.schedulerTimerId);
        cancelAnimationFrame(this.rafId);
        this.stopAllRealBuffers();
    }

    /**
     * Detiene la reproducción y vuelve al principio del bucle o canción.
     */
    stop() {
        this.pause();
        this.isWaitingForNote = false;
        this.waitingEvent = null;
        this.countInStartCtxTime = 0;
        this.currentBeat = this.loopEnabled ? (this.loopStartBar - 1) * this.beatsPerBar : 0;
        this.loopIteration = 1;
        this.scheduledEvents.clear();
    }

    /**
     * Calcula la duración de un tiempo en segundos según BPM y velocidad.
     *
     * @returns {number}
     */
    getBeatDurationSec() {
        const bpm = (this.song && this.song.bpm) || 120;
        const effectiveBpm = Math.max(20, bpm * (this.speedPct / 100));
        return 60 / effectiveBpm;
    }

    /**
     * Cambia velocidad (50%..125%) en caliente recalculando el ancla temporal sin saltos.
     *
     * @param {number} pct Porcentaje.
     */
    setSpeedPct(pct) {
        if (this.isPlaying && this.ctx && this.ctx.currentTime >= this.entryCtxTime) {
            this.currentBeat = Math.max(0, this.getBeatAtTime(this.ctx.currentTime));
        }
        this.speedPct = Math.max(50, Math.min(125, Math.round(pct)));
        if (this.isPlaying && this.ctx) {
            this.playbackOriginTime = this.ctx.currentTime - this.currentBeat * this.getBeatDurationSec();
        }
        if (this.importedSource) this.importedSource.playbackRate.value = this.speedPct / 100;
        this.customStemSources.forEach((s) => { s.playbackRate.value = this.speedPct / 100; });
    }

    /**
     * Cambia transposición (-6..+6 semitonos) en caliente.
     *
     * @param {number} semitones Semitonos.
     */
    setTranspose(semitones) {
        this.transposeSemitones = Math.max(-6, Math.min(6, Math.round(semitones)));
        if (this.workletNode && this.ctx) {
            const ratio = Math.pow(2, this.transposeSemitones / 12);
            this.workletNode.parameters.get('pitchRatio').setValueAtTime(ratio, this.ctx.currentTime);
        }
    }

    /**
     * Cambia la capa de dificultad dinámica sin perder la posición actual.
     *
     * @param {string} tier Capa (basic | standard | full).
     */
    setTier(tier) {
        this.tier = tier;
        this.cachedEventsKey = '';
        this.scheduledEvents.clear();
    }
}

export const audioEngine = new AudioEngine();
