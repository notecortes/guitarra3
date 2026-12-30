/**
 * Vista principal del Reproductor de Canciones:
 * integra Tablatura + Mástil 2D sincronizados, línea temporal por secciones/compases,
 * modo Solo Acompañamiento, Riff Repeater A-B, Wait Mode, Mezclador de 4 Stems,
 * Asistente de Tono y carga directa de Stems/MP3 reales sobre cualquier canción.
 */

import { audioEngine } from '../audio/audio_engine.js';
import { micInput } from '../dsp/mic_input.js';
import { matchChordSpectrum } from '../dsp/chord_hpcp.js';
import { getStringFretMidi } from '../config/tunings.js';
import { resolveTonePreset } from '../config/tone_defaults.js';
import { isFlagshipBandSong } from '../config/song_arrangements.js';
import { hasBuiltInSongStems } from '../config/real_stems_manifest.js';
import { FretboardView } from './fretboard_view.js';
import { TablatureView } from './tablature_view.js';
import { apiClient } from '../store/api_client.js';
import { saveSongRealStems, deleteSongRealStems } from '../store/local_store.js';
import { escapeHtml } from './html_utils.js';

export class PlayerView {
    /**
     * Inicializa el reproductor sobre su contenedor HTML.
     *
     * @param {HTMLElement} container Contenedor de vista.
     * @param {{onOpenTuner: Function, onUserUpdated: Function}} hooks Callbacks de navegación global.
     */
    constructor(container, hooks = {}) {
        this.container = container;
        this.hooks = hooks;
        this.song = null;
        this.fretboard = null;
        this.tablature = null;
        this.unsubscribeMic = null;
        this.practiceStartMs = 0;
        this.lastNoteMatchAt = 0;
        this.lastMatchedEventId = null;
        this.portraitBypassed = false;
        this.keyListener = null;
        this.studyModeEnabled = false;
        this.lastPrompterKey = '';
    }

    /**
     * Carga una canción por ID desde API/LocalStore y renderiza la interfaz completa.
     *
     * @param {number} songId Identificador de canción.
     */
    async mount(songId) {
        this.unmount();
        const { song } = await apiClient.getSong(songId);
        this.song = song;
        this.practiceStartMs = Date.now();
        this.portraitBypassed = false;

        const user = apiClient.currentUser || {};
        audioEngine.a4Hz = user.tuner_a4_hz || 440;
        audioEngine.userLatencyMs = user.audio_latency_ms || 0;

        // Renderizar interfaz al instante y escuchar transiciones de carga de stems reales
        this.render();
        audioEngine.callbacks.onAudioSourceChange = (mode, info) => this.updateAudioSourceUi(mode, info);
        await audioEngine.loadSong(song, song.mastery?.current_tier || 'standard');
        this.setupEngines();
        this.drawCurrentStaticFrame();
    }

    /**
     * Libera listeners, detiene reproducción y registra el tiempo practicado al salir.
     */
    unmount() {
        const elapsedSec = this.song ? Math.round((Date.now() - this.practiceStartMs) / 1000) : 0;
        if (this.song && elapsedSec >= 5) {
            apiClient.saveSongMastery(this.song.id, {
                max_speed_pct: audioEngine.speedPct,
                accuracy_pct: 90,
                tier: audioEngine.tier,
                practice_seconds: elapsedSec,
                weak_bars: Array.from(audioEngine.missedBars),
            }).then(() => {
                if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();
            }).catch(() => {});
        }
        audioEngine.callbacks.onAudioSourceChange = null;
        audioEngine.stop();
        if (this.unsubscribeMic) {
            this.unsubscribeMic();
            this.unsubscribeMic = null;
        }
        if (this.keyListener) {
            window.removeEventListener('keydown', this.keyListener);
            this.keyListener = null;
        }
    }

