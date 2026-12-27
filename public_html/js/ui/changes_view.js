/**
 * Entrenador de Cambios en 1 Minuto (One-Minute Changes) estilo JustinGuitar & Fender Play:
 * - Diagramas SVG lado a lado con halo dorado automático en Dedos Pivote (Anchor / Guide Fingers)
 * - Modo "Air Changes": pulso lento guiado para formar el acorde en el aire y caer a tiempo en el beat 1
 * - Detección automática por micrófono (Chromagrama) o modo manual/Espacio, gráfica histórica SVG y récords
 */

import { CHORD_LIBRARY, CURATED_CHANGE_PAIRS, findPivotFingers, resolveChordDefinition } from '../config/chords.js';
import { audioEngine } from '../audio/audio_engine.js';
import { micInput } from '../dsp/mic_input.js';
import { matchChordSpectrum } from '../dsp/chord_hpcp.js';
import { apiClient } from '../store/api_client.js';

/**
 * Genera un diagrama SVG vertical de un acorde resaltando los dedos pivote con halo dorado.
 *
 * @param {string} chordName Nombre del acorde dentro de CHORD_LIBRARY.
 * @param {boolean} leftHanded True para invertir orden de cuerdas en modo zurdos.
 * @param {number[]} pivotFingerNums Lista de dedos (1..4) que actúan como pivote en este par.
 * @returns {string} SVG completo del diagrama.
 */
export function renderChordDiagramSvg(chordName, leftHanded = false, pivotFingerNums = []) {
    const chord = resolveChordDefinition(chordName) || CHORD_LIBRARY.Em;
    const minFret = Math.max(1, Math.min(...chord.frets.filter((f) => f > 0), 1));
    const startFret = minFret > 2 ? minFret : 1;

    const w = 158;
    const h = 188;
    const padX = 28;
    const padY = 34;
    const gridW = 102;
    const gridH = 115;
    const colGap = gridW / 5;
    const rowGap = gridH / 4;

    let svg = `<svg viewBox="0 0 ${w} ${h}" class="chord-diagram-svg" aria-label="Acorde ${chordName}">`;
    svg += `<text x="${w / 2}" y="16" text-anchor="middle" fill="#f8fafc" font-size="14" font-weight="800">${chordName}</text>`;

    // Trastes horizontales
    for (let r = 0; r <= 4; r++) {
        const y = padY + r * rowGap;
        svg += `<line x1="${padX}" y1="${y}" x2="${padX + gridW}" y2="${y}" stroke="${r === 0 && startFret === 1 ? '#f8fafc' : '#64748b'}" stroke-width="${r === 0 && startFret === 1 ? 4 : 1.5}"/>`;
    }

    // 6 cuerdas verticales
    let hasPivotShown = false;
    for (let i = 0; i < 6; i++) {
        const visualCol = leftHanded ? 5 - i : i;
        const x = padX + visualCol * colGap;
        svg += `<line x1="${x}" y1="${padY}" x2="${x}" y2="${padY + gridH}" stroke="#94a3b8" stroke-width="${1.8 - i * 0.15}"/>`;

        const fret = chord.frets[i];
        const finger = chord.fingers[i];
        if (fret === -1) {
            svg += `<text x="${x}" y="${padY - 7}" text-anchor="middle" fill="#ef4444" font-size="11" font-weight="700">✕</text>`;
        } else if (fret === 0) {
            svg += `<circle cx="${x}" cy="${padY - 10}" r="4.5" fill="none" stroke="#38bdf8" stroke-width="2"/>`;
        } else {
            const relRow = fret - startFret + 0.5;
            const cy = padY + relRow * rowGap;
            const colors = { 1: '#3B82F6', 2: '#22C55E', 3: '#F97316', 4: '#A855F7' };
            const isPivot = finger > 0 && pivotFingerNums.includes(finger);
            if (isPivot) {
                hasPivotShown = true;
                svg += `<circle cx="${x}" cy="${cy}" r="12.5" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="3 2"/>`;
            }
            svg += `<circle cx="${x}" cy="${cy}" r="8.5" fill="${colors[finger] || '#3B82F6'}" stroke="${isPivot ? '#fef08a' : 'none'}" stroke-width="${isPivot ? 2 : 0}"/>`;
            svg += `<text x="${x}" y="${cy + 3.5}" text-anchor="middle" fill="#0b0f17" font-size="10" font-weight="800">${finger || ''}</text>`;
        }
    }

    if (startFret > 1) {
        svg += `<text x="9" y="${padY + rowGap * 0.6}" fill="#fbbf24" font-size="11" font-weight="700">${startFret}fr</text>`;
    }
    if (hasPivotShown) {
        svg += `<text x="${w / 2}" y="${h - 8}" text-anchor="middle" fill="#fbbf24" font-size="9.5" font-weight="800">★ Dedo Pivote (no levantar)</text>`;
    }
    svg += `</svg>`;
    return svg;
}

