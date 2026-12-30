/**
 * Vista de Academia Curricular Profesional (GuitarLab Studio v4 · 9 Módulos / 72 Clases):
 * - Ruta progresiva dinámica con tarjeta "Siguiente Paso Recomendado" y Diagnóstico de Nivel (0..8)
 * - Diagrama Interactivo SVG de Anatomía Eléctrica en Módulo 0 (Clases 1–8)
 * - Plan de Sesión de 15–30 min con Checklist + Desplegable "¿Suena mal? Solución rápida"
 * - Tarjeta destacada "El Truco Clave" encima del mástil + Barra sincronizada "Mano Péndulo" en vivo
 * - Criterio de Superación ("¿Cuándo pasar a la siguiente clase?") + Escalera 65% → 85% → 100% Solo Banda
 */

import { apiClient } from '../store/api_client.js';
import { SEED_MODULES, SEED_LESSONS } from '../store/catalog_seed.js';
import { audioEngine } from '../audio/audio_engine.js';
import { micInput } from '../dsp/mic_input.js';
import { matchChordSpectrum } from '../dsp/chord_hpcp.js';
import { FretboardView } from './fretboard_view.js';
import { TablatureView } from './tablature_view.js';
import { getStringFretMidi } from '../config/tunings.js';
import {
    mountZeroBeginnerGuide,
    pickAnimationForLesson,
    renderLessonAnimationCard,
    renderLessonChordsQuickVisual,
    renderLessonVideoSupportBox,
    translateEventToPlainSpanish,
} from './lesson_animator.js';
import { mountGuitarAnatomyWidget } from './guitar_anatomy_widget.js';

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

        if (line.startsWith('### ')) {
            if (inList) { html += '</ul>'; inList = false; }
            html += `<h4>${line.slice(4)}</h4>`;
        } else if (line.startsWith('## ')) {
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
 * Genera la barra visual HTML "Mano Péndulo" (Strumming Bar) para mostrar flechas grandes ↓, ↑
 * y golpes fantasma en el aire (↓)/(↑) sincronizados con el reloj de audio.
 *
 * @param {string[]} strumPattern Patrón de rasgueo (ej. ["D", "-", "D", "U", "-", "U", "D", "U"]).
 * @param {string} timeSignature Compás activo ("4/4", "6/8", "7/8").
 * @returns {string} HTML de la barra o cadena vacía si la lección no tiene patrón.
 */
export function renderPendulumStrummingBarHtml(strumPattern, timeSignature = '4/4') {
    if (!Array.isArray(strumPattern) || strumPattern.length === 0) return '';
    const beatsPerBar = Number(String(timeSignature).split('/')[0]) || 4;
    const isSubdivided = strumPattern.length === beatsPerBar * 2;

    const slotsHtml = strumPattern.map((token, idx) => {
        const isDownSlot = idx % 2 === 0;
        const isGhost = token === '-';
        const arrow = isGhost
            ? (isDownSlot ? '(↓)' : '(↑)')
            : (token === 'U' ? '↑' : '↓');
        const beatLabel = isSubdivided
            ? (isDownSlot ? String(Math.floor(idx / 2) + 1) : '&')
            : String(idx + 1);
        return `
            <div class="pendulum-slot ${isGhost ? 'is-ghost' : 'is-hit'}" data-pendulum-slot="${idx}">
                <span class="pendulum-arrow">${arrow}</span>
                <span class="pendulum-count">${beatLabel}</span>
            </div>
        `;
    }).join('');

    return `
        <div class="pendulum-strum-bar" id="lesson-pendulum-bar" aria-label="Guía visual Mano Péndulo">
            <div class="pendulum-bar-label">
                <strong>👋 MANO PÉNDULO</strong>
                <span class="muted">↓ Abajo · ↑ Arriba · (↓)/(↑) Pasa en el aire sin tocar</span>
            </div>
            <div class="pendulum-slots-row">
                ${slotsHtml}
            </div>
        </div>
    `;
}

/**
 * Ilumina en tiempo real el pulso exacto de la barra "Mano Péndulo" según el beat actual de AudioEngine.
 *
 * @param {HTMLElement | null} barEl Contenedor #lesson-pendulum-bar.
 * @param {number} currentBeat Beat actual del reloj maestro.
 * @param {number} beatsPerBar Pulsos por compás.
 * @param {number} patternLength Número de casillas del patrón.
 */
function updatePendulumStrummingBarDom(barEl, currentBeat, beatsPerBar, patternLength) {
    if (!barEl || !patternLength) return;
    const safeBeats = Math.max(1, beatsPerBar || 4);
    const beatInBar = ((currentBeat % safeBeats) + safeBeats) % safeBeats;
    const activeIdx = Math.floor((beatInBar / safeBeats) * patternLength) % patternLength;

    barEl.querySelectorAll('[data-pendulum-slot]').forEach((slotEl) => {
        slotEl.classList.toggle('is-active', Number(slotEl.dataset.pendulumSlot) === activeIdx);
    });
}

/**
 * Construye un objeto pseudo-canción compatible con AudioEngine a partir de una lección v3.
 *
 * @param {object} lesson Lección enriquecida v3.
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
            version: 3,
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

/**
 * Ritmo orientativo realista (en semanas) por módulo inspirado en JustinGuitar y Fender Play
 * para fomentar la consolidación antes de saltar de bloque.
 */
const MODULE_PACING_GUIDE = {
    0: '1–2 sem',
    1: '3–4 sem',
    2: '4–6 sem',
    3: '3–4 sem',
    4: '4–8 sem',
    5: '4–6 sem',
    6: '4–6 sem',
    7: '5–8 sem',
    8: '6–8 sem',
};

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
        this.stepDemoTimerId = null;
        this.stepDemoIdx = 0;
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
        this.stopStepDemo();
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
     * Dibuja el mapa ordenado de los módulos y lecciones (dinámico según SEED_MODULES / SEED_LESSONS).
     *
     * @param {Array<object>} modules Lista de módulos con sus lecciones enriquecidas.
     */
    renderModulesMap(modules) {
        const allLessons = modules.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleTitle: m.title, moduleLevel: m.level })));
        const totalLessons = allLessons.length || SEED_LESSONS.length;
        const totalDone = allLessons.filter((l) => l.progress?.status === 'completed' || l.progress?.status === 'mastered').length;
        const pctTotal = Math.round((totalDone / Math.max(1, totalLessons)) * 100);
        const nextRecommended = allLessons.find((l) => l.progress?.status !== 'completed' && l.progress?.status !== 'mastered') || allLessons[allLessons.length - 1];

        const diagnosticLevels = SEED_MODULES.map((m) => {
            const firstL = SEED_LESSONS.find((l) => l.module_id === m.id);
            const shortName = m.title.replace(/^Módulo\s+\d+:\s*/i, '');
            return {
                level: m.level,
                label: `Mód. ${m.level} · ${shortName.split(':')[0].slice(0, 22)}`,
                desc: `Salta a Clase #${firstL ? firstL.order_index : 1} (${m.title})`,
            };
        });

        this.container.innerHTML = `
            <section class="academy-shell">
                <div id="zero-beginner-guide-mount"></div>

                <div class="academy-hero-grid">
                    <article class="card recommended-lesson-card">
                        <div class="lesson-head-row">
                            <div>
                                <span class="badge badge-accent">Siguiente Paso Recomendado</span>
                                <span class="badge">${nextRecommended.moduleTitle}</span>
                                <span class="badge">${nextRecommended.difficulty_tag || 'Principiante'} · ${nextRecommended.duration_min || 15} min</span>
                                <h2>Clase #${nextRecommended.order_index}: ${nextRecommended.title}</h2>
                                <p class="muted">${nextRecommended.objective || 'Domina la técnica paso a paso en 3 velocidades con banda real.'}</p>
                                <p class="muted"><strong>Regla profesional:</strong> dedica 15–30 min/día y repite cada clase 2–4 días hasta tocarla limpia al 85–100% antes de darla por dominada.</p>
                            </div>
                            <button type="button" class="btn btn-primary" data-lesson-id="${nextRecommended.id}">
                                ▶ Empezar Clase #${nextRecommended.order_index} (${nextRecommended.bpm_default} BPM)
                            </button>
                        </div>
                        <div class="module-progress-wrap">
                            <div class="module-progress-labels">
                                <span>Progreso Global del Plan Eléctrico (${modules.length} Módulos)</span>
                                <strong>${totalDone} / ${totalLessons} clases superadas (${pctTotal}%)</strong>
                            </div>
                            <div class="module-progress-track"><div class="module-progress-fill" style="width:${pctTotal}%"></div></div>
                        </div>
                    </article>

                    <article class="card diagnostic-card">
                        <h3>¿Ya tocas algo? Ubica tu Módulo Inicial</h3>
                        <p class="muted">Coloca tu ruta diaria en tu nivel real (las ${totalLessons} clases siguen abiertas para explorar libremente):</p>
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
                                        <span class="badge badge-accent">Módulo ${m.level}</span>
                                        <span class="badge">${m.badge_name}</span>
                                        <span class="badge" title="Tiempo recomendado para consolidar este módulo practicando 15-30 min/día">⏳ ${MODULE_PACING_GUIDE[m.level] || '3–4 sem'}</span>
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
                                                    <span class="lesson-num">Clase #${l.order_index} · ${l.duration_min || 15}m</span>
                                                    <span class="lesson-status-pill">${badgeTxt}${bestAcc}</span>
                                                </div>
                                                <span class="lesson-title">${l.title}</span>
                                                <span class="lesson-objective">${l.objective || ''}</span>
                                                <span class="lesson-meta">${l.difficulty_tag || 'Paso a paso'} · ${l.bpm_default} BPM · ${l.unlocked_songs_count} canciones</span>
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

        mountZeroBeginnerGuide(this.container.querySelector('#zero-beginner-guide-mount'), async (str, fret) => {
            await audioEngine.ensureContext(true);
            const midi = getStringFretMidi(str, fret, 'Standard E', 0, 0);
            audioEngine.guitarSynth.triggerNote(midi, audioEngine.ctx.currentTime, 0.9, 'normal', audioEngine.a4Hz);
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
     * Abre una clase individual con su guía sin jerga, checklist 15-30 min, troubleshooting,
     * tarjeta "El Truco Clave", barra Mano Péndulo en vivo, criterio de superación y banda activa.
     *
     * @param {number} lessonId Identificador de clase (1 .. SEED_LESSONS.length).
     */
    async openLesson(lessonId) {
        this.unmount();
        const { lesson } = await apiClient.getLesson(lessonId);
        this.activeLesson = lesson;
        this.activeStageIdx = 0;
        this.stageLoopsCompleted = [0, 0, 0];
        this.lessonOpenedAtMs = Date.now();

        const totalLessons = SEED_LESSONS.length;
        const user = apiClient.currentUser || {};
        const { pseudoSong, totalBars, stages } = buildLessonPseudoSong(lesson, user.preferred_tuning);
        const ex = lesson.fretboard_json || {};
        const strumPattern = lesson.strum_pattern || ex.strum_pattern || [];
        const pivotFingers = lesson.pivot_fingers || ex.pivot_fingers || [];
        const proTrick = lesson.pro_trick || (lesson.key_tip ? { title: 'Consejo técnico clave', source_method: 'GuitarLab Coach', body: lesson.key_tip } : null);
        const stepPlan = Array.isArray(lesson.step_by_step_plan) && lesson.step_by_step_plan.length > 0 ? lesson.step_by_step_plan : [];
        const troubleshooting = Array.isArray(lesson.troubleshooting) && lesson.troubleshooting.length > 0 ? lesson.troubleshooting : [];
        const passCriteria = lesson.pass_criteria || 'Completar 2 vueltas limpias al 85% sin detener la mano derecha.';
        const animScene = pickAnimationForLesson(lesson.id);
        const isModuleZero = Number(lesson.module_id) === 1;

        this.container.innerHTML = `
            <section class="lesson-detail-shell">
                <div class="lesson-topbar">
                    <button type="button" class="btn btn-secondary" id="btn-back-academy">← Mapa de ${totalLessons} Clases</button>
                    <div class="lesson-nav-btns">
                        ${lesson.id > 1 ? `<button type="button" class="btn btn-ghost" id="btn-prev-lesson">← Clase #${lesson.id - 1}</button>` : ''}
                        ${lesson.id < totalLessons ? `<button type="button" class="btn btn-ghost" id="btn-next-lesson">Clase #${lesson.id + 1} →</button>` : ''}
                    </div>
                </div>

                ${isModuleZero ? '<div id="lesson-anatomy-mount"></div>' : ''}

                <article class="card lesson-theory-card">
                    <div class="lesson-head-row">
                        <div>
                            <span class="badge badge-accent">Clase #${lesson.order_index} de ${totalLessons}</span>
                            <span class="badge">${lesson.difficulty_tag || 'Paso a paso'} · ${lesson.duration_min || 15} min</span>
                            <span class="badge">${lesson.bpm_default} BPM objetivo · ${pseudoSong.time_signature}</span>
                            <span class="badge">Afinación: ${pseudoSong.tuning}</span>
                            <h2>${lesson.title}</h2>
                            <p class="muted"><strong>Objetivo de hoy:</strong> ${lesson.objective || ''}</p>
                        </div>
                        <button type="button" class="btn btn-xs btn-secondary" id="btn-toggle-lesson-help">❓ ¿No entiendes los números? Ver Guía Cero</button>
                    </div>
                    <div id="lesson-inline-help-mount" class="hidden"></div>

                    <div class="quick-start-strip" id="lesson-quick-start">
                        <div class="quick-start-points">
                            <span class="badge badge-accent">⚡ En 30 segundos</span>
                            <p><strong>🎯 Hoy lograrás:</strong> ${lesson.objective || 'Tocar un ejercicio corto y limpio con banda.'}</p>
                            ${proTrick ? `<p><strong>💡 Único truco clave:</strong> ${proTrick.title} — ${proTrick.body}</p>` : ''}
                        </div>
                        <div class="quick-start-actions">
                            <button type="button" class="btn btn-primary btn-xs" id="btn-jump-trainer">▶ Ir directo a practicar</button>
                            <button type="button" class="btn btn-secondary btn-xs" id="btn-jump-step-demo">🐢 Ver demo nota a nota</button>
                        </div>
                    </div>

                    <div class="lesson-explain-grid">
                        <div class="lesson-visual-col">
                            ${renderLessonAnimationCard(animScene)}
                            ${renderLessonChordsQuickVisual(lesson, Boolean(user.left_handed_mode))}
                            ${renderLessonVideoSupportBox(lesson)}
                        </div>
                        <div class="lesson-visual-col">
                            ${stepPlan.length > 0 ? `
                                <div class="lesson-tasks-box" id="lesson-step-plan-box">
                                    <h4>⏱️ Plan rápido de ${lesson.duration_min || 15} min (marca al completar)</h4>
                                    <div class="lesson-tasks-list">
                                        ${stepPlan.map((st, idx) => `
                                            <label class="lesson-task-item">
                                                <input type="checkbox" class="task-chk" data-step-chk="${idx}">
                                                <div>
                                                    <div class="step-plan-head">
                                                        <span class="badge badge-accent">${st.minutes}</span>
                                                        <strong>${st.title}</strong>
                                                    </div>
                                                    <p class="muted">${st.task}</p>
                                                </div>
                                            </label>
                                        `).join('')}
                                    </div>
                                </div>
                            ` : ''}

                            ${troubleshooting.length > 0 ? `
                                <details class="troubleshooting-box" id="lesson-troubleshooting-box">
                                    <summary>🛠️ ¿Suena mal? Solución rápida (${troubleshooting.length} respuestas)</summary>
                                    <div class="troubleshooting-list">
                                        ${troubleshooting.map((item) => `
                                            <div class="troubleshooting-item">
                                                <strong>❓ ${item.problem}</strong>
                                                <p>✅ ${item.fix}</p>
                                            </div>
                                        `).join('')}
                                    </div>
                                </details>
                            ` : ''}

                            <details class="theory-deep-box" id="lesson-theory-details">
                                <summary>📖 Leer explicación detallada paso a paso (opcional · 2 min)</summary>
                                <div class="markdown-body">${renderSafeMarkdown(lesson.theory_md)}</div>
                            </details>
                        </div>
                    </div>
                </article>

                <article class="card lesson-trainer-card">
                    <div class="panel-header-row">
                        <div>
                            <h3>Entrenador Progresivo con Banda (Bajo + Batería + Guía)</h3>
                            <p class="muted">Completa 2 vueltas limpias en cada escalón hasta tocar al 100% solo con la sección rítmica.</p>
                        </div>
                        <span class="badge badge-accent" id="lbl-coach-turn">🎸 Guitarra Guía + Banda Activa</span>
                    </div>

                    <!-- Escalera de 3 Fases -->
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

                    <!-- Tarjeta destacada "El Truco Clave" justo encima del mástil/tablatura -->
                    ${proTrick ? `
                        <div class="pro-trick-highlight-card" id="lesson-pro-trick-card">
                            <div class="pro-trick-head">
                                <span class="badge badge-pivot">💡 EL TRUCO CLAVE · ${proTrick.source_method}</span>
                                ${pivotFingers.length ? `<span class="badge badge-pivot">★ Dedo Pivote (no levantar): ${pivotFingers.join(', ')}</span>` : ''}
                            </div>
                            <h4>${proTrick.title}</h4>
                            <p>${proTrick.body}</p>
                        </div>
                    ` : ''}

                    <div class="step-demo-bar" id="lesson-step-demo-bar">
                        <span class="badge badge-accent">🐢 Demo Lenta Paso a Paso (sin prisas)</span>
                        <div class="step-demo-controls">
                            <button type="button" class="btn btn-xs btn-secondary" id="btn-step-prev">⏮ Anterior</button>
                            <button type="button" class="btn btn-xs btn-primary" id="btn-step-auto">🐢 Auto-Demo Lenta</button>
                            <button type="button" class="btn btn-xs btn-secondary" id="btn-step-next">⏭ Siguiente nota</button>
                        </div>
                        <span class="muted" id="lbl-step-progress">Sin presión de tiempo</span>
                    </div>

                    <div class="live-translator-banner" id="lesson-live-translator">
                        👉 Pulsa <strong>▶ Practicar Fase</strong> o haz clic en cualquier traste del mástil para ver aquí en español qué cuerda y dedo toca en cada instante.
                    </div>

                    ${renderPendulumStrummingBarHtml(strumPattern, pseudoSong.time_signature)}

                    <div id="lesson-tab-mount" class="tablature-mount"></div>
                    <div id="lesson-fret-mount" class="fretboard-mount"></div>

                    <!-- Criterio de Superación justo antes de los botones de autoevaluación -->
                    <div class="pass-criteria-box" id="lesson-pass-criteria">
                        <span class="badge badge-success">🎯 ¿Cuándo pasar a la siguiente clase?</span>
                        <p><strong>Criterio de superación:</strong> ${passCriteria}</p>
                    </div>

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
                    <p class="muted">Estas canciones del catálogo Indie & Rock ES/EN usan directamente lo trabajado en la Clase #${lesson.order_index}:</p>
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

        if (isModuleZero) {
            const anatomyByLesson = {
                1: 'selector',
                2: 'trastes',
                3: 'clavijero',
                4: 'puente',
                5: 'trastes',
                6: 'cejuela',
                7: 'pastilla_puente',
                8: 'volumen_tono',
            };
            mountGuitarAnatomyWidget(this.container.querySelector('#lesson-anatomy-mount'), anatomyByLesson[lesson.id] || 'selector');
        }

        await audioEngine.loadSong(pseudoSong, 'standard');
        audioEngine.loopEnabled = true;
        audioEngine.loopStartBar = 1;
        audioEngine.loopEndBar = totalBars;
        audioEngine.setMetronomeMode('quarters');

        const turnBadge = this.container.querySelector('#lbl-coach-turn');
        const spdSlider = this.container.querySelector('#rng-lesson-spd');
        const spdLabel = this.container.querySelector('#lbl-lesson-spd');
        const pendulumBarEl = this.container.querySelector('#lesson-pendulum-bar');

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

        const translatorEl = this.container.querySelector('#lesson-live-translator');
        const updateLiveTranslator = (beat, events) => {
            if (!translatorEl) return;
            const curEv = events.find((ev) => beat >= ev.startBeat && beat < ev.endBeat) || events[0] || null;
            translatorEl.textContent = translateEventToPlainSpanish(curEv);
        };

        const drawStatic = () => {
            const evs = audioEngine.getActiveEvents();
            const frame = {
                currentBeat: audioEngine.currentBeat,
                beatDurationSec: audioEngine.getBeatDurationSec(),
                beatsPerBar: audioEngine.beatsPerBar,
                totalBeats: audioEngine.totalBeats,
                events: evs,
                strumPattern,
                loopEnabled: true,
                loopStartBar: 1,
                loopEndBar: totalBars,
                isWaiting: audioEngine.isWaitingForNote,
                waitingEvent: audioEngine.waitingEvent,
            };
            this.fretboard.renderFrame(frame);
            this.tablature.renderFrame(frame);
            updateLiveTranslator(audioEngine.currentBeat, evs);
            updatePendulumStrummingBarDom(pendulumBarEl, audioEngine.currentBeat, audioEngine.beatsPerBar, strumPattern.length);
        };
        drawStatic();

        audioEngine.callbacks.onFrame = (frameData) => {
            const evs = audioEngine.getActiveEvents();
            const full = {
                ...frameData,
                events: evs,
                strumPattern,
                loopEnabled: true,
                loopStartBar: 1,
                loopEndBar: totalBars,
            };
            this.fretboard.renderFrame(full);
            this.tablature.renderFrame(full);
            updateLiveTranslator(frameData.currentBeat, evs);
            updatePendulumStrummingBarDom(pendulumBarEl, frameData.currentBeat, frameData.beatsPerBar, strumPattern.length);
        };

        const helpBtn = this.container.querySelector('#btn-toggle-lesson-help');
        const helpMount = this.container.querySelector('#lesson-inline-help-mount');
        let helpMounted = false;
        if (helpBtn && helpMount) {
            helpBtn.addEventListener('click', () => {
                helpMount.classList.toggle('hidden');
                if (!helpMounted) {
                    helpMounted = true;
                    mountZeroBeginnerGuide(helpMount, async (str, fret) => {
                        await audioEngine.ensureContext(true);
                        const midi = getStringFretMidi(str, fret, pseudoSong.tuning, 0, 0);
                        audioEngine.guitarSynth.triggerNote(midi, audioEngine.ctx.currentTime, 0.9, 'normal', audioEngine.a4Hz);
                    });
                }
            });
        }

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
            this.stopStepDemo();
            if (audioEngine.isPlaying) {
                audioEngine.pause();
                playBtn.textContent = '▶ Practicar Fase';
            } else {
                await audioEngine.start();
                playBtn.textContent = '⏸ Pausar';
            }
        });

        this.container.querySelector('#btn-lesson-stop').addEventListener('click', () => {
            this.stopStepDemo();
            audioEngine.stop();
            playBtn.textContent = '▶ Practicar Fase';
            drawStatic();
        });

        // Demo Lenta Paso a Paso (sin presión de metrónomo)
        const stepPrevBtn = this.container.querySelector('#btn-step-prev');
        const stepNextBtn = this.container.querySelector('#btn-step-next');
        const stepAutoBtn = this.container.querySelector('#btn-step-auto');
        if (stepPrevBtn) {
            stepPrevBtn.addEventListener('click', async () => {
                this.stopStepDemo();
                await this.showExerciseStep(this.stepDemoIdx - 1, true, pseudoSong.tuning);
            });
        }
        if (stepNextBtn) {
            stepNextBtn.addEventListener('click', async () => {
                this.stopStepDemo();
                await this.showExerciseStep(this.stepDemoIdx + 1, true, pseudoSong.tuning);
            });
        }
        if (stepAutoBtn) {
            stepAutoBtn.addEventListener('click', async () => {
                if (this.stepDemoTimerId) {
                    this.stopStepDemo();
                    return;
                }
                audioEngine.pause();
                playBtn.textContent = '▶ Practicar Fase';
                stepAutoBtn.textContent = '⏸ Parar Demo';
                stepAutoBtn.classList.add('active');
                await this.showExerciseStep(this.stepDemoIdx, true, pseudoSong.tuning);
                this.stepDemoTimerId = setInterval(() => {
                    this.showExerciseStep(this.stepDemoIdx + 1, true, pseudoSong.tuning);
                }, 1400);
            });
        }

        const jumpTrainerBtn = this.container.querySelector('#btn-jump-trainer');
        if (jumpTrainerBtn) {
            jumpTrainerBtn.addEventListener('click', () => {
                this.container.querySelector('.lesson-trainer-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        }
        const jumpStepDemoBtn = this.container.querySelector('#btn-jump-step-demo');
        if (jumpStepDemoBtn) {
            jumpStepDemoBtn.addEventListener('click', () => {
                this.container.querySelector('#lesson-step-demo-bar')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                if (!this.stepDemoTimerId && stepAutoBtn) stepAutoBtn.click();
            });
        }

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
                } else if (lesson.id < totalLessons) {
                    hint.innerHTML = `¡Clase #${lesson.order_index} registrada (${accuracy}%)! <strong>+${res.xp_gained} XP</strong> · Ya puedes avanzar a la Clase #${lesson.id + 1} o tocar una canción desbloqueada.`;
                } else {
                    hint.textContent = `¡Has completado la Clase #${totalLessons} (${accuracy}%)! +${res.xp_gained} XP.`;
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
     * Detiene el temporizador de la Auto-Demo Lenta y restablece el botón visual.
     */
    stopStepDemo() {
        if (this.stepDemoTimerId) {
            clearInterval(this.stepDemoTimerId);
            this.stepDemoTimerId = null;
        }
        const autoBtn = this.container.querySelector('#btn-step-auto');
        if (autoBtn) {
            autoBtn.textContent = '🐢 Auto-Demo Lenta';
            autoBtn.classList.remove('active');
        }
    }

    /**
     * Muestra y hace sonar un único paso (nota o acorde) del ejercicio actual sin presión de tempo.
     *
     * @param {number} stepIndex Índice del evento en audioEngine.getActiveEvents().
     * @param {boolean} playSound True para reproducir la nota/acorde en guitarra sintetizada.
     * @param {string} tuning Afinación activa del ejercicio.
     */
    async showExerciseStep(stepIndex, playSound = true, tuning = 'Standard E') {
        const events = audioEngine.getActiveEvents();
        if (!events || events.length === 0) return;

        audioEngine.pause();
        const playBtn = this.container.querySelector('#btn-lesson-play');
        if (playBtn) playBtn.textContent = '▶ Practicar Fase';

        const total = events.length;
        this.stepDemoIdx = ((stepIndex % total) + total) % total;
        const ev = events[this.stepDemoIdx];
        audioEngine.currentBeat = ev.startBeat;

        const strumPattern = this.activeLesson?.strum_pattern || this.activeLesson?.fretboard_json?.strum_pattern || [];
        const totalBars = Math.ceil(audioEngine.totalBeats / Math.max(1, audioEngine.beatsPerBar));
        const frame = {
            currentBeat: ev.startBeat,
            beatDurationSec: audioEngine.getBeatDurationSec(),
            beatsPerBar: audioEngine.beatsPerBar,
            totalBeats: audioEngine.totalBeats,
            events,
            strumPattern,
            loopEnabled: true,
            loopStartBar: 1,
            loopEndBar: totalBars,
            isWaiting: false,
            waitingEvent: null,
        };
        if (this.fretboard) this.fretboard.renderFrame(frame);
        if (this.tablature) this.tablature.renderFrame(frame);

        const translatorEl = this.container.querySelector('#lesson-live-translator');
        if (translatorEl) {
            translatorEl.textContent = `Paso ${this.stepDemoIdx + 1}/${total} · ${translateEventToPlainSpanish(ev)}`;
        }
        const progressEl = this.container.querySelector('#lbl-step-progress');
        if (progressEl) {
            progressEl.textContent = `Paso ${this.stepDemoIdx + 1} / ${total} · Sin presión de tiempo`;
        }
        const pendulumBarEl = this.container.querySelector('#lesson-pendulum-bar');
        updatePendulumStrummingBarDom(pendulumBarEl, ev.startBeat, audioEngine.beatsPerBar, strumPattern.length);

        if (playSound && ev.notes && ev.notes.length > 0) {
            await audioEngine.ensureContext(true);
            const now = audioEngine.ctx.currentTime + 0.01;
            const notesWithMidi = ev.notes.map((n) => ({
                midi: getStringFretMidi(n.string, n.fret, tuning, 0, 0),
                string: n.string,
                tech: n.tech || 'normal',
            }));
            if (notesWithMidi.length > 1) {
                audioEngine.guitarSynth.triggerChordStrum(notesWithMidi, now, 1.15, ev.strum || 'D', audioEngine.a4Hz);
            } else {
                audioEngine.guitarSynth.triggerNote(notesWithMidi[0].midi, now, 1.0, notesWithMidi[0].tech, audioEngine.a4Hz);
            }
        }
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
