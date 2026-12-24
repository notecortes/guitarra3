/**
 * Motor rítmico y armónico de estudio:
 * Batería acústica filtrada sin osciladores estridentes (platos por ruido espectral modelado),
 * sala real de batería, bajo eléctrico limpio y teclado de acompañamiento.
 */

import { midiToFreq } from '../config/tunings.js';

/**
 * Crea una respuesta al impulso corta tipo sala de batería (0.38s) para cohesión natural.
 *
 * @param {AudioContext} ctx Contexto Web Audio.
 * @returns {AudioBuffer}
 */
function createDrumRoomImpulse(ctx) {
    const length = Math.floor(ctx.sampleRate * 0.38);
    const buf = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
        const data = buf.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < length; i++) {
            const env = Math.pow(1 - i / length, 3.2);
            lp = lp * 0.6 + (Math.random() * 2 - 1) * 0.4;
            data[i] = lp * env;
        }
    }
    return buf;
}

export class RhythmSynth {
    /**
     * Inicializa los buses de Batería, Bajo eléctrico y Teclado/Guía.
     *
     * @param {AudioContext} audioCtx Contexto Web Audio principal.
     * @param {import('./stems_mixer.js').StemsMixer} mixer Mezclador multicanal.
     */
    constructor(audioCtx, mixer) {
        this.ctx = audioCtx;
        this.noiseBuffer = this.createNoiseBuffer();

        this.drumBus = audioCtx.createGain();
        this.drumBus.gain.value = 0.85;

        this.drumComp = audioCtx.createDynamicsCompressor();
        this.drumComp.threshold.value = -14;
        this.drumComp.ratio.value = 3.2;
        this.drumComp.attack.value = 0.005;
        this.drumComp.release.value = 0.14;

        this.drumRoomSend = audioCtx.createGain();
        this.drumRoomSend.gain.value = 0.18;
        this.drumRoomConv = audioCtx.createConvolver();
        this.drumRoomConv.buffer = createDrumRoomImpulse(audioCtx);

        this.drumBus.connect(this.drumComp);
        this.drumComp.connect(mixer.getChannelNode('drums'));
        this.drumBus.connect(this.drumRoomSend);
        this.drumRoomSend.connect(this.drumRoomConv);
        this.drumRoomConv.connect(mixer.getChannelNode('drums'));

        // Bus de bajo eléctrico cálido con control de subgraves
        this.bassBus = audioCtx.createGain();
        this.bassLowShelf = audioCtx.createBiquadFilter();
        this.bassLowShelf.type = 'lowshelf';
        this.bassLowShelf.frequency.value = 110;
        this.bassLowShelf.gain.value = 3.5;
        this.bassComp = audioCtx.createDynamicsCompressor();
        this.bassComp.threshold.value = -16;
        this.bassComp.ratio.value = 4;
        this.bassBus.connect(this.bassLowShelf);
        this.bassLowShelf.connect(this.bassComp);
        this.bassComp.connect(mixer.getChannelNode('bass'));

        this.otherOut = mixer.getChannelNode('other');
    }

    /**
     * Genera un buffer de ruido blanco largo para caja, platos y pandereta.
     *
     * @returns {AudioBuffer}
     */
    createNoiseBuffer() {
        const length = Math.floor(this.ctx.sampleRate * 1.5);
        const buf = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < length; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        return buf;
    }

    /**
     * Dispara un clic suave de baqueta para la cuenta atrás (Count-in).
     *
     * @param {number} time Instante en AudioContext.
     * @param {boolean} accent True en tiempo 1.
     */
    triggerClick(time, accent = false) {
        this.triggerSubdivisionClick(time, accent ? 'downbeat' : 'beat');
    }

