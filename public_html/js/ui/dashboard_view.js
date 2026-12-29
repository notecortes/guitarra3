/**
 * Panel Principal (Dashboard): muestra estadísticas de XP, Nivel, Racha,
 * cola de Repetición Espaciada (SRS), ajustes de perfil (zurdos, calibración A4/latencia)
 * y acceso opcional a cuenta de servidor PHP.
 */

import { apiClient } from '../store/api_client.js';
import { SEED_MODULES, SEED_LESSONS } from '../store/catalog_seed.js';
import { TUNINGS } from '../config/tunings.js';
import { escapeHtml } from './html_utils.js';

export class DashboardView {
    /**
     * Inicializa el Dashboard.
     *
     * @param {HTMLElement} container Contenedor destino.
     * @param {{onNavigate: Function, onUserUpdated: Function}} hooks Callbacks globales.
     */
    constructor(container, hooks = {}) {
        this.container = container;
        this.hooks = hooks;
    }

    /**
     * Carga estadísticas del servidor o almacenamiento local y renderiza el panel.
     */
    async mount() {
        const stats = await apiClient.getDashboardStats();
        this.render(stats);
    }

    /**
     * Limpia recursos si fuera necesario al cambiar de pantalla.
     */
    unmount() {}

    /**
     * Dibuja tarjetas de métricas, accesos rápidos, cola SRS y formulario de preferencias/cuenta.
     *
     * @param {object} data Datos de resumen y usuario.
     */
    render(data) {
        const u = data.user || apiClient.currentUser;
        const totalLessons = SEED_LESSONS.length;
        const totalModules = SEED_MODULES.length;
        const s = data.summary || { lessons_completed: 0, lessons_total: totalLessons, songs_practiced: 0, songs_total: 200, total_practice_minutes: 0, due_srs_count: 0 };
        const lessonsTotalDisplay = Math.max(totalLessons, Number(s.lessons_total) || totalLessons);
        const tuningOpts = Object.keys(TUNINGS).map((t) => `<option value="${t}" ${u.preferred_tuning === t ? 'selected' : ''}>${t}</option>`).join('');
        const isServerAuth = apiClient.isServerAuthenticated();

        this.container.innerHTML = `
            <section class="dashboard-shell">
                <article class="card hero-banner">
                    <div>
                        <span class="badge badge-accent">${apiClient.backendAvailable ? (isServerAuth ? 'Sincronizado MySQL' : 'Servidor conectado (Invitado)') : 'Modo Autónomo Local (HTML/JS/CSS)'}</span>
                        <h1>Hola, ${escapeHtml(u.display_name)}</h1>
                        <p class="muted">Nivel ${u.level} · ${u.xp} XP acumulados · Racha actual: <strong>${u.streak_days} días</strong></p>
                    </div>
                    <div class="hero-actions">
                        <button type="button" class="btn btn-primary" data-nav="routine">▶ Rutina de Hoy (${u.daily_goal_minutes}m)</button>
                        <button type="button" class="btn btn-secondary" data-nav="academy">Explorar ${totalLessons} Lecciones</button>
                        <button type="button" class="btn btn-secondary" data-nav="songs">Catálogo 200 Canciones</button>
                    </div>
                </article>

                <div class="kpi-grid">
                    <article class="card kpi-card">
                        <span class="muted">Currículo Completado</span>
                        <strong>${s.lessons_completed} / ${lessonsTotalDisplay}</strong>
                        <small class="muted">${totalModules} Módulos de 0 a Avanzado</small>
                    </article>
                    <article class="card kpi-card">
                        <span class="muted">Repertorio Practicado</span>
                        <strong>${s.songs_practiced} / ${s.songs_total}</strong>
                        <small class="muted">Rock · Indie UK · Indie ES</small>
                    </article>
                    <article class="card kpi-card">
                        <span class="muted">Tiempo Total</span>
                        <strong>${s.total_practice_minutes} min</strong>
                        <small class="muted">Práctica enfocada</small>
                    </article>
                    <article class="card kpi-card">
                        <span class="muted">Repasos SRS Pendientes</span>
                        <strong>${s.due_srs_count}</strong>
                        <small class="muted">Compases y cambios débiles</small>
                    </article>
                </div>

                <div class="dashboard-two-col">
                    <article class="card">
                        <h3>Preferencias de Guitarra y Calibración</h3>
                        <form id="profile-settings-form" class="settings-form">
                            <label>
                                <span>Nombre visible</span>
                                <input type="text" id="prof-name" value="${escapeHtml(u.display_name)}">
                            </label>
                            <label class="toggle-chip">
                                <input type="checkbox" id="prof-lefthand" ${u.left_handed_mode ? 'checked' : ''}> Modo Zurdos (invertir mástil y diagramas)
                            </label>
                            <label>
                                <span>Meta diaria (min)</span>
                                <select id="prof-goal">
                                    ${[10, 15, 20, 30, 45].map((m) => `<option value="${m}" ${Number(u.daily_goal_minutes) === m ? 'selected' : ''}>${m} minutos${m === 15 ? ' (Hábito recomendado)' : ''}</option>`).join('')}
                                </select>
                            </label>
                            <label>
                                <span>Afinación predeterminada</span>
                                <select id="prof-tuning">${tuningOpts}</select>
                            </label>
                            <label>
                                <span>Calibración A4 (Hz)</span>
                                <input type="number" id="prof-a4" min="430" max="450" value="${u.tuner_a4_hz || 440}">
                            </label>
                            <label>
                                <span>Compensación latencia audio (ms)</span>
                                <input type="number" id="prof-latency" min="-200" max="200" value="${u.audio_latency_ms || 0}">
                            </label>
                            <button type="submit" class="btn btn-primary">Guardar Preferencias</button>
                        </form>
                    </article>

                    <article class="card">
                        <h3>Cuenta en Nube / Servidor PHP</h3>
                        ${apiClient.backendAvailable ? (isServerAuth ? `
                            <p>Sesión iniciada como <strong>${escapeHtml(u.email)}</strong>. Tu progreso se guarda en MySQL.</p>
                            <button type="button" class="btn btn-secondary" id="btn-logout">Cerrar Sesión</button>
                        ` : `
                            <p class="muted">El servidor PHP/MySQL está activo. Inicia sesión o regístrate para sincronizar tu progreso entre dispositivos.</p>
                            <form id="auth-form" class="settings-form">
                                <label><span>Email</span><input type="email" id="auth-email" required></label>
                                <label><span>Contraseña</span><input type="password" id="auth-pass" required minlength="6"></label>
                                <div class="auth-btns">
                                    <button type="submit" class="btn btn-primary" data-auth-action="login">Entrar</button>
                                    <button type="button" class="btn btn-secondary" id="btn-register">Crear Cuenta</button>
                                </div>
                                <p id="auth-msg" class="muted"></p>
                            </form>
                        `) : `
                            <p class="muted">Actualmente estás ejecutando la plataforma en <strong>Modo Estático/Offline</strong>. Todo tu progreso, récords y MP3 importados se guardan localmente en este navegador sin necesidad de instalar servidor.</p>
                        `}
                    </article>
                </div>
            </section>
        `;

        this.container.querySelectorAll('[data-nav]').forEach((btn) => {
            btn.addEventListener('click', () => this.hooks.onNavigate(btn.dataset.nav));
        });

        this.container.querySelector('#profile-settings-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await apiClient.updateProfile({
                display_name: this.container.querySelector('#prof-name').value.trim(),
                left_handed_mode: this.container.querySelector('#prof-lefthand').checked,
                daily_goal_minutes: Number(this.container.querySelector('#prof-goal').value),
                preferred_tuning: this.container.querySelector('#prof-tuning').value,
                tuner_a4_hz: Number(this.container.querySelector('#prof-a4').value),
                audio_latency_ms: Number(this.container.querySelector('#prof-latency').value),
            });
            if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();
            this.mount();
        });

        const logoutBtn = this.container.querySelector('#btn-logout');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
                await apiClient.logout();
                if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();
                this.mount();
            });
        }

        const authForm = this.container.querySelector('#auth-form');
        if (authForm) {
            authForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const msg = this.container.querySelector('#auth-msg');
                try {
                    await apiClient.login(
                        this.container.querySelector('#auth-email').value,
                        this.container.querySelector('#auth-pass').value
                    );
                    if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();
                    this.mount();
                } catch (err) {
                    msg.textContent = err.message;
                }
            });

            this.container.querySelector('#btn-register').addEventListener('click', async () => {
                const msg = this.container.querySelector('#auth-msg');
                try {
                    await apiClient.register(
                        this.container.querySelector('#auth-email').value,
                        this.container.querySelector('#auth-pass').value,
                        this.container.querySelector('#prof-name').value || 'Guitarrista'
                    );
                    if (this.hooks.onUserUpdated) this.hooks.onUserUpdated();
                    this.mount();
                } catch (err) {
                    msg.textContent = err.message;
                }
            });
        }
    }
}
