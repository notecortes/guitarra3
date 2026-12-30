/**
 * Motor de banda de estudio realista:
 * - Samples de batería pre-renderizados en OfflineAudioContext (44.1 kHz): bombo 55 Hz con maza,
 *   caja de cuerpo + bordonera en 2 etapas + ghost notes, platos metálicos inarmónicos con choke real,
 *   toms agudo/medio/base, baqueta de count-in y clap.
 * - Paneo estéreo por pieza de batería, dinámica humana (velocidad por pulso + micro-timing ±4ms
 *   solo en notas secundarias) y redobles musicales en cambios de sección.
 * - Bajo eléctrico modelado (Precision/Jazz Bass) con ataque de púa/dedo de 15ms, envolvente de filtro
 *   dinámica, notas muertas (muted) y glissando (slide).
 * - Guía vocal / melodía expresiva en el bus 'melody' y teclado estéreo en el bus 'other'.
 */

import { midiToFreq } from '../config/tunings.js';

const METAL_FREQS = [296, 418, 543, 681, 862, 1147];

/**
 * Construye una curva suave de saturación cálida tipo cinta/previo analógico.
 *
 * @param {number} drive Intensidad de saturación (0.5..6).
 * @returns {Float32Array}
 */
function buildWarmSaturationCurve(drive = 2.2) {
    const len = 512;
    const curve = new Float32Array(len);
    for (let i = 0; i < len; i++) {
        const x = (i * 2) / len - 1;
        curve[i] = Math.tanh(x * drive) / Math.tanh(drive);
    }
    return curve;
}

/**
 * Normaliza un AudioBuffer al pico máximo indicado para evitar saturación/clipping.
 *
 * @param {AudioBuffer} buffer Buffer renderizado.
 * @param {number} targetPeak Pico máximo objetivo (<= 0.95).
 * @returns {AudioBuffer}
 */
function normalizeBuffer(buffer, targetPeak = 0.9) {
    let peak = 0.0001;
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
        const data = buffer.getChannelData(ch);
        for (let i = 0; i < data.length; i++) {
            const abs = Math.abs(data[i]);
            if (abs > peak) peak = abs;
        }
    }
    const scale = Math.min(2.5, targetPeak / peak);
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
        const data = buffer.getChannelData(ch);
        for (let i = 0; i < data.length; i++) {
            data[i] = Math.max(-0.98, Math.min(0.98, data[i] * scale));
        }
    }
    return buffer;
}

/**
 * Crea un buffer de ruido blanco determinista o aleatorio para síntesis de percusión.
 *
 * @param {BaseAudioContext} ctx Contexto Audio u OfflineAudioContext.
 * @param {number} seconds Duración en segundos.
 * @returns {AudioBuffer}
 */
function createWhiteNoiseBuffer(ctx, seconds = 1.6) {
    const len = Math.max(64, Math.floor(ctx.sampleRate * seconds));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
    }
    return buf;
}

/**
 * Renderiza una pieza individual en un OfflineAudioContext mono y la normaliza.
 *
 * @param {number} sampleRate Frecuencia de muestreo (44100 por defecto).
 * @param {number} durationSec Duración del sample en segundos.
 * @param {number} targetPeak Pico máximo normalizado.
 * @param {(ctx: OfflineAudioContext, noise: AudioBuffer) => void} buildFn Constructor del grafo.
 * @returns {Promise<AudioBuffer>}
 */
async function renderPiece(sampleRate, durationSec, targetPeak, buildFn) {
    const frames = Math.max(128, Math.ceil(sampleRate * durationSec));
    const offline = new OfflineAudioContext(1, frames, sampleRate);
    const noise = createWhiteNoiseBuffer(offline, durationSec + 0.05);
    buildFn(offline, noise);
    const rendered = await offline.startRendering();
    return normalizeBuffer(rendered, targetPeak);
}

/**
 * Pre-renderiza los 12 samples de batería de estudio en OfflineAudioContext a 44.1 kHz.
 *
 * @param {number} sampleRate Frecuencia de muestreo objetivo (por defecto 44100).
 * @returns {Promise<Record<string, AudioBuffer>>} Mapa con las 12 piezas de estudio.
 */