    /**
     * Dispara una claqueta pedagógica de estudio con 3 niveles claros (tiempo 1, pulso negra y subdivisión corchea).
     *
     * @param {number} time Instante exacto en AudioContext.
     * @param {'downbeat'|'beat'|'sub'} kind Jerarquía métrica del pulso.
     */
    triggerSubdivisionClick(time, kind = 'beat') {
        const t = Math.max(this.ctx.currentTime, time);
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const freq = kind === 'downbeat' ? 1420 : (kind === 'beat' ? 960 : 680);
        const amp = kind === 'downbeat' ? 0.27 : (kind === 'beat' ? 0.17 : 0.095);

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
     * Dispara un bombo acústico seco y profundo con golpe de maza definido.
     *
     * @param {number} time Instante exacto.
     * @param {number} vel Velocidad (0.3..1.0).
     */
    triggerKick(time, vel = 1.0) {
        const t = Math.max(this.ctx.currentTime, time);
        const body = this.ctx.createOscillator();
        const bodyGain = this.ctx.createGain();
        body.type = 'sine';
        body.frequency.setValueAtTime(145, t);
        body.frequency.exponentialRampToValueAtTime(48, t + 0.07);

        bodyGain.gain.setValueAtTime(0.78 * vel, t);
        bodyGain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        body.connect(bodyGain);
        bodyGain.connect(this.drumBus);
        body.start(t);
        body.stop(t + 0.26);

        const click = this.ctx.createBufferSource();
        click.buffer = this.noiseBuffer;
        const clickBp = this.ctx.createBiquadFilter();
        clickBp.type = 'bandpass';
        clickBp.frequency.value = 2400;
        clickBp.Q.value = 1.8;
        const clickGain = this.ctx.createGain();
        clickGain.gain.setValueAtTime(0.22 * vel, t);
        clickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.015);
        click.connect(clickBp);
        clickBp.connect(clickGain);
        clickGain.connect(this.drumBus);
        click.start(t);
        click.stop(t + 0.02);
    }

    /**
     * Dispara una caja acústica equilibrada con cuerpo y bordonera sin estridencias.
     *
     * @param {number} time Instante exacto.
     * @param {number} vel Velocidad (0.2..1.0).
     */
    triggerSnare(time, vel = 1.0) {
        const t = Math.max(this.ctx.currentTime, time);

        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const wireBp = this.ctx.createBiquadFilter();
        wireBp.type = 'bandpass';
        wireBp.frequency.value = 2500;
        wireBp.Q.value = 0.75;
        const wireGain = this.ctx.createGain();
        wireGain.gain.setValueAtTime(0.42 * vel, t);
        wireGain.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
        noise.connect(wireBp);
        wireBp.connect(wireGain);
        wireGain.connect(this.drumBus);
        noise.start(t);
        noise.stop(t + 0.21);

        const shell = this.ctx.createOscillator();
        const shellGain = this.ctx.createGain();
        shell.type = 'triangle';
        shell.frequency.setValueAtTime(188, t);
        shell.frequency.exponentialRampToValueAtTime(118, t + 0.08);
        shellGain.gain.setValueAtTime(0.32 * vel, t);
        shellGain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
        shell.connect(shellGain);
        shellGain.connect(this.drumBus);
        shell.start(t);
        shell.stop(t + 0.12);
    }

    /**
     * Dispara platos realistas por ruido espectral multi-banda (evita zumbido de ondas cuadradas).
     *
     * @param {number} time Instante exacto.
     * @param {'hat_closed'|'hat_open'|'crash'|'ride'} type Tipo de plato.
     * @param {number} vel Intensidad (0..1).
     */
    triggerCymbal(time, type = 'hat_closed', vel = 0.7) {
        const t = Math.max(this.ctx.currentTime, time);
        const dur = type === 'crash' ? 1.15 : (type === 'hat_open' ? 0.30 : (type === 'ride' ? 0.42 : 0.055));

        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = type === 'crash' ? 4200 : (type === 'ride' ? 5000 : 7200);

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = type === 'ride' ? 9500 : 12000;

        const level = (type === 'crash' ? 0.22 : (type === 'ride' ? 0.14 : 0.15)) * vel;
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(level, t);
        env.gain.exponentialRampToValueAtTime(0.0008, t + dur);

        src.connect(hp);
        hp.connect(lp);
        lp.connect(env);
        env.connect(this.drumBus);

        src.start(t);
        src.stop(t + dur + 0.02);
    }

    /**
     * Dispara un Tom acústico (Rack o Floor Tom).
     *
     * @param {number} time Instante exacto.
     * @param {number} pitchHz Frecuencia inicial.
     * @param {number} vel Intensidad.
     */
    triggerTom(time, pitchHz = 92, vel = 0.85) {
        const t = Math.max(this.ctx.currentTime, time);
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(pitchHz, t);
        osc.frequency.exponentialRampToValueAtTime(pitchHz * 0.56, t + 0.16);
        g.gain.setValueAtTime(0.50 * vel, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        osc.connect(g);
        g.connect(this.drumBus);
        osc.start(t);
        osc.stop(t + 0.27);
    }

    /**
     * Dispara palma múltiple (Clap).
     *
     * @param {number} time Instante exacto.
     * @param {number} vel Intensidad.
     */
    triggerClap(time, vel = 0.9) {
        const t = Math.max(this.ctx.currentTime, time);
        [0, 0.011, 0.022].forEach((offset, idx) => {
            const src = this.ctx.createBufferSource();
            src.buffer = this.noiseBuffer;
            const bp = this.ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.value = 1350;
            bp.Q.value = 1.2;
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.26 * vel, t + offset);
            g.gain.exponentialRampToValueAtTime(0.001, t + offset + (idx === 2 ? 0.14 : 0.025));
            src.connect(bp);
            bp.connect(g);
            g.connect(this.drumBus);
            src.start(t + offset);
            src.stop(t + offset + 0.16);
        });
    }

