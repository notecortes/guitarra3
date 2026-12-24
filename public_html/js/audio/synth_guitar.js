/**
 * Sintetizador de guitarra eléctrica por modelado físico Karplus-Strong con caché de
 * buffers, filtro de posición de púa, resonancia de cuerpo, etapa de válvulas (WaveShaper),
 * simulación de pantalla de altavoz, Delay y Reverb de sala.
 */

import { resolveTonePreset } from '../config/tone_defaults.js';
import { midiToFreq } from '../config/tunings.js';

/**
 * Genera curva de saturación asimétrica tipo válvula para el preamplificador.
 *
 * @param {number} amount Intensidad entre 0 y 1.
 * @returns {Float32Array}
 */
function buildTubeCurve(amount) {
    const samples = 1024;
    const curve = new Float32Array(samples);
    const k = Math.max(0.5, amount * 48);
    for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        curve[i] = Math.tanh(x * (1 + k * 0.25)) * 0.9;
    }
    return curve;
}

/**
 * Crea una respuesta al impulso de sala estéreo natural para evitar sequedad sintética.
 *
 * @param {AudioContext} ctx Contexto Web Audio.
 * @param {number} seconds Duración de cola en segundos.
 * @returns {AudioBuffer}
 */
function createRoomImpulse(ctx, seconds = 1.2) {
    const length = Math.floor(ctx.sampleRate * seconds);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < length; i++) {
            const env = Math.pow(1 - i / length, 3.0);
            lp = lp * 0.65 + (Math.random() * 2 - 1) * 0.35;
            data[i] = lp * env;
        }
    }
    return impulse;
}

/**
 * Genera muestras Karplus-Strong con retardo fraccional exacto mediante filtro paso-todo Thiran
 * y promedio de 2 puntos (precisión < 1 cent en todo el diapasón).
 *
 * @param {number} sr Frecuencia de muestreo.
 * @param {number} freq Frecuencia fundamental exacta en Hz.
 * @param {number} totalSamples Número de muestras a sintetizar.
 * @param {{palmMute?: boolean, pickPos?: number}} opts Parámetros físicos de cuerda.
 * @returns {Float32Array}
 */
export function synthesizeKarplusSamples(sr, freq, totalSamples, opts = {}) {
    const out = new Float32Array(totalSamples);

    // El promedio simétrico 0.5*x[n] + 0.5*x[n-1] introduce exactamente 0.5 muestras de retardo
    const exactDelay = Math.max(4.5, sr / freq);
    const delayMinusHalf = exactDelay - 0.5;
    let M = Math.floor(delayMinusHalf);
    let delta = delayMinusHalf - M;
    // Evitar delta cercano a 0 donde el polo Thiran se aproxima a -1
    if (delta < 0.15) {
        M = Math.max(2, M - 1);
        delta += 1.0;
    }
    const allpassCoeff = (1 - delta) / (1 + delta);

    // Excitación inicial filtrada (ataque de púa en cuerda metálica)
    let prevNoise = 0;
    const initLen = Math.min(totalSamples, M);
    for (let i = 0; i < initLen; i++) {
        const white = Math.random() * 2 - 1;
        prevNoise = 0.5 * white + 0.5 * prevNoise;
        out[i] = prevNoise;
    }

    // Filtro peine de posición de púa (simula pastilla mástil vs puente)
    const pickDelay = Math.max(1, Math.min(initLen - 1, Math.round(initLen * (opts.pickPos ?? 0.2))));
    for (let i = initLen - 1; i >= pickDelay; i--) {
        out[i] -= 0.65 * out[i - pickDelay];
    }

    const damping = opts.palmMute ? 0.94 : 0.9968;
    let apPrevIn = 0;
    let apPrevOut = 0;
    let maxPeak = 0.001;

    for (let i = 0; i < initLen; i++) {
        if (Math.abs(out[i]) > maxPeak) maxPeak = Math.abs(out[i]);
    }

    for (let i = initLen; i < totalSamples; i++) {
        const x0 = out[i - M];
        const x1 = i - M - 1 >= 0 ? out[i - M - 1] : 0;
        const lp = damping * (0.5 * x0 + 0.5 * x1);
        const ap = allpassCoeff * lp + apPrevIn - allpassCoeff * apPrevOut;
        apPrevIn = lp;
        apPrevOut = ap;
        out[i] = ap;
        if (Math.abs(ap) > maxPeak) maxPeak = Math.abs(ap);
    }

    const norm = 0.72 / maxPeak;
    for (let i = 0; i < totalSamples; i++) {
        out[i] *= norm;
    }
    return out;
}