export async function preRenderDrumKit(sampleRate = 44100) {
    const warmCurve = buildWarmSaturationCurve(2.1);

    const buildMetalBed = (ctx, noise, dur, hpFreq, bpFreq, amp, tailAmp = 0.0005) => {
        // 6 parciales metálicos inarmónicos filtrados
        const metalBus = ctx.createGain();
        const metalBp = ctx.createBiquadFilter();
        metalBp.type = 'bandpass';
        metalBp.frequency.value = bpFreq;
        metalBp.Q.value = 0.7;
        const metalEnv = ctx.createGain();
        metalEnv.gain.setValueAtTime(amp * 0.45, 0);
        metalEnv.gain.exponentialRampToValueAtTime(tailAmp, dur);
        metalBus.connect(metalBp);
        metalBp.connect(metalEnv);
        metalEnv.connect(ctx.destination);

        METAL_FREQS.forEach((f, idx) => {
            const osc = ctx.createOscillator();
            osc.type = 'square';
            osc.frequency.value = f * (1 + (idx % 2 === 0 ? 0.015 : -0.012));
            const g = ctx.createGain();
            g.gain.value = 0.14;
            osc.connect(g);
            g.connect(metalBus);
            osc.start(0);
            osc.stop(dur + 0.01);
        });

        // Capa de ruido paso-alto para aire y brillo real del bronce
        const nSrc = ctx.createBufferSource();
        nSrc.buffer = noise;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = hpFreq;
        const nEnv = ctx.createGain();
        nEnv.gain.setValueAtTime(amp * 0.85, 0);
        nEnv.gain.exponentialRampToValueAtTime(tailAmp, dur);
        nSrc.connect(hp);
        hp.connect(nEnv);
        nEnv.connect(ctx.destination);
        nSrc.start(0);
        nSrc.stop(dur + 0.01);
    };

    const buildTom = (ctx, startHz, endHz, dur) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(startHz, 0);
        osc.frequency.exponentialRampToValueAtTime(endHz, dur * 0.55);
        const body = ctx.createGain();
        body.gain.setValueAtTime(0.95, 0);
        body.gain.exponentialRampToValueAtTime(0.0008, dur);
        const click = ctx.createOscillator();
        click.type = 'triangle';
        click.frequency.setValueAtTime(startHz * 2.2, 0);
        const clickGain = ctx.createGain();
        clickGain.gain.setValueAtTime(0.28, 0);
        clickGain.gain.exponentialRampToValueAtTime(0.001, 0.025);
        const sat = ctx.createWaveShaper();
        sat.curve = warmCurve;
        osc.connect(body);
        body.connect(sat);
        click.connect(clickGain);
        clickGain.connect(sat);
        sat.connect(ctx.destination);
        osc.start(0);
        osc.stop(dur + 0.01);
        click.start(0);
        click.stop(0.03);
    };

    const buildSnare = (ctx, noise, dur, bodyAmp, wireAmp) => {
        // Cuerpo resonante de madera/metal (~192 Hz -> 132 Hz)
        const shell = ctx.createOscillator();
        shell.type = 'triangle';
        shell.frequency.setValueAtTime(192, 0);
        shell.frequency.exponentialRampToValueAtTime(132, 0.08);
        const shellEnv = ctx.createGain();
        shellEnv.gain.setValueAtTime(bodyAmp, 0);
        shellEnv.gain.exponentialRampToValueAtTime(0.0008, Math.min(dur, 0.14));
        shell.connect(shellEnv);
        shellEnv.connect(ctx.destination);
        shell.start(0);
        shell.stop(Math.min(dur, 0.15));

        // Bordonera en 2 etapas: transitorio seco (2.6 kHz) + cola aireada (4.2 kHz)
        const n1 = ctx.createBufferSource();
        n1.buffer = noise;
        const bp1 = ctx.createBiquadFilter();
        bp1.type = 'bandpass';
        bp1.frequency.value = 2600;
        bp1.Q.value = 1.05;
        const e1 = ctx.createGain();
        e1.gain.setValueAtTime(wireAmp, 0);
        e1.gain.exponentialRampToValueAtTime(0.001, Math.min(dur, 0.075));
        n1.connect(bp1);
        bp1.connect(e1);
        e1.connect(ctx.destination);
        n1.start(0);
        n1.stop(Math.min(dur, 0.09));

        const n2 = ctx.createBufferSource();
        n2.buffer = noise;
        const bp2 = ctx.createBiquadFilter();
        bp2.type = 'bandpass';
        bp2.frequency.value = 4200;
        bp2.Q.value = 0.65;
        const e2 = ctx.createGain();
        e2.gain.setValueAtTime(0.001, 0);
        e2.gain.linearRampToValueAtTime(wireAmp * 0.62, 0.012);
        e2.gain.exponentialRampToValueAtTime(0.0006, dur);
        n2.connect(bp2);
        bp2.connect(e2);
        e2.connect(ctx.destination);
        n2.start(0);
        n2.stop(dur + 0.01);
    };

    const [
        kick, snare, snare_ghost, hat_closed, hat_open, crash, ride,
        tom_high, tom_mid, tom_floor, stick, clap,
    ] = await Promise.all([
        // Kick: subgrave 55 Hz + golpe de maza 3.5 kHz + saturación cálida
        renderPiece(sampleRate, 0.36, 0.92, (ctx, noise) => {
            const sat = ctx.createWaveShaper();
            sat.curve = warmCurve;
            sat.connect(ctx.destination);

            const body = ctx.createOscillator();
            body.type = 'sine';
            body.frequency.setValueAtTime(148, 0);
            body.frequency.exponentialRampToValueAtTime(55, 0.068);
            body.frequency.exponentialRampToValueAtTime(48, 0.28);
            const bEnv = ctx.createGain();
            bEnv.gain.setValueAtTime(1.0, 0);
            bEnv.gain.exponentialRampToValueAtTime(0.0008, 0.34);
            body.connect(bEnv);
            bEnv.connect(sat);
            body.start(0);
            body.stop(0.35);

            const beater = ctx.createBufferSource();
            beater.buffer = noise;
            const bp = ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.value = 3500;
            bp.Q.value = 1.9;
            const kEnv = ctx.createGain();
            kEnv.gain.setValueAtTime(0.42, 0);
            kEnv.gain.exponentialRampToValueAtTime(0.001, 0.018);
            beater.connect(bp);
            bp.connect(kEnv);
            kEnv.connect(sat);
            beater.start(0);
            beater.stop(0.025);
        }),
        renderPiece(sampleRate, 0.28, 0.9, (ctx, noise) => buildSnare(ctx, noise, 0.26, 0.62, 0.72)),
        renderPiece(sampleRate, 0.13, 0.68, (ctx, noise) => buildSnare(ctx, noise, 0.12, 0.38, 0.45)),
        renderPiece(sampleRate, 0.075, 0.72, (ctx, noise) => buildMetalBed(ctx, noise, 0.065, 7600, 8200, 0.72)),
        renderPiece(sampleRate, 0.36, 0.78, (ctx, noise) => buildMetalBed(ctx, noise, 0.34, 7100, 7400, 0.76)),
        renderPiece(sampleRate, 1.40, 0.82, (ctx, noise) => buildMetalBed(ctx, noise, 1.36, 4300, 5600, 0.82)),
        renderPiece(sampleRate, 0.62, 0.75, (ctx, noise) => {
            buildMetalBed(ctx, noise, 0.58, 6200, 6800, 0.55);
            [2850, 4320].forEach((freq) => {
                const ping = ctx.createOscillator();
                ping.type = 'sine';
                ping.frequency.value = freq;
                const pg = ctx.createGain();
                pg.gain.setValueAtTime(0.18, 0);
                pg.gain.exponentialRampToValueAtTime(0.0006, 0.28);
                ping.connect(pg);
                pg.connect(ctx.destination);
                ping.start(0);
                ping.stop(0.3);
            });
        }),
        renderPiece(sampleRate, 0.26, 0.86, (ctx) => buildTom(ctx, 168, 106, 0.24)),
        renderPiece(sampleRate, 0.30, 0.86, (ctx) => buildTom(ctx, 126, 78, 0.28)),
        renderPiece(sampleRate, 0.38, 0.88, (ctx) => buildTom(ctx, 92, 54, 0.36)),
        // Baqueta de madera realista para count-in
        renderPiece(sampleRate, 0.05, 0.82, (ctx) => {
            [1850, 2950].forEach((freq, i) => {
                const osc = ctx.createOscillator();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, 0);
                osc.frequency.exponentialRampToValueAtTime(freq * 0.86, 0.032);
                const g = ctx.createGain();
                g.gain.setValueAtTime(i === 0 ? 0.62 : 0.38, 0);
                g.gain.exponentialRampToValueAtTime(0.0008, 0.038);
                osc.connect(g);
                g.connect(ctx.destination);
                osc.start(0);
                osc.stop(0.044);
            });
        }),
        // Clap de estudio (3 palmadas escalonadas)
        renderPiece(sampleRate, 0.20, 0.82, (ctx, noise) => {
            [0, 0.011, 0.022].forEach((offset, idx) => {
                const src = ctx.createBufferSource();
                src.buffer = noise;
                const bp = ctx.createBiquadFilter();
                bp.type = 'bandpass';
                bp.frequency.value = 1380;
                bp.Q.value = 1.25;
                const g = ctx.createGain();
                g.gain.setValueAtTime(0.0001, 0);
                g.gain.setValueAtTime(0.55, offset);
                g.gain.exponentialRampToValueAtTime(0.001, offset + (idx === 2 ? 0.14 : 0.025));
                src.connect(bp);
                bp.connect(g);
                g.connect(ctx.destination);
                src.start(offset);
                src.stop(offset + 0.17);
            });
        }),
    ]);

    return {
        kick, snare, snare_ghost, hat_closed, hat_open, crash, ride,
        tom_high, tom_mid, tom_floor, stick, clap,
    };
}

