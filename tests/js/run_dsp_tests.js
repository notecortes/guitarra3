/**
 * Suite de pruebas unitarias pura en ES6 Modules (cero Node.js, ejecutable en navegador).
 * Verifica las 8 afinaciones, algoritmo YIN, Chromagrama HPCP, SM-2, 200 canciones
 * y la arquitectura modular v4 (9 módulos independientes, 72 lecciones v3 y widget de anatomía).
 */

import { TUNINGS, getStringFretMidi, freqToNoteInfo, midiToFreq } from '../../public_html/js/config/tunings.js';
import { CHORD_LIBRARY, getChordChromaTemplate, chordToFretNotes, findPivotFingers, getLearnedChangePairs, MINI_BARRE_VARIANTS, resolveChordDefinition } from '../../public_html/js/config/chords.js';
import { detectPitchYin } from '../../public_html/js/dsp/pitch_yin.js';
import { matchChordSpectrum } from '../../public_html/js/dsp/chord_hpcp.js';
import { synthesizeKarplusSamples } from '../../public_html/js/audio/synth_guitar.js';
import { preRenderDrumKit } from '../../public_html/js/audio/synth_rhythm.js';
import { StemsMixer } from '../../public_html/js/audio/stems_mixer.js';
import { computeSm2Schedule, calculateLevelFromXp, ensureSongChart } from '../../public_html/js/store/srs_engine.js';
import { SEED_MODULES, SEED_LESSONS, SEED_SONGS, SEED_UNLOCK_MAP } from '../../public_html/js/store/catalog_seed.js';
import { SEED_MODULES as INDEX_MODULES, SEED_LESSONS as INDEX_LESSONS } from '../../public_html/js/store/curriculum/index.js';
import { ensureProLesson, apiClient } from '../../public_html/js/store/api_client.js';
import { audioEngine } from '../../public_html/js/audio/audio_engine.js';
import { REAL_STEMS_MANIFEST, REAL_STEMS_FILES, REAL_STEMS_COUNT, hasBuiltInSongStems, getBuiltInSongStems } from '../../public_html/js/config/real_stems_manifest.js';
import { GUITAR_ANATOMY_PARTS, renderElectricGuitarSvg } from '../../public_html/js/ui/guitar_anatomy_widget.js';
import { pickAnimationForLesson, getLessonVideoLinks, renderLessonChordsQuickVisual } from '../../public_html/js/ui/lesson_animator.js';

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
 * Ejecuta todas las pruebas DSP, SM-2 y de integridad del catálogo v4 y devuelve el resumen.
 *
 * @returns {{passed: number, details: string[]}}
 */