    /**
     * Planifica un compás completo de batería con grooving humano y redobles.
     *
     * @param {string} style Estilo de groove.
     * @param {number} barStartTime Tiempo AudioContext del inicio del compás.
     * @param {number} beatSec Duración de un pulso en segundos.
     * @param {number} beatsPerBar Tiempos por compás.
     * @param {{energy?: number, crash?: boolean, fill?: boolean}} meta Metadatos de sección.
     */
    scheduleBarGroove(style, barStartTime, beatSec, beatsPerBar, meta = {}) {
        const energy = meta.energy ?? 0.8;
        const safeStart = Math.max(this.ctx.currentTime + 0.004, barStartTime);
        // Micro-variación solo en subdivisiones para mantener el tiempo 1 bloqueado al reloj maestro
        const grooveOffset = () => (Math.random() - 0.5) * 0.002;

        if (meta.crash) {
            this.triggerCymbal(safeStart, 'crash', Math.min(1, 0.55 + energy * 0.4));
        }

        if (style === 'we_will_rock_you') {
            this.triggerKick(safeStart, 1.0);
            this.triggerTom(safeStart, 82, 0.8);
            this.triggerKick(safeStart + beatSec * 0.5, 0.9);
            this.triggerTom(safeStart + beatSec * 0.5, 82, 0.72);
            this.triggerClap(safeStart + beatSec * 1.0, 1.0);
            this.triggerSnare(safeStart + beatSec * 1.0, 0.45);
            this.triggerKick(safeStart + beatSec * 2.0, 1.0);
            this.triggerTom(safeStart + beatSec * 2.0, 82, 0.8);
            this.triggerKick(safeStart + beatSec * 2.5, 0.9);
            this.triggerTom(safeStart + beatSec * 2.5, 82, 0.72);
            this.triggerClap(safeStart + beatSec * 3.0, 1.0);
            this.triggerSnare(safeStart + beatSec * 3.0, 0.45);
            return;
        }

        if (style === 'seven_nation_stomp') {
            for (let b = 0; b < beatsPerBar; b++) {
                const bt = safeStart + b * beatSec + (b === 0 ? 0 : grooveOffset());
                this.triggerKick(bt, 0.95);
                if (energy < 0.75) {
                    this.triggerTom(bt, 88, 0.62);
                } else {
                    if (b === 1 || b === 3) this.triggerSnare(bt, 0.92);
                    this.triggerCymbal(bt, 'hat_open', 0.52);
                    this.triggerCymbal(bt + beatSec * 0.5, 'hat_closed', 0.42);
                }
            }
            if (meta.fill) {
                this.triggerSnare(safeStart + beatSec * 3.5, 0.78);
                this.triggerTom(safeStart + beatSec * 3.75, 130, 0.82);
            }
            return;
        }

        if (style === 'stoner_halftime') {
            this.triggerKick(safeStart, 1.0);
            this.triggerKick(safeStart + beatSec * 1.5, 0.85);
            this.triggerSnare(safeStart + beatSec * 2.0, 1.0);
            this.triggerKick(safeStart + beatSec * 2.5, 0.8);
            for (let step = 0; step < beatsPerBar * 2; step++) {
                this.triggerCymbal(safeStart + step * beatSec * 0.5 + grooveOffset(), step % 2 === 0 ? 'hat_closed' : 'hat_open', 0.42);
            }
            return;
        }

        if (style === 'math_7_8' || beatsPerBar === 7) {
            this.triggerKick(safeStart, 0.95);
            this.triggerSnare(safeStart + beatSec * 2, 0.9);
            this.triggerKick(safeStart + beatSec * 4, 0.9);
            this.triggerSnare(safeStart + beatSec * 6, 0.85);
            for (let b = 0; b < 7; b++) {
                this.triggerCymbal(safeStart + b * beatSec + (b === 0 ? 0 : grooveOffset()), b === 0 ? 'ride' : 'hat_closed', 0.6);
            }
            return;
        }

        if (style === 'indie_disco_4x4') {
            for (let b = 0; b < beatsPerBar; b++) {
                const bt = safeStart + b * beatSec + (b === 0 ? 0 : grooveOffset());
                this.triggerKick(bt, 0.9);
                if (b === 1 || b === 3) this.triggerSnare(bt, 0.9);
                this.triggerCymbal(bt, 'hat_closed', 0.48);
                this.triggerCymbal(bt + beatSec * 0.5, energy >= 0.85 ? 'hat_open' : 'hat_closed', 0.6);
            }
        } else {
            this.triggerKick(safeStart, 0.95);
            this.triggerSnare(safeStart + beatSec * 1.0 + grooveOffset(), 0.9);
            this.triggerKick(safeStart + beatSec * 1.5 + grooveOffset(), 0.72);
            this.triggerKick(safeStart + beatSec * 2.0 + grooveOffset(), 0.9);
            this.triggerKick(safeStart + beatSec * 2.5 + grooveOffset(), style === 'grunge_heavy' ? 0.84 : 0.62);
            this.triggerSnare(safeStart + beatSec * 3.0 + grooveOffset(), 0.92);

            const cymbal = energy >= 0.92 ? 'ride' : 'hat_closed';
            for (let step = 0; step < beatsPerBar * 2; step++) {
                const vel = step % 2 === 0 ? 0.65 : 0.42;
                this.triggerCymbal(safeStart + step * beatSec * 0.5 + (step === 0 ? 0 : grooveOffset()), cymbal, vel);
            }
        }

        if (meta.fill) {
            this.triggerSnare(safeStart + beatSec * 3.25, 0.72);
            this.triggerTom(safeStart + beatSec * 3.5, 138, 0.8);
            this.triggerTom(safeStart + beatSec * 3.75, 92, 0.86);
        }
    }

