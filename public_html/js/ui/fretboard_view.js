/**
 * Mástil Interactivo 2D SVG de 22 trastes sincronizado con el reloj de audio.
 * Soporta previsualización fantasma (opacidad 30%, 1s antes), código de colores + número,
 * modo zurdos, cejilla (Capo), superposición de escalas y clic simulado sin micrófono.
 */

import { TUNINGS, getStringFretMidi, inspectScaleMembership } from '../config/tunings.js';

const FINGER_COLORS = {
    0: '#38BDF8',
    1: '#3B82F6',
    2: '#22C55E',
    3: '#F97316',
    4: '#A855F7',
};

const INLAY_FRETS = [3, 5, 7, 9, 12, 15, 17, 19, 21];

export class FretboardView {
    /**
     * Crea el componente de mástil SVG dentro del contenedor especificado.
     *
     * @param {HTMLElement} container Elemento HTML anfitrión.
     * @param {{onNoteClick?: Function}} options Opciones de interacción.
     */
    constructor(container, options = {}) {
        this.container = container;
        this.onNoteClick = options.onNoteClick || null;
        this.totalFrets = 22;
        this.leftHanded = false;
        this.tuning = 'Standard E';
        this.capoFret = 0;
        this.scaleOverlay = null;
        this.showNoteNames = false;
        this.pivotFingers = [];

        this.width = 1120;
        this.height = 230;
        this.padLeft = 56;
        this.padRight = 24;
        this.padTop = 28;
        this.padBottom = 28;

        this.svg = null;
        this.notesLayer = null;
        this.scaleLayer = null;
        this.capoLayer = null;
        this.lastNotesMarkup = '';
        this.renderBase();
    }

    /**
     * Actualiza la configuración visual del mástil y lo redibuja si cambian geometría o modo zurdos.
     *
     * @param {{leftHanded?: boolean, tuning?: string, capoFret?: number, scaleOverlay?: object|null, showNoteNames?: boolean}} cfg
     */
    configure(cfg) {
        const needsBaseRedraw =
            (cfg.leftHanded !== undefined && cfg.leftHanded !== this.leftHanded) ||
            (cfg.tuning !== undefined && cfg.tuning !== this.tuning);

        if (cfg.leftHanded !== undefined) this.leftHanded = Boolean(cfg.leftHanded);
        if (cfg.tuning !== undefined) this.tuning = cfg.tuning || 'Standard E';
        if (cfg.capoFret !== undefined) this.capoFret = Number(cfg.capoFret) || 0;
        if (cfg.scaleOverlay !== undefined) this.scaleOverlay = cfg.scaleOverlay;
        if (cfg.showNoteNames !== undefined) this.showNoteNames = Boolean(cfg.showNoteNames);
        if (cfg.pivotFingers !== undefined) this.pivotFingers = Array.isArray(cfg.pivotFingers) ? cfg.pivotFingers : [];

        if (needsBaseRedraw) {
            this.renderBase();
        } else {
            this.renderCapoAndScale();
        }
    }

    /**
     * Calcula la coordenada X de la línea del traste (soporta modo diestros y zurdos).
     *
     * @param {number} fret Número de traste (0..22).
     * @returns {number} Coordenada X en píxeles SVG.
     */
    getFretLineX(fret) {
        const boardW = this.width - this.padLeft - this.padRight;
        const ratio = fret / this.totalFrets;
        if (this.leftHanded) {
            return this.width - this.padRight - ratio * boardW;
        }
        return this.padLeft + ratio * boardW;
    }

    /**
     * Calcula el centro X donde se dibuja el dedo en un traste concreto.
     *
     * @param {number} fret Traste (0 = cejuela, 1..22 = espacio del traste).
     * @returns {number} Coordenada X en píxeles SVG.
     */
    getFretCenterX(fret) {
        if (fret <= 0) {
            return this.leftHanded ? this.width - this.padRight + 16 : this.padLeft - 18;
        }
        const x1 = this.getFretLineX(fret - 1);
        const x2 = this.getFretLineX(fret);
        return (x1 + x2) / 2;
    }

    /**
     * Calcula la coordenada Y de una cuerda (1 = e aguda arriba, 6 = E grave abajo).
     *
     * @param {number} stringNum Número de cuerda (1..6).
     * @returns {number} Coordenada Y en píxeles SVG.
     */
    getStringY(stringNum) {
        const boardH = this.height - this.padTop - this.padBottom;
        const step = boardH / 5;
        return this.padTop + (stringNum - 1) * step;
    }