    /**
     * Renderiza el HTML completo del reproductor, barra temporal por compases y paneles.
     */
    render() {
        const s = this.song;
        const tone = resolveTonePreset(s.tone_preset_json);
        const totalBars = s.sync_notes_json?.total_bars || 48;
        const sections = s.sync_notes_json?.sections || [];
        const savedLoops = s.mastery?.saved_loops_json || [];
        const user = apiClient.currentUser || {};
        const hasRealAudio = audioEngine.hasRealAudioAttached();
        const hasBuiltInStems = hasBuiltInSongStems(s);
        const estMinutes = Math.floor(((totalBars * audioEngine.beatsPerBar * 60) / s.bpm) / 60);
        const estSeconds = Math.round(((totalBars * audioEngine.beatsPerBar * 60) / s.bpm) % 60);
        const initialSourceBadge = hasBuiltInStems && audioEngine.useBuiltInStems
            ? `<span class="badge badge-loading" id="badge-audio-source">⏳ Cargando stems reales...</span>`
            : `<span class="badge" id="badge-audio-source">🎹 Banda Sintetizada</span>`;

        this.container.innerHTML = `
            <div class="landscape-lock-overlay" id="player-landscape-overlay">
                <div class="landscape-lock-card">
                    <div class="rotate-icon">📱↻</div>
                    <h3>Gira tu dispositivo a horizontal</h3>
                    <p>El mástil de 22 trastes y la tablatura deslizante aprovechan todo el ancho en modo paisaje.</p>
                    <button type="button" class="btn btn-secondary" id="bypass-landscape-btn">Continuar en vista compacta vertical</button>
                </div>
            </div>

            <section class="player-shell">
                <header class="player-header card">
                    <div class="player-song-meta">
                        <span class="badge badge-accent">Nivel ${s.difficulty_level}</span>
                        ${(s.sync_notes_json?.is_flagship_band || isFlagshipBandSong(s.title)) ? `<span class="badge badge-flagship">★ Arreglo Banda Completo v3</span>` : ''}
                        <span class="badge">${s.genre.toUpperCase()}</span>
                        <span class="badge">${s.bpm} BPM · ${s.time_signature} · ${totalBars} compases (~${estMinutes}:${String(estSeconds).padStart(2, '0')})</span>
                        <span class="badge">Afinación: ${escapeHtml(s.tuning)}</span>
                        ${s.capo_fret > 0 ? `<span class="badge badge-warn">Capo Traste ${s.capo_fret}</span>` : ''}
                        ${initialSourceBadge}
                        <span class="badge badge-warn hidden" id="badge-mini-barre">🛡 Versión Mini-Cejilla activa (4 cuerdas)</span>
                        <h2>${escapeHtml(s.title)} <span class="muted">— ${escapeHtml(s.artist)}</span></h2>
                    </div>
                    <div class="player-header-actions">
                        <button type="button" class="btn btn-secondary" id="player-open-tuner">Afinar (${escapeHtml(s.tuning)})</button>
                        <button type="button" class="btn btn-ghost" id="player-toggle-names">Ver Trastes/Dedos</button>
                    </div>
                </header>

                <div class="player-transport card">
                    <div class="transport-main-btns">
                        <button type="button" class="btn btn-primary" id="btn-play-pause">▶ Reproducir</button>
                        <button type="button" class="btn btn-secondary" id="btn-stop">■ Detener</button>
                        <button type="button" class="btn btn-accent-outline" id="btn-backing-only" title="Silencia solo tu guitarra guía y mantiene Batería + Bajo + Melodía Guía + Teclado">🥁 Modo Banda (Sin mi guitarra)</button>
                        <button type="button" class="btn btn-secondary btn-vocal-active" id="btn-vocal-guide" title="Activa o silencia la melodía vocal guía para reconocer cada sección al instante">🎤 Guía Vocal: ON</button>
                        <button type="button" class="btn btn-secondary" id="btn-study-mode" title="75% de velocidad, claqueta suave de negras y Guía Vocal activa">🎓 Modo Estudio (75%)</button>
                        ${hasBuiltInStems ? `<button type="button" class="btn btn-secondary" id="btn-toggle-audio-source" title="Alterna entre los 5 stems reales integrados y la banda sintetizada">${audioEngine.useBuiltInStems ? '🎧 Audio: Stems Reales' : '🎹 Audio: Sintetizador'}</button>` : ''}
                        <label class="toggle-chip">
                            <input type="checkbox" id="chk-count-in" checked> Count-in (${audioEngine.beatsPerBar})
                        </label>
                        <label class="toggle-chip">
                            <input type="checkbox" id="chk-wait-mode"> Modo Espera (Wait)
                        </label>
                        <button type="button" class="btn btn-accent-outline" id="btn-mic-practice">🎙 Micrófono: Off</button>
                        <button type="button" class="btn btn-ghost hidden" id="btn-skip-wait">Saltar Nota (Espacio)</button>
                    </div>

                    <!-- Línea temporal por compás y salto directo por sección -->
                    <div class="timeline-scrubber-row">
                        <span class="badge" id="lbl-current-bar">Compás 1 / ${totalBars}</span>
                        <input type="range" id="rng-seek-bar" min="1" max="${totalBars}" value="1" class="seek-slider" title="Saltar a compás">
                        <div class="sections-jump-pills">
                            ${sections.map((sec) => `<button type="button" class="btn btn-xs btn-ghost" data-jump-bar="${sec.start_bar}" title="Saltar a ${sec.label}">${sec.label}</button>`).join('')}
                        </div>
                    </div>

                    <div class="transport-sliders">
                        <div class="control-group">
                            <label for="rng-speed">Velocidad: <strong id="lbl-speed">100%</strong></label>
                            <input type="range" id="rng-speed" min="50" max="125" step="5" value="100">
                        </div>
                        <div class="control-group">
                            <label for="rng-transpose">Tono: <strong id="lbl-transpose">0 st</strong></label>
                            <input type="range" id="rng-transpose" min="-6" max="6" step="1" value="0">
                        </div>
                        <div class="control-group">
                            <label for="sel-tier">Dificultad Dinámica</label>
                            <select id="sel-tier">
                                <option value="basic" ${audioEngine.tier === 'basic' ? 'selected' : ''}>Básica (Raíces)</option>
                                <option value="standard" ${audioEngine.tier === 'standard' ? 'selected' : ''}>Estándar (Original)</option>
                                <option value="full" ${audioEngine.tier === 'full' ? 'selected' : ''}>Completa (Adornos/Solo)</option>
                            </select>
                        </div>
                        <div class="control-group">
                            <label for="sel-metronome">Claqueta Subdivisión</label>
                            <select id="sel-metronome">
                                <option value="off" ${audioEngine.metronomeMode === 'off' ? 'selected' : ''}>Claqueta: Off</option>
                                <option value="quarters" ${audioEngine.metronomeMode === 'quarters' ? 'selected' : ''}>Pulso Negras (1-2-3-4)</option>
                                <option value="eighths" ${audioEngine.metronomeMode === 'eighths' ? 'selected' : ''}>Subdivisión Corcheas (1-&-2-&)</option>
                            </select>
                        </div>
                        <label class="toggle-chip" title="En bucle A-B: 1 vuelta suena la guitarra guía, en la siguiente se silencia para que toques tú solo con batería y bajo">
                            <input type="checkbox" id="chk-coach-dropout" ${audioEngine.coachDropOutEnabled ? 'checked' : ''}> Entrenador (1 Guía / 1 Solo Banda)
                        </label>
                    </div>
                </div>

                <div class="wait-banner hidden" id="wait-status-banner">
                    <span>⏸ <strong>Modo Espera activo:</strong> toca <span id="wait-target-label">la nota</span> (o haz clic en el traste iluminado del mástil para simular).</span>
                    <span id="wait-heard-label" class="muted">Escuchando...</span>
                </div>

                <div class="visual-stage card">
                    <div class="countin-overlay hidden" id="player-countin-overlay" aria-live="polite">
                        <span class="countin-number" id="player-countin-number">4</span>
                        <span class="countin-label">Prepárate...</span>
                    </div>
                    <div class="chord-prompter-bar" id="chord-prompter-bar" aria-label="Acorde actual y siguiente acorde"></div>
                    <div id="tablature-mount" class="tablature-mount"></div>
                    <div id="fretboard-mount" class="fretboard-mount"></div>
                    <div class="finger-legend">
                        <span class="dot-legend"><i style="background:#38BDF8">0</i> Aire</span>
                        <span class="dot-legend"><i style="background:#3B82F6">1</i> Índice</span>
                        <span class="dot-legend"><i style="background:#22C55E">2</i> Medio</span>
                        <span class="dot-legend"><i style="background:#F97316">3</i> Anular</span>
                        <span class="dot-legend"><i style="background:#A855F7">4</i> Meñique</span>
                        <span class="muted">· Haz clic en el mástil para probar notas o simular en Wait Mode</span>
                    </div>
                </div>

                <div class="player-panels-grid">
                    <!-- Panel 1: Riff Repeater -->
                    <article class="card panel-box">
                        <h3>Riff Repeater (Bucle A-B)</h3>
                        <div class="repeater-sections">
                            ${sections.map((sec) => `<button type="button" class="btn btn-xs btn-secondary" data-sec-start="${sec.start_bar}" data-sec-end="${sec.end_bar}">Bucle: ${sec.label} (${sec.start_bar}-${sec.end_bar})</button>`).join('')}
                        </div>
                        <div class="repeater-form">
                            <label class="toggle-chip"><input type="checkbox" id="chk-loop"> Activar Bucle A-B</label>
                            <label>A: <input type="number" id="inp-loop-a" min="1" max="${totalBars}" value="1"></label>
                            <label>B: <input type="number" id="inp-loop-b" min="1" max="${totalBars}" value="${Math.min(8, totalBars)}"></label>
                        </div>
                        <div class="repeater-form">
                            <label class="toggle-chip"><input type="checkbox" id="chk-autospeed"> Auto-Speed (+5% / 3 limpias)</label>
                            <label>Objetivo: <input type="number" id="inp-target-speed" min="60" max="125" step="5" value="100">%</label>
                            <button type="button" class="btn btn-xs btn-primary" id="btn-save-loop">Guardar Bucle</button>
                        </div>
                        <p class="muted" id="lbl-loop-status">Racha limpia: 0/3 · Selecciona un tramo o sección</p>
                        <div class="saved-loops-list" id="saved-loops-list">
                            ${savedLoops.map((l, idx) => `<button type="button" class="btn btn-xs btn-ghost" data-load-loop="${idx}">${l.name} (${l.a}-${l.b} @ ${l.speed}%)</button>`).join('')}
                        </div>
                    </article>

                    <!-- Panel 2: Mezclador de Pistas -->
                    <article class="card panel-box">
                        <div class="panel-header-row">
                            <h3>Mezclador Multicanal (Stems)</h3>
                            <button type="button" class="btn btn-xs btn-danger-outline" id="btn-mute-guitar">Mute Guitarra (1 Clic)</button>
                        </div>
                        <div class="stems-list">
                            ${['guitar', 'drums', 'bass', 'other', 'melody'].map((ch) => {
                                const names = { guitar: 'Guitarra', drums: 'Batería', bass: 'Bajo', other: 'Teclado / Apoyo', melody: 'Guía Vocal' };
                                const defVal = Math.round((audioEngine.mixer?.state[ch]?.volume ?? 0.8) * 100);
                                const isMuted = Boolean(audioEngine.mixer?.state[ch]?.muted);
                                const isSolo = Boolean(audioEngine.mixer?.state[ch]?.solo);
                                return `
                                    <div class="stem-row" data-stem="${ch}">
                                        <span class="stem-name">${names[ch]}</span>
                                        <input type="range" min="0" max="100" value="${defVal}" class="stem-slider" data-stem-vol="${ch}">
                                        <button type="button" class="btn btn-xs btn-ghost ${isMuted ? 'active' : ''}" data-stem-mute="${ch}">M</button>
                                        <button type="button" class="btn btn-xs btn-ghost ${isSolo ? 'active' : ''}" data-stem-solo="${ch}">S</button>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </article>

                    <!-- Panel 3: Asistente de Tono -->
                    <article class="card panel-box">
                        <h3>Asistente de Tono</h3>
                        <div class="tone-badges">
                            <span class="badge badge-accent">${tone.ampLabel}</span>
                            <span class="badge">Pastilla: ${tone.pickupLabel}</span>
                        </div>
                        <div class="tone-knobs-grid">
                            <div><span>Gain</span><strong>${tone.gain}</strong></div>
                            <div><span>Bass</span><strong>${tone.bass}</strong></div>
                            <div><span>Mid</span><strong>${tone.mid}</strong></div>
                            <div><span>Treble</span><strong>${tone.treble}</strong></div>
                            <div><span>Reverb</span><strong>${tone.reverb}%</strong></div>
                            <div><span>Delay</span><strong>${tone.delay_ms}ms</strong></div>
                        </div>
                        <p class="muted tone-tip">${tone.tips_es}</p>
                    </article>
                </div>

                <!-- Panel 4: Adjuntar Pistas Reales / Backing Track Original (sin voces ni guitarra) -->
                <article class="card real-audio-card">
                    <div class="panel-header-row">
                        <div>
                            <h3>Audio Original Sin Voces y Sin Guitarra (Stems Locales / Backing Track)</h3>
                            <p class="muted">${hasBuiltInStems ? `<strong>${escapeHtml(s.title)}</strong> ya tiene sus 5 stems reales integrados y cargados automáticamente desde <code>public_html/canciones/</code> (batería, bajo, guitarra, teclado y voz). Usa este panel solo si quieres sustituirlos por otros archivos locales.` : `Por derechos de autor la web no distribuye MP3 comerciales, pero puedes adjuntar directamente a <strong>${escapeHtml(s.title)}</strong> tus pistas separadas (Moises, Demucs <code>htdemucs_6s</code>, Lalal.ai) o un MP3 original con atenuación central.`}</p>
                        </div>
                        ${hasRealAudio && audioEngine.stemsSourceMode === 'indexeddb' ? `<button type="button" class="btn btn-xs btn-danger-outline" id="btn-clear-real-audio">Quitar Audio Adjunto</button>` : ''}
                    </div>

                    <div class="real-audio-grid">
                        <div class="real-audio-box">
                            <h4>Opción A: Cargar Stems Separados (Recomendado)</h4>
                            <div class="stem-file-inputs">
                                <label>Batería (drums): <input type="file" id="inp-stem-drums" accept="audio/*"></label>
                                <label>Bajo (bass): <input type="file" id="inp-stem-bass" accept="audio/*"></label>
                                <label>Teclados/Otros (sin voz): <input type="file" id="inp-stem-other" accept="audio/*"></label>
                                <label>Guitarra original (opcional): <input type="file" id="inp-stem-guitar" accept="audio/*"></label>
                                <label>Voz / Guía (melody, opcional): <input type="file" id="inp-stem-melody" accept="audio/*"></label>
                            </div>
                            <button type="button" class="btn btn-primary btn-xs" id="btn-save-multi-stems">Guardar Stems en esta Canción</button>
                        </div>

                        <div class="real-audio-box">
                            <h4>Opción B: Cargar 1 Backing Track o MP3</h4>
                            <label>Archivo MP3 / WAV: <input type="file" id="inp-single-backing" accept="audio/*"></label>
                            <label class="toggle-chip"><input type="checkbox" id="chk-suppress-center" checked> Atenuar Voz y Guitarra central (conserva bajo/bombo)</label>
                            <label>Intensidad atenuación central: <strong id="lbl-center-cancel">75%</strong>
                                <input type="range" id="rng-center-cancel" min="0" max="100" step="5" value="75">
                            </label>
                            <label class="toggle-chip"><input type="checkbox" id="chk-synth-over-real"> Oír guitarra guía sintética encima del MP3</label>
                            <label>Desfase inicial (seg): <input type="number" id="inp-audio-offset" step="0.1" value="0" style="width:85px"></label>
                            <button type="button" class="btn btn-secondary btn-xs" id="btn-save-single-mp3">Adjuntar MP3 a esta Canción</button>
                        </div>
                    </div>
                    <p class="muted" id="real-audio-status"></p>
                </article>
            </section>
        `;

        this.fretboard = new FretboardView(this.container.querySelector('#fretboard-mount'), {
            onNoteClick: (str, fret) => this.handleFretboardClick(str, fret),
        });
        this.fretboard.configure({
            leftHanded: Boolean(user.left_handed_mode),
            tuning: s.tuning,
            capoFret: s.capo_fret || 0,
        });

        this.tablature = new TablatureView(this.container.querySelector('#tablature-mount'));
        this.drawCurrentStaticFrame();
    }

    /**
     * Dibuja el estado inicial del mástil y tablatura antes de iniciar el reloj.
     */
    drawCurrentStaticFrame() {
        const events = audioEngine.getActiveEvents();
        const miniBadge = this.container.querySelector('#badge-mini-barre');
        if (miniBadge) {
            miniBadge.classList.toggle('hidden', !audioEngine.isMiniBarreActive());
        }
        const frame = {
            currentBeat: audioEngine.currentBeat,
            beatDurationSec: audioEngine.getBeatDurationSec(),
            beatsPerBar: audioEngine.beatsPerBar,
            totalBeats: audioEngine.totalBeats,
            events,
            loopEnabled: audioEngine.loopEnabled,
            loopStartBar: audioEngine.loopStartBar,
            loopEndBar: audioEngine.loopEndBar,
            isWaiting: audioEngine.isWaitingForNote,
            waitingEvent: audioEngine.waitingEvent,
        };
        this.fretboard.renderFrame(frame);
        this.tablature.renderFrame(frame);
        this.updateChordPrompter(frame.currentBeat, frame.beatsPerBar, frame.totalBeats);
        this.updateCountInOverlay(null);
    }

    /**
     * Actualiza el overlay grande de cuenta atrás (4... 3... 2... 1... ¡YA!).
     *
     * @param {number|'GO'|null} step Paso actual emitido por AudioEngine.
     */
    updateCountInOverlay(step) {
        const overlay = this.container.querySelector('#player-countin-overlay');
        const numEl = this.container.querySelector('#player-countin-number');
        const lblEl = overlay?.querySelector('.countin-label');
        if (!overlay || !numEl) return;

        if (step === null || step === undefined) {
            overlay.classList.add('hidden');
            return;
        }
        overlay.classList.remove('hidden');
        overlay.classList.toggle('is-go', step === 'GO');
        numEl.textContent = step === 'GO' ? '¡YA!' : String(step);
        if (lblEl) {
            lblEl.textContent = step === 'GO' ? '¡A tocar con la banda!' : 'Cuenta atrás de banda...';
        }
    }

    /**
     * Renderiza el indicador "Acorde Actual → Siguiente Acorde" con cuenta atrás visual de pulsos.
     * Cachea la clave para evitar reescrituras DOM innecesarias en cada frame.
     *
     * @param {number} currentBeat Posición actual en beats.
     * @param {number} beatsPerBar Pulsos por compás.
     * @param {number} totalBeats Total de beats de la canción.
     */
    updateChordPrompter(currentBeat, beatsPerBar, totalBeats) {
        const barEl = this.container.querySelector('#chord-prompter-bar');
        if (!barEl || !this.song) return;

        const totalBars = Math.max(1, Math.ceil(totalBeats / Math.max(1, beatsPerBar)));
        const curBar = Math.max(1, Math.min(totalBars, Math.floor(currentBeat / beatsPerBar) + 1));
        const beatInBar = Math.max(0, Math.floor(currentBeat) % beatsPerBar);
        const barMetaList = this.song.sync_notes_json?.backing?.bar_meta || [];
        const meta = barMetaList.find((m) => m.bar === curBar);
        const nextMeta = barMetaList.find((m) => m.bar === Math.min(totalBars, curBar + 1));

        const nowChord = meta?.chord || '—';
        const nextChord = meta?.nextChord || nextMeta?.chord || nowChord;
        const sectionLabel = meta?.sectionLabel || 'Sección';
        const isChorus = Boolean(meta?.isChorus);
        const changeComing = nextChord !== nowChord && beatInBar >= Math.max(1, beatsPerBar - 2);

        const key = `${curBar}_${beatInBar}_${nowChord}_${nextChord}_${isChorus ? 1 : 0}`;
        if (key === this.lastPrompterKey) return;
        this.lastPrompterKey = key;

        const dotsHtml = Array.from({ length: beatsPerBar }, (_, idx) => {
            const active = idx === beatInBar;
            const passed = idx < beatInBar;
            const warn = active && changeComing;
            return `<span class="prompter-dot ${active ? 'is-active' : ''} ${passed ? 'is-passed' : ''} ${warn ? 'is-warn' : ''}">${idx + 1}</span>`;
        }).join('');

        barEl.innerHTML = `
            <div class="prompter-section">
                <span class="badge ${isChorus ? 'badge-warn' : 'badge-accent'}">${escapeHtml(sectionLabel)}</span>
                <span class="muted">${isChorus ? 'Energía 100% · Estribillo' : 'Dinámica contenida'}</span>
            </div>
            <div class="prompter-chords">
                <div class="prompter-chord-box">
                    <small class="muted">AHORA</small>
                    <strong class="prompter-chord-now">${escapeHtml(nowChord)}</strong>
                </div>
                <span class="prompter-arrow">→</span>
                <div class="prompter-chord-box ${changeComing ? 'is-upcoming' : ''}">
                    <small class="muted">SIGUIENTE</small>
                    <strong class="prompter-chord-next">${escapeHtml(nextChord)}</strong>
                </div>
            </div>
            <div class="prompter-beat-dots" aria-label="Pulsos del compás">${dotsHtml}</div>
        `;
    }

    /**
     * Actualiza el badge de fuente de audio y el botón toggle en tiempo real.
     *
     * @param {'loading'|'builtin'|'indexeddb'|'synth'} mode Estado del origen de audio.
     * @param {object} info Metadatos de carga.
     */
    updateAudioSourceUi(mode, info = {}) {
        const badge = this.container.querySelector('#badge-audio-source');
        const toggleBtn = this.container.querySelector('#btn-toggle-audio-source');

        if (badge) {
            badge.className = 'badge';
            if (mode === 'loading') {
                badge.classList.add('badge-loading');
                badge.textContent = '⏳ Cargando stems reales (5 pistas)...';
            } else if (mode === 'builtin') {
                badge.classList.add('badge-stems');
                const count = info.count || 5;
                badge.textContent = `🎧 Stems Reales (${count} pistas)`;
            } else if (mode === 'indexeddb') {
                badge.classList.add('badge-success');
                badge.textContent = info.count > 1 ? `Audio Real Adjunto (${info.count} pistas)` : 'Audio Real Adjunto';
            } else {
                badge.textContent = info.fallback ? '🎹 Banda Sintetizada (respaldo offline)' : '🎹 Banda Sintetizada';
            }
        }

        if (toggleBtn) {
            const usingReal = audioEngine.useBuiltInStems && mode !== 'synth';
            toggleBtn.classList.toggle('btn-vocal-active', usingReal);
            toggleBtn.textContent = audioEngine.useBuiltInStems ? '🎧 Audio: Stems Reales' : '🎹 Audio: Sintetizador';
        }
    }

    /**
     * Actualiza el rango máximo del scrubber de compases tras cargar o cambiar la fuente de audio.
     */
    refreshTimelineBounds() {
        const totalBars = Math.max(
            this.song?.sync_notes_json?.total_bars || 48,
            Math.ceil(audioEngine.totalBeats / Math.max(1, audioEngine.beatsPerBar))
        );
        const curBar = Math.max(1, Math.min(totalBars, Math.floor(audioEngine.currentBeat / Math.max(1, audioEngine.beatsPerBar)) + 1));
        const barBadge = this.container.querySelector('#lbl-current-bar');
        const seekSlider = this.container.querySelector('#rng-seek-bar');
        if (seekSlider) {
            seekSlider.max = String(totalBars);
            seekSlider.value = String(curBar);
        }
        if (barBadge) {
            barBadge.textContent = `Compás ${curBar} / ${totalBars}`;
        }
    }

    /**
     * Sincroniza visualmente los botones Mute/Solo del mezclador y el botón Modo Banda.
     */
    syncMixerUi() {
        const gtrMuted = Boolean(audioEngine.mixer?.state?.guitar?.muted);
        const bandActive = gtrMuted && !audioEngine.mixer?.state?.drums?.muted && !audioEngine.mixer?.state?.bass?.muted;

        const muteGtrBtn = this.container.querySelector('#btn-mute-guitar');
        const backingBtn = this.container.querySelector('#btn-backing-only');
        const vocalBtn = this.container.querySelector('#btn-vocal-guide');
        const melMuted = Boolean(audioEngine.mixer?.state?.melody?.muted);
        if (muteGtrBtn) {
            muteGtrBtn.classList.toggle('active', gtrMuted);
            muteGtrBtn.textContent = gtrMuted ? 'Guitarra Silenciada ✓' : 'Mute Guitarra (1 Clic)';
        }
        if (backingBtn) {
            backingBtn.classList.toggle('active', bandActive);
            backingBtn.textContent = bandActive ? '🥁 Modo Banda Activo ✓' : '🥁 Modo Banda (Sin mi guitarra)';
        }
        if (vocalBtn) {
            vocalBtn.classList.toggle('btn-vocal-active', !melMuted);
            vocalBtn.textContent = melMuted ? '🎤 Guía Vocal: OFF' : '🎤 Guía Vocal: ON';
        }

        ['guitar', 'drums', 'bass', 'other', 'melody'].forEach((ch) => {
            const st = audioEngine.mixer?.state?.[ch];
            if (!st) return;
            const mBtn = this.container.querySelector(`[data-stem-mute="${ch}"]`);
            const sBtn = this.container.querySelector(`[data-stem-solo="${ch}"]`);
            if (mBtn) mBtn.classList.toggle('active', Boolean(st.muted));
            if (sBtn) sBtn.classList.toggle('active', Boolean(st.solo));
        });
    }

    /**
     * Conecta callbacks de AudioEngine, controles UI, atajos de teclado y detección por micrófono.
     */
    setupEngines() {
        const totalBars = Math.max(
            this.song.sync_notes_json?.total_bars || 48,
            Math.ceil(audioEngine.totalBeats / Math.max(1, audioEngine.beatsPerBar))
        );
        const barBadge = this.container.querySelector('#lbl-current-bar');
        const seekSlider = this.container.querySelector('#rng-seek-bar');
        if (seekSlider) seekSlider.max = String(totalBars);
        if (barBadge) barBadge.textContent = `Compás 1 / ${totalBars}`;

        audioEngine.callbacks.onFrame = (frameData) => {
            const dynTotalBars = Math.ceil(frameData.totalBeats / frameData.beatsPerBar);
            const events = audioEngine.getActiveEvents();
            const fullFrame = {
                ...frameData,
                events,
                loopEnabled: audioEngine.loopEnabled,
                loopStartBar: audioEngine.loopStartBar,
                loopEndBar: audioEngine.loopEndBar,
            };
            this.fretboard.renderFrame(fullFrame);
            this.tablature.renderFrame(fullFrame);

            const curBar = Math.min(dynTotalBars, Math.floor(frameData.currentBeat / frameData.beatsPerBar) + 1);
            if (barBadge) barBadge.textContent = `Compás ${curBar} / ${dynTotalBars}`;
            if (seekSlider && document.activeElement !== seekSlider) seekSlider.value = String(curBar);
            this.updateChordPrompter(frameData.currentBeat, frameData.beatsPerBar, frameData.totalBeats);
            this.updateCountInOverlay(frameData.countInStep ?? null);
        };

        audioEngine.callbacks.onWaitStateChange = (isWaiting, event) => {
            const banner = this.container.querySelector('#wait-status-banner');
            const skipBtn = this.container.querySelector('#btn-skip-wait');
            const targetLbl = this.container.querySelector('#wait-target-label');
            if (!banner) return;
            if (isWaiting && event) {
                banner.classList.remove('hidden');
                skipBtn.classList.remove('hidden');
                targetLbl.textContent = event.chord
                    ? `el acorde ${event.chord}`
                    : `Cuerda ${event.notes?.[0]?.string} Traste ${event.notes?.[0]?.fret}`;
            } else {
                banner.classList.add('hidden');
                skipBtn.classList.add('hidden');
            }
        };

        audioEngine.callbacks.onLoopComplete = (info) => {
            const lblSpeed = this.container.querySelector('#lbl-speed');
            const rngSpeed = this.container.querySelector('#rng-speed');
            const status = this.container.querySelector('#lbl-loop-status');
            if (lblSpeed) lblSpeed.textContent = `${info.speedPct}%`;
            if (rngSpeed) rngSpeed.value = String(info.speedPct);
            if (status) {
                const coachTxt = audioEngine.coachDropOutEnabled
                    ? (info.coachSoloTurn ? ' · 🔥 ¡TU TURNO SOLO CON BANDA!' : ' · 🎸 Vuelta con Guitarra Guía')
                    : '';
                status.textContent = `Vuelta #${info.loopIteration}: ${Math.round(info.accuracy)}% · Racha limpia: ${info.cleanStreak}/3 · ${info.speedPct}%${coachTxt}`;
            }
        };

        audioEngine.callbacks.onPlaybackEnd = () => {
            const btn = this.container.querySelector('#btn-play-pause');
            if (btn) btn.textContent = '▶ Reproducir';
            this.drawCurrentStaticFrame();
        };

        this.bindControls();
    }

    /**
     * Conecta botones de transporte, línea temporal, stems reales, mezclador y atajos.
     */
    bindControls() {
        const playBtn = this.container.querySelector('#btn-play-pause');
        const muteGtrBtn = this.container.querySelector('#btn-mute-guitar');
        const backingBtn = this.container.querySelector('#btn-backing-only');
        const totalBars = this.song.sync_notes_json?.total_bars || 48;

        playBtn.addEventListener('click', async () => {
            if (audioEngine.isPlaying) {
                audioEngine.pause();
                playBtn.textContent = '▶ Reproducir';
            } else {
                await audioEngine.start();
                playBtn.textContent = '⏸ Pausar';
            }
        });

        this.container.querySelector('#btn-stop').addEventListener('click', () => {
            audioEngine.stop();
            playBtn.textContent = '▶ Reproducir';
            this.updateCountInOverlay(null);
            this.drawCurrentStaticFrame();
        });

        // Botón rápido: Modo Banda (silencia solo guitarra guía y mantiene batería, bajo, teclado y guía vocal)
        backingBtn.addEventListener('click', () => {
            const nextBand = !audioEngine.mixer.state.guitar.muted;
            audioEngine.setBandMode(nextBand);
            this.syncMixerUi();
        });

        // Botón rápido: Guía Vocal (activa/silencia el 5º canal 'melody')
        const vocalBtn = this.container.querySelector('#btn-vocal-guide');
        vocalBtn.addEventListener('click', () => {
            const nextEnabled = Boolean(audioEngine.mixer.state.melody.muted);
            audioEngine.setVocalGuideEnabled(nextEnabled);
            this.syncMixerUi();
        });

        // Botón rápido: Modo Estudio (75% velocidad + claqueta negras + Guía Vocal activa)
        const studyBtn = this.container.querySelector('#btn-study-mode');
        studyBtn.addEventListener('click', () => {
            this.studyModeEnabled = !this.studyModeEnabled;
            const targetSpeed = this.studyModeEnabled ? 75 : 100;
            const targetMetro = this.studyModeEnabled ? 'quarters' : 'off';

            audioEngine.setSpeedPct(targetSpeed);
            audioEngine.setMetronomeMode(targetMetro);
            if (this.studyModeEnabled) {
                audioEngine.setVocalGuideEnabled(true);
            }

            this.container.querySelector('#rng-speed').value = String(targetSpeed);
            this.container.querySelector('#lbl-speed').textContent = `${targetSpeed}%`;
            this.container.querySelector('#sel-metronome').value = targetMetro;
            studyBtn.classList.toggle('btn-study-active', this.studyModeEnabled);
            studyBtn.textContent = this.studyModeEnabled ? '🎓 Estudio Activo (75% ✓)' : '🎓 Modo Estudio (75%)';
            this.syncMixerUi();
        });

        // Botón toggle entre 5 stems reales integrados y banda sintetizada
        const toggleSourceBtn = this.container.querySelector('#btn-toggle-audio-source');
        if (toggleSourceBtn) {
            toggleSourceBtn.addEventListener('click', async () => {
                toggleSourceBtn.disabled = true;
                playBtn.textContent = '▶ Reproducir';
                await audioEngine.setUseBuiltInStems(!audioEngine.useBuiltInStems);
                this.refreshTimelineBounds();
                this.drawCurrentStaticFrame();
                toggleSourceBtn.disabled = false;
            });
        }

        // Scrubber y botones de salto por sección
        const seekSlider = this.container.querySelector('#rng-seek-bar');
        seekSlider.addEventListener('change', (e) => {
            const bar = Number(e.target.value) || 1;
            audioEngine.seekToBar(bar);
            this.container.querySelector('#lbl-current-bar').textContent = `Compás ${bar} / ${totalBars}`;
            if (!audioEngine.isPlaying) this.drawCurrentStaticFrame();
        });

        this.container.querySelectorAll('[data-jump-bar]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const bar = Number(btn.dataset.jumpBar) || 1;
                audioEngine.seekToBar(bar);
                seekSlider.value = String(bar);
                this.container.querySelector('#lbl-current-bar').textContent = `Compás ${bar} / ${totalBars}`;
                if (!audioEngine.isPlaying) this.drawCurrentStaticFrame();
            });
        });

        this.container.querySelector('#chk-count-in').addEventListener('change', (e) => {
            audioEngine.countInEnabled = e.target.checked;
        });

        this.container.querySelector('#chk-wait-mode').addEventListener('change', (e) => {
            audioEngine.waitModeEnabled = e.target.checked;
            if (!e.target.checked && audioEngine.isWaitingForNote) {
                audioEngine.resolveWaitingEvent(true);
            }
        });

        this.container.querySelector('#btn-skip-wait').addEventListener('click', () => {
            audioEngine.resolveWaitingEvent(false);
        });

        this.container.querySelector('#rng-speed').addEventListener('input', (e) => {
            const val = Number(e.target.value);
            audioEngine.setSpeedPct(val);
            this.container.querySelector('#lbl-speed').textContent = `${val}%`;
        });

        this.container.querySelector('#rng-transpose').addEventListener('input', (e) => {
            const val = Number(e.target.value);
            audioEngine.setTranspose(val);
            this.container.querySelector('#lbl-transpose').textContent = `${val > 0 ? '+' : ''}${val} st`;
        });

        this.container.querySelector('#sel-tier').addEventListener('change', (e) => {
            audioEngine.setTier(e.target.value);
            const miniBadge = this.container.querySelector('#badge-mini-barre');
            if (miniBadge) {
                miniBadge.classList.toggle('hidden', !audioEngine.isMiniBarreActive());
            }
            if (!audioEngine.isPlaying) this.drawCurrentStaticFrame();
        });

        this.container.querySelector('#sel-metronome').addEventListener('change', (e) => {
            audioEngine.setMetronomeMode(e.target.value);
        });

        this.container.querySelector('#chk-coach-dropout').addEventListener('change', (e) => {
            const on = e.target.checked;
            audioEngine.setCoachDropOut(on);
            if (on && !audioEngine.loopEnabled) {
                this.container.querySelector('#chk-loop').checked = true;
                audioEngine.loopEnabled = true;
            }
        });

        // Riff Repeater
        const syncLoop = () => {
            audioEngine.loopEnabled = this.container.querySelector('#chk-loop').checked;
            const a = Number(this.container.querySelector('#inp-loop-a').value) || 1;
            const b = Number(this.container.querySelector('#inp-loop-b').value) || a;
            audioEngine.loopStartBar = Math.min(a, b);
            audioEngine.loopEndBar = Math.max(a, b);
            audioEngine.autoSpeedEnabled = this.container.querySelector('#chk-autospeed').checked;
            audioEngine.targetSpeedPct = Number(this.container.querySelector('#inp-target-speed').value) || 100;
            if (!audioEngine.isPlaying) this.drawCurrentStaticFrame();
        };
        ['#chk-loop', '#inp-loop-a', '#inp-loop-b', '#chk-autospeed', '#inp-target-speed'].forEach((sel) => {
            this.container.querySelector(sel).addEventListener('change', syncLoop);
        });

        this.container.querySelectorAll('[data-sec-start]').forEach((btn) => {
            btn.addEventListener('click', () => {
                this.container.querySelector('#chk-loop').checked = true;
                this.container.querySelector('#inp-loop-a').value = btn.dataset.secStart;
                this.container.querySelector('#inp-loop-b').value = btn.dataset.secEnd;
                syncLoop();
            });
        });

        this.container.querySelector('#btn-save-loop').addEventListener('click', async () => {
            const loops = [...(this.song.mastery?.saved_loops_json || [])];
            loops.push({
                name: `Bucle ${loops.length + 1}`,
                a: audioEngine.loopStartBar,
                b: audioEngine.loopEndBar,
                speed: audioEngine.speedPct,
            });
            await apiClient.saveSongMastery(this.song.id, { saved_loops_json: loops });
            this.song.mastery.saved_loops_json = loops;
            this.container.querySelector('#saved-loops-list').innerHTML = loops
                .map((l, i) => `<button type="button" class="btn btn-xs btn-ghost" data-load-loop="${i}">${l.name} (${l.a}-${l.b} @ ${l.speed}%)</button>`)
                .join('');
        });

        this.container.querySelector('#saved-loops-list').addEventListener('click', (e) => {
            const btn = e.target.closest('[data-load-loop]');
            if (!btn) return;
            const loop = this.song.mastery?.saved_loops_json?.[Number(btn.dataset.loadLoop)];
            if (!loop) return;
            this.container.querySelector('#chk-loop').checked = true;
            this.container.querySelector('#inp-loop-a').value = loop.a;
            this.container.querySelector('#inp-loop-b').value = loop.b;
            this.container.querySelector('#rng-speed').value = loop.speed;
            this.container.querySelector('#lbl-speed').textContent = `${loop.speed}%`;
            audioEngine.setSpeedPct(loop.speed);
            syncLoop();
        });

        // Mezclador
        muteGtrBtn.addEventListener('click', () => {
            audioEngine.mixer.toggleMuteGuitar();
            this.syncMixerUi();
        });

        this.container.querySelectorAll('[data-stem-vol]').forEach((slider) => {
            slider.addEventListener('input', (e) => {
                audioEngine.mixer.setVolume(slider.dataset.stemVol, Number(e.target.value) / 100);
            });
        });

        this.container.querySelectorAll('[data-stem-mute]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const ch = btn.dataset.stemMute;
                const next = !audioEngine.mixer.state[ch].muted;
                audioEngine.mixer.setMuted(ch, next);
                this.syncMixerUi();
            });
        });

        this.container.querySelectorAll('[data-stem-solo]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const ch = btn.dataset.stemSolo;
                const next = !audioEngine.mixer.state[ch].solo;
                audioEngine.mixer.setSolo(ch, next);
                this.syncMixerUi();
            });
        });

        // Adjuntar Stems / MP3 real a la canción actual
        const statusEl = this.container.querySelector('#real-audio-status');
        this.container.querySelector('#btn-save-multi-stems').addEventListener('click', async () => {
            const tracks = {};
            const map = {
                drums: '#inp-stem-drums',
                bass: '#inp-stem-bass',
                other: '#inp-stem-other',
                guitar: '#inp-stem-guitar',
                melody: '#inp-stem-melody',
            };
            for (const [ch, sel] of Object.entries(map)) {
                const f = this.container.querySelector(sel).files?.[0];
                if (f) tracks[ch] = await f.arrayBuffer();
            }
            if (Object.keys(tracks).length === 0) {
                statusEl.textContent = 'Selecciona al menos un archivo de audio (ej. drums o bass).';
                return;
            }
            const offsetSec = Number(this.container.querySelector('#inp-audio-offset').value) || 0;
            await saveSongRealStems(this.song.id, { mode: 'multi_stems', offsetSec, suppressCenter: false, tracks });
            await audioEngine.reloadAttachedAudio();
            this.refreshTimelineBounds();
            statusEl.textContent = 'Stems reales guardados y sincronizados. ¡Pulsa Reproducir!';
        });

        this.container.querySelector('#btn-save-single-mp3').addEventListener('click', async () => {
            const f = this.container.querySelector('#inp-single-backing').files?.[0];
            if (!f) {
                statusEl.textContent = 'Selecciona un archivo MP3 o WAV primero.';
                return;
            }
            const offsetSec = Number(this.container.querySelector('#inp-audio-offset').value) || 0;
            const suppressCenter = this.container.querySelector('#chk-suppress-center').checked;
            const buf = await f.arrayBuffer();
            await saveSongRealStems(this.song.id, { mode: 'single_mp3', offsetSec, suppressCenter, tracks: { backing: buf } });
            await audioEngine.reloadAttachedAudio();
            const fullBars = Math.ceil(audioEngine.totalBeats / audioEngine.beatsPerBar);
            seekSlider.max = String(fullBars);
            this.container.querySelector('#lbl-current-bar').textContent = `Compás 1 / ${fullBars}`;
            statusEl.textContent = `Audio completo adjuntado (${fullBars} compases). ¡Pulsa Reproducir!`;
        });

        this.container.querySelector('#rng-center-cancel').addEventListener('input', (e) => {
            const val = Number(e.target.value);
            this.container.querySelector('#lbl-center-cancel').textContent = `${val}%`;
            audioEngine.setCenterSuppression(val / 100);
        });

        this.container.querySelector('#chk-suppress-center').addEventListener('change', (e) => {
            const lvl = e.target.checked ? Number(this.container.querySelector('#rng-center-cancel').value) / 100 : 0;
            audioEngine.setCenterSuppression(lvl);
        });

        this.container.querySelector('#chk-synth-over-real').addEventListener('change', (e) => {
            audioEngine.playSynthGuitarOverRealAudio = e.target.checked;
        });

        const clearBtn = this.container.querySelector('#btn-clear-real-audio');
        if (clearBtn) {
            clearBtn.addEventListener('click', async () => {
                await deleteSongRealStems(this.song.id);
                await audioEngine.reloadAttachedAudio();
                this.mount(this.song.id);
            });
        }

        // Micrófono en vivo para Wait Mode
        const micBtn = this.container.querySelector('#btn-mic-practice');
        micBtn.addEventListener('click', () => this.toggleMicListener(micBtn));

        this.container.querySelector('#player-open-tuner').addEventListener('click', () => {
            if (this.hooks.onOpenTuner) this.hooks.onOpenTuner(this.song.tuning);
        });

        this.container.querySelector('#player-toggle-names').addEventListener('click', () => {
            this.fretboard.configure({ showNoteNames: !this.fretboard.showNoteNames });
            this.drawCurrentStaticFrame();
        });

        this.container.querySelector('#bypass-landscape-btn').addEventListener('click', () => {
            this.portraitBypassed = true;
            this.container.querySelector('#player-landscape-overlay').classList.add('bypassed');
        });

        this.keyListener = (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
            if (e.code === 'Space') {
                e.preventDefault();
                if (audioEngine.isWaitingForNote) {
                    audioEngine.resolveWaitingEvent(false);
                } else {
                    playBtn.click();
                }
            }
        };
        window.addEventListener('keydown', this.keyListener);
    }

    /**
     * Activa o desactiva la escucha por micrófono para Wait Mode.
     *
     * @param {HTMLButtonElement} btn Botón de micrófono.
     */
    async toggleMicListener(btn) {
        if (this.unsubscribeMic) {
            this.unsubscribeMic();
            this.unsubscribeMic = null;
            btn.textContent = '🎙 Micrófono: Off';
            btn.classList.remove('active');
            return;
        }

        try {
            await micInput.start();
            btn.textContent = '🎙 Micrófono: Escuchando';
            btn.classList.add('active');
            this.unsubscribeMic = micInput.subscribe((data) => this.evaluateMicFrame(data));
        } catch (err) {
            alert(err.message);
        }
    }

    /**
     * Evalúa cada frame del micrófono contra la nota o acorde esperado en Wait Mode.
     *
     * @param {{rms: number, isOnset: boolean, pitchInfo: object|null, chroma: number[]}} data
     */
    evaluateMicFrame(data) {
        if (!audioEngine.isWaitingForNote || !audioEngine.waitingEvent) return;

        const heardEl = this.container.querySelector('#wait-heard-label');
        if (heardEl && data.pitchInfo) heardEl.textContent = `Oído: ${data.pitchInfo.label}`;

        const ev = audioEngine.waitingEvent;
        const notes = ev.notes || [];
        if (notes.length === 0) return;

        const now = performance.now();
        if (this.lastMatchedEventId !== ev.id && now - this.lastNoteMatchAt < 140 && !data.isOnset) return;

        const expectedMidis = notes.map((n) =>
            getStringFretMidi(n.string, n.fret, this.song.tuning, this.song.capo_fret || 0, audioEngine.transposeSemitones)
        );

        let matched = false;
        if (notes.length === 1 && data.pitchInfo) {
            const targetMidi = expectedMidis[0];
            const tolerance = apiClient.currentUser?.wait_tolerance_cents || 35;
            const diffCents = Math.abs((data.pitchInfo.midi - targetMidi) * 100 + data.pitchInfo.cents);
            matched = diffCents <= tolerance;
        } else {
            const res = matchChordSpectrum(data.chroma, ev.chord || null, expectedMidis);
            if (heardEl && res.bestGuess !== '—') {
                heardEl.textContent = `Acorde oído: ${res.bestGuess} (${Math.round(res.score * 100)}%)`;
            }
            matched = res.matched;
        }

        if (matched) {
            this.lastMatchedEventId = ev.id;
            this.lastNoteMatchAt = now;
            audioEngine.resolveWaitingEvent(true);
        }
    }

    /**
     * Reproduce la nota pulsada en el mástil y valida Wait Mode si coincide.
     *
     * @param {number} stringNum Cuerda (1..6).
     * @param {number} relativeFret Traste relativo.
     */
    async handleFretboardClick(stringNum, relativeFret) {
        await audioEngine.ensureContext(true);
        const midi = getStringFretMidi(
            stringNum,
            relativeFret,
            this.song.tuning,
            this.song.capo_fret || 0,
            audioEngine.transposeSemitones
        );
        audioEngine.guitarSynth.triggerNote(midi, audioEngine.ctx.currentTime, 0.85, 'normal', audioEngine.a4Hz);

        if (audioEngine.isWaitingForNote && audioEngine.waitingEvent) {
            const expected = audioEngine.waitingEvent.notes || [];
            const hit = expected.some((n) => n.string === stringNum && n.fret === relativeFret);
            if (hit) audioEngine.resolveWaitingEvent(true);
        }
    }
}
