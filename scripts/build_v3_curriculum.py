#!/usr/bin/env python3
"""
Generador reproducible del currículo v3 (Edición Indie & Rock ES/EN) para GuitarLab Studio.
Lee sql/02_seed_songs.sql y genera:
  - sql/03_seed_curriculum.sql (6 módulos, 42 lecciones v3, 200 vínculos lesson_unlocked_songs)
  - public_html/js/store/catalog_seed.js (espejo offline/cliente de módulos, lecciones, canciones y unlock map)
"""

import json
import os
import re
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SONGS_SQL = os.path.join(ROOT, "sql", "02_seed_songs.sql")
ROOT_SONGS_SQL = os.path.join(ROOT, "seed_songs.sql")
CURR_SQL = os.path.join(ROOT, "sql", "03_seed_curriculum.sql")
CATALOG_JS = os.path.join(ROOT, "public_html", "js", "store", "catalog_seed.js")

MODULES = [
    {
        "id": 1, "order_index": 1, "slug": "mod-0-cimientos", "level": 0,
        "title": "Módulo 0: Primer Contacto, Púa y Riffs en 1 Cuerda",
        "description": "Postura relajada, agarre de púa a 45°, lectura TAB, primeros riffs en 1 cuerda, power chords básicos y palm mute inicial.",
        "badge_name": "Primer Acorde Eléctrico",
    },
    {
        "id": 2, "order_index": 2, "slug": "mod-1-acordes-pendulo", "level": 1,
        "title": "Módulo 1: Acordes Abiertos, Dedos Pivote y Mano Péndulo",
        "description": "Acordes mayores y menores, dedos ancla, cambios en 1 minuto, rasgueo mano péndulo (D - D U - U D U) y control dinámico.",
        "badge_name": "Rítmica Mano Péndulo",
    },
    {
        "id": 3, "order_index": 3, "slug": "mod-2-power-cejilla", "level": 2,
        "title": "Módulo 2: Power Chords Móviles, Drop D y Puente a la Cejilla",
        "description": "Riffs con palm mute en corcheas, afinación Drop D y escalera anti-frustración hacia la cejilla: Fmaj7 → Mini-F → F y Bm completos.",
        "badge_name": "Muro de Sonido y Cejilla",
    },
    {
        "id": 4, "order_index": 4, "slug": "mod-3-indie-texturas", "level": 3,
        "title": "Módulo 3: Texturas Indie, Arpegios, Tríadas y Capo",
        "description": "Arpegios indie con reverb, acordes add9/sus2/sus4, tríadas agudas en cuerdas 1-3, groove disco-indie 4x4 y uso creativo del Capo.",
        "badge_name": "Arquitecto Indie",
    },
    {
        "id": 5, "order_index": 5, "slug": "mod-4-pentatonica-solos", "level": 4,
        "title": "Módulo 4: Pentatónica Menor, Expresión y Fraseo Melódico",
        "description": "Caja 1 de pentatónica menor, hammer-ons, pull-offs, slides, bends afinados al semitono/tono, vibrato vocal y pregunta-respuesta.",
        "badge_name": "Solista Melódico",
    },
    {
        "id": 6, "order_index": 6, "slug": "mod-5-maestria-escenario", "level": 5,
        "title": "Módulo 5: Conexión de Mástil, Compases Irregulares y Solos",
        "description": "Conexión horizontal de cajas, double stops, hybrid picking, compases 6/8 y 7/8, dinámicas de banda y construcción de solos completos.",
        "badge_name": "Guitarrista Completo",
    },
]

