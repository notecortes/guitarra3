/**
 * Mezclador multicanal (Stems) con buses independientes para Guitarra, Batería, Bajo y Guía/Voz,
 * control de Solo/Mute y botón de 1 clic para silenciar la guitarra.
 */

export class StemsMixer {
    /**
     * Inicializa los nodos GainNode del mezclador sobre un AudioContext compartido.
     *
     * @param {AudioContext} audioCtx Contexto Web Audio principal.
     */
    constructor(audioCtx) {
        this.ctx = audioCtx;
        this.masterCompressor = audioCtx.createDynamicsCompressor();
        this.masterCompressor.threshold.value = -10;
        this.masterCompressor.ratio.value = 4;

        this.masterGain = audioCtx.createGain();
        this.masterGain.gain.value = 0.9;
        this.masterCompressor.connect(this.masterGain);
        this.masterGain.connect(audioCtx.destination);

        this.channels = {};
        this.state = {
            guitar: { volume: 0.9, muted: false, solo: false },
            drums: { volume: 0.85, muted: false, solo: false },
            bass: { volume: 0.8, muted: false, solo: false },
            other: { volume: 0.65, muted: false, solo: false },
        };

        Object.keys(this.state).forEach((name) => {
            const gainNode = audioCtx.createGain();
            gainNode.connect(this.masterCompressor);
            this.channels[name] = gainNode;
        });

        this.applyGains();
    }

    /**
     * Devuelve el nodo GainNode de entrada correspondiente a un stem.
     *
     * @param {string} channelName Nombre del canal (guitar, drums, bass, other).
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
        this.state[channelName].volume = Math.max(0, Math.min(1, volume));
        this.applyGains();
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
     * Silencia o restaura suavemente todo el mezclador (útil durante Wait Mode).
     *
     * @param {boolean} paused True para silenciar suavemente.
     */
    setSuspendedGain(paused) {
        const target = paused ? 0.0 : 0.9;
        this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.02);
    }

    /**
     * Recalcula y aplica la ganancia efectiva de los 4 canales considerando Mute y Solo.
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