/**
 * Envuelve las muestras Karplus-Strong en un AudioBuffer de Web Audio.
 *
 * @param {AudioContext} ctx Contexto Web Audio.
 * @param {number} freq Frecuencia fundamental en Hz.
 * @param {number} seconds Duración del buffer.
 * @param {{palmMute: boolean, pickPos: number}} opts Parámetros físicos de cuerda.
 * @returns {AudioBuffer}
 */
function createKarplusStringBuffer(ctx, freq, seconds = 2.4, opts = {}) {
    const sr = ctx.sampleRate;
    const totalSamples = Math.floor(sr * seconds);
    const buffer = ctx.createBuffer(1, totalSamples, sr);
    const samples = synthesizeKarplusSamples(sr, freq, totalSamples, opts);
    buffer.getChannelData(0).set(samples);
    return buffer;
}

export class GuitarSynth {
    /**
     * Construye la cadena de amplificador + pantalla 4x12 conectada al canal 'guitar'.
     *
     * @param {AudioContext} audioCtx Contexto Web Audio principal.
     * @param {AudioNode} outputNode Nodo destino en StemsMixer.
     */
    constructor(audioCtx, outputNode) {
        this.ctx = audioCtx;
        this.bufferCache = new Map();
        this.currentPickup = 'bridge';

        this.inputNode = audioCtx.createGain();
        this.inputNode.gain.value = 0.85;

        // Filtro resonante de cuerpo + presencia de pastilla
        this.bodyFilter = audioCtx.createBiquadFilter();
        this.bodyFilter.type = 'peaking';
        this.bodyFilter.frequency.value = 210;
        this.bodyFilter.Q.value = 1.2;
        this.bodyFilter.gain.value = 3.5;

        this.presenceFilter = audioCtx.createBiquadFilter();
        this.presenceFilter.type = 'peaking';
        this.presenceFilter.frequency.value = 2400;
        this.presenceFilter.Q.value = 1.0;
        this.presenceFilter.gain.value = 2.5;

        this.shaper = audioCtx.createWaveShaper();
        this.shaper.oversample = '2x';

        // Simulación de pantalla (Cabinet roll-off)
        this.cabFilter = audioCtx.createBiquadFilter();
        this.cabFilter.type = 'lowpass';
        this.cabFilter.Q.value = 0.9;

        this.dryGain = audioCtx.createGain();
        this.reverbSend = audioCtx.createGain();
        this.convolver = audioCtx.createConvolver();
        this.convolver.buffer = createRoomImpulse(audioCtx, 1.15);

        this.delayNode = audioCtx.createDelay(1.0);
        this.delayFeedback = audioCtx.createGain();
        this.delayFeedback.gain.value = 0.22;
        this.delayMix = audioCtx.createGain();

        this.inputNode.connect(this.bodyFilter);
        this.bodyFilter.connect(this.presenceFilter);
        this.presenceFilter.connect(this.shaper);
        this.shaper.connect(this.cabFilter);

        this.cabFilter.connect(this.dryGain);
        this.dryGain.connect(outputNode);

        this.cabFilter.connect(this.reverbSend);
        this.reverbSend.connect(this.convolver);
        this.convolver.connect(outputNode);

        this.cabFilter.connect(this.delayNode);
        this.delayNode.connect(this.delayFeedback);
        this.delayFeedback.connect(this.delayNode);
        this.delayNode.connect(this.delayMix);
        this.delayMix.connect(outputNode);

        this.applyTonePreset({ amp: 'crunch', pickup: 'bridge', reverb: 22 });
    }

