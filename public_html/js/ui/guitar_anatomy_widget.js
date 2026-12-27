/**
 * Diagrama Interactivo SVG de Anatomía de la Guitarra Eléctrica (Módulo 0 · Principiante Absoluto).
 * Permite hacer clic sobre cada pieza física de la guitarra eléctrica para entender qué hace
 * y cómo ajustarla paso a paso para sonar Indie o Rock, sin instalar ninguna librería externa.
 */

export const GUITAR_ANATOMY_PARTS = [
    {
        id: 'clavijero',
        number: 1,
        label: 'Clavijero (6 Clavijas)',
        shortLabel: '1. Clavijero',
        whatItDoes: 'Aquí se enrollan las 6 cuerdas. Al girar cada clavija tensas la cuerda (suena más aguda) o la aflojas (suena más grave) para afinarla.',
        indieSetting: 'Revisa la afinación antes de empezar y siempre que pongas un Capo (como en Wonderwall o The Smiths).',
        rockSetting: 'Para himnos en Drop D (Everlong, Killing in the Name), solo giras la clavija de la 6ª cuerda bajándola de Mi (E) a Re (D).',
        tip: 'Gira siempre despacio mientras la cuerda vibra para oír cómo cambia la nota en el Afinador.',
    },
    {
        id: 'cejuela',
        number: 2,
        label: 'Cejuela (El "Traste 0")',
        shortLabel: '2. Cejuela',
        whatItDoes: 'Pieza blanca o negra con 6 ranuras que separa el clavijero del mástil. Cuando una tablatura marca un "0", la cuerda vibra libre desde esta pieza.',
        indieSetting: 'Los acordes abiertos y arpegios con cuerdas al aire (0) aprovechan la cejuela para sonar brillantes como un piano.',
        rockSetting: 'En riffs en 1 cuerda (Come As You Are, Enter Sandman) el "0" en 6ª cuerda es tu nota pedal más potente.',
        tip: 'Nunca necesitas pisar detrás de la cejuela: "0" significa que tu mano izquierda no toca esa cuerda.',
    },
    {
        id: 'trastes',
        number: 3,
        label: 'Mástil y Trastes Metálicos',
        shortLabel: '3. Trastes',
        whatItDoes: 'Cada espacio numerado (1, 2, 3...) sube la nota medio tono. Los puntos blancos en los trastes 3, 5, 7, 9 y los dos puntos del 12 son tu GPS visual.',
        indieSetting: 'Entre los trastes 5 y 12 en las 3 cuerdas finas nacen las tríadas brillantes de Supersubmarina, Vetusta Morla y The Strokes.',
        rockSetting: 'En los trastes 1 a 7 de las cuerdas gruesas viven casi todos los Power Chords de AC/DC, Nirvana y Green Day.',
        tip: 'Pisa siempre pegado al borde derecho del hueco (justo antes del metal), nunca encima del hierro ni lejos en el centro.',
    },
    {
        id: 'pastilla_mastil',
        number: 4,
        label: 'Pastilla de Mástil (Neck)',
        shortLabel: '4. Pastilla Mástil',
        whatItDoes: 'Micrófono magnético situado cerca del mástil, donde la cuerda vibra con más amplitud. Captura un sonido cálido, redondo, dulce y con cuerpo.',
        indieSetting: '¡La favorita para arpegios limpios con reverb (Copenhague, Turnedo, Californication) y fraseos cálidos!',
        rockSetting: 'Ideal para solos cremosos y redondos con overdrive (Slash en Sweet Child O\' Mine, Pink Floyd) o fuzz gordo (Do I Wanna Know?).',
        tip: 'Si tu guitarra suena demasiado chillona o metálica al rasguear acordes limpios, cambia a esta pastilla.',
    },
    {
        id: 'pastilla_puente',
        number: 5,
        label: 'Pastilla de Puente (Bridge)',
        shortLabel: '5. Pastilla Puente',
        whatItDoes: 'Micrófono magnético pegado al puente, donde la cuerda está más tensa. Da máxima definición, brillo, ataque y mordida para distorsión.',
        indieSetting: 'Perfecta para riffs cortantes y bailables que deben destacar sobre toda la banda (Take Me Out, Reptilia, Los Perros).',
        rockSetting: 'La reina absoluta del Rock: úsala siempre para Power Chords, Palm Mute y riffs con crunch u overdrive (Back in Black, Smells Like Teen Spirit).',
        tip: 'Cuando actives distorsión o Palm Mute, selecciona casi siempre la pastilla de puente para que no suene borroso.',
    },
    {
        id: 'selector',
        number: 6,
        label: 'Selector de Pastillas',
        shortLabel: '6. Selector',
        whatItDoes: 'Palanca de 3 o 5 posiciones que elige qué pastilla escucha tu guitarra: hacia arriba/adelante activa Mástil, en medio combina ambas, hacia abajo/atrás activa Puente.',
        indieSetting: 'La posición intermedia (Mástil + Puente/Central) da ese timbre cristalino "jangle" clásico del Indie español y británico.',
        rockSetting: 'Posición atrás del todo (Puente) para la base rítmica cañera, y golpe rápido hacia arriba (Mástil) al entrar a un solo melódico.',
        tip: 'Haz la prueba hoy mismo: rasguea Mi menor y mueve la palanca de punta a punta para oír cómo cambia el carácter al instante.',
    },
    {
        id: 'volumen_tono',
        number: 7,
        label: 'Ruedas de Volumen y Tono',
        shortLabel: '7. Volumen y Tono',
        whatItDoes: 'VOLUMEN regula cuánta señal (y cuánta saturación) sale hacia el ampli. TONO recorta agudos si lo bajas o deja todo el brillo abierto al 10.',
        indieSetting: 'Volumen al 7–8 y Tono al 8–9 limpia un ampli saturado para las estrofas suaves sin necesidad de pisar ningún pedal.',
        rockSetting: 'En el estribillo sube Volumen al 10 para desatar toda la ganancia; al terminar de tocar, bájalo a 0 para evitar zumbidos.',
        tip: 'Si conectas el cable y no suena nada, lo primero que debes comprobar siempre es que la rueda de Volumen esté al 10.',
    },
    {
        id: 'puente',
        number: 8,
        label: 'Puente y Selletas',
        shortLabel: '8. Puente (Palm Mute)',
        whatItDoes: 'Ancla metálica donde terminan las cuerdas sobre 6 piezas individuales (selletas). Además de sostener la tensión, es el punto de apoyo de tu mano derecha.',
        indieSetting: 'Apoyar suavemente el borde de la muñeca junto al puente te da precisión quirúrgica para arpegiar o tocar octavas sin mirar.',
        rockSetting: 'Apoya el filo blando de tu palma justo donde la cuerda toca las selletas para lograr el mítico sonido Palm Mute ("chug-chug").',
        tip: 'Si tu guitarra lleva palanca de vibrato (trémolo), déjala quitada las primeras semanas para mantener la afinación estable.',
    },
];

