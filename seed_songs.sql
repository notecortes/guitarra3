-- ============================================================================
-- seed_songs.sql - Catálogo Maestro de 200 Canciones (Rock, Indie UK, Indie ES)
-- Compatible con MySQL 8.0+ (UTF8MB4)
-- ============================================================================

SET NAMES utf8mb4;
START TRANSACTION;

-- ============================================================================
-- NIVEL 0: INICIACIÓN (40 canciones)
-- ============================================================================
INSERT INTO songs (title, artist, genre, difficulty_level, bpm, tuning, capo_fret, is_custom, tone_preset_json) VALUES
-- Rock (15)
('Seven Nation Army', 'The White Stripes', 'rock', 0, 124, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":15}'),
('Smoke on the Water', 'Deep Purple', 'rock', 0, 112, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('Come As You Are', 'Nirvana', 'rock', 0, 120, 'D Standard', 0, 0, '{"amp":"clean","pickup":"neck","reverb":30}'),
('Iron Man', 'Black Sabbath', 'rock', 0, 104, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":15}'),
('Zombie', 'The Cranberries', 'rock', 0, 84, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Brain Stew', 'Green Day', 'rock', 0, 76, 'Eb Standard', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":10}'),
('Blitzkrieg Bop', 'Ramones', 'rock', 0, 176, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":10}'),
('Highway to Hell', 'AC/DC', 'rock', 0, 116, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":15}'),
('Smells Like Teen Spirit', 'Nirvana', 'rock', 0, 117, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('Boulevard of Broken Dreams', 'Green Day', 'rock', 0, 84, 'Standard E', 1, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('TNT', 'AC/DC', 'rock', 0, 126, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":15}'),
('Breaking the Law', 'Judas Priest', 'rock', 0, 138, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":15}'),
('Psycho Killer', 'Talking Heads', 'rock', 0, 123, 'Standard E', 0, 0, '{"amp":"clean","pickup":"middle","reverb":20}'),
('We Will Rock You', 'Queen', 'rock', 0, 81, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('Wild Thing', 'The Troggs', 'rock', 0, 104, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":20}'),
-- Indie Inglés (13)
('Do I Wanna Know?', 'Arctic Monkeys', 'indie_uk', 0, 85, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"neck","reverb":30}'),
('Song 2', 'Blur', 'indie_uk', 0, 130, 'Eb Standard', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":15}'),
('Creep', 'Radiohead', 'indie_uk', 0, 92, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":35}'),
('Molly\'s Chambers', 'Kings of Leon', 'indie_uk', 0, 160, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('R U Mine? (Versión básica)', 'Arctic Monkeys', 'indie_uk', 0, 97, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":20}'),
('Chelsea Dagger', 'The Fratellis', 'indie_uk', 0, 154, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":20}'),
('Club Foot', 'Kasabian', 'indie_uk', 0, 105, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":20}'),
('Fluorescent Adolescent', 'Arctic Monkeys', 'indie_uk', 0, 112, 'Standard E', 0, 0, '{"amp":"clean","pickup":"middle","reverb":30}'),
('Dakota', 'Stereophonics', 'indie_uk', 0, 147, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Boys Don\'t Cry', 'The Cure', 'indie_uk', 0, 169, 'Standard E', 0, 0, '{"amp":"clean","pickup":"bridge","reverb":35}'),
('Just Like Heaven (Riff)', 'The Cure', 'indie_uk', 0, 151, 'Standard E', 0, 0, '{"amp":"clean","pickup":"middle","reverb":40}'),
('Are You Gonna Be My Girl (Riff)', 'Jet', 'indie_uk', 0, 105, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":15}'),
('Parklife', 'Blur', 'indie_uk', 0, 139, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":20}'),
-- Indie Español (12)
('Copenhague (Intro/Base)', 'Vetusta Morla', 'indie_es', 0, 126, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":40}'),
('Emborracharme', 'Lori Meyers', 'indie_es', 0, 125, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Qué Bien', 'Izal', 'indie_es', 0, 128, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"middle","reverb":30}'),
('Turnedo', 'Iván Ferreiro', 'indie_es', 0, 118, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":35}'),
('Mi Realidad', 'Lori Meyers', 'indie_es', 0, 134, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Años 80', 'Los Piratas', 'indie_es', 0, 122, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Cayetano', 'Carolina Durante', 'indie_es', 0, 155, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":15}'),
('La Tormenta de Arena', 'Dorian', 'indie_es', 0, 130, 'Standard E', 0, 0, '{"amp":"clean","pickup":"bridge","reverb":35}'),
('Club de Fans de John Boy (Base)', 'Love of Lesbian', 'indie_es', 0, 126, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"middle","reverb":30}'),
('Supersubmarina', 'Supersubmarina', 'indie_es', 0, 138, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Bienvenidos al Temporal', 'Viva Suecia', 'indie_es', 0, 132, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":35}'),
('La Chica de Ayer', 'Nacha Pop', 'indie_es', 0, 126, 'Standard E', 0, 0, '{"amp":"clean","pickup":"middle","reverb":30}');

-- ============================================================================
-- NIVEL 1: BÁSICO (40 canciones)
-- ============================================================================
INSERT INTO songs (title, artist, genre, difficulty_level, bpm, tuning, capo_fret, is_custom, tone_preset_json) VALUES
-- Rock (14)
('Knockin\' on Heaven\'s Door', 'Guns N\' Roses', 'rock', 1, 66, 'Eb Standard', 0, 0, '{"amp":"clean","pickup":"neck","reverb":35}'),
('Californication', 'Red Hot Chili Peppers', 'rock', 1, 96, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":25}'),
('Otherside', 'Red Hot Chili Peppers', 'rock', 1, 123, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":20}'),
('Basket Case', 'Green Day', 'rock', 1, 170, 'Eb Standard', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":10}'),
('Learn to Fly', 'Foo Fighters', 'rock', 1, 136, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":20}'),
('Times Like These', 'Foo Fighters', 'rock', 1, 145, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":20}'),
('Use Somebody', 'Kings of Leon', 'rock', 1, 137, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"middle","reverb":35}'),
('Sex on Fire', 'Kings of Leon', 'rock', 1, 153, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Mr. Brightside (Rítmica)', 'The Killers', 'rock', 1, 148, 'Eb Standard', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('When You Were Young', 'The Killers', 'rock', 1, 130, 'Eb Standard', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":30}'),
('Back in Black', 'AC/DC', 'rock', 1, 94, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":15}'),
('Yellow', 'Coldplay', 'rock', 1, 87, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":40}'),
('Fix You', 'Coldplay', 'rock', 1, 138, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":45}'),
('Wish You Were Here', 'Pink Floyd', 'rock', 1, 60, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":35}'),
-- Indie Inglés (13)
('Wonderwall', 'Oasis', 'indie_uk', 1, 87, 'Standard E', 2, 0, '{"amp":"clean","pickup":"middle","reverb":30}'),
('Don\'t Look Back in Anger (Rítmica)', 'Oasis', 'indie_uk', 1, 82, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Live Forever', 'Oasis', 'indie_uk', 1, 90, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Champagne Supernova', 'Oasis', 'indie_uk', 1, 75, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":40}'),
('Common People', 'Pulp', 'indie_uk', 1, 145, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":20}'),
('Disco 2000', 'Pulp', 'indie_uk', 1, 132, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('High and Dry', 'Radiohead', 'indie_uk', 1, 88, 'Standard E', 0, 0, '{"amp":"clean","pickup":"middle","reverb":30}'),
('Fake Plastic Trees', 'Radiohead', 'indie_uk', 1, 74, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":40}'),
('Last Nite', 'The Strokes', 'indie_uk', 1, 104, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":15}'),
('Someday', 'The Strokes', 'indie_uk', 1, 106, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":20}'),
('505', 'Arctic Monkeys', 'indie_uk', 1, 140, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":35}'),
('Mardy Bum', 'Arctic Monkeys', 'indie_uk', 1, 114, 'Standard E', 0, 0, '{"amp":"clean","pickup":"middle","reverb":25}'),
('Naive', 'The Kooks', 'indie_uk', 1, 103, 'Standard E', 4, 0, '{"amp":"clean","pickup":"bridge","reverb":25}'),
-- Indie Español (13)
('Valiente', 'Vetusta Morla', 'indie_es', 1, 128, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Maldita Dulzura', 'Vetusta Morla', 'indie_es', 1, 108, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":40}'),
('La Mujer de Verde', 'Izal', 'indie_es', 1, 130, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Copacabana', 'Izal', 'indie_es', 1, 124, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"middle","reverb":30}'),
('Soldadito Marinero', 'Fito & Fitipaldis', 'indie_es', 1, 118, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":25}'),
('Luces de Neón', 'Lori Meyers', 'indie_es', 1, 135, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('El Roce de tu Cuerpo', 'Platero y Tú', 'indie_es', 1, 134, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('Allí Donde Solíamos Gritar', 'Love of Lesbian', 'indie_es', 1, 118, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":40}'),
('1999', 'Love of Lesbian', 'indie_es', 1, 122, 'Standard E', 0, 0, '{"amp":"clean","pickup":"middle","reverb":35}'),
('Los Perros', 'Arde Bogotá', 'indie_es', 1, 128, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('La Salvación', 'Arde Bogotá', 'indie_es', 1, 114, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":35}'),
('A Mí Me Gusta', 'Viva Suecia', 'indie_es', 1, 128, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":35}'),
('Cualquier Otra Parte', 'Dorian', 'indie_es', 1, 132, 'Standard E', 0, 0, '{"amp":"clean","pickup":"bridge","reverb":35}');

-- ============================================================================
-- NIVEL 2: INTERMEDIO (40 canciones)
-- ============================================================================
INSERT INTO songs (title, artist, genre, difficulty_level, bpm, tuning, capo_fret, is_custom, tone_preset_json) VALUES
-- Rock (14)
('Everlong', 'Foo Fighters', 'rock', 2, 158, 'Drop D', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('The Pretender', 'Foo Fighters', 'rock', 2, 173, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":15}'),
('Best of You', 'Foo Fighters', 'rock', 2, 130, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('Scar Tissue', 'Red Hot Chili Peppers', 'rock', 2, 89, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":25}'),
('Dani California', 'Red Hot Chili Peppers', 'rock', 2, 96, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":20}'),
('By the Way', 'Red Hot Chili Peppers', 'rock', 2, 122, 'Drop D', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":20}'),
('No One Knows', 'Queens of the Stone Age', 'rock', 2, 171, 'C Standard', 0, 0, '{"amp":"fuzz","pickup":"neck","reverb":15}'),
('Go With the Flow', 'Queens of the Stone Age', 'rock', 2, 158, 'C Standard', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":15}'),
('Enter Sandman', 'Metallica', 'rock', 2, 123, 'Standard E', 0, 0, '{"amp":"high_gain","pickup":"bridge","reverb":15}'),
('Nothing Else Matters', 'Metallica', 'rock', 2, 142, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":35}'),
('American Idiot', 'Green Day', 'rock', 2, 186, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":10}'),
('Alive', 'Pearl Jam', 'rock', 2, 75, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Even Flow', 'Pearl Jam', 'rock', 2, 105, 'Open D', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('Killing in the Name', 'Rage Against the Machine', 'rock', 2, 84, 'Drop D', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":10}'),
-- Indie Inglés (13)
('Take Me Out', 'Franz Ferdinand', 'indie_uk', 2, 105, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":15}'),
('Do You Want To', 'Franz Ferdinand', 'indie_uk', 2, 124, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":15}'),
('Reptilia', 'The Strokes', 'indie_uk', 2, 158, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":15}'),
('Hard to Explain', 'The Strokes', 'indie_uk', 2, 165, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":15}'),
('Juicebox', 'The Strokes', 'indie_uk', 2, 152, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":15}'),
('I Bet You Look Good on the Dancefloor', 'Arctic Monkeys', 'indie_uk', 2, 203, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":15}'),
('Brianstorm', 'Arctic Monkeys', 'indie_uk', 2, 165, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":15}'),
('Crying Lightning', 'Arctic Monkeys', 'indie_uk', 2, 107, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"neck","reverb":30}'),
('What You Know', 'Two Door Cinema Club', 'indie_uk', 2, 139, 'Standard E', 0, 0, '{"amp":"clean","pickup":"bridge","reverb":25}'),
('Undercover Martyn', 'Two Door Cinema Club', 'indie_uk', 2, 159, 'Standard E', 0, 0, '{"amp":"clean","pickup":"bridge","reverb":25}'),
('Somebody Told Me', 'The Killers', 'indie_uk', 2, 138, 'Eb Standard', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Fire', 'Kasabian', 'indie_uk', 2, 118, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":20}'),
('Evil', 'Interpol', 'indie_uk', 2, 128, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":35}'),
-- Indie Español (13)
('Un Día en el Mundo', 'Vetusta Morla', 'indie_es', 2, 120, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Saharabbey Road', 'Vetusta Morla', 'indie_es', 2, 132, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Exoplaneta', 'Arde Bogotá', 'indie_es', 2, 134, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Antiaéreo', 'Arde Bogotá', 'indie_es', 2, 136, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Cowboys de la A3', 'Arde Bogotá', 'indie_es', 2, 124, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Magia y Efectos Especiales', 'Izal', 'indie_es', 2, 128, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Pausa', 'Izal', 'indie_es', 2, 118, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":35}'),
('Lady Madrid', 'Pereza', 'indie_es', 2, 126, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":20}'),
('Terriblemente Cruel', 'Leiva', 'indie_es', 2, 132, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Fascinado', 'Sidonie', 'indie_es', 2, 128, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Maldito Duende', 'Héroes del Silencio', 'indie_es', 2, 132, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":35}'),
('So Payaso', 'Extremoduro', 'indie_es', 2, 136, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('El Fin del Mundo', 'La La Love You', 'indie_es', 2, 160, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}');

-- ============================================================================
-- NIVEL 3: INTERMEDIO-ALTO (40 canciones)
-- ============================================================================
INSERT INTO songs (title, artist, genre, difficulty_level, bpm, tuning, capo_fret, is_custom, tone_preset_json) VALUES
-- Rock (14)
('Under the Bridge', 'Red Hot Chili Peppers', 'rock', 3, 84, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":30}'),
('Can\'t Stop', 'Red Hot Chili Peppers', 'rock', 3, 91, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":15}'),
('Sweet Child O\' Mine', 'Guns N\' Roses', 'rock', 3, 125, 'Eb Standard', 0, 0, '{"amp":"overdrive","pickup":"neck","reverb":25}'),
('November Rain', 'Guns N\' Roses', 'rock', 3, 80, 'Eb Standard', 0, 0, '{"amp":"overdrive","pickup":"neck","reverb":35}'),
('Bohemian Rhapsody', 'Queen', 'rock', 3, 72, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Don\'t Stop Me Now', 'Queen', 'rock', 3, 156, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('Stairway to Heaven', 'Led Zeppelin', 'rock', 3, 82, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Whole Lotta Love', 'Led Zeppelin', 'rock', 3, 90, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('Comfortably Numb', 'Pink Floyd', 'rock', 3, 127, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":40}'),
('Time', 'Pink Floyd', 'rock', 3, 120, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":40}'),
('Hotel California', 'Eagles', 'rock', 3, 75, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Black Hole Sun', 'Soundgarden', 'rock', 3, 105, 'Drop D', 0, 0, '{"amp":"clean","pickup":"neck","reverb":40}'),
('Aerials', 'System of a Down', 'rock', 3, 150, 'Drop C', 0, 0, '{"amp":"high_gain","pickup":"bridge","reverb":15}'),
('Chop Suey!', 'System of a Down', 'rock', 3, 127, 'Drop C', 0, 0, '{"amp":"high_gain","pickup":"bridge","reverb":10}'),
-- Indie Inglés (13)
('Paranoid Android', 'Radiohead', 'indie_uk', 3, 84, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Just', 'Radiohead', 'indie_uk', 3, 175, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('There There', 'Radiohead', 'indie_uk', 3, 126, 'Drop D', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Supersonic (Solo)', 'Oasis', 'indie_uk', 3, 102, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Slide Away', 'Oasis', 'indie_uk', 3, 96, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":30}'),
('This Charming Man', 'The Smiths', 'indie_uk', 3, 104, 'Standard E', 2, 0, '{"amp":"clean","pickup":"bridge","reverb":30}'),
('There Is a Light That Never Goes Out', 'The Smiths', 'indie_uk', 3, 136, 'Standard E', 4, 0, '{"amp":"clean","pickup":"middle","reverb":35}'),
('How Soon Is Now?', 'The Smiths', 'indie_uk', 3, 113, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":45}'),
('Banquet', 'Bloc Party', 'indie_uk', 3, 150, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":20}'),
('Helicopter', 'Bloc Party', 'indie_uk', 3, 171, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":15}'),
('Obstacle 1', 'Interpol', 'indie_uk', 3, 144, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":35}'),
('My Number', 'Foals', 'indie_uk', 3, 128, 'Standard E', 0, 0, '{"amp":"clean","pickup":"bridge","reverb":25}'),
('Mountain at My Gates', 'Foals', 'indie_uk', 3, 110, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
-- Indie Español (13)
('Sálvese Quien Pueda', 'Vetusta Morla', 'indie_es', 3, 140, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Consejo de Sabios', 'Vetusta Morla', 'indie_es', 3, 124, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Los Días Raros', 'Vetusta Morla', 'indie_es', 3, 128, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":40}'),
('Cariño', 'Arde Bogotá', 'indie_es', 3, 138, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Qué Vida Tan Dura', 'Arde Bogotá', 'indie_es', 3, 142, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('Segundo Premio', 'Los Planetas', 'indie_es', 3, 128, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":35}'),
('Un Buen Día', 'Los Planetas', 'indie_es', 3, 134, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Incendios de Nieve', 'Love of Lesbian', 'indie_es', 3, 122, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":35}'),
('Bajo el Volcán', 'Love of Lesbian', 'indie_es', 3, 130, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":35}'),
('Standby', 'Extremoduro', 'indie_es', 3, 122, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Lo Que Te Mereces', 'Viva Suecia', 'indie_es', 3, 134, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":35}'),
('La Sonrisa Intacta', 'Shinova', 'indie_es', 3, 130, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Entre Dos Tierras', 'Héroes del Silencio', 'indie_es', 3, 140, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":40}');

-- ============================================================================
-- NIVEL 4: AVANZADO (40 canciones)
-- ============================================================================
INSERT INTO songs (title, artist, genre, difficulty_level, bpm, tuning, capo_fret, is_custom, tone_preset_json) VALUES
-- Rock (13)
('Plug In Baby', 'Muse', 'rock', 4, 136, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":20}'),
('Knights of Cydonia', 'Muse', 'rock', 4, 138, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":35}'),
('Hysteria', 'Muse', 'rock', 4, 93, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":20}'),
('Stockholm Syndrome', 'Muse', 'rock', 4, 128, 'Drop D', 0, 0, '{"amp":"high_gain","pickup":"bridge","reverb":15}'),
('Snow (Hey Oh)', 'Red Hot Chili Peppers', 'rock', 4, 105, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":25}'),
('Sultans of Swing', 'Dire Straits', 'rock', 4, 148, 'Standard E', 0, 0, '{"amp":"clean","pickup":"middle","reverb":25}'),
('Money for Nothing', 'Dire Straits', 'rock', 4, 134, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":20}'),
('Master of Puppets', 'Metallica', 'rock', 4, 212, 'Standard E', 0, 0, '{"amp":"high_gain","pickup":"bridge","reverb":10}'),
('Fade to Black', 'Metallica', 'rock', 4, 113, 'Standard E', 0, 0, '{"amp":"high_gain","pickup":"bridge","reverb":25}'),
('Panama', 'Van Halen', 'rock', 4, 141, 'Eb Standard', 0, 0, '{"amp":"high_gain","pickup":"bridge","reverb":25}'),
('Little Wing', 'Jimi Hendrix', 'rock', 4, 71, 'Eb Standard', 0, 0, '{"amp":"clean","pickup":"neck","reverb":35}'),
('Voodoo Child (Slight Return)', 'Jimi Hendrix', 'rock', 4, 88, 'Eb Standard', 0, 0, '{"amp":"fuzz","pickup":"neck","reverb":25}'),
('Cliffs of Dover', 'Eric Johnson', 'rock', 4, 190, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":30}'),
-- Indie Inglés (13)
('Bigmouth Strikes Again', 'The Smiths', 'indie_uk', 4, 134, 'Standard E', 4, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('Some Might Say (Lead)', 'Oasis', 'indie_uk', 4, 112, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Beetlebum', 'Blur', 'indie_uk', 4, 116, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":25}'),
('Coffee & TV (Solo)', 'Blur', 'indie_uk', 4, 114, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":20}'),
('2 + 2 = 5', 'Radiohead', 'indie_uk', 4, 148, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Weird Fishes/Arpeggi', 'Radiohead', 'indie_uk', 4, 153, 'Standard E', 0, 0, '{"amp":"clean","pickup":"neck","reverb":40}'),
('Vision of Division', 'The Strokes', 'indie_uk', 4, 144, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":15}'),
('You Only Live Once (Doble Guitarra)', 'The Strokes', 'indie_uk', 4, 120, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":20}'),
('Inhaler', 'Foals', 'indie_uk', 4, 130, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Two Steps, Twice', 'Foals', 'indie_uk', 4, 152, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":25}'),
('Elephant', 'Tame Impala', 'indie_uk', 4, 123, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":30}'),
('Let It Happen', 'Tame Impala', 'indie_uk', 4, 125, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"neck","reverb":40}'),
('Sex', 'The 1975', 'indie_uk', 4, 152, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
-- Indie Español (14)
('La Deriva', 'Vetusta Morla', 'indie_es', 4, 138, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":30}'),
('Finisterre', 'Vetusta Morla', 'indie_es', 4, 132, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":35}'),
('Fuego', 'Vetusta Morla', 'indie_es', 4, 128, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":30}'),
('Sin Vergüenza', 'Arde Bogotá', 'indie_es', 4, 136, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Virtud y Castigo', 'Arde Bogotá', 'indie_es', 4, 140, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Pequeña Gran Revolución', 'Izal', 'indie_es', 4, 135, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Despedida', 'Izal', 'indie_es', 4, 124, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":35}'),
('En el Aire', 'Supersubmarina', 'indie_es', 4, 142, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":25}'),
('Viento de Cara', 'Supersubmarina', 'indie_es', 4, 138, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"bridge","reverb":30}'),
('El Poeta Halley', 'Love of Lesbian', 'indie_es', 4, 118, 'Standard E', 0, 0, '{"amp":"crunch","pickup":"neck","reverb":40}'),
('Quiero Morir en Venecia', 'Shinova', 'indie_es', 4, 134, 'Standard E', 0, 0, '{"amp":"overdrive","pickup":"bridge","reverb":30}'),
('Ámsterdam', 'León Benavente', 'indie_es', 4, 136, 'Standard E', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":25}'),
('Gloria Bendita', 'Sexy Zebras', 'indie_es', 4, 148, 'Drop D', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":15}'),
('Nena', 'Sexy Zebras', 'indie_es', 4, 154, 'Drop D', 0, 0, '{"amp":"fuzz","pickup":"bridge","reverb":15}');

COMMIT;