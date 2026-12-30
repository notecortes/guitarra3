/**
 * Profesor Visual Animado (100% SVG + CSS Keyframes + Vanilla JS, cero librerías):
 * - Animaciones paso a paso para principiantes absolutos (púa a 45°, presión junto al traste,
 *   lector interactivo de tablatura, mano péndulo, dedos pivote, palm mute, cejilla y expresión).
 * - Traductor en lenguaje sencillo en tiempo real: traduce cualquier evento de tablatura
 *   a instrucciones humanas ("Cuerda 6 gruesa · Traste 0 al aire · Púa hacia ABAJO ↓").
 */

import { mountGuitarAnatomyWidget } from './guitar_anatomy_widget.js';
import { renderChordDiagramSvg } from './changes_view.js';
import { CHORD_LIBRARY } from '../config/chords.js';
import { escapeHtml } from './html_utils.js';

const STRING_DESCRIPTIONS = {
    1: '1ª cuerda (la más fina, abajo en tu guitarra)',
    2: '2ª cuerda (fina)',
    3: '3ª cuerda (intermedia)',
    4: '4ª cuerda (intermedia-gruesa)',
    5: '5ª cuerda (gruesa)',
    6: '6ª cuerda (la más gruesa, arriba cerca de tu cara)',
};

const FINGER_NAMES = {
    0: 'Al aire (no pises con la mano izquierda)',
    1: 'Dedo 1 · Índice (Azul)',
    2: 'Dedo 2 · Medio (Verde)',
    3: 'Dedo 3 · Anular (Naranja)',
    4: 'Dedo 4 · Meñique (Morado)',
};

const TECH_EXPLANATIONS = {
    normal: '',
    pm: ' · Palm Mute (apoya suavemente el canto de la mano derecha en el puente)',
    ho: ' · Hammer-On (golpea el traste con el dedo izquierdo sin volver a usar la púa)',
    po: ' · Pull-Off (suelta pellizcando suavemente hacia abajo)',
    slide_up: ' · Slide ↑ (desliza el dedo sin despegarlo hasta el traste)',
    slide_down: ' · Slide ↓ (desliza hacia atrás sin soltar presión)',
    bend_half: ' · Bend ½ tono (empuja la cuerda hacia arriba un poco)',
    bend_full: ' · Bend 1 tono (empuja la cuerda hacia arriba apoyado con dedos 1+2+3)',
    vibrato: ' · Vibrato (balancea suavemente la muñeca para dar sustain)',
    harmonic: ' · Armónico natural (roza la cuerda justo encima de la varilla sin apretar)',
    tap: ' · Tapping (golpea el traste con dedo de la mano derecha)',
};

/**
 * Traduce un evento musical del playhead a una instrucción clara en español para alguien que empieza de cero.
 *
 * @param {object | null} ev Evento activo de AudioEngine.
 * @returns {string} Frase directa con cuerda, traste, dedo y dirección de púa.
 */
export function translateEventToPlainSpanish(ev) {
    if (!ev || !ev.notes || ev.notes.length === 0) {
        return '👀 Mira el mástil y prepárate: en cuanto llegue la siguiente caja azul a la línea vertical, toca.';
    }

    const dir = ev.strum === 'U' ? 'Púa hacia ARRIBA ↑' : 'Púa hacia ABAJO ↓';

    if (ev.chord && ev.notes.length >= 3) {
        const fingerList = ev.notes
            .filter((n) => n.fret > 0)
            .slice(0, 4)
            .map((n) => `Dedo ${n.finger || 1} → Cuerda ${n.string} Traste ${n.fret}`)
            .join(' · ');
        return `🎸 ACORDE ${ev.chord}: ${fingerList || 'Cuerdas al aire'} · ${dir}`;
    }

    if (ev.notes.length === 1) {
        const n = ev.notes[0];
        const sDesc = STRING_DESCRIPTIONS[n.string] || `Cuerda ${n.string}`;
        const fretDesc = n.fret === 0
            ? 'Traste 0 (AL AIRE — no pises nada con la mano izquierda)'
            : `Traste ${n.fret} con ${FINGER_NAMES[n.finger] || `Dedo ${n.finger}`}`;
        const tech = TECH_EXPLANATIONS[n.tech] || '';
        return `👉 TOCA AHORA: ${sDesc} · ${fretDesc} · ${dir}${tech}`;
    }

    const pair = ev.notes.map((n) => `Cuerda ${n.string} Traste ${n.fret}`).join(' + ');
    return `🎸 TOCA A LA VEZ: ${pair} · ${dir}`;
}

/**
 * Elige la animación pedagógica más útil según el número de clase (1..72 en 9 módulos).
 *
 * @param {number} lessonId ID de lección (1..72).
 * @returns {string} Clave de escena animada.
 */
export function pickAnimationForLesson(lessonId) {
    const id = Number(lessonId) || 1;
    if (id === 1 || id === 4 || id === 41) return 'pick_45';
    if (id === 2) return 'posture_thumb';
    if (id === 3) return 'tuning_pegs';
    if (id === 5) return 'fret_pressure';
    if (id === 7 || id === 29 || id === 30 || id === 60) return 'palm_mute';
    if (id <= 8) return 'tab_decoder';
    if (id >= 9 && id <= 14) return 'pivot_fingers';
    if (id === 15 || id === 16) return 'pendulum_strum';
    if (id === 20 || id === 21 || id === 43) return 'pivot_fingers';
    if (id <= 24) return 'pendulum_strum';
    if (id <= 32) return 'power_chord';
    if (id <= 40 || id === 65) return 'barre_bridge';
    if (id === 45 || id === 47 || id === 71) return 'pendulum_strum';
    if (id <= 48) return 'arpeggio_hand';
    if (id === 54 || id === 55) return 'bending_vibrato';
    if (id <= 59) return 'legato_slide';
    if (id === 61 || id === 62 || id === 67 || id === 69) return 'arpeggio_hand';
    if (id === 68) return 'legato_slide';
    if (id >= 70) return 'bending_vibrato';
    return 'legato_slide';
}

