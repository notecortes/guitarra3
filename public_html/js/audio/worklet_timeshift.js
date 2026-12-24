/**
 * Procesador AudioWorklet nativo para reducción selectiva del canal central (banda media/alta)
 * y control de tono en audio MP3 importado sin destruir las frecuencias graves de bajo/bombo.
 */

const WORKLET_CODE = `
class GuitarLabAudioProcessor extends AudioWorkletProcessor {
    static get parameterDescriptors() {
        return [
            { name: 'pitchRatio', defaultValue: 1.0, minValue: 0.5, maxValue: 2.0 },
            { name: 'midSideCancel', defaultValue: 0.0, minValue: 0.0, maxValue: 1.0 }
        ];
    }

    constructor() {
        super();
        this.bufSize = 4096;
        this.ringL = new Float32Array(this.bufSize);
        this.ringR = new Float32Array(this.bufSize);
        this.writeIdx = 0;
        this.readPhaseA = 0;
        this.readPhaseB = this.bufSize / 2;
        this.grainSize = 1024;
        // Filtro interno 1er polo paso-alto (~180 Hz) para proteger siempre graves de bajo/bombo
        this.lpL = 0;
        this.lpR = 0;
    }

    process(inputs, outputs, parameters) {
        const input = inputs[0];
        const output = outputs[0];
        if (!input || input.length === 0 || !output || output.length === 0) {
            return true;
        }

        const inL = input[0];
        const inR = input[1] || input[0];
        const outL = output[0];
        const outR = output[1] || output[0];
        const pitchRatio = parameters.pitchRatio[0];
        const cancel = parameters.midSideCancel[0];
        const alpha = 0.025; // ~180 Hz @ 44.1kHz

        const frames = inL.length;
        for (let i = 0; i < frames; i++) {
            let l = inL[i];
            let r = inR[i];

            if (cancel > 0.01) {
                this.lpL += alpha * (l - this.lpL);
                this.lpR += alpha * (r - this.lpR);
                const hiL = l - this.lpL;
                const hiR = r - this.lpR;
                const side = (hiL - hiR) * 0.5;
                const mid = (hiL + hiR) * 0.5 * (1.0 - cancel * 0.88);
                // Conservar graves íntegros + reducir centro en medios/agudos
                l = this.lpL + mid + side;
                r = this.lpR + mid - side;
            }

            if (Math.abs(pitchRatio - 1.0) < 0.005) {
                outL[i] = l;
                outR[i] = r;
            } else {
                this.ringL[this.writeIdx] = l;
                this.ringR[this.writeIdx] = r;
                this.writeIdx = (this.writeIdx + 1) % this.bufSize;

                const idxA = Math.floor(this.readPhaseA) % this.bufSize;
                const idxB = Math.floor(this.readPhaseB) % this.bufSize;
                const posInGrain = (this.readPhaseA % this.grainSize) / this.grainSize;
                const winA = 0.5 - 0.5 * Math.cos(2 * Math.PI * posInGrain);
                const winB = 1.0 - winA;

                outL[i] = this.ringL[idxA] * winA + this.ringL[idxB] * winB;
                outR[i] = this.ringR[idxA] * winA + this.ringR[idxB] * winB;

                this.readPhaseA = (this.readPhaseA + pitchRatio) % this.bufSize;
                this.readPhaseB = (this.readPhaseB + pitchRatio) % this.bufSize;
            }
        }
        return true;
    }
}
registerProcessor('guitarlab-audio-processor', GuitarLabAudioProcessor);
`;

/**
 * Registra el AudioWorklet en el AudioContext indicado devolviendo un nodo listo para usar.
 *
 * @param {AudioContext} audioCtx Contexto Web Audio principal.
 * @returns {Promise<AudioWorkletNode | null>}
 */
export async function createTimePitchWorklet(audioCtx) {
    if (!audioCtx.audioWorklet) {
        return null;
    }
    const blob = new Blob([WORKLET_CODE], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    try {
        await audioCtx.audioWorklet.addModule(url);
        return new AudioWorkletNode(audioCtx, 'guitarlab-audio-processor', {
            numberOfInputs: 1,
            numberOfOutputs: 1,
            outputChannelCount: [2],
        });
    } finally {
        URL.revokeObjectURL(url);
    }
}
