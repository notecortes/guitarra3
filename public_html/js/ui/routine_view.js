/**
 * Micro-Sesión Diaria Inteligente (15 / 20 / 30 min · Regla 20% / 30% / 50%):
 * - Bloque 1 (20%): Calentamiento + SRS + 1 minuto integrado de One-Minute Changes con halo dorado en dedos pivote
 * - Bloque 2 (30%): Clase del Día en escalera (65% Guía -> 85% Fluidez -> 100% Solo Banda) con "El truco clave" visible
 * - Bloque 3 (50%): Canción Indie/Rock desbloqueada vinculada a la clase del día con filtro rápido ES / EN
 */

import { apiClient } from '../store/api_client.js';
import { audioEngine } from '../audio/audio_engine.js';
import { FretboardView } from './fretboard_view.js';
import { TablatureView } from './tablature_view.js';
import { buildLessonPseudoSong } from './academy_view.js';
import { renderChordDiagramSvg } from './changes_view.js';
import { findPivotFingers } from '../config/chords.js';
import { hasBuiltInSongStems } from '../config/real_stems_manifest.js';
import { getStringFretMidi } from '../config/tunings.js';
import { escapeHtml } from './html_utils.js';

/**
 * Construye un ejercicio interactivo de calentamiento de 4 compases adaptado al nivel actual del alumno.
 *
 * @param {number} currentLessonId ID de la clase activa (1..42).
 * @param {string} tuning Afinación preferida.
 * @returns {object} Pseudo-canción lista para AudioEngine.
 */
function buildWarmupPseudoSong(currentLessonId, tuning = 'Standard E') {
    const isBeginner = currentLessonId <= 16;
    const events = [];

    if (isBeginner) {
        const pattern = [
            [1, 6, [0, 2, 3, 2], 'Em'],
            [2, 6, [0, 2, 3, 0], 'Em'],
            [3, 5, [0, 2, 3, 2], 'Am'],
            [4, 5, [0, 2, 3, 0], 'Am'],
        ];
        for (const [bar, str, frets, lbl] of pattern) {
            frets.forEach((fr, idx) => {
                events.push({
                    bar,
                    beat: idx + 1,
                    duration: 1,
                    chord: idx === 0 ? lbl : null,
                    strum: idx % 2 === 0 ? 'D' : 'U',
                    notes: [{ string: str, fret: fr, finger: fr === 0 ? 0 : Math.min(4, fr), tech: 'normal' }],
                });
            });
        }
    } else {
        const barStrings = [[1, 6, 5], [2, 4, 3], [3, 5, 4], [4, 6, 5]];
        for (const [bar, strA, strB] of barStrings) {
            [1, 2, 3, 4].forEach((f, idx) => {
                events.push({
                    bar,
                    beat: 1 + idx * 0.5,
                    duration: 0.5,
                    strum: idx % 2 === 0 ? 'D' : 'U',
                    notes: [{ string: strA, fret: 4 + f, finger: f, tech: 'normal' }],
                });
            });
            [1, 2, 3, 4].forEach((f, idx) => {
                events.push({
                    bar,
                    beat: 3 + idx * 0.5,
                    duration: 0.5,
                    strum: idx % 2 === 0 ? 'D' : 'U',
                    notes: [{ string: strB, fret: 4 + f, finger: f, tech: 'normal' }],
                });
            });
        }
    }

    const bassEvents = [1, 2, 3, 4].flatMap((bar) => [
        { bar, beat: 1, duration: 2, midi: isBeginner ? (bar <= 2 ? 40 : 45) : 45 },
        { bar, beat: 3, duration: 2, midi: isBeginner ? (bar <= 2 ? 40 : 45) : 43 },
    ]);

    return {
        id: 0,
        title: isBeginner ? 'Calentamiento: Pulso de Púa a 45° y Sincronía' : 'Calentamiento: Araña Cromática 1-2-3-4 en Corcheas',
        artist: 'Entrenador Diario',
        bpm: isBeginner ? 76 : 92,
        time_signature: '4/4',
        tuning,
        capo_fret: 0,
        tone_preset_json: { amp: 'clean', pickup: 'neck', gain: 3, reverb: 15 },
        sync_notes_json: {
            version: 2,
            time_signature: '4/4',
            total_bars: 4,
            backing: { drum_style: 'rock_straight', bass_events: bassEvents, keys_events: [] },
            layers: { basic: events, standard: events, full: events },
        },
    };
}