/**
 * Devuelve una tarjeta HTML con animación SVG + explicación sencilla para la técnica de una lección.
 *
 * @param {string} scene Clave de animación (pick_45, fret_pressure, tab_decoder, etc.).
 * @returns {string} HTML listo para inyectar.
 */
export function renderLessonAnimationCard(scene) {
    const scenes = {
        pick_45: {
            title: 'Animación: Cómo sujetar la púa a 45° sin que se enganche',
            caption: 'La púa entra inclinada 45° hacia abajo para deslizarse suave sobre la cuerda (nunca plana a 90°). Muñeca relajada, recorrido corto.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación de púa a 45 grados">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <text x="16" y="24" fill="#38bdf8" font-size="12" font-weight="800">✓ CORRECTO: Púa a 45° (resbala suave)</text>
                    <text x="230" y="24" fill="#94a3b8" font-size="11" font-weight="700">6ª Cuerda (gruesa)</text>
                    <!-- Cuerda vibrante -->
                    <line x1="24" y1="95" x2="396" y2="95" stroke="#cbd5e1" stroke-width="3.5" class="anim-string-vibrate"/>
                    <!-- Púa animada bajando y subiendo a 45° -->
                    <g class="anim-pick-stroke">
                        <polygon points="150,42 178,52 162,84" fill="#fbbf24" stroke="#fef08a" stroke-width="2"/>
                        <text x="184" y="62" fill="#fef08a" font-size="11" font-weight="800">45°</text>
                    </g>
                    <!-- Flecha dirección -->
                    <path d="M 110 52 L 110 124" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="4 3"/>
                    <polygon points="104,120 116,120 110,132" fill="#38bdf8"/>
                    <text x="26" y="142" fill="#94a3b8" font-size="11">1. Sujeta entre pulgar e índice doblado · 2. Solo asoma la puntita (3-4 mm)</text>
                </svg>
            `,
        },
        posture_thumb: {
            title: 'Animación: Postura sin dolor y posición del pulgar detrás del mástil',
            caption: 'Apoya la yema del pulgar en el centro trasero del mástil (nunca lo asomes apretando como pinza). Así tus dedos caen arqueados y no apagan cuerdas vecinas.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación postura del pulgar detrás del mástil">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <text x="16" y="24" fill="#4ade80" font-size="12" font-weight="800">✓ Pulgar en el centro (dedos sueltos)</text>
                    <text x="235" y="24" fill="#fca5a5" font-size="11" font-weight="800">✕ Pinza por arriba (dolor)</text>
                    <rect x="65" y="54" width="60" height="58" rx="22" fill="#3a2b22" stroke="#94a3b8" stroke-width="2"/>
                    <circle cx="95" cy="116" r="11" fill="#22c55e" class="anim-pulse-ok"/>
                    <text x="95" y="120" text-anchor="middle" fill="#052e16" font-size="9" font-weight="900">P</text>
                    <path d="M 80 56 Q 95 28 112 52" fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
                    <rect x="275" y="54" width="60" height="58" rx="22" fill="#3a2b22" stroke="#94a3b8" stroke-width="2"/>
                    <circle cx="290" cy="48" r="11" fill="#ef4444"/>
                    <text x="290" y="52" text-anchor="middle" fill="#fff" font-size="9" font-weight="900">P</text>
                    <path d="M 282 70 Q 305 64 328 70" fill="none" stroke="#f87171" stroke-width="3.5" stroke-dasharray="4 2"/>
                    <text x="22" y="143" fill="#94a3b8" font-size="11">Hombros relajados · Guitarra apoyada en muslo · Codo izquierdo pegado al costado.</text>
                </svg>
            `,
        },
        tuning_pegs: {
            title: 'Animación: Afinar sin miedo a romper cuerdas (E - A - D - G - B - e)',
            caption: 'Ve siempre de grave a agudo acercando la aguja al centro verde. Regla de oro: si te pasas o dudas, afloja un poco y vuelve a subir despacio.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación aguja de afinador en verde">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <text x="16" y="24" fill="#38bdf8" font-size="12" font-weight="800">Orden de cuerdas:  6ª E  ·  5ª A  ·  4ª D  ·  3ª G  ·  2ª B  ·  1ª e</text>
                    <rect x="60" y="42" width="300" height="70" rx="10" fill="#162338" stroke="#475569"/>
                    <line x1="210" y1="48" x2="210" y2="106" stroke="#22c55e" stroke-width="4"/>
                    <text x="115" y="72" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="700">♭ Grave (aprieta)</text>
                    <text x="305" y="72" text-anchor="middle" fill="#f87171" font-size="11" font-weight="700">♯ Aguda (afloja)</text>
                    <g class="anim-tuner-needle">
                        <rect x="206" y="46" width="8" height="62" rx="4" fill="#4ade80"/>
                    </g>
                    <text x="210" y="99" text-anchor="middle" fill="#e2e8f0" font-size="12" font-weight="900">✓ EN VERDE</text>
                    <text x="18" y="139" fill="#94a3b8" font-size="11">Usa el botón "Afinar" de arriba. Gira la clavija en cuartos de vuelta muy pequeños.</text>
                </svg>
            `,
        },
        fret_pressure: {
            title: 'Animación: Dónde pisar el traste para que NO trastee',
            caption: 'El secreto de todo guitarrista: pisa pegado al borde derecho (justo detrás de la varilla metálica). Necesitas la mitad de fuerza y suena cristalino.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación de dónde pisar el traste">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <!-- Madera mástil -->
                    <rect x="28" y="42" width="364" height="72" rx="6" fill="#2b2019" stroke="#475569"/>
                    <!-- Varillas -->
                    <line x1="90" y1="42" x2="90" y2="114" stroke="#94a3b8" stroke-width="3"/>
                    <line x1="210" y1="42" x2="210" y2="114" stroke="#e2e8f0" stroke-width="4"/>
                    <line x1="330" y1="42" x2="330" y2="114" stroke="#94a3b8" stroke-width="3"/>
                    <!-- Cuerda -->
                    <line x1="28" y1="78" x2="392" y2="78" stroke="#cbd5e1" stroke-width="2.8"/>
                    <!-- Zona incorrecta -->
                    <circle cx="132" cy="78" r="14" fill="rgba(239,68,68,0.22)" stroke="#ef4444" stroke-width="2" stroke-dasharray="3 2"/>
                    <text x="132" y="82" text-anchor="middle" fill="#ef4444" font-size="11" font-weight="800">✕</text>
                    <text x="132" y="34" text-anchor="middle" fill="#fca5a5" font-size="10" font-weight="700">Centro = Trastea</text>
                    <!-- Zona correcta animada -->
                    <g class="anim-pulse-ok">
                        <circle cx="192" cy="78" r="16" fill="rgba(34,197,94,0.28)" stroke="#22c55e" stroke-width="2.5"/>
                        <circle cx="192" cy="78" r="10" fill="#22c55e"/>
                        <text x="192" y="82" text-anchor="middle" fill="#052e16" font-size="11" font-weight="900">1</text>
                    </g>
                    <text x="208" y="34" text-anchor="middle" fill="#4ade80" font-size="11" font-weight="800">✓ Pegado a la varilla</text>
                    <text x="26" y="140" fill="#94a3b8" font-size="11">Pulgar apoyado detrás del centro del mástil · Dedos arqueados en puente</text>
                </svg>
            `,
        },
        tab_decoder: {
            title: 'Animación: Cómo leer una Tablatura (NO es solfeo, es un mapa)',
            caption: 'Las 6 líneas son tus 6 cuerdas (arriba la más fina, abajo la más gruesa). El número NO es el dedo: es el NÚMERO DE TRASTE. El 0 significa tocar sin pisar nada.',
            svg: `
                <svg viewBox="0 0 420 165" class="anim-demo-svg" role="img" aria-label="Cómo leer tablatura desde cero">
                    <rect width="420" height="165" rx="10" fill="#0d1524"/>
                    <text x="14" y="20" fill="#38bdf8" font-size="11" font-weight="800">Línea arriba = 1ª fina (e)</text>
                    <text x="235" y="20" fill="#fbbf24" font-size="11" font-weight="800">Número = Traste (0 = Al aire)</text>
                    <!-- 6 cuerdas TAB -->
                    <line x1="48" y1="36" x2="395" y2="36" stroke="#475569" stroke-width="1"/>
                    <line x1="48" y1="54" x2="395" y2="54" stroke="#475569" stroke-width="1.2"/>
                    <line x1="48" y1="72" x2="395" y2="72" stroke="#475569" stroke-width="1.5"/>
                    <line x1="48" y1="90" x2="395" y2="90" stroke="#475569" stroke-width="1.8"/>
                    <line x1="48" y1="108" x2="395" y2="108" stroke="#64748b" stroke-width="2.2"/>
                    <line x1="48" y1="126" x2="395" y2="126" stroke="#94a3b8" stroke-width="2.8"/>
                    <text x="12" y="40" fill="#94a3b8" font-size="10">1ª e</text>
                    <text x="12" y="130" fill="#e2e8f0" font-size="10" font-weight="700">6ª E</text>
                    <!-- Notas secuenciales -->
                    <g class="anim-tab-step1"><rect x="92" y="116" width="26" height="20" rx="5" fill="#38bdf8"/><text x="105" y="130" text-anchor="middle" fill="#0b0f17" font-size="12" font-weight="900">0</text></g>
                    <g class="anim-tab-step2"><rect x="178" y="116" width="26" height="20" rx="5" fill="#3b82f6"/><text x="191" y="130" text-anchor="middle" fill="#fff" font-size="12" font-weight="900">3</text></g>
                    <g class="anim-tab-step3"><rect x="268" y="98" width="26" height="20" rx="5" fill="#22c55e"/><text x="281" y="112" text-anchor="middle" fill="#052e16" font-size="12" font-weight="900">2</text></g>
                    <!-- Playhead animado -->
                    <line x1="70" y1="28" x2="70" y2="138" stroke="#fbbf24" stroke-width="2.5" class="anim-playhead-scan"/>
                    <text x="14" y="154" fill="#cbd5e1" font-size="11">Se lee de IZQUIERDA → DERECHA: primero 6ª al aire (0), luego 6ª traste 3, luego 5ª traste 2.</text>
                </svg>
            `,
        },
        pendulum_strum: {
            title: 'Animación: La "Mano Péndulo" (El secreto del ritmo natural)',
            caption: 'Tu mano derecha sube y baja SIEMPRE como un reloj (1-&-2-&-3-&-4-&). En los golpes grises "(↓)" pasa por el aire sin rozar las cuerdas.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación mano péndulo">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <text x="16" y="24" fill="#38bdf8" font-size="12" font-weight="800">Patrón Universal Indie/Rock:  ↓  (↑)  ↓  ↑  (↓)  ↑  ↓  ↑</text>
                    <!-- Cuerdas de fondo -->
                    <line x1="25" y1="68" x2="395" y2="68" stroke="#334155" stroke-width="1.5"/>
                    <line x1="25" y1="82" x2="395" y2="82" stroke="#334155" stroke-width="2"/>
                    <line x1="25" y1="96" x2="395" y2="96" stroke="#334155" stroke-width="2.5"/>
                    <!-- Péndulo animado -->
                    <g class="anim-pendulum-arm">
                        <rect x="190" y="38" width="40" height="22" rx="11" fill="#fbbf24"/>
                        <text x="210" y="53" text-anchor="middle" fill="#0b0f17" font-size="11" font-weight="900">PÚA</text>
                    </g>
                    <text x="20" y="138" fill="#cbd5e1" font-size="11">Nunca frenes la muñeca: si no toca golpear, deja que pase en el aire "(↓)" para volver a tiempo.</text>
                </svg>
            `,
        },
        pivot_fingers: {
            title: 'Animación: Dedos Pivote (Cambiar acordes en la mitad de tiempo)',
            caption: 'No levantes todos los dedos al cambiar de acorde. El dedo con halo dorado se queda PEGADO al traste como ancla mientras solo mueves 1 dedo.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación dedos pivote Am a C">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <text x="16" y="24" fill="#fbbf24" font-size="12" font-weight="800">Ejemplo Am ↔ C: Dedos 1 y 2 NO SE MUEVEN (solo salta el dedo 3)</text>
                    <rect x="36" y="42" width="348" height="76" rx="6" fill="#2b2019" stroke="#475569"/>
                    <line x1="150" y1="42" x2="150" y2="118" stroke="#94a3b8" stroke-width="2"/>
                    <line x1="264" y1="42" x2="264" y2="118" stroke="#94a3b8" stroke-width="2"/>
                    <line x1="36" y1="60" x2="384" y2="60" stroke="#cbd5e1" stroke-width="1.5"/>
                    <line x1="36" y1="80" x2="384" y2="80" stroke="#cbd5e1" stroke-width="2"/>
                    <line x1="36" y1="100" x2="384" y2="100" stroke="#cbd5e1" stroke-width="2.6"/>
                    <!-- Pivote 1 -->
                    <circle cx="95" cy="60" r="14" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="3 2"/>
                    <circle cx="95" cy="60" r="10" fill="#3b82f6"/><text x="95" y="64" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">1</text>
                    <!-- Pivote 2 -->
                    <circle cx="206" cy="80" r="14" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="3 2"/>
                    <circle cx="206" cy="80" r="10" fill="#22c55e"/><text x="206" y="84" text-anchor="middle" fill="#052e16" font-size="11" font-weight="800">2</text>
                    <!-- Dedo 3 móvil animado -->
                    <g class="anim-finger-hop">
                        <circle cx="206" cy="100" r="11" fill="#f97316" stroke="#fff" stroke-width="2"/>
                        <text x="206" y="104" text-anchor="middle" fill="#0b0f17" font-size="11" font-weight="900">3</text>
                    </g>
                    <text x="24" y="142" fill="#94a3b8" font-size="11">Halo dorado = ancla fija · Practica en "Cambios 1-Min" con Modo Air Changes</text>
                </svg>
            `,
        },
        palm_mute: {
            title: 'Animación: Palm Mute (Sonido rockero percusivo sin ruido)',
            caption: 'Apoya el borde blando de tu palma derecha justo sobre donde nacen las cuerdas en el puente. Ni muy atrás (no mutea) ni muy adelante (apaga todo).',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación Palm Mute">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <text x="16" y="24" fill="#38bdf8" font-size="12" font-weight="800">Punto dulce del Palm Mute: justo sobre las selletas del puente</text>
                    <rect x="44" y="50" width="46" height="68" rx="4" fill="#475569" stroke="#cbd5e1"/>
                    <text x="67" y="44" text-anchor="middle" fill="#cbd5e1" font-size="10" font-weight="700">PUENTE</text>
                    <line x1="90" y1="68" x2="390" y2="68" stroke="#cbd5e1" stroke-width="2.5"/>
                    <line x1="90" y1="86" x2="390" y2="86" stroke="#cbd5e1" stroke-width="3.2"/>
                    <line x1="90" y1="104" x2="390" y2="104" stroke="#cbd5e1" stroke-width="3.8"/>
                    <g class="anim-palm-rest">
                        <ellipse cx="104" cy="86" rx="22" ry="30" fill="rgba(251,191,36,0.3)" stroke="#fbbf24" stroke-width="2.5"/>
                        <text x="104" y="90" text-anchor="middle" fill="#fef08a" font-size="10" font-weight="800">PALMA</text>
                    </g>
                    <text x="148" y="80" fill="#4ade80" font-size="11" font-weight="700">← Apoya suave (sonido "chug-chug")</text>
                    <text x="20" y="142" fill="#94a3b8" font-size="11">Para abrir el acorde, gira ligeramente la muñeca 3 mm sin despegar el brazo.</text>
                </svg>
            `,
        },
        power_chord: {
            title: 'Animación: Power Chord (Acorde de Quinta Móvil)',
            caption: 'Solo usas 2 o 3 cuerdas graves (Dedo 1 en la raíz + Dedo 3 dos trastes arriba en la cuerda siguiente). El índice roza las agudas para silenciarlas.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación Power Chord móvil">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <text x="16" y="24" fill="#38bdf8" font-size="12" font-weight="800">Misma forma en todo el mástil: desliza sin levantar los dedos</text>
                    <rect x="30" y="42" width="360" height="72" rx="6" fill="#2b2019" stroke="#475569"/>
                    <line x1="30" y1="66" x2="390" y2="66" stroke="#cbd5e1" stroke-width="2"/>
                    <line x1="30" y1="92" x2="390" y2="92" stroke="#cbd5e1" stroke-width="3.2"/>
                    <g class="anim-slide-box">
                        <circle cx="96" cy="92" r="11" fill="#3b82f6" stroke="#fff" stroke-width="2"/><text x="96" y="96" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">1</text>
                        <circle cx="176" cy="66" r="11" fill="#f97316" stroke="#fff" stroke-width="2"/><text x="176" y="70" text-anchor="middle" fill="#0b0f17" font-size="11" font-weight="800">3</text>
                        <line x1="107" y1="88" x2="165" y2="70" stroke="#fbbf24" stroke-width="2" stroke-dasharray="3 2"/>
                    </g>
                    <text x="20" y="140" fill="#94a3b8" font-size="11">En Drop D es aún más fácil: 1 solo dedo plano cubre cuerdas 6-5-4 en el mismo traste.</text>
                </svg>
            `,
        },
        barre_bridge: {
            title: 'Animación: Puente Anti-Cejilla (Fmaj7 → Mini-F → Cejilla Completa)',
            caption: 'Nadie domina el Fa con cejilla el primer día. Sube estos 3 escalones y rota el dedo índice ligeramente hacia su costado óseo.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Escalera progresiva de cejilla">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <rect x="16" y="34" width="118" height="82" rx="8" fill="#162338" stroke="#38bdf8"/>
                    <text x="75" y="56" text-anchor="middle" fill="#38bdf8" font-size="12" font-weight="800">1. Fmaj7</text>
                    <text x="75" y="76" text-anchor="middle" fill="#cbd5e1" font-size="10">Sin cejilla</text>
                    <text x="75" y="96" text-anchor="middle" fill="#94a3b8" font-size="10">1ª cuerda al aire</text>
                    <rect x="151" y="34" width="118" height="82" rx="8" fill="#1e293b" stroke="#fbbf24" class="anim-pulse-ok"/>
                    <text x="210" y="56" text-anchor="middle" fill="#fbbf24" font-size="12" font-weight="800">2. Mini-F</text>
                    <text x="210" y="76" text-anchor="middle" fill="#fef3c7" font-size="10">Solo 4 cuerdas</text>
                    <text x="210" y="96" text-anchor="middle" fill="#cbd5e1" font-size="10">Índice pisa 1ª y 2ª</text>
                    <rect x="286" y="34" width="118" height="82" rx="8" fill="#162338" stroke="#22c55e"/>
                    <text x="345" y="56" text-anchor="middle" fill="#4ade80" font-size="12" font-weight="800">3. F Completo</text>
                    <text x="345" y="76" text-anchor="middle" fill="#cbd5e1" font-size="10">Costado del índice</text>
                    <text x="345" y="96" text-anchor="middle" fill="#94a3b8" font-size="10">Palanca con brazo</text>
                    <text x="16" y="142" fill="#94a3b8" font-size="11">Consejo: activa la capa "Básica" en canciones para usar Mini-Cejilla automáticamente.</text>
                </svg>
            `,
        },
        arpeggio_hand: {
            title: 'Animación: Arpegio Indie (Deja sonar las notas como un piano)',
            caption: 'Coloca el acorde completo y pulsa cuerda por cuerda sin levantar los dedos izquierdos, para que las notas se mezclen con reverb.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación arpegio indie">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <text x="16" y="24" fill="#38bdf8" font-size="12" font-weight="800">Efecto Piano: Mantén el acorde puesto mientras arpegias</text>
                    <line x1="30" y1="52" x2="390" y2="52" stroke="#64748b" stroke-width="1.4"/>
                    <line x1="30" y1="74" x2="390" y2="74" stroke="#64748b" stroke-width="1.8"/>
                    <line x1="30" y1="96" x2="390" y2="96" stroke="#64748b" stroke-width="2.2"/>
                    <line x1="30" y1="118" x2="390" y2="118" stroke="#94a3b8" stroke-width="2.8"/>
                    <circle cx="95" cy="118" r="9" fill="#38bdf8" class="anim-tab-step1"/>
                    <circle cx="175" cy="96" r="9" fill="#3b82f6" class="anim-tab-step2"/>
                    <circle cx="255" cy="74" r="9" fill="#22c55e" class="anim-tab-step3"/>
                    <circle cx="335" cy="52" r="9" fill="#fbbf24" class="anim-tab-step3"/>
                    <text x="16" y="144" fill="#94a3b8" font-size="11">Púa alterna suave (↓ ↑ ↓ ↑) · Todas las cuerdas siguen vibrando juntas.</text>
                </svg>
            `,
        },
        bending_vibrato: {
            title: 'Animación: Bend Afinado con Refuerzo (Dedos 1 + 2 + 3 juntos)',
            caption: 'Nunca estires la cuerda con un solo dedo. Coloca los dedos 1 y 2 detrás del dedo 3 y empuja girando la muñeca hasta igualar la nota objetivo.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación bend afinado">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <text x="16" y="24" fill="#fbbf24" font-size="12" font-weight="800">Refuerzo de 3 dedos: empuja girando la muñeca hacia arriba</text>
                    <path d="M 30 96 Q 210 96 390 96" fill="none" stroke="#475569" stroke-width="2" stroke-dasharray="4 3"/>
                    <path d="M 30 96 Q 210 46 390 96" fill="none" stroke="#fbbf24" stroke-width="3" class="anim-pulse-ok"/>
                    <g class="anim-bend-push">
                        <circle cx="166" cy="84" r="9" fill="#3b82f6"/><text x="166" y="88" text-anchor="middle" fill="#fff" font-size="10" font-weight="800">1</text>
                        <circle cx="188" cy="79" r="9" fill="#22c55e"/><text x="188" y="83" text-anchor="middle" fill="#052e16" font-size="10" font-weight="800">2</text>
                        <circle cx="210" cy="72" r="11" fill="#f97316" stroke="#fff" stroke-width="2"/><text x="210" y="76" text-anchor="middle" fill="#0b0f17" font-size="11" font-weight="900">3</text>
                    </g>
                    <text x="20" y="140" fill="#94a3b8" font-size="11">Escucha primero el traste destino (+2 trastes) para afinar el bend con el oído.</text>
                </svg>
            `,
        },
        legato_slide: {
            title: 'Animación: Ligados (h / p) y Slides (/) con Fluidez',
            caption: 'Hammer-on (h) golpea el traste con firmeza; Pull-off (p) pellizca suavemente hacia abajo; Slide (/) desliza sin perder presión mirando el traste destino.',
            svg: `
                <svg viewBox="0 0 420 155" class="anim-demo-svg" role="img" aria-label="Animación ligados y slides">
                    <rect width="420" height="155" rx="10" fill="#0d1524"/>
                    <text x="16" y="24" fill="#38bdf8" font-size="12" font-weight="800">1 golpe de púa → 2 o 3 notas fluidas con la mano izquierda</text>
                    <rect x="30" y="46" width="360" height="62" rx="6" fill="#2b2019" stroke="#475569"/>
                    <line x1="30" y1="77" x2="390" y2="77" stroke="#cbd5e1" stroke-width="2.5"/>
                    <circle cx="115" cy="77" r="11" fill="#3b82f6"/><text x="115" y="81" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">1</text>
                    <path d="M 126 65 Q 190 36 254 65" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="4 2"/>
                    <g class="anim-slide-box">
                        <circle cx="265" cy="77" r="11" fill="#f97316" stroke="#fff" stroke-width="2"/><text x="265" y="81" text-anchor="middle" fill="#0b0f17" font-size="11" font-weight="800">3</text>
                    </g>
                    <text x="18" y="140" fill="#94a3b8" font-size="11">Mantén el dedo 1 anclado durante el Hammer-On para que el Pull-Off vuelva limpio.</text>
                </svg>
            `,
        },
    };

    const chosen = scenes[scene] || scenes.tab_decoder;
    return `
        <div class="lesson-anim-card">
            <div class="lesson-anim-head">
                <span class="badge badge-accent">🎬 Demostración Visual Animada</span>
                <h4>${chosen.title}</h4>
            </div>
            <div class="lesson-anim-stage">${chosen.svg}</div>
            <p class="muted lesson-anim-caption">${chosen.caption}</p>
        </div>
    `;
}

/**
 * Renderiza diagramas compactos de los acordes usados en la clase (máximo 4)
 * resaltando dedos pivote en dorado. Si no hay acordes en el ejercicio, devuelve cadena vacía.
 *
 * @param {object} lesson Lección v3.
 * @param {boolean} leftHanded Modo zurdos.
 * @returns {string} HTML de la tarjeta de acordes o cadena vacía.
 */
export function renderLessonChordsQuickVisual(lesson, leftHanded = false) {
    const events = lesson?.fretboard_json?.events || [];
    const seen = new Set();
    const chords = [];
    for (const ev of events) {
        if (ev.chord && CHORD_LIBRARY[ev.chord] && !seen.has(ev.chord)) {
            seen.add(ev.chord);
            chords.push(ev.chord);
            if (chords.length >= 4) break;
        }
    }
    if (chords.length === 0) return '';

    const pivotFingers = Array.isArray(lesson.pivot_fingers) ? lesson.pivot_fingers : [];
    const boxes = chords.map((chord) => `
        <div class="diagram-box">${renderChordDiagramSvg(chord, leftHanded, pivotFingers)}</div>
    `).join('');

    return `
        <div class="lesson-chords-strip" id="lesson-chords-quick-visual">
            <h4>📌 Acordes de esta clase (dónde va cada dedo)</h4>
            <div class="lesson-chords-grid">${boxes}</div>
        </div>
    `;
}

/**
 * Construye 2 enlaces curados a vídeos de YouTube con manos reales (español e inglés)
 * adaptados al tema exacto de cada lección para no romper enlaces ni CSP.
 *
 * @param {object} lesson Lección v3.
 * @returns {Array<{label: string, channel: string, lang: string, url: string}>}
 */
export function getLessonVideoLinks(lesson) {
    const cleanTitle = String(lesson?.title || 'guitarra eléctrica principiantes')
        .replace(/[*`()]/g, '')
        .replace(/—/g, ' ')
        .trim();
    const id = Number(lesson?.id) || 1;
    let topicEs = cleanTitle;
    let topicEn = cleanTitle;

    if (id === 1) { topicEs = 'partes guitarra electrica ampli principiantes'; topicEn = 'electric guitar anatomy amp beginner'; }
    else if (id === 2) { topicEs = 'postura correcta pulgar guitarra electrica'; topicEn = 'guitar posture thumb placement beginner'; }
    else if (id === 3) { topicEs = 'como afinar guitarra electrica principiantes'; topicEn = 'how to tune electric guitar beginner'; }
    else if (id === 4) { topicEs = 'como coger la pua guitarra electrica'; topicEn = 'how to hold a guitar pick beginner'; }
    else if (id === 5) { topicEs = 'como pisar trastes sin trasteo araña'; topicEn = 'clean fretting spider exercise guitar'; }
    else if (id === 6) { topicEs = 'como leer tablatura guitarra principiantes'; topicEn = 'how to read guitar tab beginner'; }
    else if (id >= 9 && id <= 16) { topicEs = `${cleanTitle} acordes guitarra`; topicEn = `JustinGuitar beginner open chords ${id}`; }
    else if (id >= 17 && id <= 24) { topicEs = `rasgueo mano derecha ${cleanTitle}`; topicEn = 'JustinGuitar strumming pattern old faithful'; }
    else if (id >= 25 && id <= 32) { topicEs = `power chords palm mute ${cleanTitle}`; topicEn = 'JustinGuitar power chords palm muting'; }
    else if (id >= 33 && id <= 40) { topicEs = `cejilla guitarra sin dolor ${cleanTitle}`; topicEn = 'JustinGuitar F barre chord tips'; }
    else if (id >= 49 && id <= 56) { topicEs = `escala pentatonica bending vibrato ${cleanTitle}`; topicEn = 'JustinGuitar minor pentatonic bends vibrato'; }

    const esUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(`GuitarraViva Chachi Guitar ${topicEs}`)}`;
    const enUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(`JustinGuitar Fender Play ${topicEn}`)}`;

    return [
        { label: 'Ver clase en vídeo (Español)', channel: 'GuitarraViva / Chachi Guitar', lang: 'ES', url: esUrl },
        { label: 'Watch video demo (English)', channel: 'JustinGuitar / Fender Play', lang: 'EN', url: enUrl },
    ];
}