/**
 * Construye el dibujo SVG interactivo de una guitarra eléctrica horizontal con sus 8 zonas clicables.
 *
 * @param {string} activePartId Identificador de la pieza actualmente seleccionada.
 * @returns {string} Código SVG listo para inyectar.
 */
export function renderElectricGuitarSvg(activePartId = 'pastilla_puente') {
    const isSel = (id) => activePartId === id;
    const strokeFor = (id, defColor = '#64748b') => (isSel(id) ? '#fbbf24' : defColor);
    const widthFor = (id, defW = 2) => (isSel(id) ? 3.2 : defW);

    const hotspots = [
        { id: 'clavijero', num: 1, x: 74, y: 74 },
        { id: 'cejuela', num: 2, x: 146, y: 58 },
        { id: 'trastes', num: 3, x: 275, y: 66 },
        { id: 'pastilla_mastil', num: 4, x: 468, y: 74 },
        { id: 'pastilla_puente', num: 5, x: 548, y: 74 },
        { id: 'selector', num: 6, x: 525, y: 158 },
        { id: 'volumen_tono', num: 7, x: 598, y: 162 },
        { id: 'puente', num: 8, x: 598, y: 82 },
    ];

    return `
        <svg viewBox="0 0 700 215" class="anatomy-guitar-svg" role="img" aria-label="Diagrama interactivo de las partes de una guitarra eléctrica">
            <rect width="700" height="215" rx="12" fill="#0c1322"/>

            <!-- Cuerpo eléctrico estilo Indie/Rock (doble cutaway) -->
            <path d="M 412 58
                     C 418 22, 482 18, 518 44
                     C 545 62, 578 32, 628 38
                     C 676 46, 684 105, 676 146
                     C 666 192, 594 202, 535 186
                     C 494 175, 444 192, 416 154
                     C 402 135, 405 84, 412 58 Z"
                  fill="#1e293b" stroke="#38bdf8" stroke-width="2.2"/>

            <!-- Golpeador (Pickguard) -->
            <path d="M 442 66 C 472 45, 555 48, 578 75 C 602 104, 626 145, 595 174 C 556 184, 495 172, 456 144 Z"
                  fill="#131c2e" stroke="#334155" stroke-width="1.5"/>

            <!-- 1. Clavijero -->
            <g class="anatomy-clickable" data-guitar-part="clavijero">
                <path d="M 24 80 C 26 56, 78 46, 132 68 L 144 78 L 144 114 L 46 114 C 28 112, 22 98, 24 80 Z"
                      fill="${isSel('clavijero') ? '#3b2f13' : '#292018'}"
                      stroke="${strokeFor('clavijero', '#94a3b8')}" stroke-width="${widthFor('clavijero')}"/>
                ${[42, 58, 74, 90, 106, 122].map((cx, i) => `
                    <circle cx="${cx}" cy="${60 + i * 2}" r="4.2" fill="#cbd5e1"/>
                    <rect x="${cx - 2}" y="${47 + i * 2}" width="4" height="8" rx="1.5" fill="#94a3b8"/>
                `).join('')}
            </g>

            <!-- 3. Mástil y Trastes -->
            <g class="anatomy-clickable" data-guitar-part="trastes">
                <rect x="148" y="76" width="298" height="44" rx="3"
                      fill="${isSel('trastes') ? '#3b2a1a' : '#2b2019'}"
                      stroke="${strokeFor('trastes', '#64748b')}" stroke-width="${widthFor('trastes')}"/>
                ${Array.from({ length: 15 }, (_, idx) => {
                    const fx = 172 + idx * 18.5;
                    return `<line x1="${fx}" y1="76" x2="${fx}" y2="120" stroke="#cbd5e1" stroke-width="1.5" opacity="0.75"/>`;
                }).join('')}
                ${[2, 4, 6, 8].map((idx) => `<circle cx="${163 + idx * 18.5}" cy="98" r="3" fill="#e2e8f0" opacity="0.7"/>`).join('')}
                <circle cx="${163 + 11 * 18.5}" cy="89" r="2.8" fill="#fbbf24" opacity="0.85"/>
                <circle cx="${163 + 11 * 18.5}" cy="107" r="2.8" fill="#fbbf24" opacity="0.85"/>
            </g>

            <!-- 2. Cejuela -->
            <g class="anatomy-clickable" data-guitar-part="cejuela">
                <rect x="143" y="74" width="7" height="48" rx="2"
                      fill="${isSel('cejuela') ? '#fbbf24' : '#f8fafc'}"
                      stroke="${strokeFor('cejuela', '#38bdf8')}" stroke-width="${widthFor('cejuela')}"/>
            </g>

            <!-- 4. Pastilla de Mástil -->
            <g class="anatomy-clickable" data-guitar-part="pastilla_mastil">
                <rect x="458" y="73" width="20" height="50" rx="6"
                      fill="${isSel('pastilla_mastil') ? '#3b2f13' : '#0f172a'}"
                      stroke="${strokeFor('pastilla_mastil', '#38bdf8')}" stroke-width="${widthFor('pastilla_mastil')}"/>
                ${[79, 87, 95, 103, 111, 118].map((cy) => `<circle cx="468" cy="${cy}" r="2.2" fill="#cbd5e1"/>`).join('')}
            </g>

            <!-- 5. Pastilla de Puente (Humbucker rockera) -->
            <g class="anatomy-clickable" data-guitar-part="pastilla_puente">
                <rect x="532" y="73" width="32" height="50" rx="5"
                      fill="${isSel('pastilla_puente') ? '#3b2f13' : '#0f172a'}"
                      stroke="${strokeFor('pastilla_puente', '#38bdf8')}" stroke-width="${widthFor('pastilla_puente')}"/>
                ${[79, 87, 95, 103, 111, 118].map((cy) => `
                    <circle cx="541" cy="${cy}" r="2.1" fill="#cbd5e1"/>
                    <circle cx="555" cy="${cy}" r="2.1" fill="#cbd5e1"/>
                `).join('')}
            </g>

            <!-- 8. Puente y Selletas -->
            <g class="anatomy-clickable" data-guitar-part="puente">
                <rect x="586" y="71" width="26" height="54" rx="4"
                      fill="${isSel('puente') ? '#475569' : '#334155'}"
                      stroke="${strokeFor('puente', '#cbd5e1')}" stroke-width="${widthFor('puente')}"/>
                ${[78, 86, 94, 102, 110, 117].map((cy) => `<rect x="590" y="${cy - 2}" width="16" height="4" rx="1" fill="#e2e8f0"/>`).join('')}
            </g>

            <!-- 6 Cuerdas horizontales -->
            ${[80, 87, 94, 101, 108, 115].map((cy, idx) => `
                <line x1="144" y1="${cy}" x2="598" y2="${cy}" stroke="#e2e8f0" stroke-width="${0.9 + idx * 0.25}" opacity="0.72" pointer-events="none"/>
            `).join('')}

            <!-- 6. Selector de Pastillas -->
            <g class="anatomy-clickable" data-guitar-part="selector">
                <rect x="510" y="148" width="30" height="14" rx="7"
                      fill="#0f172a" stroke="${strokeFor('selector', '#94a3b8')}" stroke-width="${widthFor('selector')}"/>
                <circle cx="527" cy="155" r="5.5" fill="${isSel('selector') ? '#fbbf24' : '#38bdf8'}"/>
            </g>

            <!-- 7. Volumen y Tono -->
            <g class="anatomy-clickable" data-guitar-part="volumen_tono">
                <circle cx="578" cy="156" r="11" fill="#0f172a" stroke="${strokeFor('volumen_tono', '#94a3b8')}" stroke-width="${widthFor('volumen_tono')}"/>
                <text x="578" y="160" text-anchor="middle" fill="#f8fafc" font-size="8" font-weight="800">VOL</text>
                <circle cx="614" cy="164" r="11" fill="#0f172a" stroke="${strokeFor('volumen_tono', '#94a3b8')}" stroke-width="${widthFor('volumen_tono')}"/>
                <text x="614" y="168" text-anchor="middle" fill="#f8fafc" font-size="8" font-weight="800">TONE</text>
            </g>

            <!-- Marcadores numerados interactivos -->
            ${hotspots.map((hs) => {
                const active = isSel(hs.id);
                return `
                    <g class="anatomy-clickable anatomy-hotspot" data-guitar-part="${hs.id}">
                        <circle cx="${hs.x}" cy="${hs.y}" r="${active ? 13 : 10.5}"
                                fill="${active ? '#fbbf24' : '#0284c7'}"
                                stroke="#f8fafc" stroke-width="2"/>
                        <text x="${hs.x}" y="${hs.y + 4}" text-anchor="middle"
                              fill="${active ? '#0b0f17' : '#ffffff'}"
                              font-size="11" font-weight="900">${hs.num}</text>
                    </g>
                `;
            }).join('')}

            <text x="18" y="202" fill="#94a3b8" font-size="11" font-weight="600">
                👆 Haz clic en cualquier número (1–8) de la guitarra para descubrir para qué sirve y cómo ajustarla
            </text>
        </svg>
    `;
}