export class ChangesView {
    /**
     * Inicializa el Entrenador de Cambios en 1 Minuto.
     *
     * @param {HTMLElement} container Contenedor HTML.
     * @param {{onUserUpdated: Function}} hooks Callbacks globales.
     */
    constructor(container, hooks = {}) {
        this.container = container;
        this.hooks = hooks;
        this.chordA = 'Am';
        this.chordB = 'C';
        this.timeLeft = 60;
        this.count = 0;
        this.isRunning = false;
        this.timerId = null;
        this.mode = 'manual';
        this.expectedTarget = 'A';
        this.unsubscribeMic = null;
        this.lastSwitchMs = 0;
        this.keyListener = null;

        // Estado del Modo Air Changes (pulso lento guiado)
        this.airChangesEnabled = false;
        this.airChangesBpm = 56;
        this.airTimerId = null;
        this.airBeatIndex = 0;
    }

    /**
     * Monta la vista y carga el historial de marcas personales.
     */
    async mount() {
        this.unmount();
        this.render();
        await this.loadHistory();
    }

    /**
     * Detiene temporizadores, pulso Air Changes y micrófono al abandonar la vista.
     */
    unmount() {
        clearInterval(this.timerId);
        this.stopAirChangesLoop();
        this.isRunning = false;
        if (this.unsubscribeMic) {
            this.unsubscribeMic();
            this.unsubscribeMic = null;
        }
        if (this.keyListener) {
            window.removeEventListener('keydown', this.keyListener);
            this.keyListener = null;
        }
    }