    /**
     * Aplica el preset de ampli/pedales y vacía caché si cambia sustancialmente la pastilla.
     *
     * @param {object} rawPreset Ficha tone_preset_json.
     * @returns {object}
     */
    applyTonePreset(rawPreset) {
        const preset = resolveTonePreset(rawPreset);
        const now = this.ctx.currentTime;
        if (preset.pickup !== this.currentPickup) {
            this.currentPickup = preset.pickup;
            this.bufferCache.clear();
        }

        this.shaper.curve = buildTubeCurve(preset.driveAmount);
        this.cabFilter.frequency.setTargetAtTime(preset.cabCutoffHz, now, 0.02);
        this.presenceFilter.gain.setTargetAtTime(preset.pickup === 'neck' ? -1.5 : 3.0, now, 0.02);
        this.dryGain.gain.setTargetAtTime(0.85, now, 0.02);
        this.reverbSend.gain.setTargetAtTime((preset.reverb / 100) * 0.38, now, 0.02);
        this.delayNode.delayTime.setTargetAtTime(Math.max(0.03, preset.delay_ms / 1000), now, 0.02);
        this.delayMix.gain.setTargetAtTime((preset.delay_mix / 100) * 0.28, now, 0.02);

        return preset;
    }

    /**
     * Obtiene o sintetiza el buffer Karplus-Strong cacheado para una nota MIDI y técnica.
     *
     * @param {number} midi Nota MIDI exacta.
     * @param {boolean} palmMute True si está apagada con palma.
     * @param {number} a4Hz Calibración A4.
     * @returns {AudioBuffer}
     */
    getStringBuffer(midi, palmMute, a4Hz) {
        const key = `${midi}_${palmMute ? 'pm' : 'op'}_${a4Hz}`;
        if (this.bufferCache.has(key)) {
            return this.bufferCache.get(key);
        }
        const freq = midiToFreq(midi, a4Hz);
        const pickPos = this.currentPickup === 'neck' ? 0.34 : 0.16;
        const buf = createKarplusStringBuffer(this.ctx, freq, palmMute ? 0.45 : 2.3, { palmMute, pickPos });
        if (this.bufferCache.size > 160) {
            this.bufferCache.clear();
        }
        this.bufferCache.set(key, buf);
        return buf;
    }

    /**
     * Dispara una cuerda pulsada física en el instante exacto de AudioContext.
     *
     * @param {number} midi Nota MIDI.
     * @param {number} startTime Instante AudioContext.currentTime.
     * @param {number} durationSec Duración en segundos.
     * @param {string} tech Técnica expresiva.
     * @param {number} a4Hz Calibración A4.
     * @param {number} gainScale Factor de volumen (0..1).
     */
    triggerNote(midi, startTime, durationSec, tech = 'normal', a4Hz = 440, gainScale = 1.0) {
        const isPalmMute = tech === 'pm' || tech === 'mute';
        const isGhost = tech === 'ghost';
        const isHarmonic = tech === 'harmonic' || tech === 'pinch';

        const effectiveMidi = isHarmonic ? midi + 12 : midi;
        const buf = this.getStringBuffer(effectiveMidi, isPalmMute, a4Hz);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;

        if (tech === 'bend_half' || tech === 'bend_full') {
            const targetRate = Math.pow(2, (tech === 'bend_full' ? 2 : 1) / 12);
            src.playbackRate.setValueAtTime(1.0, startTime);
            src.playbackRate.linearRampToValueAtTime(targetRate, startTime + Math.min(0.18, durationSec * 0.55));
        } else if (tech === 'vibrato') {
            const lfo = this.ctx.createOscillator();
            const lfoGain = this.ctx.createGain();
            lfo.frequency.setValueAtTime(5.6, startTime);
            lfoGain.gain.setValueAtTime(18, startTime); // ±18 cents de vibrato
            lfo.connect(lfoGain);
            lfoGain.connect(src.detune);
            lfo.start(startTime);
            lfo.stop(startTime + durationSec + 0.08);
        }

        const env = this.ctx.createGain();
        const peak = (isGhost ? 0.14 : (isPalmMute ? 0.34 : 0.42)) * gainScale;
        const effectiveDur = isPalmMute ? Math.min(0.24, durationSec + 0.05) : Math.max(0.12, durationSec + 0.08);

        env.gain.setValueAtTime(peak, startTime);
        env.gain.setTargetAtTime(0.0008, startTime + Math.max(0.04, effectiveDur - 0.05), 0.04);

        src.connect(env);
        env.connect(this.inputNode);
        src.start(startTime);
        src.stop(startTime + effectiveDur + 0.14);
    }
}