/**
 * Monta el widget interactivo completo de Anatomía de la Guitarra Eléctrica dentro de un contenedor DOM.
 *
 * @param {HTMLElement | null} mountEl Elemento contenedor donde renderizar el diagrama.
 * @param {string} initialPartId Pieza seleccionada por defecto al abrir.
 */
export function mountGuitarAnatomyWidget(mountEl, initialPartId = 'pastilla_puente') {
    if (!mountEl) return;

    let activeId = GUITAR_ANATOMY_PARTS.some((p) => p.id === initialPartId)
        ? initialPartId
        : GUITAR_ANATOMY_PARTS[0].id;

    const render = () => {
        const current = GUITAR_ANATOMY_PARTS.find((p) => p.id === activeId) || GUITAR_ANATOMY_PARTS[0];

        mountEl.innerHTML = `
            <section class="card guitar-anatomy-widget" aria-label="Anatomía interactiva de la guitarra eléctrica">
                <div class="panel-header-row">
                    <div>
                        <span class="badge badge-accent">🎸 Mapa Interactivo Módulo 0 · Desde Cero</span>
                        <h3>Anatomía de tu Guitarra Eléctrica: Toca cada parte (1–8)</h3>
                        <p class="muted">Aprende en 1 minuto qué hace cada pieza y cómo colocarla para sonar a Indie o a Rock.</p>
                    </div>
                </div>

                <div class="anatomy-pills-bar" role="tablist" aria-label="Partes de la guitarra eléctrica">
                    ${GUITAR_ANATOMY_PARTS.map((part) => `
                        <button type="button"
                                class="btn btn-xs ${part.id === activeId ? 'btn-primary' : 'btn-secondary'}"
                                data-select-part="${part.id}">
                            ${part.shortLabel}
                        </button>
                    `).join('')}
                </div>

                <div class="anatomy-svg-stage">
                    ${renderElectricGuitarSvg(activeId)}
                </div>

                <div class="anatomy-detail-card" id="anatomy-part-detail">
                    <div class="anatomy-detail-header">
                        <span class="badge badge-pivot">Pieza #${current.number} de 8</span>
                        <h4>${current.label}</h4>
                    </div>
                    <p class="anatomy-what"><strong>¿Para qué sirve?</strong> ${current.whatItDoes}</p>
                    <div class="anatomy-styles-grid">
                        <div class="anatomy-style-box indie-box">
                            <strong>✨ Ajuste para sonar Indie (Vetusta, Strokes, Oasis)</strong>
                            <p>${current.indieSetting}</p>
                        </div>
                        <div class="anatomy-style-box rock-box">
                            <strong>🔥 Ajuste para sonar Rock (AC/DC, Nirvana, Arde Bogotá)</strong>
                            <p>${current.rockSetting}</p>
                        </div>
                    </div>
                    <p class="anatomy-tip">💡 <strong>Consejo de primer día:</strong> ${current.tip}</p>
                </div>
            </section>
        `;

        mountEl.querySelectorAll('[data-select-part]').forEach((btn) => {
            btn.addEventListener('click', () => {
                activeId = btn.dataset.selectPart;
                render();
            });
        });

        mountEl.querySelectorAll('[data-guitar-part]').forEach((zone) => {
            zone.addEventListener('click', () => {
                activeId = zone.getAttribute('data-guitar-part');
                render();
            });
        });
    };

    render();
}
