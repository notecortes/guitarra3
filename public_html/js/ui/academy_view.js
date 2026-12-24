/**
 * Vista de Academia Curricular Profesional:
 * - Ruta ordenada de 6 Módulos y 42 Clases con tarjeta "Tu Siguiente Clase Recomendada"
 * - Diagnóstico Rápido de Nivel Inicial para colocarse en el módulo adecuado
 * - Entrenador de Clase en 3 Fases Progresivas (65% Guía -> 85% Fluidez -> 100% Solo Banda)
 * - Acompañamiento activo con Bajo + Batería + Claqueta de Subdivisión + Modo Entrenador Alterno + Wait Mode
 */

import { apiClient } from '../store/api_client.js';
import { audioEngine } from '../audio/audio_engine.js';
import { micInput } from '../dsp/mic_input.js';
import { matchChordSpectrum } from '../dsp/chord_hpcp.js';
import { FretboardView } from './fretboard_view.js';
import { TablatureView } from './tablature_view.js';
import { getStringFretMidi } from '../config/tunings.js';

/**
 * Convierte un texto Markdown sencillo y seguro (títulos, listas, negritas y código inline) en HTML escapado.
 *
 * @param {string} md Texto Markdown de la lección.
 * @returns {string} HTML seguro listo para renderizar.
 */
export function renderSafeMarkdown(md) {
    const escaped = String(md || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const lines = escaped.split('\n');
    let html = '';
    let inList = false;

    for (const raw of lines) {
        const line = raw
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.+?)\*/g, '<em>$1</em>')
            .replace(/`(.+?)`/g, '<code>$1</code>');

        if (line.startsWith('## ')) {
            if (inList) { html += '</ul>'; inList = false; }
            html += `<h3>${line.slice(3)}</h3>`;
        } else if (line.startsWith('- ')) {
            if (!inList) { html += '<ul>'; inList = true; }
            html += `<li>${line.slice(2)}</li>`;
        } else if (line.trim() === '') {
            if (inList) { html += '</ul>'; inList = false; }
        } else {
            if (inList) { html += '</ul>'; inList = false; }
            html += `<p>${line}</p>`;
        }
    }
    if (inList) html += '</ul>';
    return html;
}

/**
 * Construye un objeto pseudo-canción compatible con AudioEngine a partir de una lección v2.
 *
 * @param {object} lesson Lección enriquecida v2.
 * @param {string} preferredTuning Afinación preferida del usuario.
 * @returns {{pseudoSong: object, totalBars: number, stages: Array<object>}}
 */
export function buildLessonPseudoSong(lesson, preferredTuning = 'Standard E') {
    const ex = lesson.fretboard_json || { events: [], time_signature: '4/4' };
    const events = ex.events || [];
    const totalBars = ex.total_bars || Math.max(...events.map((e) => e.bar || 1), 4);
    const backing = ex.backing || { drum_style: 'rock_straight', bass_events: [], keys_events: [] };
    const stages = Array.isArray(ex.practice_stages) && ex.practice_stages.length >= 3
        ? ex.practice_stages
        : [
            { id: 'phase1', label: 'Fase 1 · Técnica con Guía', speed_pct: 65, mute_guide: false, goal_loops: 2 },
            { id: 'phase2', label: 'Fase 2 · Fluidez Rítmica', speed_pct: 85, mute_guide: false, goal_loops: 2 },
            { id: 'phase3', label: 'Fase 3 · Prueba Solo Banda', speed_pct: 100, mute_guide: true, goal_loops: 2 },
        ];

    const pseudoSong = {
        id: 0,
        title: lesson.title,
        artist: `Clase #${lesson.order_index || lesson.id}`,
        bpm: lesson.bpm_default || 80,
        time_signature: ex.time_signature || '4/4',
        tuning: ex.tuning || preferredTuning || 'Standard E',
        capo_fret: 0,
        tone_preset_json: lesson.tone_preset_json,
        sync_notes_json: {
            version: 2,
            time_signature: ex.time_signature || '4/4',
            total_bars: totalBars,
            backing: {
                drum_style: backing.drum_style || 'rock_straight',
                bass_events: backing.bass_events || [],
                keys_events: backing.keys_events || [],
            },
            layers: { basic: events, standard: events, full: events },
        },
    };

    return { pseudoSong, totalBars, stages };
}