export class RhythmSynth {
    /**
     * Inicializa los buses estéreo de Batería, Bajo eléctrico (Precision/Jazz Bass),
     * Teclado estéreo y Guía Vocal/Melodía.
     *
     * @param {AudioContext} audioCtx Contexto Web Audio principal.
     * @param {import('./stems_mixer.js').StemsMixer} mixer Mezclador multicanal.
     */
    constructor(audioCtx, mixer) {
        this.ctx = audioCtx;
        this.noiseBuffer = createWhiteNoiseBuffer(audioCtx, 1.5);
        this.samples = {};
        this.activeOpenHat = null;

        // Bus principal de batería con compresión de pegada
        this.drumBus = audioCtx.createGain();
        this.drumBus.gain.value = 0.90;

        this.drumComp = audioCtx.createDynamicsCompressor();
        this.drumComp.threshold.value = -13;
        this.drumComp.knee.value = 8;
        this.drumComp.ratio.value = 3.2;
        this.drumComp.attack.value = 0.005;
        this.drumComp.release.value = 0.14;

        this.drumBus.connect(this.drumComp);
        this.drumComp.connect(mixer.getChannelNode('drums'));

        // Paneo estéreo individual por pieza del kit de batería
        this.kitPanners = {};
        const kitPanMap = {
            center: 0.0,
            hat: -0.25,
            ride: 0.25,
            crash: 0.18,
            tom_high: -0.28,
            tom_mid: 0.0,
            tom_floor: 0.30,
        };
        Object.entries(kitPanMap).forEach(([key, panVal]) => {
            const p = typeof audioCtx.createStereoPanner === 'function'
                ? audioCtx.createStereoPanner()
                : audioCtx.createGain();
            if ('pan' in p) p.pan.value = panVal;
            p.connect(this.drumBus);
            this.kitPanners[key] = p;
        });

        // Bus de bajo eléctrico (Precision/Jazz Bass) con cuerpo y compresión firme
        this.bassBus = audioCtx.createGain();
        this.bassBus.gain.value = 0.92;
        this.bassLowShelf = audioCtx.createBiquadFilter();
        this.bassLowShelf.type = 'lowshelf';
        this.bassLowShelf.frequency.value = 105;
        this.bassLowShelf.gain.value = 3.2;
        this.bassComp = audioCtx.createDynamicsCompressor();
        this.bassComp.threshold.value = -18;
        this.bassComp.ratio.value = 4.5;
        this.bassComp.attack.value = 0.006;
        this.bassComp.release.value = 0.12;
        this.bassBus.connect(this.bassLowShelf);
        this.bassLowShelf.connect(this.bassComp);
        this.bassComp.connect(mixer.getChannelNode('bass'));

        // Buses estéreo para teclado de apoyo (izquierda/derecha)
        this.otherOut = mixer.getChannelNode('other');
        this.keysPanLeft = typeof audioCtx.createStereoPanner === 'function' ? audioCtx.createStereoPanner() : audioCtx.createGain();
        this.keysPanRight = typeof audioCtx.createStereoPanner === 'function' ? audioCtx.createStereoPanner() : audioCtx.createGain();
        if ('pan' in this.keysPanLeft) this.keysPanLeft.pan.value = -0.30;
        if ('pan' in this.keysPanRight) this.keysPanRight.pan.value = 0.30;
        this.keysPanLeft.connect(this.otherOut);
        this.keysPanRight.connect(this.otherOut);

        // Bus de guía vocal / melodía con realce de presencia vocal (~1150 Hz)
        this.melodyOut = mixer.getChannelNode('melody');
        this.vocalFormant = audioCtx.createBiquadFilter();
        this.vocalFormant.type = 'peaking';
        this.vocalFormant.frequency.value = 1150;
        this.vocalFormant.Q.value = 1.1;
        this.vocalFormant.gain.value = 3.0;
        this.vocalFormant.connect(this.melodyOut);

        // Pre-renderizado asíncrono de los 12 buffers de batería al iniciar
        this.ready = this.initSamples();
    }

