/**
 * Detector monofónico de frecuencia fundamental basado en el algoritmo YIN
 * (De Cheveigné & Kawahara, 2002) optimizado para el rango de guitarra eléctrica (55 Hz – 1400 Hz).
 */

/**
 * Calcula la raíz cuadrática media (RMS) de un bloque de audio para puerta de ruido.
 *
 * @param {Float32Array} buffer Muestras PCM en [-1, 1].
 * @returns {number} Nivel RMS.
 */
export function computeRms(buffer) {
    let sum = 0;
    for (let i = 0; i < buffer.length; i++) {
        sum += buffer[i] * buffer[i];
    }
    return Math.sqrt(sum / buffer.length);
}

/**
 * Estima la frecuencia fundamental en Hz de una nota pulsada en guitarra usando YIN.
 *
 * @param {Float32Array} buffer Ventana de muestras temporales (recomendado 2048 o 4096).
 * @param {number} sampleRate Frecuencia de muestreo del AudioContext (ej. 44100 o 48000).
 * @param {{threshold?: number, rmsMin?: number, minFreq?: number, maxFreq?: number}} options Parámetros opcionales.
 * @returns {{frequency: number, confidence: number, rms: number} | null}
 */
export function detectPitchYin(buffer, sampleRate, options = {}) {
    const threshold = options.threshold ?? 0.16;
    const rmsMin = options.rmsMin ?? 0.012;
    const minFreq = options.minFreq ?? 55;   // Cubre Drop C (~65.4 Hz) y margen
    const maxFreq = options.maxFreq ?? 1400; // Cubre traste 24 cuerda 1

    const rms = computeRms(buffer);
    if (rms < rmsMin) {
        return null;
    }

    const halfSize = Math.floor(buffer.length / 2);
    const tauMin = Math.max(2, Math.floor(sampleRate / maxFreq));
    const tauMax = Math.min(halfSize - 1, Math.ceil(sampleRate / minFreq));
    if (tauMax <= tauMin) {
        return null;
    }

    const diff = new Float32Array(tauMax + 1);
    const cmnd = new Float32Array(tauMax + 1);

    // 1. Función de diferencia d(tau)
    for (let tau = 1; tau <= tauMax; tau++) {
        let sum = 0;
        for (let i = 0; i < halfSize; i++) {
            const delta = buffer[i] - buffer[i + tau];
            sum += delta * delta;
        }
        diff[tau] = sum;
    }

    // 2. Diferencia normalizada acumulativa d'(tau)
    cmnd[0] = 1;
    let runningSum = 0;
    for (let tau = 1; tau <= tauMax; tau++) {
        runningSum += diff[tau];
        cmnd[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1;
    }

    // 3. Umbral absoluto: primer mínimo local bajo threshold
    let tauEstimate = -1;
    for (let tau = tauMin; tau < tauMax; tau++) {
        if (cmnd[tau] < threshold) {
            while (tau + 1 < tauMax && cmnd[tau + 1] < cmnd[tau]) {
                tau++;
            }
            tauEstimate = tau;
            break;
        }
    }

    // Respaldo: mínimo global en rango si no superó el umbral estricto
    if (tauEstimate === -1) {
        let bestVal = 1;
        for (let tau = tauMin; tau <= tauMax; tau++) {
            if (cmnd[tau] < bestVal) {
                bestVal = cmnd[tau];
                tauEstimate = tau;
            }
        }
        if (bestVal > 0.35 || tauEstimate === -1) {
            return null;
        }
    }

    // 4. Interpolación parabólica para precisión sub-muestra (< 1 cent)
    let betterTau = tauEstimate;
    if (tauEstimate > 1 && tauEstimate < tauMax) {
        const s0 = cmnd[tauEstimate - 1];
        const s1 = cmnd[tauEstimate];
        const s2 = cmnd[tauEstimate + 1];
        const denom = 2 * (2 * s1 - s2 - s0);
        if (Math.abs(denom) > 1e-9) {
            betterTau = tauEstimate + (s2 - s0) / denom;
        }
    }

    const frequency = sampleRate / betterTau;
    const confidence = Math.max(0, Math.min(1, 1 - cmnd[tauEstimate]));

    return { frequency, confidence, rms };
}