export class AcademyView {
    /**
     * Inicializa la vista de Academia Curricular.
     *
     * @param {HTMLElement} container Contenedor HTML anfitrión.
     * @param {{onOpenSong: Function, onUserUpdated: Function}} hooks Callbacks de navegación.
     */
    constructor(container, hooks = {}) {
        this.container = container;
        this.hooks = hooks;
        this.activeLesson = null;
        this.fretboard = null;
        this.tablature = null;
        this.unsubscribeMic = null;
        this.activeStageIdx = 0;
        this.stageLoopsCompleted = [0, 0, 0];
        this.lessonOpenedAtMs = 0;
    }

    /**
     * Carga el mapa curricular completo o abre directamente una clase concreta.
     *
     * @param {number | null} lessonId ID opcional de lección a abrir.
     */
    async mount(lessonId = null) {
        this.unmount();
        if (lessonId) {
            await this.openLesson(lessonId);
            return;
        }
        const { modules } = await apiClient.getCurriculum();
        this.renderModulesMap(modules);
    }

    /**
     * Detiene audio, micrófono y modos temporales al salir de la clase.
     */
    unmount() {
        audioEngine.stop();
        audioEngine.waitModeEnabled = false;
        audioEngine.setCoachDropOut(false);
        audioEngine.setMetronomeMode('off');
        if (audioEngine.mixer) {
            audioEngine.mixer.setMuted('guitar', false);
        }
        if (this.unsubscribeMic) {
            this.unsubscribeMic();
            this.unsubscribeMic = null;
        }
    }