# Definición pedagógica de las 42 clases:
# (id, mod_id, slug, title, bpm, objective, key_tip, step_guide, common_error, pivot_fingers, strum_pattern, tone)
LESSONS_SPEC = [
    # --- MÓDULO 0 (1-7) ---
    (1, 1, "postura-afinacion-pua-45", "Postura Eléctrica, Afinación y Púa a 45°", 72,
     "Sostener la eléctrica sin tensión y atacar cuerdas al aire con la púa inclinada a 45° en pulso constante.",
     "Inclina la púa 45° hacia el suelo para que resbale sobre la cuerda en lugar de engancharse.",
     "3 min calibrar postura y afinador; 6 min negras al aire en cuerdas 6 y 5 al 65%→100%; 6 min riff base de We Will Rock You.",
     "Apretar la púa con fuerza excesiva bloquea la muñeca; sujétala firme pero con el pulgar relajado.",
     [], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "clean", "pickup": "neck", "reverb": 20}),
    (2, 1, "lectura-tab-mano-izquierda", "Lectura de TAB y Posición de Mano Izquierda", 76,
     "Traducir números de tablatura al mástil colocando la yema justo detrás de la varilla metálica.",
     "Pisa pegado al borde derecho del traste (justo antes de la varilla): necesitarás la mitad de fuerza.",
     "3 min ejercicio 1-2-3-4 lento; 7 min lectura TAB en cuerda 6 al 65%→100%; 8 min riff inicial de Come As You Are.",
     "Pisar en mitad del traste provoca trasteo metálico; corrige acercando el dedo a la varilla sin apretar el pulgar.",
     [], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "clean", "pickup": "neck", "reverb": 25}),
    (3, 1, "primer-riff-una-cuerda", "Tu Primer Riff en 1 Cuerda (Seven Nation Army)", 86,
     "Tocar un riff completo de rock en una sola cuerda respetando silencios y acentos con batería real.",
     "Mira el traste destino antes de mover la mano: tus ojos guían al dedo índice en los saltos.",
     "3 min calentamiento cromático; 7 min riff en cuerda 5 en escalera 65%→100% Solo Banda; 10 min Seven Nation Army.",
     "Correr en las notas largas; cuenta '1-2-3-4' en voz alta y apóyate en la claqueta de negras.",
     [], ["D", "-", "D", "-", "D", "U", "D", "-"], {"amp": "fuzz", "pickup": "bridge", "reverb": 15}),
    (4, 1, "cruce-cuerdas-pua-alterna", "Cruce de Cuerdas y Púa Alterna Inicial", 84,
     "Alternar púa abajo-arriba (D-U) cruzando entre cuerdas 6 y 5 sin perder el tempo.",
     "Mueve la púa desde la muñeca en recorridos cortos de 1 cm; evita mover todo el antebrazo.",
     "4 min púa alterna en cuerda 6; 7 min cruce 6-5 cromático (65%→100%); 9 min Come As You Are o Smoke on the Water.",
     "Repetir dos golpes hacia abajo seguidos en corcheas; vigila las flechas ↓ ↑ de la guía superior.",
     [], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "crunch", "pickup": "bridge", "reverb": 20}),
    (5, 1, "power-chords-basicos-e5-a5", "Power Chords Abiertos (E5 y A5) y Mutear Graves", 92,
     "Hacer sonar acordes de quinta (E5, A5, D5) con pegada limpia silenciando las cuerdas agudas sobrantes.",
     "Deja que la parte inferior del dedo índice roce suavemente las cuerdas 1-3 para que nunca suenen al aire.",
     "3 min ataque en cuerdas 6-5; 7 min alternancia E5-A5-D5 con banda; 10 min Highway to Hell o TNT.",
     "Rasguear las 6 cuerdas en un power chord ensucia la distorsión; apunta solo a las 2 o 3 cuerdas activas.",
     [1], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "crunch", "pickup": "bridge", "reverb": 15}),
    (6, 1, "palm-mute-inicial-puente", "Palm Mute Inicial: Control del Ruido en Eléctrica", 96,
     "Apoyar el canto de la mano derecha justo sobre las selletas del puente para lograr graves percusivos.",
     "Si la nota muere por completo estás demasiado adelantado hacia el mástil: retrocede 1 cm hacia el puente.",
     "4 min prueba de punto dulce en cuerda 6; 7 min patrón PM-PM-Abierto; 9 min Blitzkrieg Bop o Cayetano.",
     "Levantar toda la mano al soltar el palm mute te hace perder el punto de apoyo; solo gira ligeramente la muñeca.",
     [], ["D", "D", "D", "D", "D", "D", "D", "D"], {"amp": "overdrive", "pickup": "bridge", "reverb": 15}),
    (7, 1, "riff-rock-completo-modulo-0", "Integración Módulo 0: Riff Rock con Banda Real", 104,
     "Combinar notas sueltas, power chords y palm mute en 4 compases seguidos al 100% sin guitarra guía.",
     "En la Fase 3 (Solo Banda), escucha el bombo y la caja: tu mano derecha es parte de la batería.",
     "3 min calentamiento; 8 min escalera 65%→85%→100% Solo Banda; 12 min canción completa Nivel 0 (ES o EN).",
     "Mirar solo la mano izquierda y olvidar el pulso; alterna la vista entre el playhead y el diapasón.",
     [1], ["D", "-", "D", "U", "D", "-", "D", "-"], {"amp": "overdrive", "pickup": "bridge", "reverb": 20}),

    # --- MÓDULO 1 (8-14) ---
    (8, 2, "acordes-abiertos-em-am", "Acordes Abiertos Menores (Em y Am) con Dedos en Bloque", 82,
     "Formar Em y Am limpiamente bajando los dedos 2 y 3 juntos como un bloque compacto.",
     "Mantén los dedos 2 y 3 pegados uno al otro al pasar de Em a Am: solo bajan una cuerda en paralelo.",
     "3 min pruebas cuerda por cuerda; 6 min Em↔Am en escalera + 1-Min Changes; 11 min Zombie o Turnedo.",
     "Apoyar la palma contra el borde inferior del mástil apaga la cuerda 1; arquea los nudillos como si sujetaras una pelota.",
     [2, 3], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "clean", "pickup": "neck", "reverb": 30}),
    (9, 2, "dedos-pivote-am-c-g-d", "Dedos Pivote: Cambios Ultrarrápidos (Am ↔ C y G ↔ D)", 86,
     "Reducir a la mitad el esfuerzo de cambio dejando anclados los dedos pivote entre acordes vecinos.",
     "Entre Am y C NO levantes los dedos 1 y 2: solo mueve el dedo 3 de la cuerda 3 a la cuerda 5.",
     "4 min 1-Min Changes Am↔C con halo dorado; 7 min progresión Am-C-G-D; 10 min La Chica de Ayer o Soldadito Marinero.",
     "Levantar todos los dedos en cada cambio obliga a empezar de cero; deja el pivote pegado al traste.",
     [1, 2], ["D", "-", "D", "-", "D", "U", "D", "-"], {"amp": "clean", "pickup": "middle", "reverb": 25}),
    (10, 2, "acordes-mayores-e-a-d", "Acordes Mayores Esenciales (E, A, D) y Dedo Guía", 88,
     "Enlazar E, A y D manteniendo el dedo índice como guía sobre la cuerda 3.",
     "El dedo 1 (índice) vive en la cuerda 3 tanto en E (traste 1) como en A y D (traste 2): deslízalo sin despegarlo.",
     "4 min Air Changes E↔A↔D; 7 min progresión rock A-D-E; 10 min El Roce de tu Cuerpo o Wild Thing.",
     "Tocar la cuerda 6 al aire en el acorde D enturbia el bajo; ataca desde la cuerda 4 hacia abajo.",
     [1], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "crunch", "pickup": "bridge", "reverb": 20}),
    (11, 2, "mano-pendulo-rasgueo-universal", "Mano Péndulo: El Rasgueo Indie-Rock Universal (D - D U - U D U)", 92,
     "Mantener la mano derecha oscilando en corcheas continuas ejecutando golpes fantasma en el aire.",
     "La mano derecha NUNCA se detiene: en el tiempo 3 baja en el aire '(↓)' para que el siguiente rasgueo arriba '↑' salga natural.",
     "4 min péndulo muteado en corcheas; 8 min G-Em-C-D siguiendo las flechas de Mano Péndulo; 12 min Años 80 o Knockin' on Heaven's Door.",
     "Hacer dos rasgueos hacia abajo seguidos rompe el groove; confía en el movimiento pendular continuo.",
     [3], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "clean", "pickup": "middle", "reverb": 28}),
    (12, 2, "cambios-1-minuto-dm-g-c", "Velocidad de Cambios: Progresión Pop-Indie (C - G - Am - Dm)", 94,
     "Superar los 30 cambios limpios por minuto incorporando Dm y G abierto sin pausar la mano derecha.",
     "Empieza a mover la mano izquierda en la última corchea arriba del compás: el oído perdona esa transición.",
     "4 min One-Minute Changes G↔C y Am↔Dm; 7 min progresión al 65%→100%; 10 min Soldadito Marinero o Mardy Bum.",
     "Esperar a colocar cada dedo uno a uno frena el cambio; practica 'Air Changes' formando el acorde en el aire.",
     [1], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "clean", "pickup": "neck", "reverb": 30}),
    (13, 2, "dinamicas-estrofa-estribillo", "Dinámicas de Banda: Estrofa Contenida vs Estribillo Abierto", 98,
     "Controlar intensidad solo con el ataque de púa y el potenciómetro de volumen de la guitarra.",
     "En estrofas rasguea suave cerca del mástil (o baja el volumen al 6); en estribillos abre al 10 y ataca firme.",
     "4 min contraste piano/forte; 7 min 2 compases suaves + 2 explosivos; 12 min Valiente o Live Forever.",
     "Tocar toda la canción al 100% de volumen agota al oyente; la dinámica hace sonar profesional hasta 3 acordes simples.",
     [2, 3], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "crunch", "pickup": "bridge", "reverb": 25}),
    (14, 2, "reto-modulo-1-cancion-completa", "Reto Módulo 1: Progresión Completa a Tiempo Real", 104,
     "Encadenar 4 acordes abiertos con Mano Péndulo y Solo Banda al 100% sin perder el pulso.",
     "Si un dedo falla un milímetro, NO pares la mano derecha: sigue el péndulo y corrige en el siguiente compás.",
     "3 min cambios 1-min; 7 min escalera completa; 15 min canción completa Nivel 1 (Soldadito Marinero / Wonderwall / Los Perros).",
     "Frenar cuando un acorde trastea crea un corte rítmico peor que el trasteo; el ritmo manda siempre.",
     [3], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "crunch", "pickup": "middle", "reverb": 25}),

    # --- MÓDULO 2 (15-21) ---
    (15, 3, "power-chords-moviles-cuerda-6-5", "Power Chords Móviles en Cuerdas 6 y 5 (Mapa de Raíces)", 108,
     "Desplazar el molde de quinta por todo el mástil reconociendo raíces en cuerdas 6 (F-G-A) y 5 (B-C-D).",
     "Relaja la presión un 50% al deslizar entre trastes sin despegar los dedos de las cuerdas para evitar chirridos.",
     "3 min localización de raíces; 8 min progresión F5-Bb5-Ab5-Db5; 12 min Smells Like Teen Spirit o Basket Case.",
     "Abrir demasiado la mano en trastes graves tensiona la muñeca; baja el pulgar detrás del centro del mástil.",
     [1, 3], ["D", "-", "D", "U", "D", "-", "D", "U"], {"amp": "overdrive", "pickup": "bridge", "reverb": 15}),
    (16, 3, "palm-mute-corcheas-punk-indie", "Palm Mute en Corcheas Constantes (Acentos Rock/Indie)", 118,
     "Alternar corcheas muteadas compactas con golpes abiertos acentuados en tiempos 1 y 3.",
     "Mantén la púa en un ángulo ligero y solo despega 2 mm el canto de la palma en los acentos.",
     "4 min corcheas PM con claqueta de corcheas; 7 min riff acentuado; 12 min American Idiot o Los Perros.",
     "Acelerar sin darte cuenta cuando quitas el palm mute; activa la claqueta de corcheas para clavar la subdivisión.",
     [1], ["D", "D", "D", "D", "D", "D", "D", "D"], {"amp": "overdrive", "pickup": "bridge", "reverb": 15}),
    (17, 3, "afinacion-drop-d-riffs-un-dedo", "Afinación Drop D: Power Chords con 1 Dedo y Riffs Pesados", 116,
     "Afinar la 6ª cuerda en Re (D) y tocar riffs rápidos usando media cejilla de 1 dedo en cuerdas 6-5-4.",
     "Apoya el dedo 1 plano sobre cuerdas 6-5-4; al bajar un tono la 6ª cuerda, la quinta justa queda en el mismo traste.",
     "3 min afinar a Drop D con el afinador global; 8 min riff Drop D sincopado; 12 min Everlong o Killing in the Name.",
     "Apretar demasiado la 6ª cuerda más floja la desafina hacia arriba; usa presión mínima y precisa.",
     [1], ["D", "U", "D", "-", "D", "U", "D", "-"], {"amp": "overdrive", "pickup": "bridge", "reverb": 20}),
    (18, 3, "puente-cejilla-1-fmaj7", "Puente a la Cejilla I: Fmaj7 y Fortaleza del Índice", 86,
     "Dominar la escalera diagonal de Fmaj7 (cuerdas 4-3-2) preparando la posición exacta antes de la cejilla.",
     "Fmaj7 tiene los mismos dedos 2 y 3 que F completo, pero con la cuerda 1 al aire: construye memoria muscular sin dolor.",
     "4 min cambios C↔Fmaj7 (dedo 1 pivote); 7 min progresión Am-Fmaj7-C-G; 12 min Californication o La Mujer de Verde (capa básica).",
     "Aplanar el dedo 1 antes de tiempo apaga la cuerda 1 al aire; arquea el índice en esta fase previa.",
     [1], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "clean", "pickup": "neck", "reverb": 30}),
    (19, 3, "puente-cejilla-2-mini-f", "Puente a la Cejilla II: Mini-F en 4 Cuerdas (Anti-Frustración)", 90,
     "Aplanar solo la punta del índice sobre las cuerdas 1 y 2 (traste 1) mientras dedos 2 y 3 completan el acorde F.",
     "Gira el dedo índice ligeramente hacia su costado óseo (lado del pulgar): es más duro y pisa limpio con menos fuerza.",
     "4 min Mini-F↔C con dedo 1 pivote; 8 min progresión C-G-Am-F_mini; 12 min La Mujer de Verde o Standby en capa Básica.",
     "Intentar presionar con la parte blanda frontal del dedo produce cuerdas sordas; rota ligeramente el índice.",
     [1], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "crunch", "pickup": "middle", "reverb": 25}),
    (20, 3, "cejilla-completa-f-mayor", "Cejilla Completa de Fa Mayor (Forma E Móvil)", 90,
     "Sostener la cejilla completa en traste 1 usando el peso del brazo en lugar de estrangular el mástil con el pulgar.",
     "Tira suavemente del mástil hacia atrás con el peso del brazo izquierdo y estabiliza el cuerpo con tu antebrazo derecho.",
     "4 min prueba de cejilla sin pulgar 5 segundos; 8 min F-G-Am-C con banda; 12 min Creep o Last Nite.",
     "Apretar el pulgar como una pinza agota la mano en 20 segundos; usa palanca de brazo y pega el índice a la varilla.",
     [1], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "crunch", "pickup": "bridge", "reverb": 25}),
    (21, 3, "cejilla-bm-forma-am-movil", "Cejilla de Si Menor (Bm) y Forma Am Móvil", 94,
     "Ejecutar Bm en traste 2 con claridad en las 5 cuerdas y enlazarlo con G, D y A en clásicos de rock español.",
     "Usa la punta del dedo índice para rozar y silenciar la cuerda 6 mientras pisas de la cuerda 5 a la 1.",
     "4 min cambios Bm↔G y Bm↔A; 8 min progresión Bm-G-D-A; 12 min Entre Dos Tierras o Hotel California.",
     "Dejar que la cuerda 6 suene al aire arruina el Bm; toca la 6ª con la punta superior del dedo 1 para mutearla.",
     [1], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "crunch", "pickup": "bridge", "reverb": 35}),

    # --- MÓDULO 3 (22-28) ---
    (22, 4, "arpegios-indie-cuerdas-abiertas", "Arpegios Indie con Cuerdas al Aire y Reverb", 96,
     "Arpegiar acordes menores y mayores dejando resonar las notas simultáneamente como un colchón atmosférico.",
     "Deja los dedos puestos hasta el último instante del compás para que las notas se superpongan (efecto piano).",
     "4 min arpegio Em-C-G-D con púa alterna; 8 min escalera 65%→100%; 13 min Copenhague o Maldito Duende.",
     "Levantar cada dedo tras pulsar la nota corta el sustain; mantén la forma completa del acorde mientras arpegias.",
     [2, 3], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "clean", "pickup": "neck", "reverb": 40}),
    (23, 4, "acordes-add9-sus2-sus4-indie", "Colores Indie: Cadd9, Dsus2, Dsus4 y Em7 (Anclas 3 y 4)", 92,
     "Enriquecer progresiones simples manteniendo los dedos 3 y 4 anclados en el traste 3 de cuerdas 1 y 2.",
     "Ancla los dedos 3 y 4 en el traste 3 de cuerdas 2 y 1: podrás cambiar entre G, Em7, Cadd9 y Dsus4 moviendo solo 2 dedos.",
     "4 min cambios G↔Cadd9↔Em7↔Dsus4; 8 min Mano Péndulo con banda; 13 min Wonderwall o Bienvenidos al Temporal.",
     "Despegar el meñique en cada cambio rompe la resonancia brillante típica del britpop e indie español.",
     [3, 4], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "clean", "pickup": "middle", "reverb": 35}),
    (24, 4, "triadas-agudas-cuerdas-1-2-3", "Tríadas Agudas en Cuerdas 1-2-3 (Cortar en la Mezcla)", 106,
     "Tocar acordes compactos en las 3 cuerdas agudas para destacar sobre el bajo y una segunda guitarra.",
     "En una banda de indie o rock, menos cuerdas suenan más grandes: ataca seco solo las cuerdas 1, 2 y 3.",
     "4 min formas de tríada mayor/menor en trastes 5-9; 8 min progresión G-D-Em-C aguda; 12 min Supersubmarina o What You Know.",
     "Dejar vibrar la cuerda 4 al aire añade graves no deseados; apoya el pulgar o el anular para aislar las 3 agudas.",
     [1], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "clean", "pickup": "bridge", "reverb": 25}),
    (25, 4, "groove-disco-indie-4x4-staccato", "Groove Disco-Indie 4x4 y Rasgueo Staccato (Muteo Izquierdo)", 118,
     "Crear riffs bailables cortando el sonido de cada acorde al instante levantando ligeramente la mano izquierda.",
     "El silencio es parte del groove: relaja los dedos sin soltar las cuerdas justo después del ataque para un corte seco.",
     "4 min contratiempos con claqueta de corcheas; 8 min groove 4x4 en Em-Am-Bm; 12 min Take Me Out o Club de Fans de John Boy.",
     "Dejar sonar las cuerdas entre golpes convierte un groove funk/indie en una bola borrosa; controla el staccato.",
     [1], ["-", "U", "-", "U", "-", "U", "-", "U"], {"amp": "crunch", "pickup": "bridge", "reverb": 20}),
    (26, 4, "uso-creativo-capo-transposicion", "Uso Creativo del Capo: Sonoridad Brillante y Cantabilidad", 96,
     "Colocar el Capo en trastes 2–4 para tocar formas abiertas brillantes en tonalidades más agudas.",
     "Pon el Capo justo detrás de la varilla metálica (igual que un dedo) y comprueba la afinación tras colocarlo.",
     "3 min colocación y comprobación de afinación; 8 min formas Em7-G-D-A con Capo; 12 min Wonderwall (Capo 2) o Naive (Capo 4).",
     "Colocar el Capo torcido estira las cuerdas lateralmente y desafina los acordes; presiónalo recto desde arriba.",
     [3, 4], ["D", "-", "D", "U", "-", "U", "D", "U"], {"amp": "clean", "pickup": "middle", "reverb": 30}),
    (27, 4, "octavas-indie-post-punk", "Octavas en Cuerdas 5 y 3: Melodías Épicas de Festival", 124,
     "Deslizar octavas muteando la cuerda intermedia (cuerda 4) para crear líneas principales potentes.",
     "El dedo 1 pisa la cuerda 5 y su yema baja ligeramente para mutear la cuerda 4, mientras el dedo 3 pisa la cuerda 3 dos trastes arriba.",
     "4 min prueba de silencio en cuerda 4; 8 min melodía en octavas con banda; 12 min Bienvenidos al Temporal o So Payaso.",
     "Si suena la cuerda 4 entre medias, la octava pierde definición; rasguea despacio cuerda a cuerda para verificar el muteo.",
     [1, 3], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "overdrive", "pickup": "bridge", "reverb": 35}),
    (28, 4, "arpegio-rapido-rock-espanol", "Arpegio Continuo Rock Español (Estilo Héroes / Extremoduro)", 114,
     "Sostener patrones de corcheas arpegiadas a velocidad media-alta con púa alterna estricta.",
     "Inclina ligeramente la púa y mantén la muñeca anclada suavemente junto al puente para cruzar cuerdas sin fallos.",
     "4 min arpegio lento con claqueta de corcheas; 8 min escalera 65%→100% en Bm-G-A; 13 min Entre Dos Tierras o Standby.",
     "Tensar el brazo al pasar de 85% a 100% frena la mano; exhala y haz el movimiento de púa más pequeño.",
     [1], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "crunch", "pickup": "bridge", "reverb": 38}),

    # --- MÓDULO 4 (29-35) ---
    (29, 5, "pentatonica-menor-caja-1", "Escala Pentatónica Menor (Caja 1 en La Menor)", 92,
     "Memorizar y tocar con fluidez la Caja 1 de Am (trastes 5–8) respetando la regla de un dedo por traste.",
     "El dedo 1 se encarga del traste 5, el 3 del traste 7 y el 4 del traste 8: así nunca pierdes la referencia visual.",
     "4 min subida/bajada con púa alterna; 8 min motivo musical sobre Am-G-F; 12 min Californication o Soldadito Marinero.",
     "Tocar la escala como una máquina sin ritmo suena mecánico; acentúa las notas raíz (A en traste 5 y 7).",
     [1], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "crunch", "pickup": "neck", "reverb": 25}),
    (30, 5, "ligados-hammer-on-pull-off", "Ligados Expresivos: Hammer-On y Pull-Off Limpios", 96,
     "Producir notas fluidas con la mano izquierda sin pulsar cada nota con la púa.",
     "En el pull-off NO levantes el dedo hacia arriba: pellizca ligeramente la cuerda hacia abajo al soltarla.",
     "4 min repeticiones 5h7p5 en cuerda 3 y 2; 8 min frase de ligados con banda; 12 min Do I Wanna Know? o Back in Black.",
     "Los pull-offs suenan más débiles si solo sueltas el dedo; aplica un micro-pellizco controlado hacia el suelo.",
     [1], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "overdrive", "pickup": "neck", "reverb": 25}),
    (31, 5, "slides-arrastres-conexiones", "Slides (Arrastres) para Conectar Posiciones con Actitud", 98,
     "Deslizar con precisión de un traste origen a un traste destino manteniendo el sustain intacto.",
     "Mantén los ojos clavados en el traste de llegada, nunca en el dedo que se mueve: frenarás exactamente en su sitio.",
     "4 min slides ascendentes 5/7 y 7/9; 8 min frase blues-rock sobre Em-G-A; 12 min El Roce de tu Cuerpo o Scar Tissue.",
     "Perder presión a mitad del slide apaga la nota; mantén presión constante contra el diapasón durante todo el recorrido.",
     [3], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "crunch", "pickup": "neck", "reverb": 25}),
    (32, 5, "bends-afinados-semitono-tono", "Bends Afinados (½ Tono y 1 Tono con Refuerzo de Dedos)", 86,
     "Estirar la cuerda hasta alcanzar la afinación exacta de la nota objetivo ayudándote con varios dedos.",
     "NUNCA hagas un bend de tono con un solo dedo: empuja con el 3 respaldado por los dedos 1 y 2 detrás y gira la muñeca.",
     "4 min referencia de oído (toca traste 9, luego haz bend desde traste 7); 8 min frases con bend; 12 min Comfortably Numb o So Payaso.",
     "Quedarse corto de afinación hace que el solo suene desafinado; comprueba siempre la altura objetivo primero.",
     [2, 3], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "overdrive", "pickup": "neck", "reverb": 35}),
    (33, 5, "vibrato-vocal-sustain", "Vibrato Vocal: Tu Firma Personal en Cada Nota Larga", 84,
     "Dar vida a las notas largas con un vibrato regular sincronizado al pulso de la canción.",
     "El vibrato nace girando la muñeca (como abrir el pomo de una puerta), no moviendo los dedos rígidos arriba y abajo.",
     "4 min vibrato lento a corcheas en cuerda 2 y 3; 8 min melodía cantable sobre Am-F-C-G; 12 min Standby o Wish You Were Here.",
     "Un vibrato demasiado rápido y nervioso suena a tensión; empieza lento, amplio y rítmico.",
     [3], ["D", "-", "-", "-", "D", "-", "-", "-"], {"amp": "overdrive", "pickup": "neck", "reverb": 35}),
    (34, 5, "fraseo-pregunta-respuesta", "Fraseo Melódico: Pregunta, Respuesta y Silencios", 94,
     "Construir frases cortas de 1–2 compases dejando aire entre ellas como si cantaras con la guitarra.",
     "Respira literalmente al terminar cada frase: si no dejas silencios, el oyente no distingue una melodía.",
     "4 min improvisación con 3 notas (A-C-D); 8 min ejercicio pregunta-respuesta en Entrenador Alterno; 12 min Soldadito Marinero o Californication.",
     "Llenar todos los pulsos con notas seguidas vuelve monótono el solo; deja al menos 2 tiempos de silencio por frase.",
     [1], ["D", "-", "U", "D", "-", "-", "D", "-"], {"amp": "crunch", "pickup": "neck", "reverb": 30}),
    (35, 5, "notas-objetivo-sobre-acordes", "Notas Objetivo (3ªs y Raíces): Tocar Sobre los Cambios", 96,
     "Aterrizar en notas fuertes del acorde que suena en el bajo en cada cambio de compás.",
     "Cae sobre la nota del acorde justo en el tiempo 1 del compás nuevo: tu solo sonará unido a la banda al instante.",
     "4 min localizar tónicas de Am-F-C-G en Caja 1; 8 min melodía guiada; 12 min Copenhague o Sweet Child O' Mine.",
     "Ignorar el cambio de acorde y quedarse en una nota disonante en el tiempo 1; escucha siempre el bajo.",
     [1], ["D", "-", "D", "-", "D", "-", "D", "-"], {"amp": "overdrive", "pickup": "neck", "reverb": 30}),

    # --- MÓDULO 5 (36-42) ---
    (36, 6, "conexion-horizontal-cajas-1-2", "Conexión Horizontal del Mástil (Cajas 1 y 2 en Am)", 102,
     "Romper el encierro de la Caja 1 deslizando hacia la Caja 2 (trastes 8–10) para ampliar tu registro.",
     "Usa la cuerda 3 (traste 7 → slide al 9) como puente natural entre la Caja 1 y la Caja 2.",
     "4 min deslizamiento 7/9 en bucle; 8 min frase extendida de 4 compases; 13 min Plug In Baby o La Deriva.",
     "Quedarse atascado siempre en los mismos 4 trastes; visualiza las raíces en trastes 5 y 10 como faros.",
     [3], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "overdrive", "pickup": "bridge", "reverb": 25}),
    (37, 6, "double-stops-rock-indie", "Double Stops (Cuerdas Dobles) al Estilo Hendrix / Frusciante", 98,
     "Tocar pares de notas simultáneas con adornos de hammer-on para rellenar huecos rítmicos y melódicos.",
     "Aplana el dedo 1 sobre cuerdas 3 y 2 y golpea con el dedo 3 en la cuerda 4 o 3 manteniendo ambas cuerdas sonando.",
     "4 min double stops en traste 5 y 7; 8 min riff melódico con banda; 13 min Under the Bridge o Little Wing.",
     "Pulsar solo una de las dos cuerdas hace perder el cuerpo; ataca parejo con púa firme sobre ambas.",
     [1], ["D", "-", "D", "U", "D", "-", "D", "-"], {"amp": "clean", "pickup": "neck", "reverb": 35}),
    (38, 6, "hybrid-picking-pua-dedos", "Hybrid Picking: Púa en Graves + Dedos en Agudos", 100,
     "Combinar el ataque de púa en las cuerdas graves con pellizcos simultáneos de dedos medio y anular.",
     "Sujeta la púa normal entre pulgar e índice y deja los dedos medio (m) y anular (a) listos bajo las cuerdas 2 y 1.",
     "4 min bajo en cuerda 6 + pellizco cuerdas 2-1; 8 min patrón indie-rock; 13 min Sultans of Swing o Weird Fishes/Arpeggi.",
     "Tirar demasiado fuerte de las cuerdas agudas genera chasquido metálico; pellizca suave y equilibrado con el bajo.",
     [], ["D", "-", "U", "-", "D", "-", "U", "-"], {"amp": "clean", "pickup": "middle", "reverb": 25}),
    (39, 6, "compas-6-8-balanceo-epico", "Compás 6/8: Balanceo Ternario y Baladas Rock/Indie", 88,
     "Sentir el pulso en dos bloques de tres (1-2-3, 4-5-6) acentuando los tiempos 1 y 4.",
     "Cuenta 'UN-dos-tres, CUA-tro-cinco-seis' con un ligero acento en 1 y 4 para que el arpegio flote con naturalidad.",
     "4 min acentos 1 y 4 en 6/8; 8 min arpegio y rasgueo 6/8 sobre Em-C-G-D; 13 min Nothing Else Matters o Finisterre.",
     "Forzar un patrón de 4/4 dentro de un 6/8 descuadra la caja; apóyate en la claqueta y la batería ternaria.",
     [2, 3], ["D", "-", "U", "D", "-", "U"], {"amp": "clean", "pickup": "neck", "reverb": 38}),
    (40, 6, "compas-irregular-7-8-math-indie", "Compases Irregulares 7/8 (2+2+3) Estilo Radiohead", 112,
     "Interiorizar riffs en 7/8 agrupando el compás en bloques sencillos de 2+2+3 pulsos.",
     "Piensa en tres palabras cortas: 'TA-ka, TA-ka, TA-ka-ta' (1-2, 3-4, 5-6-7); nunca cuentes hasta 7 de corrido.",
     "4 min palmas y púa en 2+2+3; 8 min riff en 7/8 al 65%→100% Solo Banda; 13 min 2 + 2 = 5 o Paranoid Android.",
     "Añadir una pausa extra al final del compás lo convierte en 4/4; entra directo al 1 justo tras el pulso 7.",
     [1], ["D", "U", "D", "U", "D", "U", "D"], {"amp": "overdrive", "pickup": "bridge", "reverb": 25}),
    (41, 6, "arreglos-dos-guitarras-contrapunto", "Arreglos a Dos Guitarras: Rítmica + Contrapunto Lead", 122,
     "Diseñar líneas agudas complementarias que dialoguen con los acordes base sin chocar en frecuencias.",
     "Si la guitarra base ocupa los graves, coloca tu arreglo por encima del traste 7 con notas claras y rítmicas.",
     "4 min línea aguda sobre Em-C-G-D; 8 min escalera 65%→100% Solo Banda; 13 min You Only Live Once o Los Días Raros.",
     "Tocar lo mismo que la rítmica una octava igual satura la mezcla; busca notas largas o arpegios agudos.",
     [1], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "crunch", "pickup": "bridge", "reverb": 30}),
    (42, 6, "solo-completo-escenario-final", "Proyecto Final: Solo Completo con Dinámica de Directo", 116,
     "Integrar ligados, bends afinados, vibrato, conexión de cajas y fraseo en un solo completo sobre banda real.",
     "Construye tu solo en 3 actos: inicio melódico en registro medio, desarrollo rítmico y clímax agudo con bend largo.",
     "4 min calentamiento de cajas 1-2; 10 min solo final 65%→85%→100% Solo Banda; 16 min tema insignia completo a elección.",
     "Empezar al máximo volumen y velocidad desde el compás 1 te deja sin margen para el clímax final.",
     [1, 3], ["D", "U", "D", "U", "D", "U", "D", "U"], {"amp": "overdrive", "pickup": "bridge", "reverb": 32}),
]