    /**
     * Inicializa y almacena en caché los samples de batería pre-renderizados.
     */
    async initSamples() {
        try {
            const sr = Math.min(48000, this.ctx.sampleRate || 44100);
            this.samples = await preRenderDrumKit(sr);
        } catch {
            this.samples = {};
        }
    }

    /**
     * Reproduce un sample pre-renderizado con paneo estéreo y control de ganancia.
     *
     * @param {string} sampleKey Clave del kit ('kick', 'snare', etc.).
     * @param {number} time Instante AudioContext.
     * @param {number} gain Nivel final (0..1.2).
     * @param {string} panKey Grupo de paneo del kit.
     * @param {number} playbackRate Variación sutil de afinación/velocidad.
     * @returns {{src: AudioBufferSourceNode, env: GainNode} | null}
     */
    playSample(sampleKey, time, gain = 0.8, panKey = 'center', playbackRate = 1.0) {
        const buf = this.samples[sampleKey];
        if (!buf) return null;

        const t = Math.max(this.ctx.currentTime, time);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = playbackRate;

        const env = this.ctx.createGain();
        env.gain.setValueAtTime(Math.max(0.001, gain), t);

        src.connect(env);
        env.connect(this.kitPanners[panKey] || this.kitPanners.center);
        src.start(t);
        return { src, env };
    }

    /**
     * Dispara un clic realista de baqueta de madera para la cuenta atrás de banda (Count-in).
     *
     * @param {number} time Instante AudioContext.
     * @param {boolean} accent True en el primer tiempo.
     */
    triggerStick(time, accent = false) {
        const t = Math.max(this.ctx.currentTime, time);
        const pitch = accent ? 1.12 : 0.96;
        const amp = accent ? 0.56 : 0.38;
        if (this.playSample('stick', t, amp, 'center', pitch)) {
            return;
        }
        this.triggerSubdivisionClick(t, accent ? 'downbeat' : 'beat');
    }

    /**
     * Dispara un clic de cuenta atrás o claqueta (alias compatible).
     *
     * @param {number} time Instante AudioContext.
     * @param {boolean} accent True en tiempo 1.
     */
    triggerClick(time, accent = false) {
        this.triggerStick(time, accent);
    }

    /**
     * Dispara una claqueta pedagógica de 3 niveles (tiempo 1, pulso negra y subdivisión corchea).
     *
     * @param {number} time Instante AudioContext.
     * @param {'downbeat'|'beat'|'sub'} kind Jerarquía métrica.
     */
    triggerSubdivisionClick(time, kind = 'beat') {
        const t = Math.max(this.ctx.currentTime, time);
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const freq = kind === 'downbeat' ? 1420 : (kind === 'beat' ? 960 : 680);
        const amp = kind === 'downbeat' ? 0.24 : (kind === 'beat' ? 0.15 : 0.085);

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(amp, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.036);
        osc.connect(gain);
        gain.connect(this.otherOut);
        osc.start(t);
        osc.stop(t + 0.042);
    }