    /**
     * Dibuja el diapasón base: madera, cejuela, 22 varillas de traste, incrustaciones y 6 cuerdas.
     */
    renderBase() {
        const tuningObj = TUNINGS[this.tuning] || TUNINGS['Standard E'];
        const boardW = this.width - this.padLeft - this.padRight;
        const boardH = this.height - this.padTop - this.padBottom;
        const boardX = this.padLeft;

        let html = `<svg viewBox="0 0 ${this.width} ${this.height}" class="fretboard-svg" role="img" aria-label="Mástil interactivo de guitarra de 22 trastes">`;
        // Fondo de madera oscura tipo ébano/palisandro
        html += `<defs>
            <linearGradient id="fretwoodGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#221b18"/>
                <stop offset="50%" stop-color="#2e231d"/>
                <stop offset="100%" stop-color="#1b1512"/>
            </linearGradient>
        </defs>`;
        html += `<rect x="${boardX}" y="${this.padTop - 8}" width="${boardW}" height="${boardH + 16}" rx="6" fill="url(#fretwoodGrad)" stroke="#3f332c" stroke-width="1.5"/>`;

        // Incrustaciones de trastes
        INLAY_FRETS.forEach((f) => {
            const cx = this.getFretCenterX(f);
            if (f === 12) {
                html += `<circle cx="${cx}" cy="${this.padTop + boardH * 0.3}" r="5" fill="#94a3b8" opacity="0.45"/>`;
                html += `<circle cx="${cx}" cy="${this.padTop + boardH * 0.7}" r="5" fill="#94a3b8" opacity="0.45"/>`;
            } else {
                html += `<circle cx="${cx}" cy="${this.padTop + boardH * 0.5}" r="5" fill="#94a3b8" opacity="0.4"/>`;
            }
        });

        // Varillas metálicas de trastes y numeración
        for (let f = 0; f <= this.totalFrets; f++) {
            const x = this.getFretLineX(f);
            const isNut = f === 0;
            html += `<line x1="${x}" y1="${this.padTop - 8}" x2="${x}" y2="${this.padTop + boardH + 8}" stroke="${isNut ? '#f1f5f9' : '#78716c'}" stroke-width="${isNut ? 5 : 2}"/>`;
            if (f > 0) {
                const labelX = this.getFretCenterX(f);
                const highlight = INLAY_FRETS.includes(f) ? '#e2e8f0' : '#64748b';
                html += `<text x="${labelX}" y="${this.height - 6}" text-anchor="middle" font-size="11" fill="${highlight}" font-weight="${INLAY_FRETS.includes(f) ? '700' : '400'}">${f}</text>`;
            }
        }

        // Cuerdas y nombres de afinación
        for (let s = 1; s <= 6; s++) {
            const y = this.getStringY(s);
            const thickness = 1 + (s - 1) * 0.45;
            const labelX = this.leftHanded ? this.width - 10 : 12;
            const anchor = this.leftHanded ? 'end' : 'start';
            html += `<line x1="${boardX}" y1="${y}" x2="${boardX + boardW}" y2="${y}" stroke="#cbd5e1" stroke-width="${thickness}" opacity="0.72"/>`;
            html += `<text x="${labelX}" y="${y + 4}" text-anchor="${anchor}" font-size="11" fill="#94a3b8" font-weight="600">${tuningObj.names[s - 1]}</text>`;
        }

        html += `<g class="layer-scale"></g><g class="layer-capo"></g><g class="layer-notes"></g></svg>`;
        this.container.innerHTML = html;

        this.svg = this.container.querySelector('svg');
        this.scaleLayer = this.svg.querySelector('.layer-scale');
        this.capoLayer = this.svg.querySelector('.layer-capo');
        this.notesLayer = this.svg.querySelector('.layer-notes');
        this.lastNotesMarkup = '';

        this.svg.addEventListener('click', (e) => this.handleSvgClick(e));
        this.renderCapoAndScale();
    }

    /**
     * Dibuja la barra visual de cejilla (Capo) y los puntos guía de escala si están activos.
     */
    renderCapoAndScale() {
        if (!this.capoLayer || !this.scaleLayer) return;

        if (this.capoFret > 0 && this.capoFret <= this.totalFrets) {
            const cx = this.getFretCenterX(this.capoFret);
            const boardH = this.height - this.padTop - this.padBottom;
            this.capoLayer.innerHTML = `
                <rect x="${cx - 6}" y="${this.padTop - 12}" width="12" height="${boardH + 24}" rx="4" fill="#f59e0b" opacity="0.88" stroke="#fef3c7" stroke-width="1.5"/>
                <text x="${cx}" y="${this.padTop - 16}" text-anchor="middle" font-size="10" fill="#fbbf24" font-weight="700">CAPO ${this.capoFret}</text>
            `;
        } else {
            this.capoLayer.innerHTML = '';
        }

        if (this.scaleOverlay && this.scaleOverlay.root) {
            let scaleSvg = '';
            for (let s = 1; s <= 6; s++) {
                const y = this.getStringY(s);
                for (let f = 0; f <= 15; f++) {
                    const midi = getStringFretMidi(s, f, this.tuning, this.capoFret, 0);
                    const info = inspectScaleMembership(midi, this.scaleOverlay.root, this.scaleOverlay.type);
                    if (info.inScale) {
                        const x = this.getFretCenterX(f + this.capoFret);
                        scaleSvg += `<circle cx="${x}" cy="${y}" r="${info.isRoot ? 6 : 4}" fill="${info.isRoot ? '#eab308' : '#64748b'}" opacity="0.42"/>`;
                    }
                }
            }
            this.scaleLayer.innerHTML = scaleSvg;
        } else {
            this.scaleLayer.innerHTML = '';
        }
    }