def parse_songs():
    """Lee las 200 canciones directamente desde sql/02_seed_songs.sql."""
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
    assert len(songs) == 200, f"Se esperaban 200 canciones, se encontraron {len(songs)}"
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
    "F": [n(6, 1, 1), n(5, 3, 3), n(4, 3, 4), n(3, 2, 2), n(2, 1, 1), n(1, 1, 1)],
    "Bm": [n(5, 2, 1), n(4, 4, 3), n(3, 4, 4), n(2, 3, 2), n(1, 2, 1)],
    "Cadd9": [n(5, 3, 2), n(4, 2, 1), n(3, 0, 0), n(2, 3, 3), n(1, 3, 4)],
    "Em7": [n(6, 0, 0), n(5, 2, 1), n(4, 2, 2), n(3, 0, 0), n(2, 3, 3), n(1, 3, 4)],
    "Dsus4": [n(4, 0, 0), n(3, 2, 1), n(2, 3, 3), n(1, 3, 4)],
    "E5": [n(6, 0, 0), n(5, 2, 1), n(4, 2, 3)],
    "A5": [n(5, 0, 0), n(4, 2, 1), n(3, 2, 3)],
    "D5": [n(4, 0, 0), n(3, 2, 1), n(2, 3, 3)],
    "F5": [n(6, 1, 1), n(5, 3, 3), n(4, 3, 4)],
    "G5": [n(6, 3, 1), n(5, 5, 3), n(4, 5, 4)],
    "Bb5": [n(5, 1, 1), n(4, 3, 3), n(3, 3, 4)],
    "Ab5": [n(6, 4, 1), n(5, 6, 3), n(4, 6, 4)],
    "Db5": [n(5, 4, 1), n(4, 6, 3), n(3, 6, 4)],
}