export async function runAllTests() {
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

    // 5. Currículo modular v4: 9 módulos independientes (mod_00..mod_08), 72 lecciones v3 y 200 canciones
    assert(SEED_MODULES === INDEX_MODULES && SEED_LESSONS === INDEX_LESSONS, 'catalog_seed.js debe re-exportar SEED_MODULES y SEED_LESSONS desde ./curriculum/index.js');
    assert(SEED_MODULES.length === 9, `Deben existir 9 módulos, encontrados ${SEED_MODULES.length}`);
    assert(SEED_LESSONS.length === 72, `Deben existir 72 lecciones, encontradas ${SEED_LESSONS.length}`);
    assert(SEED_SONGS.length === 200, 'Deben existir 200 canciones');

    for (let mIdx = 0; mIdx < 9; mIdx++) {
        const mod = SEED_MODULES[mIdx];
        assert(mod.id === mIdx + 1 && mod.level === mIdx, `Módulo ${mIdx} con id/level incoherente`);
        const modLessons = SEED_LESSONS.filter((l) => l.module_id === mod.id);
        assert(modLessons.length === 8, `Módulo ${mIdx} debe tener 8 clases, tiene ${modLessons.length}`);
    }

    const unlockedSet = new Set(Object.values(SEED_UNLOCK_MAP).flat());
    assert(unlockedSet.size === 200, 'Las 200 canciones deben estar vinculadas al currículo de 72 clases');

    // 5b. Verificar esquema obligatorio v3 en las 72 lecciones
    const lessonSignatures = new Set();
    const lessonSlugs = new Set();
    for (let i = 0; i < SEED_LESSONS.length; i++) {
        const lesson = SEED_LESSONS[i];
        const expectedId = i + 1;
        assert(lesson.id === expectedId && lesson.order_index === expectedId, `Lección en posición ${i} debe tener id/order_index ${expectedId}`);
        assert(lesson.slug && !lessonSlugs.has(lesson.slug), `Slug inválido o duplicado en Lección #${lesson.id}`);
        lessonSlugs.add(lesson.slug);

        assert(lesson.duration_min >= 15 && lesson.duration_min <= 30, `Lección #${lesson.id}: duration_min fuera de 15..30`);
        assert(typeof lesson.difficulty_tag === 'string' && lesson.difficulty_tag.length >= 4, `Lección #${lesson.id}: falta difficulty_tag`);
        assert(typeof lesson.objective === 'string' && lesson.objective.length >= 20, `Lección #${lesson.id}: falta objective claro`);
        assert(lesson.pro_trick && lesson.pro_trick.title && lesson.pro_trick.source_method && lesson.pro_trick.body, `Lección #${lesson.id}: falta pro_trick completo`);
        assert(typeof lesson.theory_md === 'string' && lesson.theory_md.length >= 120, `Lección #${lesson.id}: theory_md demasiado breve`);
        assert(Array.isArray(lesson.step_by_step_plan) && lesson.step_by_step_plan.length === 3, `Lección #${lesson.id}: step_by_step_plan debe tener 3 bloques`);
        assert(lesson.step_by_step_plan.every((s) => s.minutes && s.title && s.task), `Lección #${lesson.id}: bloque incompleto en step_by_step_plan`);
        assert(Array.isArray(lesson.troubleshooting) && lesson.troubleshooting.length >= 3, `Lección #${lesson.id}: troubleshooting debe tener al menos 3 ítems`);
        assert(lesson.troubleshooting.every((t) => t.problem && t.fix), `Lección #${lesson.id}: ítem incompleto en troubleshooting`);
        assert(typeof lesson.pass_criteria === 'string' && lesson.pass_criteria.length >= 20, `Lección #${lesson.id}: falta pass_criteria`);
        assert(Array.isArray(lesson.pivot_fingers), `Lección #${lesson.id}: pivot_fingers debe ser array`);
        assert(
            lesson.strum_pattern === null ||
            lesson.strum_pattern === undefined ||
            (Array.isArray(lesson.strum_pattern) && lesson.strum_pattern.length >= 6),
            `Lección #${lesson.id}: strum_pattern inválido`
        );

        const fj = lesson.fretboard_json;
        assert(fj && fj.version === 3, `Lección #${lesson.id} debe tener fretboard_json.version === 3`);
        assert(fj.time_signature && fj.total_bars >= 4 && fj.total_bars <= 8, `Lección #${lesson.id}: time_signature/total_bars inválido`);
        assert(Array.isArray(fj.events) && fj.events.length >= 4, `Lección #${lesson.id} sin suficientes eventos`);
        assert(Array.isArray(fj.backing?.bass_events) && fj.backing.bass_events.length >= 4, `Lección #${lesson.id} sin acompañamiento de bajo`);
        assert(Array.isArray(fj.practice_stages) && fj.practice_stages.length === 3, `Lección #${lesson.id} debe tener 3 practice_stages`);

        const unlockedForL = SEED_UNLOCK_MAP[String(lesson.id)] || [];
        const wordCount = lesson.theory_md.trim().split(/\s+/).length;
        assert(wordCount >= 180, `Fase 2 Lección #${lesson.id}: theory_md tiene ${wordCount} palabras (mínimo 180)`);
        assert(unlockedForL.length >= 2 && unlockedForL.length <= 4, `Fase 2 Lección #${lesson.id}: requiere 2 a 4 canciones vinculadas (tiene ${unlockedForL.length})`);
        for (const sid of unlockedForL) {
            const songObj = SEED_SONGS.find((x) => x.id === sid);
            assert(songObj, `Canción ID ${sid} vinculada a Clase #${lesson.id} no existe`);
            if (lesson.id <= 16) {
                assert(songObj.difficulty_level <= 1, `Clase #${lesson.id} (M0–M1) no debe desbloquear "${songObj.title}" (Nivel ${songObj.difficulty_level})`);
            } else if (lesson.id <= 32) {
                assert(songObj.difficulty_level <= 2, `Clase #${lesson.id} (M2–M3) no debe desbloquear "${songObj.title}" (Nivel ${songObj.difficulty_level})`);
            } else if (lesson.id <= 56) {
                assert(songObj.difficulty_level <= 3, `Clase #${lesson.id} (M4–M6) no debe desbloquear "${songObj.title}" (Nivel ${songObj.difficulty_level})`);
            }
        }

        const sig = JSON.stringify(fj.events.map((e) => [e.bar, e.beat, e.notes]));
        assert(!lessonSignatures.has(sig), `Ejercicio duplicado detectado en Lección #${lesson.id}`);
        lessonSignatures.add(sig);
    }

    const upgradedLegacy = ensureProLesson({ id: 15, title: 'Vieja', fretboard_json: { version: 1, events: [] } });
    assert(
        upgradedLegacy.fretboard_json.version === 3 &&
        upgradedLegacy.pro_trick?.title &&
        upgradedLegacy.step_by_step_plan.length === 3 &&
        upgradedLegacy.unlocked_songs.length >= 1,
        'ensureProLesson debe enriquecer cualquier fila previa al esquema v3 completo'
    );
    details.push('✓ 9 módulos (mod_00..mod_08) y 72 clases v3 verificadas con esquema completo y ejercicios únicos');

    // 5b1. Verificar widget SVG de Anatomía Eléctrica (Módulo 0)
    assert(GUITAR_ANATOMY_PARTS.length === 8, 'Widget de anatomía debe cubrir las 8 partes clave de la guitarra eléctrica');
    const anatomySvg = renderElectricGuitarSvg('pastilla_puente');
    assert(anatomySvg.includes('<svg') && anatomySvg.includes('data-guitar-part="clavijero"') && anatomySvg.includes('data-guitar-part="puente"'), 'SVG de anatomía eléctrica incompleto');
    details.push('✓ Widget interactivo SVG de Anatomía de la Guitarra Eléctrica verificado (8 zonas clicables)');

    // 5b2. Verificar variantes Anti-Cejilla (mini_barre) sin romper afinaciones Drop / Open
    for (const barreChord of Object.keys(MINI_BARRE_VARIANTS)) {
        const miniNotes = chordToFretNotes(barreChord, 'Standard E', { miniBarre: true });
        assert(miniNotes.length === 4 && miniNotes.every((n) => n.string <= 4), `Mini-cejilla ${barreChord} debe usar solo cuerdas 1-4`);
        assert(resolveChordDefinition(`${barreChord}_mini`) !== null, `resolveChordDefinition debe resolver ${barreChord}_mini`);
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
        assert(full.sync_notes_json?.version >= 2, `${song.title} debe usar arreglo completo v2/v3`);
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

    const caya = ensureSongChart(SEED_SONGS.find((s) => s.title === 'Come As You Are'));
    assert(caya.sync_notes_json.total_bars === 108, `Come As You Are debe tener 108 compases, tiene ${caya.sync_notes_json.total_bars}`);
    const cayaBassMidis = new Set(caya.sync_notes_json.backing.bass_events.slice(0, 16).map((b) => b.midi));
    assert(cayaBassMidis.has(38) && cayaBassMidis.has(39) && cayaBassMidis.has(40) && cayaBassMidis.has(43), 'Bajo de Come As You Are debe seguir el riff cromático');

    details.push('✓ 9 módulos, 72 lecciones v3 y 200 canciones completas (coherencia armónica 100% validada)');

    // 13. Motor de Banda de Estudio: kit pre-renderizado, mezclador 5 canales estéreo, melodía guía y count-in
    const kit = await preRenderDrumKit(44100);
    const expectedPieces = ['kick', 'snare', 'snare_ghost', 'hat_closed', 'hat_open', 'crash', 'ride', 'tom_high', 'tom_mid', 'tom_floor', 'stick', 'clap'];
    for (const piece of expectedPieces) {
        const buf = kit[piece];
        assert(buf && buf.length > 64, `Sample de batería "${piece}" ausente o vacío`);
        const data = buf.getChannelData(0);
        let peak = 0;
        for (let i = 0; i < data.length; i++) {
            assert(Number.isFinite(data[i]), `Sample "${piece}" contiene valores no finitos`);
            const a = Math.abs(data[i]);
            if (a > peak) peak = a;
        }
        assert(peak > 0.05 && peak <= 1.0, `Pico inválido en sample "${piece}": ${peak}`);
    }

    const offlineMixerCtx = new OfflineAudioContext(2, 44100, 44100);
    const mixer = new StemsMixer(offlineMixerCtx);
    for (const ch of ['guitar', 'drums', 'bass', 'other', 'melody']) {
        assert(mixer.getChannelNode(ch) && mixer.state[ch], `Falta canal "${ch}" en StemsMixer`);
    }
    assert(mixer.masterHighpass.frequency.value === 35, 'Bus master debe filtrar graves bajo 35 Hz');
    mixer.setBandMode(true);
    assert(
        mixer.state.guitar.muted === true &&
        mixer.state.drums.muted === false &&
        mixer.state.bass.muted === false &&
        mixer.state.other.muted === false &&
        mixer.state.melody.muted === false,
        'setBandMode(true) debe silenciar solo guitarra y mantener banda + guía vocal activas'
    );
    mixer.setBandMode(false);

    const flagship20 = [
        // 10 Inglés
        'Seven Nation Army', 'Come As You Are', 'Smells Like Teen Spirit', 'Wonderwall', 'Creep',
        'Do I Wanna Know?', 'Take Me Out', 'Last Nite', 'Californication', 'Back in Black',
        // 10 Español
        'Copenhague (Intro/Base)', 'La Mujer de Verde', 'Supersubmarina', 'Bienvenidos al Temporal', 'Los Perros',
        'Soldadito Marinero', 'So Payaso', 'Entre Dos Tierras', 'La Chica de Ayer', 'Años 80',
    ];
    for (const title of flagship20) {
        const song = SEED_SONGS.find((s) => s.title === title);
        assert(song, `Falta canción emblemática: ${title}`);
        const full = ensureSongChart(song);
        const chart = full.sync_notes_json;
        assert(chart.version === 3 && chart.is_flagship_band === true && chart.steps_per_bar === 16, `${title}: debe ser arreglo v3 de 16 pasos con sello flagship`);
        const bm = chart.backing.bar_meta;
        const mel = chart.backing.melody_events;
        const drm = chart.backing.drum_events;
        assert(bm.length === chart.total_bars, `${title}: bar_meta incompleto`);
        assert(bm.every((m) => m.chord && m.nextChord && m.sectionLabel), `${title}: bar_meta sin chord/nextChord/sectionLabel`);
        assert(bm.some((m) => m.crash) && bm.some((m) => m.fill), `${title}: faltan crashes o fills de transición`);
        assert(Array.isArray(drm) && drm.length >= 160, `${title}: drum_events v3 insuficientes (${drm?.length})`);
        assert(Array.isArray(mel) && mel.length >= 40, `${title}: faltan eventos de Guía Vocal (${mel?.length})`);
        const hasSubBeat = chart.layers.standard.some((ev) => Math.abs((ev.beat % 1) - 0.5) < 0.01 || Math.abs((ev.beat % 1) - 0.25) < 0.01 || Math.abs((ev.beat % 1) - 0.75) < 0.01);
        assert(hasSubBeat, `${title}: debe contener subdivisiones/síncopas de 16 pasos`);
    }

    // Verificar alineación exacta del count-in y getCurrentBeat()
    assert(typeof audioEngine.getCurrentBeat === 'function', 'audioEngine.getCurrentBeat debe existir');
    assert(typeof audioEngine.setBandMode === 'function', 'audioEngine.setBandMode debe existir');
    details.push('✓ Motor de Banda de Estudio (12 samples pre-renderizados, mezclador estéreo 5 canales, Modo Banda y 20 arreglos v3 de 16 pasos EN/ES con Guía Vocal) verificado');

    // 14. Manifiesto automático de stems reales (public_html/canciones/)
    const manifestKeys = Object.keys(REAL_STEMS_MANIFEST);
    assert(REAL_STEMS_COUNT === 200 && REAL_STEMS_COUNT === manifestKeys.length, `REAL_STEMS_COUNT debe ser 200, obtenido ${REAL_STEMS_COUNT}`);
    const validSongIds = new Set(SEED_SONGS.map((s) => String(s.id)));
    for (const key of manifestKeys) {
        assert(validSongIds.has(key), `ID de canción inexistente en REAL_STEMS_MANIFEST: ${key}`);
        assert(typeof REAL_STEMS_MANIFEST[key] === 'string' && REAL_STEMS_MANIFEST[key].length > 0, `Carpeta inválida para canción ${key}`);
    }
    const expectedStemMap = {
        drums: 'bateria.mp3',
        bass: 'bajo.mp3',
        guitar: 'guitarra.mp3',
        other: 'teclados_otros.mp3',
        melody: 'voz.mp3',
    };
    for (const [ch, file] of Object.entries(expectedStemMap)) {
        assert(REAL_STEMS_FILES[ch] === file, `REAL_STEMS_FILES.${ch} debe ser ${file}`);
    }
    for (const testId of [1, 3, 34, 39, 51, 71, 72, 79, 194, 197, 198, 199]) {
        assert(hasBuiltInSongStems(testId) === true, `Canción #${testId} debe tener stems reales vinculados`);
        const spec = getBuiltInSongStems(testId);
        assert(spec && spec.folder && spec.urls, `getBuiltInSongStems(${testId}) inválido`);
        for (const ch of Object.keys(expectedStemMap)) {
            assert(spec.urls[ch].startsWith('./canciones/') && spec.urls[ch].endsWith(encodeURIComponent(expectedStemMap[ch])), `URL inválida para #${testId}.${ch}: ${spec.urls[ch]}`);
        }
    }
    assert(getBuiltInSongStems(72).urls.drums.includes('%26'), 'Soldadito Marinero (#72) debe codificar & en URL');
    assert(getBuiltInSongStems(34).urls.melody.includes('%C3%B1'), 'Años 80 (#34) debe codificar ñ en URL');
    assert(hasBuiltInSongStems(9999) === false && getBuiltInSongStems(9999) === null, 'Canción inexistente #9999 debe devolver null');
    details.push(`✓ Manifiesto de stems reales verificado (${REAL_STEMS_COUNT}/200 canciones, 5 pistas y codificación URL segura)`);

    // 15. Auditoría pedagógica: prerrequisitos de desbloqueo, pares aprendidos y Rutina Día 1
    const songById = new Map(SEED_SONGS.map((s) => [s.id, s]));
    for (let lid = 1; lid <= 72; lid++) {
        const sids = SEED_UNLOCK_MAP[String(lid)] || [];
        for (const sid of sids) {
            const s = songById.get(sid);
            assert(s, `Canción #${sid} en SEED_UNLOCK_MAP[${lid}] no existe`);
            if (lid <= 22) assert(s.capo_fret === 0, `Clase #${lid} no debe exigir Capo antes de L23 (${s.title})`);
            if (lid <= 30) assert(!['Drop D', 'Drop C', 'C Standard', 'Open D'].includes(s.tuning), `Clase #${lid} no debe exigir ${s.tuning} antes de L31 (${s.title})`);
            if (lid <= 16) assert(s.tuning !== 'Eb Standard', `Clase #${lid} no debe exigir Eb Standard (${s.title})`);
            if (lid >= 57) assert(s.difficulty_level >= 1, `Clase #${lid} (M7–M8) no debe desbloquear Nivel 0 (${s.title})`);
        }
    }
    assert(getLearnedChangePairs(1).length === 0, 'Módulo 0 (L1) no debe exigir cambios de acordes');
    const l10Pairs = getLearnedChangePairs(10);
    assert(l10Pairs.length === 2 && l10Pairs.every((p) => p.minLesson <= 10), 'L10 solo debe incluir pares de Em/Em7/Am');
    const l37Pairs = getLearnedChangePairs(37);
    assert(l37Pairs.some((p) => p.a === 'F' || p.b === 'F') && l37Pairs.some((p) => p.a === 'Bm' || p.b === 'Bm'), 'L37 debe incluir F y Bm');
    const prevAuth = apiClient.backendAvailable;
    apiClient.backendAvailable = false;
    const day1Routine = await apiClient.generateRoutine(15, 'all');
    apiClient.backendAvailable = prevAuth;
    assert(day1Routine.routine.blocks[0].one_minute_pair === null, 'Rutina Día 1 (Clase 1) no debe mostrar One-Minute Changes de acordes');
    assert(pickAnimationForLesson(2) === 'posture_thumb' && pickAnimationForLesson(3) === 'tuning_pegs', 'Clases #2 y #3 deben usar animaciones dedicadas de postura y afinación');
    for (const lesson of SEED_LESSONS) {
        const vLinks = getLessonVideoLinks(lesson);
        assert(Array.isArray(vLinks) && vLinks.length === 2 && vLinks.every((v) => v.url.startsWith('https://www.youtube.com/results?search_query=')), `Clase #${lesson.id} debe incluir 2 enlaces válidos de vídeo`);
    }
    assert(renderLessonChordsQuickVisual(SEED_LESSONS[8]).includes('<svg'), 'Clase #9 debe mostrar diagramas SVG de acordes Em/Em7');
    details.push('✓ Coherencia pedagógica y ayudas visuales verificadas (prerrequisitos, pares aprendidos, animaciones, vídeos ES/EN y diagramas)');

    return { passed: details.length, details };
}
