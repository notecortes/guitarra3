#!/usr/bin/env python3
"""
Generador reproducible del currículo modular v4 (Fase 1) para GuitarLab Studio:
- 9 módulos independientes en public_html/js/store/curriculum/mod_00.js .. mod_08.js
- Agregador public_html/js/store/curriculum/index.js (SEED_MODULES = 9, SEED_LESSONS = 72)
- Re-exportador compatible public_html/js/store/catalog_seed.js (SEED_MODULES, SEED_LESSONS, SEED_UNLOCK_MAP, SEED_SONGS)
- Script SQL actualizado sql/03_seed_curriculum.sql para paridad total con PHP/MySQL
"""

import json
import os
import re
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SONGS_SQL = os.path.join(ROOT, "sql", "02_seed_songs.sql")
ROOT_SONGS_SQL = os.path.join(ROOT, "seed_songs.sql")
CURR_SQL = os.path.join(ROOT, "sql", "03_seed_curriculum.sql")
CURR_DIR = os.path.join(ROOT, "public_html", "js", "store", "curriculum")
CATALOG_JS = os.path.join(ROOT, "public_html", "js", "store", "catalog_seed.js")

MODULES = [
    {
        "id": 1,
        "order_index": 1,
        "slug": "mod-00-primer-contacto-electrico",
        "level": 0,
        "title": "Módulo 0: Primer Contacto Eléctrico",
        "description": "Anatomía de la guitarra eléctrica, postura sin tensión, púa a 45°, afinación, lectura de TAB desde cero y primeros riffs en 1 cuerda.",
        "badge_name": "Primer Contacto Eléctrico",
    },
    {
        "id": 2,
        "order_index": 2,
        "slug": "mod-01-primeros-acordes-sin-sufrir",
        "level": 1,
        "title": "Módulo 1: Primeros Acordes y Cambios Sin Sufrir",
        "description": "Acordes abiertos esenciales (Em, Am, E, A, D, C, G), dedos pivote fijos, método Air Changes y cambios fluidos en 1 minuto.",
        "badge_name": "Cambios Sin Sufrir",
    },
    {
        "id": 3,
        "order_index": 3,
        "slug": "mod-02-mano-pendulo-ritmo-indie",
        "level": 2,
        "title": "Módulo 2: Mano Péndulo, Ritmo Indie y Acordes Esenciales",
        "description": "Reloj continuo de mano derecha, golpes fantasma en el aire, patrón universal Indie-Rock, anclas Britpop y dinámicas estrofa/estribillo.",
        "badge_name": "Motor Rítmico Indie",
    },
    {
        "id": 4,
        "order_index": 4,
        "slug": "mod-03-rock-power-chords-palm-mute",
        "level": 3,
        "title": "Módulo 3: Guitarra Eléctrica Rock: Power Chords y Palm Mute",
        "description": "Acordes de quinta abiertos y móviles en cuerdas 6 y 5, control de ruido en distorsión, palm mute percusivo y afinación Drop D.",
        "badge_name": "Riff Master Rock",
    },
    {
        "id": 5,
        "order_index": 5,
        "slug": "mod-04-puente-anti-cejilla",
        "level": 4,
        "title": "Módulo 4: El Puente Anti-Cejilla",
        "description": "Escalera progresiva sin frustración: Fmaj7 abierto, Mini-F y Mini-Bm en 4 cuerdas, palanca de brazo y cejillas completas F, Bm, F#m y Bb.",
        "badge_name": "Domador de Cejillas",
    },
    {
        "id": 6,
        "order_index": 6,
        "slug": "mod-05-sonido-indie-moderno",
        "level": 5,
        "title": "Módulo 5: Sonido Indie Moderno: Arpegios, Tríadas y Groove",
        "description": "Arpegios atmosféricos con reverb, colores sus2/sus4/add9, tríadas agudas en cuerdas 1-2-3, groove disco-indie 4x4, octavas y Capo.",
        "badge_name": "Arquitecto Indie",
    },
    {
        "id": 7,
        "order_index": 7,
        "slug": "mod-06-primeros-solos-pentatonica",
        "level": 6,
        "title": "Módulo 6: Primeros Solos: Pentatónica y Expresión",
        "description": "Pentatónica menor Caja 1, secuencias melódicas, hammer-ons, pull-offs, slides, bends afinados con 3 dedos, vibrato vocal y fraseo.",
        "badge_name": "Solista Expresivo",
    },
    {
        "id": 8,
        "order_index": 8,
        "slug": "mod-07-navegacion-mastil-intermedio",
        "level": 7,
        "title": "Módulo 7: Navegación del Mástil y Técnicas Intermedias",
        "description": "Conexión horizontal Cajas 1-2, pentatónica mayor, notas objetivo sobre acordes, double stops, escala menor natural, hybrid picking y armónicos.",
        "badge_name": "Navegante del Mástil",
    },
    {
        "id": 9,
        "order_index": 9,
        "slug": "mod-08-dominio-electrico-avanzado",
        "level": 8,
        "title": "Módulo 8: Dominio Eléctrico y Repertorio Avanzado",
        "description": "Compases 6/8 y 7/8 (2+2+3), colores modales Dórico/Mixolidio, legato 3 notas por cuerda, tapping melódico, riff+fill y solo completo.",
        "badge_name": "Dominio Eléctrico",
    },
]

