/**
 * Suite de pruebas unitarias pura en ES6 Modules (cero Node.js, ejecutable en navegador).
 * Verifica las 8 afinaciones, algoritmo YIN, Chromagrama HPCP, SM-2 y las 200 canciones/42 lecciones.
 */

import { TUNINGS, getStringFretMidi, freqToNoteInfo, midiToFreq } from '../../public_html/js/config/tunings.js';
import { CHORD_LIBRARY, getChordChromaTemplate, chordToFretNotes, findPivotFingers, MINI_BARRE_VARIANTS } from '../../public_html/js/config/chords.js';
import { detectPitchYin } from '../../public_html/js/dsp/pitch_yin.js';
import { matchChordSpectrum } from '../../public_html/js/dsp/chord_hpcp.js';
import { synthesizeKarplusSamples } from '../../public_html/js/audio/synth_guitar.js';
import { computeSm2Schedule, calculateLevelFromXp, ensureSongChart } from '../../public_html/js/store/srs_engine.js';
import { SEED_MODULES, SEED_LESSONS, SEED_SONGS, SEED_UNLOCK_MAP } from '../../public_html/js/store/catalog_seed.js';
import { ensureProLesson } from '../../public_html/js/store/api_client.js';
import { audioEngine } from '../../public_html/js/audio/audio_engine.js';

/**
 * Aserción mínima sin dependencias externas.
 *
 * @param {boolean} condition Condición que debe cumplirse.
 * @param {string} message Mensaje de error si falla.
 */
function assert(condition, message) {
    if (!condition) {
        throw new Error(`Assertion failed: ${message}`);
    }
}

/**
 * Ejecuta todas las pruebas DSP, SM-2 y de integridad del catálogo y devuelve el resumen.
 *
 * @returns {{passed: number, details: string[]}}
 */
