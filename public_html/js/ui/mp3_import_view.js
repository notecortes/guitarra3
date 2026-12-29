/**
 * Importador de MP3 con análisis DSP local inmediato (BPM + progresión de acordes +
 * separación estéreo Mid/Side en tiempo real) y envío opcional a backend PHP/Replicate.
 */

import { analyzeAudioFileLocally } from '../dsp/mp3_local_analyzer.js';
import { apiClient } from '../store/api_client.js';
import { escapeHtml } from './html_utils.js';

export class Mp3ImportView {
    /**
     * Inicializa la vista de importación de archivos MP3/WAV.
     *
     * @param {HTMLElement} container Contenedor destino.
     * @param {{onOpenSong: Function}} hooks Callback para abrir la canción generada en el reproductor.
     */
    constructor(container, hooks = {}) {
        this.container = container;
        this.hooks = hooks;
    }

    /**
     * Monta el formulario de importación y escucha eventos de archivo.
     */
    mount() {
        this.container.innerHTML = `
            <section class="mp3-shell">
                <header class="section-header">
                    <div>
                        <h2>Importador MP3 / Audio Personal</h2>
                        <p class="muted">Analiza tempo (BPM), detecta acordes por compás y habilita atenuación Mid/Side de guitarra sin depender de servicios externos.</p>
                    </div>
                </header>

                <article class="card mp3-form-card">
                    <form id="mp3-import-form" class="mp3-form">
                        <label>
                            <span>Título de la canción</span>
                            <input type="text" id="mp3-title" required placeholder="Ej. Mi Maqueta Indie">
                        </label>
                        <label>
                            <span>Artista / Banda</span>
                            <input type="text" id="mp3-artist" placeholder="Ej. Banda Local" value="Importación Personal">
                        </label>
                        <label>
                            <span>Archivo de audio (MP3, WAV, OGG · máx. 25 MB)</span>
                            <input type="file" id="mp3-file" accept="audio/*" required>
                        </label>
                        <button type="submit" class="btn btn-primary" id="mp3-submit-btn">Analizar e Importar Pista</button>
                    </form>
                    <div id="mp3-status-box" class="mp3-status-box hidden"></div>
                </article>
            </section>
        `;

        this.container.querySelector('#mp3-import-form').addEventListener('submit', (e) => this.handleImport(e));
    }

    /**
     * Limpia recursos si fuera necesario al cambiar de pantalla.
     */
    unmount() {}

    /**
     * Decodifica el archivo seleccionado, estima BPM y acordes en el navegador y guarda la canción.
     *
     * @param {SubmitEvent} e Evento de envío del formulario.
     */
    async handleImport(e) {
        e.preventDefault();
        const fileInput = this.container.querySelector('#mp3-file');
        const titleInput = this.container.querySelector('#mp3-title');
        const artistInput = this.container.querySelector('#mp3-artist');
        const statusBox = this.container.querySelector('#mp3-status-box');
        const submitBtn = this.container.querySelector('#mp3-submit-btn');

        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        if (file.size > 25 * 1024 * 1024) {
            statusBox.classList.remove('hidden');
            statusBox.innerHTML = '<p class="error-text">El archivo supera los 25 MB permitidos.</p>';
            return;
        }

        submitBtn.disabled = true;
        statusBox.classList.remove('hidden');
        statusBox.innerHTML = '<p>Decodificando audio y calculando BPM + acordes por compás...</p>';

        try {
            const analysis = await analyzeAudioFileLocally(file);
            const saved = await apiClient.saveImportedMp3Song({
                title: titleInput.value.trim() || file.name,
                artist: artistInput.value.trim() || 'Importación Personal',
                bpm: analysis.bpm,
                arrayBuffer: analysis.arrayBuffer,
                mimeType: file.type,
                sync_notes_json: analysis.syncNotesJson,
            });

            const songId = saved.song_id;
            statusBox.innerHTML = `
                <div class="import-success">
                    <p><strong>¡Pista lista!</strong> BPM detectado: <strong>${analysis.bpm}</strong> · Compases mapeados: <strong>${analysis.syncNotesJson.total_bars}</strong>.</p>
                    <button type="button" class="btn btn-primary" id="btn-open-imported">▶ Abrir en Reproductor</button>
                </div>
            `;
            statusBox.querySelector('#btn-open-imported').addEventListener('click', () => {
                if (this.hooks.onOpenSong) this.hooks.onOpenSong(songId);
            });
        } catch (err) {
            statusBox.innerHTML = `<p class="error-text">No se pudo procesar el audio: ${escapeHtml(err.message)}</p>`;
        } finally {
            submitBtn.disabled = false;
        }
    }
}
