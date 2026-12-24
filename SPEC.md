# Especificación Maestra de Producto y Arquitectura Técnica (`SPEC.md`) — Plataforma de Guitarra Eléctrica

> **Estado del documento:** Especificación revisada, ampliada y lista para implementación definitiva.  
> **Principio rector de stack:** Frontend **100% HTML5 + JavaScript ES6+ modular + CSS3 puro** (cero Node.js, cero npm, cero Angular/React/Vue, cero Tailwind CSS, cero compilación previa) y backend **PHP 8.2 puro + MySQL 8.0** (cero dependencias Composer obligatorias) con modo autónomo offline/local (`IndexedDB` + `localStorage`) para funcionar tanto en entorno estático puro como en Docker local o hosting compartido (`public_html/`).

---

## 0. Convenciones de Ingeniería y Calidad de Código

1. **Cero dependencias de build en frontend:** Todo el frontend se escribe en HTML5 semántico, CSS3 con variables nativas (`Custom Properties`) y JavaScript estándar (`<script type="module">`), ejecutable directamente desde Apache, `python3 -m http.server` o Docker sin `node_modules` ni transpilación.
2. **Legibilidad sobre concisión:** Priorizar nombres descriptivos, funciones pequeñas de responsabilidad única, flujo plano (*early returns*) y separación clara por capas (`audio/`, `dsp/`, `ui/`, `store/`, `api/`).
3. **Documentación obligatoria por función:** Toda función o método (JS y PHP) debe incluir un bloque JSDoc/PHPDoc breve explicando su propósito, parámetros clave y retorno.
4. **Paridad local / producción:** La estructura de `public_html/` es exactamente la misma que se monta en Docker (`php:8.2-apache`) y la que se sube vía FTP/SFTP a hosting compartido.
5. **Accesibilidad e inclusión visual:** Además del código de colores de dedos en mástil/diagramas, todo marcador mostrará el número de dedo (`1–4`, `0` al aire, `T` pulgar, `X` muteado) para garantizar accesibilidad a usuarios con daltonismo, así como atajos de teclado completos en el reproductor.

---

## 1. Funcionalidades de Programas Comerciales Integradas

Para competir con plataformas como **Rocksmith+**, **Yousician**, **JustinGuitar**, **Moises** y **Guitar Pro**, la plataforma implementa cuatro pilares funcionales integrados sobre un motor compartido de reloj Web Audio:

### A. Motor de Práctica Inteligente (Estilo Rocksmith+ & Yousician)

* **Riff Repeater (Bucle A-B con Aceleración Automática):**
  * El alumno selecciona compás inicial `A` y compás final `B` (o selecciona una sección completa: *Intro*, *Estrofa*, *Estribillo*, *Solo*), fija velocidad inicial (`50%` a `125%`, defecto `60%`) y velocidad objetivo (defecto `100%`), y activa **Auto-Speed**.
  * Cada **3 repeticiones limpias** consecutivas, la velocidad sube automáticamente un **+5%** (sin superar el objetivo ni el 125%).
  * **Definición de "repetición limpia":**
    * Con micrófono/interfaz o modo simulación activo: precisión del bucle $\ge 90\%$.
    * Sin micrófono (práctica pasiva): botón de confirmación rápida *"Marcar limpia"* al terminar el bucle, o modo opcional *"Avance automático tras completar sin pausas"*.
  * **Persistencia:** El usuario puede guardar bucles favoritos con nombre por canción en `user_song_mastery.saved_loops_json`.
* **Dificultad Dinámica (Nivelado de Notas en 3 Capas):**
  * Cada canción define en `sync_notes_json.layers` 3 capas independientes de densidad musical:
    1. `basic`: Tónicas, notas guía o power chords simplificados (negras/blancas).
    2. `standard`: Riff o rítmica fiel al tema original.
    3. `full`: Arreglo completo con adornos, *ghost notes*, *bends*, *slides*, *tapping* y solos.
  * El alumno puede cambiar de capa en caliente conservando el compás actual, o activar nivelado adaptativo según su porcentaje de acierto.
* **Modo Espera (*Wait Mode*) Híbrido (Monofónico + Polifónico):**
  * Captura audio mediante Web Audio API (`getUserMedia` con `echoCancellation: false`, `autoGainControl: false`, `noiseSuppression: false` para no distorsionar la guitarra).
  * **Detección monofónica (algoritmo YIN):** Para riffs, escalas, bendings y afinador. Incluye puerta de ruido RMS configurable, interpolación parabólica, corrección de errores de octava y ventana de tolerancia de afinación (por defecto `±35 cents`).
  * **Detección polifónica (Chromagrama / HPCP + detector de ataque *onset*):** Dado que YIN es monofónico y falla en acordes completos o intervalos armónicos, cuando el evento esperado tiene `notes.length > 1` (acordes abiertos, cejillas, *power chords*, *double stops*), el motor calcula un perfil de clases de altura (12 semitonos via FFT + filtro armónico) y verifica similitud coseno frente a las notas esperadas tras un nuevo *onset* de energía.
  * **Anti-rebote en notas repetidas:** Si dos eventos consecutivos comparten exactamente el mismo traste/cuerda, el motor exige un nuevo pico de ataque (*re-onset*) o una micro-caída de envolvente antes de validar el segundo golpe, evitando avances accidentales por nota sostenida.
  * **Asistente visual y fallback:** Si el reloj virtual se detiene esperando una nota/acorde, muestra la nota que está escuchando en tiempo real (indicando si está grave/aguda), permite pulsar `Espacio` para saltar evento, e incluye **Simulador de Entrada (teclado/clic en mástil)** para practicar o probar la app sin guitarra conectada.
* **Afinador Cromático Integrado (Barra Superior Global):**
  * Accesible desde cualquier vista como modal/cajón rápido sin perder el progreso de la sesión.
  * Soporta calibración `A4` (`430–450 Hz`, defecto `440 Hz`), aguja analógica SVG de `±50 cents`, tono de referencia audible por cuerda y **8 afinaciones completas** (todas las presentes en el catálogo maestro más Open G) + modo **Afinación Personalizada**:
    1. `Standard E`: `E2 - A2 - D3 - G3 - B3 - E4`
    2. `Eb Standard`: `Eb2 - Ab2 - Db3 - Gb3 - Bb3 - Eb4`
    3. `D Standard`: `D2 - G2 - C3 - F3 - A3 - D4`
    4. `C Standard`: `C2 - F2 - Bb2 - Eb3 - G3 - C4`
    5. `Drop D`: `D2 - A2 - D3 - G3 - B3 - E4`
    6. `Drop C`: `C2 - G2 - C3 - F3 - A3 - D4`
    7. `Open D`: `D2 - A2 - D3 - F#3 - A3 - D4`
    8. `Open G`: `D2 - G2 - D3 - G3 - B3 - D4`

### B. Mezclador de Pistas, Síntesis Realista e Importador MP3 (Estilo Moises)

* **Motor Dual de Audio (Cero Archivos Protegidos por Copyright):**
  * **Modo 1 — Síntesis Multicanal Web Audio (100% operativo offline para las 200 canciones y 42 lecciones):** Al no poder distribuir MP3 comerciales protegidos en el repositorio, el sistema genera en tiempo real 4 canales independientes a partir de `sync_notes_json` y `tone_preset_json`:
    1. `guitar`: Cuerda pulsada sintetizada (algoritmo *Karplus-Strong* / osciladores armónicos con amortiguamiento por palm-mute y *pitch bend* continuo) procesada por cadena de ampli/efectos Web Audio (*WaveShaper* + filtro de pantalla + *Delay* + *Reverb* convolucional sintético).
    2. `drums`: Caja de ritmos Web Audio (bombo, caja, hi-hat cerrado/abierto, crash) adaptada al estilo (`rock`, `indie_uk`, `indie_es`) y compás (`4/4`, `6/8`, `12/8`, `5/4`, `7/8`).
    3. `bass`: Bajo eléctrico sintetizado siguiendo las tónicas y progresión de la canción.
    4. `other`: Guía melódica / metrónomo visual-sonoro / pad armónico opcional.
  * **Modo 2 — Audio Real Multicanal (*Stems* MP3/WAV):** Para canciones importadas por el usuario o pistas cargadas localmente, reproduce 4 `AudioBuffer` sincronizados.