# Tuplas de las 72 clases (8 por módulo):
# (id, mod_id, slug, title, duration_min, diff_tag, bpm, objective,
#  trick_title, trick_method, trick_body, pivots, strum, tone)
LESSONS_RAW = [
    # ==================== MÓDULO 0 (Clases 1–8) ====================
    (1, 1, "anatomia-postura-sin-tension", "Anatomía de tu Eléctrica y Postura Cero Tensión", 15, "Cero absoluto", 68,
     "Conocer cada pieza de tu guitarra eléctrica, sentarte con el mástil ligeramente inclinado hacia arriba y pulsar la 6ª cuerda al aire sin tensión.",
     "El mástil mira ligeramente hacia tu hombro, nunca hacia el suelo", "JustinGuitar / Fender Play",
     "Apoya la curva inferior de la guitarra en tu muslo derecho (o izquierdo con correa ajustada), inclina el clavijero unos 20° hacia arriba y deja caer los hombros antes de tocar.",
     [], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "clean", "pickup": "neck", "reverb": 20}),
    (2, 1, "agarre-pua-45-cuerdas-aire", "Cómo Sujetar la Púa a 45° y Ataque en Cuerdas al Aire", 15, "Cero absoluto", 70,
     "Sujetar la púa dejando asomar solo 3-4 mm e inclinarla 45° para atacar cuerdas al aire con sonido redondo y constante.",
     "Solo 3 milímetros de punta e inclinación de 45°", "JustinGuitar / Chachi Guitar",
     "Cierra el dedo índice en curva, apoya la púa encima y cierra el pulgar formando una cruz. Inclínala ligeramente hacia el suelo (45°) para que acaricie la cuerda sin engancharse.",
     [], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "clean", "pickup": "neck", "reverb": 20}),
    (3, 1, "afinacion-6-cuerdas-oido", "Tus 6 Cuerdas (E-A-D-G-B-e) y Primera Afinación Guiada", 15, "Cero absoluto", 72,
     "Distinguir el orden de las 6 cuerdas (de la 1ª fina abajo a la 6ª gruesa arriba) y dejarlas afinadas en verde con el afinador integrado.",
     "Afina siempre subiendo hacia la nota, nunca aflojando de golpe", "Fender Play",
     "Recuerda que se cuentan de abajo hacia arriba: 1ª es la más fina y 6ª la más gruesa. Si te pasas de agudo al afinar, baja un poco por debajo de la nota y sube suave hasta el centro verde.",
     [], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "clean", "pickup": "middle", "reverb": 20}),
    (4, 1, "entender-tablatura-sin-solfeo", "Cómo Leer Tablatura (TAB) desde Cero sin Saber Solfeo", 18, "Cero absoluto", 74,
     "Interpretar al instante las 6 líneas y números de la tablatura diferenciando cuerda al aire (0) y número de traste.",
     "La línea de abajo del dibujo es tu cuerda de arriba (6ª gruesa)", "JustinGuitar / Fender Play",
     "Imagina que pones la guitarra tumbada sobre tus rodillas mirando hacia ti: la cuerda más gruesa (6ª) queda abajo en el dibujo. El número indica el traste; 0 significa no pisar nada.",
     [], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "clean", "pickup": "neck", "reverb": 22}),
    (5, 1, "mano-izquierda-junto-varilla", "Mano Izquierda: Pisar Pegado a la Varilla sin Dolor", 18, "Cero absoluto", 76,
     "Pisar trastes 1, 2 y 3 con la punta de los dedos justo detrás de la varilla metálica consiguiendo notas claras con la mitad de fuerza.",
     "Pisa en el 'balcón' del traste (pegado al metal derecho)", "JustinGuitar",
     "No pises en mitad de la madera: coloca la yema a 1-2 mm a la izquierda de la barrita metálica del traste y deja el pulgar apoyado detrás de la mitad del mástil, nunca asomando tenso.",
     [], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "clean", "pickup": "neck", "reverb": 25}),
    (6, 1, "primer-riff-1-cuerda-pulso", "Tu Primer Riff Rock en 1 Cuerda (Estilo Seven Nation Army)", 20, "Cero absoluto", 82,
     "Tocar un himno real de rock usando solo la 5ª cuerda y tu dedo índice en sincronía con el bombo de la batería.",
     "Tus ojos viajan al traste destino medio segundo antes que tu mano", "Fender Play / Chachi Guitar",
     "En los saltos por una misma cuerda (traste 7 al 10, luego 5, 3 y 2), clava la vista en el traste al que vas antes de mover el brazo: tu mano aterrizará sola sin pasarse.",
     [], ["D", "-", "D", "-", "D", "U", "D", "-"], {"amp": "fuzz", "pickup": "bridge", "reverb": 15}),
    (7, 1, "cruce-cuerdas-graves-6-y-5", "Saltar entre 6ª y 5ª Cuerda sin Mirar la Mano Derecha", 18, "Cero absoluto", 80,
     "Pasar con seguridad de la 6ª a la 5ª cuerda usando un punto de referencia suave en el puente sin bajar la cabeza a la púa.",
     "Apoya suavemente el meñique o borde de muñeca cerca del puente", "Pickup Music / Fender Play",
     "Si tu mano derecha flota en el aire sin referencia, fallarás de cuerda. Roza ligeramente la madera o el borde del puente para que tu muñeca memorice la distancia de 1 centímetro entre cuerdas.",
     [], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "crunch", "pickup": "bridge", "reverb": 20}),
    (8, 1, "primera-cancion-1-cuerda-banda", "Reto Módulo 0: Tu Primera Melodía Completa con Batería y Bajo", 20, "Cero absoluto", 84,
     "Completar 4 compases musicales combinando cuerdas 6 y 5 en las 3 fases de velocidad hasta tocar solo con la banda.",
     "Si fallas una nota, prohibido parar: engancha el siguiente golpe de batería", "JustinGuitar",
     "En música real el tren nunca se detiene por una nota dudosa. Escucha la caja de la batería en los tiempos 2 y 4 y sigue adelante aunque un traste suene imperfecto.",
     [], ["D", "-", "D", "U", "D", "-", "D", "-"], {"amp": "crunch", "pickup": "bridge", "reverb": 20}),

    # ==================== MÓDULO 1 (Clases 9–16) ====================
    (9, 2, "primer-acorde-em-dos-dedos", "Tu Primer Acorde Real: Mi Menor (Em) con 2 Dedos", 18, "Principiante", 74,
     "Hacer sonar las 6 cuerdas limpias del acorde Em arqueando los dedos 2 y 3 en forma de garra relajada.",
     "Prueba de limpieza cuerda por cuerda (Arpegio de control)", "JustinGuitar",
     "Coloca dedo 2 en 5ª cuerda traste 2 y dedo 3 justo debajo en 4ª cuerda traste 2. Antes de rasguear fuerte, toca las 6 cuerdas una a una para comprobar que tu barriga del dedo no tapa la 3ª cuerda.",
     [2, 3], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "clean", "pickup": "neck", "reverb": 28}),
    (10, 2, "acorde-am-movimiento-en-bloque", "La Menor (Am) y el Truco de Mover Dedos en Bloque", 18, "Principiante", 76,
     "Formar Am sin apagar la 1ª cuerda y cambiar entre Em y Am moviendo los dedos 2 y 3 pegados como una sola pieza.",
     "Pega con 'pegamento imaginario' los dedos 2 y 3", "JustinGuitar / Chachi Guitar",
     "Para ir de Em a Am no desarmes la mano: mantén los dedos 2 y 3 unidos, bájalos juntos una cuerda hacia el suelo y añade el dedo 1 en 2ª cuerda traste 1.",
     [2, 3], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "clean", "pickup": "neck", "reverb": 28}),
    (11, 2, "dedo-pivote-e-mayor-a-am", "Mi Mayor (E) y Tu Primer Dedo Pivote Exacto", 18, "Principiante", 78,
     "Dominar el acorde luminoso de Mi Mayor (E) y alternar E ↔ Am manteniendo exactamente la misma figura geométrica.",
     "Misma foto exacta de mano, solo un piso más arriba o abajo", "JustinGuitar",
     "E y Am tienen exactamente el mismo dibujo triangular con los dedos 1, 2 y 3. Mueve los tres dedos sincronizados un piso arriba o abajo sin separarlos entre sí.",
     [1, 2, 3], ["D", "-", "D", "-", "D", "U", "D", "-"], {"amp": "clean", "pickup": "middle", "reverb": 25}),
    (12, 2, "la-mayor-a-compacto-dedo-guia", "La Mayor (A) y el Dedo Guía Deslizante desde E", 20, "Principiante", 80,
     "Agrupar 3 dedos cómodamente en el traste 2 para La Mayor (A) usando el dedo índice como riel deslizante desde E.",
     "El dedo 1 es un tren sobre su vía en la 3ª cuerda", "JustinGuitar",
     "Al cambiar entre E y A, NO levantes el dedo 1 de la 3ª cuerda: afloja la presión y deslízalo del traste 1 al traste 2 mientras los dedos 2 y 3 lo rodean.",
     [1], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "crunch", "pickup": "bridge", "reverb": 22}),
    (13, 2, "re-mayor-d-triangulo-agudo", "Re Mayor (D): Apuntar con la Púa Solo a 4 Cuerdas", 18, "Principiante", 80,
     "Tocar Re Mayor (D) brillante evitando golpear las cuerdas 6 y 5 gruesas y usando el dedo 1 como pivote con A y E.",
     "Apunta tu púa desde la mitad de las cuerdas hacia abajo", "Fender Play",
     "En el acorde D las cuerdas 6 y 5 suenan turbias si las golpeas. Apunta el golpe de púa desde la 4ª cuerda hacia las finas; si rozas la 5ª no pasa nada, pero esquiva siempre la 6ª.",
     [1], ["D", "-", "D", "-", "D", "U", "D", "-"], {"amp": "clean", "pickup": "middle", "reverb": 26}),
    (14, 2, "metodo-air-changes-1-minuto", "Cambios en 1 Minuto y Método Air Changes (D ↔ A ↔ E)", 20, "Principiante", 82,
     "Superar 25-30 cambios limpios por minuto formando el acorde completo en el aire antes de aterrizar sobre las cuerdas.",
     "Forma el dibujo en el aire en el pulso 3, aterriza en bloque en el 1", "JustinGuitar",
     "Si pones dedo 1, luego dedo 2 y luego dedo 3, siempre llegarás tarde. Practica levantar la mano 2 cm, armar la figura en el aire y bajar los tres dedos a la vez.",
     [1], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "crunch", "pickup": "middle", "reverb": 22}),
    (15, 2, "do-mayor-c-estiramiento-relajado", "Do Mayor (C) sin Trasteos: Arco de Dedos y Pivote Am ↔ C", 20, "Principiante", 82,
     "Abrir la mano en diagonal para Do Mayor (C) cambiando desde Am moviendo únicamente el dedo 3 (anular).",
     "De Am a C está PROHIBIDO levantar los dedos 1 y 2", "JustinGuitar / Chachi Guitar",
     "Mira el halo dorado del mástil: entre Am y C tus dedos 1 y 2 ya están en su sitio exacto. Déjalos clavados y mueve solo el dedo 3 al traste 3 de la 5ª cuerda.",
     [1, 2], ["D", "-", "D", "-", "D", "U", "D", "-"], {"amp": "clean", "pickup": "neck", "reverb": 28}),
    (16, 2, "sol-mayor-g-primera-progresion", "Sol Mayor (G) y Tu Primera Rueda Indie-Rock de 4 Acordes", 22, "Principiante", 84,
     "Enlazar G - D - Em - C (la rueda de cientos de himnos Indie y Rock) usando el dedo 3 como pivote entre G y D.",
     "Inclina ligeramente los nudillos hacia el clavijero en C y G", "Chachi Guitar / Fender Play",
     "Si tus dedos quedan rectos como columnas te costará llegar a la 6ª cuerda en G. Gira un poco la muñeca para que los nudillos queden paralelos al borde del mástil.",
     [3], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "clean", "pickup": "middle", "reverb": 28}),

    # ==================== MÓDULO 2 (Clases 17–24) ====================
    (17, 3, "reloj-mano-pendulo-negras-corcheas", "El Secreto de la Mano Péndulo: Nunca Parar la Muñeca", 18, "Principiante rítmico", 84,
     "Convertir tu mano derecha en un péndulo constante (abajo en números 1-2-3-4, arriba en los '&') sin tirones ni paradas.",
     "Tu brazo derecho es el metrónomo físico de toda la banda", "JustinGuitar / Pickup Music",
     "Baja siempre en los tiempos fuertes (1, 2, 3, 4) y sube siempre en las mitades ('y'). Si el ritmo tiene un hueco, tu mano hace exactamente el mismo viaje pero a 1 cm de las cuerdas.",
     [2, 3], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "clean", "pickup": "middle", "reverb": 25}),
    (18, 3, "golpes-fantasma-patron-universal", "Golpes Fantasma en el Aire y el Rasgueo Universal (D - D U - U D U)", 20, "Principiante rítmico", 88,
     "Dominar el patrón de rasgueo más usado en el Indie y Rock mundial siguiendo en vivo las flechas ↓ ↑ y (↓) en gris.",
     "El secreto está en el golpe fantasma '(↓)' del tiempo 3", "JustinGuitar / Chachi Guitar",
     "En 'Abajo - Abajo Arriba - (aire) Arriba Abajo Arriba', di en voz alta 'PA - PA-PA - (shh)-PA-PA-PA' mientras miras la barra Mano Péndulo iluminarse encima de la tablatura.",
     [3], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "clean", "pickup": "middle", "reverb": 28}),
    (19, 3, "re-menor-dm-emocion-indie", "Re Menor (Dm) y Cambios Fluidos Am ↔ Dm ↔ C", 18, "Principiante rítmico", 86,
     "Incorporar el acorde melancólico Dm sin tocar cuerdas graves sobrantes y enlazarlo con Am y C a ritmo constante.",
     "Usa el dedo 3 (o meñique) en traste 3 de 2ª cuerda con hueco para la 1ª", "JustinGuitar",
     "En Dm es muy común que el dedo de la 2ª cuerda roce y apague la 1ª cuerda. Levanta la muñeca izquierda 1 cm hacia delante para que la 1ª cuerda vibre libre.",
     [1], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "clean", "pickup": "neck", "reverb": 30}),
    (20, 3, "anclas-oasis-em7-cadd9-dsus4", "Acordes Britpop/Indie con Dedos 3 y 4 Fijos (Em7, Cadd9, G, Dsus4)", 20, "Principiante rítmico", 88,
     "Tocar el sonido himno estilo Oasis y Viva Suecia dejando clavados los dedos 3 y 4 en el traste 3 de las cuerdas 1 y 2.",
     "Doble ancla dorada: dedos 3 y 4 pegados durante toda la canción", "JustinGuitar / Chachi Guitar",
     "Coloca anular (3) en 2ª cuerda traste 3 y meñique (4) en 1ª cuerda traste 3 y NO los levantes jamás: moviendo solo índice y medio tienes Em7, G, Dsus4 y Cadd9.",
     [3, 4], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "clean", "pickup": "middle", "reverb": 32}),
    (21, 3, "acentos-caja-2-y-4-groove", "Acentuar los Golpes 2 y 4 con la Caja de la Batería", 18, "Principiante rítmico", 92,
     "Dar vida profesional a cualquier rasgueo tocando suaves los tiempos 1 y 3 (graves) y más brillantes los tiempos 2 y 4.",
     "No rasguees las 6 cuerdas igual en todos los golpes", "Pickup Music / Fender Play",
     "En los tiempos 1 y 3 acaricia solo las 2-3 cuerdas graves (imitando al bombo); en los tiempos 2 y 4 atraviesa las agudas con más energía (imitando la caja de la batería).",
     [3, 4], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "crunch", "pickup": "middle", "reverb": 25}),
    (22, 3, "cambiar-en-ultima-corchea-al-aire", "El Truco del Cambio en la Última Corchea al Aire ('&' del 4)", 20, "Principiante rítmico", 94,
     "Eliminar para siempre el micro-parón entre acordes aprovechando la última subida de púa para levantar la mano izquierda.",
     "Los profesionales sueltan el acorde medio tiempo antes del 1", "JustinGuitar",
     "En la última flecha '↑' del compás (el '&' del 4), levanta ya los dedos izquierdos aunque suenen cuerdas al aire un instante: al oído suena 100% natural y llegas sobrado al acorde nuevo en el 1.",
     [1, 2], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "clean", "pickup": "middle", "reverb": 26}),
    (23, 3, "dinamica-estrofa-suave-estribillo", "Dinámica Real: Estrofa Suave vs Estribillo Explosivo", 20, "Principiante rítmico", 96,
     "Crear contraste emocional entre una estrofa contenida y un estribillo grande usando solo la fuerza de tu mano derecha.",
     "Sujeta la púa floja en la estrofa y firme en el estribillo", "Chachi Guitar / Pickup Music",
     "En vez de cambiar 5 pedales, afloja un 30% la pinza pulgar-índice en la estrofa para que la púa ceda suave, y apriétala un poco más en el estribillo atacando cerca del puente.",
     [2, 3], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "crunch", "pickup": "bridge", "reverb": 25}),
    (24, 3, "reto-ritmico-indie-es-en", "Reto Módulo 2: Canción Rítmica Completa al 100% Solo Banda", 25, "Principiante rítmico", 100,
     "Sostener 4 compases completos de ritmo Mano Péndulo al 100% en modo Solo Banda sin perder el groove con bajo y batería.",
     "Activa el Entrenador Alterno (1 vuelta Guía / 1 vuelta Tú Solo)", "GuitarLab Pro Coach",
     "Usa la casilla 'Entrenador (1 Guía / 1 Solo Banda)': copia el balanceo exacto cuando suena la guitarra guía y mantén la muñeca idéntica cuando te quedas solo con batería y bajo.",
     [3], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "crunch", "pickup": "middle", "reverb": 25}),

    # ==================== MÓDULO 3 (Clases 25–32) ====================
    (25, 4, "power-chords-abiertos-e5-a5-d5", "Power Chords Abiertos (E5, A5, D5): Sonido Rock sin Ruido", 18, "Riff Rock", 94,
     "Tocar acordes de quinta potentes con distorsión atacando únicamente las 2 o 3 cuerdas activas de cada acorde.",
     "En distorsión, menos cuerdas significan el doble de potencia", "Fender Play / JustinGuitar",
     "Con overdrive, tocar 6 cuerdas suena sucio. Un Power Chord usa solo la nota raíz y su quinta (2 o 3 cuerdas graves): ataque corto y preciso de muñeca tipo AC/DC.",
     [1], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "crunch", "pickup": "bridge", "reverb": 15}),
    (26, 4, "muteo-cuerdas-agudas-indice", "Limpieza en Distorsión: Silenciar Cuerdas Sobrantes con el Índice", 18, "Riff Rock", 96,
     "Usar la barriga blanda del dedo índice como sordina natural para que las cuerdas finas 1, 2 y 3 jamás zumben por accidente.",
     "Pisa con la punta, silencia con la barriga del mismo dedo 1", "JustinGuitar / Chachi Guitar",
     "No arquees el dedo 1 como en los acordes abiertos: déjalo tumbado ligeramente sobre las cuerdas agudas (sin apretarlas contra el traste) para que queden mudas aunque la púa se escape.",
     [1], ["D", "-", "D", "U", "D", "-", "D", "-"], {"amp": "overdrive", "pickup": "bridge", "reverb": 15}),
    (27, 4, "power-chords-moviles-cuerda-6", "Power Chords Móviles con Raíz en 6ª Cuerda (F5, G5, A5)", 20, "Riff Rock", 100,
     "Mover una única forma fija (dedo 1 + dedo 3 dos trastes adelante) por toda la 6ª cuerda para tocar cualquier acorde de rock.",
     "Tus dedos viajan por 'raíles': afloja sin despegar del metal", "Fender Play",
     "De F5 (traste 1) a G5 (traste 3) y A5 (traste 5), mantén exactamente la distancia de 2 trastes entre dedo 1 y dedo 3; solo desliza sobre las cuerdas como un vagón sobre vías.",
     [1, 3], ["D", "-", "D", "U", "D", "-", "D", "U"], {"amp": "overdrive", "pickup": "bridge", "reverb": 15}),
    (28, 4, "power-chords-moviles-cuerda-5", "Power Chords con Raíz en 5ª Cuerda (B5, C5, D5) y Salto Vertical", 20, "Riff Rock", 102,
     "Dominar power chords en 5ª cuerda muteando a la vez la 6ª cuerda con la puntita superior del dedo índice.",
     "El 'tope de parachoques' del dedo 1 contra la 6ª cuerda", "JustinGuitar",
     "Cuando tocas C5 en 5ª cuerda (traste 3), sube tu dedo 1 un milímetro más hasta que su punta roce por debajo la 6ª cuerda gruesa: así la 6ª queda silenciada y puedes rasguear con energía.",
     [1, 3], ["D", "-", "D", "U", "D", "-", "D", "U"], {"amp": "overdrive", "pickup": "bridge", "reverb": 15}),
    (29, 4, "palm-mute-punto-dulce-puente", "Palm Mute desde Cero: Encontrar el Punto Dulce en el Puente", 20, "Riff Rock", 104,
     "Conseguir el clásico sonido 'chug-chug' percusivo apoyando el canto exterior de la palma derecha justo sobre las selletas.",
     "Desliza la palma milímetro a milímetro desde el puente hacia adelante", "Fender Play / Chachi Guitar",
     "Pon el filo de tu mano (lado del meñique) encima del metal del puente mientras das golpes abajo en 6ª cuerda: avanza 5 mm hacia el mástil hasta que suene grave y gordo, no muerto.",
     [1], ["D", "D", "D", "D", "D", "D", "D", "D"], {"amp": "overdrive", "pickup": "bridge", "reverb": 15}),
    (30, 4, "corcheas-pm-acentos-abiertos", "Riffs Punk/Indie: Alternar Palm Mute ('Chug') y Acordes Abiertos", 20, "Riff Rock", 112,
     "Combinar corcheas rápidas con Palm Mute y explosiones abiertas sin perder velocidad ni tensar el antebrazo.",
     "No levantes el brazo al abrir: solo despega 3 mm el canto de la mano", "Pickup Music",
     "Para alternar entre notas con 'PM' y notas abiertas, mantén la muñeca en el mismo sitio y bascula ligeramente la palma como una bisagra para liberar las cuerdas en los acentos.",
     [1, 3], ["D", "D", "D", "D", "D", "D", "D", "D"], {"amp": "overdrive", "pickup": "bridge", "reverb": 15}),
    (31, 4, "afinacion-drop-d-quintas-1-dedo", "Afinación Drop D: Riffs Potentes con 1 Solo Dedo", 20, "Riff Rock", 110,
     "Bajar la 6ª cuerda un tono hasta Re (Drop D) y ejecutar cambios instantáneos de power chord pisando 3 cuerdas con un solo dedo.",
     "Un dedo plano en el mismo traste = Power Chord completo", "Fender Play",
     "Abre el Afinador, selecciona 'Drop D' y baja la 6ª cuerda hasta D2. Ahora basta con apoyar el dedo 1 plano sobre las cuerdas 6, 5 y 4 en el mismo traste (como en Everlong).",
     [1], ["D", "U", "D", "-", "D", "U", "D", "-"], {"amp": "overdrive", "pickup": "bridge", "reverb": 18}),
    (32, 4, "reto-muro-rock-sincopas", "Reto Módulo 3: Riff Rock Sincopado Completo con Overdrive", 24, "Riff Rock", 114,
     "Unir saltos entre cuerdas 6 y 5, silencios secos y Palm Mute en un riff completo de 4 compases al 100% con banda.",
     "Corta la cola del overdrive en los silencios con ambas manos", "JustinGuitar / Pickup Music",
     "En rock eléctrico el silencio limpio impresiona más que diez notas rápidas: al parar, posa a la vez el canto de la palma derecha y relaja los dedos izquierdos.",
     [1, 3], ["D", "-", "D", "U", "-", "U", "D", "-"], {"amp": "overdrive", "pickup": "bridge", "reverb": 18}),

    # ==================== MÓDULO 4 (Clases 33–40) ====================
    (33, 5, "escalon-1-fmaj7-sin-cejilla", "Escalón 1 Anti-Cejilla: Fmaj7 Abierto (Cero Dolor)", 18, "Puente Cejilla", 84,
     "Tocar canciones que piden Fa (F) desde hoy mismo usando la escalera diagonal Fmaj7 en 4 cuerdas sin hacer cejilla.",
     "Misma escalera que Do Mayor (C), bajando dedos 2 y 3 una cuerda", "JustinGuitar / Chachi Guitar",
     "Parte de Do Mayor (C), deja quieto tu dedo 1 en 2ª cuerda traste 1 (pivote dorado) y baja los dedos 2 y 3 una cuerda hacia el suelo dejando la 1ª al aire: ya suena precioso.",
     [1], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "clean", "pickup": "neck", "reverb": 30}),
    (34, 5, "escalon-2-mini-f-4-cuerdas", "Escalón 2: Mini-F (F_mini) Pisando Solo 2 Cuerdas con el Índice", 20, "Puente Cejilla", 86,
     "Dominar la versión Mini-Cejilla de Fa tumbando únicamente la falange final del índice sobre las cuerdas 1 y 2.",
     "Mini-cejilla de 2 cuerdas: el 90% del sonido con el 30% de esfuerzo", "JustinGuitar / Fender Play",
     "Desde Fmaj7, aplana ligeramente la punta del dedo 1 para cubrir cuerdas 1 y 2 en el traste 1. Es exactamente la 'Versión Mini-Cejilla' que activa la capa Básica del reproductor.",
     [1], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "clean", "pickup": "middle", "reverb": 26}),
    (35, 5, "rotacion-osea-palanca-brazo", "Biomecánica de la Cejilla: Costado Óseo del Índice y Peso del Brazo", 20, "Puente Cejilla", 86,
     "Hacer sonar una barra limpia de 6 cuerdas sin apretar el pulgar como una pinza, usando rotación lateral y tracción del brazo.",
     "No uses la yema blanda: gira el índice 20° hacia el clavijero", "JustinGuitar / Pickup Music",
     "La cara interna del dedo índice tiene pliegues blandos donde se hunden las cuerdas. Rótalo un poco hacia el pulgar (su borde óseo duro) y tira suavemente del codo izquierdo hacia atrás.",
     [1], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "clean", "pickup": "neck", "reverb": 25}),
    (36, 5, "fa-mayor-completo-forma-e", "Fa Mayor (F) Completo: Tu Primera Cejilla de 6 Cuerdas", 22, "Puente Cejilla", 88,
     "Montar el acorde completo de Fa Mayor (cejilla en traste 1 + dibujo de Mi Mayor) y enlazarlo con Am, C y G.",
     "Coloca los dedos 2, 3 y 4 una fracción de segundo ANTES o JUNTO a la barra", "JustinGuitar",
     "Si pones primero la cejilla tensa y luego buscas dónde van los otros dedos, te cansas antes de rasguear. Recuerda que las cuerdas 5, 4 y 3 ya las pisan los dedos 3, 4 y 2: el índice solo trabaja en 6ª, 2ª y 1ª.",
     [1], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "crunch", "pickup": "middle", "reverb": 25}),
    (37, 5, "mini-bm-puente-si-menor", "Puente a Si Menor: Bm_mini en 4 Cuerdas para Indie Español", 18, "Puente Cejilla", 90,
     "Tocar himnos en Si menor (Héroes del Silencio, Izal, Vetusta) sin atascos usando la figura abierta/mini de 4 cuerdas.",
     "Escalerita cómoda en trastes 2, 3 y 4 de las cuatro cuerdas agudas", "Chachi Guitar",
     "Pisa 1ª cuerda traste 2 (dedo 1), 2ª traste 3 (dedo 2), 3ª traste 4 (dedo 4) y 4ª traste 4 (dedo 3). Sin barra completa ya tienes el 100% de las notas de Si menor.",
     [1], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "crunch", "pickup": "bridge", "reverb": 30}),
    (38, 5, "si-menor-bm-completo-muteo-6a", "Si Menor (Bm) Completo y Toque de Punta para Silenciar la 6ª", 22, "Puente Cejilla", 92,
     "Ejecutar la cejilla completa de Bm desde la 5ª cuerda enmudeciendo automáticamente la 6ª cuerda con la punta del índice.",
     "La yema del índice besa por debajo la 6ª cuerda sin pisarla", "JustinGuitar",
     "En Bm (cejilla en traste 2 de cuerdas 5 a 1 + forma de Am), deja que la punta superior del dedo 1 toque el lateral de la 6ª cuerda para bloquearla mientras rasgueas libre.",
     [1], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "crunch", "pickup": "bridge", "reverb": 32}),
    (39, 5, "formas-moviles-f-sharp-m-bb", "Cejillas Móviles por Todo el Mástil (F#m, Gm, Bb, Cm)", 22, "Puente Cejilla", 94,
     "Desbloquear docenas de acordes mayores y menores deslizando las formas de F y Bm a cualquier traste del mástil.",
     "Dos moldes te dan los 24 acordes mayores y menores en toda la guitarra", "Fender Play / Pickup Music",
     "Quitando el dedo 2 de Fa Mayor y subiendo al traste 2 tienes F#m; al traste 3 tienes Gm. En cuerdas 5-1, Bm en traste 3 se convierte en Cm y con mini-barra de anular en traste 1 tienes Bb.",
     [1], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "crunch", "pickup": "middle", "reverb": 25}),
    (40, 5, "reto-himnos-con-cejilla-banda", "Reto Módulo 4: Progresión con Cejillas Fluidas sin Fatiga", 25, "Puente Cejilla", 96,
     "Tocar 4 vueltas seguidas alternando acordes abiertos y cejillas (Bm - G - D - A / C - G - Am - F) con cero tensión en el pulgar.",
     "Micro-descanso de presión entre rasgueos", "Pickup Music / Chachi Guitar",
     "Nadie aprieta la cejilla al 100% los 4 minutos de canción: afloja un 40% la presión en las semicorcheas intermedias o cambios para que la sangre circule y tu mano aguante canciones enteras.",
     [1], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "crunch", "pickup": "bridge", "reverb": 28}),

    # ==================== MÓDULO 5 (Clases 41–48) ====================
    (41, 6, "arpegios-abiertos-efecto-piano", "Arpegios Indie con Reverb: Dejar Sonar las Cuerdas como un Piano", 20, "Indie Moderno", 94,
     "Pulsar cuerda por cuerda acordes abiertos manteniendo la posición fija para crear atmósferas envolventes estilo Vetusta Morla.",
     "Regla 'Let Ring': no levantes ningún dedo hasta cambiar de compás", "Chachi Guitar / Fender Play",
     "La magia del arpegio indie ocurre cuando las 4 o 5 notas siguen sonando superpuestas con reverb. Arquea bien la mano izquierda para que ninguna yema corte la vibración de la cuerda vecina.",
     [2, 3], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "clean", "pickup": "neck", "reverb": 40}),
    (42, 6, "pua-alterna-en-arpegios-cruce", "Púa Alterna Aplicada a Arpegios Continuos (Estilo Héroes / Vetusta)", 22, "Indie Moderno", 102,
     "Cruzar cuerdas limpiamente a velocidad media en arpegios de corcheas alternando golpes abajo y arriba sin enganchones.",
     "Púa hacia la cuerda siguiente (Economy / Outside Picking suave)", "Pickup Music",
     "Cuando bajas hacia las cuerdas finas predomina ↓ y cuando regresas hacia las graves aprovecha ↑; haz recorridos milimétricos apoyando ligeramente la muñeca cerca del puente.",
     [1], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "crunch", "pickup": "bridge", "reverb": 36}),
    (43, 6, "acordes-sus2-sus4-movimiento-melodico", "Acordes Asus2, Asus4, Dsus2 y Melodías Dentro del Acorde", 18, "Indie Moderno", 92,
     "Crear movimiento melódico cantable quitando o añadiendo un solo dedo sobre acordes básicos de La y Re.",
     "Un acorde fijo + el meñique o índice bailando = arreglo profesional", "JustinGuitar / Chachi Guitar",
     "Sobre Re Mayor (D), levanta el dedo 2 para Dsus2 (1ª al aire) y pon el dedo 4 en traste 3 para Dsus4: creas una melodía preciosa sin cambiar siquiera de acorde.",
     [1, 3], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "clean", "pickup": "middle", "reverb": 32}),
    (44, 6, "triadas-agudas-cuerdas-1-2-3", "Tríadas Agudas en Cuerdas 1-2-3: Cortar Limpio en la Mezcla", 20, "Indie Moderno", 104,
     "Tocar formas pequeñas de 3 notas en la mitad alta del mástil para sonar cristalino encima del bajo y otra guitarra.",
     "El secreto de The Strokes, Supersubmarina y Two Door Cinema Club", "Pickup Music / Chachi Guitar",
     "Cuando hay bajo y teclado, tocar cejillas de 6 cuerdas embarra la canción. Usa solo las cuerdas 1, 2 y 3 entre los trastes 3 y 9: ataque brillante en pastilla puente o intermedia.",
     [1], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "clean", "pickup": "bridge", "reverb": 25}),
    (45, 6, "inversiones-triadas-enlace-corto", "Enlace de Tríadas Cercanas sin Saltar por Todo el Mástil", 20, "Indie Moderno", 106,
     "Encadenar G - D - Em - C en cuerdas 1-2-3 sin mover la mano más de 2 trastes usando inversiones contiguas.",
     "Busca siempre el vecino más cercano en la misma zona de 4 trastes", "Pickup Music",
     "En lugar de saltar del traste 3 al traste 10, cambia de molde en la misma zona (trastes 5 a 9): el enlace entre acordes suena suave, elegante y sin ruidos de arrastre.",
     [1], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "crunch", "pickup": "middle", "reverb": 26}),
    (46, 6, "groove-disco-indie-staccato", "Groove Disco-Indie 4x4 y Corte Staccato con Mano Izquierda", 20, "Indie Moderno", 116,
     "Tocar acordes cortos y bailables a contratiempo ('&') Estilo Franz Ferdinand y Love of Lesbian cortando el sonido al instante.",
     "Aprieta para sonar, afloja al milisegundo sin despegar los dedos", "Pickup Music / Fender Play",
     "Golpea hacia arriba '↑' en los contratiempos ('&') y relaja inmediatamente la presión de la mano izquierda sobre las cuerdas: obtienes ese latigazo funk-indie seco e irresistible.",
     [1], ["-", "U", "-", "U", "-", "U", "-", "U"], {"amp": "crunch", "pickup": "bridge", "reverb": 20}),
    (47, 6, "octavas-festival-muteo-intermedio", "Melodías en Octavas (Cuerdas 5 y 3) Estilo Viva Suecia / Strokes", 22, "Indie Moderno", 118,
     "Crear líneas épicas de estribillo tocando la misma nota en dos octavas a la vez (cuerdas 5 y 3) con la cuerda 4 totalmente muda.",
     "Un solo puente de índice pisa la 5ª y enmudece la 4ª, la 2ª y la 1ª", "Chachi Guitar / Fender Play",
     "Dedo 1 pisa en 5ª cuerda, dedo 3 (o 4) pisa dos trastes más arriba en 3ª cuerda, y el cuerpo tumbado del dedo 1 silencia todas las demás cuerdas para que puedas rasguear con garra.",
     [1, 3], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "overdrive", "pickup": "bridge", "reverb": 35}),
    (48, 6, "uso-creativo-capo-cejilla-movil", "Uso Creativo del Capo (Trastes 2 y 4): Brillo y Nuevas Tonalidades", 18, "Indie Moderno", 98,
     "Colocar correctamente la cejilla móvil (Capo) para obtener el brillo característico de The Smiths, Oasis o The Kooks.",
     "Coloca el Capo pegado a la varilla y re-comprueba afinación", "JustinGuitar",
     "Un Capo muy apretado en mitad del traste sube la afinación y suena desafinado. Colócalo recto a 2 mm detrás del traste metálico y revisa un segundo las cuerdas con el Afinador.",
     [3, 4], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "clean", "pickup": "middle", "reverb": 30}),

    # ==================== MÓDULO 6 (Clases 49–56) ====================
    (49, 7, "pentatonica-menor-am-caja-1", "Tu Primera Escala para Solos: Pentatónica Menor de La (Caja 1)", 20, "Solista Inicial", 88,
     "Recorrer de memoria las 12 notas de la Caja 1 de La menor (trastes 5 al 8) con un dedo asignado a cada traste y púa alterna.",
     "Un ciudadano por traste: Índice=5, Medio=6, Anular=7, Meñique=8", "JustinGuitar / Fender Play",
     "En la Caja 1 de Am todas las notas de la izquierda están en el traste 5 (siempre dedo 1) y las de la derecha en traste 7 (dedo 3) u 8 (dedo 4). Visualiza ese rectángulo iluminado en el mástil.",
     [1], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "crunch", "pickup": "neck", "reverb": 25}),
    (50, 7, "secuencias-ritmicas-pentatonica", "Cómo Dejar de Sonar a Ejercicio: Patrones Melódicos en Caja 1", 20, "Solista Inicial", 92,
     "Romper el hábito de subir y bajar la escala recta creando grupos melódicos repetitivos con sabor a rock real.",
     "Sube dos cuerdas, retrocede una (Secuencias en zigzag)", "Pickup Music / Chachi Guitar",
     "Ningún gran solo sube las 6 cuerdas en fila india. Quédate solo en las cuerdas 4, 3 y 2 (el corazón vocal de la guitarra) y repite motivos cortos de 3 o 4 notas con ritmo.",
     [1], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "crunch", "pickup": "neck", "reverb": 26}),
    (51, 7, "hammer-on-golpe-firme-sin-pua", "Ligados I — Hammer-On (h): Dos Notas con Un Solo Golpe de Púa", 20, "Solista Inicial", 92,
     "Hacer sonar una segunda nota más aguda golpeando el traste con decisión como un pequeño martillo sin volver a usar la púa.",
     "Velocidad de impacto, no fuerza bruta: no dejes la nota a medias", "JustinGuitar",
     "Toca traste 5 con púa y deja ese dedo 1 puesto; lanza la punta del dedo 3 rápida y seca justo detrás de la varilla del traste 7. Si bajas despacio, apagarás la cuerda antes de que suene.",
     [1], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "overdrive", "pickup": "neck", "reverb": 25}),
    (52, 7, "pull-off-micro-pellizco-limpio", "Ligados II — Pull-Off (p): El Micro-Pellizco para No Perder Volumen", 20, "Solista Inicial", 94,
     "Enlazar notas descendentes con fluidez líquida haciendo que el dedo superior pellizque sutilmente la cuerda hacia abajo al salir.",
     "Prepara el dedo receptor (dedo 1) ANTES de soltar el dedo 3", "JustinGuitar / Pickup Music",
     "Si solo levantas el dedo 3 hacia el techo, la segunda nota apenas se oye. Tira milimétricamente de la cuerda hacia el suelo al retirarlo mientras el dedo 1 ya espera firme en el traste 5.",
     [1], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "overdrive", "pickup": "neck", "reverb": 25}),
    (53, 7, "slides-precision-ojos-en-destino", "Slides (/ y \\) con Actitud: Tus Ojos Guían la Llegada", 18, "Solista Inicial", 96,
     "Conectar notas deslizando el dedo por la cuerda sin perder volumen ni pasarte del traste objetivo.",
     "Mantén la presión contra la madera durante todo el viaje", "Fender Play / Chachi Guitar",
     "El error número 1 en el slide es aflojar el dedo a mitad de camino (la nota muere). Mantén presión firme del traste 5 al 7 y clava los ojos en el traste 7 antes de arrancar.",
     [3], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "crunch", "pickup": "neck", "reverb": 26}),
    (54, 7, "bend-medio-tono-y-tono-refuerzo", "Bends Afinados (b½ y b1) Empujando con 3 Dedos en Equipo", 22, "Solista Inicial", 84,
     "Estirar la cuerda hacia arriba hasta clavar exactamente la altura de medio tono (+1 traste) o un tono completo (+2 trastes).",
     "Tres dedos juntos + giro de pomo de puerta con la muñeca", "JustinGuitar / Pickup Music",
     "Jamás empujes un bend con el anular solitario: coloca índice (1) y medio (2) pegados detrás del anular (3) en la misma cuerda, asoma el pulgar arriba como punto de giro y rota la muñeca.",
     [2, 3], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "overdrive", "pickup": "neck", "reverb": 34}),
    (55, 7, "vibrato-vocal-giro-de-muneca", "Vibrato Vocal (~): Dar Vida y Sustain a las Notas Largas", 20, "Solista Inicial", 84,
     "Hacer cantar cada nota final de frase con una oscilación rítmica y cálida inspirada en Gilmour, Slash y Fito.",
     "Deja respirar la nota media décima y luego mécela a ritmo", "Pickup Music / Chachi Guitar",
     "Evita el 'vibrato mosquito' rápido y tenso con los dedos: ancla la base del índice contra el borde superior del mástil y balancea el antebrazo suavemente al pulso de la batería.",
     [3], ["D", "-", "-", "-", "D", "-", "-", "-"], {"amp": "overdrive", "pickup": "neck", "reverb": 35}),
    (56, 7, "primer-solo-pregunta-y-respuesta", "Reto Módulo 6: Tu Primer Solo Melódico (Pregunta, Respuesta y Aire)", 25, "Solista Inicial", 94,
     "Tocar un solo completo de 4 compases estructurado como una conversación vocal con silencios conscientes entre frases.",
     "Toca solo cuando exhalas; cuando inhalas, deja silencio", "JustinGuitar / Pickup Music",
     "Un buen solo habla: Compás 1 lanza una pregunta terminada arriba, Compás 2 deja espacio y responde cerrando en la nota raíz (La en 4ª cuerda traste 7 o 3ª traste 2/14).",
     [1], ["D", "-", "U", "D", "-", "-", "D", "-"], {"amp": "overdrive", "pickup": "neck", "reverb": 32}),

    # ==================== MÓDULO 7 (Clases 57–64) ====================
    (57, 8, "conexion-horizontal-caja-1-a-2", "Salir de la Caja 1: Puente Deslizante hacia la Caja 2", 22, "Intermedio", 98,
     "Romper el techo del traste 8 conectando en diagonal la Caja 1 (trastes 5-8) con la Caja 2 aguda (trastes 8-10).",
     "La 'autopista diagonal' en 3ª cuerda: slide del traste 7 al 9", "Chachi Guitar / Pickup Music",
     "Cuando subes por la Caja 1 y llegas al traste 7 de la 3ª cuerda con el dedo 3, deslízalo al traste 9: automáticamente tus dedos 1 y 3 quedan colocados sobre trastes 8 y 10 en cuerdas 2 y 1.",
     [3], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "overdrive", "pickup": "bridge", "reverb": 25}),
    (58, 8, "pentatonica-mayor-brillo-rock", "Pentatónica Mayor vs Menor: El Giro Luminoso del Rock Clásico", 20, "Intermedio", 96,
     "Usar el mismo dibujo exacto de tu Caja 1 desplazado 3 trastes atrás para sonar luminoso y optimista (Estilo Fito / Oasis / Pearl Jam).",
     "Mismo molde físico, 3 trastes hacia el clavijero", "JustinGuitar / Chachi Guitar",
     "No tienes que aprender otro mapa nuevo: la Caja 1 de La menor (traste 5) contiene exactamente las mismas notas que Do Mayor. Para tocar en La Mayor luminoso, baja esa misma Caja 1 al traste 2.",
     [1], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "crunch", "pickup": "neck", "reverb": 28}),
    (59, 8, "notas-objetivo-caer-en-el-acorde", "Notas Objetivo (Chord Tones): Aterrizar Justo con el Bajo en el 1", 22, "Intermedio", 96,
     "Hacer que tus frases suenen melódicas e inteligentes aterrizando sobre una nota propia del acorde que entra en cada compás.",
     "Apunta a la 3ª o la raíz del acorde nuevo en el tiempo 1", "Pickup Music",
     "Si la banda pasa de Am a F, caer en la nota La (3ª cuerda traste 5) o Fa (2ª cuerda traste 6) justo en el golpe 1 hace que parezca que la melodía estaba escrita para esa canción.",
     [1], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "overdrive", "pickup": "neck", "reverb": 30}),
    (60, 8, "double-stops-estilo-hendrix-rhcp", "Double Stops (Cuerdas Dobles) con Adornos al Estilo Frusciante", 22, "Intermedio", 98,
     "Combinar acordes y melodía a la vez pulsando pares de cuerdas con media cejilla del índice y martilleos del anular.",
     "Mini-barra del índice en dos cuerdas + hammer-on libre", "Pickup Music / Fender Play",
     "Tumba la yema del dedo 1 sobre el traste 5 de las cuerdas 3 y 2, golpea ambas a la vez y lanza un hammer-on con el dedo 3 solo sobre la cuerda 3 (traste 7): sonido instantáneo Under the Bridge.",
     [1], ["D", "-", "D", "U", "D", "-", "D", "-"], {"amp": "clean", "pickup": "neck", "reverb": 34}),
    (61, 8, "escala-menor-natural-eolica", "Escala Menor Natural Completa: Añadir las 2 Notas Épicas al Solo", 22, "Intermedio", 100,
     "Transformar tu pentatónica de 5 notas en la escala menor completa de 7 notas añadiendo el 2º y 6º grado para himnos épicos.",
     "Tu pentatónica es el esqueleto; las 2 notas extra son el color cinematográfico", "Chachi Guitar / JustinGuitar",
     "En La menor, basta añadir Si y Fa (por ejemplo traste 6 en 2ª cuerda) dentro de tu Caja 1 conocida: de golpe pasas de sonar bluesero a sonar a Muse, Héroes del Silencio o Iron Maiden.",
     [1], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "overdrive", "pickup": "bridge", "reverb": 28}),
    (62, 8, "hybrid-picking-pua-mas-dedos", "Hybrid Picking: Púa en los Graves + Dedos Medio y Anular en Agudos", 22, "Intermedio", 98,
     "Saltar de la 6ª a la 1ª cuerda sin recorrido de mano combinando la púa en el bajo con pellizcos de tus dedos libres.",
     "La púa gobierna cuerdas 6-5-4; tus dedos medio y anular pellizcan 2 y 1", "Pickup Music",
     "Mantén la púa normal entre pulgar e índice y coloca tu dedo medio bajo la 2ª cuerda y el anular bajo la 1ª: obtienes saltos imposibles con púa sola y un chasquido cristalino.",
     [], ["D", "-", "U", "-", "D", "-", "U", "-"], {"amp": "clean", "pickup": "middle", "reverb": 26}),
    (63, 8, "armonicos-naturales-control-ruido", "Armónicos Naturales (Trastes 12, 7 y 5) y Silenciado Profesional", 18, "Intermedio", 94,
     "Hacer sonar campanas cristalinas rozando la cuerda exactamente encima de la varilla metálica de los trastes 12 y 7.",
     "Roza justo ENCIMA del metal (no detrás) y retira el dedo al tocar", "Fender Play",
     "Al contrario que una nota normal, el armónico se hace posando la yema sin apretar justo encima del hierro del traste 12; en cuanto la púa ataca cerca del puente, aparta el dedo para que resuene.",
     [], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "clean", "pickup": "bridge", "reverb": 38}),
    (64, 8, "arreglos-dos-guitarras-contrapunto", "Reto Módulo 7: Construir una Segunda Guitarra Lead sobre la Banda", 25, "Intermedio", 108,
     "Tocar un gancho melódico agudo en los trastes 10–15 que complemente a la base rítmica estilo The Strokes y Vetusta Morla.",
     "Separación de registros: si el bajo y base están abajo, tú vives arriba del traste 9", "Pickup Music / Chachi Guitar",
     "Dos instrumentos tocando en la misma octava compiten; una línea sencilla y pegadiza en las cuerdas 1 y 2 alrededor del traste 12 brilla sin esfuerzo sobre toda la mezcla.",
     [1], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "crunch", "pickup": "bridge", "reverb": 30}),

    # ==================== MÓDULO 8 (Clases 65–72) ====================
    (65, 9, "compas-6-8-balada-epica-ternaria", "Compás 6/8: Balanceo Ternario en Himnos Rock e Indie", 22, "Avanzado", 88,
     "Dominar el balanceo circular en dos olas de tres pulsos (1-2-3, 4-5-6) presente en grandes baladas eléctricas.",
     "Siente dos grandes olas ('UN-dos-tres, CUA-tro-cinco-seis')", "JustinGuitar / Fender Play",
     "No cuentes seis golpes planos: acentúa con suavidad el pulso 1 (grave de tónica) y el pulso 4 (cuerda aguda junto a la caja de batería) para lograr ese vaivén hipnótico.",
     [2, 3], ["D", "-", "U", "D", "-", "U"], {"amp": "clean", "pickup": "neck", "reverb": 38}),
    (66, 9, "compas-irregular-7-8-bloques", "Compás Irregular 7/8 (2+2+3) sin Perderse (Estilo Radiohead)", 24, "Avanzado", 110,
     "Tocar con naturalidad riffs en 7/8 dividiendo mentalmente el compás en sílabas cortas de 2 + 2 + 3 tiempos.",
     "Prohibido contar hasta 7: di 'TA-ka, TA-ka, TA-ka-ta'", "Pickup Music",
     "Cualquier compás impar es simplemente una suma de grupos de 2 y de 3. Marca con el pie el inicio de cada bloque (pulsos 1, 3 y 5) y entrarás clavado al compás siguiente.",
     [1], ["D", "U", "D", "U", "D", "U", "D"], {"amp": "overdrive", "pickup": "bridge", "reverb": 25}),
    (67, 9, "modos-dorico-mixolidio-rock", "Colores Modales Prácticos: Dórico y Mixolidio en Riffs y Solos", 22, "Avanzado", 102,
     "Aplicar sin teoría pesada la nota característica del modo Dórico (6ª mayor sobre menor) y Mixolidio (7ª menor sobre mayor).",
     "Un modo es solo tu pentatónica de siempre + 1 nota mágica de color", "Chachi Guitar / Pickup Music",
     "Sobre La menor + Re Mayor (estilo Pink Floyd o Santana), añade el Fa# (2ª cuerda traste 7) a tu Caja 1 de Am: ese brillo misterioso inmediato es el sonido Dórico.",
     [1], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "overdrive", "pickup": "neck", "reverb": 34}),
    (68, 9, "legato-fluido-tres-notas-cuerda", "Legato Fluido de 3 Notas por Cuerda a Velocidad Real", 24, "Avanzado", 112,
     "Ejecutar ráfagas suaves y uniformes usando 1 golpe de púa por cuerda seguido de dos hammer-ons o pull-offs.",
     "Mano derecha silencia las graves mientras la izquierda vuela relajada", "Pickup Music",
     "En patrones de 3 notas por cuerda (trastes 5-7-8 o 8-10-12), apoya la palma derecha sobre las cuerdas que acabas de abandonar para que la distorsión suene 100% cristalina.",
     [1], ["D", "-", "-", "D", "-", "-", "D", "-"], {"amp": "overdrive", "pickup": "neck", "reverb": 26}),
    (69, 9, "tapping-melodico-indie-math", "Tapping Melódico a Dos Manos Aplicado al Indie y Rock Moderno", 24, "Avanzado", 110,
     "Usar el dedo medio de la mano derecha sobre el diapasón para crear cascadas arpegiadas estilo Foals, Muse y Math-Indie.",
     "Tapping con el dedo medio (m) para no soltar jamás la púa", "Pickup Music / Fender Play",
     "Mantén la púa sujeta entre pulgar e índice y haz el tap con la yema del dedo medio derecho en el traste 12, tirando ligeramente al soltar hacia el dedo 1 y 3 de tu mano izquierda.",
     [1], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "crunch", "pickup": "bridge", "reverb": 32}),
    (70, 9, "riff-mas-fill-guitarra-unica", "Riff + Fill (Hendrix / Muse): Sonar como Dos Guitarras a la Vez", 25, "Avanzado", 106,
     "Alternar golpes de acorde rítmico en los tiempos fuertes con respuestas solistas pentatónicas dentro del mismo compás.",
     "Golpe de acorde en el 1, respuesta melódica en los tiempos 3 y 4", "Pickup Music / JustinGuitar",
     "En un trío con una sola guitarra, marca la raíz o el acorde corto en el pulso 1 junto al bajo, y aprovecha el hueco de los pulsos 3 y 4 para meter un double-stop o bend corto.",
     [1], ["D", "-", "D", "U", "D", "-", "D", "U"], {"amp": "overdrive", "pickup": "neck", "reverb": 28}),
    (71, 9, "arquitectura-solo-tres-actos", "Arquitectura de un Gran Solo en 3 Actos (Inicio, Desarrollo, Clímax)", 26, "Avanzado", 112,
     "Construir un arco narrativo completo empezando grave y cantable, ganando ritmo en el centro y coronando en el registro agudo.",
     "Guárdate las notas por encima del traste 12 para el último tercio", "Pickup Music / Chachi Guitar",
     "Acto 1 (compás 1): pocas notas graves con espacio. Acto 2 (compases 2-3): sube a Caja 2 con ligados rítmicos. Acto 3 (compás 4): bend largo afinado con vibrato en cuerdas 1-2.",
     [1, 3], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "overdrive", "pickup": "bridge", "reverb": 32}),
    (72, 9, "graduacion-concierto-solo-banda", "Graduación GuitarLab: Concierto Final al 100% Solo con la Banda", 30, "Avanzado", 116,
     "Superar la prueba maestra integrando rítmica, expresividad, cambios de registro y clímax final sin guitarra guía al 100%.",
     "Escucha a toda la banda, respira y disfruta del escenario", "GuitarLab Masterclass",
     "Has recorrido los 9 módulos desde cero absoluto: hoy la Fase 3 (100% Solo Banda) es tu escenario. Clava el tempo con bajo y batería y celebra tu sonido propio.",
     [1, 3], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "overdrive", "pickup": "bridge", "reverb": 32}),
]