export class RoutineView {
    /**
     * Inicializa la vista de Micro-Sesión Diaria Inteligente.
     *
     * @param {HTMLElement} container Contenedor destino.
     * @param {{onOpenLesson: Function, onOpenSong: Function, onUserUpdated: Function}} hooks
     */
    constructor(container, hooks = {}) {
        this.container = container;
        this.hooks = hooks;
        this.routine = null;
        this.activeBlockIdx = 0;
        this.remainingSec = 0;
        this.timerId = null;
        this.omcTimerId = null;
        this.omcTimeLeft = 60;
        this.omcCount = 0;
        this.fretboard = null;
        this.tablature = null;
        this.completedBlockFlags = [false, false, false];
        this.chosenMin = 15;
        this.langFilter = 'all';
    }

    /**
     * Monta el entrenador diario con la meta del usuario (15, 20 o 30 min).
     */
    async mount() {
        this.unmount();
        const rawGoal = Number(apiClient.currentUser?.daily_goal_minutes) || 15;
        this.chosenMin = [15, 20, 30].includes(rawGoal) ? rawGoal : 15;
        this.renderControls();
        await this.generate(this.chosenMin, this.langFilter);
    }

    /**
     * Detiene cronómetros y motor de audio al salir de la pantalla.
     */
    unmount() {
        clearInterval(this.timerId);
        clearInterval(this.omcTimerId);
        this.timerId = null;
        this.omcTimerId = null;
        audioEngine.stop();
        audioEngine.setCoachDropOut(false);
        audioEngine.setMetronomeMode('off');
        if (audioEngine.mixer) {
            audioEngine.mixer.setMuted('guitar', false);
        }
    }