/**
 * Renderiza la caja compacta con enlaces directos a vídeos de manos reales.
 *
 * @param {object} lesson Lección v3.
 * @returns {string} HTML listo para inyectar.
 */
export function renderLessonVideoSupportBox(lesson) {
    const links = getLessonVideoLinks(lesson);
    const items = links.map((item) => `
        <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-xs lesson-video-link">
            🎥 ${escapeHtml(item.label)} <span class="muted">(${escapeHtml(item.channel)})</span> ↗
        </a>
    `).join('');

    return `
        <div class="lesson-video-box" id="lesson-video-support-box">
            <strong>🎥 Vídeos de apoyo con manos reales</strong>
            <p class="muted">Se abren en nueva pestaña para ver el ángulo real de los dedos en cámara.</p>
            <div class="lesson-video-links">${items}</div>
        </div>
    `;
}

/**
 * Renderiza la "Guía Visual desde Cero" (para personas que nunca han tocado guitarra)
 * con 4 pestañas interactivas y animadas + traductor clicable de Tablatura.
 *
 * @param {HTMLElement} mountEl Contenedor destino.
 * @param {(stringNum: number, fret: number) => void} onDemoPlay Callback para hacer sonar la nota al hacer clic.
 */
export function mountZeroBeginnerGuide(mountEl, onDemoPlay) {
    if (!mountEl) return;

    const tabs = [
        { id: 'tab', label: '1. ¿Qué son esas líneas con números? (TAB)' },
        { id: 'anatomy', label: '2. Partes de tu Guitarra Eléctrica (Indie/Rock)' },
        { id: 'hands', label: '3. Nombres de Dedos y Cuerdas' },
        { id: 'pick', label: '4. Púa a 45° y Pisar sin Trasteo' },
        { id: 'strum', label: '5. Cómo llevar el Ritmo (Péndulo)' },
    ];

    let activeTab = 'tab';

    const renderBody = () => {
        if (activeTab === 'tab') {
            return `
                <div class="zero-guide-body">
                    <p><strong>No necesitas saber solfeo ni leer pentagramas clásicos.</strong> Lo que ves en esta app es una <strong>Tablatura (TAB)</strong>: un dibujo directo de las 6 cuerdas de tu guitarra.</p>
                    <ul class="zero-guide-list">
                        <li><strong>Las 6 líneas horizontales</strong> son las 6 cuerdas: la línea de <strong>arriba</strong> es la 1ª cuerda (la más fina) y la de <strong>abajo</strong> es la 6ª (la más gruesa).</li>
                        <li><strong>El número dentro del cuadro</strong> te dice en qué <strong>traste (espacio del mástil)</strong> debes pisar.</li>
                        <li><strong>El número 0</strong> significa <strong>cuerda al aire</strong> (la tocas con la púa sin pisar nada con la mano izquierda).</li>
                        <li><strong>El color del cuadro</strong> te dice qué dedo de la mano izquierda usar (Azul = 1 Índice, Verde = 2 Medio, Naranja = 3 Anular, Morado = 4 Meñique).</li>
                    </ul>
                    <div class="interactive-tab-sandbox">
                        <p class="muted"><strong>👇 Haz clic en cualquier número para oírlo y ver qué significa:</strong></p>
                        <div class="tab-demo-buttons">
                            <button type="button" class="btn btn-xs btn-secondary" data-demo-s="6" data-demo-f="0">Línea 6 · Número <strong>0</strong> (6ª gruesa al aire)</button>
                            <button type="button" class="btn btn-xs btn-secondary" data-demo-s="6" data-demo-f="3">Línea 6 · Número <strong>3</strong> (6ª gruesa, traste 3)</button>
                            <button type="button" class="btn btn-xs btn-secondary" data-demo-s="5" data-demo-f="2">Línea 5 · Número <strong>2</strong> (5ª cuerda, traste 2)</button>
                            <button type="button" class="btn btn-xs btn-secondary" data-demo-s="1" data-demo-f="0">Línea 1 · Número <strong>0</strong> (1ª fina al aire)</button>
                        </div>
                        <p id="zero-tab-feedback" class="key-tip-banner" style="margin-top:0.6rem;margin-bottom:0;">Pulsa un botón arriba para escuchar cómo suena y traducirlo al instante.</p>
                    </div>
                    ${renderLessonAnimationCard('tab_decoder')}
                </div>
            `;
        }
        if (activeTab === 'anatomy') {
            return `<div class="zero-guide-body"><div id="zero-anatomy-mount"></div></div>`;
        }
        if (activeTab === 'hands') {
            return `
                <div class="zero-guide-body">
                    <p>En guitarra usamos números del <strong>1 al 4</strong> para tus dedos de la mano izquierda (la que pisa el mástil) y del <strong>1 al 6</strong> para las cuerdas:</p>
                    <div class="zero-two-col">
                        <div class="zero-info-box">
                            <h4>🖐 Mano Izquierda (Colores en pantalla)</h4>
                            <ul>
                                <li><span class="dot-legend"><i style="background:#38BDF8">0</i></span> <strong>Cero (Celeste):</strong> Cuerda al aire (no pisas nada)</li>
                                <li><span class="dot-legend"><i style="background:#3B82F6">1</i></span> <strong>Dedo 1 (Azul):</strong> Índice</li>
                                <li><span class="dot-legend"><i style="background:#22C55E">2</i></span> <strong>Dedo 2 (Verde):</strong> Medio (corazón)</li>
                                <li><span class="dot-legend"><i style="background:#F97316">3</i></span> <strong>Dedo 3 (Naranja):</strong> Anular</li>
                                <li><span class="dot-legend"><i style="background:#A855F7">4</i></span> <strong>Dedo 4 (Morado):</strong> Meñique</li>
                            </ul>
                        </div>
                        <div class="zero-info-box">
                            <h4>🎸 Tus 6 Cuerdas (de fina a gruesa)</h4>
                            <ul>
                                <li><strong>1ª (e):</strong> La más fina, abajo del todo</li>
                                <li><strong>2ª (B):</strong> Si</li>
                                <li><strong>3ª (G):</strong> Sol</li>
                                <li><strong>4ª (D):</strong> Re</li>
                                <li><strong>5ª (A):</strong> La</li>
                                <li><strong>6ª (E):</strong> La más gruesa, arriba junto a tu cara</li>
                            </ul>
                        </div>
                    </div>
                </div>
            `;
        }
        if (activeTab === 'pick') {
            return `
                <div class="zero-guide-body zero-two-col">
                    ${renderLessonAnimationCard('pick_45')}
                    ${renderLessonAnimationCard('fret_pressure')}
                </div>
            `;
        }
        return `
            <div class="zero-guide-body">
                ${renderLessonAnimationCard('pendulum_strum')}
                <p class="muted"><strong>Regla de oro del ritmo:</strong> empieza siempre en <strong>Fase 1 (65% lento)</strong> con la claqueta activada. Nunca pases al 100% hasta que te salga relajado despacio.</p>
            </div>
        `;
    };

    const draw = () => {
        mountEl.innerHTML = `
            <article class="card zero-beginner-card">
                <div class="panel-header-row">
                    <div>
                        <span class="badge badge-warn">🐣 ¿Empiezas completamente desde CERO?</span>
                        <h3>Guía Visual Interactiva: Entiende la Guitarra y la Tablatura en 2 Minutos</h3>
                    </div>
                    <button type="button" class="btn btn-xs btn-ghost" id="btn-toggle-zero-guide">Ocultar / Mostrar Guía</button>
                </div>
                <div id="zero-guide-content">
                    <div class="duration-pills" style="margin-bottom:0.75rem;">
                        ${tabs.map((t) => `<button type="button" class="btn btn-xs ${t.id === activeTab ? 'btn-primary' : 'btn-secondary'}" data-zero-tab="${t.id}">${t.label}</button>`).join('')}
                    </div>
                    ${renderBody()}
                </div>
            </article>
        `;

        mountEl.querySelector('#btn-toggle-zero-guide').addEventListener('click', () => {
            mountEl.querySelector('#zero-guide-content').classList.toggle('hidden');
        });

        mountEl.querySelectorAll('[data-zero-tab]').forEach((btn) => {
            btn.addEventListener('click', () => {
                activeTab = btn.dataset.zeroTab;
                draw();
            });
        });

        const anatomyMount = mountEl.querySelector('#zero-anatomy-mount');
        if (anatomyMount) {
            mountGuitarAnatomyWidget(anatomyMount);
        }

        mountEl.querySelectorAll('[data-demo-s]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const s = Number(btn.dataset.demoS);
                const f = Number(btn.dataset.demoF);
                const fb = mountEl.querySelector('#zero-tab-feedback');
                if (fb) {
                    fb.textContent = f === 0
                        ? `🔊 Sonando ${STRING_DESCRIPTIONS[s]} al AIRE (traste 0: no pises con la mano izquierda, solo toca la cuerda con la púa).`
                        : `🔊 Sonando ${STRING_DESCRIPTIONS[s]} pisando el TRASTE ${f} (espacio ${f} desde el clavijero, pegado a la varilla metálica).`;
                }
                if (onDemoPlay) onDemoPlay(s, f);
            });
        });
    };

    draw();
}