def parse_songs():
    """Extrae las 200 canciones curadas desde sql/02_seed_songs.sql."""
    text = open(SONGS_SQL, "r", encoding="utf-8").read()
    pattern = re.compile(
        r"\('((?:[^'\\]|\\')*)'\s*,\s*'((?:[^'\\]|\\')*)'\s*,\s*'([^']+)'\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*'([^']+)'\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*'(\{[^']*\})'\)"
    )
    songs = []
    for idx, m in enumerate(pattern.finditer(text), start=1):
        songs.append({
            "id": idx,
            "title": m.group(1).replace("\\'", "'"),
            "artist": m.group(2).replace("\\'", "'"),
            "genre": m.group(3),
            "difficulty_level": int(m.group(4)),
            "bpm": int(m.group(5)),
            "time_signature": "7/8" if m.group(1) == "2 + 2 = 5" else "4/4",
            "tuning": m.group(6),
            "capo_fret": int(m.group(7)),
            "is_custom": int(m.group(8)),
            "tone_preset_json": json.loads(m.group(9)),
        })
    assert len(songs) == 200, f"Se esperaban 200 canciones, encontradas {len(songs)}"
    return songs


def n(string, fret, finger, tech="normal"):
    return {"string": string, "fret": fret, "finger": finger, "tech": tech}