    /**
     * Dibuja los selectores de duración (15 / 20 / 30 min) y filtro rápido de idioma (Todos / ES / EN).
     */
    renderControls() {
        const presets = [
            { min: 15, label: '15 min · Hábito Diario' },
            { min: 20, label: '20 min · Estándar' },
            { min: 30, label: '30 min · Intensivo' },
        ];
        const langs = [
            { id: 'all', label: 'Todos (ES + EN)' },
            { id: 'es', label: 'Indie-Rock ES' },
            { id: 'en', label: 'Indie-Rock EN' },
        ];

        this.container.innerHTML = `
            <section class="routine-shell">
                <header class="section-header">
                    <div>
                        <h2>Entrenamiento Diario Guiado (Micro-Sesión 15–30 min)</h2>
                        <p class="muted">Regla 20% Calentamiento/1-Min Changes · 30% Clase del Día · 50% Canción Indie/Rock aplicada</p>
                    </div>
                </header>

                <div class="card routine-config-bar">
                    <div class="duration-pills">
                        ${presets.map((p) => `<button type="button" class="btn ${p.min === this.chosenMin ? 'btn-primary' : 'btn-secondary'}" data-dur="${p.min}">${p.label}</button>`).join('')}
                    </div>
                    <div class="duration-pills">
                        ${langs.map((lg) => `<button type="button" class="btn btn-xs ${lg.id === this.langFilter ? 'btn-primary' : 'btn-ghost'}" data-lang="${lg.id}">${lg.label}</button>`).join('')}
                    </div>
                    <button type="button" class="btn btn-secondary btn-xs" id="btn-routine-tuner" title="Paso 0 profesional: afina siempre antes de practicar">🎯 Afinar Guitarra (30s)</button>
                    <button type="button" class="btn btn-accent-outline btn-xs" id="btn-regen-routine">↻ Otra Canción</button>
                </div>

                <div id="routine-plan-mount"></div>
            </section>
        `;

        const tunerBtn = this.container.querySelector('#btn-routine-tuner');
        if (tunerBtn) {
            tunerBtn.addEventListener('click', () => {
                if (this.hooks.onOpenTuner) {
                    this.hooks.onOpenTuner(apiClient.currentUser?.preferred_tuning || 'Standard E');
                }
            });
        }

        this.container.querySelectorAll('[data-dur]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.chosenMin = Number(btn.dataset.dur);
                this.container.querySelectorAll('[data-dur]').forEach((b) => {
                    b.className = Number(b.dataset.dur) === this.chosenMin ? 'btn btn-primary' : 'btn btn-secondary';
                });
                this.generate(this.chosenMin, this.langFilter);
            });
        });

        this.container.querySelectorAll('[data-lang]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.langFilter = btn.dataset.lang;
                this.container.querySelectorAll('[data-lang]').forEach((b) => {
                    b.className = b.dataset.lang === this.langFilter ? 'btn btn-xs btn-primary' : 'btn btn-xs btn-ghost';
                });
                this.generate(this.chosenMin, this.langFilter);
            });
        });

        this.container.querySelector('#btn-regen-routine').addEventListener('click', () => {
            this.generate(this.chosenMin, this.langFilter);
        });
    }

    /**
     * Genera la sesión diaria y carga el bloque inicial en el mástil interactivo integrado.
     *
     * @param {number} minutes Duración total.
     * @param {string} langFilter Filtro idioma ('all' | 'es' | 'en').
     */
    async generate(minutes, langFilter) {
        clearInterval(this.timerId);
        clearInterval(this.omcTimerId);
        this.timerId = null;
        this.omcTimerId = null;
        audioEngine.stop();

        const res = await apiClient.generateRoutine(minutes, langFilter);
        this.routine = res.routine;
        this.activeBlockIdx = 0;
        this.completedBlockFlags = [false, false, false];
        this.remainingSec = this.routine.blocks[0].minutes * 60;
        await this.renderPlanAndLoadStage();
    }

    /**
     * Formatea segundos en mm:ss.
     *
     * @param {number} sec Segundos restantes.
     * @returns {string}
     */
    formatMmSs(sec) {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    /**
     * Inicia el cronómetro del bloque si aún no está corriendo.
     */
    ensureBlockTimerRunning() {
        if (this.timerId) return;
        const startBtn = this.container.querySelector('#btn-routine-timer');
        if (startBtn) startBtn.textContent = '⏸ Pausar Reloj';
        this.timerId = setInterval(() => {
            if (this.remainingSec > 0) {
                this.remainingSec -= 1;
                const clk = this.container.querySelector('#routine-clock');
                if (clk) clk.textContent = this.formatMmSs(this.remainingSec);
            } else {
                this.completeCurrentBlockAndAdvance();
            }
        }, 1000);
    }

    /**
     * Renderiza los 3 bloques y monta el escenario activo (con One-Minute Changes en Bloque 1 y Truco Clave en Bloque 2).
     */
    async renderPlanAndLoadStage() {
        clearInterval(this.omcTimerId);
        this.omcTimerId = null;
        this.omcTimeLeft = 60;
        this.omcCount = 0;

        const mount = this.container.querySelector('#routine-plan-mount');
        const blocks = this.routine.blocks;
        const activeBlock = blocks[this.activeBlockIdx];
        const lessonBlock = blocks[1];
        const user = apiClient.currentUser || {};
        const leftHanded = Boolean(user.left_handed_mode);

        let stageSong = null;
        let loopBars = 4;
        let initialSpeed = 100;
        let stageSubtitle = '';
        let strumPattern = [];
        let pivotFingers = [];
        let keyTip = '';

        if (activeBlock.id === 'warmup') {
            stageSong = buildWarmupPseudoSong(lessonBlock.lesson?.id || 1, user.preferred_tuning || 'Standard E');
            loopBars = 4;
            initialSpeed = 90;
            strumPattern = ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U'];
            stageSubtitle = `${escapeHtml(activeBlock.exercise)} · Haz primero 1 minuto de cambios abajo y luego 2 minutos con la banda.`;
        } else if (activeBlock.id === 'lesson' && activeBlock.lesson) {
            const built = buildLessonPseudoSong(activeBlock.lesson, user.preferred_tuning || 'Standard E');
            stageSong = built.pseudoSong;
            loopBars = built.totalBars;
            initialSpeed = 65;
            strumPattern = activeBlock.lesson.strum_pattern || activeBlock.lesson.fretboard_json?.strum_pattern || [];
            pivotFingers = activeBlock.lesson.pivot_fingers || activeBlock.lesson.fretboard_json?.pivot_fingers || [];
            const pt = activeBlock.lesson.pro_trick;
            keyTip = pt ? `${pt.title} (${pt.source_method}): ${pt.body}` : (activeBlock.lesson.key_tip || '');
            stageSubtitle = `Clase #${activeBlock.lesson.order_index}: ${escapeHtml(activeBlock.lesson.objective || activeBlock.lesson.title)}`;
        } else if (activeBlock.id === 'repertoire' && activeBlock.song) {
            stageSong = activeBlock.song;
            loopBars = Math.min(16, stageSong.sync_notes_json?.total_bars || 16);
            initialSpeed = 80;
            const currentLid = lessonBlock.lesson?.id || 1;
            strumPattern = currentLid < 15
                ? []
                : (currentLid < 19 ? ['D', 'D', 'D', 'D'] : ['D', '-', 'D', 'U', '-', 'U', 'D', 'U']);
            stageSubtitle = `${escapeHtml(stageSong.title)} (${escapeHtml(stageSong.artist)}) · Bucle de 16 compases al 80% (${escapeHtml(stageSong.tuning)}).`;
        }

        const omcPair = activeBlock.id === 'warmup' ? activeBlock.one_minute_pair : null;
        const omcPivots = omcPair ? findPivotFingers(omcPair.a, omcPair.b).map((p) => p.finger) : [];

        mount.innerHTML = `
            <div class="card routine-timer-bar">
                <div>
                    <span class="badge badge-accent">Paso ${this.activeBlockIdx + 1} de 3</span>
                    <strong id="routine-active-title">${escapeHtml(activeBlock.title)}</strong>
                </div>
                <div class="routine-timer-controls">
                    <span class="timer-readout" id="routine-clock">${this.formatMmSs(this.remainingSec)}</span>
                    <button type="button" class="btn btn-secondary" id="btn-routine-timer">${this.timerId ? '⏸ Pausar Reloj' : '⏱ Iniciar Reloj'}</button>
                    ${activeBlock.id === 'lesson'
                        ? `<button type="button" class="btn btn-secondary" id="btn-routine-practice-more" title="Registra la práctica de hoy pero repite esta clase mañana para consolidar (regla JustinGuitar)">🔁 Practiqué hoy (repetir mañana)</button>
                           <button type="button" class="btn btn-primary" id="btn-routine-next">✓ ¡Dominada! Avanzar clase →</button>`
                        : `<button type="button" class="btn btn-primary" id="btn-routine-next">
                               ${this.activeBlockIdx < 2 ? '✓ Completar Paso y Seguir →' : '★ Finalizar Entrenamiento (+XP)'}
                           </button>`}
                </div>
            </div>

            <div class="routine-blocks-grid">
                ${blocks.map((b, idx) => `
                    <article class="card routine-block-card ${idx === this.activeBlockIdx ? 'active-block' : ''} ${this.completedBlockFlags[idx] ? 'done-block' : ''}" data-select-block="${idx}">
                        <div class="block-head">
                            <span class="badge ${idx === this.activeBlockIdx ? 'badge-accent' : ''}">${b.minutes} min (${b.percentage}%)</span>
                            ${this.completedBlockFlags[idx] ? '<span class="badge badge-success">✓ Hecho</span>' : ''}
                            <h3>${escapeHtml(b.title)}</h3>
                        </div>
                        ${b.id === 'warmup' ? `
                            <p class="muted">${b.exercise}</p>
                            ${b.one_minute_pair ? `<small class="badge badge-pivot">★ 1-Min Changes: ${b.one_minute_pair.a} ↔ ${b.one_minute_pair.b}</small>` : ''}
                            ${b.srs_items && b.srs_items.length > 0
                                ? `<small class="badge badge-warn">${b.srs_items.length} repaso(s) SRS hoy</small>`
                                : '<small class="muted">Cola SRS al día ✓</small>'}
                        ` : ''}
                        ${b.id === 'lesson' && b.lesson ? `
                            <p><strong>Clase #${b.lesson.order_index}:</strong> ${b.lesson.title}</p>
                            <p class="muted">${b.lesson.bpm_default} BPM · 65% → 85% → 100% Solo Banda</p>
                        ` : ''}
                        ${b.id === 'repertoire' && b.song ? `
                            <p><strong>${b.song.title}</strong> — ${b.song.artist}</p>
                            <p class="muted">${b.song.genre === 'indie_es' ? '🇪🇸 Indie/Rock ES' : '🇬🇧🇺🇸 Indie/Rock EN'} · ${b.song.bpm} BPM · ${b.song.tuning}</p>
                        ` : ''}
                    </article>
                `).join('')}
            </div>

            ${omcPair ? `
                <article class="card inline-omc-card">
                    <div class="panel-header-row">
                        <div>
                            <span class="badge badge-pivot">⚡ Reto 1-Minuto Integrado</span>
                            <h3>Cambios Limpios: ${omcPair.a} ↔ ${omcPair.b}</h3>
                            <p class="muted">${omcPair.hint}</p>
                        </div>
                        <div class="routine-timer-controls">
                            <span class="badge badge-warn" id="inline-omc-clock">60s</span>
                            <strong id="inline-omc-count" style="font-size:1.35rem;color:var(--accent-primary);">0</strong>
                            <button type="button" class="btn btn-xs btn-primary" id="btn-inline-omc-start">▶ Iniciar 60s</button>
                            <button type="button" class="btn btn-xs btn-secondary" id="btn-inline-omc-tap" disabled>+1 Cambio</button>
                        </div>
                    </div>
                    <div class="inline-omc-diagrams">
                        <div class="diagram-box">${renderChordDiagramSvg(omcPair.a, leftHanded, omcPivots)}</div>
                        <div class="diagram-box">${renderChordDiagramSvg(omcPair.b, leftHanded, omcPivots)}</div>
                    </div>
                </article>
            ` : (activeBlock.id === 'warmup' ? `
                <article class="card inline-omc-card">
                    <span class="badge badge-accent">Módulo 0 · Sin Acordes Aún</span>
                    <h3>Control de Púa a 45° + Silencio de Cuerdas</h3>
                    <p class="muted">En tus primeras clases prioriza pulsar limpio, apoyar la muñeca con suavidad y apagar las cuerdas que no tocas. Los cambios de acordes en 1 minuto se activarán automáticamente al llegar a la Clase #9.</p>
                </article>
            ` : '')}

            <!-- Escenario Interactivo Integrado (sin salir de la rutina) -->
            <article class="card routine-stage-card">
                <div class="panel-header-row">
                    <div>
                        <span class="badge badge-accent">${stageSong.bpm} BPM base · ${stageSong.tuning}</span>
                        ${activeBlock.id === 'repertoire' && hasBuiltInSongStems(stageSong) ? `<span class="badge badge-stems">🎧 Stems Reales</span>` : ''}
                        <h3>${escapeHtml(stageSong.title)}</h3>
                        <p class="muted">${stageSubtitle}</p>
                    </div>
                    <div class="routine-stage-jumps">
                        ${activeBlock.id === 'lesson' && activeBlock.lesson ? `<button type="button" class="btn btn-xs btn-ghost" id="btn-open-full-lesson">Ver Teoría Completa ↗</button>` : ''}
                        ${activeBlock.id === 'repertoire' && activeBlock.song ? `<button type="button" class="btn btn-xs btn-ghost" id="btn-open-full-song">Abrir Canción Completa (${activeBlock.song.sync_notes_json?.total_bars || 64} compases) ↗</button>` : ''}
                    </div>
                </div>

                ${keyTip ? `<div class="key-tip-banner"><strong>💡 El truco clave de hoy:</strong> ${keyTip}</div>` : ''}

                <div class="transport-main-btns">
                    <button type="button" class="btn btn-primary" id="btn-stage-play">▶ Tocar Ahora con Banda</button>
                    <button type="button" class="btn btn-secondary" id="btn-stage-stop">■ Detener</button>
                    ${activeBlock.id === 'repertoire' ? `<button type="button" class="btn btn-accent-outline btn-xs" id="btn-stage-band-mode">🥁 Modo Banda (Sin mi guitarra)</button>` : ''}
                    <div class="stage-speed-pills">
                        <button type="button" class="btn btn-xs ${initialSpeed <= 65 ? 'btn-primary' : 'btn-secondary'}" data-spd-pill="65" data-mute="0">65% Guía</button>
                        <button type="button" class="btn btn-xs ${initialSpeed === 85 ? 'btn-primary' : 'btn-secondary'}" data-spd-pill="85" data-mute="0">85% Fluidez</button>
                        <button type="button" class="btn btn-xs btn-secondary" data-spd-pill="100" data-mute="1">100% Solo Banda</button>
                    </div>
                    <select id="sel-stage-metro">
                        <option value="quarters" ${activeBlock.id !== 'repertoire' ? 'selected' : ''}>Claqueta: Pulso Negras</option>
                        <option value="eighths">Claqueta: Corcheas</option>
                        <option value="off" ${activeBlock.id === 'repertoire' ? 'selected' : ''}>Claqueta: Off</option>
                    </select>
                    <label class="toggle-chip">
                        <input type="checkbox" id="chk-stage-coach"> Entrenador (1 Guía / 1 Solo Banda)
                    </label>
                </div>

                <div id="routine-tab-mount" class="tablature-mount"></div>
                <div id="routine-fret-mount" class="fretboard-mount"></div>
            </article>
        `;

        // Conectar widget inline de One-Minute Changes (Bloque 1)
        if (omcPair) {
            const omcStartBtn = mount.querySelector('#btn-inline-omc-start');
            const omcTapBtn = mount.querySelector('#btn-inline-omc-tap');
            const omcClk = mount.querySelector('#inline-omc-clock');
            const omcCnt = mount.querySelector('#inline-omc-count');

            omcStartBtn.addEventListener('click', () => {
                clearInterval(this.omcTimerId);
                this.omcTimeLeft = 60;
                this.omcCount = 0;
                omcCnt.textContent = '0';
                omcClk.textContent = '60s';
                omcTapBtn.disabled = false;
                omcStartBtn.disabled = true;
                this.ensureBlockTimerRunning();

                this.omcTimerId = setInterval(async () => {
                    this.omcTimeLeft -= 1;
                    omcClk.textContent = `${this.omcTimeLeft}s`;
                    if (this.omcTimeLeft <= 0) {
                        clearInterval(this.omcTimerId);
                        this.omcTimerId = null;
                        omcTapBtn.disabled = true;
                        omcStartBtn.disabled = false;
                        await apiClient.saveChordChange({
                            chord_a: omcPair.a,
                            chord_b: omcPair.b,
                            changes_per_minute: this.omcCount,
                            detection_mode: 'manual',
                        }).catch(() => {});
                        if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();
                    }
                }, 1000);
            });

            omcTapBtn.addEventListener('click', () => {
                this.omcCount += 1;
                omcCnt.textContent = String(this.omcCount);
            });
        }

        const stageTier = activeBlock.id === 'repertoire' && (lessonBlock.lesson?.id || 1) <= 24 ? 'basic' : 'standard';
        await audioEngine.loadSong(stageSong, stageTier);
        audioEngine.loopEnabled = true;
        audioEngine.loopStartBar = 1;
        audioEngine.loopEndBar = loopBars;
        audioEngine.setSpeedPct(initialSpeed);
        audioEngine.setMetronomeMode(activeBlock.id === 'repertoire' ? 'off' : 'quarters');
        audioEngine.mixer.setMuted('guitar', false);

        this.fretboard = new FretboardView(mount.querySelector('#routine-fret-mount'), {
            onNoteClick: async (str, fret) => {
                await audioEngine.ensureContext(true);
                const midi = getStringFretMidi(str, fret, stageSong.tuning, stageSong.capo_fret || 0, 0);
                audioEngine.guitarSynth.triggerNote(midi, audioEngine.ctx.currentTime, 0.75, 'normal', audioEngine.a4Hz);
            },
        });
        this.fretboard.configure({
            leftHanded,
            tuning: stageSong.tuning,
            capoFret: stageSong.capo_fret || 0,
            scaleOverlay: activeBlock.lesson?.fretboard_json?.scale_overlay || null,
            pivotFingers,
        });
        this.tablature = new TablatureView(mount.querySelector('#routine-tab-mount'));

        const drawFrame = (beat = audioEngine.currentBeat) => {
            const frame = {
                currentBeat: beat,
                beatDurationSec: audioEngine.getBeatDurationSec(),
                beatsPerBar: audioEngine.beatsPerBar,
                totalBeats: audioEngine.totalBeats,
                events: audioEngine.getActiveEvents(),
                strumPattern,
                loopEnabled: true,
                loopStartBar: 1,
                loopEndBar: loopBars,
                isWaiting: false,
                waitingEvent: null,
            };
            this.fretboard.renderFrame(frame);
            this.tablature.renderFrame(frame);
        };
        drawFrame(0);

        audioEngine.callbacks.onFrame = (frameData) => {
            const full = {
                ...frameData,
                events: audioEngine.getActiveEvents(),
                strumPattern,
                loopEnabled: true,
                loopStartBar: 1,
                loopEndBar: loopBars,
            };
            this.fretboard.renderFrame(full);
            this.tablature.renderFrame(full);
        };

        const playBtn = mount.querySelector('#btn-stage-play');
        playBtn.addEventListener('click', async () => {
            if (audioEngine.isPlaying) {
                audioEngine.pause();
                playBtn.textContent = '▶ Tocar Ahora con Banda';
            } else {
                this.ensureBlockTimerRunning();
                await audioEngine.start();
                playBtn.textContent = '⏸ Pausar Audio';
            }
        });

        mount.querySelector('#btn-stage-stop').addEventListener('click', () => {
            audioEngine.stop();
            playBtn.textContent = '▶ Tocar Ahora con Banda';
            drawFrame(0);
        });

        mount.querySelectorAll('[data-spd-pill]').forEach((pill) => {
            pill.addEventListener('click', () => {
                const spd = Number(pill.dataset.spdPill);
                const muteGuide = pill.dataset.mute === '1';
                audioEngine.setSpeedPct(spd);
                if (!audioEngine.coachDropOutEnabled) {
                    audioEngine.mixer.setMuted('guitar', muteGuide);
                }
                mount.querySelectorAll('[data-spd-pill]').forEach((p) => {
                    p.className = p === pill ? 'btn btn-xs btn-primary' : 'btn btn-xs btn-secondary';
                });
            });
        });

        mount.querySelector('#sel-stage-metro').addEventListener('change', (e) => {
            audioEngine.setMetronomeMode(e.target.value);
        });

        mount.querySelector('#chk-stage-coach').addEventListener('change', (e) => {
            audioEngine.setCoachDropOut(e.target.checked);
            if (e.target.checked) audioEngine.mixer.setMuted('guitar', false);
        });

        mount.querySelectorAll('[data-select-block]').forEach((card) => {
            card.addEventListener('click', () => {
                const idx = Number(card.dataset.selectBlock);
                if (idx === this.activeBlockIdx) return;
                audioEngine.stop();
                this.activeBlockIdx = idx;
                this.remainingSec = this.routine.blocks[idx].minutes * 60;
                this.renderPlanAndLoadStage();
            });
        });

        const timerBtn = mount.querySelector('#btn-routine-timer');
        timerBtn.addEventListener('click', () => {
            if (this.timerId) {
                clearInterval(this.timerId);
                this.timerId = null;
                timerBtn.textContent = '⏱ Reanudar Reloj';
            } else {
                this.ensureBlockTimerRunning();
            }
        });

        const bandModeBtn = mount.querySelector('#btn-stage-band-mode');
        if (bandModeBtn) {
            bandModeBtn.addEventListener('click', () => {
                const nextBand = !audioEngine.mixer.state.guitar.muted;
                audioEngine.setBandMode(nextBand);
                bandModeBtn.classList.toggle('active', nextBand);
                bandModeBtn.textContent = nextBand ? '🥁 Modo Banda Activo ✓' : '🥁 Modo Banda (Sin mi guitarra)';
            });
        }

        const practiceMoreBtn = mount.querySelector('#btn-routine-practice-more');
        if (practiceMoreBtn) {
            practiceMoreBtn.addEventListener('click', () => {
                this.completeCurrentBlockAndAdvance(false);
            });
        }

        mount.querySelector('#btn-routine-next').addEventListener('click', () => {
            this.completeCurrentBlockAndAdvance(true);
        });

        const fullLessonBtn = mount.querySelector('#btn-open-full-lesson');
        if (fullLessonBtn && activeBlock.lesson) {
            fullLessonBtn.addEventListener('click', () => this.hooks.onOpenLesson(activeBlock.lesson.id));
        }

        const fullSongBtn = mount.querySelector('#btn-open-full-song');
        if (fullSongBtn && activeBlock.song) {
            fullSongBtn.addEventListener('click', () => this.hooks.onOpenSong(activeBlock.song.id));
        }
    }

    /**
     * Registra el progreso real del bloque completado y avanza al siguiente paso.
     *
     * @param {boolean} markMastered True para dar la clase por superada (90%); false para repetirla mañana (70% SRS).
     */
    async completeCurrentBlockAndAdvance(markMastered = true) {
        clearInterval(this.timerId);
        clearInterval(this.omcTimerId);
        this.timerId = null;
        this.omcTimerId = null;
        audioEngine.stop();

        const block = this.routine.blocks[this.activeBlockIdx];
        this.completedBlockFlags[this.activeBlockIdx] = true;

        if (block.id === 'lesson' && block.lesson) {
            await apiClient.saveLessonProgress(block.lesson.id, {
                accuracy: markMastered ? 90 : 70,
                duration_seconds: block.minutes * 60,
            }).catch(() => {});
        } else if (block.id === 'repertoire' && block.song) {
            await apiClient.saveSongMastery(block.song.id, {
                max_speed_pct: audioEngine.speedPct,
                accuracy_pct: 90,
                tier: 'standard',
                practice_seconds: block.minutes * 60,
            }).catch(() => {});
        }

        if (this.activeBlockIdx < 2) {
            this.activeBlockIdx += 1;
            this.remainingSec = this.routine.blocks[this.activeBlockIdx].minutes * 60;
            await this.renderPlanAndLoadStage();
            this.ensureBlockTimerRunning();
        } else {
            await this.finishRoutine();
        }
    }

    /**
     * Concluye el entrenamiento diario, otorga XP, actualiza la racha y muestra resumen.
     */
    async finishRoutine() {
        clearInterval(this.timerId);
        clearInterval(this.omcTimerId);
        this.timerId = null;
        this.omcTimerId = null;
        audioEngine.stop();

        const lessonDone = this.routine.blocks[1]?.lesson;
        const songDone = this.routine.blocks[2]?.song;
        const res = await apiClient.savePracticeSession({
            duration_seconds: this.routine.total_minutes * 60,
            routine_config: { minutes: this.routine.total_minutes, lang: this.langFilter },
            completed_blocks: this.routine.blocks.map((b) => b.id),
        });
        if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();

        const mount = this.container.querySelector('#routine-plan-mount');
        mount.innerHTML = `
            <div class="card routine-done-card">
                <span class="badge badge-success">✓ Entrenamiento Diario Completado</span>
                <h3>¡Gran sesión de ${this.routine.total_minutes} minutos!</h3>
                <p>Has ganado <strong>+${res.xp_gained} XP</strong>, mantenido tu racha diaria y registrado progreso real en:</p>
                <ul>
                    ${lessonDone ? `<li><strong>Clase #${lessonDone.order_index}:</strong> ${lessonDone.title}</li>` : ''}
                    ${songDone ? `<li><strong>Repertorio:</strong> ${songDone.title} — ${songDone.artist}</li>` : ''}
                </ul>
                <div class="hero-actions">
                    <button type="button" class="btn btn-primary" id="btn-new-routine">Nueva Micro-Sesión</button>
                    ${songDone ? `<button type="button" class="btn btn-secondary" id="btn-go-song">Tocar ${songDone.title} Completa</button>` : ''}
                </div>
            </div>
        `;
        mount.querySelector('#btn-new-routine').addEventListener('click', () => this.mount());
        const goSong = mount.querySelector('#btn-go-song');
        if (goSong && songDone) {
            goSong.addEventListener('click', () => this.hooks.onOpenSong(songDone.id));
        }
    }
}
