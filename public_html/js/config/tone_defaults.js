/**
 * Perfiles predeterminados de amplificador y pedales para el Asistente de Tono
 * y el motor de síntesis Web Audio.
 */

export const AMP_PROFILES = {
    clean: {
        label: 'Clean (Limpio Cristalino)',
        gain: 18,
        bass: 55,
        mid: 52,
        treble: 68,
        driveAmount: 0.04,
        cabCutoffHz: 4200,
        defaultDelayMs: 220,
        defaultDelayMix: 15,
        tipsEs: 'Usa pastilla de mástil o intermedia para arpegios cálidos con buena definición.',
    },
    crunch: {
        label: 'Crunch (Saturación Británica)',
        gain: 45,
        bass: 58,
        mid: 65,
        treble: 64,
        driveAmount: 0.25,
        cabCutoffHz: 3600,
        defaultDelayMs: 110,
        defaultDelayMix: 10,
        tipsEs: 'Saturación dinámica ideal para indie y rock clásico: limpia al tocar suave con la púa.',
    },
    overdrive: {
        label: 'Overdrive (Rock con Pegada)',
        gain: 68,
        bass: 60,
        mid: 62,
        treble: 66,
        driveAmount: 0.48,
        cabCutoffHz: 3300,
        defaultDelayMs: 90,
        defaultDelayMix: 8,
        tipsEs: 'Pastilla de puente recomendada; recorta ligeramente medios si tocas power chords rápidos.',
    },
    fuzz: {
        label: 'Fuzz (Garage / Stoner / Indie)',
        gain: 84,
        bass: 68,
        mid: 48,
        treble: 60,
        driveAmount: 0.78,
        cabCutoffHz: 2700,
        defaultDelayMs: 75,
        defaultDelayMix: 6,
        tipsEs: 'Sube el volumen de la guitarra al 10 para riffs gruesos y usa notas sueltas o quintas.',
    },
    high_gain: {
        label: 'High Gain (Metal / Modern Rock)',
        gain: 92,
        bass: 66,
        mid: 42,
        treble: 72,
        driveAmount: 0.90,
        cabCutoffHz: 3100,
        defaultDelayMs: 60,
        defaultDelayMix: 5,
        tipsEs: 'Pastilla humbucker de puente y palm muting firme cerca de las selletas para controlar graves.',
    },
};

export const PICKUP_LABELS = {
    neck: 'Mástil (Cálida / Redonda)',
    middle: 'Centro (Equilibrada)',
    bridge: 'Puente (Brillante / Con ataque)',
    neck_middle: 'Mástil + Centro (Campana Indie)',
    bridge_middle: 'Puente + Centro (Funk / Brillante)',
};

/**
 * Normaliza un objeto tone_preset_json (como los de seed_songs.sql) rellenando
 * valores por defecto seguros para el Asistente de Tono y el sintetizador.
 *
 * @param {object | null | undefined} rawPreset Ficha parcial almacenada en base de datos.
 * @returns {object} Ficha completa con EQ, ganancia, delay, reverb y consejo.
 */
export function resolveTonePreset(rawPreset) {
    const preset = rawPreset || {};
    const ampKey = AMP_PROFILES[preset.amp] ? preset.amp : 'crunch';
    const base = AMP_PROFILES[ampKey];

    return {
        amp: ampKey,
        ampLabel: base.label,
        pickup: preset.pickup || 'bridge',
        pickupLabel: PICKUP_LABELS[preset.pickup] || PICKUP_LABELS.bridge,
        gain: preset.gain ?? base.gain,
        bass: preset.bass ?? base.bass,
        mid: preset.mid ?? base.mid,
        treble: preset.treble ?? base.treble,
        reverb: preset.reverb ?? 25,
        delay_ms: preset.delay_ms ?? base.defaultDelayMs,
        delay_mix: preset.delay_mix ?? base.defaultDelayMix,
        driveAmount: base.driveAmount,
        cabCutoffHz: base.cabCutoffHz,
        tips_es: preset.tips_es || base.tipsEs,
    };
}
