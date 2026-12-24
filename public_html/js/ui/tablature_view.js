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
        const h = 195;
        this.canvas.width = Math.floor(w * dpr);
        this.canvas.height = Math.floor(h * dpr);
        this.canvas.style.width = `${w}px`;
        this.canvas.style.height = `${h}px`;
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.logicalWidth = w;
        this.logicalHeight = h;
    }

    /**
     * Dibuja el fotograma actual de la tablatura deslizante sincronizado con currentBeat.
     *
     * @param {{currentBeat: number, beatsPerBar: number, totalBeats: number, events: Array, loopEnabled: boolean, loopStartBar: number, loopEndBar: number, isWaiting: boolean}} frame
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

        const topY = 44;
        const bottomY = h - 28;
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

        // Líneas de las 6 cuerdas (1 arriba .. 6 abajo)
        const labels = ['e', 'B', 'G', 'D', 'A', 'E'];
        ctx.font = '600 11px system-ui, sans-serif';
        for (let s = 1; s <= 6; s++) {
            const y = topY + (s - 1) * stringGap;
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(28, y);
            ctx.lineTo(w, y);
            ctx.stroke();

            ctx.fillStyle = '#94a3b8';
            ctx.textAlign = 'center';
            ctx.fillText(labels[s - 1], 14, y + 4);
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
                ctx.fillText(`Compás ${bar}`, x + 5, 18);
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
                ctx.fillText(ev.chord, x, 31);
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

        // Cursor vertical fijo de reproducción (Playhead)
        ctx.strokeStyle = frame.isWaiting ? '#facc15' : '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(this.playheadX, 10);
        ctx.lineTo(this.playheadX, h - 6);
        ctx.stroke();
    }
}
