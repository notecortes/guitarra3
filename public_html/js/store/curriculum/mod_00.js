/**
 * Módulo 0: Primer Contacto Eléctrico (Clases 1–8).
 * Contenido profundo v4 (Fase 2 · Cero Atajos) diseñado para principiantes absolutos
 * que nunca han tocado una guitarra eléctrica ni leído música.
 */

export const MODULE_00 = {
  "id": 1,
  "order_index": 1,
  "slug": "mod-00-primer-contacto-electrico",
  "level": 0,
  "title": "Módulo 0: Primer Contacto Eléctrico",
  "description": "Conoce cada pieza de tu guitarra eléctrica y ampli, siéntate sin dolor, afina sin miedo a romper cuerdas, domina la púa a 45°, pisa sin trasteos y toca tus 3 primeros riffs míticos con banda.",
  "badge_name": "Primer Contacto Eléctrico"
};

export const LESSONS_00 = [
  {
    "id": 1,
    "module_id": 1,
    "order_index": 1,
    "slug": "conoce-tu-guitarra-electrica-y-amplificador",
    "title": "Conoce tu Guitarra Eléctrica y Amplificador (Limpio vs Crunch)",
    "duration_min": 18,
    "estimated_minutes": 18,
    "difficulty_tag": "Cero absoluto",
    "objective": "Identificar las 8 partes clave de tu guitarra eléctrica, entender la diferencia entre sonido limpio y saturado (crunch) y pulsar tus primeras cuerdas al aire controlando el silencio.",
    "pro_trick": {
      "title": "La regla del Volumen Cero al enchufar y al parar",
      "source_method": "Fender Play / JustinGuitar",
      "body": "En una guitarra eléctrica las pastillas son micrófonos magnéticos muy sensibles: si dejas la guitarra suelta con volumen abierto, zumbará sola. Acostúmbrate desde el día 1 a posar suavemente la palma derecha sobre las cuerdas cuando termines de tocar una nota y a bajar la rueda de Volumen (VOL) al terminar."
    },
    "theory_md": "## Tu primer día con una guitarra eléctrica\nBienvenido a tu primera clase real. Si jamás has cogido un instrumento ni sabes solfeo, estás en el sitio exacto. Antes de mover los dedos conviene entender qué tienes en las manos. A diferencia de una guitarra española o acústica (que suenan por una caja hueca de madera), tu **guitarra eléctrica es maciza**: el sonido nace porque unas piezas rectangulares bajo las cuerdas llamadas **pastillas** captan la vibración metálica y la envían por el cable al amplificador.\n\n## Cómo orientarte sin confundirte nunca\n- **El orden de las 6 cuerdas (¡ojo, va de abajo hacia arriba!):** La cuerda que queda más cerca del suelo y es finita como un hilo se llama **1ª cuerda**. La cuerda más gruesa de todas, la que queda arriba más cerca de tu cara, es la **6ª cuerda**. Siempre contamos de la 1ª (abajo, aguda) a la 6ª (arriba, grave).\n- **Pastilla de Mástil vs Pastilla de Puente:** Haz clic en el **Mapa Interactivo de Anatomía** justo encima de esta tarjeta. Si mueves la palanca selectora hacia el mástil (posición delantera), el sonido será cálido y dulce, ideal para Indie limpio (*Vetusta Morla*, *The Cure*). Si la mueves atrás hacia el puente, sonará afilada y con mordida para Rock (*AC/DC*, *Nirvana*).\n- **Sonido Limpio (Clean) vs Crunch:** *Clean* suena cristalino sin distorsión. *Crunch* añade esa saturación rugosa típica del rock cuando subes la ganancia (*Gain*) del ampli.\n\n## Qué vas a tocar abajo\nEn el dibujo de 6 líneas de abajo (**Tablatura**), la línea inferior representa tu **6ª cuerda gruesa**. Verás el número **`0`**, que significa **tocar la cuerda al aire** (sin usar todavía la mano izquierda). Toca la cuerda, déjala sonar dos pulsos y posa tu palma para hacer silencio limpio.",
    "step_by_step_plan": [
      {
        "minutes": "0-5 min",
        "title": "Explora tu guitarra en el widget interactivo",
        "task": "Haz clic en los números 1 al 8 del diagrama SVG de arriba y localiza físicamente en tu guitarra real el clavijero, las pastillas, el selector, la rueda de volumen y el puente."
      },
      {
        "minutes": "5-12 min",
        "title": "Prueba Limpio vs Crunch y pulsa cuerdas al aire",
        "task": "Pon el volumen de tu guitarra al 10. Pulsa '▶ Practicar Fase' en Fase 1 (65%) y toca con el pulgar o púa hacia abajo la 6ª, 5ª y 4ª cuerda cuando aparezca el número 0, apagando las cuerdas con la palma al terminar."
      },
      {
        "minutes": "12-18 min",
        "title": "Control del silencio con la banda",
        "task": "Sube a Fase 2 (85%) y luego prueba 1 vuelta en Fase 3 (100% Solo Banda). Comprueba cómo cambia el timbre en tu guitarra moviendo el selector de la pastilla de mástil a la de puente."
      }
    ],
    "troubleshooting": [
      {
        "problem": "¿Enchufo la guitarra al ampli y no sale ningún sonido?",
        "fix": "Comprueba tres cosas en orden: 1) que la rueda VOL de la guitarra esté girada al máximo (10), 2) que el cable esté metido hasta el fondo haciendo 'clic', y 3) que los mandos Volume y Gain del ampli no estén a cero."
      },
      {
        "problem": "¿Se oye un zumbido eléctrico continuo ('hum') cuando suelto las cuerdas?",
        "fix": "Es completamente normal en pastillas simples cuando no tocas ninguna parte metálica. En cuanto apoyas tus dedos o la palma derecha suavemente sobre las cuerdas o el puente, tu cuerpo hace masa y el zumbido desaparece."
      },
      {
        "problem": "¿Me lío entre cuál es la 6ª cuerda y cuál es la 1ª?",
        "fix": "Recuerda esta frase: 'La Primera es la más Fina (abajo); la Sexta es la más Gruesa (arriba)'. En la tablatura de pantalla, la 6ª gruesa siempre es la línea de más abajo."
      }
    ],
    "pass_criteria": "Localizar sin dudar el selector de pastillas, el puente y la rueda de volumen en tu guitarra, y completar 2 vueltas limpias al 85% pulsando las cuerdas 6ª, 5ª y 4ª al aire sin que queden zumbando fuera de tiempo.",
    "strum_pattern": ["D", "-", "-", "-", "D", "-", "-", "-"],
    "pivot_fingers": [],
    "bpm_default": 68,
    "tone_preset_json": { "amp": "clean", "pickup": "neck", "reverb": 20 },
    "fretboard_json": {
      "version": 3,
      "time_signature": "4/4",
      "tuning": "Standard E",
      "total_bars": 4,
      "scale_overlay": null,
      "pivot_fingers": [],
      "strum_pattern": ["D", "-", "-", "-", "D", "-", "-", "-"],
      "practice_stages": [
        { "id": "phase1", "label": "Fase 1 · Técnica con Guía", "speed_pct": 65, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase2", "label": "Fase 2 · Fluidez Rítmica", "speed_pct": 85, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase3", "label": "Fase 3 · Prueba Solo Banda", "speed_pct": 100, "mute_guide": true, "goal_loops": 2 }
      ],
      "backing": {
        "drum_style": "rock_straight",
        "bass_events": [
          { "bar": 1, "beat": 1, "duration": 2.0, "midi": 40 },
          { "bar": 1, "beat": 3, "duration": 2.0, "midi": 40 },
          { "bar": 2, "beat": 1, "duration": 2.0, "midi": 45 },
          { "bar": 2, "beat": 3, "duration": 2.0, "midi": 45 },
          { "bar": 3, "beat": 1, "duration": 2.0, "midi": 38 },
          { "bar": 3, "beat": 3, "duration": 2.0, "midi": 38 },
          { "bar": 4, "beat": 1, "duration": 4.0, "midi": 40 }
        ],
        "keys_events": []
      },
      "events": [
        { "bar": 1, "beat": 1, "duration": 2, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "Em", "strum": "D" },
        { "bar": 1, "beat": 3, "duration": 2, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 2, "beat": 1, "duration": 2, "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "Am", "strum": "D" },
        { "bar": 2, "beat": 3, "duration": 2, "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 3, "beat": 1, "duration": 2, "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "D", "strum": "D" },
        { "bar": 3, "beat": 3, "duration": 2, "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 4, "beat": 1, "duration": 4, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "Em", "strum": "D" }
      ]
    }
  },
  {
    "id": 2,
    "module_id": 1,
    "order_index": 2,
    "slug": "postura-sin-dolor-y-colocacion-del-pulgar",
    "title": "Postura Sin Dolor (Sentado y con Correa) y Colocación del Pulgar",
    "duration_min": 16,
    "estimated_minutes": 16,
    "difficulty_tag": "Cero absoluto",
    "objective": "Colocar la guitarra eléctrica de forma estable sin encorvar la espalda, usar la correa incluso sentado y situar el pulgar izquierdo detrás del mástil sin tensión.",
    "pro_trick": {
      "title": "Ponte la correa SIEMPRE, incluso cuando practiques sentado",
      "source_method": "JustinGuitar / Pickup Music",
      "body": "Una guitarra eléctrica pesa más que una acústica y resbala sobre el pantalón. Si te pones la correa ajustada para que quede exactamente a la misma altura sentado que de pie, tus manos quedan 100% libres para tocar en lugar de gastar fuerza sujetando el peso del mástil."
    },
    "theory_md": "## Por qué el 80% de los principiantes se cansan en 5 minutos\nCasi todo el dolor de espalda, cuello o muñeca en la primera semana viene del mismo error: **tumbar la guitarra hacia atrás** para intentar ver los trastes desde arriba. Cuando tumbas la guitarra como una bandeja, obligas a tu muñeca izquierda a doblarse en un ángulo de 90° antinatural que bloquea los tendones y te quita toda la fuerza de los dedos.\n\n## Las 3 reglas de oro de una postura eléctrica cómoda\n- **1. La guitarra va totalmente vertical pegada a tu torso:** Apoya la curva inferior del cuerpo sobre tu muslo derecho (si eres diestro; si eres zurdo, activa el botón `Zurdo: ON` arriba a la derecha y apóyala en el izquierdo). Usa los puntos blancos del canto superior del mástil para orientarte sin tumbar la guitarra.\n- **2. Inclina el clavijero unos 20°–30° hacia arriba:** El mástil nunca debe apuntar hacia el suelo ni quedar totalmente horizontal. Al subir ligeramente el clavijero a la altura de tu hombro, tu muñeca izquierda queda recta y relajada.\n- **3. La huella del pulgar detrás del mástil:** Mira tu mano izquierda. Numeramos los dedos que pisan así: **1 = Índice**, **2 = Medio**, **3 = Anular** y **4 = Meñique**. El **pulgar** NO pisa por delante: su yema descansa suave en la **mitad trasera de la madera del mástil**, aproximadamente detrás de tu dedo 1 y dedo 2, dejando un pequeño hueco de aire entre la palma y el borde inferior.\n\n## Ejercicio de chequeo postural\nEn este ejercicio dejaremos el **pulso 4 en silencio** en los tres primeros compases: aprovecha ese segundo libre para bajar los hombros, soltar aire y comprobar que no estás apretando los dientes ni doblando la muñeca.",
    "step_by_step_plan": [
      {
        "minutes": "0-4 min",
        "title": "Ajuste de correa y ángulo de 20°",
        "task": "Siéntate con la espalda recta, ajusta tu correa para que sostenga la guitarra sin resbalar, inclina el clavijero ligeramente hacia arriba y apoya la huella del pulgar en el centro trasero del mástil."
      },
      {
        "minutes": "4-11 min",
        "title": "Pulsos relajados con pausa de respiración",
        "task": "Activa Fase 1 (65%). Toca 3 golpes suaves en los tiempos 1, 2 y 3 (en 6ª, 5ª y 3ª cuerda al aire) y usa el tiempo 4 en silencio para comprobar que tus hombros siguen bajos y sueltos."
      },
      {
        "minutes": "11-16 min",
        "title": "Tocar mirando al frente sin tumbar la guitarra",
        "task": "Pasa a Fase 2 (85%) y Fase 3 (100% Solo Banda) intentando mirar la pantalla en lugar de asomarte por encima del diapasón."
      }
    ],
    "troubleshooting": [
      {
        "problem": "¿El cuerpo de la guitarra eléctrica se me escurre hacia delante en la silla?",
        "fix": "Colócate la correa al hombro aunque estés sentado, o cruza ligeramente el pie derecho sobre un pequeño apoyo para que la curva del cuerpo encaje firme en tu pierna."
      },
      {
        "problem": "¿Siento molestia en la parte interior de la muñeca izquierda?",
        "fix": "Estás tumbando la guitarra para mirar las cuerdas o metiendo el codo pegado a las costillas. Endereza la guitarra vertical, sube un poco el clavijero y separa ligeramente el codo del cuerpo."
      },
      {
        "problem": "¿Mi antebrazo derecho golpea los botones de volumen al tocar?",
        "fix": "Apoya la parte carnosa del antebrazo derecho sobre el borde superior redondeado del cuerpo de la guitarra (encima del puente); así la mano cae sola a la altura exacta de las pastillas."
      }
    ],
    "pass_criteria": "Tocar 2 vueltas completas en Fase 2 (85%) manteniendo la guitarra vertical sin tumbarla hacia ti, con los hombros sueltos y la muñeca izquierda recta.",
    "strum_pattern": ["D", "-", "D", "-", "D", "-", "-", "-"],
    "pivot_fingers": [],
    "bpm_default": 70,
    "tone_preset_json": { "amp": "clean", "pickup": "neck", "reverb": 22 },
    "fretboard_json": {
      "version": 3,
      "time_signature": "4/4",
      "tuning": "Standard E",
      "total_bars": 4,
      "scale_overlay": null,
      "pivot_fingers": [],
      "strum_pattern": ["D", "-", "D", "-", "D", "-", "-", "-"],
      "practice_stages": [
        { "id": "phase1", "label": "Fase 1 · Técnica con Guía", "speed_pct": 65, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase2", "label": "Fase 2 · Fluidez Rítmica", "speed_pct": 85, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase3", "label": "Fase 3 · Prueba Solo Banda", "speed_pct": 100, "mute_guide": true, "goal_loops": 2 }
      ],
      "backing": {
        "drum_style": "rock_straight",
        "bass_events": [
          { "bar": 1, "beat": 1, "duration": 1.0, "midi": 40 },
          { "bar": 1, "beat": 2, "duration": 1.0, "midi": 40 },
          { "bar": 1, "beat": 3, "duration": 2.0, "midi": 40 },
          { "bar": 2, "beat": 1, "duration": 1.0, "midi": 45 },
          { "bar": 2, "beat": 2, "duration": 1.0, "midi": 45 },
          { "bar": 2, "beat": 3, "duration": 2.0, "midi": 45 },
          { "bar": 3, "beat": 1, "duration": 1.0, "midi": 43 },
          { "bar": 3, "beat": 2, "duration": 1.0, "midi": 43 },
          { "bar": 3, "beat": 3, "duration": 2.0, "midi": 43 },
          { "bar": 4, "beat": 1, "duration": 2.0, "midi": 40 },
          { "bar": 4, "beat": 3, "duration": 2.0, "midi": 40 }
        ],
        "keys_events": []
      },
      "events": [
        { "bar": 1, "beat": 1, "duration": 1, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "Em", "strum": "D" },
        { "bar": 1, "beat": 2, "duration": 1, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 1, "beat": 3, "duration": 1, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 2, "beat": 1, "duration": 1, "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "Am", "strum": "D" },
        { "bar": 2, "beat": 2, "duration": 1, "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 2, "beat": 3, "duration": 1, "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 3, "beat": 1, "duration": 1, "notes": [{ "string": 3, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "G", "strum": "D" },
        { "bar": 3, "beat": 2, "duration": 1, "notes": [{ "string": 3, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 3, "beat": 3, "duration": 1, "notes": [{ "string": 3, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 4, "beat": 1, "duration": 2, "notes": [{ "string": 1, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "Em", "strum": "D" },
        { "bar": 4, "beat": 3, "duration": 2, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" }
      ]
    }
  },
  {
    "id": 3,
    "module_id": 1,
    "order_index": 3,
    "slug": "como-afinar-sin-miedo-a-romper-cuerdas",
    "title": "Cómo Afinar Sin Miedo a Romper Cuerdas (E - A - D - G - B - e)",
    "duration_min": 18,
    "estimated_minutes": 18,
    "difficulty_tag": "Cero absoluto",
    "objective": "Memorizar los nombres de las 6 cuerdas en afinación estándar (E-A-D-G-B-e) y afinar tu guitarra con precisión usando el afinador de la app sin riesgo de partir ninguna cuerda.",
    "pro_trick": {
      "title": "Sigue la cuerda con el dedo hasta su clavija y afina siempre SUBIENDO",
      "source_method": "JustinGuitar / Fender Play",
      "body": "El 99% de las cuerdas rotas en principiantes ocurren por girar la clavija de otra cuerda mientras tocas la 1ª. Antes de girar, desliza tu dedo desde la cuerda hasta su clavija exacta. Y si te pasas de agudo, afloja un cuarto de vuelta por debajo y sube despacio hasta la aguja verde para que el engranaje quede bloqueado."
    },
    "theory_md": "## Una guitarra desafinada hace creer que tocas mal\nAunque pongas los dedos en el sitio perfecto, si tu guitarra está desafinada cualquier canción sonará rota. La buena noticia es que afinar lleva **menos de 60 segundos** cuando entiendes cómo funcionan las letras universales de las notas. En todo el mundo del Rock e Indie (y en el botón **🎛 Afinador** de la barra superior) usamos el cifrado inglés de 7 letras:\n\n- **A** = La · **B** = Si · **C** = Do · **D** = Re · **E** = Mi · **F** = Fa · **G** = Sol\n\n## Las 6 cuerdas en Afinación Estándar (`Standard E`)\nDe la cuerda más gruesa (arriba, cerca de ti) a la más fina (abajo):\n- **6ª cuerda (gruesa): `E2`** (Mi grave)\n- **5ª cuerda: `A2`** (La)\n- **4ª cuerda: `D3`** (Re)\n- **3ª cuerda: `G3`** (Sol)\n- **2ª cuerda: `B3`** (Si)\n- **1ª cuerda (fina): `E4`** (Mi agudo, escrita a veces como `e` minúscula para distinguirla de la 6ª)\n\nTruco mnemotécnico en español de gruesa a fina: **«Mi Abuelo Daba Golpes Bien Exactos»** (**E - A - D - G - B - E**).\n\n## Cómo afinar sin miedo a que salte una cuerda\nPulsa el botón azul **🎛 Afinador** arriba a la derecha. Toca **una sola cuerda al aire** cada dos segundos y deja que vibre mientras giras su clavija solo **un octavo de vuelta** cada vez. Si ves otra letra distinta (por ejemplo, tocas la 6ª `E` y sale `D`), está floja: tensa despacio (`D → D# → E`) hasta que la aguja quede centrada en verde (±5 cents). Luego toca los 6 compases de abajo para comparar tu guitarra con la guía.",
    "step_by_step_plan": [
      {
        "minutes": "0-6 min",
        "title": "Afinación real cuerda por cuerda con el Afinador",
        "task": "Pulsa '🎛 Afinador' en la barra superior, activa el micrófono o escucha los botones de referencia de las 6 cuerdas (6ª E hasta 1ª e) y deja cada aguja en la zona verde central."
      },
      {
        "minutes": "6-13 min",
        "title": "Recorrido auditivo de 6 compases (6ª a 1ª)",
        "task": "Cierra el afinador y pulsa '▶ Practicar Fase' al 65%: toca dos veces cada cuerda al aire desde la 6ª gruesa (compás 1) hasta la 1ª fina (compás 6) comprobando que suenan idénticas a la guía."
      },
      {
        "minutes": "13-18 min",
        "title": "Prueba de pulso sin guía",
        "task": "Completa 2 vueltas en Fase 2 (85%) y 1 vuelta en Fase 3 (100% Solo Banda) diciendo en voz alta el nombre de cada cuerda mientras la pulsas (Mi, La, Re, Sol, Si, Mi)."
      }
    ],
    "troubleshooting": [
      {
        "problem": "¿Giro la clavija pero la nota del afinador no cambia nada?",
        "fix": "¡Para inmediatamente! Estás girando la clavija de otra cuerda distinta y podrías tensarla de más. Sigue visualmente tu cuerda desde la cejuela hasta su poste metálico antes de girar."
      },
      {
        "problem": "¿La aguja del afinador baila loca de un lado a otro?",
        "fix": "Están vibrando varias cuerdas a la vez. Tapa todas las cuerdas con la palma, levanta la mano y pulsa únicamente la cuerda que quieres afinar, con el volumen de la guitarra al 10 y pastilla de mástil."
      },
      {
        "problem": "¿Al minuto de afinar una cuerda vuelve a bajarse sola?",
        "fix": "Si las cuerdas son nuevas o llevaban meses sin tocarse, necesitan asentarse. Afina siempre terminando el giro hacia arriba (tensando) para eliminar holgura en la clavija."
      }
    ],
    "pass_criteria": "Dejar las 6 cuerdas de tu guitarra en verde en el Afinador y completar el recorrido de 6 compases (6ª E a 1ª e) al 85% sabiendo nombrar cada cuerda.",
    "strum_pattern": ["D", "-", "-", "-", "D", "-", "-", "-"],
    "pivot_fingers": [],
    "bpm_default": 72,
    "tone_preset_json": { "amp": "clean", "pickup": "neck", "reverb": 20 },
    "fretboard_json": {
      "version": 3,
      "time_signature": "4/4",
      "tuning": "Standard E",
      "total_bars": 6,
      "scale_overlay": null,
      "pivot_fingers": [],
      "strum_pattern": ["D", "-", "-", "-", "D", "-", "-", "-"],
      "practice_stages": [
        { "id": "phase1", "label": "Fase 1 · Técnica con Guía", "speed_pct": 65, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase2", "label": "Fase 2 · Fluidez Rítmica", "speed_pct": 85, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase3", "label": "Fase 3 · Prueba Solo Banda", "speed_pct": 100, "mute_guide": true, "goal_loops": 2 }
      ],
      "backing": {
        "drum_style": "rock_straight",
        "bass_events": [
          { "bar": 1, "beat": 1, "duration": 2.0, "midi": 40 },
          { "bar": 1, "beat": 3, "duration": 2.0, "midi": 40 },
          { "bar": 2, "beat": 1, "duration": 2.0, "midi": 45 },
          { "bar": 2, "beat": 3, "duration": 2.0, "midi": 45 },
          { "bar": 3, "beat": 1, "duration": 2.0, "midi": 38 },
          { "bar": 3, "beat": 3, "duration": 2.0, "midi": 38 },
          { "bar": 4, "beat": 1, "duration": 2.0, "midi": 43 },
          { "bar": 4, "beat": 3, "duration": 2.0, "midi": 43 },
          { "bar": 5, "beat": 1, "duration": 2.0, "midi": 47 },
          { "bar": 5, "beat": 3, "duration": 2.0, "midi": 47 },
          { "bar": 6, "beat": 1, "duration": 2.0, "midi": 40 },
          { "bar": 6, "beat": 3, "duration": 2.0, "midi": 40 }
        ],
        "keys_events": []
      },
      "events": [
        { "bar": 1, "beat": 1, "duration": 2, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "Em", "strum": "D" },
        { "bar": 1, "beat": 3, "duration": 2, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 2, "beat": 1, "duration": 2, "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "Am", "strum": "D" },
        { "bar": 2, "beat": 3, "duration": 2, "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 3, "beat": 1, "duration": 2, "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "D", "strum": "D" },
        { "bar": 3, "beat": 3, "duration": 2, "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 4, "beat": 1, "duration": 2, "notes": [{ "string": 3, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "G", "strum": "D" },
        { "bar": 4, "beat": 3, "duration": 2, "notes": [{ "string": 3, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 5, "beat": 1, "duration": 2, "notes": [{ "string": 2, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "Em", "strum": "D" },
        { "bar": 5, "beat": 3, "duration": 2, "notes": [{ "string": 2, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 6, "beat": 1, "duration": 2, "notes": [{ "string": 1, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "Em", "strum": "D" },
        { "bar": 6, "beat": 3, "duration": 2, "notes": [{ "string": 1, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" }
      ]
    }
  },
  {
    "id": 4,
    "module_id": 1,
    "order_index": 4,
    "slug": "sujecion-de-la-pua-gatillo-y-angulo-45",
    "title": "Sujeción de la Púa (Truco del Gatillo + Ángulo 45°) y Pulso al Aire",
    "duration_min": 18,
    "estimated_minutes": 18,
    "difficulty_tag": "Cero absoluto",
    "objective": "Sujetar la púa con firmeza y muñeca suelta mediante el gesto del gatillo e inclinarla 45° para mantener un pulso estable de negras sobre cuerdas al aire.",
    "pro_trick": {
      "title": "El gesto del 'Gatillo' + solo 3 milímetros de punta",
      "source_method": "JustinGuitar / Chachi Guitar",
      "body": "Pon tu mano derecha como si hicieras una pistola suave, dobla el dedo índice como apretando un gatillo, posa la púa sobre el lateral de ese índice y cierra el pulgar encima formando una T. Deja asomar solo 3 o 4 milímetros de punta: cuanto menos plástico sobresalga, menos se enganchará en la cuerda."
    },
    "theory_md": "## Por qué la púa es tu pincel en la guitarra eléctrica\nEn la guitarra eléctrica casi todos los riffs y ritmos de Indie y Rock se tocan con **púa** (para empezar, una púa mediana de `0.73 mm` a `0.88 mm` es ideal: ni tan blanda que pierda precisión ni tan dura que se atasque). Si la coges con las puntas de tres dedos como quien sujeta una patata frita, se te caerá al tercer golpe.\n\n## Cómo colocarla en 3 pasos exactos\n- **1. El Gatillo:** Relaja la mano derecha, curva el dedo índice y apoya la parte ancha de la púa sobre el lateral de su última falange. La punta afilada de la púa debe salir perpendicular al pulgar (apuntando hacia tu barriga/cuerdas).\n- **2. Ángulo de 45° hacia el suelo:** Mira la animación SVG de la derecha. Si atacas la cuerda con la púa totalmente plana (paralela a la cuerda), chocará con brusquedad. Gira un pelín el pulgar hacia delante para que el borde de la púa entre inclinado unos **45°**: verás cómo resbala con suavidad mantecosa.\n- **3. Movimiento corto desde la muñeca, no desde el codo:** Para tocar una sola cuerda (`↓`), tu púa solo necesita moverse **1 centímetro**, como quien sacude una gota de agua de la mano.\n\n## Tu primer entrenamiento de pulso con batería\nVamos a tocar **4 golpes hacia abajo (`↓ ↓ ↓ ↓`) por compás**, uno en cada golpe de la claqueta (`1 - 2 - 3 - 4`). Sigue la barra **Mano Péndulo** iluminada encima de la tablatura y siente cómo tu púa cae exactamente a la vez que el bombo y la caja.",
    "step_by_step_plan": [
      {
        "minutes": "0-4 min",
        "title": "Monta el agarre del gatillo en seco",
        "task": "Coloca la púa con el gesto del gatillo dejando asomar solo 3-4 mm de punta. Prueba 10 golpes lentos en la 6ª cuerda comparando púa plana (dura) contra púa inclinada a 45° (suave)."
      },
      {
        "minutes": "4-12 min",
        "title": "Negras constantes con Claqueta activa",
        "task": "Deja 'Claqueta: Pulso Negras' activada y dale a Fase 1 (65%). Toca 4 golpes ↓ iguales en 6ª cuerda (compás 1), 5ª cuerda (compás 2), 4ª cuerda (compás 3) y regreso 5ª-6ª (compás 4)."
      },
      {
        "minutes": "12-18 min",
        "title": "Estabilidad rítmica en Solo Banda",
        "task": "Sube a Fase 2 (85%) y termina con 2 vueltas en Fase 3 (100% Solo Banda) manteniendo todos los golpes al mismo volumen sin que la púa gire entre tus dedos."
      }
    ],
    "troubleshooting": [
      {
        "problem": "¿La púa va girando sola hasta quedarse de lado o se me cae?",
        "fix": "Aprieta un 15% más la pinza entre la yema ancha del pulgar y el costado del índice (no con la uña), pero mantén la articulación de la muñeca totalmente suelta."
      },
      {
        "problem": "¿Se engancha la púa en la cuerda gruesa y suena un tirón metálico fuerte?",
        "fix": "Sobresale demasiada punta de púa. Escóndela un poco más dentro de tus dedos hasta que asomen solo 3-4 mm e inclínala 45° hacia abajo."
      },
      {
        "problem": "¿Cuando paso a tocar la 5ª cuerda golpeo sin querer también la 6ª?",
        "fix": "Apoya suavemente la base de la palma o el dedo meñique derecho sobre el cuerpo de la guitarra cerca del puente para dar a tu mano un ancla espacial estable."
      }
    ],
    "pass_criteria": "Completar 2 vueltas en Fase 2 (85%) y 1 vuelta en Fase 3 (100% Solo Banda) clavando las 4 negras por compás sin enganchones ni pérdida de la posición de la púa.",
    "strum_pattern": ["D", "-", "D", "-", "D", "-", "D", "-"],
    "pivot_fingers": [],
    "bpm_default": 74,
    "tone_preset_json": { "amp": "clean", "pickup": "neck", "reverb": 20 },
    "fretboard_json": {
      "version": 3,
      "time_signature": "4/4",
      "tuning": "Standard E",
      "total_bars": 4,
      "scale_overlay": null,
      "pivot_fingers": [],
      "strum_pattern": ["D", "-", "D", "-", "D", "-", "D", "-"],
      "practice_stages": [
        { "id": "phase1", "label": "Fase 1 · Técnica con Guía", "speed_pct": 65, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase2", "label": "Fase 2 · Fluidez Rítmica", "speed_pct": 85, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase3", "label": "Fase 3 · Prueba Solo Banda", "speed_pct": 100, "mute_guide": true, "goal_loops": 2 }
      ],
      "backing": {
        "drum_style": "rock_straight",
        "bass_events": [
          { "bar": 1, "beat": 1, "duration": 1.0, "midi": 40 },
          { "bar": 1, "beat": 2, "duration": 1.0, "midi": 40 },
          { "bar": 1, "beat": 3, "duration": 1.0, "midi": 40 },
          { "bar": 1, "beat": 4, "duration": 1.0, "midi": 40 },
          { "bar": 2, "beat": 1, "duration": 1.0, "midi": 45 },
          { "bar": 2, "beat": 2, "duration": 1.0, "midi": 45 },
          { "bar": 2, "beat": 3, "duration": 1.0, "midi": 45 },
          { "bar": 2, "beat": 4, "duration": 1.0, "midi": 45 },
          { "bar": 3, "beat": 1, "duration": 1.0, "midi": 38 },
          { "bar": 3, "beat": 2, "duration": 1.0, "midi": 38 },
          { "bar": 3, "beat": 3, "duration": 1.0, "midi": 38 },
          { "bar": 3, "beat": 4, "duration": 1.0, "midi": 38 },
          { "bar": 4, "beat": 1, "duration": 2.0, "midi": 45 },
          { "bar": 4, "beat": 3, "duration": 2.0, "midi": 40 }
        ],
        "keys_events": []
      },
      "events": [
        { "bar": 1, "beat": 1, "duration": 1, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "Em", "strum": "D" },
        { "bar": 1, "beat": 2, "duration": 1, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 1, "beat": 3, "duration": 1, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 1, "beat": 4, "duration": 1, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 2, "beat": 1, "duration": 1, "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "Am", "strum": "D" },
        { "bar": 2, "beat": 2, "duration": 1, "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 2, "beat": 3, "duration": 1, "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 2, "beat": 4, "duration": 1, "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 3, "beat": 1, "duration": 1, "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "D", "strum": "D" },
        { "bar": 3, "beat": 2, "duration": 1, "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 3, "beat": 3, "duration": 1, "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 3, "beat": 4, "duration": 1, "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 4, "beat": 1, "duration": 1, "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "Am", "strum": "D" },
        { "bar": 4, "beat": 2, "duration": 1, "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 4, "beat": 3, "duration": 1, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "Em", "strum": "D" },
        { "bar": 4, "beat": 4, "duration": 1, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" }
      ]
    }
  },
  {
    "id": 5,
    "module_id": 1,
    "order_index": 5,
    "slug": "pisar-sin-trasteo-varilla-y-arana-lenta",
    "title": "Cómo Pisar un Traste Sin que Trastee (Regla de la Varilla + La Araña)",
    "duration_min": 20,
    "estimated_minutes": 20,
    "difficulty_tag": "Cero absoluto",
    "objective": "Obtener notas limpias sin zumbidos metálicos pisando justo detrás de la varilla del traste y despertar la independencia de tus 4 dedos con el ejercicio lento 1-2-3-4.",
    "pro_trick": {
      "title": "La prueba de la presión mínima junto al metal",
      "source_method": "JustinGuitar / GuitarraViva",
      "body": "Pon el dedo 1 a 1 milímetro detrás de la barrita metálica del traste 1 (sin subir encima del metal). Apoya el dedo sin apretar mientras tocas con la púa (sonará sordo) y ve aumentando la presión muy despacio hasta el instante exacto en que la nota suene limpia: ¡esa caricia firme es toda la fuerza que necesitas!"
    },
    "theory_md": "## El fin del zumbido metálico ('trasteo')\nHoy estrenas tu **mano izquierda** sobre el diapasón. Cuando una cuerda suena como una lata vibrando (`bzzz`) decimos que **trastea**. El 95% de quienes empiezan creen que les falta fuerza en la mano y aprietan como si quisieran atravesar la madera. ¡Error! El trasteo casi nunca es falta de fuerza: es **mala ubicación del dedo dentro del hueco**.\n\n## La Regla de la Varilla Metálica\nCada traste es el espacio de madera entre dos barritas de metal. Cuando pisas la cuerda, lo que realmente produce la nota es que la cuerda se apoye firme contra la **varilla metálica de la derecha** (la más cercana al cuerpo de la guitarra):\n- Si pisas lejos, a la izquierda o en el centro, la cuerda baila y choca contra el hierro (**trastea**).\n- Si te subes justo encima del hierro, tu carne apaga la vibración (**suena sorda**).\n- **El punto mágico:** exactamente **1 o 2 milímetros a la izquierda de la varilla metálica**, pisando con la **punta redondeada del dedo** (arquéalo como una pequeña garra, con las uñas cortas).\n\n## Colores de tus 4 dedos en el ejercicio «La Araña Lenta»\nEn GuitarLab cada dedo tiene siempre el mismo color para que lo veas de un vistazo:\n- **Dedo 1 · Índice (Azul)** → Traste 1\n- **Dedo 2 · Medio (Verde)** → Traste 2\n- **Dedo 3 · Anular (Naranja)** → Traste 3\n- **Dedo 4 · Meñique (Morado)** → Traste 4\n\nConsejo vital: al subir `1 → 2 → 3 → 4`, **intenta no levantar los dedos anteriores**; déjalos apoyados como escalones para dar soporte a tu meñique.",
    "step_by_step_plan": [
      {
        "minutes": "0-5 min",
        "title": "Experimento de presión mínima en Traste 3",
        "task": "Antes de dar al Play, haz la prueba en el traste 3 de la 6ª cuerda: pisa en el centro (oirás cómo trastea) y luego acércate justo al borde de la varilla metálica derecha comprobando qué poca fuerza pide."
      },
      {
        "minutes": "5-13 min",
        "title": "La Araña Lenta con Modo Espera y Fase 1 (65%)",
        "task": "Activa 'Modo Espera' en la primera vuelta para colocar sin prisa los dedos 1-2-3-4 en 6ª, 5ª y 4ª cuerda. Después quita Modo Espera y haz 2 vueltas seguidas en Fase 1 (65%)."
      },
      {
        "minutes": "13-20 min",
        "title": "Fluidez al 85% sin tensar el pulgar",
        "task": "Sube a Fase 2 (85%) vigilando que tu pulgar siga detrás de la mitad del mástil (aproximadamente detrás del dedo 2) para que el meñique llegue cómodo al traste 4."
      }
    ],
    "troubleshooting": [
      {
        "problem": "¿Mi dedo 4 (meñique) no llega al traste 4 sin que se despegue el dedo 1?",
        "fix": "Es 100% normal la primera semana porque los primeros trastes son los más anchos. Baja el pulgar detrás de la mitad inferior del mástil y adelanta un poquito la muñeca: ganarás 2 cm de apertura al instante."
      },
      {
        "problem": "¿En guitarra eléctrica si aprieto muy fuerte la nota suena desafinada hacia arriba?",
        "fix": "Exacto: los trastes de guitarra eléctrica son más altos que en una española; si aprietas con rabia estiras la cuerda contra la madera y sube de tono. Usa solo la presión mínima junto a la varilla."
      },
      {
        "problem": "¿La nota suena totalmente muda ('plof') en lugar de limpia?",
        "fix": "Tu yema se ha montado justo encima de la barrita metálica. Retrocede apenas 2 milímetros hacia la izquierda para liberar el metal."
      }
    ],
    "pass_criteria": "Tocar los 4 compases de La Araña Lenta en Fase 2 (85%) haciendo sonar claras al menos 14 de las 16 notas, incluyendo el meñique en el traste 4.",
    "strum_pattern": ["D", "-", "D", "-", "D", "-", "D", "-"],
    "pivot_fingers": [],
    "bpm_default": 76,
    "tone_preset_json": { "amp": "clean", "pickup": "neck", "reverb": 22 },
    "fretboard_json": {
      "version": 3,
      "time_signature": "4/4",
      "tuning": "Standard E",
      "total_bars": 4,
      "scale_overlay": null,
      "pivot_fingers": [],
      "strum_pattern": ["D", "-", "D", "-", "D", "-", "D", "-"],
      "practice_stages": [
        { "id": "phase1", "label": "Fase 1 · Técnica con Guía", "speed_pct": 65, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase2", "label": "Fase 2 · Fluidez Rítmica", "speed_pct": 85, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase3", "label": "Fase 3 · Prueba Solo Banda", "speed_pct": 100, "mute_guide": true, "goal_loops": 2 }
      ],
      "backing": {
        "drum_style": "rock_straight",
        "bass_events": [
          { "bar": 1, "beat": 1, "duration": 1.0, "midi": 41 },
          { "bar": 1, "beat": 2, "duration": 1.0, "midi": 42 },
          { "bar": 1, "beat": 3, "duration": 1.0, "midi": 43 },
          { "bar": 1, "beat": 4, "duration": 1.0, "midi": 44 },
          { "bar": 2, "beat": 1, "duration": 1.0, "midi": 46 },
          { "bar": 2, "beat": 2, "duration": 1.0, "midi": 47 },
          { "bar": 2, "beat": 3, "duration": 1.0, "midi": 36 },
          { "bar": 2, "beat": 4, "duration": 1.0, "midi": 37 },
          { "bar": 3, "beat": 1, "duration": 1.0, "midi": 39 },
          { "bar": 3, "beat": 2, "duration": 1.0, "midi": 40 },
          { "bar": 3, "beat": 3, "duration": 1.0, "midi": 41 },
          { "bar": 3, "beat": 4, "duration": 1.0, "midi": 42 },
          { "bar": 4, "beat": 1, "duration": 1.0, "midi": 37 },
          { "bar": 4, "beat": 2, "duration": 1.0, "midi": 36 },
          { "bar": 4, "beat": 3, "duration": 1.0, "midi": 47 },
          { "bar": 4, "beat": 4, "duration": 1.0, "midi": 46 }
        ],
        "keys_events": []
      },
      "events": [
        { "bar": 1, "beat": 1, "duration": 1, "notes": [{ "string": 6, "fret": 1, "finger": 1, "tech": "normal" }], "strum": "D" },
        { "bar": 1, "beat": 2, "duration": 1, "notes": [{ "string": 6, "fret": 2, "finger": 2, "tech": "normal" }], "strum": "D" },
        { "bar": 1, "beat": 3, "duration": 1, "notes": [{ "string": 6, "fret": 3, "finger": 3, "tech": "normal" }], "strum": "D" },
        { "bar": 1, "beat": 4, "duration": 1, "notes": [{ "string": 6, "fret": 4, "finger": 4, "tech": "normal" }], "strum": "D" },
        { "bar": 2, "beat": 1, "duration": 1, "notes": [{ "string": 5, "fret": 1, "finger": 1, "tech": "normal" }], "strum": "D" },
        { "bar": 2, "beat": 2, "duration": 1, "notes": [{ "string": 5, "fret": 2, "finger": 2, "tech": "normal" }], "strum": "D" },
        { "bar": 2, "beat": 3, "duration": 1, "notes": [{ "string": 5, "fret": 3, "finger": 3, "tech": "normal" }], "strum": "D" },
        { "bar": 2, "beat": 4, "duration": 1, "notes": [{ "string": 5, "fret": 4, "finger": 4, "tech": "normal" }], "strum": "D" },
        { "bar": 3, "beat": 1, "duration": 1, "notes": [{ "string": 4, "fret": 1, "finger": 1, "tech": "normal" }], "strum": "D" },
        { "bar": 3, "beat": 2, "duration": 1, "notes": [{ "string": 4, "fret": 2, "finger": 2, "tech": "normal" }], "strum": "D" },
        { "bar": 3, "beat": 3, "duration": 1, "notes": [{ "string": 4, "fret": 3, "finger": 3, "tech": "normal" }], "strum": "D" },
        { "bar": 3, "beat": 4, "duration": 1, "notes": [{ "string": 4, "fret": 4, "finger": 4, "tech": "normal" }], "strum": "D" },
        { "bar": 4, "beat": 1, "duration": 1, "notes": [{ "string": 5, "fret": 4, "finger": 4, "tech": "normal" }], "strum": "D" },
        { "bar": 4, "beat": 2, "duration": 1, "notes": [{ "string": 5, "fret": 3, "finger": 3, "tech": "normal" }], "strum": "D" },
        { "bar": 4, "beat": 3, "duration": 1, "notes": [{ "string": 5, "fret": 2, "finger": 2, "tech": "normal" }], "strum": "D" },
        { "bar": 4, "beat": 4, "duration": 1, "notes": [{ "string": 5, "fret": 1, "finger": 1, "tech": "normal" }], "strum": "D" }
      ]
    }
  },
  {
    "id": 6,
    "module_id": 1,
    "order_index": 6,
    "slug": "leer-tablatura-y-primer-riff-seven-nation-army",
    "title": "Leer Tablatura (TAB) desde Cero y Tu Primer Riff (*Seven Nation Army*)",
    "duration_min": 22,
    "estimated_minutes": 22,
    "difficulty_tag": "Cero absoluto",
    "objective": "Leer cualquier tablatura de guitarra de izquierda a derecha sin confundir trastes con dedos, y tocar el riff completo de Seven Nation Army en la 5ª cuerda.",
    "pro_trick": {
      "title": "Usa los puntos guía del mástil (3, 5, 7 y 9) y mira al destino antes de saltar",
      "source_method": "Fender Play / Yousician",
      "body": "No cuentes los trastes de uno en uno desde la cejuela cada vez. Tu mástil tiene puntos blancos en los trastes impares 3, 5, 7 y 9: el riff empieza en el tercer punto (traste 7). Antes de deslizar el dedo al traste 5, 3 o 2, clava primero tus ojos en ese punto y tu mano aterrizará sola."
    },
    "theory_md": "## Cómo leer una Tablatura (TAB) en 60 segundos\nLos guitarristas de rock e indie leemos música mediante **Tablatura (TAB)**. Si ves números como `7` o `10` y piensas *«¡pero si solo tengo 4 dedos!»*, respira tranquilo: **el número de la cajita NUNCA es el dedo; es el NÚMERO DE TRASTE**.\n\nLas 3 únicas reglas de una TAB:\n- **1. Las 6 líneas horizontales son tus 6 cuerdas vistas desde tu perspectiva:** La línea de arriba (`1ª e`) es la cuerda más fina; la de abajo (`6ª E`) es la más gruesa. Hoy todo el riff ocurre en la **penúltima línea por abajo (`5ª A`)**.\n- **2. Se lee de izquierda a derecha como un libro:** Cuando una cajita llega a la línea vertical azul (**Playhead**), ese es el instante exacto de tocarla.\n- **3. El color de la cajita te sugiere qué dedo usar:** Azul = Dedo 1 (Índice), Naranja = Dedo 3 (Anular), Morado = Dedo 4 (Meñique).\n\n## El riff más coreado de los estadios: *Seven Nation Army*\nTodo ocurre en la **5ª cuerda**:\n- **Parte A (compases 1 y 2):** Pisas **traste 7** con tu dedo 1 (`7 - 7`), estiras al **traste 10** con el meñique o anular (`10`), vuelves a `7`, y luego deslizas tu dedo 1 hacia atrás por los puntos: **traste 5 → traste 3 → traste 2**.\n- **Parte B (compases 3 y 4):** Empieza igual (`7 - 7 - 10 - 7 - 5`), pero al llegar al **traste 3** hace un pequeño amago de vuelta (`3 → 5 → 2`).\n\nConsejo eléctrico: como usamos sonido **Fuzz/Overdrive**, deja que la parte blanda de tu dedo 1 roce ligeramente las cuerdas finas de abajo para que no zumben por simpatía.",
    "step_by_step_plan": [
      {
        "minutes": "0-5 min",
        "title": "Localiza los trastes 7, 10, 5, 3 y 2 en la 5ª cuerda",
        "task": "Sin música aún, ubica los puntos marcadores de los trastes 3, 5 y 7 en la 5ª cuerda (segunda empezando por arriba). Practica despacio la ruta 7 → 7 → 10 → 7 → 5 → 3 → 2."
      },
      {
        "minutes": "5-14 min",
        "title": "Sincroniza el ritmo con el bombo en Fase 1 (65%)",
        "task": "Dale a '▶ Practicar Fase' al 65%. Fíjate en que la primera nota del traste 7 dura un poco más (negra con puntillo) antes de la ráfaga rápida 7-10-7-5. Haz 3 vueltas limpias."
      },
      {
        "minutes": "14-22 min",
        "title": "Sube al 85%, Solo Banda y abre la canción real",
        "task": "Domina Fase 2 (85%) y Fase 3 (100% Solo Banda), y al terminar haz clic abajo en la tarjeta de 'Seven Nation Army — The White Stripes' para tocarla en el reproductor completo."
      }
    ],
    "troubleshooting": [
      {
        "problem": "¿Al saltar del traste 7 al traste 10 no llego estirando el meñique?",
        "fix": "Tienes permiso total para mover toda la mano y pisar el traste 10 con el dedo 3 (o incluso deslizar el dedo 1). Cuando cojas elasticidad te resultará facilísimo alcanzarlo con el dedo 4."
      },
      {
        "problem": "¿Se oye un chirrido agudo muy fuerte cuando muevo el dedo del 5 al 3?",
        "fix": "Afloja un 70% la presión del dedo contra el traste durante el viaje, pero sin separar la yema de la cuerda; vuelve a apretar justo al aterrizar detrás de la varilla del traste 3."
      },
      {
        "problem": "¿Con el sonido Fuzz suenan zumbidos de la 6ª cuerda aunque toque la 5ª?",
        "fix": "Sube tu dedo índice 1 milímetro en la 5ª cuerda hasta que su puntita roce por debajo la 6ª cuerda gruesa: ese simple roce la silencia por completo."
      }
    ],
    "pass_criteria": "Tocar 2 vueltas completas del riff (incluyendo la variación 3-5-2 del compás 4) en Fase 2 (85%) y 1 vuelta en Fase 3 (100% Solo Banda) clavado con el bombo.",
    "strum_pattern": ["D", "-", "D", "-", "D", "U", "D", "-"],
    "pivot_fingers": [],
    "bpm_default": 84,
    "tone_preset_json": { "amp": "fuzz", "pickup": "bridge", "reverb": 15 },
    "fretboard_json": {
      "version": 3,
      "time_signature": "4/4",
      "tuning": "Standard E",
      "total_bars": 4,
      "scale_overlay": null,
      "pivot_fingers": [],
      "strum_pattern": ["D", "-", "D", "-", "D", "U", "D", "-"],
      "practice_stages": [
        { "id": "phase1", "label": "Fase 1 · Técnica con Guía", "speed_pct": 65, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase2", "label": "Fase 2 · Fluidez Rítmica", "speed_pct": 85, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase3", "label": "Fase 3 · Prueba Solo Banda", "speed_pct": 100, "mute_guide": true, "goal_loops": 2 }
      ],
      "backing": {
        "drum_style": "seven_nation_stomp",
        "bass_events": [
          { "bar": 1, "beat": 1, "duration": 1.5, "midi": 40 },
          { "bar": 1, "beat": 2.5, "duration": 0.5, "midi": 40 },
          { "bar": 1, "beat": 3, "duration": 0.5, "midi": 43 },
          { "bar": 1, "beat": 3.5, "duration": 0.5, "midi": 40 },
          { "bar": 1, "beat": 4, "duration": 1.0, "midi": 38 },
          { "bar": 2, "beat": 1, "duration": 2.0, "midi": 36 },
          { "bar": 2, "beat": 3, "duration": 2.0, "midi": 47 },
          { "bar": 3, "beat": 1, "duration": 1.5, "midi": 40 },
          { "bar": 3, "beat": 2.5, "duration": 0.5, "midi": 40 },
          { "bar": 3, "beat": 3, "duration": 0.5, "midi": 43 },
          { "bar": 3, "beat": 3.5, "duration": 0.5, "midi": 40 },
          { "bar": 3, "beat": 4, "duration": 1.0, "midi": 38 },
          { "bar": 4, "beat": 1, "duration": 1.0, "midi": 36 },
          { "bar": 4, "beat": 2, "duration": 1.0, "midi": 38 },
          { "bar": 4, "beat": 3, "duration": 2.0, "midi": 47 }
        ],
        "keys_events": []
      },
      "events": [
        { "bar": 1, "beat": 1, "duration": 1.5, "notes": [{ "string": 5, "fret": 7, "finger": 1, "tech": "normal" }], "chord": "E5", "strum": "D" },
        { "bar": 1, "beat": 2.5, "duration": 0.5, "notes": [{ "string": 5, "fret": 7, "finger": 1, "tech": "normal" }], "strum": "D" },
        { "bar": 1, "beat": 3, "duration": 0.5, "notes": [{ "string": 5, "fret": 10, "finger": 4, "tech": "normal" }], "strum": "D" },
        { "bar": 1, "beat": 3.5, "duration": 0.5, "notes": [{ "string": 5, "fret": 7, "finger": 1, "tech": "normal" }], "strum": "U" },
        { "bar": 1, "beat": 4, "duration": 1, "notes": [{ "string": 5, "fret": 5, "finger": 1, "tech": "normal" }], "strum": "D" },
        { "bar": 2, "beat": 1, "duration": 2, "notes": [{ "string": 5, "fret": 3, "finger": 1, "tech": "normal" }], "chord": "C5", "strum": "D" },
        { "bar": 2, "beat": 3, "duration": 2, "notes": [{ "string": 5, "fret": 2, "finger": 1, "tech": "vibrato" }], "chord": "B5", "strum": "D" },
        { "bar": 3, "beat": 1, "duration": 1.5, "notes": [{ "string": 5, "fret": 7, "finger": 1, "tech": "normal" }], "chord": "E5", "strum": "D" },
        { "bar": 3, "beat": 2.5, "duration": 0.5, "notes": [{ "string": 5, "fret": 7, "finger": 1, "tech": "normal" }], "strum": "D" },
        { "bar": 3, "beat": 3, "duration": 0.5, "notes": [{ "string": 5, "fret": 10, "finger": 4, "tech": "normal" }], "strum": "D" },
        { "bar": 3, "beat": 3.5, "duration": 0.5, "notes": [{ "string": 5, "fret": 7, "finger": 1, "tech": "normal" }], "strum": "U" },
        { "bar": 3, "beat": 4, "duration": 1, "notes": [{ "string": 5, "fret": 5, "finger": 1, "tech": "normal" }], "strum": "D" },
        { "bar": 4, "beat": 1, "duration": 1, "notes": [{ "string": 5, "fret": 3, "finger": 1, "tech": "normal" }], "chord": "C5", "strum": "D" },
        { "bar": 4, "beat": 2, "duration": 1, "notes": [{ "string": 5, "fret": 5, "finger": 3, "tech": "normal" }], "strum": "D" },
        { "bar": 4, "beat": 3, "duration": 2, "notes": [{ "string": 5, "fret": 2, "finger": 1, "tech": "vibrato" }], "chord": "B5", "strum": "D" }
      ]
    }
  },
  {
    "id": 7,
    "module_id": 1,
    "order_index": 7,
    "slug": "segundo-riff-smoke-come-as-you-are-y-control-ruido",
    "title": "Tu Segundo Riff Mítico y Control de Ruido (*Smoke on the Water* + *Come As You Are*)",
    "duration_min": 22,
    "estimated_minutes": 22,
    "difficulty_tag": "Cero absoluto",
    "objective": "Tocar Smoke on the Water con silencios limpios en la 6ª cuerda y cruzar entre las cuerdas 6ª y 5ª con la intro de Come As You Are controlando que no se mezclen notas.",
    "pro_trick": {
      "title": "Aflojar sin despegar: el secreto del silencio limpio en eléctrica",
      "source_method": "JustinGuitar / Pickup Music",
      "body": "En una guitarra eléctrica con ganancia, levantar el dedo del todo deja la cuerda vibrando al aire y ensucia el riff. Para cortar una nota en seco (como entre frases de Smoke on the Water), simplemente deja de apretar el traste manteniendo la yema tocando la cuerda: el sonido se apaga al instante sin ruido."
    },
    "theory_md": "## Dos leyendas del Rock para aprender dos habilidades vitales\nEn esta sesión de 6 compases vas a conquistar los dos riffs más famosos de la historia mientras aprendes el secreto que separa a un guitarrista eléctrico limpio de uno ruidoso: **controlar cuándo termina cada nota**.\n\n## Parte 1 (Compases 1–4): *Smoke on the Water* y los silencios de impacto\nLo tocamos en la **6ª cuerda (la más gruesa, arriba)** usando solo trastes con punto marcador:\n- **Compás 1:** `0` (al aire) → `3` (dedo 1 en primer punto) → `5` (dedo 3 en segundo punto), y cortas dejando silencio.\n- **Compás 2:** `0` → `3` → **`6` (dedo 4)** → **`5` (dedo 3)**. Ese semitono `6 → 5` es el gancho inconfundible de Deep Purple.\n- **Compases 3 y 4:** Repites `0 → 3 → 5` y rematas regresando `3 → 0`.\n\n## Parte 2 (Compases 5–6): *Come As You Are* y tu primer salto de cuerda\nKurt Cobain construyó la intro de Nirvana caminando cromáticamente por la **6ª cuerda**: `0 → 0 → 1 (dedo 1) → 2 (dedo 2)` y, manteniendo el **dedo 2 puesto y arqueado en la 6ª cuerda traste 2**, pulsas la **5ª cuerda al aire (`0`)** alternando `5ª(0) → 6ª(2) → 5ª(0) → 6ª(2)`. Al arquear bien el dedo 2 como un puente, ambas cuerdas dialogan sin taparse entre sí.",
    "step_by_step_plan": [
      {
        "minutes": "0-6 min",
        "title": "Domina el fraseo 0-3-5 y 0-3-6-5 con cortes secos",
        "task": "Practica despacio los compases 1 a 4 en la 6ª cuerda usando dedo 1 en traste 3, dedo 3 en traste 5 y dedo 4 en traste 6, aflojando la presión al final de cada frase para crear silencio."
      },
      {
        "minutes": "6-14 min",
        "title": "El puente arqueado de Come As You Are (compases 5 y 6)",
        "task": "Activa Fase 1 (65%). En el compás 5 sube 0-0-1-2 en 6ª cuerda y deja el dedo 2 bien arqueado en el traste 2 para que la 5ª cuerda al aire (0) suene cristalina justo debajo."
      },
      {
        "minutes": "14-22 min",
        "title": "Enlaza los 6 compases al 85% y prueba los temas originales",
        "task": "Completa 2 vueltas seguidas en Fase 2 (85%), prueba Fase 3 (100% Solo Banda) y abre después cualquiera de las dos canciones reales desbloqueadas al pie."
      }
    ],
    "troubleshooting": [
      {
        "problem": "¿En Come As You Are cuando toco la 5ª cuerda al aire suena apagada ('clic')?",
        "fix": "La barriga de tu dedo 2 (que pisa la 6ª cuerda traste 2) está rozando la 5ª cuerda. Saca un poco la muñeca hacia fuera y pisa la 6ª con la pura punta vertical del dedo 2."
      },
      {
        "problem": "¿Al soltar el traste 5 en Smoke on the Water suena un 'boing' de cuerda al aire?",
        "fix": "Estás levantando el dedo demasiado rápido como un pellizco. Primero afloja la presión sin despegar la piel de la cuerda (la nota se calla) y después mueve la mano."
      },
      {
        "problem": "¿Me pierdo al saltar con la púa de la 6ª a la 5ª cuerda en el compás 5?",
        "fix": "Usa púa alterna corta: golpea hacia abajo ↓ en la 6ª cuerda y hacia arriba ↑ o abajo corto en la 5ª manteniendo el canto de la muñeca cerca del puente como referencia."
      }
    ],
    "pass_criteria": "Ejecutar los 6 compases completos (Smoke on the Water + Come As You Are) en Fase 2 (85%) con silencios limpios y haciendo sonar clara la 5ª cuerda al aire sin taparla con el dedo 2.",
    "strum_pattern": ["D", "-", "D", "-", "D", "U", "D", "U"],
    "pivot_fingers": [2],
    "bpm_default": 82,
    "tone_preset_json": { "amp": "crunch", "pickup": "bridge", "reverb": 22 },
    "fretboard_json": {
      "version": 3,
      "time_signature": "4/4",
      "tuning": "Standard E",
      "total_bars": 6,
      "scale_overlay": null,
      "pivot_fingers": [2],
      "strum_pattern": ["D", "-", "D", "-", "D", "U", "D", "U"],
      "practice_stages": [
        { "id": "phase1", "label": "Fase 1 · Técnica con Guía", "speed_pct": 65, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase2", "label": "Fase 2 · Fluidez Rítmica", "speed_pct": 85, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase3", "label": "Fase 3 · Prueba Solo Banda", "speed_pct": 100, "mute_guide": true, "goal_loops": 2 }
      ],
      "backing": {
        "drum_style": "rock_straight",
        "bass_events": [
          { "bar": 1, "beat": 1, "duration": 1.0, "midi": 40 },
          { "bar": 1, "beat": 2, "duration": 1.0, "midi": 43 },
          { "bar": 1, "beat": 3, "duration": 2.0, "midi": 45 },
          { "bar": 2, "beat": 1, "duration": 1.0, "midi": 40 },
          { "bar": 2, "beat": 2, "duration": 1.0, "midi": 43 },
          { "bar": 2, "beat": 3, "duration": 0.5, "midi": 46 },
          { "bar": 2, "beat": 3.5, "duration": 1.5, "midi": 45 },
          { "bar": 3, "beat": 1, "duration": 1.0, "midi": 40 },
          { "bar": 3, "beat": 2, "duration": 1.0, "midi": 43 },
          { "bar": 3, "beat": 3, "duration": 2.0, "midi": 45 },
          { "bar": 4, "beat": 1, "duration": 1.0, "midi": 43 },
          { "bar": 4, "beat": 2, "duration": 3.0, "midi": 40 },
          { "bar": 5, "beat": 1, "duration": 1.0, "midi": 40 },
          { "bar": 5, "beat": 2, "duration": 1.0, "midi": 41 },
          { "bar": 5, "beat": 3, "duration": 2.0, "midi": 42 },
          { "bar": 6, "beat": 1, "duration": 2.0, "midi": 45 },
          { "bar": 6, "beat": 3, "duration": 2.0, "midi": 40 }
        ],
        "keys_events": []
      },
      "events": [
        { "bar": 1, "beat": 1, "duration": 1, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "E5", "strum": "D" },
        { "bar": 1, "beat": 2, "duration": 1, "notes": [{ "string": 6, "fret": 3, "finger": 1, "tech": "normal" }], "chord": "G5", "strum": "D" },
        { "bar": 1, "beat": 3, "duration": 2, "notes": [{ "string": 6, "fret": 5, "finger": 3, "tech": "normal" }], "chord": "A5", "strum": "D" },
        { "bar": 2, "beat": 1, "duration": 1, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "E5", "strum": "D" },
        { "bar": 2, "beat": 2, "duration": 1, "notes": [{ "string": 6, "fret": 3, "finger": 1, "tech": "normal" }], "strum": "D" },
        { "bar": 2, "beat": 3, "duration": 0.5, "notes": [{ "string": 6, "fret": 6, "finger": 4, "tech": "normal" }], "strum": "D" },
        { "bar": 2, "beat": 3.5, "duration": 1.5, "notes": [{ "string": 6, "fret": 5, "finger": 3, "tech": "normal" }], "strum": "D" },
        { "bar": 3, "beat": 1, "duration": 1, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "E5", "strum": "D" },
        { "bar": 3, "beat": 2, "duration": 1, "notes": [{ "string": 6, "fret": 3, "finger": 1, "tech": "normal" }], "strum": "D" },
        { "bar": 3, "beat": 3, "duration": 2, "notes": [{ "string": 6, "fret": 5, "finger": 3, "tech": "normal" }], "strum": "D" },
        { "bar": 4, "beat": 1, "duration": 1, "notes": [{ "string": 6, "fret": 3, "finger": 1, "tech": "normal" }], "chord": "G5", "strum": "D" },
        { "bar": 4, "beat": 2, "duration": 3, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "E5", "strum": "D" },
        { "bar": 5, "beat": 1, "duration": 0.5, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "Em", "strum": "D" },
        { "bar": 5, "beat": 1.5, "duration": 0.5, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "U" },
        { "bar": 5, "beat": 2, "duration": 1, "notes": [{ "string": 6, "fret": 1, "finger": 1, "tech": "normal" }], "strum": "D" },
        { "bar": 5, "beat": 3, "duration": 0.5, "notes": [{ "string": 6, "fret": 2, "finger": 2, "tech": "normal" }], "strum": "D" },
        { "bar": 5, "beat": 3.5, "duration": 0.5, "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "U" },
        { "bar": 5, "beat": 4, "duration": 0.5, "notes": [{ "string": 6, "fret": 2, "finger": 2, "tech": "normal" }], "strum": "D" },
        { "bar": 5, "beat": 4.5, "duration": 0.5, "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "U" },
        { "bar": 6, "beat": 1, "duration": 1, "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "Am", "strum": "D" },
        { "bar": 6, "beat": 2, "duration": 1, "notes": [{ "string": 6, "fret": 2, "finger": 2, "tech": "normal" }], "strum": "D" },
        { "bar": 6, "beat": 3, "duration": 2, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "Em", "strum": "D" }
      ]
    }
  },
  {
    "id": 8,
    "module_id": 1,
    "order_index": 8,
    "slug": "graduacion-modulo-0-tres-primeros-riffs-con-banda",
    "title": "Prueba de Graduación Módulo 0: Tus 3 Primeros Riffs con Bajo y Batería",
    "duration_min": 25,
    "estimated_minutes": 25,
    "difficulty_tag": "Graduación Nivel 0",
    "objective": "Encadenar 8 compases ininterrumpidos uniendo tus 3 primeros riffs eléctricos (Seven Nation Army, Smoke on the Water y Come As You Are) al 85% y 100% Solo Banda.",
    "pro_trick": {
      "title": "La regla de oro del directo: el tren rítmico jamás para por un fallo",
      "source_method": "JustinGuitar / Fender Play",
      "body": "En una banda real la batería y el bajo nunca se detienen si rozas un traste equivocado. Si se te escapa una nota en el compás 3, NO vuelvas atrás ni pares: mira el Playhead, escucha el golpe de caja en los tiempos 2 y 4 y engancha la siguiente nota a tiempo. Nadie nota un roce, pero todos notan un parón."
    },
    "theory_md": "## ¡Tu primer mini-concierto eléctrico de 8 compases!\nPiensa dónde estabas hace apenas siete clases: quizás no sabías qué cuerda era la 6ª, cómo coger la púa ni qué significaban los números sobre las líneas. Hoy vas a superar la **Graduación del Módulo 0** tocando un *medley* (popurrí conectado) de **8 compases seguidos** con batería y bajo reales.\n\n## Mapa del concierto que tienes delante\n- **Compases 1 y 2 (*Riff 1 · Seven Nation Army*):** Entras en la **5ª cuerda** (`7 - 7 - 10 - 7 - 5` → `3 - 2`). Vigila tu postura vertical y anticipa con los ojos el salto del traste 5 al 3.\n- **Compases 3, 4, 5 y 6 (*Riff 2 · Smoke on the Water*):** Subes una cuerda hacia el techo hasta la **6ª cuerda gruesa** (`0 - 3 - 5` | `0 - 3 - 6 - 5` | `0 - 3 - 5` | `3 - 0`). Aplica la regla de la varilla metálica y corta limpio aflojando la presión en las pausas.\n- **Compases 7 y 8 (*Riff 3 · Come As You Are + Cierre*):** Caminas `0 - 0 - 1 - 2` en la **6ª cuerda**, cruzas a la **5ª cuerda al aire (`0`)** manteniendo el dedo 2 arqueado y cierras con una nota larga de poder en `6ª traste 0`.\n\n## Cómo prepararte para la Fase 3 (Solo Banda)\nActiva la casilla **Entrenador (1 Guía / 1 Solo Banda)**: en la primera vuelta la guitarra guía te acompaña; en la segunda se calla automáticamente para que lideres tú solo al bajo y la batería.",
    "step_by_step_plan": [
      {
        "minutes": "0-5 min",
        "title": "Calentamiento rápido y repaso de transiciones",
        "task": "Verifica afinación, sujeta la púa con el gatillo a 45° y practica en seco los dos cambios de bloque: de 5ª cuerda traste 2 (compás 2) a 6ª al aire (compás 3)."
      },
      {
        "minutes": "5-15 min",
        "title": "Escalera de velocidad 65% → 85% sin parar",
        "task": "Completa 2 vueltas enteras de los 8 compases en Fase 1 (65%) y 2 vueltas en Fase 2 (85%). Si fallas una nota, prohibido pulsar Detener: recupera el pulso en el siguiente compás."
      },
      {
        "minutes": "15-25 min",
        "title": "Examen final: 100% Solo Banda y medalla del Módulo 0",
        "task": "Activa Fase 3 (100% Solo Banda) o el modo 'Entrenador (1 Guía / 1 Solo Banda)', toca 2 vueltas completas liderando a la sección rítmica y pulsa '✓ Clase Superada' para abrir el Módulo 1."
      }
    ],
    "troubleshooting": [
      {
        "problem": "¿Llego tarde al compás 3 al pasar del riff de Seven Nation Army al de Smoke on the Water?",
        "fix": "La nota del traste 2 en el compás 2 dura dos tiempos largos: aprovecha el tiempo 4 para mirar ya la 6ª cuerda al aire (`0`), que no requiere ningún dedo izquierdo."
      },
      {
        "problem": "¿Cuando se apaga la guitarra guía en Fase 3 me acelero sin querer?",
        "fix": "Deja activada 'Claqueta: Pulso Negras' y lleva el pulso suavemente con la punta del pie en el suelo siguiendo el bombo y la caja."
      },
      {
        "problem": "¿Al terminar los 8 compases siento el pulgar izquierdo cansado?",
        "fix": "Recuerda que varias notas son '0' (cuerda al aire): cada vez que tocas un '0', relaja por completo los dedos izquierdos durante ese instante para oxigenar la mano."
      }
    ],
    "pass_criteria": "Tocar los 8 compases del medley de graduación sin detener la reproducción: 2 vueltas limpias al 85% y al menos 1 vuelta completa al 100% en modo Solo Banda.",
    "strum_pattern": ["D", "-", "D", "-", "D", "U", "D", "-"],
    "pivot_fingers": [],
    "bpm_default": 88,
    "tone_preset_json": { "amp": "crunch", "pickup": "bridge", "reverb": 18 },
    "fretboard_json": {
      "version": 3,
      "time_signature": "4/4",
      "tuning": "Standard E",
      "total_bars": 8,
      "scale_overlay": null,
      "pivot_fingers": [],
      "strum_pattern": ["D", "-", "D", "-", "D", "U", "D", "-"],
      "practice_stages": [
        { "id": "phase1", "label": "Fase 1 · Técnica con Guía", "speed_pct": 65, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase2", "label": "Fase 2 · Fluidez Rítmica", "speed_pct": 85, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase3", "label": "Fase 3 · Prueba Solo Banda", "speed_pct": 100, "mute_guide": true, "goal_loops": 2 }
      ],
      "backing": {
        "drum_style": "rock_straight",
        "bass_events": [
          { "bar": 1, "beat": 1, "duration": 1.5, "midi": 40 },
          { "bar": 1, "beat": 2.5, "duration": 0.5, "midi": 40 },
          { "bar": 1, "beat": 3, "duration": 0.5, "midi": 43 },
          { "bar": 1, "beat": 3.5, "duration": 0.5, "midi": 40 },
          { "bar": 1, "beat": 4, "duration": 1.0, "midi": 38 },
          { "bar": 2, "beat": 1, "duration": 2.0, "midi": 36 },
          { "bar": 2, "beat": 3, "duration": 2.0, "midi": 47 },
          { "bar": 3, "beat": 1, "duration": 1.0, "midi": 40 },
          { "bar": 3, "beat": 2, "duration": 1.0, "midi": 43 },
          { "bar": 3, "beat": 3, "duration": 2.0, "midi": 45 },
          { "bar": 4, "beat": 1, "duration": 1.0, "midi": 40 },
          { "bar": 4, "beat": 2, "duration": 1.0, "midi": 43 },
          { "bar": 4, "beat": 3, "duration": 0.5, "midi": 46 },
          { "bar": 4, "beat": 3.5, "duration": 1.5, "midi": 45 },
          { "bar": 5, "beat": 1, "duration": 1.0, "midi": 40 },
          { "bar": 5, "beat": 2, "duration": 1.0, "midi": 43 },
          { "bar": 5, "beat": 3, "duration": 2.0, "midi": 45 },
          { "bar": 6, "beat": 1, "duration": 1.0, "midi": 43 },
          { "bar": 6, "beat": 2, "duration": 3.0, "midi": 40 },
          { "bar": 7, "beat": 1, "duration": 1.0, "midi": 40 },
          { "bar": 7, "beat": 2, "duration": 1.0, "midi": 41 },
          { "bar": 7, "beat": 3, "duration": 2.0, "midi": 42 },
          { "bar": 8, "beat": 1, "duration": 4.0, "midi": 40 }
        ],
        "keys_events": []
      },
      "events": [
        { "bar": 1, "beat": 1, "duration": 1.5, "notes": [{ "string": 5, "fret": 7, "finger": 1, "tech": "normal" }], "chord": "E5", "strum": "D" },
        { "bar": 1, "beat": 2.5, "duration": 0.5, "notes": [{ "string": 5, "fret": 7, "finger": 1, "tech": "normal" }], "strum": "D" },
        { "bar": 1, "beat": 3, "duration": 0.5, "notes": [{ "string": 5, "fret": 10, "finger": 4, "tech": "normal" }], "strum": "D" },
        { "bar": 1, "beat": 3.5, "duration": 0.5, "notes": [{ "string": 5, "fret": 7, "finger": 1, "tech": "normal" }], "strum": "U" },
        { "bar": 1, "beat": 4, "duration": 1, "notes": [{ "string": 5, "fret": 5, "finger": 1, "tech": "normal" }], "strum": "D" },
        { "bar": 2, "beat": 1, "duration": 2, "notes": [{ "string": 5, "fret": 3, "finger": 1, "tech": "normal" }], "chord": "C5", "strum": "D" },
        { "bar": 2, "beat": 3, "duration": 2, "notes": [{ "string": 5, "fret": 2, "finger": 1, "tech": "vibrato" }], "chord": "B5", "strum": "D" },
        { "bar": 3, "beat": 1, "duration": 1, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "E5", "strum": "D" },
        { "bar": 3, "beat": 2, "duration": 1, "notes": [{ "string": 6, "fret": 3, "finger": 1, "tech": "normal" }], "strum": "D" },
        { "bar": 3, "beat": 3, "duration": 2, "notes": [{ "string": 6, "fret": 5, "finger": 3, "tech": "normal" }], "strum": "D" },
        { "bar": 4, "beat": 1, "duration": 1, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 4, "beat": 2, "duration": 1, "notes": [{ "string": 6, "fret": 3, "finger": 1, "tech": "normal" }], "strum": "D" },
        { "bar": 4, "beat": 3, "duration": 0.5, "notes": [{ "string": 6, "fret": 6, "finger": 4, "tech": "normal" }], "strum": "D" },
        { "bar": 4, "beat": 3.5, "duration": 1.5, "notes": [{ "string": 6, "fret": 5, "finger": 3, "tech": "normal" }], "strum": "D" },
        { "bar": 5, "beat": 1, "duration": 1, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 5, "beat": 2, "duration": 1, "notes": [{ "string": 6, "fret": 3, "finger": 1, "tech": "normal" }], "strum": "D" },
        { "bar": 5, "beat": 3, "duration": 2, "notes": [{ "string": 6, "fret": 5, "finger": 3, "tech": "normal" }], "strum": "D" },
        { "bar": 6, "beat": 1, "duration": 1, "notes": [{ "string": 6, "fret": 3, "finger": 1, "tech": "normal" }], "strum": "D" },
        { "bar": 6, "beat": 2, "duration": 3, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "D" },
        { "bar": 7, "beat": 1, "duration": 0.5, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "Em", "strum": "D" },
        { "bar": 7, "beat": 1.5, "duration": 0.5, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "U" },
        { "bar": 7, "beat": 2, "duration": 1, "notes": [{ "string": 6, "fret": 1, "finger": 1, "tech": "normal" }], "strum": "D" },
        { "bar": 7, "beat": 3, "duration": 0.5, "notes": [{ "string": 6, "fret": 2, "finger": 2, "tech": "normal" }], "strum": "D" },
        { "bar": 7, "beat": 3.5, "duration": 0.5, "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "U" },
        { "bar": 7, "beat": 4, "duration": 0.5, "notes": [{ "string": 6, "fret": 2, "finger": 2, "tech": "normal" }], "strum": "D" },
        { "bar": 7, "beat": 4.5, "duration": 0.5, "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }], "strum": "U" },
        { "bar": 8, "beat": 1, "duration": 4, "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }], "chord": "Em", "strum": "D" }
      ]
    }
  }
];