* **Mezclador Multicanal (*Stems*):**
  * Faders independientes (`0%–100%`), botones `Solo` / `Mute` por canal (*Guitarra*, *Batería*, *Bajo*, *Voz/Guía*) y botón destacado de un clic **`Mute Guitar`** para tocar sobre la banda de acompañamiento.
* **Control de Tono y Velocidad Independientes:**
  * Velocidad (`50%` a `125%`) y transposición (`-6` a `+6` semitonos) desacopladas.
  * En modo sintético: escalado matemático exacto de tiempos y desplazamiento MIDI sin artefactos, con aviso automático de equivalencia de cejilla (*capo*).
  * En modo audio MP3 real: `AudioWorkletProcessor` propio en JavaScript puro implementado mediante **WSOLA / Overlap-Add granular** para *time-stretching* y resampler/desplazamiento espectral para *pitch-shifting* independiente sin librerías externas.
* **Cuenta Atrás Inteligente (*Count-in*):**
  * 4 clics de baqueta (o los tiempos del compás activo, ej. 3/5/6/7 clics) con indicador visual en pantalla antes de iniciar la canción o al reiniciar un bucle A-B (opción de cuenta atrás solo al inicio o en cada repetición del bucle).
* **Importador MP3 con IA Asíncrona + Fallback Local sin API Key:**
  * **Flujo remoto (Backend PHP + Replicate/Demucs):** Subida validada de MP3/WAV/OGG (`<= 25 MB`, validación real de MIME vía `finfo` fuera de ruta pública) -> creación de registro en `mp3_jobs` -> envío a API externa (Replicate Demucs 4-stems + análisis de beats/acordes).
  * **Solución a entorno local/Docker sin túnel público:** Además del webhook (`POST /api/webhooks/mp3` protegido con firma HMAC-SHA256), el endpoint `GET /api/mp3-jobs/{id}` realiza *polling* activo contra el proveedor externo cuando el trabajo sigue en estado `queued`/`processing` para funcionar tras NAT o `localhost`.
  * **Modo Fallback DSP en Navegador (Cero Clave API / Offline):** Si no hay API key configurada o la app corre sin backend, el navegador decodifica el archivo con `AudioContext.decodeAudioData()`, estima el BPM por autocorrelación de energía/onsets, extrae una progresión aproximada de acordes por compás mediante chromagrama FFT y aplica separación estéreo Mid/Side en tiempo real para atenuar voz/guitarra central. En ambos modos genera automáticamente una canción personalizada (`is_custom = 1`) lista para practicar.

### C. Herramientas Pedagógicas, Rutinas, SRS y Gamificación (Estilo JustinGuitar & Fender Play)

* **Entrenador de Cambios en 1 Minuto (*One-Minute Changes*):**
  * Temporizador de 60 segundos (con cuenta atrás de 3s) para alternar entre dos acordes (`Acorde A` ↔ `Acorde B`).
  * Pares preconfigurados por módulo (ej. `Em ↔ Am`, `G ↔ D`, `C ↔ G`, `D ↔ A`, `F ↔ C`, `Bm ↔ G`) + selector libre de cualquier par.
  * Muestra diagramas SVG lado a lado destacando dedos pivote y dedos guía.
  * Soporta doble modo de conteo: **Detección automática por micrófono** (Chromagrama) o **Manual / Pedal / Espacio** (guardando `detection_mode` en `chord_change_records` para separar récords verificados de manuales).
  * Muestra historial en gráfica SVG pura, récord personal (PB) y referencias pedagógicas (30+ cambios/min sólido, 60+ dominado).
* **Generador de Rutinas Diarias:**
  * El alumno elige tiempo disponible (`10`, `20` o `30` min, o personalizado) y enfoque opcional de género (`Rock`, `Indie UK`, `Indie ES`, `Mixto`).
  * La app construye una sesión cronometrada en 3 bloques secuenciales:
    1. **Calentamiento (20%):** Ejercicio técnico (araña, púa alterna, saltos de cuerda) + elementos vencidos de la cola **SRS**.
    2. **Técnica / Lección actual (30%):** Siguiente lección desbloqueada o en progreso con su ejercicio interactivo en mástil.
    3. **Repertorio (50%):** Canción del nivel adecuado (priorizando canciones con menor dominio o compases marcados como débiles).
  * Al finalizar, registra `practice_sessions`, suma XP y actualiza la racha diaria (`streak_days`).
* **Repetición Espaciada (SRS — SM-2 Adaptado a Guitarra):**
  * Registra automáticamente elementos problemáticos en `srs_review_items`: cambios de acorde lentos, lecciones con `<85%` de precisión y **compases concretos** de canciones donde el usuario falló (`item_type`: `lesson | song_bar | chord_change`).
  * Calcula `ease_factor`, `interval_days` y `next_review_at` tras cada repaso (`<60%`: 1 día; `60–79%`: 2 días; `80–94%`: intervalo creciente $\times EF$; `>=95%`: consolidación rápida) y los reinyecta en el bloque de calentamiento de días posteriores.
* **Asistente de Tono (Amplificador / Pedales):**
  * Cada canción incluye una ficha visual interactiva de equipo y tono (`tone_preset_json`) con tipo de ampli (`Clean`, `Crunch`, `Overdrive`, `Fuzz`, `High Gain`), posición de pastilla (`neck`, `middle`, `bridge`, `neck_middle`, `bridge_middle`), perillas visuales de `Gain`, `Bass`, `Mid`, `Treble`, `Reverb`, `Delay` y recomendación práctica de ajuste físico para amplificador real o pedalera, sincronizada con el sintetizador Web Audio interno.
* **Gamificación y Progresión:**
  * **Sistema XP:** `+10 XP` por minuto de práctica activa, `+50 XP` por completar una lección, `+100 XP` por dominar una canción al 100%, `+25 XP` por batir récord de cambios en 1 minuto y bonus de racha diaria.
  * **Niveles:** Curva progresiva transparente (`Nivel = floor(sqrt(xp / 120))`) y medallas desbloqueables por hitos (Primera Canción, 60 cambios/min, Dominio Cejilla, Racha 7 días, Maestro del Rock/Indie).
  * **Modo Exploración / Test de Nivel:** Aunque existe una ruta guiada progresiva, el usuario puede abrir cualquier módulo/canción desde el modo "Biblioteca Libre" o realizar una evaluación rápida inicial para situarse en su nivel real sin quedar bloqueado en el Nivel 0.

### D. Visualización en Tiempo Real (Estilo Guitar Pro / Songsterr)

