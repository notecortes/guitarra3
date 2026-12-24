/**
 * Gestor de entrada de audio por micrófono o interfaz USB sin procesamiento de voz
 * (desactiva cancelación de eco y AGC para mantener intactos los armónicos de la guitarra).
 */

import { detectPitchYin, computeRms } from './pitch_yin.js';
import { computeChromagramFromFft } from './chord_hpcp.js';
import { freqToNoteInfo } from '../config/tunings.js';

export class MicInputManager {
    constructor() {
        this.ctx = null;
        this.stream = null;
        this.source = null;
        this.analyser = null;
        this.timeBuffer = null;
        this.freqBuffer = null;
        this.isRunning = false;
        this.rafId = null;

        this.a4Hz = 440;
        this.noiseFloor = 0.012;
        this.prevRms = 0;
        this.listeners = new Set();
    }

    /**
     * Lista los dispositivos de entrada de audio disponibles tras conceder permiso.
     *
     * @returns {Promise<MediaDeviceInfo[]>}
     */
    async listInputDevices() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
            return [];
        }
        const all = await navigator.mediaDevices.enumerateDevices();
        return all.filter((d) => d.kind === 'audioinput');
    }

    /**
     * Inicia la captura de micrófono o interfaz USB con baja latencia y sin filtros de voz.
     *
     * @param {string | null} deviceId ID opcional del dispositivo de entrada.
     * @returns {Promise<void>}
     */
    async start(deviceId = null) {
        if (this.isRunning) return;
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error('Tu navegador no soporta captura de audio (getUserMedia).');
        }

        const audioConstraints = {
            echoCancellation: false,
            autoGainControl: false,
            noiseSuppression: false,
        };
        if (deviceId) {
            audioConstraints.deviceId = { exact: deviceId };
        }

        this.stream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints, video: false });
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!this.ctx) {
            this.ctx = new Ctx({ latencyHint: 'interactive' });
        }
        if (this.ctx.state === 'suspended') {
            await this.ctx.resume();
        }

        this.source = this.ctx.createMediaStreamSource(this.stream);
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 4096;
        this.analyser.smoothingTimeConstant = 0.25;
        this.source.connect(this.analyser);

        this.timeBuffer = new Float32Array(this.analyser.fftSize);
        this.freqBuffer = new Float32Array(this.analyser.frequencyBinCount);
        this.isRunning = true;
        this.loop();
    }

    /**
     * Detiene la captura del micrófono y libera las pistas del sistema.
     */
    stop() {
        this.isRunning = false;
        cancelAnimationFrame(this.rafId);
        if (this.source) {
            this.source.disconnect();
            this.source = null;
        }
        if (this.stream) {
            this.stream.getTracks().forEach((t) => t.stop());
            this.stream = null;
        }
    }

    /**
     * Suscribe un callback que recibirá {rms, isOnset, pitchInfo, chroma} en cada frame.
     *
     * @param {Function} fn Función receptora de datos DSP.
     * @returns {Function} Función para desuscribirse (detiene micrófono si no quedan oyentes).
     */
    subscribe(fn) {
        this.listeners.add(fn);
        return () => {
            this.listeners.delete(fn);
            if (this.listeners.size === 0) {
                this.stop();
            }
        };
    }

    /**
     * Bucle continuo rAF que ejecuta YIN, Chromagrama y detector de ataque (onset).
     */
    loop() {
        if (!this.isRunning) return;

        this.analyser.getFloatTimeDomainData(this.timeBuffer);
        this.analyser.getFloatFrequencyData(this.freqBuffer);

        const rms = computeRms(this.timeBuffer);
        const isOnset = rms > this.noiseFloor * 1.6 && rms > this.prevRms * 1.35;
        this.prevRms = rms * 0.7 + this.prevRms * 0.3;

        const pitch = detectPitchYin(this.timeBuffer, this.ctx.sampleRate, { rmsMin: this.noiseFloor });
        const pitchInfo = pitch ? { ...freqToNoteInfo(pitch.frequency, this.a4Hz), confidence: pitch.confidence } : null;
        const chroma = rms >= this.noiseFloor
            ? computeChromagramFromFft(this.freqBuffer, this.ctx.sampleRate, this.analyser.fftSize, this.a4Hz)
            : new Array(12).fill(0);

        const payload = { rms, isOnset, pitchInfo, chroma };
        this.listeners.forEach((fn) => fn(payload));

        this.rafId = requestAnimationFrame(() => this.loop());
    }
}

export const micInput = new MicInputManager();