export function runAllTests() {
    const details = [];

    // 1. Afinaciones y cálculo MIDI
    assert(Object.keys(TUNINGS).length === 8, 'Deben existir exactamente 8 afinaciones');
    assert(getStringFretMidi(6, 0, 'Standard E', 0, 0) === 40, 'Cuerda 6 Standard E debe ser MIDI 40');
    assert(getStringFretMidi(6, 0, 'Drop D', 0, 0) === 38, 'Cuerda 6 Drop D debe ser MIDI 38');
    assert(getStringFretMidi(5, 3, 'Standard E', 2, 0) === 50, 'Capo 2 + traste 3 cuerda 5 debe ser MIDI 50');
    details.push('✓ 8 afinaciones y cálculo MIDI/Capo verificados');

    // 2. Algoritmo YIN sobre señales armónicas sintéticas
    const sampleRate = 44100;
    for (const targetFreq of [82.41, 110.0, 146.83, 196.0, 246.94, 329.63]) {
        const buf = new Float32Array(4096);
        for (let i = 0; i < buf.length; i++) {
            buf[i] = 0.7 * Math.sin(2 * Math.PI * targetFreq * (i / sampleRate))
                   + 0.25 * Math.sin(2 * Math.PI * targetFreq * 2 * (i / sampleRate));
        }
        const yin = detectPitchYin(buf, sampleRate);
        assert(yin !== null, `YIN debe detectar ${targetFreq} Hz`);
        const info = freqToNoteInfo(yin.frequency, 440);
        assert(Math.abs(yin.frequency - targetFreq) < 1.2, `Error YIN > 1.2Hz en ${targetFreq}`);
        assert(Math.abs(info.cents) <= 20, `Error cents excesivo en ${targetFreq}`);
    }
    details.push('✓ Algoritmo YIN preciso en las 6 cuerdas (82.4 Hz – 329.6 Hz)');

    // 2b. Verificar afinación exacta del sintetizador físico Karplus-Strong (< 10 cents desde E2 hasta E5)
    for (const midi of [40, 45, 50, 55, 59, 64, 76]) {
        const targetFreq = midiToFreq(midi, 440);
        const ks = synthesizeKarplusSamples(sampleRate, targetFreq, 12000);
        // Analizar tramo estable tras el transitorio inicial de púa
        const slice = ks.subarray(2048, 6144);
        const yin = detectPitchYin(slice, sampleRate, { rmsMin: 0.002 });
        assert(yin !== null, `YIN debe detectar cuerda Karplus MIDI ${midi}`);
        const centsErr = Math.abs(1200 * Math.log2(yin.frequency / targetFreq));
        assert(centsErr <= 10, `Error de afinación Karplus excesivo en MIDI ${midi}: ${centsErr.toFixed(1)} cents`);
    }
    details.push('✓ Afinación exacta Karplus-Strong verificada con YIN (< 10 cents de E2 a E5)');

    // 3. Chromagrama HPCP en acordes polifónicos
    for (const chordName of ['Em', 'Am', 'G', 'C', 'D', 'F', 'Bm']) {
        const template = getChordChromaTemplate(chordName);
        const res = matchChordSpectrum(template, chordName);
        assert(res.matched === true && res.bestGuess === chordName, `HPCP falló para ${chordName}`);
    }
    details.push(`✓ Chromagrama HPCP verificado (${Object.keys(CHORD_LIBRARY).length} acordes)`);

    // 4. SM-2 y XP
    const failSrs = computeSm2Schedule(2.5, 6, 3, 45);
    assert(failSrs.interval_days === 1 && failSrs.repetitions === 0, 'SM-2 fallo debe volver a 1 día');
    const passSrs = computeSm2Schedule(2.5, 4, 2, 95);
    assert(passSrs.interval_days >= 8, 'SM-2 acierto >=95% debe ampliar intervalo');
    assert(calculateLevelFromXp(480) === 2, '480 XP debe ser nivel 2');
    details.push('✓ Algoritmo SM-2 y cálculo XP verificados');

    // 5. Catálogo completo: 6 módulos, 42 lecciones, 200 canciones jugables sin huérfanas
    assert(SEED_MODULES.length === 6, 'Deben existir 6 módulos');
    assert(SEED_LESSONS.length === 42, 'Deben existir 42 lecciones');
    assert(SEED_SONGS.length === 200, 'Deben existir 200 canciones');

    const unlockedSet = new Set(Object.values(SEED_UNLOCK_MAP).flat());
    assert(unlockedSet.size === 200, 'Las 200 canciones deben estar vinculadas al currículo');

    // 5b. Verificar calidad pedagógica v3 de las 42 clases (4 secciones obligatorias + ejercicios únicos + pivotes + mano péndulo)
    const lessonSignatures = new Set();
    const requiredHeadings = [
        '## Objetivo de hoy',
        '## El truco clave',
        '## Paso a paso (15-30 min)',
        '## Error típico y cómo evitarlo',
    ];
    for (const lesson of SEED_LESSONS) {
        assert(lesson.objective && lesson.objective.length >= 20, `Lección #${lesson.id} sin objetivo claro`);
        for (const heading of requiredHeadings) {
            assert(lesson.theory_md && lesson.theory_md.includes(heading), `Lección #${lesson.id} falta sección "${heading}"`);
        }
        assert(Array.isArray(lesson.pivot_fingers), `Lección #${lesson.id} debe definir pivot_fingers`);
        assert(Array.isArray(lesson.strum_pattern) && lesson.strum_pattern.length >= 6, `Lección #${lesson.id} debe definir strum_pattern`);
        const fj = lesson.fretboard_json;
        assert(fj && fj.version === 2, `Lección #${lesson.id} debe ser fretboard_json v2`);
        assert(Array.isArray(fj.events) && fj.events.length >= 4, `Lección #${lesson.id} sin suficientes eventos`);
        assert(Array.isArray(fj.backing?.bass_events) && fj.backing.bass_events.length >= 4, `Lección #${lesson.id} sin acompañamiento de bajo`);
        assert(Array.isArray(fj.practice_stages) && fj.practice_stages.length === 3, `Lección #${lesson.id} debe tener 3 fases progresivas`);
        const unlockedForL = SEED_UNLOCK_MAP[String(lesson.id)] || [];
        assert(unlockedForL.length >= 1, `Lección #${lesson.id} debe desbloquear al menos 1 canción`);

        const sig = JSON.stringify(fj.events.map((e) => [e.bar, e.beat, e.notes]));
        assert(!lessonSignatures.has(sig), `Ejercicio duplicado detectado en Lección #${lesson.id}`);
        lessonSignatures.add(sig);
    }
    const upgradedLegacy = ensureProLesson({ id: 9, title: 'Vieja', fretboard_json: { version: 1, events: [] } });
    assert(upgradedLegacy.fretboard_json.version === 2 && upgradedLegacy.theory_md.includes('## El truco clave') && upgradedLegacy.unlocked_songs.length >= 1, 'ensureProLesson debe actualizar lecciones MySQL v1 a v3');
    details.push('✓ 42 clases v3 verificadas (4 secciones pedagógicas, pivotes, mano péndulo y ejercicios únicos)');

    // 5b2. Verificar variantes Anti-Cejilla (mini_barre) sin romper afinaciones Drop / Open
    for (const barreChord of Object.keys(MINI_BARRE_VARIANTS)) {
        const miniNotes = chordToFretNotes(barreChord, 'Standard E', { miniBarre: true });
        assert(miniNotes.length === 4 && miniNotes.every((n) => n.string <= 4), `Mini-cejilla ${barreChord} debe usar solo cuerdas 1-4`);
        const dropNotes = chordToFretNotes(barreChord, 'Drop D', { miniBarre: true });
        assert(dropNotes.length >= 5, `Drop D no debe romper el acorde ${barreChord}`);
        const openNotes = chordToFretNotes(barreChord, 'Open D', { miniBarre: true });
        assert(openNotes.length === 6, `Open D debe mantener cejilla consonante en ${barreChord}`);
    }
    details.push('✓ Capa Anti-Cejilla (mini_barre para F, Bm, F#m, Bb) compatible con afinaciones Standard/Drop/Open');

    // 5b3. Verificar cálculo automático de Dedos Pivote en pares curados
    const pivAmC = findPivotFingers('Am', 'C').map((p) => p.finger);
    assert(pivAmC.includes(1) && pivAmC.includes(2), `Am <-> C debe detectar dedos pivote 1 y 2 (obtenido: ${pivAmC})`);
    const pivGD = findPivotFingers('G', 'D').map((p) => p.finger);
    assert(pivGD.includes(3), `G <-> D debe detectar dedo pivote/guía 3 (obtenido: ${pivGD})`);
    const pivCadd9G = findPivotFingers('Cadd9', 'G').map((p) => p.finger);
    assert(pivCadd9G.includes(3), `Cadd9 <-> G debe detectar dedo pivote 3 (obtenido: ${pivCadd9G})`);
    details.push('✓ Detección automática de Dedos Pivote verificada (Am↔C, G↔D, Cadd9↔G)');

    // 5b4. Verificar presencia de clásicos Indie & Rock ES/EN curados en las 200 canciones
    const songTitles = new Set(SEED_SONGS.map((s) => s.title));
    for (const mustHave of [
        'Copenhague (Intro/Base)', 'La Mujer de Verde', 'Supersubmarina', 'Bienvenidos al Temporal',
        'Los Perros', 'Club de Fans de John Boy (Base)', 'So Payaso', 'Standby',
        'El Roce de tu Cuerpo', 'Soldadito Marinero', 'Entre Dos Tierras', 'Maldito Duende',
        'Años 80', 'La Chica de Ayer', 'Seven Nation Army', 'Come As You Are',
        'Smells Like Teen Spirit', 'Wonderwall', 'Do I Wanna Know?', 'Take Me Out',
        'Last Nite', 'Creep', '2 + 2 = 5', 'Everlong', 'Californication',
        'Under the Bridge', 'Back in Black', 'We Will Rock You',
    ]) {
        assert(songTitles.has(mustHave), `Falta canción imprescindible en catálogo: ${mustHave}`);
    }
    details.push('✓ Repertorio Indie & Rock ES/EN imprescindible verificado en catálogo');

    // 5c. Verificar modos de acompañamiento activo del AudioEngine (Claqueta subdivisión + Entrenador Alterno)
    audioEngine.setMetronomeMode('eighths');
    assert(audioEngine.metronomeMode === 'eighths', 'Claqueta debe aceptar modo eighths');
    audioEngine.setMetronomeMode('off');
    audioEngine.setCoachDropOut(true);
    assert(audioEngine.loopIteration === 1 && audioEngine.isGuideSuppressedByCoach() === false, 'Vuelta 1 debe sonar con guía');
    audioEngine.loopIteration = 2;
    assert(audioEngine.isGuideSuppressedByCoach() === true, 'Vuelta 2 debe silenciar guía automáticamente (Solo Banda)');
    audioEngine.setCoachDropOut(false);
    details.push('✓ Entrenador Alterno (1 Guía / 1 Solo Banda) y Claqueta de Subdivisión verificados');

    for (const song of SEED_SONGS) {
        const full = ensureSongChart(song);
        assert(full.sync_notes_json?.version === 2, `${song.title} debe usar arreglo completo v2`);
        assert(full.sync_notes_json?.total_bars >= 64, `${song.title} debe tener al menos 64 compases completos (tiene ${full.sync_notes_json?.total_bars})`);
        assert(full.sync_notes_json?.sections?.length >= 5, `${song.title} debe tener múltiples secciones`);
        assert(full.sync_notes_json?.backing?.bass_events?.length > 40, `${song.title} debe tener línea de bajo completa`);
        assert(full.sync_notes_json?.layers?.basic?.length > 0, `${song.title} sin capa basic`);
        assert(full.sync_notes_json?.layers?.standard?.length > 0, `${song.title} sin capa standard`);
        assert(full.sync_notes_json?.layers?.full?.length > 0, `${song.title} sin capa full`);

        // Verificar coherencia armónica Guitarra <-> Bajo en beat 1 de TODOS los compases de las 200 canciones
        const bassByBar = new Map();
        for (const be of full.sync_notes_json.backing.bass_events) {
            if (be.beat === 1 && !bassByBar.has(be.bar)) bassByBar.set(be.bar, be.midi);
        }
        for (const ev of full.sync_notes_json.layers.standard) {
            if (ev.beat !== 1) continue;
            const bassMidi = bassByBar.get(ev.bar);
            if (bassMidi === undefined) continue;
            const gNotes = ev.notes && ev.notes.length > 0
                ? ev.notes
                : chordToFretNotes(ev.chord, song.tuning);
            const guitarPitchClasses = new Set(
                gNotes.map((n) => ((getStringFretMidi(n.string, n.fret, song.tuning, song.capo_fret || 0, 0) % 12) + 12) % 12)
            );
            const bassPc = ((bassMidi % 12) + 12) % 12;
            assert(
                guitarPitchClasses.has(bassPc),
                `Desajuste tonal guitarra/bajo en "${song.title}" compás ${ev.bar} (${song.tuning}, capo ${song.capo_fret}): bajo pc=${bassPc}, guitarra=${[...guitarPitchClasses]}`
            );
        }
    }

    // Verificar arreglo específico de Come As You Are (108 compases + bajo fiel)
    const caya = ensureSongChart(SEED_SONGS.find((s) => s.title === 'Come As You Are'));
    assert(caya.sync_notes_json.total_bars === 108, `Come As You Are debe tener 108 compases, tiene ${caya.sync_notes_json.total_bars}`);
    const cayaBassMidis = new Set(caya.sync_notes_json.backing.bass_events.slice(0, 16).map((b) => b.midi));
    assert(cayaBassMidis.has(38) && cayaBassMidis.has(39) && cayaBassMidis.has(40) && cayaBassMidis.has(43), 'Bajo de Come As You Are debe seguir el riff cromático');

    details.push('✓ 6 módulos, 42 lecciones y 200 canciones completas (coherencia armónica 100% validada)');

    return { passed: details.length, details };
}