    /**
     * Dispara una nota de bajo eléctrico cálido y limpio en fundamental exacta (sin mezcla octavada artificial).
     *
     * @param {number} midi Nota MIDI del bajo.
     * @param {number} time Instante AudioContext.
     * @param {number} durationSec Duración en segundos.
     */
    triggerBass(midi, time, durationSec) {
        const t = Math.max(this.ctx.currentTime, time);
        const bassMidi = midi > 45 ? midi - 12 : midi;
        const freq = midiToFreq(bassMidi);

        const sub = this.ctx.createOscillator();
        const body = this.ctx.createOscillator();
        sub.type = 'sine';
        body.type = 'triangle';
        sub.frequency.setValueAtTime(freq, t);
        body.frequency.setValueAtTime(freq, t);

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.Q.value = 1.2;
        lp.frequency.setValueAtTime(920, t);
        lp.frequency.exponentialRampToValueAtTime(240, t + Math.min(0.14, durationSec));

        const subGain = this.ctx.createGain();
        subGain.gain.value = 0.55;
        const bodyGain = this.ctx.createGain();
        bodyGain.gain.value = 0.45;

        const env = this.ctx.createGain();
        const dur = Math.max(0.12, durationSec);
        env.gain.setValueAtTime(0.001, t);
        env.gain.linearRampToValueAtTime(0.62, t + 0.008);
        env.gain.setTargetAtTime(0.001, t + Math.max(0.05, dur - 0.04), 0.035);

        sub.connect(subGain);
        body.connect(lp);
        lp.connect(bodyGain);
        subGain.connect(env);
        bodyGain.connect(env);
        env.connect(this.bassBus);

        sub.start(t);
        body.start(t);
        sub.stop(t + dur + 0.07);
        body.stop(t + dur + 0.07);
    }

    /**
     * Dispara un colchón cálido de teclado/órgano (canal 'other', sin voces ni guitarra).
     *
     * @param {number[]} midis Notas MIDI del acorde.
     * @param {number} time Instante de inicio.
     * @param {number} durationSec Duración en segundos.
     * @param {number} level Nivel de mezcla.
     */
    triggerKeysChord(midis, time, durationSec, level = 0.13) {
        const t = Math.max(this.ctx.currentTime, time);
        const dur = Math.max(0.3, durationSec);
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1350;
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.001, t);
        env.gain.linearRampToValueAtTime(level, t + 0.05);
        env.gain.setTargetAtTime(0.001, t + dur - 0.12, 0.09);

        filter.connect(env);
        env.connect(this.otherOut);

        (midis || []).forEach((m) => {
            const osc = this.ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(midiToFreq(m), t);
            osc.connect(filter);
            osc.start(t);
            osc.stop(t + dur + 0.14);
        });
    }
}