ROOT_MIDI = {"E": 40, "F": 41, "F#": 42, "G": 43, "Ab": 44, "A": 45, "Bb": 46, "B": 47, "C": 36, "C#": 37, "D": 38}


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


def build_unique_exercise(idx, pivot_fingers, strum_pattern):
    """Genera un ejercicio único v2/v3 con bajo, batería y 3 fases para cada clase (1..42)."""
    time_sig = "4/4"
    tuning = "Standard E"
    drum = "rock_straight"
    scale_ov = None
    keys = []

    if idx == 1:
        events = [ev(b, beat, 1, [n(6 if b <= 2 else 5, 0, 0)], "Em" if b <= 2 else "Am", "D") for b in range(1, 5) for beat in range(1, 5)]
        bass = bass_bars(["E", "E", "A", "A"])
    elif idx == 2:
        events = []
        for b, s in [(1, 6), (2, 6), (3, 5), (4, 5)]:
            for beat, fr in enumerate([1, 2, 3, 4] if b % 2 == 1 else [4, 3, 2, 1], start=1):
                events.append(ev(b, beat, 1, [n(s, fr, fr)], None, "D"))
        bass = bass_bars(["F", "F", "Bb", "Bb"])
    elif idx == 3:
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
    elif idx == 4:
        events = []
        for b in range(1, 5):
            seq = [(6, 0), (6, 1), (6, 2), (5, 0), (6, 2), (5, 0), (6, 2), (6, 1)] if b % 2 == 1 else [(6, 0), (5, 2), (6, 0), (5, 2), (6, 0), (6, 1), (6, 2), (5, 0)]
            for i, (s, fr) in enumerate(seq):
                events.append(ev(b, 1 + i * 0.5, 0.5, [n(s, fr, fr)], "Em" if i == 0 else None, "D" if i % 2 == 0 else "U"))
        bass = bass_bars(["E", "D", "E", "D"], eighths=True)
    elif idx == 5:
        events = [
            ev(1, 1, 2, CH["E5"], "E5", "D"), ev(1, 3, 2, CH["E5"], None, "D"),
            ev(2, 1, 2, CH["A5"], "A5", "D"), ev(2, 3, 2, CH["A5"], None, "D"),
            ev(3, 1, 2, CH["D5"], "D5", "D"), ev(3, 3, 2, CH["A5"], "A5", "D"),
            ev(4, 1, 4, CH["E5"], "E5", "D"),
        ]
        bass = bass_bars(["E", "A", "D", "E"])
    elif idx == 6:
        events = []
        for b, ch_lbl, root_s, root_f in [(1, "E5", 6, 0), (2, "E5", 6, 0), (3, "A5", 5, 0), (4, "E5", 6, 0)]:
            for i in range(8):
                tech = "normal" if i in (0, 4) else "pm"
                events.append(ev(b, 1 + i * 0.5, 0.5, [n(root_s, root_f, 0, tech), n(root_s - 1, root_f + 2, 1, tech)], ch_lbl if i == 0 else None, "D"))
        bass = bass_bars(["E", "E", "A", "E"], eighths=True)
    elif idx == 7:
        events = [
            ev(1, 1, 1, CH["E5"], "E5", "D"), ev(1, 2, 1, [n(6, 0, 0, "pm")], None, "D"), ev(1, 3, 1, [n(6, 3, 1)], "G5", "D"), ev(1, 4, 1, [n(6, 0, 0, "pm")], None, "D"),
            ev(2, 1, 1, CH["A5"], "A5", "D"), ev(2, 2, 1, [n(5, 0, 0, "pm")], None, "D"), ev(2, 3, 2, CH["D5"], "D5", "D"),
            ev(3, 1, 1, CH["E5"], "E5", "D"), ev(3, 2, 1, [n(6, 3, 1)], None, "D"), ev(3, 3, 1, [n(6, 5, 3)], "A5", "D"), ev(3, 4, 1, [n(6, 3, 1)], None, "U"),
            ev(4, 1, 2, CH["A5"], "A5", "D"), ev(4, 3, 2, CH["E5"], "E5", "D"),
        ]
        bass = bass_bars(["E", "A", "E", "E"], eighths=True)
    elif idx == 8:
        events = [ev(b, beat, 1, CH["Em" if b % 2 == 1 else "Am"], "Em" if b % 2 == 1 and beat == 1 else ("Am" if b % 2 == 0 and beat == 1 else None), "D") for b in range(1, 5) for beat in (1, 2, 3, 4)]
        bass = bass_bars(["E", "A", "E", "A"])
    elif idx == 9:
        events = [
            ev(1, 1, 2, CH["Am"], "Am", "D"), ev(1, 3, 2, CH["Am"], None, "D"),
            ev(2, 1, 2, CH["C"], "C", "D"), ev(2, 3, 2, CH["C"], None, "D"),
            ev(3, 1, 2, CH["G"], "G", "D"), ev(3, 3, 2, CH["G"], None, "D"),
            ev(4, 1, 2, CH["D"], "D", "D"), ev(4, 3, 2, CH["D"], None, "D"),
        ]
        bass = bass_bars(["A", "C", "G", "D"])
    elif idx == 10:
        events = []
        for b, ch_name in [(1, "A"), (2, "D"), (3, "E"), (4, "A")]:
            events.extend([
                ev(b, 1, 1, CH[ch_name], ch_name, "D"), ev(b, 2, 0.5, CH[ch_name], None, "D"), ev(b, 2.5, 1, CH[ch_name], None, "U"),
                ev(b, 3.5, 0.5, CH[ch_name], None, "U"), ev(b, 4, 0.5, CH[ch_name], None, "D"), ev(b, 4.5, 0.5, CH[ch_name], None, "U"),
            ])
        bass = bass_bars(["A", "D", "E", "A"])
    elif idx == 11:
        events = []
        for b, ch_name in [(1, "G"), (2, "Em"), (3, "C"), (4, "D")]:
            events.extend([
                ev(b, 1, 1, CH[ch_name], ch_name, "D"), ev(b, 2, 0.5, CH[ch_name], None, "D"), ev(b, 2.5, 1, CH[ch_name], None, "U"),
                ev(b, 3.5, 0.5, CH[ch_name], None, "U"), ev(b, 4, 0.5, CH[ch_name], None, "D"), ev(b, 4.5, 0.5, CH[ch_name], None, "U"),
            ])
        bass = bass_bars(["G", "E", "C", "D"])
    elif idx == 12:
        events = []
        for b, ch_name in [(1, "C"), (2, "G"), (3, "Am"), (4, "Dm")]:
            events.extend([
                ev(b, 1, 1, CH[ch_name], ch_name, "D"), ev(b, 2, 1, CH[ch_name], None, "D"),
                ev(b, 3, 1, CH[ch_name], None, "D"), ev(b, 4, 0.5, CH[ch_name], None, "D"), ev(b, 4.5, 0.5, CH[ch_name], None, "U"),
            ])
        bass = bass_bars(["C", "G", "A", "D"])
    elif idx == 13:
        events = [
            ev(1, 1, 2, CH["Em"], "Em", "D"), ev(1, 3, 2, CH["C"], "C", "D"),
            ev(2, 1, 2, CH["G"], "G", "D"), ev(2, 3, 2, CH["D"], "D", "D"),
            ev(3, 1, 1, CH["Em"], "Em", "D"), ev(3, 2, 0.5, CH["Em"], None, "D"), ev(3, 2.5, 1, CH["Em"], None, "U"), ev(3, 3.5, 0.5, CH["C"], "C", "U"), ev(3, 4, 1, CH["C"], None, "D"),
            ev(4, 1, 1, CH["G"], "G", "D"), ev(4, 2, 0.5, CH["G"], None, "D"), ev(4, 2.5, 1, CH["D"], "D", "U"), ev(4, 3.5, 1.5, CH["D"], None, "D"),
        ]
        bass = bass_bars(["E", "G", "E", "G"], eighths=True)
    elif idx == 14:
        events = []
        for b, ch_name in [(1, "G"), (2, "D"), (3, "Em"), (4, "C")]:
            events.extend([
                ev(b, 1, 1, CH[ch_name], ch_name, "D"), ev(b, 2, 0.5, CH[ch_name], None, "D"), ev(b, 2.5, 1, CH[ch_name], None, "U"),
                ev(b, 3.5, 0.5, CH[ch_name], None, "U"), ev(b, 4, 0.5, CH[ch_name], None, "D"), ev(b, 4.5, 0.5, CH[ch_name], None, "U"),
            ])
        bass = bass_bars(["G", "D", "E", "C"])
    elif idx == 15:
        events = []
        for b, ch_name in [(1, "F5"), (2, "Bb5"), (3, "Ab5"), (4, "Db5")]:
            events.extend([ev(b, 1, 1, CH[ch_name], ch_name, "D"), ev(b, 2, 0.5, CH[ch_name], None, "D"), ev(b, 2.5, 1.5, CH[ch_name], None, "U"), ev(b, 4, 1, CH[ch_name], None, "D")])
        bass = bass_bars(["F", "Bb", "Ab", "C#"], eighths=True)
    elif idx == 16:
        events = []
        for b, fr, ch_name in [(1, 0, "E5"), (2, 3, "G5"), (3, 5, "A5"), (4, 0, "E5")]:
            for i in range(8):
                tech = "normal" if i in (0, 3, 6) else "pm"
                events.append(ev(b, 1 + i * 0.5, 0.5, [n(6, fr, 0 if fr == 0 else 1, tech), n(5, fr + 2, 3, tech)], ch_name if i == 0 else None, "D"))
        bass = bass_bars(["E", "G", "A", "E"], eighths=True)
    elif idx == 17:
        tuning = "Drop D"
        events = []
        for b, fr, ch_name in [(1, 0, "D5"), (2, 5, "G5"), (3, 7, "A5"), (4, 0, "D5")]:
            bar_n = [n(6, fr, 0 if fr == 0 else 1), n(5, fr, 0 if fr == 0 else 1), n(4, fr, 0 if fr == 0 else 1)]
            events.extend([ev(b, 1, 0.5, bar_n, ch_name, "D"), ev(b, 1.5, 0.5, bar_n, None, "U"), ev(b, 2, 1, bar_n, None, "D"), ev(b, 3, 1, bar_n, None, "D"), ev(b, 4, 1, bar_n, None, "D")])
        bass = bass_bars(["D", "G", "A", "D"], eighths=True)
    elif idx == 18:
        events = []
        for b, ch_name in [(1, "Am"), (2, "Fmaj7"), (3, "C"), (4, "G")]:
            events.extend([ev(b, 1, 1, CH[ch_name], ch_name, "D"), ev(b, 2, 1, CH[ch_name], None, "D"), ev(b, 3, 1, CH[ch_name], None, "D"), ev(b, 4, 1, CH[ch_name], None, "U")])
        bass = bass_bars(["A", "F", "C", "G"])
    elif idx == 19:
        events = []
        for b, ch_name in [(1, "C"), (2, "F_mini"), (3, "Am"), (4, "F_mini")]:
            events.extend([ev(b, 1, 1, CH[ch_name], "F (Mini)" if ch_name == "F_mini" else ch_name, "D"), ev(b, 2, 0.5, CH[ch_name], None, "D"), ev(b, 2.5, 1.5, CH[ch_name], None, "U"), ev(b, 4, 1, CH[ch_name], None, "D")])
        bass = bass_bars(["C", "F", "A", "F"])
    elif idx == 20:
        events = []
        for b, ch_name in [(1, "F"), (2, "G"), (3, "Am"), (4, "F")]:
            events.extend([ev(b, 1, 1, CH[ch_name], ch_name, "D"), ev(b, 2, 0.5, CH[ch_name], None, "D"), ev(b, 2.5, 1, CH[ch_name], None, "U"), ev(b, 3.5, 1.5, CH[ch_name], None, "U")])
        bass = bass_bars(["F", "G", "A", "F"])
    elif idx == 21:
        events = []
        for b, ch_name in [(1, "Bm"), (2, "G"), (3, "D"), (4, "A")]:
            events.extend([ev(b, 1, 1, CH[ch_name], ch_name, "D"), ev(b, 2, 0.5, CH[ch_name], None, "D"), ev(b, 2.5, 1, CH[ch_name], None, "U"), ev(b, 3.5, 1.5, CH[ch_name], None, "U")])
        bass = bass_bars(["B", "G", "D", "A"])
    elif idx == 22:
        events = []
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
    elif idx == 23:
        events = []
        for b, ch_name in [(1, "Em7"), (2, "G"), (3, "Dsus4"), (4, "Cadd9")]:
            events.extend([ev(b, 1, 1, CH[ch_name], ch_name, "D"), ev(b, 2, 0.5, CH[ch_name], None, "D"), ev(b, 2.5, 1, CH[ch_name], None, "U"), ev(b, 3.5, 0.5, CH[ch_name], None, "U"), ev(b, 4, 1, CH[ch_name], None, "D")])
        bass = bass_bars(["E", "G", "D", "C"])
    elif idx == 24:
        triads = [
            (1, "G", [n(3, 7, 2), n(2, 8, 3), n(1, 7, 1)]),
            (2, "D", [n(3, 7, 3), n(2, 7, 3), n(1, 5, 1)]),
            (3, "Em", [n(3, 9, 3), n(2, 8, 2), n(1, 7, 1)]),
            (4, "C", [n(3, 5, 1), n(2, 5, 1), n(1, 3, 1)]),
        ]
        events = []
        for b, lbl, tri in triads:
            events.extend([ev(b, 1, 1, tri, lbl, "D"), ev(b, 2.5, 1, tri, None, "U"), ev(b, 4, 1, tri, None, "D")])
        bass = bass_bars(["G", "D", "E", "C"])
    elif idx == 25:
        drum = "indie_disco_4x4"
        triads = [
            (1, "Em", [n(3, 9, 3), n(2, 8, 2), n(1, 7, 1)]),
            (2, "Am", [n(3, 5, 1), n(2, 5, 1), n(1, 5, 1)]),
            (3, "Bm", [n(3, 7, 1), n(2, 7, 1), n(1, 7, 1)]),
            (4, "Em", [n(3, 9, 3), n(2, 8, 2), n(1, 7, 1)]),
        ]
        events = [ev(b, beat + 0.5, 0.4, tri, lbl if beat == 1 else None, "U") for b, lbl, tri in triads for beat in (1, 2, 3, 4)]
        bass = bass_bars(["E", "A", "B", "E"], eighths=True)
    elif idx == 26:
        events = []
        for b, ch_name in [(1, "Em7"), (2, "Cadd9"), (3, "G"), (4, "D")]:
            events.extend([ev(b, 1, 1.5, CH[ch_name], ch_name, "D"), ev(b, 2.5, 1, CH[ch_name], None, "U"), ev(b, 3.5, 0.5, CH[ch_name], None, "U"), ev(b, 4, 1, CH[ch_name], None, "D")])
        bass = bass_bars(["E", "C", "G", "D"])
    elif idx == 27:
        events = []
        for b, fr, lbl in [(1, 7, "E"), (2, 10, "G"), (3, 5, "D"), (4, 3, "C")]:
            oct_n = [n(5, fr, 1), n(3, fr + 2, 3)]
            for i in range(4):
                events.append(ev(b, 1 + i, 1, oct_n, lbl if i == 0 else None, "D"))
        bass = bass_bars(["E", "G", "D", "C"], eighths=True)
    elif idx == 28:
        events = []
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
    elif idx == 29:
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        notes_seq = [(6, 5, 1), (6, 8, 4), (5, 5, 1), (5, 7, 3), (4, 5, 1), (4, 7, 3), (3, 5, 1), (3, 7, 3), (2, 5, 1), (2, 8, 4), (1, 5, 1), (1, 8, 4), (1, 5, 1), (2, 8, 4), (2, 5, 1), (3, 7, 3)]
        events = [ev(1 + i // 4, 1 + i % 4, 1, [n(s, fr, fg)], "Am" if i == 0 else None, "D" if i % 2 == 0 else "U") for i, (s, fr, fg) in enumerate(notes_seq)]
        bass = bass_bars(["A", "G", "F", "E"])
    elif idx == 30:
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        events = [
            ev(1, 1, 0.5, [n(3, 5, 1)], "Am", "D"), ev(1, 1.5, 0.5, [n(3, 7, 3, "ho")]), ev(1, 2, 0.5, [n(3, 5, 1, "po")]), ev(1, 2.5, 1.5, [n(4, 7, 3, "vibrato")]),
            ev(2, 1, 0.5, [n(2, 5, 1)], "G", "D"), ev(2, 1.5, 0.5, [n(2, 8, 4, "ho")]), ev(2, 2, 0.5, [n(2, 5, 1, "po")]), ev(2, 2.5, 1.5, [n(3, 7, 3, "vibrato")]),
            ev(3, 1, 0.5, [n(1, 5, 1)], "F", "D"), ev(3, 1.5, 0.5, [n(1, 8, 4, "ho")]), ev(3, 2, 0.5, [n(1, 5, 1, "po")]), ev(3, 2.5, 1.5, [n(2, 8, 4)]),
            ev(4, 1, 1, [n(2, 5, 1)], "Am", "D"), ev(4, 2, 1, [n(3, 7, 3, "po")]), ev(4, 3, 2, [n(4, 7, 3, "vibrato")]),
        ]
        bass = bass_bars(["A", "G", "F", "A"])
    elif idx == 31:
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        events = [
            ev(1, 1, 1, [n(4, 5, 1)], "Am", "D"), ev(1, 2, 1, [n(4, 7, 3, "slide_up")]), ev(1, 3, 2, [n(3, 5, 1, "vibrato")]),
            ev(2, 1, 1, [n(3, 7, 3)], "G", "D"), ev(2, 2, 1, [n(3, 9, 3, "slide_up")]), ev(2, 3, 2, [n(2, 8, 2, "vibrato")]),
            ev(3, 1, 1, [n(2, 8, 2)], "F", "D"), ev(3, 2, 1, [n(2, 10, 3, "slide_up")]), ev(3, 3, 2, [n(1, 8, 1, "vibrato")]),
            ev(4, 1, 1, [n(3, 9, 3)], "Am", "D"), ev(4, 2, 1, [n(3, 7, 3, "slide_down")]), ev(4, 3, 2, [n(4, 7, 3, "vibrato")]),
        ]
        bass = bass_bars(["A", "G", "F", "A"])
    elif idx == 32:
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        events = [
            ev(1, 1, 2, [n(3, 7, 3, "bend_full")], "Am", "D"), ev(1, 3, 2, [n(3, 5, 1, "vibrato")]),
            ev(2, 1, 2, [n(2, 8, 3, "bend_full")], "G", "D"), ev(2, 3, 2, [n(1, 5, 1)]),
            ev(3, 1, 1, [n(3, 7, 3, "bend_half")], "F", "D"), ev(3, 2, 1, [n(3, 7, 3)]), ev(3, 3, 2, [n(3, 5, 1, "vibrato")]),
            ev(4, 1, 2, [n(2, 8, 3, "bend_full")], "Am", "D"), ev(4, 3, 2, [n(2, 10, 3, "vibrato")]),
        ]
        bass = bass_bars(["A", "G", "F", "A"])
    elif idx == 33:
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        events = [
            ev(1, 1, 4, [n(3, 5, 1, "vibrato")], "Am", "D"),
            ev(2, 1, 4, [n(2, 8, 4, "vibrato")], "G", "D"),
            ev(3, 1, 4, [n(2, 6, 2, "vibrato")], "F", "D"),
            ev(4, 1, 4, [n(4, 7, 3, "vibrato")], "Am", "D"),
        ]
        bass = bass_bars(["A", "G", "F", "A"])
    elif idx == 34:
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        events = [
            ev(1, 1, 1, [n(3, 5, 1)], "Am", "D"), ev(1, 2, 0.5, [n(3, 7, 3)], None, "U"), ev(1, 2.5, 1.5, [n(2, 5, 1, "vibrato")], None, "D"),
            ev(2, 3, 1, [n(2, 8, 4)], "G", "D"), ev(2, 4, 1, [n(2, 5, 1)]),
            ev(3, 1, 1, [n(3, 7, 3, "bend_full")], "F", "D"), ev(3, 2, 1, [n(3, 5, 1)]), ev(3, 3, 2, [n(4, 7, 3, "vibrato")]),
            ev(4, 3, 2, [n(4, 7, 3, "vibrato")], "Am", "D"),
        ]
        bass = bass_bars(["A", "G", "F", "A"])
    elif idx == 35:
        scale_ov = {"root": "A", "type": "natural_minor", "box": 1}
        events = [
            ev(1, 1, 2, [n(3, 5, 1, "vibrato")], "Am", "D"), ev(1, 3, 2, [n(2, 5, 1)]),
            ev(2, 1, 2, [n(2, 6, 2, "vibrato")], "F", "D"), ev(2, 3, 2, [n(3, 5, 1)]),
            ev(3, 1, 2, [n(2, 5, 1, "vibrato")], "C", "D"), ev(3, 3, 2, [n(2, 8, 4)]),
            ev(4, 1, 2, [n(2, 8, 4, "vibrato")], "G", "D"), ev(4, 3, 2, [n(3, 7, 3)]),
        ]
        bass = bass_bars(["A", "F", "C", "G"])
    elif idx == 36:
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        events = [
            ev(1, 1, 1, [n(4, 5, 1)], "Am", "D"), ev(1, 2, 1, [n(4, 7, 3)]), ev(1, 3, 1, [n(3, 5, 1)]), ev(1, 4, 1, [n(3, 7, 3)]),
            ev(2, 1, 1, [n(3, 9, 3, "slide_up")], "G", "D"), ev(2, 2, 1, [n(2, 8, 1)]), ev(2, 3, 1, [n(2, 10, 3)]), ev(2, 4, 1, [n(1, 8, 1)]),
            ev(3, 1, 1, [n(1, 10, 3)], "F", "D"), ev(3, 2, 1, [n(1, 8, 1)]), ev(3, 3, 1, [n(2, 10, 3)]), ev(3, 4, 1, [n(2, 8, 1)]),
            ev(4, 1, 1, [n(3, 9, 3)], "Am", "D"), ev(4, 2, 1, [n(3, 7, 3, "slide_down")]), ev(4, 3, 2, [n(4, 7, 3, "vibrato")]),
        ]
        bass = bass_bars(["A", "G", "F", "A"], eighths=True)
    elif idx == 37:
        events = [
            ev(1, 1, 1, [n(3, 5, 1), n(2, 5, 1)], "Am", "D"), ev(1, 2, 1, [n(3, 7, 3, "ho"), n(2, 5, 1)]), ev(1, 3, 2, [n(3, 5, 1), n(2, 5, 1)]),
            ev(2, 1, 1, [n(4, 5, 1), n(3, 5, 1)], "G", "D"), ev(2, 2, 1, [n(4, 7, 3, "ho"), n(3, 5, 1)]), ev(2, 3, 2, [n(4, 5, 1), n(3, 5, 1)]),
            ev(3, 1, 1, [n(3, 5, 1), n(2, 6, 2)], "F", "D"), ev(3, 2, 1, [n(3, 7, 3), n(2, 8, 4)]), ev(3, 3, 2, [n(3, 5, 1), n(2, 5, 1)]),
            ev(4, 1, 4, [n(4, 7, 3), n(3, 5, 1)], "Am", "D"),
        ]
        bass = bass_bars(["A", "G", "F", "A"])
    elif idx == 38:
        events = [
            ev(1, 1, 1, [n(6, 0, 0)], "Em", "D"), ev(1, 2, 1, [n(2, 8, 2), n(1, 7, 1)], None, "U"), ev(1, 3, 1, [n(6, 0, 0)], None, "D"), ev(1, 4, 1, [n(2, 10, 4), n(1, 8, 2)], None, "U"),
            ev(2, 1, 1, [n(5, 3, 1)], "C", "D"), ev(2, 2, 1, [n(2, 5, 2), n(1, 3, 1)], None, "U"), ev(2, 3, 1, [n(5, 3, 1)], None, "D"), ev(2, 4, 1, [n(2, 8, 4), n(1, 7, 3)], None, "U"),
            ev(3, 1, 1, [n(6, 3, 1)], "G", "D"), ev(3, 2, 1, [n(2, 3, 1), n(1, 3, 1)], None, "U"), ev(3, 3, 1, [n(6, 3, 1)], None, "D"), ev(3, 4, 1, [n(2, 5, 3), n(1, 3, 1)], None, "U"),
            ev(4, 1, 2, [n(4, 0, 0)], "D", "D"), ev(4, 3, 2, [n(2, 3, 3), n(1, 2, 2)], None, "U"),
        ]
        bass = bass_bars(["E", "C", "G", "D"])
    elif idx == 39:
        time_sig = "6/8"
        events = []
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
    elif idx == 40:
        time_sig = "7/8"
        drum = "math_7_8"
        events = []
        for b, lbl, frets in [(1, "F#m", [9, 9, 10, 9, 7, 9, 10]), (2, "Em", [7, 7, 9, 7, 5, 7, 9]), (3, "D", [5, 5, 7, 5, 4, 5, 7]), (4, "C#m", [4, 4, 5, 4, 2, 4, 5])]:
            for beat_i, fr in enumerate(frets, start=1):
                events.append(ev(b, beat_i, 1, [n(5, fr, 1)], lbl if beat_i == 1 else None, "D" if beat_i in (1, 3, 5) else "U"))
        bass = bass_bars([42, 40, 38, 37], beats_per_bar=7)
    elif idx == 41:
        scale_ov = {"root": "E", "type": "natural_minor", "box": 1}
        events = [
            ev(1, 1, 0.5, [n(1, 12, 4)], "Em", "D"), ev(1, 1.5, 0.5, [n(2, 12, 3)]), ev(1, 2, 1, [n(1, 15, 4)]), ev(1, 3, 1, [n(1, 14, 3)]), ev(1, 4, 1, [n(1, 12, 1)]),
            ev(2, 1, 1, [n(2, 13, 2)], "C", "D"), ev(2, 2, 1, [n(1, 12, 1)]), ev(2, 3, 2, [n(2, 15, 4, "vibrato")]),
            ev(3, 1, 1, [n(1, 15, 4)], "G", "D"), ev(3, 2, 1, [n(1, 14, 3)]), ev(3, 3, 1, [n(1, 12, 1)]), ev(3, 4, 1, [n(2, 12, 1)]),
            ev(4, 1, 2, [n(1, 14, 3, "vibrato")], "D", "D"), ev(4, 3, 2, [n(1, 12, 1, "vibrato")]),
        ]
        bass = bass_bars(["E", "C", "G", "D"], eighths=True)
    else:  # 42
        scale_ov = {"root": "A", "type": "minor_pentatonic", "box": 1}
        events = [
            ev(1, 1, 0.5, [n(3, 5, 1)], "Am", "D"), ev(1, 1.5, 0.5, [n(3, 7, 3, "ho")]), ev(1, 2, 1, [n(2, 5, 1)]), ev(1, 3, 2, [n(2, 8, 3, "bend_full")]),
            ev(2, 1, 1, [n(1, 8, 1)], "G", "D"), ev(2, 2, 1, [n(1, 10, 3, "slide_up")]), ev(2, 3, 2, [n(1, 12, 4, "vibrato")]),
            ev(3, 1, 0.5, [n(1, 10, 3)], "F", "D"), ev(3, 1.5, 0.5, [n(1, 8, 1, "po")]), ev(3, 2, 1, [n(2, 10, 3)]), ev(3, 3, 2, [n(2, 10, 3, "bend_full")]),
            ev(4, 1, 1, [n(1, 12, 4)], "Am", "D"), ev(4, 2, 1, [n(1, 15, 4, "bend_full")]), ev(4, 3, 2, [n(1, 17, 4, "vibrato")]),
        ]
        bass = bass_bars(["A", "G", "F", "A"], eighths=True)

    return {
        "version": 2,
        "time_signature": time_sig,
        "tuning": tuning,
        "total_bars": 4,
        "scale_overlay": scale_ov,
        "pivot_fingers": pivot_fingers,
        "strum_pattern": strum_pattern,
        "practice_stages": [
            {"id": "phase1", "label": "Fase 1 · Técnica con Guía", "speed_pct": 65, "mute_guide": False, "goal_loops": 2},
            {"id": "phase2", "label": "Fase 2 · Fluidez Rítmica", "speed_pct": 85, "mute_guide": False, "goal_loops": 2},
            {"id": "phase3", "label": "Fase 3 · Prueba Solo Banda", "speed_pct": 100, "mute_guide": True, "goal_loops": 2},
        ],
        "backing": {"drum_style": drum, "bass_events": bass, "keys_events": keys},
        "events": events,
    }


def build_unlock_map(songs):
    """Mapea las 200 canciones de forma pedagógica a las 42 lecciones (todos los temas cubiertos)."""
    by_title = {s["title"]: s["id"] for s in songs}
    # Enlaces prioritarios de canciones insignia ES/EN por técnica de clase
    featured = {
        1: ["We Will Rock You", "Wild Thing"],
        2: ["Come As You Are", "Psycho Killer"],
        3: ["Seven Nation Army", "Iron Man"],
        4: ["Smoke on the Water", "Do I Wanna Know?"],
        5: ["Highway to Hell", "TNT"],
        6: ["Blitzkrieg Bop", "Cayetano"],
        7: ["R U Mine? (Versión básica)", "La Tormenta de Arena"],
        8: ["Zombie", "Turnedo"],
        9: ["La Chica de Ayer", "Soldadito Marinero"],
        10: ["El Roce de tu Cuerpo", "Back in Black"],
        11: ["Años 80", "Knockin' on Heaven's Door"],
        12: ["Mardy Bum", "505"],
        13: ["Valiente", "Live Forever"],
        14: ["Los Perros", "Wonderwall"],
        15: ["Smells Like Teen Spirit", "Basket Case"],
        16: ["American Idiot", "The Pretender"],
        17: ["Everlong", "Killing in the Name"],
        18: ["Californication", "Fake Plastic Trees"],
        19: ["La Mujer de Verde", "Standby"],
        20: ["Creep", "Last Nite"],
        21: ["Entre Dos Tierras", "Hotel California"],
        22: ["Copenhague (Intro/Base)", "Maldito Duende"],
        23: ["Bienvenidos al Temporal", "Maldita Dulzura"],
        24: ["Supersubmarina", "What You Know"],
        25: ["Take Me Out", "Club de Fans de John Boy (Base)"],
        26: ["Naive", "This Charming Man"],
        27: ["So Payaso", "Exoplaneta"],
        28: ["Pausa", "Un Día en el Mundo"],
        29: ["Otherside", "Dani California"],
        30: ["Whole Lotta Love", "Alive"],
        31: ["Scar Tissue", "Lady Madrid"],
        32: ["Comfortably Numb", "Time"],
        33: ["Wish You Were Here", "November Rain"],
        34: ["Sweet Child O' Mine", "Don't Look Back in Anger (Rítmica)"],
        35: ["Sálvese Quien Pueda", "Segundo Premio"],
        36: ["Plug In Baby", "La Deriva"],
        37: ["Under the Bridge", "Little Wing"],
        38: ["Sultans of Swing", "Weird Fishes/Arpeggi"],
        39: ["Nothing Else Matters", "Finisterre"],
        40: ["2 + 2 = 5", "Paranoid Android"],
        41: ["You Only Live Once (Doble Guitarra)", "Los Días Raros"],
        42: ["Bohemian Rhapsody", "Cliffs of Dover"],
    }

    unlock = {str(i): [] for i in range(1, 43)}
    assigned = set()

    for lid, titles in featured.items():
        for t in titles:
            sid = by_title.get(t)
            if sid and sid not in assigned:
                unlock[str(lid)].append(sid)
                assigned.add(sid)

    # Distribuir el resto de canciones según su difficulty_level (0..4) en los módulos correspondientes
    level_ranges = {
        0: list(range(1, 8)),
        1: list(range(8, 15)),
        2: list(range(15, 29)),
        3: list(range(29, 36)),
        4: list(range(36, 43)),
    }
    cursors = {k: 0 for k in level_ranges}

    for s in songs:
        if s["id"] in assigned:
            continue
        lvl = s["difficulty_level"]
        lids = level_ranges.get(lvl, list(range(1, 43)))
        target = lids[cursors[lvl] % len(lids)]
        cursors[lvl] += 1
        unlock[str(target)].append(s["id"])
        assigned.add(s["id"])

    assert len(assigned) == 200, f"Faltan canciones por asignar: {len(assigned)}"
    return unlock


def sql_esc(s: str) -> str:
    return s.replace("\\", "\\\\").replace("'", "\\'")


def build_lesson_tasks(lid, mod_id, title, obj, tip, steps, err, pivots, strum):
    """Genera 4 tareas concretas, comprensibles desde cero, para practicar paso a paso dentro de la clase."""
    pivot_txt = (
        f"Mantén el/los dedo(s) {','.join(str(p) for p in pivots)} como ancla fija (verás un halo dorado en el mástil)."
        if pivots else
        "Relaja los hombros, apoya el pulgar detrás del centro del mástil y sujeta la púa inclinada a 45°."
    )
    strum_txt = " ".join("↓" if s == "D" else ("↑" if s == "U" else "(·)") for s in strum)
    return [
        {
            "step": 1,
            "title": "Prepara postura y manos (2 min)",
            "detail": f"{pivot_txt} Mira la animación visual de arriba antes de tocar la primera nota.",
        },
        {
            "step": 2,
            "title": "Escucha el ejemplo y entiende qué pisar (3 min)",
            "detail": f"Pulsa '▶ Practicar Fase' en Fase 1 (65% lento) sin tocar aún: lee el Traductor en Vivo debajo de la tablatura para ver qué cuerda y traste suena en cada momento. Patrón de púa: {strum_txt}.",
        },
        {
            "step": 3,
            "title": "Toca despacio con claqueta o Modo Espera (6 min)",
            "detail": f"Aplica el truco clave: {tip} Si vas perdido, activa 'Modo Espera' para que el reloj espere a que pulses cada nota sin prisas.",
        },
        {
            "step": 4,
            "title": "Sube a Fase 2 (85%) y prueba Fase 3 Solo Banda (5–10 min)",
            "detail": f"Cuando 2 vueltas al 65% suenen limpias, sube a 85% y luego silencia la guía (100% Solo Banda). Evita este error: {err}",
        },
    ]


def main():
    shutil.copyfile(SONGS_SQL, ROOT_SONGS_SQL)
    songs = parse_songs()
    unlock_map = build_unlock_map(songs)

    lessons = []
    signatures = set()
    for (lid, mod_id, slug, title, bpm, obj, tip, steps, err, pivots, strum, tone) in LESSONS_SPEC:
        tasks = build_lesson_tasks(lid, mod_id, title, obj, tip, steps, err, pivots, strum)
        extra_zero_note = (
            "\n\n- **Si es tu primer día:** las 6 líneas horizontales de abajo NO son un pentagrama de solfeo; son las 6 cuerdas de tu guitarra (la línea de abajo es la 6ª, la más gruesa). Cada número es el traste donde pisar, y el `0` significa tocar la cuerda al aire sin pisar nada."
            if lid <= 7 else
            "\n\n- **Cómo usar el reproductor de abajo:** empieza siempre en **Fase 1 (65%)** con la claqueta activada. El cuadro amarillo *Traductor en Vivo* te dirá en español exacto qué cuerda, traste y dedo toca en cada instante."
        )
        theory_md = (
            f"## Objetivo de hoy\n{obj}{extra_zero_note}\n\n"
            f"## El truco clave\n{tip}\n\n"
            f"## Paso a paso (15-30 min)\n"
            f"- **Plan de práctica:** {steps}\n"
            f"- **Tarea 1 (Manos):** {tasks[0]['detail']}\n"
            f"- **Tarea 2 (Escucha primero):** {tasks[1]['detail']}\n"
            f"- **Tarea 3 (A tu ritmo):** {tasks[2]['detail']}\n"
            f"- **Tarea 4 (Con la banda):** {tasks[3]['detail']}\n\n"
            f"## Error típico y cómo evitarlo\n{err}"
        )
        fj = build_unique_exercise(lid, pivots, strum)
        fj["tasks"] = tasks
        sig = json.dumps([[e["bar"], e["beat"], e["notes"]] for e in fj["events"]], sort_keys=True)
        assert sig not in signatures, f"Ejercicio duplicado en clase #{lid}"
        signatures.add(sig)

        lessons.append({
            "id": lid,
            "module_id": mod_id,
            "order_index": lid,
            "slug": slug,
            "title": title,
            "objective": obj,
            "key_tip": tip,
            "tasks": tasks,
            "pivot_fingers": pivots,
            "strum_pattern": strum,
            "theory_md": theory_md,
            "fretboard_json": fj,
            "bpm_default": bpm,
            "tone_preset_json": tone,
            "estimated_minutes": 15,
        })

    # 1. Escribir public_html/js/store/catalog_seed.js
    js_out = (
        "// Archivo generado automáticamente por scripts/build_v3_curriculum.py\n"
        "// Edición Indie & Rock ES/EN (v3): 6 Módulos, 42 Clases, 200 Canciones\n"
        f"export const SEED_MODULES = {json.dumps(MODULES, ensure_ascii=False)};\n"
        f"export const SEED_LESSONS = {json.dumps(lessons, ensure_ascii=False)};\n"
        f"export const SEED_UNLOCK_MAP = {json.dumps(unlock_map, ensure_ascii=False)};\n"
        f"export const SEED_SONGS = {json.dumps(songs, ensure_ascii=False)};\n"
    )
    with open(CATALOG_JS, "w", encoding="utf-8") as f:
        f.write(js_out)

    # 2. Escribir sql/03_seed_curriculum.sql
    sql_lines = [
        "-- ============================================================================",
        "-- 03_seed_curriculum.sql - 6 Módulos, 42 Clases v3 (Indie & Rock ES/EN)",
        "-- Generado por scripts/build_v3_curriculum.py",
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
            f"ON DUPLICATE KEY UPDATE title=VALUES(title), description=VALUES(description), badge_name=VALUES(badge_name);"
        )
    sql_lines.append("")
    for l in lessons:
        fj_str = sql_esc(json.dumps(l["fretboard_json"], ensure_ascii=False))
        tone_str = sql_esc(json.dumps(l["tone_preset_json"], ensure_ascii=False))
        sql_lines.append(
            f"INSERT INTO lessons (id, module_id, order_index, slug, title, theory_md, fretboard_json, bpm_default, tone_preset_json, estimated_minutes) VALUES "
            f"({l['id']}, {l['module_id']}, {l['order_index']}, '{sql_esc(l['slug'])}', '{sql_esc(l['title'])}', "
            f"'{sql_esc(l['theory_md'])}', '{fj_str}', {l['bpm_default']}, '{tone_str}', {l['estimated_minutes']}) "
            f"ON DUPLICATE KEY UPDATE module_id=VALUES(module_id), title=VALUES(title), theory_md=VALUES(theory_md), "
            f"fretboard_json=VALUES(fretboard_json), bpm_default=VALUES(bpm_default), tone_preset_json=VALUES(tone_preset_json);"
        )
    sql_lines.append("")
    sql_lines.append("DELETE FROM lesson_unlocked_songs;")
    for lid_str, sids in unlock_map.items():
        for sid in sids:
            sql_lines.append(f"INSERT INTO lesson_unlocked_songs (lesson_id, song_id) VALUES ({int(lid_str)}, {sid});")
    sql_lines.append("\nCOMMIT;\n")

    with open(CURR_SQL, "w", encoding="utf-8") as f:
        f.write("\n".join(sql_lines))

    print(f"OK v3: {len(MODULES)} módulos, {len(lessons)} clases únicas, {len(songs)} canciones mapeadas.")


if __name__ == "__main__":
    main()