    /**
     * Dibuja los selectores, diagramas con halo dorado en dedos pivote, Modo Air Changes y gráfica histórica.
     */
    render() {
        const chordOpts = Object.keys(CHORD_LIBRARY).map((c) => `<option value="${c}">${c}</option>`).join('');
        const user = apiClient.currentUser || {};
        const leftHanded = Boolean(user.left_handed_mode);
        const pivots = findPivotFingers(this.chordA, this.chordB);
        const pivotNums = pivots.map((p) => p.finger);

        this.container.innerHTML = `
            <section class="changes-shell">
                <header class="section-header">
                    <div>
                        <h2>Entrenador de Cambios en 1 Minuto</h2>
                        <p class="muted">Meta sólida: 30 cambios/min · Meta dominada: 60+ cambios/min · Halo dorado = Dedo Pivote</p>
                    </div>
                </header>

                <div class="card curated-pairs-row">
                    ${CURATED_CHANGE_PAIRS.map((p) => `<button type="button" class="btn btn-xs btn-secondary" data-pair-a="${p.a}" data-pair-b="${p.b}">${p.a} ↔ ${p.b}</button>`).join('')}
                </div>

                <div class="card changes-arena">
                    <div class="changes-selectors">
                        <label>Acorde A <select id="sel-chord-a">${chordOpts}</select></label>
                        <label>Acorde B <select id="sel-chord-b">${chordOpts}</select></label>
                        <label>Modo de Conteo
                            <select id="sel-change-mode">
                                <option value="manual">Manual / Barra Espaciadora</option>
                                <option value="mic">Automático por Micrófono (Chromagrama)</option>
                            </select>
                        </label>
                        <label class="toggle-chip" title="Pulso lento guiado: levanta la mano, forma el acorde en el aire y cae limpio en el tiempo 1">
                            <input type="checkbox" id="chk-air-changes" ${this.airChangesEnabled ? 'checked' : ''}> Modo Air Changes
                        </label>
                        <label id="air-bpm-wrap" class="${this.airChangesEnabled ? '' : 'hidden'}">
                            Pulso Air: <strong id="lbl-air-bpm">${this.airChangesBpm} BPM</strong>
                            <input type="range" id="rng-air-bpm" min="40" max="80" step="4" value="${this.airChangesBpm}">
                        </label>
                    </div>

                    <div id="pivot-badge-row" class="pivot-badge-row"></div>
                    <p class="muted" id="pair-hint-text"></p>

                    <div class="air-changes-banner ${this.airChangesEnabled ? '' : 'hidden'}" id="air-changes-banner">
                        <span class="badge badge-warn" id="air-beat-pill">Pulso 1 / 4</span>
                        <strong id="air-cue-text">Pulsa "Iniciar Air Changes" para practicar caídas limpias en bloque sobre el tiempo 1.</strong>
                        <button type="button" class="btn btn-xs btn-primary" id="btn-toggle-air-loop">▶ Iniciar Air Changes</button>
                    </div>

                    <div class="changes-diagrams-row">
                        <div class="diagram-box active-target" id="box-chord-a">${renderChordDiagramSvg(this.chordA, leftHanded, pivotNums)}</div>
                        <div class="changes-counter-core">
                            <div class="timer-circle" id="lbl-timer">60s</div>
                            <div class="counter-big" id="lbl-count">0</div>
                            <span class="muted">cambios limpios</span>
                            <div class="changes-btns">
                                <button type="button" class="btn btn-primary" id="btn-start-1min">▶ Iniciar 60s</button>
                                <button type="button" class="btn btn-secondary" id="btn-tap-change" disabled>+1 Cambio (Espacio)</button>
                            </div>
                        </div>
                        <div class="diagram-box" id="box-chord-b">${renderChordDiagramSvg(this.chordB, leftHanded, pivotNums)}</div>
                    </div>
                </div>

                <div class="card">
                    <h3>Evolución Histórica y Récord Personal</h3>
                    <div id="changes-chart-mount" class="changes-chart-mount"></div>
                    <div id="changes-history-list" class="changes-history-list"></div>
                </div>
            </section>
        `;

        this.container.querySelector('#sel-chord-a').value = this.chordA;
        this.container.querySelector('#sel-chord-b').value = this.chordB;
        this.updatePairHintAndPivots();
        this.bindEvents();
    }

