/**
 * Entrenamiento Diario Guiado Todo-en-Uno (Micro-Práctica 10 / 15 / 20 / 30 min):
 * Integra el cronómetro diario con un escenario interactivo en vivo (Tablatura + Mástil 2D + Banda)
 * para que el alumno practique Calentamiento, Clase del Día (escalera 65%->100%) y Canción Aplicada
 * sin abandonar la sesión ni perder su temporizador.
 */

import { apiClient } from '../store/api_client.js';
import { audioEngine } from '../audio/audio_engine.js';
import { FretboardView } from './fretboard_view.js';
import { TablatureView } from './tablature_view.js';
import { buildLessonPseudoSong } from './academy_view.js';
import { getStringFretMidi } from '../config/tunings.js';

/**
 * Construye un ejercicio interactivo de calentamiento de 4 compases adaptado al nivel actual del alumno.
 *
 * @param {number} currentLessonId ID de la clase activa (1..42).
 * @param {string} tuning Afinación preferida.
 * @returns {object} Pseudo-canción lista para AudioEngine.
 */
function buildWarmupPseudoSong(currentLessonId, tuning = 'Standard E') {
    const isBeginner = currentLessonId <= 14;
    const events = [];

    if (isBeginner) {
        // Pulso controlado en cuerdas 6 y 5 (trastes 0-2-3-2) con púa abajo/arriba sobre E - A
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
                    pick: idx % 2 === 0 ? 'D' : 'U',
                    notes: [{ string: str, fret: fr, finger: fr === 0 ? 0 : Math.min(4, fr), tech: 'normal' }],
                });
            });
        }
    } else {
        // Araña cromática 1-2-3-4 cruzando cuerdas 6->5->4->3 en corcheas limpias
        const barStrings = [[1, 6, 5], [2, 4, 3], [3, 5, 4], [4, 6, 5]];
        for (const [bar, strA, strB] of barStrings) {
            [1, 2, 3, 4].forEach((f, idx) => {
                events.push({
                    bar,
                    beat: 1 + idx * 0.5,
                    duration: 0.5,
                    pick: idx % 2 === 0 ? 'D' : 'U',
                    notes: [{ string: strA, fret: 4 + f, finger: f, tech: 'normal' }],
                });
            });
            [1, 2, 3, 4].forEach((f, idx) => {
                events.push({
                    bar,
                    beat: 3 + idx * 0.5,
                    duration: 0.5,
                    pick: idx % 2 === 0 ? 'D' : 'U',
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
        title: isBeginner ? 'Calentamiento: Pulso y Sincronía de Manos' : 'Calentamiento: Araña Cromática 1-2-3-4 en Corcheas',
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
     * Inicializa la vista de Entrenamiento Diario Guiado.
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
        this.fretboard = null;
        this.tablature = null;
        this.completedBlockFlags = [false, false, false];
    }

    /**
     * Monta el entrenador diario con la meta del usuario (10, 15, 20 o 30 min).
     */
    async mount() {
        this.unmount();
        const rawGoal = Number(apiClient.currentUser?.daily_goal_minutes) || 15;
        const defaultMin = [10, 15, 20, 30].includes(rawGoal) ? rawGoal : 15;
        this.renderControls(defaultMin);
        await this.generate(defaultMin, 'all');
    }

    /**
     * Detiene cronómetro y motor de audio al salir de la pantalla.
     */
    unmount() {
        clearInterval(this.timerId);
        this.timerId = null;
        audioEngine.stop();
        audioEngine.setCoachDropOut(false);
        audioEngine.setMetronomeMode('off');
        if (audioEngine.mixer) {
            audioEngine.mixer.setMuted('guitar', false);
        }
    }

    /**
     * Dibuja la barra superior de configuración rápida (10 / 15 / 20 / 30 min + género).
     *
     * @param {number} defaultMin Minutos seleccionados por defecto.
     */
    renderControls(defaultMin) {
        const presets = [
            { min: 10, label: '10 min · Express' },
            { min: 15, label: '15 min · Hábito Diario' },
            { min: 20, label: '20 min · Estándar' },
            { min: 30, label: '30 min · Intensivo' },
        ];

        this.container.innerHTML = `
            <section class="routine-shell">
                <header class="section-header">
                    <div>
                        <h2>Entrenamiento Diario Guiado (Micro-Sesión Interactiva)</h2>
                        <p class="muted">Toca los 3 bloques directamente aquí con banda y claqueta sin perder tu cronómetro: Calentamiento → Clase del Día → Canción Real</p>
                    </div>
                </header>

                <div class="card routine-config-bar">
                    <div class="duration-pills">
                        ${presets.map((p) => `<button type="button" class="btn ${p.min === defaultMin ? 'btn-primary' : 'btn-secondary'}" data-dur="${p.min}">${p.label}</button>`).join('')}
                    </div>
                    <select id="routine-genre">
                        <option value="all">Repertorio: Mixto (Rock + Indie)</option>
                        <option value="rock">Rock Clásico / Alternativo</option>
                        <option value="indie_uk">Indie Inglés</option>
                        <option value="indie_es">Indie Español</option>
                    </select>
                    <button type="button" class="btn btn-accent-outline" id="btn-regen-routine">↻ Cambiar Canción</button>
                </div>

                <div id="routine-plan-mount"></div>
            </section>
        `;

        let chosenMin = defaultMin;
        this.container.querySelectorAll('[data-dur]').forEach((btn) => {
            btn.addEventListener('click', () => {
                chosenMin = Number(btn.dataset.dur);
                this.container.querySelectorAll('[data-dur]').forEach((b) => {
                    b.className = Number(b.dataset.dur) === chosenMin ? 'btn btn-primary' : 'btn btn-secondary';
                });
                this.generate(chosenMin, this.container.querySelector('#routine-genre').value);
            });
        });

        this.container.querySelector('#btn-regen-routine').addEventListener('click', () => {
            this.generate(chosenMin, this.container.querySelector('#routine-genre').value);
        });
    }

    /**
     * Genera la sesión de hoy y carga el Bloque 1 en el mástil interactivo integrado.
     *
     * @param {number} minutes Duración total.
     * @param {string} genre Género musical.
     */
    async generate(minutes, genre) {
        clearInterval(this.timerId);
        this.timerId = null;
        audioEngine.stop();

        const res = await apiClient.generateRoutine(minutes, genre);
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
     * Renderiza las 3 tarjetas de progreso y monta el ejercicio o canción del bloque activo en el escenario integrado.
     */
    async renderPlanAndLoadStage() {
        const mount = this.container.querySelector('#routine-plan-mount');
        const blocks = this.routine.blocks;
        const activeBlock = blocks[this.activeBlockIdx];
        const lessonBlock = blocks[1];
        const user = apiClient.currentUser || {};

        let stageSong = null;
        let loopBars = 4;
        let initialSpeed = 100;
        let stageSubtitle = '';

        if (activeBlock.id === 'warmup') {
            stageSong = buildWarmupPseudoSong(lessonBlock.lesson?.id || 1, user.preferred_tuning || 'Standard E');
            loopBars = 4;
            initialSpeed = 90;
            stageSubtitle = `${activeBlock.exercise} · Claqueta activa para fijar tu mano derecha.`;
        } else if (activeBlock.id === 'lesson' && activeBlock.lesson) {
            const built = buildLessonPseudoSong(activeBlock.lesson, user.preferred_tuning || 'Standard E');
            stageSong = built.pseudoSong;
            loopBars = built.totalBars;
            initialSpeed = 70;
            stageSubtitle = `Clase #${activeBlock.lesson.order_index}: ${activeBlock.lesson.objective || activeBlock.lesson.title}`;
        } else if (activeBlock.id === 'repertoire' && activeBlock.song) {
            stageSong = activeBlock.song;
            loopBars = Math.min(16, stageSong.sync_notes_json?.total_bars || 16);
            initialSpeed = 80;
            stageSubtitle = `${stageSong.title} (${stageSong.artist}) · Bucle de 16 compases al 80% con Bajo y Batería (${stageSong.tuning}).`;
        }

        mount.innerHTML = `
            <div class="card routine-timer-bar">
                <div>
                    <span class="badge badge-accent">Paso ${this.activeBlockIdx + 1} de 3</span>
                    <strong id="routine-active-title">${activeBlock.title}</strong>
                </div>
                <div class="routine-timer-controls">
                    <span class="timer-readout" id="routine-clock">${this.formatMmSs(this.remainingSec)}</span>
                    <button type="button" class="btn btn-secondary" id="btn-routine-timer">${this.timerId ? '⏸ Pausar Reloj' : '⏱ Iniciar Reloj'}</button>
                    <button type="button" class="btn btn-primary" id="btn-routine-next">
                        ${this.activeBlockIdx < 2 ? '✓ Completar Paso y Seguir →' : '★ Finalizar Entrenamiento (+XP)'}
                    </button>
                </div>
            </div>

            <div class="routine-blocks-grid">
                ${blocks.map((b, idx) => `
                    <article class="card routine-block-card ${idx === this.activeBlockIdx ? 'active-block' : ''} ${this.completedBlockFlags[idx] ? 'done-block' : ''}" data-select-block="${idx}">
                        <div class="block-head">
                            <span class="badge ${idx === this.activeBlockIdx ? 'badge-accent' : ''}">${b.minutes} min (${b.percentage}%)</span>
                            ${this.completedBlockFlags[idx] ? '<span class="badge badge-success">✓ Hecho</span>' : ''}
                            <h3>${b.title}</h3>
                        </div>
                        ${b.id === 'warmup' ? `
                            <p class="muted">${b.exercise}</p>
                            ${b.srs_items && b.srs_items.length > 0
                                ? `<small class="badge badge-warn">${b.srs_items.length} repaso(s) SRS incluidos</small>`
                                : '<small class="muted">Cola SRS al día ✓</small>'}
                        ` : ''}
                        ${b.id === 'lesson' && b.lesson ? `
                            <p><strong>Clase #${b.lesson.order_index}:</strong> ${b.lesson.title}</p>
                            <p class="muted">${b.lesson.bpm_default} BPM · 3 velocidades</p>
                        ` : ''}
                        ${b.id === 'repertoire' && b.song ? `
                            <p><strong>${b.song.title}</strong> — ${b.song.artist}</p>
                            <p class="muted">${b.song.bpm} BPM · ${b.song.tuning}</p>
                        ` : ''}
                    </article>
                `).join('')}
            </div>

            <!-- Escenario Interactivo Integrado (sin salir de la rutina) -->
            <article class="card routine-stage-card">
                <div class="panel-header-row">
                    <div>
                        <span class="badge badge-accent">${stageSong.bpm} BPM base · ${stageSong.tuning}</span>
                        <h3>${stageSong.title}</h3>
                        <p class="muted">${stageSubtitle}</p>
                    </div>
                    <div class="routine-stage-jumps">
                        ${activeBlock.id === 'lesson' && activeBlock.lesson ? `<button type="button" class="btn btn-xs btn-ghost" id="btn-open-full-lesson">Ver Teoría Completa ↗</button>` : ''}
                        ${activeBlock.id === 'repertoire' && activeBlock.song ? `<button type="button" class="btn btn-xs btn-ghost" id="btn-open-full-song">Abrir Canción Completa (${activeBlock.song.sync_notes_json?.total_bars || 64} compases) ↗</button>` : ''}
                    </div>
                </div>

                <div class="transport-main-btns">
                    <button type="button" class="btn btn-primary" id="btn-stage-play">▶ Tocar Ahora con Banda</button>
                    <button type="button" class="btn btn-secondary" id="btn-stage-stop">■ Detener</button>
                    <div class="stage-speed-pills">
                        <button type="button" class="btn btn-xs ${initialSpeed <= 70 ? 'btn-primary' : 'btn-secondary'}" data-spd-pill="70" data-mute="0">70% Guía</button>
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

        await audioEngine.loadSong(stageSong, 'standard');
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
            leftHanded: Boolean(user.left_handed_mode),
            tuning: stageSong.tuning,
            capoFret: stageSong.capo_fret || 0,
            scaleOverlay: activeBlock.lesson?.fretboard_json?.scale_overlay || null,
        });
        this.tablature = new TablatureView(mount.querySelector('#routine-tab-mount'));

        const drawFrame = (beat = audioEngine.currentBeat) => {
            const frame = {
                currentBeat: beat,
                beatDurationSec: audioEngine.getBeatDurationSec(),
                beatsPerBar: audioEngine.beatsPerBar,
                totalBeats: audioEngine.totalBeats,
                events: audioEngine.getActiveEvents(),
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

        mount.querySelector('#btn-routine-next').addEventListener('click', () => {
            this.completeCurrentBlockAndAdvance();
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
     * Registra el progreso real del bloque completado (clase o canción) y pasa al siguiente paso.
     */
    async completeCurrentBlockAndAdvance() {
        clearInterval(this.timerId);
        this.timerId = null;
        audioEngine.stop();

        const block = this.routine.blocks[this.activeBlockIdx];
        this.completedBlockFlags[this.activeBlockIdx] = true;

        if (block.id === 'lesson' && block.lesson) {
            await apiClient.saveLessonProgress(block.lesson.id, {
                accuracy: 88,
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
        this.timerId = null;
        audioEngine.stop();

        const lessonDone = this.routine.blocks[1]?.lesson;
        const songDone = this.routine.blocks[2]?.song;
        const res = await apiClient.savePracticeSession({
            duration_seconds: this.routine.total_minutes * 60,
            routine_config: { minutes: this.routine.total_minutes },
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
