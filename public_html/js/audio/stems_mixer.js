/**
 * Mezclador multicanal de estudio (Stems):
 * - 5 buses independientes: Guitarra, Batería, Bajo, Teclado/Apoyo y Guía Vocal/Melodía.
 * - Panorama estéreo (StereoPannerNode) para escena de banda real.
 * - Sala de estudio común (ConvolverNode corto) para cohesión entre instrumentos.
 * - Bus Master: filtro paso-alto 35 Hz + compresor de pegamento (glue) + limitador anti-clipping.
 */

const DEFAULT_CHANNEL_CONFIG = {
    guitar: { volume: 0.88, pan: -0.15, roomSend: 0.08 },
    drums: { volume: 0.86, pan: 0.0, roomSend: 0.14 },
    bass: { volume: 0.82, pan: 0.0, roomSend: 0.03 },
    other: { volume: 0.60, pan: 0.22, roomSend: 0.16 },
    melody: { volume: 0.58, pan: 0.08, roomSend: 0.20 },
};

/**
 * Genera una respuesta al impulso corta (0.42s) tipo sala de estudio cálida compartida.
 *
 * @param {AudioContext} ctx Contexto Web Audio.
 * @param {number} seconds Duración de cola en segundos.
 * @returns {AudioBuffer}
 */
function createStudioRoomImpulse(ctx, seconds = 0.42) {
    const length = Math.max(128, Math.floor(ctx.sampleRate * seconds));
    const buf = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
        const data = buf.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < length; i++) {
            const env = Math.pow(1 - i / length, 3.1);
            lp = lp * 0.62 + (Math.random() * 2 - 1) * 0.38;
            data[i] = lp * env;
        }
    }
    return buf;
}

export class StemsMixer {
    /**
     * Inicializa los 5 buses estéreo, la sala común y la cadena de mastering anti-clipping.
     *
     * @param {AudioContext} audioCtx Contexto Web Audio principal.
     */
    constructor(audioCtx) {
        this.ctx = audioCtx;
        this.masterTargetGain = 0.88;

        // 1. Cadena Master: HPF 35 Hz -> Glue Compressor -> Limitador Anti-Clipping -> Master Gain
        this.masterHighpass = audioCtx.createBiquadFilter();
        this.masterHighpass.type = 'highpass';
        this.masterHighpass.frequency.value = 35;
        this.masterHighpass.Q.value = 0.707;

        this.masterCompressor = audioCtx.createDynamicsCompressor();
        this.masterCompressor.threshold.value = -12;
        this.masterCompressor.knee.value = 12;
        this.masterCompressor.ratio.value = 3.0;
        this.masterCompressor.attack.value = 0.012;
        this.masterCompressor.release.value = 0.18;

        this.masterLimiter = audioCtx.createDynamicsCompressor();
        this.masterLimiter.threshold.value = -1.5;
        this.masterLimiter.knee.value = 0;
        this.masterLimiter.ratio.value = 20;
        this.masterLimiter.attack.value = 0.002;
        this.masterLimiter.release.value = 0.06;

        this.masterGain = audioCtx.createGain();
        this.masterGain.gain.value = this.masterTargetGain;

        this.masterHighpass.connect(this.masterCompressor);
        this.masterCompressor.connect(this.masterLimiter);
        this.masterLimiter.connect(this.masterGain);
        this.masterGain.connect(audioCtx.destination);

        // 2. Bus de sala de estudio compartida para que todos los instrumentos respiren juntos
        this.roomBus = audioCtx.createGain();
        this.roomBus.gain.value = 1.0;
        this.roomConvolver = audioCtx.createConvolver();
        this.roomConvolver.buffer = createStudioRoomImpulse(audioCtx, 0.42);
        this.roomReturn = audioCtx.createGain();
        this.roomReturn.gain.value = 0.14;

        this.roomBus.connect(this.roomConvolver);
        this.roomConvolver.connect(this.roomReturn);
        this.roomReturn.connect(this.masterHighpass);

        // 3. Canales independientes con paneo estéreo y envío a sala común
        this.channels = {};
        this.panners = {};
        this.roomSends = {};
        this.state = {};

        Object.entries(DEFAULT_CHANNEL_CONFIG).forEach(([name, cfg]) => {
            this.state[name] = {
                volume: cfg.volume,
                muted: false,
                solo: false,
                pan: cfg.pan,
            };

            const gainNode = audioCtx.createGain();
            const panNode = typeof audioCtx.createStereoPanner === 'function'
                ? audioCtx.createStereoPanner()
                : audioCtx.createGain();
            if ('pan' in panNode) {
                panNode.pan.value = cfg.pan;
            }

            const sendNode = audioCtx.createGain();
            sendNode.gain.value = cfg.roomSend;

            gainNode.connect(panNode);
            panNode.connect(this.masterHighpass);

            gainNode.connect(sendNode);
            sendNode.connect(this.roomBus);

            this.channels[name] = gainNode;
            this.panners[name] = panNode;
            this.roomSends[name] = sendNode;
        });

        this.applyGains();
    }

