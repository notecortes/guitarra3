/**
 * Modal global de Afinador Cromático con aguja SVG ±50 cents, calibración A4,
 * soporte para las 8 afinaciones del proyecto y tonos de referencia audibles.
 */

import { TUNINGS, midiToFreq } from '../config/tunings.js';
import { micInput } from '../dsp/mic_input.js';
import { audioEngine } from '../audio/audio_engine.js';

export class TunerModal {
    /**
     * Inicializa el modal del afinador sobre el nodo raíz proporcionado.
     *
     * @param {HTMLElement} modalRoot Contenedor del diálogo modal.
     */
    constructor(modalRoot) {
        this.root = modalRoot;
        this.isOpen = false;
        this.tuningName = 'Standard E';
        this.a4Hz = 440;
        this.unsubscribeMic = null;
        this.render();
    }

    /**
     * Dibuja la estructura HTML del afinador cromático.
     */
    render() {
        const tuningOptions = Object.entries(TUNINGS)
            .map(([key, obj]) => `<option value="${key}" ${key === this.tuningName ? 'selected' : ''}>${obj.label}</option>`)
            .join('');

        this.root.innerHTML = `
            <div class="modal-backdrop" data-close-tuner></div>
            <div class="modal-card tuner-card" role="dialog" aria-modal="true" aria-label="Afinador cromático">
                <header class="modal-header">
                    <div>
                        <h3>Afinador Cromático de Precisión</h3>
                        <p class="muted">Detección YIN en tiempo real · 8 afinaciones integradas</p>
                    </div>
                    <button type="button" class="btn btn-ghost" data-close-tuner aria-label="Cerrar afinador">✕</button>
                </header>

                <div class="tuner-controls-row">
                    <label>
                        <span>Afinación</span>
                        <select id="tuner-tuning-select">${tuningOptions}</select>
                    </label>
                    <label>
                        <span>Referencia A4 (Hz)</span>
                        <input id="tuner-a4-input" type="number" min="430" max="450" step="1" value="${this.a4Hz}">
                    </label>
                    <button type="button" id="tuner-mic-btn" class="btn btn-primary">Activar Micrófono</button>
                </div>

                <div class="tuner-gauge-box">
                    <svg viewBox="0 0 320 150" class="tuner-svg">
                        <path d="M 40 130 A 120 120 0 0 1 280 130" fill="none" stroke="#334155" stroke-width="10" stroke-linecap="round"/>
                        <path d="M 145 11 A 120 120 0 0 1 175 11" fill="none" stroke="#22c55e" stroke-width="12" stroke-linecap="round"/>
                        <line id="tuner-needle" x1="160" y1="130" x2="160" y2="24" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
                        <circle cx="160" cy="130" r="8" fill="#e2e8f0"/>
                    </svg>
                    <div class="tuner-readout">
                        <span id="tuner-note-display" class="tuner-note">—</span>
                        <span id="tuner-cents-display" class="tuner-cents">Toca una cuerda o pulsa una referencia</span>
                    </div>
                </div>

                <div class="tuner-strings-grid" id="tuner-strings-grid"></div>
            </div>
        `;

        this.renderStringButtons();
        this.bindEvents();
    }

    /**
     * Dibuja los 6 botones de cuerda para la afinación actual (pulsar reproduce tono de referencia).
     */
    renderStringButtons() {
        const grid = this.root.querySelector('#tuner-strings-grid');
        const tuning = TUNINGS[this.tuningName] || TUNINGS['Standard E'];
        // Mostrar de cuerda 6 (E grave) a cuerda 1 (e aguda) de izquierda a derecha
        const items = [];
        for (let i = 5; i >= 0; i--) {
            const stringNum = i + 1;
            const midi = tuning.stringsMidi[i];
            const name = tuning.names[i];
            items.push(`
                <button type="button" class="tuner-string-btn" data-midi="${midi}">
                    <span class="str-num">Cuerda ${stringNum}</span>
                    <strong>${name}</strong>
                </button>
            `);
        }
        grid.innerHTML = items.join('');
    }

