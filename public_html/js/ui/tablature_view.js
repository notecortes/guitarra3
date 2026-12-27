/**
 * Tablatura deslizante sincronizada en Canvas de alta resolución via requestAnimationFrame.
 * Muestra las 6 cuerdas, compases, técnicas (PM, h, p, /, b, ~), flechas de rasgueo y bucle A-B.
 */

const FINGER_COLORS = {
    0: '#38BDF8',
    1: '#3B82F6',
    2: '#22C55E',
    3: '#F97316',
    4: '#A855F7',
};

const TECH_GLYPHS = {
    pm: 'PM',
    ho: 'h',
    po: 'p',
    slide_up: '/',
    slide_down: '\\',
    bend_half: 'b½',
    bend_full: 'b1',
    vibrato: '~',
    harmonic: '<>',
    pinch: 'PH',
    tap: 'T',
    ghost: '()',
};

export class TablatureView {
    /**
     * Inicializa el lienzo Canvas de tablatura dentro del contenedor HTML.
     *
     * @param {HTMLElement} container Contenedor destino.
     */
    constructor(container) {
        this.container = container;
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'tablature-canvas';
        this.container.innerHTML = '';
        this.container.appendChild(this.canvas);
        this.ctx = this.canvas.getContext('2d');
        this.pixelsPerBeat = 110;
        this.playheadX = 160;
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    /**
     * Ajusta el tamaño físico del Canvas al DPR de pantalla para nitidez Retina/HiDPI.
     */
    resize() {
        const rect = this.container.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const w = Math.max(320, rect.width || 900);
        const h = 225;
        this.canvas.width = Math.floor(w * dpr);
        this.canvas.height = Math.floor(h * dpr);
        this.canvas.style.width = `${w}px`;
        this.canvas.style.height = `${h}px`;
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.logicalWidth = w;
        this.logicalHeight = h;
    }

    /**
     * Dibuja la fila superior "Mano Péndulo" (Strumming Guide) sincronizada con el pulso activo.
     * Muestra flechas grandes ↓ (Down), ↑ (Up) y (↓)/(↑) en gris tenue para golpes fantasma en el aire.
     *
     * @param {CanvasRenderingContext2D} ctx Contexto 2D.
     * @param {number} w Ancho lógico.
     * @param {object} frame Estado actual del reloj de audio.
     */
    renderPendulumStrip(ctx, w, frame) {
        const pattern = Array.isArray(frame.strumPattern) && frame.strumPattern.length > 0 ? frame.strumPattern : null;
        if (!pattern) return 0;

        const stripH = 30;
        ctx.fillStyle = '#141e30';
        ctx.fillRect(0, 0, w, stripH);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, stripH);
        ctx.lineTo(w, stripH);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '700 10px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('MANO PÉNDULO', 10, 19);

        const beatsInBar = frame.beatsPerBar || 4;
        const beatMod = ((frame.currentBeat % beatsInBar) + beatsInBar) % beatsInBar;
        const stepsPerBeat = pattern.length / beatsInBar;
        const activeIdx = Math.floor(beatMod * stepsPerBeat) % pattern.length;

        const startX = 118;
        const usableW = Math.min(480, Math.max(200, w - startX - 16));
        const slotW = usableW / pattern.length;

        pattern.forEach((token, idx) => {
            const cx = startX + idx * slotW + slotW / 2;
            const isActive = idx === activeIdx;
            const isDownSlot = idx % 2 === 0;
            const isGhost = token === '-';
            const glyph = isGhost
                ? (isDownSlot ? '(↓)' : '(↑)')
                : (token === 'U' ? '↑' : '↓');

            if (isActive) {
                ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
                ctx.beginPath();
                ctx.roundRect(cx - 18, 3, 36, 24, 6);
                ctx.fill();
            }

            ctx.fillStyle = isActive
                ? '#fbbf24'
                : (isGhost ? 'rgba(148, 163, 184, 0.42)' : '#38bdf8');
            ctx.font = `${isActive ? '900 16px' : (isGhost ? '600 13px' : '800 15px')} system-ui, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(glyph, cx, 20);
        });

        return stripH;
    }

    /**
     * Dibuja el fotograma actual de la tablatura deslizante sincronizado con currentBeat.
     *
     * @param {{currentBeat: number, beatsPerBar: number, totalBeats: number, events: Array, loopEnabled: boolean, loopStartBar: number, loopEndBar: number, isWaiting: boolean, strumPattern?: string[]}} frame
     */
    renderFrame(frame) {
        const ctx = this.ctx;
        const w = this.logicalWidth;
        const h = this.logicalHeight;
        if (!w || !h) return;

        ctx.clearRect(0, 0, w, h);

        // Fondo oscuro de estudio
        ctx.fillStyle = '#0f1623';
        ctx.fillRect(0, 0, w, h);

        const stripOffset = this.renderPendulumStrip(ctx, w, frame);
        const topY = stripOffset + 40;
        const bottomY = h - 26;
        const stringGap = (bottomY - topY) / 5;
        const pxPerBeat = this.pixelsPerBeat;
        const originX = this.playheadX - frame.currentBeat * pxPerBeat;

        // Sombrear región de bucle A-B
        if (frame.loopEnabled) {
            const loopStartX = originX + (frame.loopStartBar - 1) * frame.beatsPerBar * pxPerBeat;
            const loopEndX = originX + frame.loopEndBar * frame.beatsPerBar * pxPerBeat;
            ctx.fillStyle = 'rgba(56, 189, 248, 0.09)';
            ctx.fillRect(loopStartX, topY - 12, loopEndX - loopStartX, bottomY - topY + 24);
        }

        // Líneas de las 6 cuerdas con etiqueta clara para principiantes (1ª fina arriba .. 6ª gruesa abajo)
        const labels = ['1ª e', '2ª B', '3ª G', '4ª D', '5ª A', '6ª E'];
        ctx.font = '700 10px system-ui, sans-serif';
        for (let s = 1; s <= 6; s++) {
            const y = topY + (s - 1) * stringGap;
            ctx.strokeStyle = s === 6 ? 'rgba(148, 163, 184, 0.55)' : 'rgba(148, 163, 184, 0.35)';
            ctx.lineWidth = s >= 5 ? 1.6 : 1;
            ctx.beginPath();
            ctx.moveTo(40, y);
            ctx.lineTo(w, y);
            ctx.stroke();

            ctx.fillStyle = s === 6 ? '#e2e8f0' : '#94a3b8';
            ctx.textAlign = 'left';
            ctx.fillText(labels[s - 1], 6, y + 3.5);
        }

        // Líneas divisorias de compás y tiempos
        const totalBars = Math.ceil(frame.totalBeats / frame.beatsPerBar);
        for (let bar = 1; bar <= totalBars + 1; bar++) {
            const beatPos = (bar - 1) * frame.beatsPerBar;
            const x = originX + beatPos * pxPerBeat;
            if (x < 25 || x > w + 40) continue;

            ctx.strokeStyle = 'rgba(226, 232, 240, 0.38)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x, topY - 8);
            ctx.lineTo(x, bottomY + 8);
            ctx.stroke();

            if (bar <= totalBars) {
                ctx.fillStyle = '#64748b';
                ctx.font = '600 11px system-ui, sans-serif';
                ctx.textAlign = 'left';
                ctx.fillText(`Compás ${bar}`, x + 5, stripOffset + 15);
            }
        }

        // Eventos (notas, acordes, rasgueo y técnica)
        for (const ev of frame.events) {
            const x = originX + ev.startBeat * pxPerBeat;
            if (x < -40 || x > w + 40) continue;

            const isCurrent = frame.currentBeat >= ev.startBeat && frame.currentBeat < ev.endBeat;
            if (ev.chord) {
                ctx.fillStyle = isCurrent ? '#fbbf24' : '#e2e8f0';
                ctx.font = '700 13px system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(ev.chord, x, stripOffset + 28);
            }

            if (ev.strum) {
                ctx.fillStyle = '#38bdf8';
                ctx.font = '700 12px system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(ev.strum === 'U' ? '↑' : '↓', x, bottomY + 20);
            }

            (ev.notes || []).forEach((n) => {
                const y = topY + (n.string - 1) * stringGap;
                const color = FINGER_COLORS[n.finger] || FINGER_COLORS[1];

                ctx.fillStyle = isCurrent ? color : '#1e293b';
                ctx.strokeStyle = color;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.roundRect(x - 12, y - 10, 24, 20, 5);
                ctx.fill();
                ctx.stroke();

                const techText = TECH_GLYPHS[n.tech] || '';
                ctx.fillStyle = isCurrent ? '#0b0f17' : '#f8fafc';
                ctx.font = '700 12px system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(`${n.fret}${techText}`, x, y + 4);
            });
        }

        // Leyenda clara en pie para principiantes absolutos
        ctx.fillStyle = '#64748b';
        ctx.font = '600 10px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('TAB: Línea = Cuerda (6ª abajo = la más gruesa) · Número = Traste (0 = al aire sin pisar) · Color = Dedo', 10, h - 5);

        // Cursor vertical fijo de reproducción (Playhead)
        ctx.strokeStyle = frame.isWaiting ? '#facc15' : '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(this.playheadX, 10);
        ctx.lineTo(this.playheadX, h - 6);
        ctx.stroke();
    }
}
