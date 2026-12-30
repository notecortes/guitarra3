/**
 * Sintetizador de guitarra eléctrica por modelado físico Karplus-Strong:
 * - Retardo fraccional Thiran exacto (< 1 cent en todo el diapasón).
 * - Rasgueo realista por dirección ('D' abajo / 'U' arriba, 12-18ms entre cuerdas)
 *   con doble capa sutil para acordes abiertos.
 * - Palm muting seco y percusivo, y simulación de pantalla 4x12 (100 Hz – 4.2 kHz).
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
    const k = Math.max(0.5, amount * 44);
    for (let i = 0; i < samples; i++) {
        const x = (i * 2) / samples - 1;
        curve[i] = Math.tanh(x * (1 + k * 0.24)) * 0.88;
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
function createRoomImpulse(ctx, seconds = 1.1) {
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
    const isPalmMute = Boolean(opts.palmMute);

    // El promedio simétrico 0.5*x[n] + 0.5*x[n-1] introduce exactamente 0.5 muestras de retardo
    const exactDelay = Math.max(4.5, sr / freq);
    const delayMinusHalf = exactDelay - 0.5;
    let M = Math.floor(delayMinusHalf);
    let delta = delayMinusHalf - M;
    if (delta < 0.15) {
        M = Math.max(2, M - 1);
        delta += 1.0;
    }
    const allpassCoeff = (1 - delta) / (1 + delta);

    // Excitación inicial filtrada (más cálida y grave en palm mute)
    let prevNoise = 0;
    const initLen = Math.min(totalSamples, M);
    const smooth = isPalmMute ? 0.68 : 0.5;
    for (let i = 0; i < initLen; i++) {
        const white = Math.random() * 2 - 1;
        prevNoise = (1 - smooth) * white + smooth * prevNoise;
        out[i] = prevNoise;
    }

    // Filtro peine de posición de púa (simula pastilla mástil vs puente)
    const pickDelay = Math.max(1, Math.min(initLen - 1, Math.round(initLen * (opts.pickPos ?? 0.2))));
    for (let i = initLen - 1; i >= pickDelay; i--) {
        out[i] -= (isPalmMute ? 0.48 : 0.65) * out[i - pickDelay];
    }

    const damping = isPalmMute ? 0.905 : 0.9968;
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
     * Construye la cadena de amplificador + pantalla 4x12 (100 Hz – 4.2 kHz) conectada al canal 'guitar'.
     *
     * @param {AudioContext} audioCtx Contexto Web Audio principal.
     * @param {AudioNode} outputNode Nodo destino en StemsMixer.
     */
    constructor(audioCtx, outputNode) {
        this.ctx = audioCtx;
        this.bufferCache = new Map();
        this.currentPickup = 'bridge';

        this.inputNode = audioCtx.createGain();
        this.inputNode.gain.value = 0.82;

        // Filtro resonante de cuerpo + presencia de pastilla
        this.bodyFilter = audioCtx.createBiquadFilter();
        this.bodyFilter.type = 'peaking';
        this.bodyFilter.frequency.value = 210;
        this.bodyFilter.Q.value = 1.2;
        this.bodyFilter.gain.value = 3.2;

        this.presenceFilter = audioCtx.createBiquadFilter();
        this.presenceFilter.type = 'peaking';
        this.presenceFilter.frequency.value = 2300;
        this.presenceFilter.Q.value = 1.0;
        this.presenceFilter.gain.value = 2.2;

        this.shaper = audioCtx.createWaveShaper();
        this.shaper.oversample = '2x';

        // Simulación paso-banda de pantalla 4x12 (100 Hz – 4.2 kHz)
        this.cabHighpass = audioCtx.createBiquadFilter();
        this.cabHighpass.type = 'highpass';
        this.cabHighpass.frequency.value = 100;
        this.cabHighpass.Q.value = 0.7;

        this.cabFilter = audioCtx.createBiquadFilter();
        this.cabFilter.type = 'lowpass';
        this.cabFilter.Q.value = 0.9;

        this.dryGain = audioCtx.createGain();
        this.reverbSend = audioCtx.createGain();
        this.convolver = audioCtx.createConvolver();
        this.convolver.buffer = createRoomImpulse(audioCtx, 1.05);

        this.delayNode = audioCtx.createDelay(1.0);
        this.delayFeedback = audioCtx.createGain();
        this.delayFeedback.gain.value = 0.22;
        this.delayMix = audioCtx.createGain();

        this.inputNode.connect(this.bodyFilter);
        this.bodyFilter.connect(this.presenceFilter);
        this.presenceFilter.connect(this.shaper);
        this.shaper.connect(this.cabHighpass);
        this.cabHighpass.connect(this.cabFilter);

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
     * Aplica el preset de ampli/pedales con recorte de agudos ásperos a <= 4.2 kHz.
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

        const safeCutoff = Math.min(4200, Math.max(1800, preset.cabCutoffHz));
        this.shaper.curve = buildTubeCurve(preset.driveAmount);
        this.cabFilter.frequency.setTargetAtTime(safeCutoff, now, 0.02);
        this.presenceFilter.gain.setTargetAtTime(preset.pickup === 'neck' ? -1.5 : 2.6, now, 0.02);
        this.dryGain.gain.setTargetAtTime(0.84, now, 0.02);
        this.reverbSend.gain.setTargetAtTime((preset.reverb / 100) * 0.34, now, 0.02);
        this.delayNode.delayTime.setTargetAtTime(Math.max(0.03, preset.delay_ms / 1000), now, 0.02);
        this.delayMix.gain.setTargetAtTime((preset.delay_mix / 100) * 0.25, now, 0.02);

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
        const buf = createKarplusStringBuffer(this.ctx, freq, palmMute ? 0.36 : 2.25, { palmMute, pickPos });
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
     * @param {number} detuneCents Micro-desafinación opcional en cents para doble capa.
     */
    triggerNote(midi, startTime, durationSec, tech = 'normal', a4Hz = 440, gainScale = 1.0, detuneCents = 0) {
        const isPalmMute = tech === 'pm' || tech === 'mute';
        const isGhost = tech === 'ghost';
        const isHarmonic = tech === 'harmonic' || tech === 'pinch';

        const effectiveMidi = isHarmonic ? midi + 12 : midi;
        const buf = this.getStringBuffer(effectiveMidi, isPalmMute, a4Hz);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;

        if (detuneCents !== 0) {
            src.detune.setValueAtTime(detuneCents, startTime);
        }

        if (tech === 'bend_half' || tech === 'bend_full') {
            const targetRate = Math.pow(2, (tech === 'bend_full' ? 2 : 1) / 12);
            src.playbackRate.setValueAtTime(1.0, startTime);
            src.playbackRate.linearRampToValueAtTime(targetRate, startTime + Math.min(0.18, durationSec * 0.55));
        } else if (tech === 'vibrato') {
            const lfo = this.ctx.createOscillator();
            const lfoGain = this.ctx.createGain();
            lfo.frequency.setValueAtTime(5.6, startTime);
            lfoGain.gain.setValueAtTime(18, startTime);
            lfo.connect(lfoGain);
            lfoGain.connect(src.detune);
            lfo.start(startTime);
            lfo.stop(startTime + durationSec + 0.08);
        }

        const env = this.ctx.createGain();
        const peak = (isGhost ? 0.13 : (isPalmMute ? 0.36 : 0.40)) * gainScale;
        const effectiveDur = isPalmMute ? Math.min(0.18, durationSec + 0.02) : Math.max(0.12, durationSec + 0.08);

        env.gain.setValueAtTime(peak, startTime);
        env.gain.setTargetAtTime(0.0008, startTime + Math.max(0.03, effectiveDur - (isPalmMute ? 0.03 : 0.05)), isPalmMute ? 0.02 : 0.04);

        if (isPalmMute) {
            // Palm mute firme: recorte agudo a 1650 Hz y pegada rápida
            const pmFilter = this.ctx.createBiquadFilter();
            pmFilter.type = 'lowpass';
            pmFilter.frequency.setValueAtTime(1650, startTime);
            pmFilter.Q.value = 1.2;
            src.connect(pmFilter);
            pmFilter.connect(env);
        } else {
            src.connect(env);
        }

        env.connect(this.inputNode);
        src.start(startTime);
        src.stop(startTime + effectiveDur + 0.12);
    }

    /**
     * Rasguea un acorde respetando la dirección física ('D' 6→1 / 'U' 1→6),
     * separación realista de 12–18ms entre cuerdas y doble capa sutil en acordes abiertos.
     *
     * @param {Array<{midi: number, string?: number, tech?: string}>} notesWithMidi Notas del acorde.
     * @param {number} startTime Instante AudioContext.
     * @param {number} durationSec Duración total del acorde.
     * @param {'D'|'U'} strumDir Dirección de púa ('D' abajo, 'U' arriba).
     * @param {number} a4Hz Calibración A4.
     * @param {number} gainScale Escala de volumen.
     */
    triggerChordStrum(notesWithMidi, startTime, durationSec, strumDir = 'D', a4Hz = 440, gainScale = 1.0) {
        if (!Array.isArray(notesWithMidi) || notesWithMidi.length === 0) return;

        // Downstroke: 6ª grave -> 1ª aguda. Upstroke: 1ª aguda -> 6ª grave.
        const ordered = [...notesWithMidi].sort((a, b) => {
            const sa = a.string ?? 6;
            const sb = b.string ?? 6;
            return strumDir === 'U' ? sa - sb : sb - sa;
        });

        const baseSpread = 0.014; // 14ms (rango realista 12–18ms)
        const chordScale = gainScale * (ordered.length >= 4 ? 0.78 : (ordered.length === 3 ? 0.86 : 0.96));
        const hasPalmMute = ordered.some((n) => n.tech === 'pm' || n.tech === 'mute');

        ordered.forEach((n, idx) => {
            const jitter = idx === 0 ? 0 : (Math.random() - 0.5) * 0.003;
            const noteTime = startTime + Math.max(0, idx * baseSpread + jitter);
            this.triggerNote(n.midi, noteTime, durationSec, n.tech || 'normal', a4Hz, chordScale);
        });

        // Doble capa sutil en acordes abiertos rasgueados (da anchura natural sin sonar electrónico)
        if (!hasPalmMute && ordered.length >= 3) {
            ordered.slice(0, 2).forEach((n, idx) => {
                const dblTime = startTime + idx * baseSpread + 0.007;
                this.triggerNote(n.midi, dblTime, durationSec, 'normal', a4Hz, chordScale * 0.24, 5);
            });
        }
    }
}