* **Mástil Interactivo 2D Sincronizado + Tablatura Deslizante (Vista Dual):**
  * **Mástil 2D (22–24 trastes):** Renderizado en SVG/Canvas de alta nitidez con incrustaciones de posición (`3, 5, 7, 9, 12 doble, 15, 17, 19, 21, 24 doble`), grosor visual realista de las 6 cuerdas y cejuela diferenciada.
  * **Convención de orientación:** Cuerda 1 (`e` aguda) arriba y Cuerda 6 (`E` grave) abajo (alineada 1:1 con la tablatura estándar), con opción en ajustes para invertir vista POV si el usuario lo prefiere.
  * **Código de colores unificado y número de dedo obligatorio:**
    * Dedo 1 (Índice): Azul `#3B82F6` (`1`)
    * Dedo 2 (Medio): Verde `#22C55E` (`2`)
    * Dedo 3 (Anular): Naranja `#F97316` (`3`)
    * Dedo 4 (Meñique): Morado `#A855F7` (`4`)
    * Cuerda al aire: Aro cian/blanco `#38BDF8` (`0`)
    * Cuerda muteada: Cruz gris `#94A3B8` (`X`)
    * Cejilla (*Barre*): Barra vertical conectando las cuerdas pulsadas por el dedo correspondiente.
  * **Previsualización fantasma:** `1.0s` antes de cada golpe aparece un marcador fantasma al **30% de opacidad** con un anillo de aproximación que converge exactamente en `t = 0`.
  * **Tablatura deslizante sincronizada:** Carril horizontal continuo con líneas de compás, números de traste, dirección de rasgueo (`↓` / `↑`), nombre de acorde sobre el compás y notación de técnicas (`PM`, `h`, `p`, `/`, `\`, `b`, `~`, `<>`, `P.H.`, `T`, `(n)`).
  * **Capas teóricas opcionales sobre el mástil:** Mostrar nombres de notas (`C, C#, D...`), grados de escala (`R, b3, 5, b7`) o patrón CAGED/pentatónica activo.
* **Modo Zurdos y Soporte de Cejilla (*Capo*):**
  * Interruptor global en barra superior y perfil (`left_handed_mode`) que invierte horizontalmente el mástil (cejuela a la derecha, trastes crecientes hacia la izquierda) y los diagramas de acordes verticales sin distorsionar la lectura cronológica izquierda->derecha de la tablatura.
  * Visualización física de la **cejilla (*Capo*)** sobre el traste `capo_fret` con cálculo claro de trastes relativos y absolutos.

---

## 2. Plan de Estudios Completo (6 Módulos, 42 Lecciones Progresivas)

El currículo consta de **6 Módulos y 42 Lecciones progresivas** (`6 × 7 = 42`). Cada lección contiene:
* **Explicación breve en Markdown (`theory_md`)**: Técnica, postura, errores frecuentes y consejos.
* **Ejercicio interactivo en mástil (`fretboard_json`)**: Ejecutable en tiempo real con metrónomo, synth Web Audio, detección por micrófono/simulador y umbral de aprobación (`>= 80%`).
* **Canciones desbloqueadas (`lesson_unlocked_songs`)**: Grupo de canciones del catálogo vinculadas a la técnica aprendida.

### Módulo 0: Primer Contacto y Control del Instrumento (Nivel 0 — Canciones Nivel 0)

1. **Anatomía, postura y sujeción de la púa:** Evitar tensiones en muñeca y hombro; postura clásica vs. rock.
2. **Afinación y lectura del mástil:** Nombres de cuerdas (`E-A-D-G-B-e`), trastes y lectura de tablatura y código de colores.
3. **Púa alterna básica en cuerdas al aire:** Control de pulso con metrónomo (negras a 70 BPM).
4. **Independencia de dedos (Ejercicio Araña 1-2-3-4):** Pisado correcto junto a la varilla del traste sin trasteos.
5. **Tu primer riff en una cuerda:** Coordinación mano izquierda/derecha sobre acompañamiento real.
6. **Power Chords (Acordes de Quinta) con 2 dedos:** La base del rock y el indie; mover el mismo dibujo por las cuerdas 6 y 5.
7. **Silenciamiento (*Muting*) con mano izquierda y derecha:** Cómo evitar que la distorsión genere ruido indeseado.

### Módulo 1: Acordes Abiertos y Ritmo Indie (Nivel 1 — Canciones Nivel 1)

8. **Acordes mayores y menores básicos (`Em`, `Am`, `E`, `A`, `D`):** Posición de dedos y limpieza de sonido cuerda por cuerda.
9. **Acordes `C`, `G` y `Dm` + Cambios en 1 minuto:** Uso de dedos pivote para cambiar rápido.
10. **El motor de la mano derecha (Rasgueo en corcheas):** Mantener el péndulo constante (*Down-Up*).
11. **Patrones rítmicos del Rock e Indie:** Acentos en tiempos 2 y 4, síncopas y el clásico patrón *D-D-U-U-D-U*.
12. **Palm Muting (Sordina de palma):** Crear dinámicas de estrofa apagada vs. estribillo explosivo.
13. **Power Chords de 3 dedos y cambios rápidos:** Transiciones fluidas entre cuerda 6 y 5.
14. **Uso de la Cejilla (*Capo*) y progresiones `I-V-vi-IV`:** Tocar decenas de canciones indie usando las mismas formas.

### Módulo 2: Cejillas, Arpegios y Sonido Indie/Rock (Nivel 2 — Canciones Nivel 2)

15. **El acorde de Fa (`F`) y la técnica de cejilla (*Barre*):** Uso del canto lateral del dedo índice y palanca del brazo.
16. **Cejillas móviles en cuerda 6 y cuerda 5 (`Bm`, `F#m`, `Bb`):** Dominar cualquier acorde mayor o menor en todo el mástil.
17. **Acordes con cuerdas al aire (Estilo Indie UK/ES):** `Add9`, `Sus2`, `Sus4` y acordes *jangle* característicos del indie.
18. **Arpegios con púa (*Pick-picking*):** Desglosar acordes nota a nota con precisión rítmica.
19. **Octavas en el mástil:** El recurso estrella del indie rock para melodías con fuerza (muteando la cuerda intermedia).
20. **Ligados I: Hammer-on y Pull-off:** Fluidez y velocidad sin golpear todas las notas con la púa.
21. **Slides (Deslizamientos) y notas de paso:** Conectar posiciones de forma musical.

### Módulo 3: Lenguaje Solista y Expresión (Nivel 3 — Canciones Nivel 3)

22. **Escala Pentatónica Menor (Posición 1):** Digitaciones, tónicas y fraseo básico sobre *backing track*.
23. **Bending afinado (Medio tono y tono completo):** Empujar con 2-3 dedos de apoyo y pivotar desde la muñeca.
24. **Vibrato controlado:** Dar vida y personalidad a las notas largas (estilo Blues/Rock vs. Indie).
25. **Double Stops (Cuerdas dobles):** Riffs armónicos estilo Hendrix, Strokes y rock clásico.
26. **Las 5 posiciones de la Pentatónica y cómo conectarlas:** Romper la "caja" de la posición 1.
27. **Escala Mayor y Relativo Menor:** Entender cuándo sonar alegre (mayor) o melancólico (menor).
28. **Semicorcheas y Funk/Indie Strumming:** Rasgueos rápidos con *ghost strums* (golpes fantasma) tipo Franz Ferdinand / Arctic Monkeys.

### Módulo 4: Armonía Aplicada y Técnica Intermedia-Alta (Nivel 4 — Canciones Nivel 4)

29. **Sistema CAGED y Tríadas en cuerdas agudas (1-2-3):** Tocar acordes pequeños que no chocan con el bajo ni la otra guitarra.
30. **Escala de Blues y notas de paso cromáticas:** Añadir tensión y garra a los solos.
31. **Alternate Picking avanzado y String Skipping:** Saltos de cuerda limpios a velocidades medias-altas.
32. **Dinámica y control del volumen desde la guitarra:** Limpiar un sonido saturado usando el potenciómetro de volumen y el ataque de púa.
33. **Modos Griegos prácticos I: Dórico y Mixolidio:** El color exacto del rock moderno, psicodélico e indie.
34. **Tapping básico y Legato fluido:** Frases rápidas y modernas.
35. **Improvisación dirigida sobre cambios de acorde:** Apuntar a las notas guía (3ª y 7ª) de cada acorde.

### Módulo 5: Nivel Avanzado, Arreglos y Dominio Escénico (Nivel 4+ — Dominio Avanzado y Proyecto Final)

36. **Hybrid Picking (Púa + Dedos):** Combinar púa con dedos medio y anular para arpegios complejos y riffs rápidos.
37. **Sweep Picking (Arpegios barridos de 3 y 5 cuerdas):** Precisión y limpieza en pasajes virtuosos.
38. **Armónicos naturales y artificiales (*Pinch Harmonics*):** Recursos expresivos de rock moderno.
39. **Polirritmias, compases compuestos (`6/8`, `12/8`) e irregulares (`5/4`, `7/8`):** Estilo Radiohead, Muse y Math-Indie.
40. **Arreglos a dos guitarras (Rítmica vs. Lead):** Cómo diseñar partes que encajen en una banda real.
41. **Entrenamiento auditivo y transcripción:** Sacar riffs y solos de oído usando el ralentizador de la app.
42. **Proyecto Final:** Grabación/interpretación completa de 3 temas avanzados (1 Rock, 1 Indie UK, 1 Indie ES) al 100% de velocidad.

### Mapeo Curricular Lección $\leftrightarrow$ Canciones

* Cada módulo desbloquea automáticamente las canciones de su nivel correspondiente (`Módulo 0 -> Nivel 0`, `Módulo 1 -> Nivel 1`, `Módulo 2 -> Nivel 2`, `Módulo 3 -> Nivel 3`, `Módulo 4 -> Nivel 4`, `Módulo 5 -> Temas de virtuosismo/compás irregular de Nivel 4 + reto final`).
* Dentro de cada módulo, las 7 lecciones desbloquean subgrupos de ~5–6 canciones afines a la técnica de la lección mediante `lesson_unlocked_songs`, cubriendo las **200 canciones** sin dejar ninguna huérfana.
* El usuario conserva un selector **"Modo Biblioteca Libre"** para acceder a las 200 canciones sin bloqueo estricto cuando quiera practicar por gusto propio.

---

## 3. Catálogo Maestro de 200 Canciones (Sincronizado 1:1 con `seed_songs.sql`)

Organizadas en **5 Niveles de dificultad (40 canciones por nivel = 200 total)** y equilibradas entre **Rock (70)**, **Indie Inglés (65)** e **Indie Español (65)**. Los títulos y artistas coinciden exactamente con `seed_songs.sql`.

### Nivel 0: Iniciación (Riffs en 1-2 cuerdas, Power Chords lentos) — 40 Canciones

* **Rock (15):** Seven Nation Army (The White Stripes), Smoke on the Water (Deep Purple), Come As You Are (Nirvana), Iron Man (Black Sabbath), Zombie (The Cranberries), Brain Stew (Green Day), Blitzkrieg Bop (Ramones), Highway to Hell (AC/DC), Smells Like Teen Spirit (Nirvana), Boulevard of Broken Dreams (Green Day), TNT (AC/DC), Breaking the Law (Judas Priest), Psycho Killer (Talking Heads), We Will Rock You (Queen), Wild Thing (The Troggs).
* **Indie Inglés (13):** Do I Wanna Know? (Arctic Monkeys), Song 2 (Blur), Creep (Radiohead), Molly's Chambers (Kings of Leon), R U Mine? (Versión básica) (Arctic Monkeys), Chelsea Dagger (The Fratellis), Club Foot (Kasabian), Fluorescent Adolescent (Arctic Monkeys), Dakota (Stereophonics), Boys Don't Cry (The Cure), Just Like Heaven (Riff) (The Cure), Are You Gonna Be My Girl (Riff) (Jet), Parklife (Blur).
* **Indie Español (12):** Copenhague (Intro/Base) (Vetusta Morla), Emborracharme (Lori Meyers), Qué Bien (Izal), Turnedo (Iván Ferreiro), Mi Realidad (Lori Meyers), Años 80 (Los Piratas), Cayetano (Carolina Durante), La Tormenta de Arena (Dorian), Club de Fans de John Boy (Base) (Love of Lesbian), Supersubmarina (Supersubmarina), Bienvenido Mr. Marshall (Viva Suecia), Ser Brigada (León Benavente).

### Nivel 1: Básico (Acordes abiertos, ritmo, palm mute, cejilla) — 40 Canciones

* **Rock (14):** Knockin' on Heaven's Door (Guns N' Roses), Californication (Red Hot Chili Peppers), Otherside (Red Hot Chili Peppers), Basket Case (Green Day), Learn to Fly (Foo Fighters), Times Like These (Foo Fighters), Use Somebody (Kings of Leon), Sex on Fire (Kings of Leon), Mr. Brightside (Rítmica) (The Killers), When You Were Young (The Killers), Back in Black (AC/DC), Yellow (Coldplay), Fix You (Coldplay), Wish You Were Here (Pink Floyd).
* **Indie Inglés (13):** Wonderwall (Oasis), Don't Look Back in Anger (Rítmica) (Oasis), Live Forever (Oasis), Champagne Supernova (Oasis), Common People (Pulp), Disco 2000 (Pulp), High and Dry (Radiohead), Fake Plastic Trees (Radiohead), Last Nite (The Strokes), Someday (The Strokes), 505 (Arctic Monkeys), Mardy Bum (Arctic Monkeys), Naive (The Kooks).
* **Indie Español (13):** Valiente (Vetusta Morla), Maldita Dulzura (Vetusta Morla), La Mujer de Verde (Izal), Copacabana (Izal), El Baile (Izal), Luces de Neón (Lori Meyers), Siempre Brilla el Sol (Lori Meyers), Allí Donde Solíamos Gritar (Love of Lesbian), 1999 (Love of Lesbian), Los Perros (Arde Bogotá), La Salvación (Arde Bogotá), A Mí Me Gusta (Viva Suecia), Cualquier Otra Parte (Dorian).

### Nivel 2: Intermedio (Cejillas, octavas, arpegios, riffs dinámicos) — 40 Canciones

* **Rock (14):** Everlong (Foo Fighters), The Pretender (Foo Fighters), Best of You (Foo Fighters), Scar Tissue (Red Hot Chili Peppers), Dani California (Red Hot Chili Peppers), By the Way (Red Hot Chili Peppers), No One Knows (Queens of the Stone Age), Go With the Flow (Queens of the Stone Age), Enter Sandman (Metallica), Nothing Else Matters (Metallica), American Idiot (Green Day), Alive (Pearl Jam), Even Flow (Pearl Jam), Killing in the Name (Rage Against the Machine).
* **Indie Inglés (13):** Take Me Out (Franz Ferdinand), Do You Want To (Franz Ferdinand), Reptilia (The Strokes), Hard to Explain (The Strokes), Juicebox (The Strokes), I Bet You Look Good on the Dancefloor (Arctic Monkeys), Brianstorm (Arctic Monkeys), Crying Lightning (Arctic Monkeys), What You Know (Two Door Cinema Club), Undercover Martyn (Two Door Cinema Club), Somebody Told Me (The Killers), Fire (Kasabian), Evil (Interpol).
* **Indie Español (13):** Un Día en el Mundo (Vetusta Morla), Saharabbey Road (Vetusta Morla), Exoplaneta (Arde Bogotá), Antiaéreo (Arde Bogotá), Cowboys de la A3 (Arde Bogotá), Magia y Efectos Especiales (Izal), Pausa (Izal), Lady Madrid (Pereza), Terriblemente Cruel (Leiva), Fascinado (Sidonie), Estáis Aquí (Sidonie), Te Quiero Igual (Nena Daconte), El Fin del Mundo (La La Love You).

### Nivel 3: Intermedio-Alto (Solos, bendings, double stops, funk-indie) — 40 Canciones

* **Rock (14):** Under the Bridge (Red Hot Chili Peppers), Can't Stop (Red Hot Chili Peppers), Sweet Child O' Mine (Guns N' Roses), November Rain (Guns N' Roses), Bohemian Rhapsody (Queen), Don't Stop Me Now (Queen), Stairway to Heaven (Led Zeppelin), Whole Lotta Love (Led Zeppelin), Comfortably Numb (Pink Floyd), Time (Pink Floyd), Hotel California (Eagles), Black Hole Sun (Soundgarden), Aerials (System of a Down), Chop Suey! (System of a Down).
* **Indie Inglés (13):** Paranoid Android (Radiohead), Just (Radiohead), There There (Radiohead), Supersonic (Solo) (Oasis), Slide Away (Oasis), This Charming Man (The Smiths), There Is a Light That Never Goes Out (The Smiths), How Soon Is Now? (The Smiths), Banquet (Bloc Party), Helicopter (Bloc Party), Obstacle 1 (Interpol), My Number (Foals), Mountain at My Gates (Foals).
* **Indie Español (13):** Sálvese Quien Pueda (Vetusta Morla), Consejo de Sabios (Vetusta Morla), Los Días Raros (Vetusta Morla), Cariño (Arde Bogotá), Qué Vida Tan Dura (Arde Bogotá), Segundo Premio (Los Planetas), Un Buen Día (Los Planetas), Incendios de Nieve (Love of Lesbian), Bajo el Volcán (Love of Lesbian), Dinamita (La Bien Querida), Lo Que Te Mereces (Viva Suecia), La Sonrisa Intacta (Shinova), Te Debo Una Canción (Shinova).

### Nivel 4: Avanzado (Velocidad, precisión, compases complejos, arreglos) — 40 Canciones

* **Rock (13):** Plug In Baby (Muse), Knights of Cydonia (Muse), Hysteria (Muse), Stockholm Syndrome (Muse), Snow (Hey Oh) (Red Hot Chili Peppers), Sultans of Swing (Dire Straits), Money for Nothing (Dire Straits), Master of Puppets (Metallica), Fade to Black (Metallica), Panama (Van Halen), Little Wing (Jimi Hendrix), Voodoo Child (Slight Return) (Jimi Hendrix), Cliffs of Dover (Eric Johnson).
* **Indie Inglés (13):** Bigmouth Strikes Again (The Smiths), Some Might Say (Lead) (Oasis), Beetlebum (Blur), Coffee & TV (Solo) (Blur), 2 + 2 = 5 (Radiohead), Weird Fishes/Arpeggi (Radiohead), Vision of Division (The Strokes), You Only Live Once (Doble Guitarra) (The Strokes), Inhaler (Foals), Two Steps, Twice (Foals), Elephant (Tame Impala), Let It Happen (Tame Impala), Sex (The 1975).
* **Indie Español (14):** La Deriva (Vetusta Morla), Finisterre (Vetusta Morla), Fuego (Vetusta Morla), Sin Vergüenza (Arde Bogotá), Virtud y Castigo (Arde Bogotá), Pequeña Gran Revolución (Izal), Despedida (Izal), En el Aire (Supersubmarina), Viento de Cara (Supersubmarina), El Poeta Halley (Love of Lesbian), Quiero Morir en Venecia (Shinova), Ámsterdam (León Benavente), Gloria Bendita (Sexy Zebras), Nena (Sexy Zebras).

### Estrategia de Contenido Jugable Inmediato

* Ninguna canción del catálogo debe quedar muda ni vacía al pulsar *Play*:
  1. Se proveerán **arreglos detallados multi-capa (`basic`, `standard`, `full`)** para canciones emblemáticas de cada nivel y género (`Seven Nation Army`, `Smoke on the Water`, `Do I Wanna Know?`, `Copenhague`, `Wonderwall`, `Californication`, `Everlong`, `Reptilia`, `Under the Bridge`, `2 + 2 = 5`, etc.).
  2. El resto de las 200 canciones dispondrán desde el día 1 de arreglos sintéticos válidos y coherentes con su `genre`, `difficulty_level`, `bpm`, `tuning`, `capo_fret` y `tone_preset_json` (progresiones rítmicas/riffs de práctica generados y almacenados/resueltos en cliente o en `seed_song_charts.sql`), además de un **Editor rápido de Tab/Progresión** para que el usuario ajuste o componga sus propias pistas personalizadas.

---

## 4. Contratos de Datos JSON (Esquemas Canónicos)

### A. `sync_notes_json` (Pistas de Canción)

```json
{
  "version": 1,
  "time_signature": "4/4",
  "count_in_beats": 4,
  "total_bars": 8,
  "sections": [
    { "id": "intro", "label": "Intro", "start_bar": 1, "end_bar": 4 },
    { "id": "verse", "label": "Estrofa", "start_bar": 5, "end_bar": 8 }
  ],
  "backing": {
    "drum_style": "rock_straight",
    "bass_events": [
      { "bar": 1, "beat": 1, "duration": 2, "midi": 40 }
    ]
  },
  "layers": {
    "basic": [
      {
        "bar": 1,
        "beat": 1,
        "duration": 1.5,
        "chord": "E5",
        "strum": "D",
        "notes": [
          { "string": 6, "fret": 0, "finger": 0, "tech": "normal" },
          { "string": 5, "fret": 2, "finger": 1, "tech": "normal" }
        ]
      }
    ],
    "standard": [],
    "full": []
  }
}
```

* Convención de cuerdas: `1` = primera cuerda (`e` aguda), `6` = sexta cuerda (`E` grave).
* Valores válidos de `tech`: `"normal"`, `"pm"`, `"ho"`, `"po"`, `"slide_up"`, `"slide_down"`, `"bend_half"`, `"bend_full"`, `"vibrato"`, `"harmonic"`, `"pinch"`, `"tap"`, `"ghost"`, `"mute"`.
* Si una capa (`standard` o `full`) está vacía, el motor realiza fallback automático a la capa inmediatamente inferior disponible.

### B. `fretboard_json` (Ejercicios Interactivos de Lecciones)

```json
{
  "version": 1,
  "mode": "riff",
  "time_signature": "4/4",
  "pass_accuracy_pct": 80,
  "required_clean_loops": 2,
  "scale_overlay": {
    "root": "A",
    "type": "minor_pentatonic",
    "box": 1
  },
  "events": [
    {
      "bar": 1,
      "beat": 1,
      "duration": 1,
      "chord": null,
      "notes": [{ "string": 6, "fret": 5, "finger": 1, "tech": "normal" }]
    }
  ]
}
```

### C. `tone_preset_json` (Compatible 100% con `seed_songs.sql`)

* Campos mínimos presentes en `seed_songs.sql`: `amp` (`"clean" | "crunch" | "overdrive" | "fuzz" | "high_gain"`), `pickup` (`"neck" | "middle" | "bridge" | "neck_middle" | "bridge_middle"`), `reverb` (`0–100`).
* Campos opcionales con valores por defecto derivados según `amp`: `gain` (`0–100`), `bass` (`0–100`), `mid` (`0–100`), `treble` (`0–100`), `delay_ms` (`0–600`), `delay_mix` (`0–100`), `chorus` (`0–100`), `tips_es` (`string`).

### D. `stems_json`

```json
{
  "mode": "synth",
  "duration_sec": 180,
  "tracks": {
    "guitar": { "url": null, "gain": 1.0 },
    "drums": { "url": null, "gain": 0.9 },
    "bass": { "url": null, "gain": 0.85 },
    "other": { "url": null, "gain": 0.7 }
  }
}
```

---

## 5. Directrices Técnicas: Arquitectura, Base de Datos y API

### A. Estructura de Directorios del Proyecto

```text
guitarra3/
├── docker-compose.yml               # php:8.2-apache + mysql:8.0 (SIN contenedor Node)
├── .env.example                     # Credenciales DB, clave HMAC sesiones y Replicate opcional
├── docker/
│   └── php/
│       └── Dockerfile               # PHP 8.2 Apache + pdo_mysql, mbstring, fileinfo, mod_rewrite
├── sql/
│   ├── 01_schema.sql                # DDL completo MySQL 8.0 (UTF8MB4)
│   ├── 02_seed_songs.sql            # Copia/enlace de seed_songs.sql (200 canciones)
│   ├── 03_seed_curriculum.sql       # 6 módulos + 42 lecciones + mapeo lesson_unlocked_songs
│   └── 04_seed_song_charts.sql      # sync_notes_json para temas insignia y catálogo
├── seed_songs.sql                   # Archivo original en raíz (mantener sincronizado)
├── SPEC.md                          # Este documento
├── tests/
│   ├── php/                         # Tests CLI PHP (API, auth, SM-2, validación SQL)
│   └── js/                          # Tests unitarios Vanilla JS (YIN, HPCP, scheduler, SM-2)
└── public_html/                     # Raíz web única (subida directa a hosting compartido)
    ├── .htaccess                    # Enrutado /api/*, paso de Authorization, SPA fallback, seguridad
    ├── index.html                   # App Shell HTML5 semántica
    ├── manifest.json                # PWA manifest
    ├── sw.js                        # Service Worker nativo (offline-first)
    ├── css/
    │   ├── tokens.css               # Paleta estudio oscuro, tipografía, espaciado, colores dedos
    │   ├── layout.css               # Shell, sidebar/topbar, landscape lock <768px portrait
    │   └── components.css           # Mástil, tablatura, mezclador, afinador, pedales, cards
    ├── js/
    │   ├── main.js                  # Bootstrap, router SPA hash/history, registro SW
    │   ├── config/
    │   │   ├── tunings.js           # 8 afinaciones + frecuencias MIDI + cálculo trastes/capo
    │   │   ├── chords.js            # Diccionario de acordes, digitaciones, pivotes y cromas
    │   │   └── tone_defaults.js     # Perfiles de ampli/EQ para synth y ficha visual
    │   ├── audio/
    │   │   ├── audio_engine.js      # AudioContext único, lookahead scheduler, clock sincronizado
    │   │   ├── synth_guitar.js      # Karplus-Strong + cadena amp/reverb/delay Web Audio
    │   │   ├── synth_rhythm.js      # Batería y bajo Web Audio + metrónomo/count-in
    │   │   ├── stems_mixer.js       # Control de 4 pistas, Mute Guitar, Solo/Mute
    │   │   └── worklet_timeshift.js # AudioWorklet WSOLA/OLA + pitch-shift para MP3 reales
    │   ├── dsp/
    │   │   ├── mic_input.js         # Gestión getUserMedia, calibración de ruido/latencia
    │   │   ├── pitch_yin.js         # Detector monofónico YIN + corrección de octava
    │   │   ├── chord_hpcp.js        # Detector polifónico Chromagrama/HPCP + onset detector
    │   │   └── mp3_local_analyzer.js# Fallback DSP en navegador para importar MP3 sin API externa
    │   ├── ui/
    │   │   ├── fretboard_view.js    # Mástil SVG/Canvas 22-24 trastes, ghost notes, zurdos, capo
    │   │   ├── tablature_view.js    # Tablatura deslizante sincronizada via rAF
    │   │   ├── tuner_modal.js       # Afinador cromático global
    │   │   ├── player_view.js       # Reproductor, Riff Repeater A-B, Wait Mode, mezclador, tono
    │   │   ├── academy_view.js      # Mapa de 6 módulos, 42 lecciones, lección interactiva
    │   │   ├── songs_view.js        # Catálogo filtrable de 200+ canciones
    │   │   ├── changes_view.js      # Entrenador de cambios en 1 minuto + gráfica SVG
    │   │   ├── routine_view.js      # Generador de rutinas diarias (20/30/50%) + cronómetro
    │   │   ├── mp3_import_view.js   # Importador MP3 + estado trabajos asíncronos
    │   │   └── dashboard_view.js    # Estadísticas, XP, racha, cola SRS, perfil/auth
    │   └── store/
    │       ├── api_client.js        # Cliente fetch + detección automática de backend
    │       ├── local_store.js       # Fallback IndexedDB/localStorage + seed embebido
    │       └── srs_engine.js        # Algoritmo SM-2 compartido y cálculo XP/nivel
    └── api/
        ├── index.php                # Front controller REST + router explícito (PHP 8.2 puro)
        ├── config.php               # Carga .env / constantes DB + secretos (bloqueado vía .htaccess)
        ├── db.php                   # Singleton PDO MySQL 8 con prepared statements
        ├── auth.php                 # Registro, login, sesiones/tokens HMAC, CSRF
        ├── controllers/
        │   ├── CurriculumController.php
        │   ├── SongsController.php
        │   ├── ProgressController.php
        │   ├── RoutineSrsController.php
        │   ├── ChordChangesController.php
        │   └── Mp3JobsController.php
        └── storage/
            ├── .htaccess            # Deny from all (no ejecutar ni servir uploads directamente)
            └── uploads/             # MP3 temporales validados
```

### B. Entorno Docker Local (`docker-compose.yml`)

* **`web` (`php:8.2-apache`):**
  * Extensiones activadas: `pdo_mysql`, `mbstring`, `fileinfo`.
  * Módulo Apache `rewrite` y `headers` habilitados (`AllowOverride All`).
  * Monta `./public_html` directamente en `/var/www/html` (sin paso de build Node.js).
* **`database` (`mysql:8.0`):**
  * `character-set-server=utf8mb4`, `collation-server=utf8mb4_unicode_ci`.
  * Healthcheck con `mysqladmin ping`.
  * Volumen persistente + ejecución automática de `01_schema.sql`, `02_seed_songs.sql`, `03_seed_curriculum.sql`, `04_seed_song_charts.sql` en `/docker-entrypoint-initdb.d/`.

### C. Esquema de Base de Datos (MySQL 8.0)

> **Regla crítica de compatibilidad:** `seed_songs.sql` inserta únicamente `(title, artist, genre, difficulty_level, bpm, tuning, capo_fret, is_custom, tone_preset_json)`. Por tanto, el resto de columnas de `songs` (`owner_user_id`, `time_signature`, `stems_json`, `sync_notes_json`, `created_at`) **deben aceptar `NULL` o tener `DEFAULT` explícito**.

1. **`users`**
   * `id` (`INT UNSIGNED AUTO_INCREMENT PK`), `email` (`VARCHAR(190) UNIQUE NOT NULL`), `display_name` (`VARCHAR(80) NOT NULL`), `password_hash` (`VARCHAR(255) NOT NULL`), `level` (`SMALLINT UNSIGNED DEFAULT 0`), `xp` (`INT UNSIGNED DEFAULT 0`), `streak_days` (`INT UNSIGNED DEFAULT 0`), `last_practice_date` (`DATE NULL`), `left_handed_mode` (`TINYINT(1) DEFAULT 0`), `daily_goal_minutes` (`SMALLINT UNSIGNED DEFAULT 20`), `preferred_tuning` (`VARCHAR(32) DEFAULT 'Standard E'`), `tuner_a4_hz` (`DECIMAL(5,1) DEFAULT 440.0`), `wait_tolerance_cents` (`TINYINT UNSIGNED DEFAULT 35`), `audio_latency_ms` (`SMALLINT DEFAULT 0`), `free_explore_mode` (`TINYINT(1) DEFAULT 0`), `created_at` (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP`), `updated_at` (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`).
2. **`user_tokens`**
   * `id` (`BIGINT UNSIGNED AUTO_INCREMENT PK`), `user_id` (`INT UNSIGNED NOT NULL FK -> users.id ON DELETE CASCADE`), `token_hash` (`CHAR(64) UNIQUE NOT NULL`), `expires_at` (`DATETIME NOT NULL`), `created_at` (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP`).
3. **`modules`**
   * `id` (`INT UNSIGNED AUTO_INCREMENT PK`), `order_index` (`TINYINT UNSIGNED UNIQUE NOT NULL`), `slug` (`VARCHAR(64) UNIQUE NOT NULL`), `title` (`VARCHAR(160) NOT NULL`), `level` (`TINYINT UNSIGNED NOT NULL`), `description` (`TEXT NOT NULL`), `badge_name` (`VARCHAR(80) NOT NULL`).
4. **`lessons`**
   * `id` (`INT UNSIGNED AUTO_INCREMENT PK`), `module_id` (`INT UNSIGNED NOT NULL FK -> modules.id ON DELETE CASCADE`), `order_index` (`SMALLINT UNSIGNED UNIQUE NOT NULL`), `slug` (`VARCHAR(96) UNIQUE NOT NULL`), `title` (`VARCHAR(180) NOT NULL`), `theory_md` (`MEDIUMTEXT NOT NULL`), `fretboard_json` (`JSON NOT NULL`), `bpm_default` (`SMALLINT UNSIGNED DEFAULT 80`), `tone_preset_json` (`JSON NOT NULL`), `estimated_minutes` (`TINYINT UNSIGNED DEFAULT 10`).
5. **`songs`**
   * `id` (`INT UNSIGNED AUTO_INCREMENT PK`), `title` (`VARCHAR(180) NOT NULL`), `artist` (`VARCHAR(150) NOT NULL`), `genre` (`ENUM('rock','indie_uk','indie_es','custom') NOT NULL DEFAULT 'rock'`), `difficulty_level` (`TINYINT UNSIGNED NOT NULL DEFAULT 0`), `bpm` (`SMALLINT UNSIGNED NOT NULL DEFAULT 120`), `time_signature` (`VARCHAR(12) NOT NULL DEFAULT '4/4'`), `tuning` (`VARCHAR(32) NOT NULL DEFAULT 'Standard E'`), `capo_fret` (`TINYINT UNSIGNED NOT NULL DEFAULT 0`), `is_custom` (`TINYINT(1) NOT NULL DEFAULT 0`), `owner_user_id` (`INT UNSIGNED NULL FK -> users.id ON DELETE CASCADE`), `stems_json` (`JSON NULL`), `sync_notes_json` (`JSON NULL`), `tone_preset_json` (`JSON NULL`), `created_at` (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP`).
   * Índices: `idx_songs_level_genre (difficulty_level, genre)`, `idx_songs_owner (is_custom, owner_user_id)`, `idx_songs_tuning (tuning)`, `FULLTEXT idx_songs_search (title, artist)`.
6. **`lesson_unlocked_songs`**
   * `lesson_id` (`INT UNSIGNED NOT NULL FK -> lessons.id ON DELETE CASCADE`), `song_id` (`INT UNSIGNED NOT NULL FK -> songs.id ON DELETE CASCADE`), `PRIMARY KEY (lesson_id, song_id)`.
7. **`user_lesson_progress`**
   * `user_id` (`INT UNSIGNED NOT NULL FK -> users.id ON DELETE CASCADE`), `lesson_id` (`INT UNSIGNED NOT NULL FK -> lessons.id ON DELETE CASCADE`), `status` (`ENUM('locked','available','in_progress','completed','mastered') NOT NULL DEFAULT 'available'`), `best_accuracy` (`DECIMAL(5,2) NOT NULL DEFAULT 0.00`), `attempts_count` (`INT UNSIGNED NOT NULL DEFAULT 0`), `last_practiced_at` (`DATETIME NULL`), `next_review_at` (`DATETIME NULL`), `PRIMARY KEY (user_id, lesson_id)`.
8. **`user_song_mastery`**
   * `user_id` (`INT UNSIGNED NOT NULL FK -> users.id ON DELETE CASCADE`), `song_id` (`INT UNSIGNED NOT NULL FK -> songs.id ON DELETE CASCADE`), `max_speed_pct` (`SMALLINT UNSIGNED NOT NULL DEFAULT 0`), `best_accuracy_pct` (`DECIMAL(5,2) NOT NULL DEFAULT 0.00`), `current_tier` (`ENUM('basic','standard','full') NOT NULL DEFAULT 'standard'`), `practice_seconds` (`INT UNSIGNED NOT NULL DEFAULT 0`), `saved_loops_json` (`JSON NULL`), `weak_bars_json` (`JSON NULL`), `is_favorite` (`TINYINT(1) NOT NULL DEFAULT 0`), `last_played_at` (`DATETIME NULL`), `PRIMARY KEY (user_id, song_id)`.
9. **`chord_change_records`**
   * `id` (`BIGINT UNSIGNED AUTO_INCREMENT PK`), `user_id` (`INT UNSIGNED NOT NULL FK -> users.id ON DELETE CASCADE`), `chord_a` (`VARCHAR(24) NOT NULL`), `chord_b` (`VARCHAR(24) NOT NULL`), `changes_per_minute` (`SMALLINT UNSIGNED NOT NULL`), `detection_mode` (`ENUM('mic','manual') NOT NULL DEFAULT 'manual'`), `recorded_at` (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP`).
   * Índice: `idx_chord_pair_user (user_id, chord_a, chord_b, recorded_at)`.
10. **`practice_sessions`**
    * `id` (`BIGINT UNSIGNED AUTO_INCREMENT PK`), `user_id` (`INT UNSIGNED NOT NULL FK -> users.id ON DELETE CASCADE`), `session_date` (`DATE NOT NULL`), `duration_seconds` (`INT UNSIGNED NOT NULL`), `xp_earned` (`INT UNSIGNED NOT NULL`), `routine_config_json` (`JSON NULL`), `completed_blocks_json` (`JSON NULL`), `created_at` (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP`).
    * Índice: `idx_sessions_user_date (user_id, session_date)`.
11. **`srs_review_items`**
    * `id` (`BIGINT UNSIGNED AUTO_INCREMENT PK`), `user_id` (`INT UNSIGNED NOT NULL FK -> users.id ON DELETE CASCADE`), `item_type` (`ENUM('lesson','song_bar','chord_change') NOT NULL`), `item_ref` (`VARCHAR(120) NOT NULL`), `label` (`VARCHAR(180) NOT NULL`), `ease_factor` (`DECIMAL(4,2) NOT NULL DEFAULT 2.50`), `interval_days` (`SMALLINT UNSIGNED NOT NULL DEFAULT 1`), `repetitions` (`SMALLINT UNSIGNED NOT NULL DEFAULT 0`), `last_score` (`DECIMAL(5,2) NOT NULL DEFAULT 0.00`), `next_review_at` (`DATETIME NOT NULL`), `updated_at` (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`).
    * Clave única: `uq_srs_user_item (user_id, item_type, item_ref)`, índice `idx_srs_due (user_id, next_review_at)`.
12. **`mp3_jobs`**
    * `id` (`BIGINT UNSIGNED AUTO_INCREMENT PK`), `user_id` (`INT UNSIGNED NOT NULL FK -> users.id ON DELETE CASCADE`), `song_id` (`INT UNSIGNED NULL FK -> songs.id ON DELETE SET NULL`), `title` (`VARCHAR(180) NOT NULL`), `artist` (`VARCHAR(150) NOT NULL DEFAULT 'Importación Personal'`), `original_file` (`VARCHAR(255) NOT NULL`), `provider` (`ENUM('replicate','local_browser') NOT NULL DEFAULT 'replicate'`), `status` (`ENUM('queued','processing','completed','failed') NOT NULL DEFAULT 'queued'`), `progress_pct` (`TINYINT UNSIGNED NOT NULL DEFAULT 0`), `external_provider_id` (`VARCHAR(128) NULL`), `result_stems_json` (`JSON NULL`), `error_message` (`TEXT NULL`), `created_at` (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP`), `updated_at` (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`).

### D. Contrato de Endpoints REST (`/api/*`)

* **`GET /api/health`**: Estado del servicio y conectividad MySQL.
* **Autenticación y Perfil:**
  * `POST /api/auth/register` (`email`, `password`, `display_name`) -> token + usuario.
  * `POST /api/auth/login` (`email`, `password`) -> token + usuario.
  * `POST /api/auth/logout` -> revoca token activo.
  * `GET /api/auth/me` -> perfil completo + resumen XP/racha.
  * `PATCH /api/auth/profile` -> actualiza `left_handed_mode`, `daily_goal_minutes`, `preferred_tuning`, `tuner_a4_hz`, `wait_tolerance_cents`, `audio_latency_ms`, `free_explore_mode`.
* **Currículo:**
  * `GET /api/curriculum` -> 6 módulos + 42 lecciones + estado por usuario.
  * `GET /api/lessons/{id}` -> detalle completo (`theory_md`, `fretboard_json`, `tone_preset_json`, canciones desbloqueadas).
  * `POST /api/lessons/{id}/progress` (`accuracy`, `duration_seconds`, `weak_spots[]`) -> actualiza progreso, XP, SRS y desbloquea siguiente lección/canciones.
* **Canciones:**
  * `GET /api/songs` -> filtros (`level`, `genre`, `tuning`, `q`, `custom_only`, `unlocked_only`, `page`, `limit`).
  * `GET /api/songs/{id}` -> detalle completo con `sync_notes_json`, `stems_json`, `tone_preset_json` y progreso `user_song_mastery`.
  * `POST /api/songs` -> crea/guarda canción personalizada (`is_custom = 1`).
  * `POST /api/songs/{id}/mastery` (`max_speed_pct`, `accuracy_pct`, `tier`, `practice_seconds`, `saved_loops_json`, `weak_bars[]`, `is_favorite`) -> persiste avance, XP y genera ítems SRS si hubo compases débiles.
* **Entrenamiento, Rutinas y SRS:**
  * `GET /api/chord-changes?chord_a=&chord_b=` -> historial + récord personal.
  * `POST /api/chord-changes` (`chord_a`, `chord_b`, `changes_per_minute`, `detection_mode`) -> guarda intento, actualiza SRS si `<30` cambios/min.
  * `GET /api/routine/generate?minutes=20&genre=all` -> devuelve plan 20%/30%/50% con ejercicios reales y cola SRS vencida.
  * `POST /api/practice-sessions` -> registra sesión completada, XP y racha diaria.
  * `GET /api/srs/due` -> lista de repasos pendientes.
  * `POST /api/srs/review` (`item_id`, `score_pct`) -> recalcula intervalo SM-2.
  * `GET /api/stats/dashboard` -> métricas globales, historial 14 días, medallas.
* **Importador MP3 y Streams:**
  * `POST /api/mp3-jobs` (`multipart/form-data`: audio + `title` + `artist`) -> valida tamaño/MIME, crea job y despacha proveedor o marca procesado local.
  * `GET /api/mp3-jobs` / `GET /api/mp3-jobs/{id}` -> consulta estado (con polling automático al proveedor externo si aplica).
  * `POST /api/webhooks/mp3` -> receptor firmado con HMAC-SHA256.
  * `GET /api/media/stems/{job_id}/{stem}` -> sirve audio autorizado comprobando propiedad `user_id` (nunca exposición directa del directorio `storage/uploads/`).

---

## 6. Requisitos Críticos de Audio, Rendimiento, Seguridad y Despliegue

### A. Sincronización Audio-Visual (`< 15 ms` latencia de reloj)

* **Prohibido usar `setInterval` para desplazar el mástil o la tablatura.**
* **Arquitectura de reloj único:**
  1. Un *Lookahead Scheduler* ligero agenda eventos de audio futuros (`+100 ms` de adelanto) directamente sobre el reloj hardware `audioCtx.currentTime`.
  2. El bucle visual `requestAnimationFrame` lee continuamente `audioCtx.currentTime - playbackStartTime - userLatencyOffsetSec` para calcular la posición exacta en *beats* de la tablatura, el mástil y los anillos fantasma (`1.0s` antes del golpe).
  3. En *Wait Mode*, al superar un evento pendiente sin validación, el reloj virtual se congela en `eventTime` y las pistas se silencian suavemente (`gain.setTargetAtTime(0, ...)`), reanudando sin saltos al detectar la nota o acorde correcto.

### B. Responsividad Multidispositivo y Accesibilidad Móvil

* En pantallas móviles verticales (`@media (max-width: 767px) and (orientation: portrait)`), al abrir el Reproductor de Canciones o el Mástil Interactivo de Lección, se muestra un aviso elegante sugiriendo rotar a **horizontal (*landscape*)** para aprovechar el 100% de ancho de los 22 trastes.
* **No debe bloquear permanentemente** a usuarios en modo paisaje con pantalla estrecha (`< 768px` en `landscape`) ni impedir accesibilidad: incluye un botón secundario *"Continuar en vista compacta vertical"* que habilita desplazamiento horizontal por zona de trastes activa.

### C. Despliegue en Hosting Compartido y `.htaccess`

El archivo `public_html/.htaccess` debe resolver simultáneamente:
1. **Preservación de cabecera `Authorization`:** `RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]` (imprescindible en hosting Apache + PHP-FPM/CGI).
2. **Enrutado API:** Toda petición a `/api/...` (que no sea archivo estático existente) se enruta a `api/index.php`.
3. **SPA Fallback:** Toda ruta que no corresponda a archivo/directorio real ni comience por `/api/` devuelve `index.html`.
4. **Compatibilidad con subdirectorio:** Uso de rutas relativas / detección dinámica de `BASE_PATH` en JS y PHP para poder desplegar tanto en `https://midominio.com/` como en `https://midominio.com/guitarra/`.
5. **Protección de archivos sensibles:** Denegar acceso HTTP a `.env`, `*.sql`, `api/config.php` y `api/storage/*`.

---

## 7. Plan de Verificación y Criterios de Aceptación Previos al Cierre

Antes de dar por terminada la construcción definitiva de la plataforma se verificará:
1. **Validación SQL limpia:** Importación desde cero de `01_schema.sql` + `02_seed_songs.sql` + `03_seed_curriculum.sql` + `04_seed_song_charts.sql` en MySQL 8.0 sin errores, con exactamente 200 canciones, 6 módulos y 42 lecciones.
2. **Verificación de Cero Dependencias Frontend:** Apertura y ejecución completa en navegador sirviendo `public_html/` sin Node.js, sin compilación y sin errores en consola (incluyendo modo offline/estático sin PHP).
3. **Tests automatizados DSP y Negocio:**
   * Pruebas unitarias JS de algoritmo **YIN** (frecuencias reales de las 6 cuerdas desde `C2` hasta `E5`), **Chromagrama HPCP** (reconocimiento de `Em`, `G`, `C`, `D`, `F`, `Bm`, `E5`) y algoritmo **SM-2**.
   * Pruebas PHP CLI de autenticación, filtros de catálogo, guardado de maestría/bucles, generación de rutina 20/30/50% y seguridad de subida MP3.
4. **Auditoría end-to-end en navegador:** Comprobación visual en escritorio y móvil (portrait/landscape), modo zurdos, afinador con las 8 afinaciones, Riff Repeater A-B, Wait Mode con simulador, cambios en 1 minuto y mezclador de 4 stems con `Mute Guitar`.