    /**
     * Devuelve el nodo GainNode de entrada correspondiente a un stem.
     *
     * @param {string} channelName Nombre del canal (guitar, drums, bass, other, melody).
     * @returns {GainNode}
     */
    getChannelNode(channelName) {
        return this.channels[channelName] || this.channels.other;
    }

    /**
     * Ajusta el volumen de un canal (0..1).
     *
     * @param {string} channelName Nombre del stem.
     * @param {number} volume Nivel entre 0 y 1.
     */
    setVolume(channelName, volume) {
        if (!this.state[channelName]) return;
        this.state[channelName].volume = Math.max(0, Math.min(1, Number(volume) || 0));
        this.applyGains();
    }

    /**
     * Ajusta el panorama estéreo de un canal (-1 izquierda .. +1 derecha).
     *
     * @param {string} channelName Nombre del stem.
     * @param {number} pan Posición estéreo entre -1 y 1.
     */
    setPan(channelName, pan) {
        if (!this.state[channelName] || !this.panners[channelName]) return;
        const clamped = Math.max(-1, Math.min(1, Number(pan) || 0));
        this.state[channelName].pan = clamped;
        if ('pan' in this.panners[channelName]) {
            this.panners[channelName].pan.setTargetAtTime(clamped, this.ctx.currentTime, 0.02);
        }
    }

    /**
     * Activa o desactiva el silencio de un canal concreto.
     *
     * @param {string} channelName Nombre del stem.
     * @param {boolean} muted Nuevo estado mute.
     */
    setMuted(channelName, muted) {
        if (!this.state[channelName]) return;
        this.state[channelName].muted = Boolean(muted);
        this.applyGains();
    }

    /**
     * Activa o desactiva el modo Solo de un canal concreto.
     *
     * @param {string} channelName Nombre del stem.
     * @param {boolean} solo Nuevo estado solo.
     */
    setSolo(channelName, solo) {
        if (!this.state[channelName]) return;
        this.state[channelName].solo = Boolean(solo);
        this.applyGains();
    }

    /**
     * Alterna el silencio instantáneo de la pista de guitarra ("Mute Guitar" de 1 clic).
     *
     * @returns {boolean} Estado final de silencio en guitarra.
     */
    toggleMuteGuitar() {
        const nextMuted = !this.state.guitar.muted;
        this.state.guitar.muted = nextMuted;
        this.applyGains();
        return nextMuted;
    }

    /**
     * Activa o desactiva el "Modo Banda (Sin mi guitarra)":
     * silencia solo la guitarra guía del alumno manteniendo batería, bajo, teclado y guía vocal.
     *
     * @param {boolean} enabled True para activar Modo Banda.
     * @returns {boolean} Estado final del Modo Banda.
     */
    setBandMode(enabled) {
        const on = Boolean(enabled);
        Object.keys(this.state).forEach((name) => {
            this.state[name].solo = false;
            if (on) {
                this.state[name].muted = (name === 'guitar');
            } else {
                this.state[name].muted = false;
            }
        });
        this.applyGains();
        return on;
    }

    /**
     * Silencia o restaura suavemente todo el mezclador (útil durante Wait Mode).
     *
     * @param {boolean} paused True para silenciar suavemente.
     */
    setSuspendedGain(paused) {
        const target = paused ? 0.0 : this.masterTargetGain;
        this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.02);
    }

    /**
     * Recalcula y aplica la ganancia efectiva de los 5 canales considerando Mute y Solo.
     */
    applyGains() {
        const anySolo = Object.values(this.state).some((ch) => ch.solo);
        const now = this.ctx.currentTime;

        Object.entries(this.state).forEach(([name, ch]) => {
            const audible = !ch.muted && (!anySolo || ch.solo);
            const targetGain = audible ? ch.volume : 0;
            this.channels[name].gain.setTargetAtTime(targetGain, now, 0.015);
        });
    }
}