    /**
     * Actualiza la pista pedagógica y las etiquetas doradas de Dedos Pivote detectados automáticamente.
     */
    updatePairHintAndPivots() {
        const pivots = findPivotFingers(this.chordA, this.chordB);
        const pivotRow = this.container.querySelector('#pivot-badge-row');
        if (pivotRow) {
            if (pivots.length > 0) {
                pivotRow.innerHTML = pivots.map((p) => `
                    <span class="badge badge-pivot">
                        ★ ${p.type === 'anchor'
                            ? `Dedo Pivote (no levantar) · Dedo #${p.finger} fijo en cuerda ${p.stringA} traste ${p.fretA}`
                            : `Dedo Pivote/Guía #${p.finger} (desliza en traste ${p.fretA})`}
                    </span>
                `).join('');
            } else {
                pivotRow.innerHTML = '<span class="badge">Sin dedo fijo común: usa Modo Air Changes para caer en bloque</span>';
            }
        }

        const pair = CURATED_CHANGE_PAIRS.find(
            (p) => (p.a === this.chordA && p.b === this.chordB) || (p.a === this.chordB && p.b === this.chordA)
        );
        const el = this.container.querySelector('#pair-hint-text');
        if (el) {
            el.textContent = pair ? `Consejo de pivote: ${pair.hint}` : 'Alterna limpiamente asegurando que todas las cuerdas del acorde suenen claras.';
        }
    }

    /**
     * Inicia o detiene el pulso lento del Modo Air Changes (Beats 2-4 en el aire, Beat 1 caída a tiempo).
     */
    async startAirChangesLoop() {
        this.stopAirChangesLoop();
        await audioEngine.ensureContext(true);
        this.airBeatIndex = 0;
        this.expectedTarget = 'A';

        const tick = () => {
            const beatInBar = (this.airBeatIndex % 4) + 1;
            const targetChord = this.expectedTarget === 'A' ? this.chordA : this.chordB;
            const nextChord = this.expectedTarget === 'A' ? this.chordB : this.chordA;

            if (audioEngine.rhythmSynth) {
                audioEngine.rhythmSynth.triggerSubdivisionClick(
                    audioEngine.ctx.currentTime + 0.01,
                    beatInBar === 1 ? 'downbeat' : 'beat'
                );
            }

            const pill = this.container.querySelector('#air-beat-pill');
            const cue = this.container.querySelector('#air-cue-text');
            if (pill) pill.textContent = `Pulso ${beatInBar} / 4`;

            if (beatInBar === 1) {
                if (cue) cue.textContent = `🎸 Pulso 1: ¡CAE A TIEMPO sobre ${targetChord} y rasguea limpio!`;
                this.container.querySelector('#box-chord-a')?.classList.toggle('active-target', this.expectedTarget === 'A');
                this.container.querySelector('#box-chord-b')?.classList.toggle('active-target', this.expectedTarget === 'B');
            } else if (beatInBar === 2) {
                if (cue) cue.textContent = `✋ Pulso 2: Levanta todos los dedos del mástil y suelta tensión...`;
            } else if (beatInBar === 3) {
                if (cue) cue.textContent = `🖐 Pulso 3: Forma ${nextChord} EN EL AIRE antes de tocar las cuerdas...`;
            } else {
                if (cue) cue.textContent = `🎯 Pulso 4: ¡Preparado para caer a tiempo en ${nextChord} sobre el Pulso 1!`;
                this.expectedTarget = this.expectedTarget === 'A' ? 'B' : 'A';
            }

            this.airBeatIndex += 1;
        };

        tick();
        const intervalMs = Math.round((60 / this.airChangesBpm) * 1000);
        this.airTimerId = setInterval(tick, intervalMs);
        const btn = this.container.querySelector('#btn-toggle-air-loop');
        if (btn) btn.textContent = '■ Detener Air Changes';
    }

    /**
     * Detiene el bucle de pulso guiado Air Changes.
     */
    stopAirChangesLoop() {
        if (this.airTimerId) {
            clearInterval(this.airTimerId);
            this.airTimerId = null;
        }
        const btn = this.container.querySelector('#btn-toggle-air-loop');
        if (btn) btn.textContent = '▶ Iniciar Air Changes';
    }

    /**
     * Conecta los controles de pares, cronómetro, Air Changes, teclado y detección automática.
     */
    bindEvents() {
        const leftHanded = Boolean(apiClient.currentUser?.left_handed_mode);

        const refreshDiagrams = () => {
            this.chordA = this.container.querySelector('#sel-chord-a').value;
            this.chordB = this.container.querySelector('#sel-chord-b').value;
            const pivotNums = findPivotFingers(this.chordA, this.chordB).map((p) => p.finger);
            this.container.querySelector('#box-chord-a').innerHTML = renderChordDiagramSvg(this.chordA, leftHanded, pivotNums);
            this.container.querySelector('#box-chord-b').innerHTML = renderChordDiagramSvg(this.chordB, leftHanded, pivotNums);
            this.updatePairHintAndPivots();
            this.loadHistory();
        };

        this.container.querySelector('#sel-chord-a').addEventListener('change', refreshDiagrams);
        this.container.querySelector('#sel-chord-b').addEventListener('change', refreshDiagrams);
        this.container.querySelector('#sel-change-mode').addEventListener('change', (e) => {
            this.mode = e.target.value;
        });

        this.container.querySelector('#chk-air-changes').addEventListener('change', (e) => {
            this.airChangesEnabled = e.target.checked;
            this.container.querySelector('#air-changes-banner').classList.toggle('hidden', !this.airChangesEnabled);
            this.container.querySelector('#air-bpm-wrap').classList.toggle('hidden', !this.airChangesEnabled);
            if (!this.airChangesEnabled) this.stopAirChangesLoop();
        });

        this.container.querySelector('#rng-air-bpm').addEventListener('input', (e) => {
            this.airChangesBpm = Number(e.target.value);
            this.container.querySelector('#lbl-air-bpm').textContent = `${this.airChangesBpm} BPM`;
            if (this.airTimerId) this.startAirChangesLoop();
        });

        this.container.querySelector('#btn-toggle-air-loop').addEventListener('click', () => {
            if (this.airTimerId) this.stopAirChangesLoop();
            else this.startAirChangesLoop();
        });

        this.container.querySelectorAll('[data-pair-a]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.container.querySelector('#sel-chord-a').value = btn.dataset.pairA;
                this.container.querySelector('#sel-chord-b').value = btn.dataset.pairB;
                refreshDiagrams();
            });
        });

        this.container.querySelector('#btn-start-1min').addEventListener('click', () => this.startSession());
        this.container.querySelector('#btn-tap-change').addEventListener('click', () => this.incrementChange());

        this.keyListener = (e) => {
            if (e.code === 'Space' && this.isRunning && this.mode === 'manual') {
                e.preventDefault();
                this.incrementChange();
            }
        };
        window.addEventListener('keydown', this.keyListener);
    }

    /**
     * Inicia una ronda de 60 segundos, activando micrófono si el usuario eligió modo automático.
     */
    async startSession() {
        if (this.chordA === this.chordB) {
            alert('Elige dos acordes diferentes para practicar el cambio.');
            return;
        }
        clearInterval(this.timerId);
        this.stopAirChangesLoop();
        this.timeLeft = 60;
        this.count = 0;
        this.expectedTarget = 'A';
        this.isRunning = true;

        this.container.querySelector('#lbl-count').textContent = '0';
        this.container.querySelector('#lbl-timer').textContent = '60s';
        this.container.querySelector('#btn-tap-change').disabled = false;
        this.container.querySelector('#btn-start-1min').disabled = true;

        if (this.mode === 'mic') {
            try {
                await micInput.start();
                this.unsubscribeMic = micInput.subscribe((data) => {
                    if (!this.isRunning || data.rms < 0.015) return;
                    const now = performance.now();
                    if (now - this.lastSwitchMs < 350) return;

                    const targetChord = this.expectedTarget === 'A' ? this.chordA : this.chordB;
                    const match = matchChordSpectrum(data.chroma, targetChord);
                    if (match.matched) {
                        this.lastSwitchMs = now;
                        this.incrementChange();
                    }
                });
            } catch (err) {
                alert(`No se pudo activar el micrófono: ${err.message}. Se usará modo manual.`);
                this.mode = 'manual';
            }
        }

        this.timerId = setInterval(() => {
            this.timeLeft -= 1;
            const timerEl = this.container.querySelector('#lbl-timer');
            if (timerEl) timerEl.textContent = `${this.timeLeft}s`;
            if (this.timeLeft <= 0) {
                this.finishSession();
            }
        }, 1000);
    }

    /**
     * Incrementa el contador de cambios y alterna el acorde objetivo iluminado.
     */
    incrementChange() {
        if (!this.isRunning) return;
        this.count += 1;
        this.expectedTarget = this.expectedTarget === 'A' ? 'B' : 'A';
        this.container.querySelector('#lbl-count').textContent = String(this.count);
        this.container.querySelector('#box-chord-a').classList.toggle('active-target', this.expectedTarget === 'A');
        this.container.querySelector('#box-chord-b').classList.toggle('active-target', this.expectedTarget === 'B');
    }

    /**
     * Finaliza el minuto, guarda la marca en base de datos/LocalStore y recarga la gráfica.
     */
    async finishSession() {
        clearInterval(this.timerId);
        this.isRunning = false;
        if (this.unsubscribeMic) {
            this.unsubscribeMic();
            this.unsubscribeMic = null;
        }
        this.container.querySelector('#btn-tap-change').disabled = true;
        this.container.querySelector('#btn-start-1min').disabled = false;

        const res = await apiClient.saveChordChange({
            chord_a: this.chordA,
            chord_b: this.chordB,
            changes_per_minute: this.count,
            detection_mode: this.mode,
        });
        if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();
        await this.loadHistory();
        const msg = res.is_new_pr
            ? `¡Nuevo récord personal: ${this.count} cambios/min! (+${res.xp_gained} XP)`
            : `Sesión guardada: ${this.count} cambios/min (+${res.xp_gained} XP)`;
        this.container.querySelector('#pair-hint-text').textContent = msg;
    }

    /**
     * Carga historial y dibuja una gráfica SVG de evolución para el par actual.
     */
    async loadHistory() {
        const data = await apiClient.getChordChanges(this.chordA, this.chordB);
        const chartMount = this.container.querySelector('#changes-chart-mount');
        const listMount = this.container.querySelector('#changes-history-list');
        const recs = [...data.records].reverse();

        if (recs.length === 0) {
            chartMount.innerHTML = '<p class="muted">Aún no hay registros para este par de acordes.</p>';
            listMount.innerHTML = '';
            return;
        }

        const w = 520;
        const h = 130;
        const maxVal = Math.max(60, ...recs.map((r) => r.changes_per_minute));
        const points = recs.map((r, idx) => {
            const x = recs.length === 1 ? w / 2 : 24 + (idx / (recs.length - 1)) * (w - 48);
            const y = h - 20 - (r.changes_per_minute / maxVal) * (h - 36);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
        }).join(' ');

        chartMount.innerHTML = `
            <svg viewBox="0 0 ${w} ${h}" class="history-svg">
                <line x1="20" y1="${h - 20 - (30 / maxVal) * (h - 36)}" x2="${w - 20}" y2="${h - 20 - (30 / maxVal) * (h - 36)}" stroke="#22c55e" stroke-dasharray="4 4" opacity="0.5"/>
                <polyline fill="none" stroke="#38bdf8" stroke-width="3" points="${points}"/>
                ${recs.map((r, idx) => {
                    const x = recs.length === 1 ? w / 2 : 24 + (idx / (recs.length - 1)) * (w - 48);
                    const y = h - 20 - (r.changes_per_minute / maxVal) * (h - 36);
                    return `<circle cx="${x}" cy="${y}" r="4.5" fill="#f8fafc" stroke="#38bdf8" stroke-width="2"><title>${r.changes_per_minute} cpm</title></circle>`;
                }).join('')}
            </svg>
        `;

        listMount.innerHTML = data.records.slice(0, 6).map((r) => `
            <span class="badge">${r.changes_per_minute} cpm (${r.detection_mode})</span>
        `).join('');
    }
}