    /**
     * Dispara el bombo de estudio (pre-renderizado 55 Hz + maza).
     *
     * @param {number} time Instante AudioContext.
     * @param {number} vel Velocidad (0.2..1.0).
     */
    triggerKick(time, vel = 1.0) {
        const t = Math.max(this.ctx.currentTime, time);
        if (this.playSample('kick', t, 0.88 * vel, 'center', 0.99 + Math.random() * 0.02)) {
            return;
        }
        const body = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        body.type = 'sine';
        body.frequency.setValueAtTime(145, t);
        body.frequency.exponentialRampToValueAtTime(52, t + 0.07);
        g.gain.setValueAtTime(0.75 * vel, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        body.connect(g);
        g.connect(this.kitPanners.center);
        body.start(t);
        body.stop(t + 0.26);
    }

    /**
     * Dispara la caja de estudio (normal o ghost note suave).
     *
     * @param {number} time Instante AudioContext.
     * @param {number} vel Velocidad (0.15..1.0).
     * @param {boolean} isGhost True para notas fantasma suaves.
     */
    triggerSnare(time, vel = 1.0, isGhost = false) {
        const t = Math.max(this.ctx.currentTime, time);
        const key = isGhost ? 'snare_ghost' : 'snare';
        const gain = isGhost ? 0.36 * vel : 0.72 * vel;
        if (this.playSample(key, t, gain, 'center', 0.985 + Math.random() * 0.03)) {
            return;
        }
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 2500;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(gain * 0.5, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.kitPanners.center);
        src.start(t);
        src.stop(t + 0.18);
    }

    /**
     * Dispara platos metálicos de estudio con paneo estéreo y choke real en Hi-Hat abierto.
     *
     * @param {number} time Instante AudioContext.
     * @param {'hat_closed'|'hat_open'|'crash'|'ride'} type Tipo de plato.
     * @param {number} vel Velocidad (0.2..1.0).
     */
    triggerCymbal(time, type = 'hat_closed', vel = 0.7) {
        const t = Math.max(this.ctx.currentTime, time);

        // Choke real: el Hi-Hat cerrado corta inmediatamente la cola del abierto
        if (type === 'hat_closed' && this.activeOpenHat) {
            try {
                const { src, env } = this.activeOpenHat;
                env.gain.cancelScheduledValues(t);
                env.gain.setValueAtTime(Math.max(0.001, env.gain.value || 0.2), t);
                env.gain.linearRampToValueAtTime(0.0005, t + 0.014);
                src.stop(t + 0.02);
            } catch {}
            this.activeOpenHat = null;
        }

        const panKey = type === 'ride' ? 'ride' : (type === 'crash' ? 'crash' : 'hat');
        const baseGain = type === 'crash' ? 0.42 : (type === 'ride' ? 0.30 : (type === 'hat_open' ? 0.28 : 0.26));
        const played = this.playSample(type, t, baseGain * vel, panKey, 0.99 + Math.random() * 0.02);
        if (played && type === 'hat_open') {
            this.activeOpenHat = played;
        }
        if (played) return;

        // Respaldo inmediato si los samples aún se están renderizando
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = type === 'crash' ? 4200 : 7200;
        const env = this.ctx.createGain();
        const dur = type === 'crash' ? 0.95 : (type === 'hat_open' ? 0.28 : 0.055);
        env.gain.setValueAtTime(0.14 * vel, t);
        env.gain.exponentialRampToValueAtTime(0.0008, t + dur);
        src.connect(hp);
        hp.connect(env);
        env.connect(this.kitPanners[panKey]);
        src.start(t);
        src.stop(t + dur + 0.02);
    }

    /**
     * Dispara un Tom acústico estéreo (Agudo / Medio / Base).
     *
     * @param {number} time Instante AudioContext.
     * @param {number} pitchHz Frecuencia orientativa (>135 agudo, 100..135 medio, <100 base).
     * @param {number} vel Velocidad (0.2..1.0).
     */
    triggerTom(time, pitchHz = 92, vel = 0.85) {
        const t = Math.max(this.ctx.currentTime, time);
        const key = pitchHz >= 135 ? 'tom_high' : (pitchHz >= 100 ? 'tom_mid' : 'tom_floor');
        const panKey = key;
        if (this.playSample(key, t, 0.68 * vel, panKey, 1.0)) {
            return;
        }
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(pitchHz, t);
        osc.frequency.exponentialRampToValueAtTime(pitchHz * 0.56, t + 0.16);
        g.gain.setValueAtTime(0.45 * vel, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        osc.connect(g);
        g.connect(this.kitPanners[panKey]);
        osc.start(t);
        osc.stop(t + 0.26);
    }

    /**
     * Dispara palma múltiple de estudio (Clap).
     *
     * @param {number} time Instante AudioContext.
     * @param {number} vel Velocidad.
     */
    triggerClap(time, vel = 0.9) {
        const t = Math.max(this.ctx.currentTime, time);
        if (this.playSample('clap', t, 0.65 * vel, 'center', 1.0)) {
            return;
        }
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1350;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.28 * vel, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.kitPanners.center);
        src.start(t);
        src.stop(t + 0.16);
    }

    /**
     * Planifica un compás completo de batería con dinámica por sección, ±4ms humano y fills musicales.
     *
     * @param {string} style Estilo de groove.
     * @param {number} barStartTime Tiempo AudioContext exacto del pulso 1.
     * @param {number} beatSec Duración de un pulso en segundos.
     * @param {number} beatsPerBar Pulsos por compás.
     * @param {{energy?: number, isPreChorus?: boolean, isChorus?: boolean, crash?: boolean, fill?: boolean}} meta Metadatos.
     */
    scheduleBarGroove(style, barStartTime, beatSec, beatsPerBar, meta = {}) {
        const energy = Math.max(0.35, Math.min(1.0, meta.energy ?? 0.8));
        const isChorus = Boolean(meta.isChorus || energy >= 0.90);
        const isPreChorus = Boolean(meta.isPreChorus || (!isChorus && energy >= 0.74));
        const dyn = isChorus ? 1.0 : (isPreChorus ? 0.84 : 0.70);
        const safeStart = Math.max(this.ctx.currentTime + 0.004, barStartTime);

        // Micro-timing humano ±4ms SOLO en notas secundarias (tiempo 1 siempre clavado)
        const humanOffset = () => (Math.random() - 0.5) * 0.008;

        if (meta.crash || isChorus && meta.bar === 1) {
            this.triggerCymbal(safeStart, 'crash', Math.min(1.0, 0.58 + energy * 0.42));
        }

        if (style === 'we_will_rock_you') {
            this.triggerKick(safeStart, 1.0 * dyn);
            this.triggerTom(safeStart, 82, 0.78 * dyn);
            this.triggerKick(safeStart + beatSec * 0.5 + humanOffset(), 0.88 * dyn);
            this.triggerTom(safeStart + beatSec * 0.5 + humanOffset(), 82, 0.70 * dyn);
            this.triggerClap(safeStart + beatSec * 1.0 + humanOffset(), 0.98 * dyn);
            this.triggerSnare(safeStart + beatSec * 1.0 + humanOffset(), 0.42 * dyn);
            this.triggerKick(safeStart + beatSec * 2.0 + humanOffset(), 1.0 * dyn);
            this.triggerTom(safeStart + beatSec * 2.0 + humanOffset(), 82, 0.78 * dyn);
            this.triggerKick(safeStart + beatSec * 2.5 + humanOffset(), 0.88 * dyn);
            this.triggerTom(safeStart + beatSec * 2.5 + humanOffset(), 82, 0.70 * dyn);
            this.triggerClap(safeStart + beatSec * 3.0 + humanOffset(), 0.98 * dyn);
            this.triggerSnare(safeStart + beatSec * 3.0 + humanOffset(), 0.42 * dyn);
            return;
        }

        if (style === 'seven_nation_stomp') {
            for (let b = 0; b < beatsPerBar; b++) {
                const bt = safeStart + b * beatSec + (b === 0 ? 0 : humanOffset());
                this.triggerKick(bt, 0.96 * dyn);
                if (!isChorus && energy < 0.75) {
                    this.triggerTom(bt, 86, 0.58 * dyn);
                } else {
                    if (b === 1 || b === 3) this.triggerSnare(bt, 0.94 * dyn);
                    this.triggerCymbal(bt, isChorus ? 'hat_open' : 'hat_closed', 0.68 * dyn);
                    this.triggerCymbal(bt + beatSec * 0.5 + humanOffset(), 'hat_closed', 0.42 * dyn);
                }
            }
            if (meta.fill) {
                this.triggerSnare(safeStart + beatSec * 3.25 + humanOffset(), 0.72 * dyn);
                this.triggerTom(safeStart + beatSec * 3.5 + humanOffset(), 150, 0.82 * dyn);
                this.triggerTom(safeStart + beatSec * 3.75 + humanOffset(), 86, 0.88 * dyn);
            }
            return;
        }

        // Compás ternario 6/8 (balada rock)
        if (beatsPerBar === 6) {
            this.triggerKick(safeStart, 0.96 * dyn);
            this.triggerSnare(safeStart + beatSec * 3 + humanOffset(), 0.88 * dyn);
            if (!isChorus) {
                this.triggerSnare(safeStart + beatSec * 5.5 + humanOffset(), 0.45 * dyn, true);
            }
            for (let b = 0; b < 6; b++) {
                const bt = safeStart + b * beatSec + (b === 0 ? 0 : humanOffset());
                const accent = b === 0 || b === 3 ? 0.76 : 0.44;
                this.triggerCymbal(bt, isChorus ? 'ride' : 'hat_closed', accent * dyn);
            }
            return;
        }

        // Compás irregular 7/8 (2 + 2 + 3)
        if (style === 'math_7_8' || beatsPerBar === 7) {
            this.triggerKick(safeStart, 0.95 * dyn);
            this.triggerSnare(safeStart + beatSec * 2 + humanOffset(), 0.88 * dyn);
            this.triggerKick(safeStart + beatSec * 4 + humanOffset(), 0.92 * dyn);
            this.triggerSnare(safeStart + beatSec * 6 + humanOffset(), 0.86 * dyn);
            for (let b = 0; b < 7; b++) {
                const accent = (b === 0 || b === 2 || b === 4) ? 0.76 : 0.44;
                this.triggerCymbal(safeStart + b * beatSec + (b === 0 ? 0 : humanOffset()), b === 0 || isChorus ? 'ride' : 'hat_closed', accent * dyn);
            }
            return;
        }

        if (style === 'stoner_halftime') {
            this.triggerKick(safeStart, 1.0 * dyn);
            this.triggerKick(safeStart + beatSec * 1.5 + humanOffset(), 0.85 * dyn);
            this.triggerSnare(safeStart + beatSec * 2.0 + humanOffset(), 1.0 * dyn);
            this.triggerKick(safeStart + beatSec * 2.5 + humanOffset(), 0.80 * dyn);
            for (let step = 0; step < beatsPerBar * 2; step++) {
                const isQuarter = step % 2 === 0;
                const cym = isChorus && isQuarter ? 'hat_open' : 'hat_closed';
                this.triggerCymbal(safeStart + step * beatSec * 0.5 + (step === 0 ? 0 : humanOffset()), cym, (isQuarter ? 0.70 : 0.38) * dyn);
            }
        } else if (style === 'indie_disco_4x4') {
            for (let b = 0; b < beatsPerBar; b++) {
                const bt = safeStart + b * beatSec + (b === 0 ? 0 : humanOffset());
                this.triggerKick(bt, 0.94 * dyn);
                if (b === 1 || b === 3) this.triggerSnare(bt, 0.92 * dyn);
                this.triggerCymbal(bt, 'hat_closed', 0.70 * dyn);
                this.triggerCymbal(bt + beatSec * 0.5 + humanOffset(), isChorus || isPreChorus ? 'hat_open' : 'hat_closed', 0.58 * dyn);
            }
        } else {
            // Grooves rock_straight, hard_rock_pocket, grunge_heavy, britpop_shuffle, indie_driving_8th
            this.triggerKick(safeStart, 0.98 * dyn);
            this.triggerSnare(safeStart + beatSec * 1.0 + humanOffset(), 0.92 * dyn);
            this.triggerKick(safeStart + beatSec * 1.5 + humanOffset(), 0.72 * dyn);
            this.triggerKick(safeStart + beatSec * 2.0 + humanOffset(), 0.90 * dyn);
            this.triggerKick(safeStart + beatSec * 2.5 + humanOffset(), (style === 'grunge_heavy' ? 0.86 : 0.64) * dyn);
            this.triggerSnare(safeStart + beatSec * 3.0 + humanOffset(), 0.95 * dyn);

            // Ghost notes sutiles en estrofa para toque humano
            if (!isChorus && !meta.fill) {
                this.triggerSnare(safeStart + beatSec * 1.75 + humanOffset(), 0.42 * dyn, true);
                this.triggerSnare(safeStart + beatSec * 3.75 + humanOffset(), 0.48 * dyn, true);
            }

            const mainCymbal = isChorus ? 'ride' : 'hat_closed';
            for (let step = 0; step < beatsPerBar * 2; step++) {
                const isQuarter = step % 2 === 0;
                const vel = (isQuarter ? 0.74 : 0.42) * dyn;
                const cym = isChorus && step === 0 ? 'ride' : mainCymbal;
                this.triggerCymbal(safeStart + step * beatSec * 0.5 + (step === 0 ? 0 : humanOffset()), cym, vel);
            }
        }

        // Redobles musicales al final de frase (4/8 compases) o cambio de sección
        if (meta.fill) {
            if (isPreChorus) {
                this.triggerSnare(safeStart + beatSec * 3.0 + humanOffset(), 0.84);
                this.triggerSnare(safeStart + beatSec * 3.25 + humanOffset(), 0.88);
                this.triggerTom(safeStart + beatSec * 3.5 + humanOffset(), 158, 0.86);
                this.triggerTom(safeStart + beatSec * 3.75 + humanOffset(), 86, 0.94);
            } else {
                this.triggerSnare(safeStart + beatSec * 3.0 + humanOffset(), 0.78 * dyn);
                this.triggerTom(safeStart + beatSec * 3.25 + humanOffset(), 158, 0.80 * dyn);
                this.triggerTom(safeStart + beatSec * 3.5 + humanOffset(), 118, 0.84 * dyn);
                this.triggerTom(safeStart + beatSec * 3.75 + humanOffset(), 86, 0.88 * dyn);
            }
        }
    }

    /**
     * Dispara una nota de bajo eléctrico (modelo Precision/Jazz Bass):
     * ataque de púa/dedo en 15ms, filtro paso-bajo dinámico, notas muertas y glissando (slide).
     *
     * @param {number} midi Nota MIDI del bajo.
     * @param {number} time Instante AudioContext.
     * @param {number} durationSec Duración en segundos.
     * @param {{muted?: boolean, slideFromMidi?: number, energy?: number}} opts Articulación expresiva.
     */
    triggerBass(midi, time, durationSec, opts = {}) {
        const t = Math.max(this.ctx.currentTime, time);
        const bassMidi = midi > 45 ? midi - 12 : midi;
        const freq = midiToFreq(bassMidi);
        const isMuted = Boolean(opts.muted);
        const energy = opts.energy ?? 0.85;
        const dynGain = 0.72 + Math.min(1, energy) * 0.28;
        const dur = isMuted ? 0.065 : Math.max(0.10, durationSec);

        const body = this.ctx.createOscillator();
        const grit = this.ctx.createOscillator();
        body.type = 'triangle';
        grit.type = 'sawtooth';

        if (opts.slideFromMidi && !isMuted) {
            const fromMidi = opts.slideFromMidi > 45 ? opts.slideFromMidi - 12 : opts.slideFromMidi;
            const fromFreq = midiToFreq(fromMidi);
            body.frequency.setValueAtTime(fromFreq, t);
            body.frequency.exponentialRampToValueAtTime(freq, t + 0.055);
            grit.frequency.setValueAtTime(fromFreq, t);
            grit.frequency.exponentialRampToValueAtTime(freq, t + 0.055);
        } else {
            body.frequency.setValueAtTime(freq, t);
            grit.frequency.setValueAtTime(freq, t);
        }

        const gritGain = this.ctx.createGain();
        gritGain.gain.value = isMuted ? 0.12 : 0.30;

        // Filtro dinámico Precision/Jazz: abre en el ataque (1900 Hz) y cierra rápido (320 Hz)
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.Q.value = 1.6;
        lp.frequency.setValueAtTime(isMuted ? 950 : 1900, t);
        lp.frequency.exponentialRampToValueAtTime(isMuted ? 220 : 320, t + (isMuted ? 0.045 : 0.11));

        // Transitorio de ataque de púa/dedo en los primeros 15ms
        const attackNoise = this.ctx.createBufferSource();
        attackNoise.buffer = this.noiseBuffer;
        const attackBp = this.ctx.createBiquadFilter();
        attackBp.type = 'bandpass';
        attackBp.frequency.value = isMuted ? 750 : 1200;
        attackBp.Q.value = 1.4;
        const attackEnv = this.ctx.createGain();
        attackEnv.gain.setValueAtTime((isMuted ? 0.34 : 0.22) * dynGain, t);
        attackEnv.gain.exponentialRampToValueAtTime(0.001, t + 0.015);

        const env = this.ctx.createGain();
        const peak = (isMuted ? 0.36 : 0.56) * dynGain;
        env.gain.setValueAtTime(0.001, t);
        env.gain.linearRampToValueAtTime(peak, t + 0.006);
        env.gain.setTargetAtTime(0.001, t + Math.max(0.025, dur - (isMuted ? 0.02 : 0.045)), isMuted ? 0.015 : 0.032);

        body.connect(lp);
        grit.connect(gritGain);
        gritGain.connect(lp);
        attackNoise.connect(attackBp);
        attackBp.connect(attackEnv);
        attackEnv.connect(env);
        lp.connect(env);
        env.connect(this.bassBus);

        body.start(t);
        grit.start(t);
        attackNoise.start(t);
        const stopAt = t + dur + 0.08;
        body.stop(stopAt);
        grit.stop(stopAt);
        attackNoise.stop(t + 0.022);
    }

    /**
     * Dispara una nota expresiva de Guía Vocal / Melodía Guía en el canal 'melody'.
     *
     * @param {number} midi Nota MIDI melódica.
     * @param {number} time Instante AudioContext.
     * @param {number} durationSec Duración en segundos.
     * @param {number} level Nivel de amplitud (0..0.5).
     */
    triggerGuideMelody(midi, time, durationSec, level = 0.22) {
        const t = Math.max(this.ctx.currentTime, time);
        const dur = Math.max(0.14, durationSec);
        const freq = midiToFreq(midi);

        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        osc1.type = 'triangle';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(freq, t);
        osc2.frequency.setValueAtTime(freq, t);
        osc2.detune.setValueAtTime(4, t);

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(2400, t);

        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0008, t);
        env.gain.linearRampToValueAtTime(level, t + 0.025);
        env.gain.setTargetAtTime(0.0008, t + Math.max(0.06, dur - 0.06), 0.045);

        if (dur >= 0.85) {
            const vib = this.ctx.createOscillator();
            const vibG = this.ctx.createGain();
            vib.frequency.setValueAtTime(5.2, t + 0.12);
            vibG.gain.setValueAtTime(0, t);
            vibG.gain.linearRampToValueAtTime(10, t + 0.22);
            vib.connect(vibG);
            vibG.connect(osc1.detune);
            vibG.connect(osc2.detune);
            vib.start(t);
            vib.stop(t + dur + 0.1);
        }

        osc1.connect(lp);
        osc2.connect(lp);
        lp.connect(env);
        env.connect(this.vocalFormant);

        osc1.start(t);
        osc2.start(t);
        osc1.stop(t + dur + 0.12);
        osc2.stop(t + dur + 0.12);
    }

