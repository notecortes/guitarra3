/**
 * Módulo 5: Sonido Indie Moderno: Arpegios, Tríadas y Groove (Clases 41–48).
 * Contenido profundo v4 (Fase 2 · Cero Atajos): púa alterna estricta con salto de cuerda,
 * arpegios let ring con reverb, acordes sus2/sus4/add9, tríadas agudas en cuerdas 1-2-3,
 * groove disco-indie 4x4, riffs de octavas, limpieza dinámica de crunch y graduación Indie ES/EN.
 */

export const MODULE_05 = {
  "id": 6,
  "order_index": 6,
  "slug": "mod-05-sonido-indie-moderno",
  "level": 5,
  "title": "Módulo 5: Sonido Indie Moderno: Arpegios, Tríadas y Groove",
  "description": "Domina el lenguaje sonoro de Vetusta Morla, Supersubmarina, Viva Suecia, The Strokes, Franz Ferdinand y RHCP: púa alterna, arpegios envolventes, tríadas agudas, groove disco-indie 4x4, octavas y dinámica.",
  "badge_name": "Arquitecto Indie"
};

export const LESSONS_05 = [
  {
    "id": 41,
    "module_id": 6,
    "order_index": 41,
    "slug": "pua-alterna-estricta-y-salto-de-cuerda",
    "title": "Púa Alterna Estricta (↓ ↑ ↓ ↑) entre Cuerdas Adyacentes y Salto de Cuerda",
    "duration_min": 20,
    "estimated_minutes": 20,
    "difficulty_tag": "Indie Moderno",
    "objective": "Ejecutar líneas melódicas rápidas en corcheas respetando estrictamente la alternancia Abajo-Arriba (↓ ↑) incluso al cruzar o saltar una cuerda intermedia.",
    "pro_trick": {
      "title": "Ancla suave del meñique en el golpeador + recorrido máximo de 5 milímetros",
      "source_method": "Pickup Music / Fender Play",
      "body": "Para acertar un salto de la 5ª a la 2ª cuerda a 110 BPM sin mirar la mano derecha, roza suavemente la yema de tu dedo meñique derecho sobre el golpeador debajo de la 1ª cuerda. Ese punto de referencia convierte a tu muñeca en un compás de precisión."
    },
    "theory_md": "## El techo de velocidad de los golpes solo hacia abajo\nEn riffs de rock pesado usamos todo golpes hacia abajo (`↓ ↓ ↓`), pero cuando quieres tocar los riffs cristalinos de *Just Like Heaven* (The Cure), *Someday* (The Strokes), *Fluorescent Adolescent* o *Copenhague*, dar solo golpes hacia abajo te obliga a hacer el doble de camino y la mano se traba a partir de 115 BPM.\n\n## La regla de hierro de la Púa Alterna (*Alternate Picking*)\nFunciona exactamente igual que la Mano Péndulo, pero concentrada en una cuerda individual cada vez:\n- **Notas en pulso fuerte (`1, 2, 3, 4`):** SIEMPRE golpe hacia **abajo (`↓`)**.\n- **Notas a contratiempo (`1&, 2&, 3&, 4&`):** SIEMPRE golpe hacia **arriba (`↑`)**, **sin importar a qué cuerda saltes**.\n\n## El reto del *String Skipping* (Salto de Cuerda)\nEn el riff Indie de abajo (sobre `A - F#m - D - E`), tu púa salta desde un pedal grave en la **5ª o 4ª cuerda (`↓`)** directamente hasta una melodía brillante en la **2ª o 3ª cuerda (`↑`)**, esquivando por el aire la cuerda que queda en medio. Haz movimientos pequeñitos desde la muñeca y verás qué rápido gana fluidez.",
    "step_by_step_plan": [
      {
        "minutes": "0-5 min",
        "title": "Gimnasia de salto 5ª(↓) ↔ 3ª(↑) con cuerdas al aire",
        "task": "Apoya suave el meñique derecho debajo de la 1ª cuerda y alterna 5ª cuerda al aire (↓) y 3ª cuerda al aire (↑) durante 1 minuto sin mirar la mano derecha, esquivando la 4ª cuerda."
      },
      {
        "minutes": "5-13 min",
        "title": "Riff Jangle-Indie con salto de cuerda al 65%",
        "task": "Pulsa '▶ Practicar Fase' al 65% con claqueta de corcheas. Sigue estrictamente las flechas ↓ ↑ de la tablatura: prohibido repetir dos golpes ↓ seguidos."
      },
      {
        "minutes": "13-20 min",
        "title": "Velocidad cristalina al 85% y 100% Solo Banda",
        "task": "Completa 2 vueltas en Fase 2 (85%) y 2 vueltas en Fase 3 (100% Solo Banda) sintiendo lo descansada que llega la muñeca al dividir el trabajo entre bajada y subida."
      }
    ],
    "troubleshooting": [
      {
        "problem": "¿Al saltar de la 5ª cuerda a la 2ª cuerda rozo sin querer la 3ª cuerda en el camino?",
        "fix": "Dibuja una micro-curva en forma de 'U' muy bajita con la punta de la púa para pasar 3 milímetros por encima de la cuerda intermedia antes de subir ↑ en la 2ª cuerda."
      },
      {
        "problem": "¿Mis notas con golpe arriba ↑ suenan más flojas que las de golpe abajo ↓?",
        "fix": "Iguala el ángulo: asegúrate de no enganchar solo de refilón con la punta en el ↑; entra con los mismos 3 mm firmes de púa tanto al bajar como al subir."
      },
      {
        "problem": "¿Apoyar el meñique en el golpeador me pone rígida la muñeca?",
        "fix": "El meñique NO soporta peso ni se clava: es solo una antena táctil que roza el plástico como una pluma para informarle a tu cerebro dónde está la 1ª cuerda."
      }
    ],
    "pass_criteria": "Tocar los 4 compases de púa alterna con salto de cuerda en Fase 2 (85%) y Fase 3 (100% Solo Banda) respetando el 100% de la alternancia ↓ ↑ sin rozar cuerdas intermedias.",
    "strum_pattern": ["D", "U", "D", "U", "D", "U", "D", "U"],
    "pivot_fingers": [1],
    "bpm_default": 98,
    "tone_preset_json": { "amp": "clean", "pickup": "middle", "reverb": 32 },
    "fretboard_json": {
      "version": 3,
      "time_signature": "4/4",
      "tuning": "Standard E",
      "total_bars": 4,
      "scale_overlay": null,
      "pivot_fingers": [1],
      "strum_pattern": ["D", "U", "D", "U", "D", "U", "D", "U"],
      "practice_stages": [
        { "id": "phase1", "label": "Fase 1 · Técnica con Guía", "speed_pct": 65, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase2", "label": "Fase 2 · Fluidez Rítmica", "speed_pct": 85, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase3", "label": "Fase 3 · Prueba Solo Banda", "speed_pct": 100, "mute_guide": true, "goal_loops": 2 }
      ],
      "backing": {
        "drum_style": "rock_straight",
        "bass_events": [
          { "bar": 1, "beat": 1, "duration": 2.0, "midi": 45 }, { "bar": 1, "beat": 3, "duration": 2.0, "midi": 45 },
          { "bar": 2, "beat": 1, "duration": 2.0, "midi": 42 }, { "bar": 2, "beat": 3, "duration": 2.0, "midi": 42 },
          { "bar": 3, "beat": 1, "duration": 2.0, "midi": 38 }, { "bar": 3, "beat": 3, "duration": 2.0, "midi": 38 },
          { "bar": 4, "beat": 1, "duration": 2.0, "midi": 40 }, { "bar": 4, "beat": 3, "duration": 2.0, "midi": 40 }
        ],
        "keys_events": []
      },
      "events": [
        { "bar": 1, "beat": 1.0, "duration": 0.5, "chord": "A", "strum": "D", "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 1, "beat": 1.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 3, "fret": 2, "finger": 1, "tech": "normal" }] },
        { "bar": 1, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 1, "beat": 2.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 2, "finger": 2, "tech": "normal" }] },
        { "bar": 1, "beat": 3.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 1, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 3, "finger": 3, "tech": "normal" }] },
        { "bar": 1, "beat": 4.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 3, "fret": 2, "finger": 1, "tech": "normal" }] },
        { "bar": 1, "beat": 4.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 2, "finger": 2, "tech": "normal" }] },
        { "bar": 2, "beat": 1.0, "duration": 0.5, "chord": "F#m", "strum": "D", "notes": [{ "string": 4, "fret": 4, "finger": 3, "tech": "normal" }] },
        { "bar": 2, "beat": 1.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 2, "finger": 1, "tech": "normal" }] },
        { "bar": 2, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 4, "fret": 4, "finger": 3, "tech": "normal" }] },
        { "bar": 2, "beat": 2.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 3, "fret": 2, "finger": 1, "tech": "normal" }] },
        { "bar": 2, "beat": 3.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 4, "fret": 4, "finger": 3, "tech": "normal" }] },
        { "bar": 2, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 3, "finger": 2, "tech": "normal" }] },
        { "bar": 2, "beat": 4.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 3, "fret": 2, "finger": 1, "tech": "normal" }] },
        { "bar": 2, "beat": 4.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 2, "finger": 1, "tech": "normal" }] },
        { "bar": 3, "beat": 1.0, "duration": 0.5, "chord": "D", "strum": "D", "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 3, "beat": 1.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 3, "finger": 3, "tech": "normal" }] },
        { "bar": 3, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 3, "beat": 2.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 1, "fret": 2, "finger": 2, "tech": "normal" }] },
        { "bar": 3, "beat": 3.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 3, "fret": 2, "finger": 1, "tech": "normal" }] },
        { "bar": 3, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 1, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 3, "beat": 4.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 3, "fret": 2, "finger": 1, "tech": "normal" }] },
        { "bar": 3, "beat": 4.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 3, "finger": 3, "tech": "normal" }] },
        { "bar": 4, "beat": 1.0, "duration": 0.5, "chord": "E", "strum": "D", "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 4, "beat": 1.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 3, "fret": 1, "finger": 1, "tech": "normal" }] },
        { "bar": 4, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 4, "fret": 2, "finger": 3, "tech": "normal" }] },
        { "bar": 4, "beat": 2.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 4, "beat": 3.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 3, "fret": 1, "finger": 1, "tech": "normal" }] },
        { "bar": 4, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 1, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 4, "beat": 4.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 3, "fret": 1, "finger": 1, "tech": "normal" }] },
        { "bar": 4, "beat": 4.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 0, "finger": 0, "tech": "normal" }] }
      ]
    }
  },
  {
    "id": 42,
    "module_id": 6,
    "order_index": 42,
    "slug": "arpegios-limpios-tecnica-let-ring-efecto-piano",
    "title": "Arpegios Limpios con Técnica *Let Ring* (Dejar Sonar como un Piano)",
    "duration_min": 20,
    "estimated_minutes": 20,
    "difficulty_tag": "Indie Moderno",
    "objective": "Desgranar acordes cuerda por cuerda manteniendo el molde izquierdo fijo todo el compás para que las notas se fundan entre sí con Reverb al estilo Héroes del Silencio y Vetusta Morla.",
    "pro_trick": {
      "title": "Coloca el acorde COMPLETO antes de la nota 1, aunque la última cuerda suene en el tiempo 3",
      "source_method": "JustinGuitar / Chachi Guitar",
      "body": "No vayas poniendo los dedos uno a uno según te toca pulsar cada cuerda, porque al meter el siguiente dedo moverás la mano y cortarás la nota anterior. Planta el acorde entero en el tiempo 1 con dedos bien arqueados y prohíbete levantar ningún dedo hasta el final del compás: ¡efecto pedal de piano instantáneo!"
    },
    "theory_md": "## El sonido envolvente de *Maldito Duende*, *Copenhague* y *Everybody Hurts*\nCuando en una partitura profesional ves escrita la indicación **`let ring`** (dejar resonar), significa exactamente lo contrario de una melodía suelta nota a nota: **cada cuerda que pulsas debe seguir vibrando encima de las siguientes** hasta formar una nube armónica tridimensional, igual que cuando un pianista mantiene pisado el pedal derecho del piano.\n\n## Cómo configurar tu guitarra eléctrica para el timbre *Indie Clean*\n- **Pastilla de Mástil o Posición Intermedia:** Selecciona la palanca arriba o en el centro para obtener esa redondez cristalina sin asperezas metálicas.\n- **Reverb al 35%–40% (y un toque de Chorus o Delay si tienes pedal):** Convierte cuatro simples acordes abiertos (`Em - C - G - D`) en una banda sonora emocionante.\n- **Arco limpio de mano izquierda:** Recuerda que la **6ª cuerda es la más gruesa (arriba)** y la **1ª cuerda es la más fina (abajo)**. Para que ninguna yema apague por accidente a su vecina, apoya solo la punta vertical de cada dedo (`1=Índice, 2=Medio, 3=Anular, 4=Meñique`) dejando un túnel de aire sobre las cuerdas al aire (`0`).\n\n## Economía de púa en arpegios de ida y vuelta\nFíjate en las flechas del patrón en cada compás:\n- Mientras desciendes hacia el suelo por las cuerdas (`grave → 3ª → 2ª`), dejas que la púa baje suave (`↓`).\n- En cuanto llegas abajo a la `1ª cuerda` y toca regresar hacia arriba (`1ª → 2ª → 3ª → 4ª`), aprovechas subidas **`↑`** muy delicadas para no tropezar nunca entre cuerdas.",
    "step_by_step_plan": [
      {
        "minutes": "0-5 min",
        "title": "Test de 'Campana Continua' sobre Do Mayor (C)",
        "task": "Planta Do Mayor completo. Toca despacio 5ª → 4ª → 3ª → 2ª → 1ª y para: pon la oreja cerca de la guitarra y comprueba que al terminar la 1ª cuerda TODAVÍA sigue oyéndose vibrar el Do grave de la 5ª cuerda."
      },
      {
        "minutes": "5-13 min",
        "title": "Arpegio continuo (Em - C - G - D) en Fase 1 (65%)",
        "task": "Pulsa '▶ Practicar Fase' al 65%. Mantén el volumen de las 8 corcheas hipnótico e idéntico, sin dar tirones bruscos en la 1ª cuerda."
      },
      {
        "minutes": "13-20 min",
        "title": "Fluidez atmosférica al 85%, Solo Banda y *Maldito Duende*",
        "task": "Sube a Fase 2 (85%) y Fase 3 (100% Solo Banda), y abre inmediatamente 'Maldito Duende' o 'Maldita Dulzura' para tocar uno de los arpegios más bonitos en español."
      }
    ],
    "troubleshooting": [
      {
        "problem": "¿Al llegar a la 2ª o 1ª cuerda del arpegio oigo un clic mudo?",
        "fix": "El arco de tu mano izquierda se ha venido abajo a mitad de compás. Mantén el hueco redondo entre tu palma y el borde inferior del mástil durante las 8 notas."
      },
      {
        "problem": "¿Se corta todo el sonido de golpe medio segundo antes de terminar el compás?",
        "fix": "Estás levantando el acorde demasiado pronto. Espera hasta la octava y última corchea del compás ('4 y') para despegar los dedos hacia el siguiente molde."
      },
      {
        "problem": "¿Al volver subiendo desde la 1ª a la 2ª y 3ª cuerda fallo de cuerda con la púa?",
        "fix": "Apoya suavemente la base de tu muñeca sobre el puente (sin tocar las cuerdas para no hacer Palm Mute) para que tu mano tenga una coordenada fija."
      }
    ],
    "pass_criteria": "Arpegiar los 4 compases (Em - C - G - D) en Fase 2 (85%) y Fase 3 (100% Solo Banda) manteniendo las cuerdas superpuestas ('let ring') sin notas apagadas.",
    "strum_pattern": ["D", "D", "D", "D", "U", "U", "U", "U"],
    "pivot_fingers": [1, 2],
    "bpm_default": 94,
    "tone_preset_json": { "amp": "clean", "pickup": "neck", "reverb": 40 },
    "fretboard_json": {
      "version": 3,
      "time_signature": "4/4",
      "tuning": "Standard E",
      "total_bars": 4,
      "scale_overlay": null,
      "pivot_fingers": [1, 2],
      "strum_pattern": ["D", "D", "D", "D", "U", "U", "U", "U"],
      "practice_stages": [
        { "id": "phase1", "label": "Fase 1 · Técnica con Guía", "speed_pct": 65, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase2", "label": "Fase 2 · Fluidez Rítmica", "speed_pct": 85, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase3", "label": "Fase 3 · Prueba Solo Banda", "speed_pct": 100, "mute_guide": true, "goal_loops": 2 }
      ],
      "backing": {
        "drum_style": "rock_straight",
        "bass_events": [
          { "bar": 1, "beat": 1, "duration": 2.0, "midi": 40 }, { "bar": 1, "beat": 3, "duration": 2.0, "midi": 40 },
          { "bar": 2, "beat": 1, "duration": 2.0, "midi": 36 }, { "bar": 2, "beat": 3, "duration": 2.0, "midi": 36 },
          { "bar": 3, "beat": 1, "duration": 2.0, "midi": 43 }, { "bar": 3, "beat": 3, "duration": 2.0, "midi": 43 },
          { "bar": 4, "beat": 1, "duration": 2.0, "midi": 38 }, { "bar": 4, "beat": 3, "duration": 2.0, "midi": 38 }
        ],
        "keys_events": []
      },
      "events": [
        { "bar": 1, "beat": 1.0, "duration": 0.5, "chord": "Em", "strum": "D", "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 1, "beat": 1.5, "duration": 0.5, "strum": "D", "notes": [{ "string": 4, "fret": 2, "finger": 3, "tech": "normal" }] },
        { "bar": 1, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 3, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 1, "beat": 2.5, "duration": 0.5, "strum": "D", "notes": [{ "string": 2, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 1, "beat": 3.0, "duration": 0.5, "strum": "U", "notes": [{ "string": 1, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 1, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 1, "beat": 4.0, "duration": 0.5, "strum": "U", "notes": [{ "string": 3, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 1, "beat": 4.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 4, "fret": 2, "finger": 3, "tech": "normal" }] },
        { "bar": 2, "beat": 1.0, "duration": 0.5, "chord": "C", "strum": "D", "notes": [{ "string": 5, "fret": 3, "finger": 3, "tech": "normal" }] },
        { "bar": 2, "beat": 1.5, "duration": 0.5, "strum": "D", "notes": [{ "string": 4, "fret": 2, "finger": 2, "tech": "normal" }] },
        { "bar": 2, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 3, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 2, "beat": 2.5, "duration": 0.5, "strum": "D", "notes": [{ "string": 2, "fret": 1, "finger": 1, "tech": "normal" }] },
        { "bar": 2, "beat": 3.0, "duration": 0.5, "strum": "U", "notes": [{ "string": 1, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 2, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 1, "finger": 1, "tech": "normal" }] },
        { "bar": 2, "beat": 4.0, "duration": 0.5, "strum": "U", "notes": [{ "string": 3, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 2, "beat": 4.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 4, "fret": 2, "finger": 2, "tech": "normal" }] },
        { "bar": 3, "beat": 1.0, "duration": 0.5, "chord": "G", "strum": "D", "notes": [{ "string": 6, "fret": 3, "finger": 2, "tech": "normal" }] },
        { "bar": 3, "beat": 1.5, "duration": 0.5, "strum": "D", "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 3, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 3, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 3, "beat": 2.5, "duration": 0.5, "strum": "D", "notes": [{ "string": 2, "fret": 3, "finger": 3, "tech": "normal" }] },
        { "bar": 3, "beat": 3.0, "duration": 0.5, "strum": "U", "notes": [{ "string": 1, "fret": 3, "finger": 4, "tech": "normal" }] },
        { "bar": 3, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 3, "finger": 3, "tech": "normal" }] },
        { "bar": 3, "beat": 4.0, "duration": 0.5, "strum": "U", "notes": [{ "string": 3, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 3, "beat": 4.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 4, "beat": 1.0, "duration": 0.5, "chord": "D", "strum": "D", "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 4, "beat": 1.5, "duration": 0.5, "strum": "D", "notes": [{ "string": 3, "fret": 2, "finger": 1, "tech": "normal" }] },
        { "bar": 4, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 2, "fret": 3, "finger": 3, "tech": "normal" }] },
        { "bar": 4, "beat": 2.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 1, "fret": 2, "finger": 2, "tech": "normal" }] },
        { "bar": 4, "beat": 3.0, "duration": 0.5, "strum": "U", "notes": [{ "string": 1, "fret": 3, "finger": 4, "tech": "normal" }] },
        { "bar": 4, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 1, "fret": 2, "finger": 2, "tech": "normal" }] },
        { "bar": 4, "beat": 4.0, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 3, "finger": 3, "tech": "normal" }] },
        { "bar": 4, "beat": 4.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 3, "fret": 2, "finger": 1, "tech": "normal" }] }
      ]
    }
  },
  {
    "id": 43,
    "module_id": 6,
    "order_index": 43,
    "slug": "acordes-con-brillo-indie-cadd9-em7-dsus2-dsus4-a7sus4",
    "title": "Acordes con Brillo Indie (Cadd9, Em7, Dsus2, Dsus4 y A7sus4)",
    "duration_min": 18,
    "estimated_minutes": 18,
    "difficulty_tag": "Indie Moderno",
    "objective": "Transformar acordes planos en arreglos melódicos expresivos levantando o añadiendo un solo dedo para crear tensión y resolución (sus4 → normal → sus2).",
    "pro_trick": {
      "title": "Canta una mini-melodía dentro del rasgueo bailando con el meñique y el dedo medio",
      "source_method": "JustinGuitar / Chachi Guitar",
      "body": "En un grupo con un solo guitarrista, puedes sonar como dos guitarras a la vez si mientras rasgueas Re Mayor (D: traste 2 en 1ª cuerda) pones el meñique en el traste 3 (Dsus4), vuelves a D (traste 2) y levantas el dedo 2 dejando la 1ª al aire (Dsus2). ¡Acabas de tocar Summer of '69, Crazy Little Thing Called Love y medio catálogo de Lori Meyers!"
    },
    "theory_md": "## Qué significan esos apellidos raros (`sus2`, `sus4`, `add9`) sin teoría aburrida\nCuando ves nombres largos como `Dsus4`, `Asus2` o `Cadd9`, no te asustes: en la práctica suelen ser **más fáciles de poner que el acorde normal** y suenan diez veces más interesantes en guitarra eléctrica limpia o con ligero crunch, como en *Champagne Supernova*, *Wonderwall* o *Luces de Neón*.\n\n- **Acordes suspendidos (`sus2` y `sus4`):** Le quitamos al acorde la nota que decide si es triste (menor) o alegre (mayor) y la sustituimos por una nota vecina que deja el acorde **flotando en el aire con suspense** deseando volver a casa:\n  - **Familia de `D` (cuerdas 4ª a 1ª, evitando 6ª y 5ª arriba):**\n    - En tu `D` normal (`3ª traste 2 con Dedo 1, 2ª traste 3 con Dedo 3, 1ª traste 2 con Dedo 2`), añade el **Dedo 4 (Meñique)** en `1ª cuerda traste 3` → **`Dsus4`** (tensión luminosa).\n    - Ahora levanta tanto el Meñique como el Dedo 2 dejando la `1ª cuerda al aire (0)` → **`Dsus2`** (nostalgia cristalina).\n  - **Familia de `A` (desde 5ª cuerda al aire):**\n    - Adelanta en `2ª cuerda al traste 3` → **`Asus4`** (o manteniendo `1ª en traste 3` = **`A7sus4`**).\n    - Deja `2ª cuerda al aire (0)` → **`Asus2`** (el acorde más espacioso del Indie).\n- **`Cadd9` (`5ª:3, 4ª:2, 3ª:0, 2ª:3, 1ª:3`):** Es un Do Mayor con los dedos 3 y 4 anclados abajo en el traste 3, hermanándolo sin esfuerzo con `Em7` y `G`.",
    "step_by_step_plan": [
      {
        "minutes": "0-5 min",
        "title": "Juega con la melodía de la 1ª cuerda en D → Dsus4 → D → Dsus2",
        "task": "Mantén dedos 1 y 3 clavados en D (3ª traste 2 y 2ª traste 3). Rasguea moviendo solo la 1ª cuerda: traste 2 (D) → traste 3 con meñique (Dsus4) → traste 2 (D) → al aire 0 (Dsus2)."
      },
      {
        "minutes": "5-12 min",
        "title": "Arreglo Britpop/Indie completo de 4 compases al 65%",
        "task": "Pulsa '▶ Practicar Fase' al 65%. En los compases 1 y 2 creas movimiento melódico sobre D; en los compases 3 y 4 abres la atmósfera con Cadd9 → Em7 → Asus2."
      },
      {
        "minutes": "12-18 min",
        "title": "Fluidez expresiva al 85% y 100% Solo Banda",
        "task": "Completa 2 vueltas al 85% y 2 vueltas al 100% Solo Banda destacando las cuerdas 1ª y 2ª en los rasgueos para que se oiga nítida la melodía interior."
      }
    ],
    "troubleshooting": [
      {
        "problem": "¿Cuando pongo el meñique para Dsus4 no se oye ningún cambio en el sonido?",
        "fix": "O estás rasgueando solo las cuerdas graves (4ª y 3ª) sin llegar abajo a la 1ª cuerda, o el dedo 3 está apagando la 1ª cuerda. Dirige el púa hacia las 3 cuerdas finas."
      },
      {
        "problem": "¿En Dsus4 debo levantar el dedo 2 que estaba en el traste 2 de la 1ª cuerda?",
        "fix": "¡No hace falta levantarlo! Déjalo quieto en el traste 2: como el meñique pisa más adelante en el traste 3, manda el meñique, y en cuanto levantas el meñique el dedo 2 ya está listo para sonar D al instante."
      },
      {
        "problem": "¿En Asus2 (X-0-2-2-0-0) mi dedo de la 3ª cuerda apaga la 2ª cuerda al aire?",
        "fix": "Usa dedos 1 y 2 bien verticales en las cuerdas 4ª y 3ª traste 2; al no necesitar el dedo 3 tienes muchísimo hueco para que las cuerdas 2ª y 1ª resuenen como campanas."
      }
    ],
    "pass_criteria": "Tocar los 4 compases haciendo audibles todas las variaciones melódicas (D/Dsus4/Dsus2 y Cadd9/Em7/Asus2) durante 2 vueltas al 85% y 1 vuelta al 100% Solo Banda.",
    "strum_pattern": ["D", "-", "D", "U", "-", "U", "D", "U"],
    "pivot_fingers": [1, 3],
    "bpm_default": 90,
    "tone_preset_json": { "amp": "clean", "pickup": "middle", "reverb": 34 },
    "fretboard_json": {
      "version": 3,
      "time_signature": "4/4",
      "tuning": "Standard E",
      "total_bars": 4,
      "scale_overlay": null,
      "pivot_fingers": [1, 3],
      "strum_pattern": ["D", "-", "D", "U", "-", "U", "D", "U"],
      "practice_stages": [
        { "id": "phase1", "label": "Fase 1 · Técnica con Guía", "speed_pct": 65, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase2", "label": "Fase 2 · Fluidez Rítmica", "speed_pct": 85, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase3", "label": "Fase 3 · Prueba Solo Banda", "speed_pct": 100, "mute_guide": true, "goal_loops": 2 }
      ],
      "backing": {
        "drum_style": "rock_straight",
        "bass_events": [
          { "bar": 1, "beat": 1, "duration": 2.0, "midi": 38 }, { "bar": 1, "beat": 3, "duration": 2.0, "midi": 38 },
          { "bar": 2, "beat": 1, "duration": 2.0, "midi": 38 }, { "bar": 2, "beat": 3, "duration": 2.0, "midi": 38 },
          { "bar": 3, "beat": 1, "duration": 2.0, "midi": 36 }, { "bar": 3, "beat": 3, "duration": 2.0, "midi": 40 },
          { "bar": 4, "beat": 1, "duration": 2.0, "midi": 45 }, { "bar": 4, "beat": 3, "duration": 2.0, "midi": 45 }
        ],
        "keys_events": []
      },
      "events": [
        { "bar": 1, "beat": 1.0, "duration": 2.0, "chord": "D", "strum": "D", "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 3, "fret": 2, "finger": 1, "tech": "normal" }, { "string": 2, "fret": 3, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 2, "finger": 2, "tech": "normal" }] },
        { "bar": 1, "beat": 3.0, "duration": 2.0, "chord": "Dsus4", "strum": "D", "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 3, "fret": 2, "finger": 1, "tech": "normal" }, { "string": 2, "fret": 3, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 3, "finger": 4, "tech": "normal" }] },
        { "bar": 2, "beat": 1.0, "duration": 2.0, "chord": "D", "strum": "D", "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 3, "fret": 2, "finger": 1, "tech": "normal" }, { "string": 2, "fret": 3, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 2, "finger": 2, "tech": "normal" }] },
        { "bar": 2, "beat": 3.0, "duration": 2.0, "chord": "Dsus2", "strum": "D", "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 3, "fret": 2, "finger": 1, "tech": "normal" }, { "string": 2, "fret": 3, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 3, "beat": 1.0, "duration": 2.0, "chord": "Cadd9", "strum": "D", "notes": [{ "string": 5, "fret": 3, "finger": 2, "tech": "normal" }, { "string": 4, "fret": 2, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 2, "fret": 3, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 3, "finger": 4, "tech": "normal" }] },
        { "bar": 3, "beat": 3.0, "duration": 2.0, "chord": "Em7", "strum": "D", "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 5, "fret": 2, "finger": 1, "tech": "normal" }, { "string": 4, "fret": 2, "finger": 2, "tech": "normal" }, { "string": 3, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 2, "fret": 3, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 3, "finger": 4, "tech": "normal" }] },
        { "bar": 4, "beat": 1.0, "duration": 2.0, "chord": "Asus4", "strum": "D", "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 4, "fret": 2, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 2, "finger": 2, "tech": "normal" }, { "string": 2, "fret": 3, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 4, "beat": 3.0, "duration": 2.0, "chord": "Asus2", "strum": "D", "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 4, "fret": 2, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 2, "finger": 2, "tech": "normal" }, { "string": 2, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 1, "fret": 0, "finger": 0, "tech": "normal" }] }
      ]
    }
  },
  {
    "id": 44,
    "module_id": 6,
    "order_index": 44,
    "slug": "triadas-en-cuerdas-1-2-3-destacar-sobre-el-bajo",
    "title": "Tríadas en Cuerdas 1-2-3: El Truco Indie para Destacar sobre el Bajo",
    "duration_min": 20,
    "estimated_minutes": 20,
    "difficulty_tag": "Indie Moderno",
    "objective": "Tocar acordes cristalinos de 3 notas en la zona aguda del mástil (trastes 5 a 9, cuerdas 1-2-3) para cortar limpio en la mezcla estilo The Strokes, Two Door Cinema Club y Supersubmarina.",
    "pro_trick": {
      "title": "Son exactamente las 3 puntas agudas de tus acordes abiertos y cejillas movidas arriba",
      "source_method": "Pickup Music / Chachi Guitar",
      "body": "No memorices formas marcianas: la tríada de Sol en trastes 7-8-7 (cuerdas 3-2-1) es literalmente tu viejo triángulo de Re Mayor (D) deslizado hasta el traste 7. Y la tríada de Re en 7-7-5 o Do en 5-5-3 sale directamente de la punta aguda de tus cejillas. ¡Menos cuerdas = el triple de claridad en banda!"
    },
    "theory_md": "## El secreto de producción de Two Door Cinema Club, Foals, Strokes y Supersubmarina\nCuando tocas con un bajista, un batería y otra guitarra rítmica, si los dos guitarristas ponéis acordes grandes de 6 cuerdas en el traste 2, las frecuencias graves chocan y todo suena a barro. La solución profesional es que una guitarra suba a los **trastes 5–12 usando únicamente las 3 cuerdas finas (`3ª, 2ª y 1ª`)**.\n\nA esos pequeños acordes de 3 notas puras (sin notas repetidas) los llamamos **Tríadas Cerradas**.\n\n## Las 4 Tríadas de Oro en la misma zona del mástil (`G - D - Em - C`)\nFíjate qué cerca quedan las cuatro sin apenas mover el brazo:\n- **`G` (Sol Mayor · forma de `D`):** `3ª cuerda traste 7` (dedo 2), `2ª traste 8` (dedo 3), `1ª traste 7` (dedo 1).\n- **`D` (Re Mayor):** `3ª traste 7` (dedo 3), `2ª traste 7` (dedo 4 o barra), `1ª traste 5` (dedo 1).\n- **`Em` (Mi menor · escalerita):** `3ª traste 9` (dedo 3), `2ª traste 8` (dedo 2), `1ª traste 7` (dedo 1).\n- **`C` (Do Mayor):** `3ª traste 5` (dedo 2), `2ª traste 5` (dedo 3), `1ª traste 3` (dedo 1).\n\nSelecciona **Pastilla de Puente** con sonido limpio o crunch muy suave: ¡cortarás el aire como un diamante!",
    "step_by_step_plan": [
      {
        "minutes": "0-6 min",
        "title": "Reconoce las 4 pequeñas formas en cuerdas 3-2-1",
        "task": "Practica despacio cada tríada asegurándote de no golpear la 4ª cuerda. Como truco extra, apoya suavemente el canto de la palma derecha sobre las cuerdas graves 6-5-4 para que nunca retumben."
      },
      {
        "minutes": "6-13 min",
        "title": "Rítmica aguda estilo Festival (G - D - Em - C) al 65%",
        "task": "Pulsa '▶ Practicar Fase' al 65%. Escucha qué bien respira el bajo grave de la banda abajo mientras tus tríadas brillan arriba sin estorbarle."
      },
      {
        "minutes": "13-20 min",
        "title": "Precisión rítmica al 85%, Solo Banda y *What You Know*",
        "task": "Sube a Fase 2 (85%) y Fase 3 (100% Solo Banda), y abre 'What You Know' o 'Supersubmarina' para escuchar este registro agudo en acción."
      }
    ],
    "troubleshooting": [
      {
        "problem": "¿Golpeo sin querer la 4ª cuerda al aire (Re) y choca cuando estoy en Em o C?",
        "fix": "Dos escudos: 1) deja el canto superior de tu palma derecha apoyado sobre las cuerdas 6ª, 5ª y 4ª en el puente mientras tu muñeca rasguea solo las 3 de abajo; 2) roza la 4ª cuerda con la punta del dedo izquierdo más alto."
      },
      {
        "problem": "¿En la tríada de D (7-7-5) no me caben dos dedos juntos en el traste 7?",
        "fix": "También puedes pisar las cuerdas 3ª y 2ª en el traste 7 aplanando la yema de tu dedo 3 en mini-barra mientras el dedo 1 pisa la 1ª cuerda en el traste 5."
      },
      {
        "problem": "¿Suena demasiado fino o con poco cuerpo cuando toco solo en mi habitación?",
        "fix": "¡Es buena señal! Un arreglo diseñado para encajar perfecto con bajo y batería siempre suena ligero a solas. Súbele un 10% la Reverb y escucha qué gigante suena en cuanto das al Play con la banda."
      }
    ],
    "pass_criteria": "Tocar las 4 tríadas agudas (G - D - Em - C) en cuerdas 1-2-3 durante 2 vueltas al 85% y 1 vuelta al 100% Solo Banda sin que suenen las cuerdas graves 6-5-4.",
    "strum_pattern": ["D", "-", "D", "U", "-", "U", "D", "-"],
    "pivot_fingers": [1],
    "bpm_default": 104,
    "tone_preset_json": { "amp": "clean", "pickup": "bridge", "reverb": 26 },
    "fretboard_json": {
      "version": 3,
      "time_signature": "4/4",
      "tuning": "Standard E",
      "total_bars": 4,
      "scale_overlay": null,
      "pivot_fingers": [1],
      "strum_pattern": ["D", "-", "D", "U", "-", "U", "D", "-"],
      "practice_stages": [
        { "id": "phase1", "label": "Fase 1 · Técnica con Guía", "speed_pct": 65, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase2", "label": "Fase 2 · Fluidez Rítmica", "speed_pct": 85, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase3", "label": "Fase 3 · Prueba Solo Banda", "speed_pct": 100, "mute_guide": true, "goal_loops": 2 }
      ],
      "backing": {
        "drum_style": "rock_straight",
        "bass_events": [
          { "bar": 1, "beat": 1, "duration": 2.0, "midi": 43 }, { "bar": 1, "beat": 3, "duration": 2.0, "midi": 43 },
          { "bar": 2, "beat": 1, "duration": 2.0, "midi": 38 }, { "bar": 2, "beat": 3, "duration": 2.0, "midi": 38 },
          { "bar": 3, "beat": 1, "duration": 2.0, "midi": 40 }, { "bar": 3, "beat": 3, "duration": 2.0, "midi": 40 },
          { "bar": 4, "beat": 1, "duration": 2.0, "midi": 36 }, { "bar": 4, "beat": 3, "duration": 2.0, "midi": 36 }
        ],
        "keys_events": []
      },
      "events": [
        { "bar": 1, "beat": 1.0, "duration": 1.0, "chord": "G", "strum": "D", "notes": [{ "string": 3, "fret": 7, "finger": 2, "tech": "normal" }, { "string": 2, "fret": 8, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 1, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 3, "fret": 7, "finger": 2, "tech": "normal" }, { "string": 2, "fret": 8, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 1, "beat": 2.5, "duration": 1.0, "strum": "U", "notes": [{ "string": 3, "fret": 7, "finger": 2, "tech": "normal" }, { "string": 2, "fret": 8, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 1, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 8, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 1, "beat": 4.0, "duration": 1.0, "strum": "D", "notes": [{ "string": 3, "fret": 7, "finger": 2, "tech": "normal" }, { "string": 2, "fret": 8, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 2, "beat": 1.0, "duration": 1.0, "chord": "D", "strum": "D", "notes": [{ "string": 3, "fret": 7, "finger": 3, "tech": "normal" }, { "string": 2, "fret": 7, "finger": 4, "tech": "normal" }, { "string": 1, "fret": 5, "finger": 1, "tech": "normal" }] },
        { "bar": 2, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 3, "fret": 7, "finger": 3, "tech": "normal" }, { "string": 2, "fret": 7, "finger": 4, "tech": "normal" }, { "string": 1, "fret": 5, "finger": 1, "tech": "normal" }] },
        { "bar": 2, "beat": 2.5, "duration": 1.0, "strum": "U", "notes": [{ "string": 3, "fret": 7, "finger": 3, "tech": "normal" }, { "string": 2, "fret": 7, "finger": 4, "tech": "normal" }, { "string": 1, "fret": 5, "finger": 1, "tech": "normal" }] },
        { "bar": 2, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 7, "finger": 4, "tech": "normal" }, { "string": 1, "fret": 5, "finger": 1, "tech": "normal" }] },
        { "bar": 2, "beat": 4.0, "duration": 1.0, "strum": "D", "notes": [{ "string": 3, "fret": 7, "finger": 3, "tech": "normal" }, { "string": 2, "fret": 7, "finger": 4, "tech": "normal" }, { "string": 1, "fret": 5, "finger": 1, "tech": "normal" }] },
        { "bar": 3, "beat": 1.0, "duration": 1.0, "chord": "Em", "strum": "D", "notes": [{ "string": 3, "fret": 9, "finger": 3, "tech": "normal" }, { "string": 2, "fret": 8, "finger": 2, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 3, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 3, "fret": 9, "finger": 3, "tech": "normal" }, { "string": 2, "fret": 8, "finger": 2, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 3, "beat": 2.5, "duration": 1.0, "strum": "U", "notes": [{ "string": 3, "fret": 9, "finger": 3, "tech": "normal" }, { "string": 2, "fret": 8, "finger": 2, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 3, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 8, "finger": 2, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 3, "beat": 4.0, "duration": 1.0, "strum": "D", "notes": [{ "string": 3, "fret": 9, "finger": 3, "tech": "normal" }, { "string": 2, "fret": 8, "finger": 2, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 4, "beat": 1.0, "duration": 1.0, "chord": "C", "strum": "D", "notes": [{ "string": 3, "fret": 5, "finger": 2, "tech": "normal" }, { "string": 2, "fret": 5, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 3, "finger": 1, "tech": "normal" }] },
        { "bar": 4, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 3, "fret": 5, "finger": 2, "tech": "normal" }, { "string": 2, "fret": 5, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 3, "finger": 1, "tech": "normal" }] },
        { "bar": 4, "beat": 2.5, "duration": 1.0, "strum": "U", "notes": [{ "string": 3, "fret": 5, "finger": 2, "tech": "normal" }, { "string": 2, "fret": 5, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 3, "finger": 1, "tech": "normal" }] },
        { "bar": 4, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 5, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 3, "finger": 1, "tech": "normal" }] },
        { "bar": 4, "beat": 4.0, "duration": 1.0, "strum": "D", "notes": [{ "string": 3, "fret": 5, "finger": 2, "tech": "normal" }, { "string": 2, "fret": 5, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 3, "finger": 1, "tech": "normal" }] }
      ]
    }
  },
  {
    "id": 45,
    "module_id": 6,
    "order_index": 45,
    "slug": "rasgueo-disco-indie-4x4-y-contratiempos-funk",
    "title": "Rasgueo Disco-Indie a 4x4 y Contratiempos Funk-Indie (*Take Me Out* / *Last Nite*)",
    "duration_min": 20,
    "estimated_minutes": 20,
    "difficulty_tag": "Indie Moderno",
    "objective": "Tocar acordes secos exclusivamente en los contratiempos arriba ('&') dejando el golpe fuerte al bombo 4x4 de la batería para hacer bailar a toda la pista.",
    "pro_trick": {
      "title": "Baja en el aire con el bombo '(↓)', pega hacia arriba '↑' con el charles abierto",
      "source_method": "Pickup Music / Fender Play",
      "body": "En el groove Disco-Indie (Franz Ferdinand, The Killers, Love of Lesbian, Sidonie), el bombo de batería golpea los números 1-2-3-4 ('TUM-TUM-TUM-TUM') y tu guitarra responde justo en los huecos intermedios ('y'). Tu mano baja en vacío con cada bombo '(↓)' y da un latigazo corto hacia arriba '↑' soltando al instante la presión de la mano izquierda."
    },
    "theory_md": "## El ritmo que llenó las pistas de baile Indie en los 2000 y hoy\nPiensa en el cambio de ritmo brutal de *Take Me Out* (Franz Ferdinand), la rítmica afilada de *Last Nite* (The Strokes) o el estribillo de *Club de Fans de John Boy* (Love of Lesbian). ¿Por qué resulta imposible quedarse quieto al oírlos?\n\nPorque dividen el trabajo con la batería en un **diálogo perfecto**:\n- **La batería y el bajo** clavan los tiempos fuertes: `1 ... 2 ... 3 ... 4`.\n- **Tu guitarra eléctrica** golpea solo en los **contratiempos (`1&, 2&, 3&, 4&`)** usando tríadas agudas en cuerdas `3ª, 2ª y 1ª`.\n\n## Mira la barra Mano Péndulo de abajo: `(↓) ↑ (↓) ↑ (↓) ↑ (↓) ↑`\n1. En `1, 2, 3, 4` tu brazo baja por el aire `(↓)` sintiendo el golpe del bombo en el pecho.\n2. En cada `&` tiras hacia arriba **`↑`** sobre la tríada (`Em` en trastes 9-8-7, `Am` en mini-barra 5-5-5, `Bm` en mini-barra 7-7-7) y **aflojas de inmediato la mano izquierda** (*staccato* de la Clase 39) para que cada golpe dure menos de media décima de segundo (`un-¡CHAC!, dos-¡CHAC!, tres-¡CHAC!, cua-¡CHAC!`).",
    "step_by_step_plan": [
      {
        "minutes": "0-5 min",
        "title": "Diálogo verbal 'PUM - ¡CHAC!' sobre Am (5-5-5)",
        "task": "Pon una mini-cejilla de 1 dedo en el traste 5 de las cuerdas 1-2-3 (tríada de Am). Di 'PUM' bajando la púa por el aire y golpea '↑' diciendo '¡CHAC!' y aflojando el dedo al instante."
      },
      {
        "minutes": "5-13 min",
        "title": "Groove Disco-Indie 4x4 (Em - Am - Bm - Em) al 65%",
        "task": "Activa 'Claqueta: Subdivisión Corcheas' y Fase 1 (65%). No dejes que tu oído te engañe llevándote al tiempo 1: tu guitarra vive siempre en la segunda mitad del pulso."
      },
      {
        "minutes": "13-20 min",
        "title": "Pista de baile al 85%, Solo Banda y *Take Me Out*",
        "task": "Sube a Fase 2 (85%) y Fase 3 (100% Solo Banda), y abre 'Take Me Out' o 'Last Nite' para aplicar este groove legendario."
      }
    ],
    "troubleshooting": [
      {
        "problem": "¿Al segundo compás mi cerebro se da la vuelta y empiezo a tocar encima del bombo (1-2-3-4) en vez de a contratiempo?",
        "fix": "Es la ilusión auditiva más común del mundo. La cura infalible es exagerar físicamente la bajada en el aire '(↓)' a la vez que pisas el suelo con el pie en 1-2-3-4: Pie abajo = Mano al aire; Pie sube = Guitarra suena ↑."
      },
      {
        "problem": "¿Suena pesado en vez de ágil y bailable?",
        "fix": "Estás dejando sonar el acorde hasta el siguiente pulso. Recuerda soltar la presión de los dedos izquierdos un instante después de rozar las cuerdas en el ↑."
      },
      {
        "problem": "¿En la mini-barra de Am (5-5-5) y Bm (7-7-7) se me cuela la 4ª cuerda?",
        "fix": "Haz que la yema de tu dedo 1 en la 3ª cuerda toque ligeramente por debajo la 4ª cuerda para silenciarla."
      }
    ],
    "pass_criteria": "Mantener los 4 compases de contratiempos ↑ en tríadas agudas clavados con el groove disco-indie 4x4 durante 2 vueltas al 85% y 1 vuelta al 100% Solo Banda sin desplazarse al pulso fuerte.",
    "strum_pattern": ["-", "U", "-", "U", "-", "U", "-", "U"],
    "pivot_fingers": [1],
    "bpm_default": 112,
    "tone_preset_json": { "amp": "crunch", "pickup": "bridge", "reverb": 18 },
    "fretboard_json": {
      "version": 3,
      "time_signature": "4/4",
      "tuning": "Standard E",
      "total_bars": 4,
      "scale_overlay": null,
      "pivot_fingers": [1],
      "strum_pattern": ["-", "U", "-", "U", "-", "U", "-", "U"],
      "practice_stages": [
        { "id": "phase1", "label": "Fase 1 · Técnica con Guía", "speed_pct": 65, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase2", "label": "Fase 2 · Fluidez Rítmica", "speed_pct": 85, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase3", "label": "Fase 3 · Prueba Solo Banda", "speed_pct": 100, "mute_guide": true, "goal_loops": 2 }
      ],
      "backing": {
        "drum_style": "indie_disco_4x4",
        "bass_events": [
          { "bar": 1, "beat": 1.0, "duration": 1.0, "midi": 40 }, { "bar": 1, "beat": 2.0, "duration": 1.0, "midi": 40 }, { "bar": 1, "beat": 3.0, "duration": 1.0, "midi": 40 }, { "bar": 1, "beat": 4.0, "duration": 1.0, "midi": 40 },
          { "bar": 2, "beat": 1.0, "duration": 1.0, "midi": 45 }, { "bar": 2, "beat": 2.0, "duration": 1.0, "midi": 45 }, { "bar": 2, "beat": 3.0, "duration": 1.0, "midi": 45 }, { "bar": 2, "beat": 4.0, "duration": 1.0, "midi": 45 },
          { "bar": 3, "beat": 1.0, "duration": 1.0, "midi": 47 }, { "bar": 3, "beat": 2.0, "duration": 1.0, "midi": 47 }, { "bar": 3, "beat": 3.0, "duration": 1.0, "midi": 47 }, { "bar": 3, "beat": 4.0, "duration": 1.0, "midi": 47 },
          { "bar": 4, "beat": 1.0, "duration": 1.0, "midi": 40 }, { "bar": 4, "beat": 2.0, "duration": 1.0, "midi": 40 }, { "bar": 4, "beat": 3.0, "duration": 1.0, "midi": 40 }, { "bar": 4, "beat": 4.0, "duration": 1.0, "midi": 40 }
        ],
        "keys_events": []
      },
      "events": [
        { "bar": 1, "beat": 1.5, "duration": 0.35, "chord": "Em", "strum": "U", "notes": [{ "string": 3, "fret": 9, "finger": 3, "tech": "normal" }, { "string": 2, "fret": 8, "finger": 2, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 1, "beat": 2.5, "duration": 0.35, "strum": "U", "notes": [{ "string": 3, "fret": 9, "finger": 3, "tech": "normal" }, { "string": 2, "fret": 8, "finger": 2, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 1, "beat": 3.5, "duration": 0.35, "strum": "U", "notes": [{ "string": 3, "fret": 9, "finger": 3, "tech": "normal" }, { "string": 2, "fret": 8, "finger": 2, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 1, "beat": 4.5, "duration": 0.35, "strum": "U", "notes": [{ "string": 3, "fret": 9, "finger": 3, "tech": "normal" }, { "string": 2, "fret": 8, "finger": 2, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 2, "beat": 1.5, "duration": 0.35, "chord": "Am", "strum": "U", "notes": [{ "string": 3, "fret": 5, "finger": 1, "tech": "normal" }, { "string": 2, "fret": 5, "finger": 1, "tech": "normal" }, { "string": 1, "fret": 5, "finger": 1, "tech": "normal" }] },
        { "bar": 2, "beat": 2.5, "duration": 0.35, "strum": "U", "notes": [{ "string": 3, "fret": 5, "finger": 1, "tech": "normal" }, { "string": 2, "fret": 5, "finger": 1, "tech": "normal" }, { "string": 1, "fret": 5, "finger": 1, "tech": "normal" }] },
        { "bar": 2, "beat": 3.5, "duration": 0.35, "strum": "U", "notes": [{ "string": 3, "fret": 5, "finger": 1, "tech": "normal" }, { "string": 2, "fret": 5, "finger": 1, "tech": "normal" }, { "string": 1, "fret": 5, "finger": 1, "tech": "normal" }] },
        { "bar": 2, "beat": 4.5, "duration": 0.35, "strum": "U", "notes": [{ "string": 3, "fret": 5, "finger": 1, "tech": "normal" }, { "string": 2, "fret": 5, "finger": 1, "tech": "normal" }, { "string": 1, "fret": 5, "finger": 1, "tech": "normal" }] },
        { "bar": 3, "beat": 1.5, "duration": 0.35, "chord": "Bm", "strum": "U", "notes": [{ "string": 3, "fret": 7, "finger": 1, "tech": "normal" }, { "string": 2, "fret": 7, "finger": 1, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 3, "beat": 2.5, "duration": 0.35, "strum": "U", "notes": [{ "string": 3, "fret": 7, "finger": 1, "tech": "normal" }, { "string": 2, "fret": 7, "finger": 1, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 3, "beat": 3.5, "duration": 0.35, "strum": "U", "notes": [{ "string": 3, "fret": 7, "finger": 1, "tech": "normal" }, { "string": 2, "fret": 7, "finger": 1, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 3, "beat": 4.5, "duration": 0.35, "strum": "U", "notes": [{ "string": 3, "fret": 7, "finger": 1, "tech": "normal" }, { "string": 2, "fret": 7, "finger": 1, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 4, "beat": 1.5, "duration": 0.35, "chord": "Em", "strum": "U", "notes": [{ "string": 3, "fret": 9, "finger": 3, "tech": "normal" }, { "string": 2, "fret": 8, "finger": 2, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 4, "beat": 2.5, "duration": 0.35, "strum": "U", "notes": [{ "string": 3, "fret": 9, "finger": 3, "tech": "normal" }, { "string": 2, "fret": 8, "finger": 2, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 4, "beat": 3.5, "duration": 0.35, "strum": "U", "notes": [{ "string": 3, "fret": 9, "finger": 3, "tech": "normal" }, { "string": 2, "fret": 8, "finger": 2, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 4, "beat": 4.5, "duration": 0.35, "strum": "U", "notes": [{ "string": 3, "fret": 9, "finger": 3, "tech": "normal" }, { "string": 2, "fret": 8, "finger": 2, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] }
      ]
    }
  },
  {
    "id": 46,
    "module_id": 6,
    "order_index": 46,
    "slug": "riffs-de-octavas-indie-espanol-supersubmarina-viva-suecia",
    "title": "Riffs de Octavas (Estilo Rock/Indie Español: *Supersubmarina* / *Robe*)",
    "duration_min": 20,
    "estimated_minutes": 20,
    "difficulty_tag": "Indie Moderno",
    "objective": "Deslizar melodías épicas de octavas en cuerdas 5ª y 3ª manteniendo completamente silenciada la 4ª cuerda intermedia para poder rasguear con energía de directo.",
    "pro_trick": {
      "title": "Un solo dedo silencia 4 cuerdas a la vez: la manta maestra del índice",
      "source_method": "Chachi Guitar / Fender Play",
      "body": "En una octava (ej. 5ª cuerda traste 7 con dedo 1 + 3ª cuerda traste 9 con dedo 3 o 4), tienes que atravesar la 4ª cuerda con la púa sin que suene. El Dedo 1 hace todo el trabajo sucio: su punta roza la 6ª cuerda arriba, su yema pisa la 5ª cuerda y su barriga tumbada apaga las cuerdas 4ª, 2ª y 1ª."
    },
    "theory_md": "## El sonido himno de los festivales en España (Sonorama, FIB, Mad Cool)\nCuando empieza un estribillo de **Robe** (*Bienvenidos al Temporal*), **Supersubmarina**, **Viva Suecia** (*Lo Que Te Mereces*), **Vetusta Morla**, **Foo Fighters** (*Everlong*, *Times Like These*) o **The Killers**, la guitarra solista no suele tocar notas finas aisladas (que sonarían pequeñas), sino **Octavas**: la misma melodía cantable duplicada en grave y agudo a la vez.\n\n## Cómo armar el molde fijo de Octava en Cuerdas `5ª` y `3ª`\nParece un Power Chord, pero con **una cuerda muda en medio**:\n- **Dedo 1 · Índice (Azul):** pisa la **`5ª cuerda`** (por ejemplo en **traste 7** = nota Mi).\n- **4ª cuerda (`✕` · MUDA):** queda atrapada en silencio debajo de la barriga de tu Dedo 1.\n- **Dedo 3 · Anular (o Dedo 4 Meñique):** pisa la **`3ª cuerda` dos trastes más adelante** (**traste 9** = otro Mi una octava más alto), bien arqueado para no apagar nada ni apretar la 2ª.\n\n## Deslizamiento melódico con Overdrive + Reverb\nAl activar Overdrive con un 35% de Reverb y rasguear corcheas continuas (`↓ ↑ ↓ ↑`) mientras deslizas este molde por la 5ª cuerda (**`Traste 7 (E) → Traste 9 (F#) → Traste 10 (G) → Traste 5 (D) → Traste 3 (C)`**), tu guitarra canta una melodía inmensa que llena todo el estadio.",
    "step_by_step_plan": [
      {
        "minutes": "0-5 min",
        "title": "Auditoría de silencio en la 4ª cuerda",
        "task": "Coloca la octava 7-X-9 (5ª traste 7, 3ª traste 9). Toca una a una las 6 cuerdas con la púa: SOLO deben sonar la 5ª y la 3ª; las cuerdas 6ª, 4ª, 2ª y 1ª deben hacer 'tic' mudo."
      },
      {
        "minutes": "5-13 min",
        "title": "Melodía épica de festival (7 → 9 → 10 → 5 → 3) al 65%",
        "task": "Pulsa '▶ Practicar Fase' al 65%. Rasguea corcheas fluidas ↓ ↑ manteniendo fija la distancia de 2 trastes entre tus dos dedos mientras viajas por el mástil."
      },
      {
        "minutes": "13-20 min",
        "title": "Épica al 85%, Solo Banda y salto a *Bienvenidos al Temporal*",
        "task": "Completa 2 vueltas al 85% y 2 vueltas al 100% Solo Banda, y abre abajo 'Bienvenidos al Temporal' o 'Supersubmarina' para tocarlo a pleno pulmón."
      }
    ],
    "troubleshooting": [
      {
        "problem": "¿Se oye la 4ª cuerda al aire (Re) sonando desafinada entre mis dos notas?",
        "fix": "Has arqueado demasiado el dedo 1. Baja un poco la muñeca izquierda para acostar el dedo 1 de modo que su carne roce claramente la 4ª cuerda sin apretarla."
      },
      {
        "problem": "¿Al acostar el dedo 1 apago también sin querer la 3ª cuerda donde pisa mi dedo 3?",
        "fix": "El dedo 3 (o 4) sí va arqueado: como pisa dos trastes más adelante que el índice, levanta la cuerda 3ª por encima del roce del índice y suena limpia."
      },
      {
        "problem": "¿Al bajar del traste 10 al traste 3 se me cierra la distancia entre los dos dedos?",
        "fix": "Recuerda que en el traste 10 los trastes son estrechos y en el traste 3 son más anchos: abre ligeramente el compás entre dedo 1 y dedo 3/4 mientras deslizas hacia el clavijero."
      }
    ],
    "pass_criteria": "Deslizar la melodía en octavas durante 2 vueltas al 85% y 1 vuelta al 100% Solo Banda con rasgueo continuo ↓ ↑ manteniendo mudas las cuerdas 6ª, 4ª, 2ª y 1ª.",
    "strum_pattern": ["D", "U", "D", "U", "D", "U", "D", "U"],
    "pivot_fingers": [1, 3],
    "bpm_default": 114,
    "tone_preset_json": { "amp": "overdrive", "pickup": "bridge", "reverb": 35 },
    "fretboard_json": {
      "version": 3,
      "time_signature": "4/4",
      "tuning": "Standard E",
      "total_bars": 4,
      "scale_overlay": null,
      "pivot_fingers": [1, 3],
      "strum_pattern": ["D", "U", "D", "U", "D", "U", "D", "U"],
      "practice_stages": [
        { "id": "phase1", "label": "Fase 1 · Técnica con Guía", "speed_pct": 65, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase2", "label": "Fase 2 · Fluidez Rítmica", "speed_pct": 85, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase3", "label": "Fase 3 · Prueba Solo Banda", "speed_pct": 100, "mute_guide": true, "goal_loops": 2 }
      ],
      "backing": {
        "drum_style": "rock_straight",
        "bass_events": [
          { "bar": 1, "beat": 1, "duration": 2.0, "midi": 40 }, { "bar": 1, "beat": 3, "duration": 2.0, "midi": 42 },
          { "bar": 2, "beat": 1, "duration": 2.0, "midi": 43 }, { "bar": 2, "beat": 3, "duration": 2.0, "midi": 43 },
          { "bar": 3, "beat": 1, "duration": 2.0, "midi": 38 }, { "bar": 3, "beat": 3, "duration": 2.0, "midi": 38 },
          { "bar": 4, "beat": 1, "duration": 2.0, "midi": 36 }, { "bar": 4, "beat": 3, "duration": 2.0, "midi": 36 }
        ],
        "keys_events": []
      },
      "events": [
        { "bar": 1, "beat": 1.0, "duration": 0.5, "chord": "Em", "strum": "D", "notes": [{ "string": 5, "fret": 7, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 9, "finger": 3, "tech": "normal" }] },
        { "bar": 1, "beat": 1.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 5, "fret": 7, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 9, "finger": 3, "tech": "normal" }] },
        { "bar": 1, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 5, "fret": 7, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 9, "finger": 3, "tech": "normal" }] },
        { "bar": 1, "beat": 2.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 5, "fret": 7, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 9, "finger": 3, "tech": "normal" }] },
        { "bar": 1, "beat": 3.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 5, "fret": 9, "finger": 1, "tech": "slide_up" }, { "string": 3, "fret": 11, "finger": 3, "tech": "slide_up" }] },
        { "bar": 1, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 5, "fret": 9, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 11, "finger": 3, "tech": "normal" }] },
        { "bar": 1, "beat": 4.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 5, "fret": 9, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 11, "finger": 3, "tech": "normal" }] },
        { "bar": 1, "beat": 4.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 5, "fret": 9, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 11, "finger": 3, "tech": "normal" }] },
        { "bar": 2, "beat": 1.0, "duration": 0.5, "chord": "G", "strum": "D", "notes": [{ "string": 5, "fret": 10, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 12, "finger": 3, "tech": "normal" }] },
        { "bar": 2, "beat": 1.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 5, "fret": 10, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 12, "finger": 3, "tech": "normal" }] },
        { "bar": 2, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 5, "fret": 10, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 12, "finger": 3, "tech": "normal" }] },
        { "bar": 2, "beat": 2.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 5, "fret": 10, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 12, "finger": 3, "tech": "normal" }] },
        { "bar": 2, "beat": 3.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 5, "fret": 10, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 12, "finger": 3, "tech": "normal" }] },
        { "bar": 2, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 5, "fret": 10, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 12, "finger": 3, "tech": "normal" }] },
        { "bar": 2, "beat": 4.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 5, "fret": 10, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 12, "finger": 3, "tech": "normal" }] },
        { "bar": 2, "beat": 4.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 5, "fret": 10, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 12, "finger": 3, "tech": "normal" }] },
        { "bar": 3, "beat": 1.0, "duration": 0.5, "chord": "D", "strum": "D", "notes": [{ "string": 5, "fret": 5, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 7, "finger": 3, "tech": "normal" }] },
        { "bar": 3, "beat": 1.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 5, "fret": 5, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 7, "finger": 3, "tech": "normal" }] },
        { "bar": 3, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 5, "fret": 5, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 7, "finger": 3, "tech": "normal" }] },
        { "bar": 3, "beat": 2.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 5, "fret": 5, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 7, "finger": 3, "tech": "normal" }] },
        { "bar": 3, "beat": 3.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 5, "fret": 5, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 7, "finger": 3, "tech": "normal" }] },
        { "bar": 3, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 5, "fret": 5, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 7, "finger": 3, "tech": "normal" }] },
        { "bar": 3, "beat": 4.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 5, "fret": 5, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 7, "finger": 3, "tech": "normal" }] },
        { "bar": 3, "beat": 4.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 5, "fret": 5, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 7, "finger": 3, "tech": "normal" }] },
        { "bar": 4, "beat": 1.0, "duration": 0.5, "chord": "C", "strum": "D", "notes": [{ "string": 5, "fret": 3, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 5, "finger": 3, "tech": "normal" }] },
        { "bar": 4, "beat": 1.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 5, "fret": 3, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 5, "finger": 3, "tech": "normal" }] },
        { "bar": 4, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 5, "fret": 3, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 5, "finger": 3, "tech": "normal" }] },
        { "bar": 4, "beat": 2.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 5, "fret": 3, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 5, "finger": 3, "tech": "normal" }] },
        { "bar": 4, "beat": 3.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 5, "fret": 3, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 5, "finger": 3, "tech": "normal" }] },
        { "bar": 4, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 5, "fret": 3, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 5, "finger": 3, "tech": "normal" }] },
        { "bar": 4, "beat": 4.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 5, "fret": 3, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 5, "finger": 3, "tech": "normal" }] },
        { "bar": 4, "beat": 4.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 5, "fret": 3, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 5, "finger": 3, "tech": "normal" }] }
      ]
    }
  },
  {
    "id": 47,
    "module_id": 6,
    "order_index": 47,
    "slug": "dinamica-de-banda-limpiar-crunch-con-fuerza-de-pua",
    "title": "Dinámica de Banda: Cómo Limpiar el Crunch Bajando la Fuerza de la Púa",
    "duration_min": 18,
    "estimated_minutes": 18,
    "difficulty_tag": "Indie Moderno",
    "objective": "Pasar de un arpegio/acorde limpio íntimo en la estrofa a un rugido crunch explosivo en el estribillo sin pisar ningún pedal, controlando únicamente el agarre de la púa y la zona de ataque.",
    "pro_trick": {
      "title": "El 'Edge of Breakup' (punto de rotura): acaricia cerca del mástil, golpea cerca del puente",
      "source_method": "Pickup Music / Chachi Guitar",
      "body": "Un buen ampli en modo Crunch es sensible al tacto como un piano de cola. Si sujetas la púa suelta con dos dedos y acaricias las cuerdas encima de la pastilla de mástil (o bajas VOL al 7), suena 100% limpio. Si en el compás 5 aprietas la pinza de la púa, subes VOL al 10 y atacas firme junto al puente, ¡explota la distorsión!"
    },
    "theory_md": "## El secreto expresivo de Vetusta Morla (*Valiente*), Kings of Leon y Radiohead\nLos guitarristas novatos tocan desde el segundo 1 hasta el minuto 4 exactamente al mismo volumen fuerte, haciendo que cuando llega el estribillo la canción no tenga ningún techo al que crecer. Los profesionales construyen **montañas rusas dinámicas** sin necesidad de pisar cinco pedales en el suelo.\n\n## Tus 3 controles de intensidad incorporados en tus propias manos\n1. **Fuerza de pinza en la púa (escala del `1` al `10`):** En los compases 1 y 2 (Estrofa íntima), sujeta la púa al `3` de firmeza entre pulgar e índice rozando las cuerdas solo con la puntita: el metal vibra con poca amplitud y el amplificador Crunch responde sonando casi 100% limpio y cristalino.\n2. **Zona de ataque horizontal:** Acariciar las cuerdas encima del final del **mástil** produce un tono cálido y aterciopelado; desplazar tu mano derecha 8 centímetros hacia atrás cerca del **puente** dispara los armónicos agudos y hace morder la saturación del amplificador.\n3. **Densidad y crecimiento (*crescendo*):** En los compases 1 y 2 tocamos arpegios/acordes aireados sobre `Em` y `C`; en el compás 3 construimos la rampa de corcheas sobre `G → D` aumentando la pegada golpe a golpe, y en los compases 4 a 6 abrimos las 6 cuerdas (de la 6ª gruesa arriba a la 1ª fina abajo) a plena potencia rockera.",
    "step_by_step_plan": [
      {
        "minutes": "0-5 min",
        "title": "Experimento de tacto sobre un único acorde Crunch",
        "task": "Sin cambiar ningún botón del ampli, pon Mi menor (Em): acarícialo como un susurro encima del mástil (oirás sonido limpio) y luego atácalo con firmeza junto al puente (oirás cómo rompe en crunch)."
      },
      {
        "minutes": "5-12 min",
        "title": "Contraste de 6 compases (Susurro → Explosión) al 65%",
        "task": "Pulsa '▶ Practicar Fase' al 65%. Toca los compases 1 y 2 casi susurrando, haz crecer la tensión en el compás 3 (crescendo) y estalla a pleno volumen en los compases 4, 5 y 6."
      },
      {
        "minutes": "12-18 min",
        "title": "Interpretación emocional al 85% y 100% Solo Banda",
        "task": "Completa 2 vueltas al 85% y 2 vueltas al 100% Solo Banda exagerando la diferencia de volumen entre la primera mitad y la segunda."
      }
    ],
    "troubleshooting": [
      {
        "problem": "¿Cuando intento tocar muy flojo se me acelera o se me frena el ritmo?",
        "fix": "¡Clásico! Mucha gente confunde 'tocar suave' con 'tocar lento', y 'tocar fuerte' con 'correr'. Mantén tu Mano Péndulo exactamente a la misma velocidad del reloj y cambia solo la presión del pellizco de la púa."
      },
      {
        "problem": "¿Mi ampli real tiene tanta distorsión (High Gain) que aunque acaricie sigue sonando muy sucio?",
        "fix": "Para jugar con dinámica Indie/Rock pon el Gain del ampli al 4 o 5 (Crunch medio) o baja la rueda de Volumen de tu guitarra del 10 al 6 durante la estrofa."
      },
      {
        "problem": "¿Al atacar fuerte en el estribillo se me desafinan los acordes abiertos?",
        "fix": "Atacar fuerte con la mano derecha NO significa apretar más fuerte el mástil con la mano izquierda: mantén la mano izquierda relajada junto a la varilla aunque la derecha descargue energía."
      }
    ],
    "pass_criteria": "Lograr un contraste dinámico claro de al menos el doble de intensidad entre los compases 1-2 (suaves) y 4-6 (abiertos) durante 2 vueltas al 85% y 1 al 100% Solo Banda.",
    "strum_pattern": ["D", "-", "D", "U", "-", "U", "D", "U"],
    "pivot_fingers": [2, 3],
    "bpm_default": 98,
    "tone_preset_json": { "amp": "crunch", "pickup": "bridge", "reverb": 30 },
    "fretboard_json": {
      "version": 3,
      "time_signature": "4/4",
      "tuning": "Standard E",
      "total_bars": 6,
      "scale_overlay": null,
      "pivot_fingers": [2, 3],
      "strum_pattern": ["D", "-", "D", "U", "-", "U", "D", "U"],
      "practice_stages": [
        { "id": "phase1", "label": "Fase 1 · Técnica con Guía", "speed_pct": 65, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase2", "label": "Fase 2 · Fluidez Rítmica", "speed_pct": 85, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase3", "label": "Fase 3 · Prueba Solo Banda", "speed_pct": 100, "mute_guide": true, "goal_loops": 2 }
      ],
      "backing": {
        "drum_style": "rock_straight",
        "bass_events": [
          { "bar": 1, "beat": 1, "duration": 4.0, "midi": 40 },
          { "bar": 2, "beat": 1, "duration": 4.0, "midi": 36 },
          { "bar": 3, "beat": 1, "duration": 1.0, "midi": 43 }, { "bar": 3, "beat": 2, "duration": 1.0, "midi": 43 }, { "bar": 3, "beat": 3, "duration": 1.0, "midi": 38 }, { "bar": 3, "beat": 4, "duration": 1.0, "midi": 38 },
          { "bar": 4, "beat": 1, "duration": 2.0, "midi": 40 }, { "bar": 4, "beat": 3, "duration": 2.0, "midi": 40 },
          { "bar": 5, "beat": 1, "duration": 2.0, "midi": 36 }, { "bar": 5, "beat": 3, "duration": 2.0, "midi": 36 },
          { "bar": 6, "beat": 1, "duration": 2.0, "midi": 43 }, { "bar": 6, "beat": 3, "duration": 2.0, "midi": 38 }
        ],
        "keys_events": []
      },
      "events": [
        { "bar": 1, "beat": 1.0, "duration": 2.0, "chord": "Em", "strum": "D", "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 4, "fret": 2, "finger": 3, "tech": "normal" }, { "string": 3, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 1, "beat": 3.0, "duration": 2.0, "strum": "U", "notes": [{ "string": 2, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 1, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 2, "beat": 1.0, "duration": 2.0, "chord": "Cadd9", "strum": "D", "notes": [{ "string": 5, "fret": 3, "finger": 2, "tech": "normal" }, { "string": 4, "fret": 2, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 2, "beat": 3.0, "duration": 2.0, "strum": "U", "notes": [{ "string": 2, "fret": 3, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 3, "finger": 4, "tech": "normal" }] },
        { "bar": 3, "beat": 1.0, "duration": 1.0, "chord": "G", "strum": "D", "notes": [{ "string": 6, "fret": 3, "finger": 2, "tech": "normal" }, { "string": 5, "fret": 2, "finger": 1, "tech": "normal" }, { "string": 4, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 3, "beat": 2.0, "duration": 1.0, "strum": "D", "notes": [{ "string": 6, "fret": 3, "finger": 2, "tech": "normal" }, { "string": 4, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 3, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 3, "beat": 3.0, "duration": 1.0, "chord": "D", "strum": "D", "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 3, "fret": 2, "finger": 1, "tech": "normal" }, { "string": 2, "fret": 3, "finger": 3, "tech": "normal" }] },
        { "bar": 3, "beat": 4.0, "duration": 1.0, "strum": "D", "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 3, "fret": 2, "finger": 1, "tech": "normal" }, { "string": 2, "fret": 3, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 2, "finger": 2, "tech": "normal" }] },
        { "bar": 4, "beat": 1.0, "duration": 1.0, "chord": "Em", "strum": "D", "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 5, "fret": 2, "finger": 2, "tech": "normal" }, { "string": 4, "fret": 2, "finger": 3, "tech": "normal" }, { "string": 3, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 2, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 1, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 4, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 6, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 5, "fret": 2, "finger": 2, "tech": "normal" }] },
        { "bar": 4, "beat": 2.5, "duration": 1.0, "strum": "U", "notes": [{ "string": 2, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 1, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 4, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 1, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 4, "beat": 4.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 5, "fret": 2, "finger": 2, "tech": "normal" }, { "string": 4, "fret": 2, "finger": 3, "tech": "normal" }] },
        { "bar": 4, "beat": 4.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 1, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 5, "beat": 1.0, "duration": 1.0, "chord": "C", "strum": "D", "notes": [{ "string": 5, "fret": 3, "finger": 3, "tech": "normal" }, { "string": 4, "fret": 2, "finger": 2, "tech": "normal" }, { "string": 3, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 2, "fret": 1, "finger": 1, "tech": "normal" }, { "string": 1, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 5, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 5, "fret": 3, "finger": 3, "tech": "normal" }, { "string": 4, "fret": 2, "finger": 2, "tech": "normal" }] },
        { "bar": 5, "beat": 2.5, "duration": 1.0, "strum": "U", "notes": [{ "string": 2, "fret": 1, "finger": 1, "tech": "normal" }, { "string": 1, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 5, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 1, "finger": 1, "tech": "normal" }, { "string": 1, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 5, "beat": 4.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 5, "fret": 3, "finger": 3, "tech": "normal" }, { "string": 4, "fret": 2, "finger": 2, "tech": "normal" }] },
        { "bar": 5, "beat": 4.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 1, "finger": 1, "tech": "normal" }, { "string": 1, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 6, "beat": 1.0, "duration": 2.0, "chord": "G", "strum": "D", "notes": [{ "string": 6, "fret": 3, "finger": 2, "tech": "normal" }, { "string": 5, "fret": 2, "finger": 1, "tech": "normal" }, { "string": 4, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 3, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 2, "fret": 3, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 3, "finger": 4, "tech": "normal" }] },
        { "bar": 6, "beat": 3.0, "duration": 2.0, "chord": "D", "strum": "D", "notes": [{ "string": 4, "fret": 0, "finger": 0, "tech": "normal" }, { "string": 3, "fret": 2, "finger": 1, "tech": "normal" }, { "string": 2, "fret": 3, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 2, "finger": 2, "tech": "normal" }] }
      ]
    }
  },
  {
    "id": 48,
    "module_id": 6,
    "order_index": 48,
    "slug": "graduacion-repertorio-indie-es-en",
    "title": "Graduación Módulo 5: Repertorio Indie/Rock ES/EN (*Californication* / *Supersubmarina* / *Robe*)",
    "duration_min": 25,
    "estimated_minutes": 25,
    "difficulty_tag": "Graduación Indie",
    "objective": "Unir en una pieza completa de 8 compases arpegio limpio *let ring* (estilo Californication), tríadas rítmicas y clímax de octavas (estilo Supersubmarina y Robe) al 100% Solo Banda.",
    "pro_trick": {
      "title": "Tres guitarristas en uno: cambia tu registro y técnica en cada sección",
      "source_method": "Chachi Guitar / Pickup Music",
      "body": "Así es como arregla una canción un guitarrista Indie moderno: Compases 1-2 arpegias suave abajo (Am → Fmaj7); Compases 3-4 subes a tríadas rítmicas brillantes en cuerdas 1-2-3 (C → G); Compases 5-8 desatas la melodía épica en octavas por la 5ª y 3ª cuerda. ¡Una producción completa en tus dos manos!"
    },
    "theory_md": "## Tu Graduación como Arquitecto del Sonido Indie\nEn este Módulo 5 has descubierto que tocar mejor no consiste en tocar más notas por segundo, sino en **elegir la textura exacta que necesita la canción en cada momento**.\n\n## Guía de vuelo para los 8 compases de Graduación Indie\nToda la pieza está en la tonalidad reina del Indie (**La menor / Do Mayor: `Am - F - C - G`**):\n- **Acto 1 · Intimidad atmosférica (Compases 1 y 2):**\n  - Arpegio con púa alterna y *let ring* sobre **`Am` → `Fmaj7`** (homenaje directo a John Frusciante en *Californication*).\n- **Acto 2 · Chispa bailable en agudos (Compases 3 y 4):**\n  - Saltas a las **tríadas de cuerdas 1-2-3** para **`C` (`5-5-3`)** y **`G` (`7-8-7`)** con rasgueo rítmico cortante estilo *Supersubmarina* y *Love of Lesbian*.\n- **Acto 3 · Clímax de festival en Octavas (Compases 5 a 8):**\n  - Rasgueas corcheas continuas (`↓ ↑`) deslizando el molde de **octavas (cuerdas 5ª y 3ª con la 4ª muda)**: `Traste 12 (A) → Traste 8 (F) → Traste 3 (C) → Traste 10 (G)`. ¡Pura piel de gallina cuando entras al 100% Solo Banda!",
    "step_by_step_plan": [
      {
        "minutes": "0-6 min",
        "title": "Ensaya los 2 cambios de textura (Arpegio → Tríada → Octava)",
        "task": "Practica el enlace del compás 2 (Fmaj7 abierto) al compás 3 (tríada C en 5-5-3), y el enlace del compás 4 (tríada G en 7-8-7) al compás 5 (octava A en 5ª cuerda traste 12 + 3ª traste 14)."
      },
      {
        "minutes": "6-16 min",
        "title": "Viaje completo de 8 compases al 65% y 85%",
        "task": "Completa 2 vueltas al 65% y 2 vueltas al 85% aplicando dinámica real: delicado en el arpegio, chispeante en las tríadas y gigante en las octavas."
      },
      {
        "minutes": "16-25 min",
        "title": "Concierto Solo Banda al 100% y directo a tus 4 himnos",
        "task": "Supera 2 vueltas en Fase 3 (100% Solo Banda), registra tu medalla de Arquitecto Indie y abre 'Californication', 'Supersubmarina', 'Bienvenidos al Temporal' o 'Club de Fans de John Boy'."
      }
    ],
    "troubleshooting": [
      {
        "problem": "¿En el salto al traste 12 (doble punto) del compás 5 me cuesta atinar a la primera?",
        "fix": "El traste 12 es el faro más visible de toda la guitarra porque es el ÚNICO que tiene DOS puntos blancos. Clava la vista en los dos puntos durante el último golpe del compás 4 y tu dedo 1 aterrizará exacto."
      },
      {
        "problem": "¿En el traste 12 y 14 los trastes son tan estrechos que mis dedos chocan en la octava?",
        "fix": "A partir del traste 10 usa siempre el Dedo 4 (meñique) o inclina ligeramente la mano para que el anular entre cómodo dos trastes más arriba sin empujar al índice."
      },
      {
        "problem": "¿Del compás 8 (octava en traste 10) de vuelta al compás 1 (Am abierto) llego apurado?",
        "fix": "La primera nota del compás 1 es la 5ª cuerda AL AIRE (`0`): ¡puedes pulsarla a tiempo perfecto mientras tu mano izquierda aún está bajando tranquila hacia el traste 2!"
      }
    ],
    "pass_criteria": "Interpretar los 8 compases uniendo las 3 texturas (arpegio let ring, tríadas 1-2-3 y octavas limpias) durante 2 vueltas al 85% y 2 vueltas al 100% Solo Banda.",
    "strum_pattern": ["D", "U", "D", "U", "D", "U", "D", "U"],
    "pivot_fingers": [1],
    "bpm_default": 104,
    "tone_preset_json": { "amp": "crunch", "pickup": "middle", "reverb": 36 },
    "fretboard_json": {
      "version": 3,
      "time_signature": "4/4",
      "tuning": "Standard E",
      "total_bars": 8,
      "scale_overlay": null,
      "pivot_fingers": [1],
      "strum_pattern": ["D", "U", "D", "U", "D", "U", "D", "U"],
      "practice_stages": [
        { "id": "phase1", "label": "Fase 1 · Técnica con Guía", "speed_pct": 65, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase2", "label": "Fase 2 · Fluidez Rítmica", "speed_pct": 85, "mute_guide": false, "goal_loops": 2 },
        { "id": "phase3", "label": "Fase 3 · Prueba Solo Banda", "speed_pct": 100, "mute_guide": true, "goal_loops": 2 }
      ],
      "backing": {
        "drum_style": "rock_straight",
        "bass_events": [
          { "bar": 1, "beat": 1, "duration": 2.0, "midi": 45 }, { "bar": 1, "beat": 3, "duration": 2.0, "midi": 45 },
          { "bar": 2, "beat": 1, "duration": 2.0, "midi": 41 }, { "bar": 2, "beat": 3, "duration": 2.0, "midi": 41 },
          { "bar": 3, "beat": 1, "duration": 2.0, "midi": 36 }, { "bar": 3, "beat": 3, "duration": 2.0, "midi": 36 },
          { "bar": 4, "beat": 1, "duration": 2.0, "midi": 43 }, { "bar": 4, "beat": 3, "duration": 2.0, "midi": 43 },
          { "bar": 5, "beat": 1, "duration": 2.0, "midi": 45 }, { "bar": 5, "beat": 3, "duration": 2.0, "midi": 45 },
          { "bar": 6, "beat": 1, "duration": 2.0, "midi": 41 }, { "bar": 6, "beat": 3, "duration": 2.0, "midi": 41 },
          { "bar": 7, "beat": 1, "duration": 2.0, "midi": 36 }, { "bar": 7, "beat": 3, "duration": 2.0, "midi": 36 },
          { "bar": 8, "beat": 1, "duration": 2.0, "midi": 43 }, { "bar": 8, "beat": 3, "duration": 2.0, "midi": 43 }
        ],
        "keys_events": []
      },
      "events": [
        { "bar": 1, "beat": 1.0, "duration": 0.5, "chord": "Am", "strum": "D", "notes": [{ "string": 5, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 1, "beat": 1.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 4, "fret": 2, "finger": 2, "tech": "normal" }] },
        { "bar": 1, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 3, "fret": 2, "finger": 3, "tech": "normal" }] },
        { "bar": 1, "beat": 2.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 1, "finger": 1, "tech": "normal" }] },
        { "bar": 1, "beat": 3.0, "duration": 1.0, "strum": "D", "notes": [{ "string": 1, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 1, "beat": 4.0, "duration": 1.0, "strum": "U", "notes": [{ "string": 2, "fret": 1, "finger": 1, "tech": "normal" }] },
        { "bar": 2, "beat": 1.0, "duration": 0.5, "chord": "Fmaj7", "strum": "D", "notes": [{ "string": 4, "fret": 3, "finger": 3, "tech": "normal" }] },
        { "bar": 2, "beat": 1.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 3, "fret": 2, "finger": 2, "tech": "normal" }] },
        { "bar": 2, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 2, "fret": 1, "finger": 1, "tech": "normal" }] },
        { "bar": 2, "beat": 2.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 1, "fret": 0, "finger": 0, "tech": "normal" }] },
        { "bar": 2, "beat": 3.0, "duration": 1.0, "strum": "D", "notes": [{ "string": 2, "fret": 1, "finger": 1, "tech": "normal" }] },
        { "bar": 2, "beat": 4.0, "duration": 1.0, "strum": "U", "notes": [{ "string": 3, "fret": 2, "finger": 2, "tech": "normal" }] },
        { "bar": 3, "beat": 1.0, "duration": 1.0, "chord": "C", "strum": "D", "notes": [{ "string": 3, "fret": 5, "finger": 2, "tech": "normal" }, { "string": 2, "fret": 5, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 3, "finger": 1, "tech": "normal" }] },
        { "bar": 3, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 3, "fret": 5, "finger": 2, "tech": "normal" }, { "string": 2, "fret": 5, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 3, "finger": 1, "tech": "normal" }] },
        { "bar": 3, "beat": 2.5, "duration": 1.0, "strum": "U", "notes": [{ "string": 2, "fret": 5, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 3, "finger": 1, "tech": "normal" }] },
        { "bar": 3, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 5, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 3, "finger": 1, "tech": "normal" }] },
        { "bar": 3, "beat": 4.0, "duration": 1.0, "strum": "D", "notes": [{ "string": 3, "fret": 5, "finger": 2, "tech": "normal" }, { "string": 2, "fret": 5, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 3, "finger": 1, "tech": "normal" }] },
        { "bar": 4, "beat": 1.0, "duration": 1.0, "chord": "G", "strum": "D", "notes": [{ "string": 3, "fret": 7, "finger": 2, "tech": "normal" }, { "string": 2, "fret": 8, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 4, "beat": 2.0, "duration": 0.5, "strum": "D", "notes": [{ "string": 3, "fret": 7, "finger": 2, "tech": "normal" }, { "string": 2, "fret": 8, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 4, "beat": 2.5, "duration": 1.0, "strum": "U", "notes": [{ "string": 2, "fret": 8, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 4, "beat": 3.5, "duration": 0.5, "strum": "U", "notes": [{ "string": 2, "fret": 8, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 4, "beat": 4.0, "duration": 1.0, "strum": "D", "notes": [{ "string": 3, "fret": 7, "finger": 2, "tech": "normal" }, { "string": 2, "fret": 8, "finger": 3, "tech": "normal" }, { "string": 1, "fret": 7, "finger": 1, "tech": "normal" }] },
        { "bar": 5, "beat": 1.0, "duration": 1.0, "chord": "Am", "strum": "D", "notes": [{ "string": 5, "fret": 12, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 14, "finger": 4, "tech": "normal" }] },
        { "bar": 5, "beat": 2.0, "duration": 1.0, "strum": "U", "notes": [{ "string": 5, "fret": 12, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 14, "finger": 4, "tech": "normal" }] },
        { "bar": 5, "beat": 3.0, "duration": 1.0, "strum": "D", "notes": [{ "string": 5, "fret": 12, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 14, "finger": 4, "tech": "normal" }] },
        { "bar": 5, "beat": 4.0, "duration": 1.0, "strum": "U", "notes": [{ "string": 5, "fret": 12, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 14, "finger": 4, "tech": "normal" }] },
        { "bar": 6, "beat": 1.0, "duration": 1.0, "chord": "F", "strum": "D", "notes": [{ "string": 5, "fret": 8, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 10, "finger": 4, "tech": "normal" }] },
        { "bar": 6, "beat": 2.0, "duration": 1.0, "strum": "U", "notes": [{ "string": 5, "fret": 8, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 10, "finger": 4, "tech": "normal" }] },
        { "bar": 6, "beat": 3.0, "duration": 1.0, "strum": "D", "notes": [{ "string": 5, "fret": 8, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 10, "finger": 4, "tech": "normal" }] },
        { "bar": 6, "beat": 4.0, "duration": 1.0, "strum": "U", "notes": [{ "string": 5, "fret": 8, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 10, "finger": 4, "tech": "normal" }] },
        { "bar": 7, "beat": 1.0, "duration": 1.0, "chord": "C", "strum": "D", "notes": [{ "string": 5, "fret": 3, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 5, "finger": 3, "tech": "normal" }] },
        { "bar": 7, "beat": 2.0, "duration": 1.0, "strum": "U", "notes": [{ "string": 5, "fret": 3, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 5, "finger": 3, "tech": "normal" }] },
        { "bar": 7, "beat": 3.0, "duration": 1.0, "strum": "D", "notes": [{ "string": 5, "fret": 3, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 5, "finger": 3, "tech": "normal" }] },
        { "bar": 7, "beat": 4.0, "duration": 1.0, "strum": "U", "notes": [{ "string": 5, "fret": 3, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 5, "finger": 3, "tech": "normal" }] },
        { "bar": 8, "beat": 1.0, "duration": 2.0, "chord": "G", "strum": "D", "notes": [{ "string": 5, "fret": 10, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 12, "finger": 4, "tech": "normal" }] },
        { "bar": 8, "beat": 3.0, "duration": 2.0, "strum": "D", "notes": [{ "string": 5, "fret": 10, "finger": 1, "tech": "normal" }, { "string": 3, "fret": 12, "finger": 4, "tech": "normal" }] }
      ]
    }
  }
];
