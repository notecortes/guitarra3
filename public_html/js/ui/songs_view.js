/**
 * Vista del Catálogo Maestro de 200+ canciones con filtros por Nivel, Género, Afinación y búsqueda.
 */

import { apiClient } from '../store/api_client.js';
import { TUNINGS } from '../config/tunings.js';
import { isFlagshipBandSong } from '../config/song_arrangements.js';
import { hasBuiltInSongStems, REAL_STEMS_COUNT } from '../config/real_stems_manifest.js';
import { escapeHtml } from './html_utils.js';

export class SongsView {
    /**
     * Inicializa el catálogo de canciones.
     *
     * @param {HTMLElement} container Contenedor destino.
     * @param {{onOpenSong: Function}} hooks Callbacks de navegación.
     */
    constructor(container, hooks = {}) {
        this.container = container;
        this.hooks = hooks;
        this.filters = { level: 'all', genre: 'all', tuning: 'all', q: '' };
    }

    /**
     * Monta la vista y ejecuta la primera carga de canciones.
     */
    async mount() {
        this.renderSkeleton();
        await this.refreshSongs();
    }

    /**
     * Limpia recursos si fuera necesario al cambiar de vista.
     */
    unmount() {}

    /**
     * Dibuja la cabecera y barra de filtros del catálogo.
     */
    renderSkeleton() {
        const tuningOpts = Object.keys(TUNINGS)
            .map((t) => `<option value="${t}">${t}</option>`)
            .join('');

        this.container.innerHTML = `
            <section class="songs-shell">
                <header class="section-header">
                    <div>
                        <h2>Repertorio Maestro de Canciones</h2>
                        <p class="muted" id="songs-count-label">Cargando catálogo...</p>
                    </div>
                </header>

                <div class="card filters-bar">
                    <input type="search" id="flt-search" placeholder="Buscar título o artista (ej. Arctic Monkeys, Vetusta, AC/DC)...">
                    <select id="flt-level">
                        <option value="all">Todos los niveles</option>
                        <option value="0">Nivel 0 · Iniciación</option>
                        <option value="1">Nivel 1 · Básico</option>
                        <option value="2">Nivel 2 · Intermedio</option>
                        <option value="3">Nivel 3 · Intermedio-Alto</option>
                        <option value="4">Nivel 4 · Avanzado</option>
                    </select>
                    <select id="flt-genre">
                        <option value="all">Todos los géneros</option>
                        <option value="flagship">★ Arreglo Banda Completo (20)</option>
                        <option value="real_stems">🎧 Con Stems Reales (${REAL_STEMS_COUNT})</option>
                        <option value="rock">Rock (70)</option>
                        <option value="indie_uk">Indie Inglés (66)</option>
                        <option value="indie_es">Indie Español (64)</option>
                        <option value="custom">Mis Importaciones MP3</option>
                    </select>
                    <select id="flt-tuning">
                        <option value="all">Todas las afinaciones</option>
                        ${tuningOpts}
                    </select>
                </div>

                <div class="songs-grid" id="songs-grid"></div>
            </section>
        `;

        const trigger = () => {
            this.filters.q = this.container.querySelector('#flt-search').value.trim();
            this.filters.level = this.container.querySelector('#flt-level').value;
            this.filters.genre = this.container.querySelector('#flt-genre').value;
            this.filters.tuning = this.container.querySelector('#flt-tuning').value;
            this.refreshSongs();
        };

        this.container.querySelector('#flt-search').addEventListener('input', trigger);
        this.container.querySelector('#flt-level').addEventListener('change', trigger);
        this.container.querySelector('#flt-genre').addEventListener('change', trigger);
        this.container.querySelector('#flt-tuning').addEventListener('change', trigger);
    }

    /**
     * Consulta las canciones filtradas y renderiza las tarjetas de repertorio.
     */
    async refreshSongs() {
        const onlyFlagship = this.filters.genre === 'flagship';
        const onlyRealStems = this.filters.genre === 'real_stems';
        const apiFilters = (onlyFlagship || onlyRealStems) ? { ...this.filters, genre: 'all' } : this.filters;
        const res = await apiClient.getSongs(apiFilters);
        let list = res.songs;
        if (onlyFlagship) {
            list = list.filter((s) => isFlagshipBandSong(s.title));
        } else if (onlyRealStems) {
            list = list.filter((s) => hasBuiltInSongStems(s));
        }
        if (onlyFlagship || this.filters.genre === 'all') {
            list = [...list].sort((a, b) => Number(isFlagshipBandSong(b.title)) - Number(isFlagshipBandSong(a.title)));
        }

        const label = this.container.querySelector('#songs-count-label');
        const grid = this.container.querySelector('#songs-grid');

        if (label) {
            if (onlyFlagship) {
                label.textContent = `Mostrando ${list.length} arreglos de banda completa v3 (cuadrícula de 16 pasos + Guía Vocal)`;
            } else if (onlyRealStems) {
                label.textContent = `Mostrando ${list.length} canciones con 5 stems reales integrados (batería, bajo, guitarra, teclado y voz)`;
            } else {
                label.textContent = `Mostrando ${list.length} de ${res.total} canciones disponibles`;
            }
        }

        const genreLabels = { rock: 'Rock', indie_uk: 'Indie UK', indie_es: 'Indie ES', custom: 'Personal' };
        grid.innerHTML = list.map((s) => {
            const amp = s.tone_preset_json?.amp || 'crunch';
            const speedBadge = s.max_speed_pct > 0 ? `<span class="badge badge-success">${s.max_speed_pct}% vel.</span>` : '';
            const flagshipBadge = isFlagshipBandSong(s.title)
                ? `<span class="badge badge-flagship">★ Arreglo Banda Completo</span>`
                : '';
            const stemsBadge = hasBuiltInSongStems(s)
                ? `<span class="badge badge-stems">🎧 Stems Reales</span>`
                : '';
            return `
                <article class="card song-card">
                    <div class="song-card-top">
                        ${flagshipBadge}
                        ${stemsBadge}
                        <span class="badge badge-accent">Niv. ${s.difficulty_level}</span>
                        <span class="badge">${genreLabels[s.genre] || s.genre}</span>
                        ${speedBadge}
                    </div>
                    <h3>${escapeHtml(s.title)}</h3>
                    <p class="muted">${escapeHtml(s.artist)}</p>
                    <div class="song-card-specs">
                        <span>${s.bpm} BPM</span>
                        <span>${escapeHtml(s.tuning)}</span>
                        ${s.capo_fret > 0 ? `<span>Capo ${s.capo_fret}</span>` : ''}
                        <span>Ampli: ${amp}</span>
                    </div>
                    <button type="button" class="btn btn-primary btn-full" data-play-song="${s.id}">▶ Practicar en Reproductor</button>
                </article>
            `;
        }).join('');

        grid.querySelectorAll('[data-play-song]').forEach((btn) => {
            btn.addEventListener('click', () => {
                if (this.hooks.onOpenSong) this.hooks.onOpenSong(Number(btn.dataset.playSong));
            });
        });
    }
}