    /**
     * Conecta los eventos de UI del modal y los botones de cierre/afinación.
     */
    bindEvents() {
        this.root.querySelectorAll('[data-close-tuner]').forEach((el) => {
            el.addEventListener('click', () => this.close());
        });

        this.root.querySelector('#tuner-tuning-select').addEventListener('change', (e) => {
            this.tuningName = e.target.value;
            this.renderStringButtons();
        });

        this.root.querySelector('#tuner-a4-input').addEventListener('change', (e) => {
            this.a4Hz = Math.max(430, Math.min(450, Number(e.target.value) || 440));
            micInput.a4Hz = this.a4Hz;
        });

        this.root.querySelector('#tuner-mic-btn').addEventListener('click', () => this.toggleMic());

        this.root.querySelector('#tuner-strings-grid').addEventListener('click', async (e) => {
            const btn = e.target.closest('.tuner-string-btn');
            if (!btn) return;
            const midi = Number(btn.dataset.midi);
            await audioEngine.ensureContext();
            const freq = midiToFreq(midi, this.a4Hz);
            const osc = audioEngine.ctx.createOscillator();
            const gain = audioEngine.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = freq;
            const now = audioEngine.ctx.currentTime;
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.28, now + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
            osc.connect(gain);
            gain.connect(audioEngine.ctx.destination);
            osc.start(now);
            osc.stop(now + 1.45);
        });
    }

    /**
     * Abre el modal del afinador opcionalmente preseleccionando una afinación concreta.
     *
     * @param {string | null} preferredTuning Afinación de la canción actual.
     */
    open(preferredTuning = null) {
        if (preferredTuning && TUNINGS[preferredTuning]) {
            this.tuningName = preferredTuning;
            this.root.querySelector('#tuner-tuning-select').value = preferredTuning;
            this.renderStringButtons();
        }
        this.isOpen = true;
        this.root.classList.add('open');
    }

    /**
     * Cierra el modal del afinador y desuscribe la actualización visual.
     */
    close() {
        this.isOpen = false;
        this.root.classList.remove('open');
        if (this.unsubscribeMic) {
            this.unsubscribeMic();
            this.unsubscribeMic = null;
        }
    }

    /**
     * Activa o desactiva el micrófono para actualizar la aguja en tiempo real.
     */
    async toggleMic() {
        const btn = this.root.querySelector('#tuner-mic-btn');
        if (micInput.isRunning && this.unsubscribeMic) {
            this.unsubscribeMic();
            this.unsubscribeMic = null;
            btn.textContent = 'Activar Micrófono';
            return;
        }

        try {
            micInput.a4Hz = this.a4Hz;
            await micInput.start();
            btn.textContent = 'Micrófono Activo (Pausar)';
            this.unsubscribeMic = micInput.subscribe((data) => this.updateNeedle(data.pitchInfo));
        } catch (err) {
            this.root.querySelector('#tuner-cents-display').textContent = err.message;
        }
    }

    /**
     * Actualiza el ángulo de la aguja SVG y el color según desviación en cents.
     *
     * @param {object | null} pitchInfo Resultado devuelto por YIN + freqToNoteInfo.
     */
    updateNeedle(pitchInfo) {
        if (!this.isOpen || !pitchInfo) return;
        const noteEl = this.root.querySelector('#tuner-note-display');
        const centsEl = this.root.querySelector('#tuner-cents-display');
        const needle = this.root.querySelector('#tuner-needle');

        const clamped = Math.max(-50, Math.min(50, pitchInfo.cents));
        const angleDeg = (clamped / 50) * 55;
        const inTune = Math.abs(clamped) <= 5;

        noteEl.textContent = pitchInfo.label;
        noteEl.style.color = inTune ? '#22c55e' : '#f8fafc';
        centsEl.textContent = inTune
            ? `Afinada (${pitchInfo.freq.toFixed(1)} Hz)`
            : `${clamped > 0 ? '+' : ''}${clamped} cents · ${clamped > 0 ? 'Baja tensión' : 'Sube tensión'}`;

        needle.setAttribute('transform', `rotate(${angleDeg} 160 130)`);
        needle.setAttribute('stroke', inTune ? '#22c55e' : (Math.abs(clamped) <= 15 ? '#f59e0b' : '#ef4444'));
    }
}