    /**
     * Dispara un colchón cálido de teclado/órgano repartido en estéreo (-0.30 / +0.30).
     *
     * @param {number[]} midis Notas MIDI del acorde.
     * @param {number} time Instante de inicio.
     * @param {number} durationSec Duración en segundos.
     * @param {number} level Nivel de mezcla.
     */
    triggerKeysChord(midis, time, durationSec, level = 0.12) {
        const t = Math.max(this.ctx.currentTime, time);
        const dur = Math.max(0.28, durationSec);
        const notes = midis || [];

        const filterL = this.ctx.createBiquadFilter();
        const filterR = this.ctx.createBiquadFilter();
        filterL.type = 'lowpass';
        filterR.type = 'lowpass';
        filterL.frequency.value = 1420;
        filterR.frequency.value = 1420;

        const envL = this.ctx.createGain();
        const envR = this.ctx.createGain();
        [envL, envR].forEach((env) => {
            env.gain.setValueAtTime(0.001, t);
            env.gain.linearRampToValueAtTime(level, t + 0.045);
            env.gain.setTargetAtTime(0.001, t + Math.max(0.08, dur - 0.11), 0.085);
        });

        filterL.connect(envL);
        filterR.connect(envR);
        envL.connect(this.keysPanLeft);
        envR.connect(this.keysPanRight);

        notes.forEach((m, idx) => {
            const osc = this.ctx.createOscillator();
            osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(midiToFreq(m), t);
            osc.detune.setValueAtTime(idx % 2 === 0 ? -3 : 3, t);
            osc.connect(idx % 2 === 0 ? filterL : filterR);
            osc.start(t);
            osc.stop(t + dur + 0.14);
        });
    }
}