def ev(bar, beat, dur, notes, chord=None, strum=None):
    obj = {"bar": bar, "beat": beat, "duration": dur, "notes": notes}
    if chord:
        obj["chord"] = chord
    if strum:
        obj["strum"] = strum
    return obj


CH = {
    "Em": [n(6, 0, 0), n(5, 2, 2), n(4, 2, 3), n(3, 0, 0), n(2, 0, 0), n(1, 0, 0)],
    "Am": [n(5, 0, 0), n(4, 2, 2), n(3, 2, 3), n(2, 1, 1), n(1, 0, 0)],
    "C": [n(5, 3, 3), n(4, 2, 2), n(3, 0, 0), n(2, 1, 1), n(1, 0, 0)],
    "G": [n(6, 3, 2), n(5, 2, 1), n(4, 0, 0), n(3, 0, 0), n(2, 0, 0), n(1, 3, 3)],
    "D": [n(4, 0, 0), n(3, 2, 1), n(2, 3, 3), n(1, 2, 2)],
    "E": [n(6, 0, 0), n(5, 2, 2), n(4, 2, 3), n(3, 1, 1), n(2, 0, 0), n(1, 0, 0)],
    "A": [n(5, 0, 0), n(4, 2, 1), n(3, 2, 2), n(2, 2, 3), n(1, 0, 0)],
    "Dm": [n(4, 0, 0), n(3, 2, 2), n(2, 3, 3), n(1, 1, 1)],
    "Fmaj7": [n(4, 3, 3), n(3, 2, 2), n(2, 1, 1), n(1, 0, 0)],
    "F_mini": [n(4, 3, 3), n(3, 2, 2), n(2, 1, 1), n(1, 1, 1)],
    "Bm_mini": [n(4, 4, 3), n(3, 4, 4), n(2, 3, 2), n(1, 2, 1)],
    "F": [n(6, 1, 1), n(5, 3, 3), n(4, 3, 4), n(3, 2, 2), n(2, 1, 1), n(1, 1, 1)],
    "Bm": [n(5, 2, 1), n(4, 4, 3), n(3, 4, 4), n(2, 3, 2), n(1, 2, 1)],
    "F#m": [n(6, 2, 1), n(5, 4, 3), n(4, 4, 4), n(3, 2, 1), n(2, 2, 1), n(1, 2, 1)],
    "Gm": [n(6, 3, 1), n(5, 5, 3), n(4, 5, 4), n(3, 3, 1), n(2, 3, 1), n(1, 3, 1)],
    "Bb": [n(5, 1, 1), n(4, 3, 2), n(3, 3, 3), n(2, 3, 4), n(1, 1, 1)],
    "Cm": [n(5, 3, 1), n(4, 5, 3), n(3, 5, 4), n(2, 4, 2), n(1, 3, 1)],
    "Cadd9": [n(5, 3, 2), n(4, 2, 1), n(3, 0, 0), n(2, 3, 3), n(1, 3, 4)],
    "Em7": [n(6, 0, 0), n(5, 2, 1), n(4, 2, 2), n(3, 0, 0), n(2, 3, 3), n(1, 3, 4)],
    "Dsus2": [n(4, 0, 0), n(3, 2, 1), n(2, 3, 3), n(1, 0, 0)],
    "Dsus4": [n(4, 0, 0), n(3, 2, 1), n(2, 3, 3), n(1, 3, 4)],
    "Asus2": [n(5, 0, 0), n(4, 2, 1), n(3, 2, 2), n(2, 0, 0), n(1, 0, 0)],
    "Asus4": [n(5, 0, 0), n(4, 2, 1), n(3, 2, 2), n(2, 3, 3), n(1, 0, 0)],
    "E5": [n(6, 0, 0), n(5, 2, 1), n(4, 2, 3)],
    "A5": [n(5, 0, 0), n(4, 2, 1), n(3, 2, 3)],
    "D5": [n(4, 0, 0), n(3, 2, 1), n(2, 3, 3)],
    "F5": [n(6, 1, 1), n(5, 3, 3), n(4, 3, 4)],
    "G5": [n(6, 3, 1), n(5, 5, 3), n(4, 5, 4)],
    "A5_6": [n(6, 5, 1), n(5, 7, 3), n(4, 7, 4)],
    "B5": [n(5, 2, 1), n(4, 4, 3), n(3, 4, 4)],
    "C5": [n(5, 3, 1), n(4, 5, 3), n(3, 5, 4)],
    "D5_5": [n(5, 5, 1), n(4, 7, 3), n(3, 7, 4)],
    "Bb5": [n(5, 1, 1), n(4, 3, 3), n(3, 3, 4)],
    "Ab5": [n(6, 4, 1), n(5, 6, 3), n(4, 6, 4)],
    "Db5": [n(5, 4, 1), n(4, 6, 3), n(3, 6, 4)],
}

ROOT_MIDI = {
    "E": 40, "F": 41, "F#": 42, "G": 43, "Ab": 44,
    "A": 45, "Bb": 46, "B": 47, "C": 36, "C#": 37, "D": 38,
}


def bass_bars(roots, eighths=False, beats_per_bar=4):
    res = []
    for bar_i, r in enumerate(roots, start=1):
        midi = r if isinstance(r, int) else ROOT_MIDI[r]
        if eighths:
            for step in range(beats_per_bar * 2):
                res.append({"bar": bar_i, "beat": 1 + step * 0.5, "duration": 0.5, "midi": midi})
        else:
            for b in range(1, beats_per_bar + 1):
                res.append({"bar": bar_i, "beat": b, "duration": 1.0, "midi": midi})
    return res


def pendulum_bar(bar, ch_notes, lbl):
    """Patrón universal D - D U - U D U en un compás."""
    return [
        ev(bar, 1.0, 1.0, ch_notes, lbl, "D"),
        ev(bar, 2.0, 0.5, ch_notes, None, "D"),
        ev(bar, 2.5, 1.0, ch_notes, None, "U"),
        ev(bar, 3.5, 0.5, ch_notes, None, "U"),
        ev(bar, 4.0, 0.5, ch_notes, None, "D"),
        ev(bar, 4.5, 0.5, ch_notes, None, "U"),
    ]


def quarters_bar(bar, ch_notes, lbl):
    return [ev(bar, b, 1.0, ch_notes, lbl if b == 1 else None, "D") for b in (1, 2, 3, 4)]