    /**
     * Dibuja el mapa ordenado de 6 módulos y 42 clases con recomendación siguiente y diagnóstico de nivel.
     *
     * @param {Array<object>} modules Lista de módulos con sus lecciones enriquecidas.
     */
    renderModulesMap(modules) {
        const allLessons = modules.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleTitle: m.title, moduleLevel: m.level })));
        const totalDone = allLessons.filter((l) => l.progress?.status === 'completed' || l.progress?.status === 'mastered').length;
        const pctTotal = Math.round((totalDone / Math.max(1, allLessons.length)) * 100);
        const nextRecommended = allLessons.find((l) => l.progress?.status !== 'completed' && l.progress?.status !== 'mastered') || allLessons[allLessons.length - 1];

        const diagnosticLevels = [
            { level: 0, label: 'Nivel 0 · Desde Cero', desc: 'Empieza en Clase #1 (Postura, púa y riffs en 1 cuerda)' },
            { level: 1, label: 'Nivel 1 · Acordes Básicos', desc: 'Salta a Clase #8 (Acordes mayores, quintas y Palm Mute)' },
            { level: 2, label: 'Nivel 2 · Cejillas y Riffs', desc: 'Salta a Clase #15 (Cejilla F/Bm, síncopas y Drop D)' },
            { level: 3, label: 'Nivel 3 · Solista Pentatónico', desc: 'Salta a Clase #22 (Pentatónica, bends, ligados y fraseo)' },
            { level: 4, label: 'Nivel 4 · Indie & Expresión', desc: 'Salta a Clase #29 (Tríadas, jangle, modos y tapping)' },
            { level: 5, label: 'Nivel 5 · Avanzado', desc: 'Salta a Clase #36 (Hybrid/Sweep picking, 7/8 y solos)' },
        ];

        this.container.innerHTML = `
            <section class="academy-shell">
                <div class="academy-hero-grid">
                    <article class="card recommended-lesson-card">
                        <div class="lesson-head-row">
                            <div>
                                <span class="badge badge-accent">Siguiente Paso Recomendado</span>
                                <span class="badge">Módulo ${nextRecommended.moduleLevel + 1}: ${nextRecommended.moduleTitle}</span>
                                <h2>Clase #${nextRecommended.order_index}: ${nextRecommended.title}</h2>
                                <p class="muted">${nextRecommended.objective || ' Domina la técnica paso a paso en 3 velocidades con banda real.'}</p>
                            </div>
                            <button type="button" class="btn btn-primary" data-lesson-id="${nextRecommended.id}">
                                ▶ Empezar Clase #${nextRecommended.order_index} (${nextRecommended.bpm_default} BPM)
                            </button>
                        </div>
                        <div class="module-progress-wrap">
                            <div class="module-progress-labels">
                                <span>Progreso Global del Plan Eléctrico</span>
                                <strong>${totalDone} / 42 clases superadas (${pctTotal}%)</strong>
                            </div>
                            <div class="module-progress-track"><div class="module-progress-fill" style="width:${pctTotal}%"></div></div>
                        </div>
                    </article>

                    <article class="card diagnostic-card">
                        <h3>¿Ya tocas algo? Ubica tu Nivel Inicial</h3>
                        <p class="muted">Coloca tu ruta diaria en tu nivel real (todas las clases siguen abiertas para explorar en cualquier momento):</p>
                        <div class="diagnostic-bar">
                            ${diagnosticLevels.map((d) => `
                                <button type="button" class="btn btn-xs btn-secondary" data-diag-level="${d.level}" title="${d.desc}">
                                    ${d.label}
                                </button>
                            `).join('')}
                        </div>
                    </article>
                </div>

                <div class="modules-stack">
                    ${modules.map((m) => {
                        const modDone = m.lessons.filter((l) => l.progress?.status === 'completed' || l.progress?.status === 'mastered').length;
                        const modPct = Math.round((modDone / Math.max(1, m.lessons.length)) * 100);
                        return `
                            <article class="card module-card">
                                <div class="module-header">
                                    <div>
                                        <span class="badge badge-accent">Módulo ${m.level + 1} · Nivel ${m.level}</span>
                                        <span class="badge">${m.badge_name}</span>
                                        <span class="badge ${modDone === m.lessons.length ? 'badge-success' : ''}">${modDone}/${m.lessons.length} clases</span>
                                        <h3>${m.title}</h3>
                                        <p class="muted">${m.description}</p>
                                    </div>
                                    <div class="module-mini-bar">
                                        <div class="module-progress-track"><div class="module-progress-fill" style="width:${modPct}%"></div></div>
                                    </div>
                                </div>
                                <div class="lessons-grid">
                                    ${m.lessons.map((l) => {
                                        const st = l.progress?.status || 'available';
                                        const isNext = l.id === nextRecommended.id;
                                        const badgeTxt = st === 'mastered'
                                            ? '★ Dominada'
                                            : (st === 'completed' ? '✓ Superada' : (isNext ? '▶ Tu Siguiente Clase' : 'Disponible'));
                                        const bestAcc = l.progress?.best_accuracy ? ` · ${Math.round(l.progress.best_accuracy)}%` : '';
                                        return `
                                            <button type="button" class="lesson-tile status-${st} ${isNext ? 'status-recommended' : ''}" data-lesson-id="${l.id}">
                                                <div class="lesson-tile-top">
                                                    <span class="lesson-num">Clase #${l.order_index}</span>
                                                    <span class="lesson-status-pill">${badgeTxt}${bestAcc}</span>
                                                </div>
                                                <span class="lesson-title">${l.title}</span>
                                                <span class="lesson-objective">${l.objective || ''}</span>
                                                <span class="lesson-meta">${l.bpm_default} BPM · 3 fases · ${l.unlocked_songs_count} canciones</span>
                                            </button>
                                        `;
                                    }).join('')}
                                </div>
                            </article>
                        `;
                    }).join('')}
                </div>
            </section>
        `;

        this.container.querySelectorAll('[data-lesson-id]').forEach((btn) => {
            btn.addEventListener('click', () => this.openLesson(Number(btn.dataset.lessonId)));
        });

        this.container.querySelectorAll('[data-diag-level]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const lvl = Number(btn.dataset.diagLevel);
                const { nextLessonId } = await apiClient.applyDiagnosticLevel(lvl);
                if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();
                const { modules: refreshed } = await apiClient.getCurriculum();
                this.renderModulesMap(refreshed);
                const targetTile = this.container.querySelector(`[data-lesson-id="${nextLessonId}"]`);
                if (targetTile) targetTile.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });
        });
    }

    /**
     * Abre una clase individual con su guía pedagógica, escalera de práctica en 3 fases y acompañamiento activo.
     *
     * @param {number} lessonId Identificador de clase (1..42).
     */
    async openLesson(lessonId) {
        this.unmount();
        const { lesson } = await apiClient.getLesson(lessonId);
        this.activeLesson = lesson;
        this.activeStageIdx = 0;
        this.stageLoopsCompleted = [0, 0, 0];
        this.lessonOpenedAtMs = Date.now();

        const user = apiClient.currentUser || {};
        const { pseudoSong, totalBars, stages } = buildLessonPseudoSong(lesson, user.preferred_tuning);
        const ex = lesson.fretboard_json || {};
        const strumPattern = lesson.strum_pattern || ex.strum_pattern || [];
        const pivotFingers = lesson.pivot_fingers || ex.pivot_fingers || [];
        const keyTip = lesson.key_tip || '';

        this.container.innerHTML = `
            <section class="lesson-detail-shell">
                <div class="lesson-topbar">
                    <button type="button" class="btn btn-secondary" id="btn-back-academy">← Mapa de 42 Clases</button>
                    <div class="lesson-nav-btns">
                        ${lesson.id > 1 ? `<button type="button" class="btn btn-ghost" id="btn-prev-lesson">← Clase #${lesson.id - 1}</button>` : ''}
                        ${lesson.id < 42 ? `<button type="button" class="btn btn-ghost" id="btn-next-lesson">Clase #${lesson.id + 1} →</button>` : ''}
                    </div>
                </div>

                <article class="card lesson-theory-card">
                    <div class="lesson-head-row">
                        <div>
                            <span class="badge badge-accent">Clase #${lesson.order_index} de 42</span>
                            <span class="badge">${lesson.bpm_default} BPM objetivo · ${pseudoSong.time_signature}</span>
                            <span class="badge">Afinación: ${pseudoSong.tuning}</span>
                            <h2>${lesson.title}</h2>
                            <p class="muted"><strong>Objetivo de hoy:</strong> ${lesson.objective || ''}</p>
                        </div>
                    </div>
                    <div class="markdown-body">${renderSafeMarkdown(lesson.theory_md)}</div>
                </article>

                <article class="card lesson-trainer-card">
                    <div class="panel-header-row">
                        <div>
                            <h3>Entrenador Progresivo con Banda (Bajo + Batería + Guía)</h3>
                            <p class="muted">Completa 2 vueltas limpias en cada escalón hasta tocar al 100% solo con la sección rítmica.</p>
                        </div>
                        <span class="badge badge-accent" id="lbl-coach-turn">🎸 Guitarra Guía + Banda Activa</span>
                    </div>

                    <!-- Escalera de 3 Fases inspirada en entrenadores profesionales -->
                    <div class="practice-ladder-bar" id="lesson-stages-bar">
                        ${stages.map((st, idx) => `
                            <button type="button" class="ladder-step-btn ${idx === 0 ? 'active' : ''}" data-stage-idx="${idx}">
                                <span class="ladder-step-title">${st.label}</span>
                                <span class="ladder-step-meta">${st.speed_pct}% (${Math.round(lesson.bpm_default * st.speed_pct / 100)} BPM) · ${st.mute_guide ? '🥁 Solo Banda' : '🎸 Con Guía'}</span>
                                <span class="ladder-step-loops" id="stage-loops-${idx}">0 / ${st.goal_loops || 2} vueltas</span>
                            </button>
                        `).join('')}
                    </div>

                    <div class="transport-main-btns lesson-transport-row">
                        <button type="button" class="btn btn-primary" id="btn-lesson-play">▶ Practicar Fase</button>
                        <button type="button" class="btn btn-secondary" id="btn-lesson-stop">■ Detener</button>
                        <label>Velocidad: <strong id="lbl-lesson-spd">${stages[0].speed_pct}%</strong>
                            <input type="range" id="rng-lesson-spd" min="50" max="125" step="5" value="${stages[0].speed_pct}">
                        </label>
                        <select id="sel-lesson-metro" title="Claqueta de subdivisión sincronizada con la batería">
                            <option value="quarters" selected>Claqueta: Pulso Negras</option>
                            <option value="eighths">Claqueta: Subdivisión Corcheas</option>
                            <option value="off">Claqueta: Off (Solo Batería)</option>
                        </select>
                        <label class="toggle-chip" title="Alterna automáticamente: 1 vuelta suena la guitarra guía, 1 vuelta tocas tú solo con bajo y batería">
                            <input type="checkbox" id="chk-lesson-coach"> Entrenador (1 Guía / 1 Solo Banda)
                        </label>
                        <label class="toggle-chip">
                            <input type="checkbox" id="chk-lesson-wait"> Modo Espera (Wait)
                        </label>
                        <button type="button" class="btn btn-accent-outline btn-xs" id="btn-lesson-mic">🎙 Micrófono: Off</button>
                    </div>

                    <div class="wait-banner hidden" id="lesson-wait-banner">
                        <span>⏸ <strong>Modo Espera:</strong> toca <span id="lesson-wait-target">la nota iluminada</span> en tu guitarra (o pulsa el traste en pantalla).</span>
                        <span id="lesson-wait-heard" class="muted">Escuchando...</span>
                    </div>

                    ${keyTip ? `<div class="key-tip-banner"><strong>💡 El truco clave:</strong> ${keyTip} ${pivotFingers.length ? `<span class="badge badge-pivot">★ Dedos pivote: ${pivotFingers.join(', ')}</span>` : ''}</div>` : ''}

                    <div id="lesson-tab-mount" class="tablature-mount"></div>
                    <div id="lesson-fret-mount" class="fretboard-mount"></div>

                    <div class="lesson-eval-bar">
                        <div>
                            <strong>Evaluar y Guardar Progreso de la Clase</strong>
                            <p class="muted" id="lbl-eval-hint">Registra cómo te salió el ejercicio para programar tu repaso SRS o avanzar a la siguiente clase.</p>
                        </div>
                        <div class="eval-buttons-row">
                            <button type="button" class="btn btn-secondary" data-eval-acc="72">Repasar Mañana (72% · SRS)</button>
                            <button type="button" class="btn btn-primary" data-eval-acc="88">✓ Clase Superada (88% · +50 XP)</button>
                            <button type="button" class="btn btn-success" data-eval-acc="98">★ Dominada Solo Banda (98%)</button>
                        </div>
                    </div>
                </article>

                <article class="card">
                    <h3>Aplica esta Técnica en Canciones Reales (${(lesson.unlocked_songs || []).length})</h3>
                    <p class="muted">Estas canciones del catálogo usan directamente lo trabajado en la Clase #${lesson.order_index}:</p>
                    <div class="unlocked-songs-grid">
                        ${(lesson.unlocked_songs || []).map((s) => `
                            <button type="button" class="unlocked-song-chip" data-open-song="${s.id}">
                                <strong>${s.title}</strong>
                                <span class="muted">${s.artist} · ${s.bpm} BPM · ${s.tuning}</span>
                            </button>
                        `).join('')}
                    </div>
                </article>
            </section>
        `;

        await audioEngine.loadSong(pseudoSong, 'standard');
        audioEngine.loopEnabled = true;
        audioEngine.loopStartBar = 1;
        audioEngine.loopEndBar = totalBars;
        audioEngine.setMetronomeMode('quarters');

        const turnBadge = this.container.querySelector('#lbl-coach-turn');
        const spdSlider = this.container.querySelector('#rng-lesson-spd');
        const spdLabel = this.container.querySelector('#lbl-lesson-spd');

        const applyStage = (idx) => {
            this.activeStageIdx = idx;
            const st = stages[idx];
            audioEngine.setSpeedPct(st.speed_pct);
            if (!audioEngine.coachDropOutEnabled) {
                audioEngine.mixer.setMuted('guitar', Boolean(st.mute_guide));
            }
            spdSlider.value = String(st.speed_pct);
            spdLabel.textContent = `${st.speed_pct}%`;
            this.container.querySelectorAll('[data-stage-idx]').forEach((b) => {
                b.classList.toggle('active', Number(b.dataset.stageIdx) === idx);
            });
            turnBadge.textContent = st.mute_guide
                ? '🥁 Fase Solo Banda (Tu guitarra lleva el protagonismo)'
                : '🎸 Guitarra Guía + Bajo y Batería';
        };
        applyStage(0);

        this.fretboard = new FretboardView(this.container.querySelector('#lesson-fret-mount'), {
            onNoteClick: async (str, fret) => {
                await audioEngine.ensureContext(true);
                const midi = getStringFretMidi(str, fret, pseudoSong.tuning, 0, 0);
                audioEngine.guitarSynth.triggerNote(midi, audioEngine.ctx.currentTime, 0.75, 'normal', audioEngine.a4Hz);
                if (audioEngine.isWaitingForNote && audioEngine.waitingEvent) {
                    const hit = (audioEngine.waitingEvent.notes || []).some((n) => n.string === str && n.fret === fret);
                    if (hit) audioEngine.resolveWaitingEvent(true);
                }
            },
        });
        this.fretboard.configure({
            leftHanded: Boolean(user.left_handed_mode),
            tuning: pseudoSong.tuning,
            scaleOverlay: ex.scale_overlay || null,
            pivotFingers,
        });
        this.tablature = new TablatureView(this.container.querySelector('#lesson-tab-mount'));

        const drawStatic = () => {
            const frame = {
                currentBeat: audioEngine.currentBeat,
                beatDurationSec: audioEngine.getBeatDurationSec(),
                beatsPerBar: audioEngine.beatsPerBar,
                totalBeats: audioEngine.totalBeats,
                events: audioEngine.getActiveEvents(),
                strumPattern,
                loopEnabled: true,
                loopStartBar: 1,
                loopEndBar: totalBars,
                isWaiting: audioEngine.isWaitingForNote,
                waitingEvent: audioEngine.waitingEvent,
            };
            this.fretboard.renderFrame(frame);
            this.tablature.renderFrame(frame);
        };
        drawStatic();

        audioEngine.callbacks.onFrame = (frameData) => {
            const full = {
                ...frameData,
                events: audioEngine.getActiveEvents(),
                strumPattern,
                loopEnabled: true,
                loopStartBar: 1,
                loopEndBar: totalBars,
            };
            this.fretboard.renderFrame(full);
            this.tablature.renderFrame(full);
        };

        audioEngine.callbacks.onWaitStateChange = (isWaiting, event) => {
            const banner = this.container.querySelector('#lesson-wait-banner');
            const target = this.container.querySelector('#lesson-wait-target');
            if (!banner) return;
            if (isWaiting && event) {
                banner.classList.remove('hidden');
                target.textContent = event.chord
                    ? `el acorde ${event.chord}`
                    : `Cuerda ${event.notes?.[0]?.string} Traste ${event.notes?.[0]?.fret}`;
            } else {
                banner.classList.add('hidden');
            }
        };

        audioEngine.callbacks.onLoopComplete = (info) => {
            this.stageLoopsCompleted[this.activeStageIdx] += 1;
            const goal = stages[this.activeStageIdx].goal_loops || 2;
            const loopEl = this.container.querySelector(`#stage-loops-${this.activeStageIdx}`);
            if (loopEl) {
                loopEl.textContent = `${this.stageLoopsCompleted[this.activeStageIdx]} / ${goal} vueltas ✓`;
            }

            if (audioEngine.coachDropOutEnabled) {
                turnBadge.textContent = info.coachSoloTurn
                    ? '🔥 ¡TU TURNO SOLO CON BANDA! (Guía silenciada)'
                    : '🎸 Vuelta con Guitarra Guía (Escucha y clava el pulso)';
            } else if (this.stageLoopsCompleted[this.activeStageIdx] === goal && this.activeStageIdx < stages.length - 1) {
                applyStage(this.activeStageIdx + 1);
            }
        };

        const playBtn = this.container.querySelector('#btn-lesson-play');
        playBtn.addEventListener('click', async () => {
            if (audioEngine.isPlaying) {
                audioEngine.pause();
                playBtn.textContent = '▶ Practicar Fase';
            } else {
                await audioEngine.start();
                playBtn.textContent = '⏸ Pausar';
            }
        });

        this.container.querySelector('#btn-lesson-stop').addEventListener('click', () => {
            audioEngine.stop();
            playBtn.textContent = '▶ Practicar Fase';
            drawStatic();
        });

        this.container.querySelectorAll('[data-stage-idx]').forEach((btn) => {
            btn.addEventListener('click', () => applyStage(Number(btn.dataset.stageIdx)));
        });

        spdSlider.addEventListener('input', (e) => {
            const v = Number(e.target.value);
            audioEngine.setSpeedPct(v);
            spdLabel.textContent = `${v}%`;
        });

        this.container.querySelector('#sel-lesson-metro').addEventListener('change', (e) => {
            audioEngine.setMetronomeMode(e.target.value);
        });

        this.container.querySelector('#chk-lesson-coach').addEventListener('change', (e) => {
            const on = e.target.checked;
            audioEngine.setCoachDropOut(on);
            if (on) {
                audioEngine.mixer.setMuted('guitar', false);
                turnBadge.textContent = '🎸 Entrenador Alterno: Vuelta 1 con Guía → Vuelta 2 Solo Banda';
            } else {
                applyStage(this.activeStageIdx);
            }
        });

        this.container.querySelector('#chk-lesson-wait').addEventListener('change', (e) => {
            audioEngine.waitModeEnabled = e.target.checked;
            if (!e.target.checked && audioEngine.isWaitingForNote) {
                audioEngine.resolveWaitingEvent(true);
            }
        });

        const micBtn = this.container.querySelector('#btn-lesson-mic');
        micBtn.addEventListener('click', async () => {
            if (this.unsubscribeMic) {
                this.unsubscribeMic();
                this.unsubscribeMic = null;
                micBtn.textContent = '🎙 Micrófono: Off';
                micBtn.classList.remove('active');
                return;
            }
            try {
                await micInput.start();
                micBtn.textContent = '🎙 Micrófono: Activo';
                micBtn.classList.add('active');
                this.unsubscribeMic = micInput.subscribe((data) => this.evaluateLessonMic(data, pseudoSong.tuning));
            } catch (err) {
                alert(err.message);
            }
        });

        this.container.querySelectorAll('[data-eval-acc]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const accuracy = Number(btn.dataset.evalAcc);
                const elapsedSec = Math.max(60, Math.round((Date.now() - this.lessonOpenedAtMs) / 1000));
                const res = await apiClient.saveLessonProgress(lesson.id, { accuracy, duration_seconds: elapsedSec });
                if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();
                const hint = this.container.querySelector('#lbl-eval-hint');
                if (accuracy < 80) {
                    hint.textContent = `Añadida a tu cola de Repaso Espaciado (SRS) para mañana · +${res.xp_gained} XP.`;
                } else if (lesson.id < 42) {
                    hint.innerHTML = `¡Clase #${lesson.order_index} registrada (${accuracy}%)! <strong>+${res.xp_gained} XP</strong> · Ya puedes pasar a la Clase #${lesson.id + 1} o tocar una canción desbloqueada.`;
                } else {
                    hint.textContent = `¡Has completado la Clase #42 (${accuracy}%)! +${res.xp_gained} XP.`;
                }
            });
        });

        this.container.querySelector('#btn-back-academy').addEventListener('click', () => this.mount(null));
        const prevBtn = this.container.querySelector('#btn-prev-lesson');
        if (prevBtn) prevBtn.addEventListener('click', () => this.openLesson(lesson.id - 1));
        const nextBtn = this.container.querySelector('#btn-next-lesson');
        if (nextBtn) nextBtn.addEventListener('click', () => this.openLesson(lesson.id + 1));

        this.container.querySelectorAll('[data-open-song]').forEach((btn) => {
            btn.addEventListener('click', () => {
                if (this.hooks.onOpenSong) this.hooks.onOpenSong(Number(btn.dataset.openSong));
            });
        });
    }

    /**
     * Valida en tiempo real la nota o acorde captado por el micrófono durante el ejercicio de clase.
     *
     * @param {{pitchInfo: object|null, chroma: number[]}} data Frame DSP del micrófono.
     * @param {string} tuning Afinación activa del ejercicio.
     */
    evaluateLessonMic(data, tuning) {
        if (!audioEngine.isWaitingForNote || !audioEngine.waitingEvent) return;
        const heard = this.container.querySelector('#lesson-wait-heard');
        if (heard && data.pitchInfo) heard.textContent = `Oído: ${data.pitchInfo.label}`;

        const ev = audioEngine.waitingEvent;
        const notes = ev.notes || [];
        if (notes.length === 0) return;
        const expectedMidis = notes.map((n) => getStringFretMidi(n.string, n.fret, tuning, 0, 0));

        let matched = false;
        if (notes.length === 1 && data.pitchInfo) {
            const tolerance = apiClient.currentUser?.wait_tolerance_cents || 35;
            const diffCents = Math.abs((data.pitchInfo.midi - expectedMidis[0]) * 100 + data.pitchInfo.cents);
            matched = diffCents <= tolerance;
        } else {
            const res = matchChordSpectrum(data.chroma, ev.chord || null, expectedMidis);
            matched = res.matched;
        }

        if (matched) {
            audioEngine.resolveWaitingEvent(true);
        }
    }
}