    /**
     * Traduce un clic sobre el mástil a (cuerda, traste) para escucha o simulación en Wait Mode.
     *
     * @param {MouseEvent} e Evento de clic sobre el SVG.
     */
    handleSvgClick(e) {
        if (!this.svg || !this.onNoteClick) return;
        const rect = this.svg.getBoundingClientRect();
        const svgX = ((e.clientX - rect.left) / rect.width) * this.width;
        const svgY = ((e.clientY - rect.top) / rect.height) * this.height;

        let bestString = 1;
        let bestDistY = Infinity;
        for (let s = 1; s <= 6; s++) {
            const d = Math.abs(svgY - this.getStringY(s));
            if (d < bestDistY) {
                bestDistY = d;
                bestString = s;
            }
        }

        let bestFret = 0;
        let bestDistX = Infinity;
        for (let f = 0; f <= this.totalFrets; f++) {
            const d = Math.abs(svgX - this.getFretCenterX(f));
            if (d < bestDistX) {
                bestDistX = d;
                bestFret = f;
            }
        }

        const relativeFret = Math.max(0, bestFret - this.capoFret);
        this.onNoteClick(bestString, relativeFret);
    }

    /**
     * Actualiza en tiempo real las notas activas, las notas fantasma (1s antes) y el estado Wait Mode.
     *
     * @param {{currentBeat: number, beatDurationSec: number, events: Array, isWaiting: boolean, waitingEvent: object|null}} frame
     */
    renderFrame(frame) {
        if (!this.notesLayer) return;

        const lookaheadBeats = 1.0 / Math.max(0.15, frame.beatDurationSec);
        const activeNotes = [];
        const ghostNotes = [];

        for (const ev of frame.events) {
            const isWaitTarget = frame.isWaiting && frame.waitingEvent && frame.waitingEvent.id === ev.id;
            const isActive = isWaitTarget || (frame.currentBeat >= ev.startBeat && frame.currentBeat < ev.endBeat);
            const dtBeats = ev.startBeat - frame.currentBeat;

            if (isActive) {
                (ev.notes || []).forEach((n) => activeNotes.push({ ...n, isWaitTarget }));
            } else if (dtBeats > 0 && dtBeats <= lookaheadBeats) {
                const progress = 1 - dtBeats / lookaheadBeats;
                (ev.notes || []).forEach((n) => ghostNotes.push({ ...n, progress }));
            }
        }

        let markup = '';

        // 1. Previsualizaciones fantasma (opacidad 30% + anillo que se contrae)
        for (const g of ghostNotes) {
            const absFret = g.fret + this.capoFret;
            if (absFret > this.totalFrets) continue;
            const x = this.getFretCenterX(absFret);
            const y = this.getStringY(g.string);
            const color = FINGER_COLORS[g.finger] || FINGER_COLORS[1];
            const ringR = 11 + (1 - g.progress) * 14;
            markup += `
                <g opacity="0.30">
                    <circle cx="${x}" cy="${y}" r="${ringR.toFixed(1)}" fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="3 2"/>
                    <circle cx="${x}" cy="${y}" r="10" fill="${color}"/>
                    <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">${g.finger ?? 0}</text>
                </g>
            `;
        }

        // 2. Notas activas en este instante (con halo dorado si es dedo pivote)
        for (const a of activeNotes) {
            const absFret = a.fret + this.capoFret;
            if (absFret > this.totalFrets) continue;
            const x = this.getFretCenterX(absFret);
            const y = this.getStringY(a.string);
            const color = FINGER_COLORS[a.finger] || FINGER_COLORS[1];
            const isPivot = a.finger > 0 && this.pivotFingers.includes(a.finger);
            const label = this.showNoteNames
                ? String(a.fret)
                : String(a.finger !== undefined ? a.finger : a.fret);

            markup += `
                <g class="${a.isWaitTarget ? 'fret-note-waiting' : ''} ${isPivot ? 'fret-note-pivot' : ''}">
                    ${isPivot ? `<circle cx="${x}" cy="${y}" r="18" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="4 2" opacity="0.95"/>` : ''}
                    <circle cx="${x}" cy="${y}" r="16" fill="${color}" opacity="0.24"/>
                    <circle cx="${x}" cy="${y}" r="12" fill="${color}" stroke="${a.isWaitTarget || isPivot ? '#fde047' : '#ffffff'}" stroke-width="${a.isWaitTarget || isPivot ? 3 : 2}"/>
                    <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="#0b0f17">${label}</text>
                </g>
            `;
        }

        if (markup !== this.lastNotesMarkup) {
            this.lastNotesMarkup = markup;
            this.notesLayer.innerHTML = markup;
        }
    }
}