def build_exercise_v3(lid, pivots, strum):
    """Construye un ejercicio musical v3 único, coherente con bajo y batería, para cada una de las 72 clases."""
    time_sig = "4/4"
    tuning = "Standard E"
    drum = "rock_straight"
    scale_ov = None
    events = []
    bass = []

    # --- Módulo 0 (1..8) ---
    if lid == 1:
        events = [ev(b, beat, 2.0, [n(6, 0, 0)], "Em" if beat == 1 else None, "D") for b in range(1, 5) for beat in (1, 3)]
        bass = bass_bars(["E", "E", "E", "E"])
    elif lid == 2:
        events = [ev(b, beat, 1.0, [n(6 if b <= 2 else 5, 0, 0)], ("Em" if b <= 2 else "Am") if beat == 1 else None, "D") for b in range(1, 5) for beat in (1, 2, 3, 4)]
        bass = bass_bars(["E", "E", "A", "A"])
    elif lid == 3:
        strs = [(1, 6, "E"), (2, 5, "A"), (3, 4, "D"), (4, 3, "G")]
        events = [ev(b, beat, 1.0, [n(s, 0, 0)], None, "D") for b, s, _ in strs for beat in (1, 2, 3, 4)]
        bass = bass_bars(["E", "A", "D", "G"])
    elif lid == 4:
        seq = [(1, 6, 0, 0), (1, 6, 3, 3), (2, 5, 0, 0), (2, 5, 2, 2), (3, 4, 0, 0), (3, 4, 2, 2), (4, 6, 0, 0), (4, 6, 0, 0)]
        for i, (b, s, fr, fg) in enumerate(seq):
            beat = 1 if i % 2 == 0 else 3
            events.append(ev(b, beat, 2.0, [n(s, fr, fg)], None, "D"))
        bass = bass_bars(["E", "A", "D", "E"])
    elif lid == 5:
        for b, s in [(1, 6), (2, 6), (3, 5), (4, 5)]:
            frets = [1, 2, 3, 2] if b % 2 == 1 else [3, 2, 1, 0]
            for beat, fr in enumerate(frets, start=1):
                events.append(ev(b, beat, 1.0, [n(s, fr, fr)], None, "D"))
        bass = bass_bars(["F", "E", "Bb", "A"])
    elif lid == 6:
        drum = "seven_nation_stomp"
        events = [
            ev(1, 1, 1.5, [n(5, 7, 1)], "E5", "D"), ev(1, 2.5, 0.5, [n(5, 7, 1)], None, "D"),
            ev(1, 3, 0.5, [n(5, 10, 4)], None, "D"), ev(1, 3.5, 0.5, [n(5, 7, 1)], None, "U"), ev(1, 4, 1, [n(5, 5, 1)], None, "D"),
            ev(2, 1, 2, [n(5, 3, 1)], "C5", "D"), ev(2, 3, 2, [n(5, 2, 1, "vibrato")], "B5", "D"),
            ev(3, 1, 1.5, [n(5, 7, 1)], "E5", "D"), ev(3, 2.5, 0.5, [n(5, 7, 1)], None, "D"),
            ev(3, 3, 0.5, [n(5, 10, 4)], None, "D"), ev(3, 3.5, 0.5, [n(5, 7, 1)], None, "U"), ev(3, 4, 1, [n(5, 5, 1)], None, "D"),
            ev(4, 1, 1, [n(5, 3, 1)], "C5", "D"), ev(4, 2, 1, [n(5, 5, 3)], None, "D"), ev(4, 3, 2, [n(5, 2, 1, "vibrato")], "B5", "D"),
        ]
        bass = bass_bars(["E", "C", "E", "B"])
    elif lid == 7:
        for b in range(1, 5):
            seq = [(6, 0), (6, 2), (5, 0), (5, 2), (5, 3), (5, 2), (5, 0), (6, 3)] if b % 2 == 1 else [(6, 3), (6, 2), (6, 0), (5, 0), (5, 2), (5, 0), (6, 2), (6, 0)]
            for i, (s, fr) in enumerate(seq):
                events.append(ev(b, 1 + i * 0.5, 0.5, [n(s, fr, min(3, fr))], None, "D" if i % 2 == 0 else "U"))
        bass = bass_bars(["E", "G", "A", "E"], eighths=True)
    elif lid == 8:
        events = [
            ev(1, 1, 1, [n(6, 0, 0)], "Em", "D"), ev(1, 2, 1, [n(6, 3, 2)], None, "D"), ev(1, 3, 1, [n(5, 0, 0)], None, "D"), ev(1, 4, 1, [n(5, 2, 1)], None, "U"),
            ev(2, 1, 1.5, [n(5, 3, 2)], "C", "D"), ev(2, 2.5, 0.5, [n(5, 2, 1)], None, "U"), ev(2, 3, 2, [n(5, 0, 0)], "Am", "D"),
            ev(3, 1, 1, [n(6, 3, 2)], "G", "D"), ev(3, 2, 1, [n(6, 2, 1)], None, "D"), ev(3, 3, 1, [n(6, 0, 0)], "Em", "D"), ev(3, 4, 1, [n(5, 2, 1)], None, "U"),
            ev(4, 1, 2, [n(5, 0, 0)], "Am", "D"), ev(4, 3, 2, [n(6, 0, 0)], "Em", "D"),
        ]
        bass = bass_bars(["E", "C", "G", "E"])

    # --- Módulo 1 (9..16) ---
    elif lid == 9:
        for b in range(1, 5):
            events.extend(quarters_bar(b, CH["Em"], "Em"))
        bass = bass_bars(["E", "E", "E", "E"])
    elif lid == 10:
        for b, ch_name in [(1, "Em"), (2, "Am"), (3, "Em"), (4, "Am")]:
            events.extend(quarters_bar(b, CH[ch_name], ch_name))
        bass = bass_bars(["E", "A", "E", "A"])
    elif lid == 11:
        for b, ch_name in [(1, "E"), (2, "Am"), (3, "E"), (4, "Am")]:
            events.extend([ev(b, 1, 2, CH[ch_name], ch_name, "D"), ev(b, 3, 1, CH[ch_name], None, "D"), ev(b, 4, 1, CH[ch_name], None, "U")])
        bass = bass_bars(["E", "A", "E", "A"])
    elif lid == 12:
        for b, ch_name in [(1, "A"), (2, "E"), (3, "A"), (4, "E")]:
            events.extend(pendulum_bar(b, CH[ch_name], ch_name))
        bass = bass_bars(["A", "E", "A", "E"])
    elif lid == 13:
        for b, ch_name in [(1, "D"), (2, "A"), (3, "D"), (4, "E")]:
            events.extend([ev(b, 1, 2, CH[ch_name], ch_name, "D"), ev(b, 3, 1, CH[ch_name], None, "D"), ev(b, 4, 1, CH[ch_name], None, "D")])
        bass = bass_bars(["D", "A", "D", "E"])
    elif lid == 14:
        for b, ch_name in [(1, "A"), (2, "D"), (3, "E"), (4, "A")]:
            events.extend(pendulum_bar(b, CH[ch_name], ch_name))
        bass = bass_bars(["A", "D", "E", "A"])
    elif lid == 15:
        for b, ch_name in [(1, "Am"), (2, "C"), (3, "Am"), (4, "E")]:
            events.extend([ev(b, 1, 2, CH[ch_name], ch_name, "D"), ev(b, 3, 1, CH[ch_name], None, "D"), ev(b, 4, 1, CH[ch_name], None, "U")])
        bass = bass_bars(["A", "C", "A", "E"])
    elif lid == 16:
        for b, ch_name in [(1, "G"), (2, "D"), (3, "Em"), (4, "C")]:
            events.extend(quarters_bar(b, CH[ch_name], ch_name))
        bass = bass_bars(["G", "D", "E", "C"])

    # --- Módulo 2 (17..24) ---
    elif lid == 17:
        for b, ch_name in [(1, "Em"), (2, "G"), (3, "D"), (4, "A")]:
            for i in range(8):
                events.append(ev(b, 1 + i * 0.5, 0.5, CH[ch_name], ch_name if i == 0 else None, "D" if i % 2 == 0 else "U"))
        bass = bass_bars(["E", "G", "D", "A"])
    elif lid == 18:
        for b, ch_name in [(1, "G"), (2, "Em"), (3, "C"), (4, "D")]:
            events.extend(pendulum_bar(b, CH[ch_name], ch_name))
        bass = bass_bars(["G", "E", "C", "D"])
    elif lid == 19:
        for b, ch_name in [(1, "Am"), (2, "Dm"), (3, "C"), (4, "E")]:
            events.extend(pendulum_bar(b, CH[ch_name], ch_name))
        bass = bass_bars(["A", "D", "C", "E"])
    elif lid == 20:
        for b, ch_name in [(1, "Em7"), (2, "G"), (3, "Dsus4"), (4, "Cadd9")]:
            events.extend(pendulum_bar(b, CH[ch_name], ch_name))
        bass = bass_bars(["E", "G", "D", "C"])
    elif lid == 21:
        for b, ch_name in [(1, "C"), (2, "G"), (3, "Am"), (4, "Dm")]:
            root_note = [CH[ch_name][0]]
            events.extend([
                ev(b, 1, 1, root_note, ch_name, "D"),
                ev(b, 2, 1, CH[ch_name], None, "D"),
                ev(b, 3, 1, root_note, None, "D"),
                ev(b, 4, 0.5, CH[ch_name], None, "D"),
                ev(b, 4.5, 0.5, CH[ch_name], None, "U"),
            ])
        bass = bass_bars(["C", "G", "A", "D"])
    elif lid == 22:
        open_bridge = [n(3, 0, 0), n(2, 0, 0), n(1, 0, 0)]
        for b, ch_name in [(1, "Am"), (2, "C"), (3, "G"), (4, "D")]:
            events.extend([
                ev(b, 1.0, 1.0, CH[ch_name], ch_name, "D"),
                ev(b, 2.0, 0.5, CH[ch_name], None, "D"),
                ev(b, 2.5, 1.0, CH[ch_name], None, "U"),
                ev(b, 3.5, 0.5, CH[ch_name], None, "U"),
                ev(b, 4.0, 0.5, CH[ch_name], None, "D"),
                ev(b, 4.5, 0.5, open_bridge, None, "U"),
            ])
        bass = bass_bars(["A", "C", "G", "D"])
    elif lid == 23:
        events = [
            ev(1, 1, 2, CH["Em"], "Em", "D"), ev(1, 3, 2, CH["C"], "C", "D"),
            ev(2, 1, 2, CH["G"], "G", "D"), ev(2, 3, 2, CH["D"], "D", "D"),
        ] + pendulum_bar(3, CH["Em"], "Em") + pendulum_bar(4, CH["G"], "G")
        bass = bass_bars(["E", "G", "E", "G"], eighths=True)
    elif lid == 24:
        for b, ch_name in [(1, "G"), (2, "D"), (3, "Em"), (4, "C")]:
            events.extend(pendulum_bar(b, CH[ch_name], ch_name))
        bass = bass_bars(["G", "D", "E", "C"], eighths=True)

    # --- Módulo 3 (25..32) ---
    elif lid == 25:
        events = [
            ev(1, 1, 2, CH["E5"], "E5", "D"), ev(1, 3, 2, CH["E5"], None, "D"),
            ev(2, 1, 2, CH["A5"], "A5", "D"), ev(2, 3, 2, CH["A5"], None, "D"),
            ev(3, 1, 2, CH["D5"], "D5", "D"), ev(3, 3, 2, CH["A5"], "A5", "D"),
            ev(4, 1, 4, CH["E5"], "E5", "D"),
        ]
        bass = bass_bars(["E", "A", "D", "E"])
    elif lid == 26:
        for b, ch_name in [(1, "E5"), (2, "G5"), (3, "A5"), (4, "E5")]:
            events.extend([ev(b, 1, 1, CH[ch_name], ch_name, "D"), ev(b, 2, 1, CH[ch_name], None, "D"), ev(b, 3, 0.5, CH[ch_name], None, "D"), ev(b, 3.5, 0.5, CH[ch_name], None, "U"), ev(b, 4, 1, CH[ch_name], None, "D")])
        bass = bass_bars(["E", "G", "A", "E"])
    elif lid == 27:
        for b, ch_name in [(1, "F5"), (2, "G5"), (3, "A5_6"), (4, "G5")]:
            lbl = "A5" if ch_name == "A5_6" else ch_name
            events.extend([ev(b, 1, 1, CH[ch_name], lbl, "D"), ev(b, 2, 0.5, CH[ch_name], None, "D"), ev(b, 2.5, 1.5, CH[ch_name], None, "U"), ev(b, 4, 1, CH[ch_name], None, "D")])
        bass = bass_bars(["F", "G", "A", "G"], eighths=True)
    elif lid == 28:
        for b, ch_name in [(1, "B5"), (2, "C5"), (3, "D5_5"), (4, "G5")]:
            lbl = "D5" if ch_name == "D5_5" else ch_name
            events.extend([ev(b, 1, 1, CH[ch_name], lbl, "D"), ev(b, 2, 0.5, CH[ch_name], None, "D"), ev(b, 2.5, 1.5, CH[ch_name], None, "U"), ev(b, 4, 1, CH[ch_name], None, "D")])
        bass = bass_bars(["B", "C", "D", "G"], eighths=True)
    elif lid == 29:
        for b, ch_lbl, rs, rf in [(1, "E5", 6, 0), (2, "E5", 6, 0), (3, "A5", 5, 0), (4, "E5", 6, 0)]:
            for i in range(8):
                tech = "normal" if i in (0, 4) else "pm"
                events.append(ev(b, 1 + i * 0.5, 0.5, [n(rs, rf, 0, tech), n(rs - 1, rf + 2, 1, tech)], ch_lbl if i == 0 else None, "D"))
        bass = bass_bars(["E", "E", "A", "E"], eighths=True)
    elif lid == 30:
        for b, fr, ch_name in [(1, 0, "E5"), (2, 3, "G5"), (3, 5, "A5"), (4, 3, "G5")]:
            for i in range(8):
                tech = "normal" if i in (0, 3, 6) else "pm"
                events.append(ev(b, 1 + i * 0.5, 0.5, [n(6, fr, 0 if fr == 0 else 1, tech), n(5, fr + 2, 3, tech)], ch_name if i == 0 else None, "D"))
        bass = bass_bars(["E", "G", "A", "G"], eighths=True)
    elif lid == 31:
        tuning = "Drop D"
        for b, fr, ch_name in [(1, 0, "D5"), (2, 5, "G5"), (3, 7, "A5"), (4, 3, "F5")]:
            bar_n = [n(6, fr, 0 if fr == 0 else 1), n(5, fr, 0 if fr == 0 else 1), n(4, fr, 0 if fr == 0 else 1)]
            events.extend([ev(b, 1, 0.5, bar_n, ch_name, "D"), ev(b, 1.5, 0.5, bar_n, None, "U"), ev(b, 2, 1, bar_n, None, "D"), ev(b, 3, 1, bar_n, None, "D"), ev(b, 4, 1, bar_n, None, "D")])
        bass = bass_bars(["D", "G", "A", "F"], eighths=True)
    elif lid == 32:
        for b, ch_name in [(1, "F5"), (2, "Bb5"), (3, "Ab5"), (4, "Db5")]:
            events.extend([ev(b, 1, 1, CH[ch_name], ch_name, "D"), ev(b, 2, 0.5, CH[ch_name], None, "D"), ev(b, 2.5, 1, CH[ch_name], None, "U"), ev(b, 3.5, 0.5, CH[ch_name], None, "U"), ev(b, 4, 1, CH[ch_name], None, "D")])
        bass = bass_bars(["F", "Bb", "Ab", "C#"], eighths=True)

    # --- Módulo 4 (33..40) ---
    elif lid == 33:
        for b, ch_name in [(1, "Am"), (2, "Fmaj7"), (3, "C"), (4, "G")]:
            events.extend(quarters_bar(b, CH[ch_name], ch_name))
        bass = bass_bars(["A", "F", "C", "G"])
    elif lid == 34:
        for b, ch_name in [(1, "C"), (2, "F_mini"), (3, "Am"), (4, "F_mini")]:
            lbl = "F_mini" if ch_name == "F_mini" else ch_name
            events.extend([ev(b, 1, 1, CH[ch_name], lbl, "D"), ev(b, 2, 0.5, CH[ch_name], None, "D"), ev(b, 2.5, 1.5, CH[ch_name], None, "U"), ev(b, 4, 1, CH[ch_name], None, "D")])
        bass = bass_bars(["C", "F", "A", "F"])
    elif lid == 35:
        for b, fr, lbl in [(1, 5, "A"), (2, 3, "G"), (3, 1, "F"), (4, 3, "G")]:
            bar6 = [n(s, fr, 1) for s in (6, 2, 1)] + [n(5, fr + 2, 3), n(4, fr + 2, 4), n(3, fr + 1, 2)]
            events.extend([ev(b, 1, 2, bar6, lbl, "D"), ev(b, 3, 2, bar6, None, "D")])
        bass = bass_bars(["A", "G", "F", "G"])
    elif lid == 36:
        for b, ch_name in [(1, "F"), (2, "G"), (3, "Am"), (4, "C")]:
            events.extend(pendulum_bar(b, CH[ch_name], ch_name))
        bass = bass_bars(["F", "G", "A", "C"])
    elif lid == 37:
        for b, ch_name in [(1, "Bm_mini"), (2, "G"), (3, "D"), (4, "A")]:
            events.extend([ev(b, 1, 1, CH[ch_name], ch_name, "D"), ev(b, 2, 1, CH[ch_name], None, "D"), ev(b, 3, 1, CH[ch_name], None, "D"), ev(b, 4, 1, CH[ch_name], None, "U")])
        bass = bass_bars(["B", "G", "D", "A"])
    elif lid == 38:
        for b, ch_name in [(1, "Bm"), (2, "G"), (3, "D"), (4, "A")]:
            events.extend(pendulum_bar(b, CH[ch_name], ch_name))
        bass = bass_bars(["B", "G", "D", "A"])
    elif lid == 39:
        for b, ch_name in [(1, "F#m"), (2, "Bm"), (3, "Gm"), (4, "Bb")]:
            events.extend([ev(b, 1, 1.5, CH[ch_name], ch_name, "D"), ev(b, 2.5, 1.5, CH[ch_name], None, "U"), ev(b, 4, 1, CH[ch_name], None, "D")])
        bass = bass_bars(["F#", "B", "G", "Bb"])
    elif lid == 40:
        for b, ch_name in [(1, "C"), (2, "G"), (3, "Bm"), (4, "F")]:
            events.extend(pendulum_bar(b, CH[ch_name], ch_name))
        bass = bass_bars(["C", "G", "B", "F"], eighths=True)

    # --- Módulo 5 (41..48) ---
    elif lid == 41:
        arps = [
            (1, "Em", [(6, 0, 0), (4, 2, 3), (3, 0, 0), (2, 0, 0), (1, 0, 0), (2, 0, 0), (3, 0, 0), (4, 2, 3)]),
            (2, "C", [(5, 3, 3), (4, 2, 2), (3, 0, 0), (2, 1, 1), (1, 0, 0), (2, 1, 1), (3, 0, 0), (4, 2, 2)]),
            (3, "G", [(6, 3, 2), (4, 0, 0), (3, 0, 0), (2, 0, 0), (1, 3, 3), (2, 0, 0), (3, 0, 0), (4, 0, 0)]),
            (4, "D", [(4, 0, 0), (3, 2, 1), (2, 3, 3), (1, 2, 2), (2, 3, 3), (3, 2, 1), (1, 2, 2), (2, 3, 3)]),
        ]
        for b, lbl, seq in arps:
            for i, (s, fr, fg) in enumerate(seq):
                events.append(ev(b, 1 + i * 0.5, 0.5, [n(s, fr, fg)], lbl if i == 0 else None, "D" if i % 2 == 0 else "U"))
        bass = bass_bars(["E", "C", "G", "D"])
    elif lid == 42:
        arps = [
            (1, "Bm", [(5, 2, 1), (4, 4, 3), (3, 4, 4), (2, 3, 2), (1, 2, 1), (2, 3, 2), (3, 4, 4), (4, 4, 3)]),
            (2, "G", [(6, 3, 2), (5, 2, 1), (4, 0, 0), (3, 0, 0), (2, 0, 0), (3, 0, 0), (4, 0, 0), (5, 2, 1)]),
            (3, "A", [(5, 0, 0), (4, 2, 1), (3, 2, 2), (2, 2, 3), (1, 0, 0), (2, 2, 3), (3, 2, 2), (4, 2, 1)]),
            (4, "Bm", [(5, 2, 1), (4, 4, 3), (3, 4, 4), (2, 3, 2), (1, 2, 1), (2, 3, 2), (3, 4, 4), (4, 4, 3)]),
        ]
        for b, lbl, seq in arps:
            for i, (s, fr, fg) in enumerate(seq):
                events.append(ev(b, 1 + i * 0.5, 0.5, [n(s, fr, fg)], lbl if i == 0 else None, "D" if i % 2 == 0 else "U"))
        bass = bass_bars(["B", "G", "A", "B"], eighths=True)
    elif lid == 43:
        for b, ch_a, ch_b in [(1, "A", "Asus2"), (2, "Asus4", "A"), (3, "D", "Dsus2"), (4, "Dsus4", "D")]:
            events.extend([ev(b, 1, 2, CH[ch_a], ch_a, "D"), ev(b, 3, 1, CH[ch_b], ch_b, "D"), ev(b, 4, 1, CH[ch_b], None, "U")])
        bass = bass_bars(["A", "A", "D", "D"])
    elif lid == 44:
        triads = [
            (1, "G", [n(3, 7, 2), n(2, 8, 3), n(1, 7, 1)]),
            (2, "D", [n(3, 7, 3), n(2, 7, 3), n(1, 5, 1)]),
            (3, "Em", [n(3, 9, 3), n(2, 8, 2), n(1, 7, 1)]),
            (4, "C", [n(3, 5, 1), n(2, 5, 1), n(1, 3, 1)]),
        ]
        for b, lbl, tri in triads:
            events.extend([ev(b, 1, 1, tri, lbl, "D"), ev(b, 2.5, 1, tri, None, "U"), ev(b, 4, 1, tri, None, "D")])
        bass = bass_bars(["G", "D", "E", "C"])
    elif lid == 45:
        triads = [
            (1, "Am", [n(3, 5, 1), n(2, 5, 1), n(1, 5, 1)]),
            (2, "F", [n(3, 5, 1), n(2, 6, 2), n(1, 5, 1)]),
            (3, "C", [n(3, 5, 2), n(2, 5, 3), n(1, 3, 1)]),
            (4, "G", [n(3, 4, 2), n(2, 3, 1), n(1, 3, 1)]),
        ]
        for b, lbl, tri in triads:
            events.extend(pendulum_bar(b, tri, lbl))
        bass = bass_bars(["A", "F", "C", "G"])
    elif lid == 46:
        drum = "indie_disco_4x4"
        triads = [
            (1, "Em", [n(3, 9, 3), n(2, 8, 2), n(1, 7, 1)]),
            (2, "Am", [n(3, 5, 1), n(2, 5, 1), n(1, 5, 1)]),
            (3, "Bm", [n(3, 7, 1), n(2, 7, 1), n(1, 7, 1)]),
            (4, "Em", [n(3, 9, 3), n(2, 8, 2), n(1, 7, 1)]),
        ]
        events = [ev(b, beat + 0.5, 0.4, tri, lbl if beat == 1 else None, "U") for b, lbl, tri in triads for beat in (1, 2, 3, 4)]
        bass = bass_bars(["E", "A", "B", "E"], eighths=True)
    elif lid == 47:
        for b, fr, lbl in [(1, 7, "E"), (2, 10, "G"), (3, 5, "D"), (4, 3, "C")]:
            oct_n = [n(5, fr, 1), n(3, fr + 2, 3)]
            for i in range(8):
                events.append(ev(b, 1 + i * 0.5, 0.5, oct_n, lbl if i == 0 else None, "D" if i % 2 == 0 else "U"))
        bass = bass_bars(["E", "G", "D", "C"], eighths=True)
    elif lid == 48:
        for b, ch_name in [(1, "Em7"), (2, "Cadd9"), (3, "G"), (4, "Dsus2")]:
            events.extend([ev(b, 1, 1.5, CH[ch_name], ch_name, "D"), ev(b, 2.5, 1, CH[ch_name], None, "U"), ev(b, 3.5, 0.5, CH[ch_name], None, "U"), ev(b, 4, 1, CH[ch_name], None, "D")])
        bass = bass_bars(["E", "C", "G", "D"])

    # --- Módulo 6 (49..56) ---
    elif lid == 49:
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        notes_seq = [(6, 5, 1), (6, 8, 4), (5, 5, 1), (5, 7, 3), (4, 5, 1), (4, 7, 3), (3, 5, 1), (3, 7, 3), (2, 5, 1), (2, 8, 4), (1, 5, 1), (1, 8, 4), (1, 5, 1), (2, 8, 4), (2, 5, 1), (3, 7, 3)]
        events = [ev(1 + i // 4, 1 + i % 4, 1, [n(s, fr, fg)], "Am" if i == 0 else None, "D" if i % 2 == 0 else "U") for i, (s, fr, fg) in enumerate(notes_seq)]
        bass = bass_bars(["A", "G", "F", "E"])
    elif lid == 50:
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        zigzag = [(4, 5, 1), (4, 7, 3), (3, 5, 1), (4, 7, 3), (3, 5, 1), (3, 7, 3), (2, 5, 1), (3, 7, 3), (2, 5, 1), (2, 8, 4), (1, 5, 1), (2, 8, 4), (2, 5, 1), (3, 7, 3), (3, 5, 1), (4, 7, 3)]
        events = [ev(1 + i // 4, 1 + i % 4, 1, [n(s, fr, fg)], "Am" if i == 0 else None, "D" if i % 2 == 0 else "U") for i, (s, fr, fg) in enumerate(zigzag)]
        bass = bass_bars(["A", "C", "G", "A"])
    elif lid == 51:
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        events = [
            ev(1, 1, 1, [n(4, 5, 1)], "Am", "D"), ev(1, 2, 1, [n(4, 7, 3, "ho")]), ev(1, 3, 1, [n(3, 5, 1)], None, "D"), ev(1, 4, 1, [n(3, 7, 3, "ho")]),
            ev(2, 1, 1, [n(2, 5, 1)], "G", "D"), ev(2, 2, 1, [n(2, 8, 4, "ho")]), ev(2, 3, 2, [n(3, 7, 3, "vibrato")], None, "D"),
            ev(3, 1, 1, [n(5, 5, 1)], "F", "D"), ev(3, 2, 1, [n(5, 7, 3, "ho")]), ev(3, 3, 1, [n(4, 5, 1)], None, "D"), ev(3, 4, 1, [n(4, 7, 3, "ho")]),
            ev(4, 1, 2, [n(3, 5, 1)], "Am", "D"), ev(4, 3, 2, [n(4, 7, 3, "vibrato")], None, "D"),
        ]
        bass = bass_bars(["A", "G", "F", "A"])
    elif lid == 52:
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        events = [
            ev(1, 1, 0.5, [n(3, 5, 1)], "Am", "D"), ev(1, 1.5, 0.5, [n(3, 7, 3, "ho")]), ev(1, 2, 0.5, [n(3, 5, 1, "po")]), ev(1, 2.5, 1.5, [n(4, 7, 3, "vibrato")]),
            ev(2, 1, 0.5, [n(2, 5, 1)], "G", "D"), ev(2, 1.5, 0.5, [n(2, 8, 4, "ho")]), ev(2, 2, 0.5, [n(2, 5, 1, "po")]), ev(2, 2.5, 1.5, [n(3, 7, 3, "vibrato")]),
            ev(3, 1, 0.5, [n(1, 5, 1)], "F", "D"), ev(3, 1.5, 0.5, [n(1, 8, 4, "ho")]), ev(3, 2, 0.5, [n(1, 5, 1, "po")]), ev(3, 2.5, 1.5, [n(2, 8, 4)]),
            ev(4, 1, 1, [n(2, 5, 1)], "Am", "D"), ev(4, 2, 1, [n(3, 7, 3, "po")]), ev(4, 3, 2, [n(4, 7, 3, "vibrato")]),
        ]
        bass = bass_bars(["A", "G", "F", "A"])
    elif lid == 53:
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        events = [
            ev(1, 1, 1, [n(4, 5, 1)], "Am", "D"), ev(1, 2, 1, [n(4, 7, 3, "slide_up")]), ev(1, 3, 2, [n(3, 5, 1, "vibrato")]),
            ev(2, 1, 1, [n(3, 7, 3)], "G", "D"), ev(2, 2, 1, [n(3, 9, 3, "slide_up")]), ev(2, 3, 2, [n(2, 8, 2, "vibrato")]),
            ev(3, 1, 1, [n(2, 8, 2)], "F", "D"), ev(3, 2, 1, [n(2, 10, 3, "slide_up")]), ev(3, 3, 2, [n(1, 8, 1, "vibrato")]),
            ev(4, 1, 1, [n(3, 9, 3)], "Am", "D"), ev(4, 2, 1, [n(3, 7, 3, "slide_down")]), ev(4, 3, 2, [n(4, 7, 3, "vibrato")]),
        ]
        bass = bass_bars(["A", "G", "F", "A"])
    elif lid == 54:
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        events = [
            ev(1, 1, 2, [n(3, 7, 3, "bend_full")], "Am", "D"), ev(1, 3, 2, [n(3, 5, 1, "vibrato")]),
            ev(2, 1, 2, [n(2, 8, 3, "bend_full")], "G", "D"), ev(2, 3, 2, [n(1, 5, 1)]),
            ev(3, 1, 1, [n(3, 7, 3, "bend_half")], "F", "D"), ev(3, 2, 1, [n(3, 7, 3)]), ev(3, 3, 2, [n(3, 5, 1, "vibrato")]),
            ev(4, 1, 2, [n(2, 8, 3, "bend_full")], "Am", "D"), ev(4, 3, 2, [n(2, 10, 3, "vibrato")]),
        ]
        bass = bass_bars(["A", "G", "F", "A"])
    elif lid == 55:
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        events = [
            ev(1, 1, 4, [n(3, 5, 1, "vibrato")], "Am", "D"),
            ev(2, 1, 4, [n(2, 8, 4, "vibrato")], "G", "D"),
            ev(3, 1, 4, [n(2, 6, 2, "vibrato")], "F", "D"),
            ev(4, 1, 4, [n(4, 7, 3, "vibrato")], "Am", "D"),
        ]
        bass = bass_bars(["A", "G", "F", "A"])
    elif lid == 56:
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        events = [
            ev(1, 1, 1, [n(3, 5, 1)], "Am", "D"), ev(1, 2, 0.5, [n(3, 7, 3)], None, "U"), ev(1, 2.5, 1.5, [n(2, 5, 1, "vibrato")], None, "D"),
            ev(2, 3, 1, [n(2, 8, 4)], "G", "D"), ev(2, 4, 1, [n(2, 5, 1)]),
            ev(3, 1, 1, [n(3, 7, 3, "bend_full")], "F", "D"), ev(3, 2, 1, [n(3, 5, 1)]), ev(3, 3, 2, [n(4, 7, 3, "vibrato")]),
            ev(4, 3, 2, [n(4, 7, 3, "vibrato")], "Am", "D"),
        ]
        bass = bass_bars(["A", "G", "F", "A"])

    # --- Módulo 7 (57..64) ---
    elif lid == 57:
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        events = [
            ev(1, 1, 1, [n(4, 5, 1)], "Am", "D"), ev(1, 2, 1, [n(4, 7, 3)]), ev(1, 3, 1, [n(3, 5, 1)]), ev(1, 4, 1, [n(3, 7, 3)]),
            ev(2, 1, 1, [n(3, 9, 3, "slide_up")], "G", "D"), ev(2, 2, 1, [n(2, 8, 1)]), ev(2, 3, 1, [n(2, 10, 3)]), ev(2, 4, 1, [n(1, 8, 1)]),
            ev(3, 1, 1, [n(1, 10, 3)], "F", "D"), ev(3, 2, 1, [n(1, 8, 1)]), ev(3, 3, 1, [n(2, 10, 3)]), ev(3, 4, 1, [n(2, 8, 1)]),
            ev(4, 1, 1, [n(3, 9, 3)], "Am", "D"), ev(4, 2, 1, [n(3, 7, 3, "slide_down")]), ev(4, 3, 2, [n(4, 7, 3, "vibrato")]),
        ]
        bass = bass_bars(["A", "G", "F", "A"], eighths=True)
    elif lid == 58:
        events = [
            ev(1, 1, 1, [n(4, 2, 1)], "A", "D"), ev(1, 2, 1, [n(4, 4, 3)]), ev(1, 3, 1, [n(3, 2, 1)]), ev(1, 4, 1, [n(3, 4, 3)]),
            ev(2, 1, 1, [n(2, 2, 1)], "D", "D"), ev(2, 2, 1, [n(2, 5, 4)]), ev(2, 3, 2, [n(1, 2, 1, "vibrato")]),
            ev(3, 1, 1, [n(1, 5, 4)], "E", "D"), ev(3, 2, 1, [n(1, 2, 1)]), ev(3, 3, 1, [n(2, 5, 4)]), ev(3, 4, 1, [n(2, 2, 1)]),
            ev(4, 1, 2, [n(3, 4, 3, "slide_down")], "A", "D"), ev(4, 3, 2, [n(3, 2, 1, "vibrato")]),
        ]
        bass = bass_bars(["A", "D", "E", "A"])
    elif lid == 59:
        scale_ov = {"root": "A", "type": "natural_minor", "box": 1}
        events = [
            ev(1, 1, 2, [n(3, 5, 1, "vibrato")], "Am", "D"), ev(1, 3, 2, [n(2, 5, 1)]),
            ev(2, 1, 2, [n(2, 6, 2, "vibrato")], "F", "D"), ev(2, 3, 2, [n(3, 5, 1)]),
            ev(3, 1, 2, [n(2, 5, 1, "vibrato")], "C", "D"), ev(3, 3, 2, [n(2, 8, 4)]),
            ev(4, 1, 2, [n(2, 8, 4, "vibrato")], "G", "D"), ev(4, 3, 2, [n(3, 7, 3)]),
        ]
        bass = bass_bars(["A", "F", "C", "G"])
    elif lid == 60:
        events = [
            ev(1, 1, 1, [n(3, 5, 1), n(2, 5, 1)], "Am", "D"), ev(1, 2, 1, [n(3, 7, 3, "ho"), n(2, 5, 1)]), ev(1, 3, 2, [n(3, 5, 1), n(2, 5, 1)]),
            ev(2, 1, 1, [n(4, 5, 1), n(3, 5, 1)], "G", "D"), ev(2, 2, 1, [n(4, 7, 3, "ho"), n(3, 5, 1)]), ev(2, 3, 2, [n(4, 5, 1), n(3, 5, 1)]),
            ev(3, 1, 1, [n(3, 5, 1), n(2, 6, 2)], "F", "D"), ev(3, 2, 1, [n(3, 7, 3), n(2, 8, 4)]), ev(3, 3, 2, [n(3, 5, 1), n(2, 5, 1)]),
            ev(4, 1, 4, [n(4, 7, 3), n(3, 5, 1)], "Am", "D"),
        ]
        bass = bass_bars(["A", "G", "F", "A"])
    elif lid == 61:
        scale_ov = {"root": "A", "type": "natural_minor", "box": 1}
        aeol = [(5, 5, 1), (5, 7, 3), (5, 8, 4), (4, 5, 1), (4, 7, 3), (3, 4, 1), (3, 5, 2), (3, 7, 4), (2, 5, 1), (2, 6, 2), (2, 8, 4), (1, 5, 1), (1, 7, 3), (1, 8, 4), (2, 8, 4), (2, 5, 1)]
        events = [ev(1 + i // 4, 1 + i % 4, 1, [n(s, fr, fg)], "Am" if i == 0 else None, "D" if i % 2 == 0 else "U") for i, (s, fr, fg) in enumerate(aeol)]
        bass = bass_bars(["A", "F", "G", "A"])
    elif lid == 62:
        events = [
            ev(1, 1, 1, [n(6, 0, 0)], "Em", "D"), ev(1, 2, 1, [n(2, 8, 2), n(1, 7, 1)], None, "U"), ev(1, 3, 1, [n(6, 0, 0)], None, "D"), ev(1, 4, 1, [n(2, 10, 4), n(1, 8, 2)], None, "U"),
            ev(2, 1, 1, [n(5, 3, 1)], "C", "D"), ev(2, 2, 1, [n(2, 5, 2), n(1, 3, 1)], None, "U"), ev(2, 3, 1, [n(5, 3, 1)], None, "D"), ev(2, 4, 1, [n(2, 8, 4), n(1, 7, 3)], None, "U"),
            ev(3, 1, 1, [n(6, 3, 1)], "G", "D"), ev(3, 2, 1, [n(2, 3, 1), n(1, 3, 1)], None, "U"), ev(3, 3, 1, [n(6, 3, 1)], None, "D"), ev(3, 4, 1, [n(2, 5, 3), n(1, 3, 1)], None, "U"),
            ev(4, 1, 2, [n(4, 0, 0)], "D", "D"), ev(4, 3, 2, [n(2, 3, 3), n(1, 2, 2)], None, "U"),
        ]
        bass = bass_bars(["E", "C", "G", "D"])
    elif lid == 63:
        events = [
            ev(1, 1, 2, [n(1, 12, 3, "harmonic")], "Em", "D"), ev(1, 3, 2, [n(2, 12, 3, "harmonic")], None, "D"),
            ev(2, 1, 2, [n(3, 12, 3, "harmonic")], "G", "D"), ev(2, 3, 2, [n(4, 12, 3, "harmonic")], None, "D"),
            ev(3, 1, 2, [n(3, 7, 1, "harmonic")], "D", "D"), ev(3, 3, 2, [n(2, 7, 1, "harmonic")], None, "D"),
            ev(4, 1, 4, [n(1, 12, 3, "harmonic"), n(2, 12, 3, "harmonic")], "Em", "D"),
        ]
        bass = bass_bars(["E", "G", "D", "E"])
    elif lid == 64:
        scale_ov = {"root": "E", "type": "natural_minor", "box": 1}
        events = [
            ev(1, 1, 0.5, [n(1, 12, 4)], "Em", "D"), ev(1, 1.5, 0.5, [n(2, 12, 3)]), ev(1, 2, 1, [n(1, 15, 4)]), ev(1, 3, 1, [n(1, 14, 3)]), ev(1, 4, 1, [n(1, 12, 1)]),
            ev(2, 1, 1, [n(2, 13, 2)], "C", "D"), ev(2, 2, 1, [n(1, 12, 1)]), ev(2, 3, 2, [n(2, 15, 4, "vibrato")]),
            ev(3, 1, 1, [n(1, 15, 4)], "G", "D"), ev(3, 2, 1, [n(1, 14, 3)]), ev(3, 3, 1, [n(1, 12, 1)]), ev(3, 4, 1, [n(2, 12, 1)]),
            ev(4, 1, 2, [n(1, 14, 3, "vibrato")], "D", "D"), ev(4, 3, 2, [n(1, 12, 1, "vibrato")]),
        ]
        bass = bass_bars(["E", "C", "G", "D"], eighths=True)

    # --- Módulo 8 (65..72) ---
    elif lid == 65:
        time_sig = "6/8"
        arps68 = [
            (1, "Em", [(6, 0, 0), (3, 0, 0), (2, 0, 0), (1, 0, 0), (2, 0, 0), (3, 0, 0)]),
            (2, "C", [(5, 3, 3), (3, 0, 0), (2, 1, 1), (1, 0, 0), (2, 1, 1), (3, 0, 0)]),
            (3, "G", [(6, 3, 2), (3, 0, 0), (2, 0, 0), (1, 3, 3), (2, 0, 0), (3, 0, 0)]),
            (4, "D", [(4, 0, 0), (3, 2, 1), (2, 3, 3), (1, 2, 2), (2, 3, 3), (3, 2, 1)]),
        ]
        for b, lbl, seq in arps68:
            for beat_i, (s, fr, fg) in enumerate(seq, start=1):
                events.append(ev(b, beat_i, 1, [n(s, fr, fg)], lbl if beat_i == 1 else None, "D" if beat_i in (1, 4) else "U"))
        bass = bass_bars(["E", "C", "G", "D"], beats_per_bar=6)
    elif lid == 66:
        time_sig = "7/8"
        drum = "math_7_8"
        for b, lbl, frets in [(1, "F#m", [9, 9, 10, 9, 7, 9, 10]), (2, "Em", [7, 7, 9, 7, 5, 7, 9]), (3, "D", [5, 5, 7, 5, 4, 5, 7]), (4, "C#m", [4, 4, 5, 4, 2, 4, 5])]:
            for beat_i, fr in enumerate(frets, start=1):
                events.append(ev(b, beat_i, 1, [n(5, fr, 1)], lbl if beat_i == 1 else None, "D" if beat_i in (1, 3, 5) else "U"))
        bass = bass_bars([42, 40, 38, 37], beats_per_bar=7)
    elif lid == 67:
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        events = [
            ev(1, 1, 1, [n(4, 7, 3)], "Am", "D"), ev(1, 2, 1, [n(3, 5, 1)]), ev(1, 3, 2, [n(2, 5, 1, "vibrato")]),
            ev(2, 1, 2, [n(2, 7, 3, "vibrato")], "D", "D"), ev(2, 3, 1, [n(2, 5, 1)]), ev(2, 4, 1, [n(3, 7, 3)]),
            ev(3, 1, 1, [n(3, 5, 1)], "Am", "D"), ev(3, 2, 1, [n(2, 8, 4)]), ev(3, 3, 2, [n(2, 7, 3, "vibrato")]),
            ev(4, 1, 2, [n(2, 5, 1)], "D", "D"), ev(4, 3, 2, [n(4, 7, 3, "vibrato")]),
        ]
        bass = bass_bars(["A", "D", "A", "D"])
    elif lid == 68:
        events = [
            ev(1, 1, 0.5, [n(3, 5, 1)], "Am", "D"), ev(1, 1.5, 0.5, [n(3, 7, 3, "ho")]), ev(1, 2, 1, [n(3, 9, 4, "ho")]),
            ev(1, 3, 0.5, [n(2, 6, 1)], None, "D"), ev(1, 3.5, 0.5, [n(2, 8, 3, "ho")]), ev(1, 4, 1, [n(2, 10, 4, "ho")]),
            ev(2, 1, 0.5, [n(1, 7, 1)], "G", "D"), ev(2, 1.5, 0.5, [n(1, 8, 2, "ho")]), ev(2, 2, 2, [n(1, 10, 4, "vibrato")]),
            ev(3, 1, 0.5, [n(1, 10, 4)], "F", "D"), ev(3, 1.5, 0.5, [n(1, 8, 2, "po")]), ev(3, 2, 1, [n(1, 7, 1, "po")]),
            ev(3, 3, 0.5, [n(2, 10, 4)], None, "D"), ev(3, 3.5, 0.5, [n(2, 8, 3, "po")]), ev(3, 4, 1, [n(2, 6, 1, "po")]),
            ev(4, 1, 2, [n(3, 9, 4, "slide_down")], "Am", "D"), ev(4, 3, 2, [n(3, 5, 1, "vibrato")]),
        ]
        bass = bass_bars(["A", "G", "F", "A"], eighths=True)
    elif lid == 69:
        events = [
            ev(1, 1, 0.5, [n(2, 12, 2, "tap")], "Am", "D"), ev(1, 1.5, 0.5, [n(2, 5, 1, "po")]), ev(1, 2, 1, [n(2, 8, 4, "ho")]),
            ev(1, 3, 0.5, [n(2, 12, 2, "tap")]), ev(1, 3.5, 0.5, [n(2, 5, 1, "po")]), ev(1, 4, 1, [n(2, 8, 4, "ho")]),
            ev(2, 1, 0.5, [n(1, 12, 2, "tap")], "G", "D"), ev(2, 1.5, 0.5, [n(1, 5, 1, "po")]), ev(2, 2, 1, [n(1, 8, 4, "ho")]),
            ev(2, 3, 0.5, [n(1, 12, 2, "tap")]), ev(2, 3.5, 0.5, [n(1, 5, 1, "po")]), ev(2, 4, 1, [n(1, 8, 4, "ho")]),
            ev(3, 1, 0.5, [n(2, 13, 2, "tap")], "F", "D"), ev(3, 1.5, 0.5, [n(2, 6, 1, "po")]), ev(3, 2, 2, [n(2, 10, 4, "ho")]),
            ev(4, 1, 2, [n(1, 12, 4, "vibrato")], "Am", "D"), ev(4, 3, 2, [n(2, 10, 3, "vibrato")]),
        ]
        bass = bass_bars(["A", "G", "F", "A"], eighths=True)
    elif lid == 70:
        events = [
            ev(1, 1, 1.5, CH["E5"], "E5", "D"), ev(1, 2.5, 0.5, [n(3, 2, 1)], None, "D"), ev(1, 3, 1, [n(3, 4, 3, "slide_up")]), ev(1, 4, 1, [n(2, 3, 2)]),
            ev(2, 1, 1.5, CH["G5"], "G5", "D"), ev(2, 2.5, 0.5, [n(4, 5, 1)], None, "D"), ev(2, 3, 2, [n(3, 4, 2, "vibrato")]),
            ev(3, 1, 1.5, CH["A5"], "A5", "D"), ev(3, 2.5, 0.5, [n(3, 5, 1)], None, "D"), ev(3, 3, 1, [n(3, 7, 3, "bend_full")]), ev(3, 4, 1, [n(3, 5, 1)]),
            ev(4, 1, 2, CH["E5"], "E5", "D"), ev(4, 3, 2, [n(2, 5, 3, "vibrato"), n(1, 3, 1)]),
        ]
        bass = bass_bars(["E", "G", "A", "E"], eighths=True)
    elif lid == 71:
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        events = [
            ev(1, 1, 2, [n(4, 7, 3, "vibrato")], "Am", "D"), ev(1, 3, 2, [n(3, 5, 1, "vibrato")]),
            ev(2, 1, 1, [n(3, 7, 3)], "G", "D"), ev(2, 2, 1, [n(3, 9, 3, "slide_up")]), ev(2, 3, 1, [n(2, 8, 1)]), ev(2, 4, 1, [n(2, 10, 3)]),
            ev(3, 1, 1, [n(1, 8, 1)], "F", "D"), ev(3, 2, 1, [n(1, 10, 3)]), ev(3, 3, 2, [n(1, 12, 4, "vibrato")]),
            ev(4, 1, 2, [n(1, 15, 3, "bend_full")], "Am", "D"), ev(4, 3, 2, [n(1, 17, 4, "vibrato")]),
        ]
        bass = bass_bars(["A", "G", "F", "A"], eighths=True)
    else:  # 72
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        events = [
            ev(1, 1, 0.5, [n(3, 5, 1)], "Am", "D"), ev(1, 1.5, 0.5, [n(3, 7, 3, "ho")]), ev(1, 2, 1, [n(2, 5, 1)]), ev(1, 3, 2, [n(2, 8, 3, "bend_full")]),
            ev(2, 1, 1, [n(1, 8, 1)], "G", "D"), ev(2, 2, 1, [n(1, 10, 3, "slide_up")]), ev(2, 3, 2, [n(1, 12, 4, "vibrato")]),
            ev(3, 1, 0.5, [n(1, 10, 3)], "F", "D"), ev(3, 1.5, 0.5, [n(1, 8, 1, "po")]), ev(3, 2, 1, [n(2, 10, 3)]), ev(3, 3, 2, [n(2, 10, 3, "bend_full")]),
            ev(4, 1, 1, [n(1, 12, 4)], "Am", "D"), ev(4, 2, 1, [n(1, 15, 4, "bend_full")]), ev(4, 3, 2, [n(1, 17, 4, "vibrato")]),
        ]
        bass = bass_bars(["A", "G", "F", "A"], eighths=True)

    return {
        "version": 3,
        "time_signature": time_sig,
        "tuning": tuning,
        "total_bars": 4,
        "scale_overlay": scale_ov,
        "pivot_fingers": pivots,
        "strum_pattern": strum,
        "practice_stages": [
            {"id": "phase1", "label": "Fase 1 · Técnica con Guía", "speed_pct": 65, "mute_guide": False, "goal_loops": 2},
            {"id": "phase2", "label": "Fase 2 · Fluidez Rítmica", "speed_pct": 85, "mute_guide": False, "goal_loops": 2},
            {"id": "phase3", "label": "Fase 3 · Prueba Solo Banda", "speed_pct": 100, "mute_guide": True, "goal_loops": 2},
        ],
        "backing": {"drum_style": drum, "bass_events": bass, "keys_events": []},
        "events": events,
    }


def build_pedagogy_fields(lid, mod_id, title, duration_min, diff_tag, bpm, objective, trick_title, trick_method, trick_body, pivots, strum):
    """Genera theory_md extenso sin jerga, step_by_step_plan (3 bloques), troubleshooting y pass_criteria."""
    m0 = 3
    m1 = max(8, round(duration_min * 0.55))
    strum_visual = " ".join("↓" if t == "D" else ("↑" if t == "U" else "(↓/↑)") for t in strum)
    pivot_note = (
        f"En esta clase tienes **dedo(s) pivote ({', '.join(str(p) for p in pivots)})**: verás un halo dorado en el mástil indicando qué dedo NO debes despegar al cambiar."
        if pivots else
        "Mantén el pulgar relajado detrás de la mitad del mástil (sin apretar como una tenaza) y deja caer los hombros."
    )

    if mod_id == 1:
        zero_explain = (
            "### Qué estás viendo en pantalla (explicado desde cero)\n"
            "- **Las 6 líneas horizontales (Tablatura):** representan las 6 cuerdas de tu guitarra. La línea de **abajo** es la **6ª cuerda (la más gruesa, arriba cerca de tu barbilla)** y la de **arriba** es la **1ª cuerda (la más fina)**.\n"
            "- **Los números dentro de las cajitas:** te dicen en qué **traste (espacio entre barritas metálicas)** debes pisar. Un **`0`** significa tocar esa cuerda **al aire** (sin pisar nada con la mano izquierda).\n"
            "- **El diagrama de Anatomía arriba:** haz clic en cualquier parte de la guitarra eléctrica para ver dónde está el selector de pastillas, el puente y cómo ajustar el volumen y tono."
        )
    else:
        zero_explain = (
            "### Cómo entender y tocar este ejercicio sin agobios\n"
            f"- **Traducción rápida:** {pivot_note}\n"
            f"- **Dirección de tu mano derecha (Mano Péndulo):** sigue la barra iluminada encima de la tablatura (`{strum_visual}`). Las flechas entre paréntesis son movimientos suaves en el aire para no perder el ritmo.\n"
            "- **Si algún número te confunde:** pulsa el botón **❓ Ver Guía Cero** arriba a la derecha o lee la franja azul del *Traductor en Vivo*."
        )

    theory_md = (
        f"## Objetivo de hoy\n{objective}\n\n"
        f"{zero_explain}\n\n"
        f"## El truco clave ({trick_method})\n"
        f"**{trick_title}:** {trick_body}\n\n"
        f"## Cómo sacar el máximo partido a estos {duration_min} minutos\n"
        f"- Empieza siempre escuchando **1 vuelta sin tocar** en **Fase 1 (65% · {round(bpm * 0.65)} BPM)** mientras observas cómo se iluminan los trastes por colores (1=Índice azul, 2=Medio verde, 3=Anular naranja, 4=Meñique morado).\n"
        f"- Activa **Modo Espera (Wait)** las primeras dos veces si necesitas que la banda se detenga en cada nota hasta que coloques tus dedos sin prisa.\n"
        f"- Cuando encadenes 2 vueltas cómodas en Fase 2 (85%), pasa a **Fase 3 (100% Solo Banda)** para sentir cómo suena tu guitarra liderando al bajo y la batería."
    )

    step_by_step_plan = [
        {
            "minutes": f"0-{m0} min",
            "title": "Preparación y postura sin tensión",
            "task": f"Comprueba afinación, aplica el truco '{trick_title}' en seco sin música y escucha 1 vuelta en Fase 1 (65%) mirando el Traductor en Vivo.",
        },
        {
            "minutes": f"{m0}-{m1} min",
            "title": "Práctica guiada en escalera (65% a 85%)",
            "task": f"Toca junto a la guitarra guía cuidando el patrón ({strum_visual}). Si necesitas tiempo para colocar dedos, marca 'Modo Espera' una vuelta y luego retíralo.",
        },
        {
            "minutes": f"{m1}-{duration_min} min",
            "title": "Aplicación musical Solo Banda y Repertorio",
            "task": "Completa 2 vueltas en Fase 3 (100% Solo Banda) escuchando bombo y bajo, y abre una de las canciones Indie/Rock desbloqueadas abajo para aplicar el gesto.",
        },
    ]

    # Troubleshooting contextualizado por bloque temático
    if mod_id == 1:
        troubleshooting = [
            {
                "problem": "¿La cuerda suena apagada o hace un zumbido metálico (trastea)?",
                "fix": "Acerca la punta del dedo justo detrás de la varilla metálica derecha del traste (no en el centro) sin subir encima del hierro.",
            },
            {
                "problem": "¿La púa se engancha o se gira entre tus dedos?",
                "fix": "Deja asomar solo 3-4 mm de punta e inclínala 45° hacia el suelo para que resbale suave sobre la cuerda.",
            },
            {
                "problem": "¿Te duele el pulgar izquierdo o la muñeca?",
                "fix": "Baja el pulgar a la mitad trasera del mástil y suelta el aire: no necesitas apretar como una pinza si pisas cerca de la varilla.",
            },
        ]
    elif mod_id in (2, 3):
        troubleshooting = [
            {
                "problem": "¿Algunas cuerdas del acorde no suenan al rasguear?",
                "fix": "Arquea más los dedos como si sujetaras una mandarina para que la barriga de un dedo no roce la cuerda inferior.",
            },
            {
                "problem": "¿Se te para la mano derecha cada vez que cambias de acorde?",
                "fix": "Mantén la Mano Péndulo oscilando y empieza a levantar la mano izquierda en la última flecha arriba '↑' del compás anterior.",
            },
        ]
    elif mod_id == 4:
        troubleshooting = [
            {
                "problem": "¿Con distorsión suena un barullo de ruido sucio?",
                "fix": "Deja la barriga del dedo índice rozando suavemente las cuerdas agudas 1-2-3 para mantenerlas en silencio mientras atacas las graves.",
            },
            {
                "problem": "¿El Palm Mute apaga la nota por completo sin tono?",
                "fix": "Tu palma está demasiado adelantada hacia el mástil: retrocede 1 cm hasta apoyar justo encima de las selletas metálicas del puente.",
            },
        ]
    elif mod_id == 5:
        troubleshooting = [
            {
                "problem": "¿En la cejilla no suenan las cuerdas 2ª o 3ª?",
                "fix": "Gira el dedo índice unos 20° hacia el lado del pulgar para apoyar su borde óseo duro en vez de la yema blanda, o usa hoy la variante Mini-Cejilla.",
            },
            {
                "problem": "¿Se cansa el músculo entre el pulgar y el índice a los 15 segundos?",
                "fix": "Deja de apretar con el pulgar: tira ligeramente del codo izquierdo hacia atrás usando el peso del brazo como palanca.",
            },
        ]
    elif mod_id == 6:
        troubleshooting = [
            {
                "problem": "¿El arpegio suena entrecortado en vez de envolvente?",
                "fix": "No levantes los dedos de la mano izquierda nota a nota: deja el molde completo del acorde puesto todo el compás.",
            },
            {
                "problem": "¿En las octavas o tríadas se cuelan cuerdas graves que ensucian?",
                "fix": "Toca despacio cuerda por cuerda verificando que la punta y barriga de tu dedo índice silencian las cuerdas vecinas que no deben sonar.",
            },
        ]
    else:
        troubleshooting = [
            {
                "problem": "¿Tus ligados (h/p) o slides pierden volumen respecto a las notas con púa?",
                "fix": "En Hammer-On golpea seco junto a la varilla; en Pull-Off haz un micro-pellizco hacia abajo con el dedo receptor ya plantado.",
            },
            {
                "problem": "¿Los bends suenan desafinados o cuestan demasiado esfuerzo?",
                "fix": "Une siempre los dedos 1, 2 y 3 en la misma cuerda y empuja girando toda la muñeca, comprobando antes la afinación con el traste +2.",
            },
        ]

    pass_criteria = (
        f"Tocar 2 vueltas seguidas limpias al 85% (Fase 2, ~{round(bpm * 0.85)} BPM) y al menos 1 vuelta en Fase 3 (100% Solo Banda) manteniendo el pulso sin detener la mano derecha."
    )

    return theory_md, step_by_step_plan, troubleshooting, pass_criteria


def build_unlock_map_72(songs):
    """Distribuye las 200 canciones entre las 72 clases garantizando >= 2 canciones por clase y 200/200 cubiertas."""
    by_title = {s["title"]: s["id"] for s in songs}
    featured = {
        1: ["We Will Rock You"],
        2: ["Wild Thing"],
        3: ["Psycho Killer"],
        4: ["Come As You Are"],
        5: ["Brain Stew"],
        6: ["Seven Nation Army"],
        7: ["Smoke on the Water"],
        8: ["Do I Wanna Know?"],
        9: ["Zombie"],
        10: ["Turnedo"],
        11: ["La Chica de Ayer"],
        12: ["El Roce de tu Cuerpo"],
        13: ["Back in Black"],
        14: ["Highway to Hell"],
        15: ["Soldadito Marinero"],
        16: ["Knockin' on Heaven's Door"],
        17: ["Años 80"],
        18: ["Mardy Bum"],
        19: ["505"],
        20: ["Wonderwall"],
        21: ["Live Forever"],
        22: ["Last Nite"],
        23: ["Valiente"],
        24: ["Los Perros"],
        25: ["TNT"],
        26: ["Blitzkrieg Bop"],
        27: ["Smells Like Teen Spirit"],
        28: ["Basket Case"],
        29: ["Cayetano"],
        30: ["American Idiot"],
        31: ["Everlong", "Killing in the Name"],
        32: ["R U Mine? (Versión básica)"],
        33: ["Californication"],
        34: ["La Mujer de Verde"],
        35: ["Fake Plastic Trees"],
        36: ["Creep"],
        37: ["Standby"],
        38: ["Entre Dos Tierras"],
        39: ["Hotel California"],
        40: ["The Pretender"],
        41: ["Copenhague (Intro/Base)"],
        42: ["Maldito Duende"],
        43: ["Maldita Dulzura"],
        44: ["Supersubmarina"],
        45: ["What You Know"],
        46: ["Take Me Out", "Club de Fans de John Boy (Base)"],
        47: ["Bienvenidos al Temporal", "So Payaso"],
        48: ["Naive", "This Charming Man"],
        49: ["Otherside"],
        50: ["Dani California"],
        51: ["Whole Lotta Love"],
        52: ["Alive"],
        53: ["Scar Tissue"],
        54: ["Comfortably Numb"],
        55: ["Wish You Were Here"],
        56: ["Sweet Child O' Mine"],
        57: ["Plug In Baby"],
        58: ["Lady Madrid"],
        59: ["Segundo Premio"],
        60: ["Under the Bridge"],
        61: ["Sálvese Quien Pueda"],
        62: ["Weird Fishes/Arpeggi"],
        63: ["How Soon Is Now?"],
        64: ["Los Días Raros"],
        65: ["Nothing Else Matters"],
        66: ["2 + 2 = 5", "Paranoid Android"],
        67: ["Time"],
        68: ["Hysteria"],
        69: ["My Number"],
        70: ["Little Wing"],
        71: ["November Rain"],
        72: ["Bohemian Rhapsody"],
    }

    unlock = {str(i): [] for i in range(1, 73)}
    assigned = set()

    for lid, titles in featured.items():
        for t in titles:
            sid = by_title.get(t)
            if sid and sid not in assigned:
                unlock[str(lid)].append(sid)
                assigned.add(sid)

    # Repartir las restantes por nivel de dificultad (0..4 -> tramos de las 72 clases)
    level_ranges = {
        0: list(range(1, 17)),
        1: list(range(9, 29)),
        2: list(range(25, 49)),
        3: list(range(41, 65)),
        4: list(range(57, 73)),
    }
    cursors = {k: 0 for k in level_ranges}

    for s in songs:
        if s["id"] in assigned:
            continue
        lvl = s["difficulty_level"]
        lids = level_ranges.get(lvl, list(range(1, 73)))
        # Priorizar clases que aún tengan menos canciones asignadas
        lids_sorted = sorted(lids, key=lambda x: (len(unlock[str(x)]), x))
        target = lids_sorted[0]
        cursors[lvl] += 1
        unlock[str(target)].append(s["id"])
        assigned.add(s["id"])

    assert len(assigned) == 200, f"Asignadas {len(assigned)} de 200 canciones"
    for i in range(1, 73):
        assert len(unlock[str(i)]) >= 1, f"Clase #{i} quedó sin canciones desbloqueadas"
    return unlock


def sql_esc(s: str) -> str:
    return s.replace("\\", "\\\\").replace("'", "\\'")


def main():
    os.makedirs(CURR_DIR, exist_ok=True)
    shutil.copyfile(SONGS_SQL, ROOT_SONGS_SQL)
    songs = parse_songs()
    unlock_map = build_unlock_map_72(songs)

    all_lessons = []
    signatures = set()

    for row in LESSONS_RAW:
        (
            lid, mod_id, slug, title, duration_min, diff_tag, bpm, objective,
            trick_title, trick_method, trick_body, pivots, strum, tone
        ) = row

        theory_md, step_plan, trouble, pass_crit = build_pedagogy_fields(
            lid, mod_id, title, duration_min, diff_tag, bpm, objective,
            trick_title, trick_method, trick_body, pivots, strum
        )
        fj = build_exercise_v3(lid, pivots, strum)
        sig = json.dumps([[e["bar"], e["beat"], e["notes"]] for e in fj["events"]], sort_keys=True)
        assert sig not in signatures, f"Ejercicio duplicado en lección #{lid}"
        signatures.add(sig)

        lesson_obj = {
            "id": lid,
            "module_id": mod_id,
            "order_index": lid,
            "slug": slug,
            "title": title,
            "duration_min": duration_min,
            "estimated_minutes": duration_min,
            "difficulty_tag": diff_tag,
            "objective": objective,
            "pro_trick": {
                "title": trick_title,
                "source_method": trick_method,
                "body": trick_body,
            },
            "theory_md": theory_md,
            "step_by_step_plan": step_plan,
            "troubleshooting": trouble,
            "pass_criteria": pass_crit,
            "strum_pattern": strum,
            "pivot_fingers": pivots,
            "bpm_default": bpm,
            "tone_preset_json": tone,
            "fretboard_json": fj,
        }
        all_lessons.append(lesson_obj)

    # 1. Escribir los 9 archivos mod_00.js .. mod_08.js legibles y bien formateados
    for mod_idx, mod in enumerate(MODULES):
        mod_lessons = [l for l in all_lessons if l["module_id"] == mod["id"]]
        assert len(mod_lessons) == 8, f"Módulo {mod_idx} debe tener 8 lecciones"
        fname = f"mod_0{mod_idx}.js"
        fpath = os.path.join(CURR_DIR, fname)
        mod_const = f"MODULE_0{mod_idx}"
        les_const = f"LESSONS_0{mod_idx}"
        content = (
            f"/**\n"
            f" * {mod['title']} (Clases {mod_lessons[0]['id']}–{mod_lessons[-1]['id']}).\n"
            f" * Esquema enriquecido v3 para principiantes absolutos (GuitarLab Studio v4).\n"
            f" */\n\n"
            f"export const {mod_const} = {json.dumps(mod, ensure_ascii=False, indent=2)};\n\n"
            f"export const {les_const} = {json.dumps(mod_lessons, ensure_ascii=False, indent=2)};\n"
        )
        with open(fpath, "w", encoding="utf-8") as f:
            f.write(content)

    # 2. Escribir el agregador public_html/js/store/curriculum/index.js
    imports = "\n".join(
        f"import {{ MODULE_0{i}, LESSONS_0{i} }} from './mod_0{i}.js';" for i in range(9)
    )
    mods_arr = ",\n    ".join(f"MODULE_0{i}" for i in range(9))
    less_arr = ",\n    ".join(f"...LESSONS_0{i}" for i in range(9))
    index_js = (
        "/**\n"
        " * Agregador modular del currículo GuitarLab Studio v4:\n"
        " * Combina los 9 módulos independientes (mod_00.js .. mod_08.js) con 72 lecciones en total.\n"
        " */\n\n"
        f"{imports}\n\n"
        f"export const SEED_MODULES = [\n    {mods_arr},\n];\n\n"
        f"export const SEED_LESSONS = [\n    {less_arr},\n];\n"
    )
    with open(os.path.join(CURR_DIR, "index.js"), "w", encoding="utf-8") as f:
        f.write(index_js)

    # 3. Escribir public_html/js/store/catalog_seed.js re-exportando desde ./curriculum/index.js
    catalog_content = (
        "/**\n"
        " * Semilla principal del catálogo offline/cliente (GuitarLab Studio v4).\n"
        " * Re-exporta SEED_MODULES (9 módulos) y SEED_LESSONS (72 clases) desde ./curriculum/index.js\n"
        " * manteniendo compatibilidad 100% con api_client.js, local_store.js y tests.\n"
        " */\n\n"
        "export { SEED_MODULES, SEED_LESSONS } from './curriculum/index.js';\n\n"
        f"export const SEED_UNLOCK_MAP = {json.dumps(unlock_map, ensure_ascii=False)};\n\n"
        f"export const SEED_SONGS = {json.dumps(songs, ensure_ascii=False)};\n"
    )
    with open(CATALOG_JS, "w", encoding="utf-8") as f:
        f.write(catalog_content)

    # 4. Escribir sql/03_seed_curriculum.sql (paridad total con MySQL 8.0)
    sql_lines = [
        "-- ============================================================================",
        "-- 03_seed_curriculum.sql - 9 Módulos, 72 Clases v3 (GuitarLab Studio v4)",
        "-- Generado por scripts/build_v4_curriculum.py",
        "-- ============================================================================",
        "SET NAMES utf8mb4;",
        "START TRANSACTION;",
        "",
    ]
    for m in MODULES:
        sql_lines.append(
            f"INSERT INTO modules (id, order_index, slug, title, level, description, badge_name) VALUES "
            f"({m['id']}, {m['order_index']}, '{sql_esc(m['slug'])}', '{sql_esc(m['title'])}', {m['level']}, "
            f"'{sql_esc(m['description'])}', '{sql_esc(m['badge_name'])}') "
            f"ON DUPLICATE KEY UPDATE order_index=VALUES(order_index), slug=VALUES(slug), title=VALUES(title), "
            f"level=VALUES(level), description=VALUES(description), badge_name=VALUES(badge_name);"
        )
    sql_lines.append("")
    for l in all_lessons:
        fj_str = sql_esc(json.dumps(l["fretboard_json"], ensure_ascii=False))
        tone_str = sql_esc(json.dumps(l["tone_preset_json"], ensure_ascii=False))
        sql_lines.append(
            f"INSERT INTO lessons (id, module_id, order_index, slug, title, theory_md, fretboard_json, bpm_default, tone_preset_json, estimated_minutes) VALUES "
            f"({l['id']}, {l['module_id']}, {l['order_index']}, '{sql_esc(l['slug'])}', '{sql_esc(l['title'])}', "
            f"'{sql_esc(l['theory_md'])}', '{fj_str}', {l['bpm_default']}, '{tone_str}', {l['duration_min']}) "
            f"ON DUPLICATE KEY UPDATE module_id=VALUES(module_id), order_index=VALUES(order_index), slug=VALUES(slug), "
            f"title=VALUES(title), theory_md=VALUES(theory_md), fretboard_json=VALUES(fretboard_json), "
            f"bpm_default=VALUES(bpm_default), tone_preset_json=VALUES(tone_preset_json), estimated_minutes=VALUES(estimated_minutes);"
        )
    sql_lines.append("")
    sql_lines.append("DELETE FROM lesson_unlocked_songs;")
    for lid_str, sids in unlock_map.items():
        for sid in sids:
            sql_lines.append(f"INSERT INTO lesson_unlocked_songs (lesson_id, song_id) VALUES ({int(lid_str)}, {sid});")
    sql_lines.append("\nCOMMIT;\n")

    with open(CURR_SQL, "w", encoding="utf-8") as f:
        f.write("\n".join(sql_lines))

    print(f"OK v4 Fase 1: {len(MODULES)} módulos, {len(all_lessons)} clases v3, {len(songs)} canciones mapeadas.")


if __name__ == "__main__":
    main()
