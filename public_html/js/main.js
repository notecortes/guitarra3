/**
 * Punto de entrada principal de la aplicación SPA en Vanilla JS (ES6 Modules).
 * Coordina navegación por rutas, barra superior persistente, afinador global y PWA.
 */

import { apiClient } from './store/api_client.js';
import { SEED_LESSONS } from './store/catalog_seed.js';
import { TunerModal } from './ui/tuner_modal.js';
import { DashboardView } from './ui/dashboard_view.js';
import { AcademyView } from './ui/academy_view.js';
import { SongsView } from './ui/songs_view.js';
import { PlayerView } from './ui/player_view.js';
import { ChangesView } from './ui/changes_view.js';
import { RoutineView } from './ui/routine_view.js';
import { Mp3ImportView } from './ui/mp3_import_view.js';

class AppController {
    constructor() {
        this.viewMount = document.getElementById('app-view-mount');
        this.tunerModal = new TunerModal(document.getElementById('tuner-modal-root'));
        this.currentView = null;

        const hooks = {
            onNavigate: (route, param) => this.navigate(route, param),
            onOpenSong: (songId) => this.navigate('player', songId),
            onOpenLesson: (lessonId) => this.navigate('academy', lessonId),
            onOpenTuner: (tuning) => this.tunerModal.open(tuning),
            onUserUpdated: () => this.refreshTopBar(),
        };

        this.views = {
            dashboard: new DashboardView(this.viewMount, hooks),
            academy: new AcademyView(this.viewMount, hooks),
            songs: new SongsView(this.viewMount, hooks),
            player: new PlayerView(this.viewMount, hooks),
            changes: new ChangesView(this.viewMount, hooks),
            routine: new RoutineView(this.viewMount, hooks),
            mp3: new Mp3ImportView(this.viewMount, hooks),
        };
    }

    /**
     * Arranca el cliente API/LocalStore, registra Service Worker y carga la ruta inicial.
     */
    async boot() {
        const acadNavBtn = document.getElementById('nav-btn-academy');
        if (acadNavBtn) {
            acadNavBtn.textContent = `Academia (${SEED_LESSONS.length})`;
        }
        await apiClient.init();
        this.refreshTopBar();
        this.bindTopBarEvents();
        this.registerServiceWorker();

        window.addEventListener('hashchange', () => this.handleHashRoute());
        this.handleHashRoute();
    }

    /**
     * Registra el Service Worker nativo si el navegador lo soporta.
     */
    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('./sw.js').catch(() => {});
        }
    }

    /**
     * Sincroniza la barra superior persistente con XP, racha y modo zurdos.
     */
    refreshTopBar() {
        const u = apiClient.currentUser || { xp: 0, level: 0, streak_days: 0, left_handed_mode: false };
        const xpEl = document.getElementById('topbar-xp');
        const streakEl = document.getElementById('topbar-streak');
        const lhBtn = document.getElementById('btn-toggle-lefthanded');

        if (xpEl) xpEl.textContent = `Niv. ${u.level} · ${u.xp} XP`;
        if (streakEl) streakEl.textContent = `🔥 ${u.streak_days}d`;
        if (lhBtn) {
            lhBtn.classList.toggle('active', Boolean(u.left_handed_mode));
            lhBtn.textContent = u.left_handed_mode ? 'Zurdo: ON' : 'Zurdo: OFF';
        }
    }

    /**
     * Conecta los botones globales de navegación, afinador y conmutador de zurdos.
     */
    bindTopBarEvents() {
        document.querySelectorAll('[data-route]').forEach((btn) => {
            btn.addEventListener('click', () => this.navigate(btn.dataset.route));
        });

        document.getElementById('btn-open-global-tuner').addEventListener('click', () => {
            this.tunerModal.open(apiClient.currentUser?.preferred_tuning || 'Standard E');
        });

        document.getElementById('btn-toggle-lefthanded').addEventListener('click', async () => {
            const next = !Boolean(apiClient.currentUser?.left_handed_mode);
            await apiClient.updateProfile({ left_handed_mode: next });
            this.refreshTopBar();
            if (this.currentView && this.currentView.fretboard) {
                this.currentView.fretboard.configure({ leftHanded: next });
                if (this.currentView.drawCurrentStaticFrame) this.currentView.drawCurrentStaticFrame();
            }
        });
    }

    /**
     * Navega hacia una ruta SPA actualizando el hash de navegador.
     *
     * @param {string} route Nombre de vista (dashboard, academy, songs, player, changes, routine, mp3).
     * @param {number | null} param Parámetro numérico opcional (ID canción o lección).
     */
    navigate(route, param = null) {
        const targetHash = param ? `#/${route}/${param}` : `#/${route}`;
        if (window.location.hash !== targetHash) {
            window.location.hash = targetHash;
        } else {
            this.handleHashRoute();
        }
    }

    /**
     * Resuelve el hash actual (#/ruta/id) y monta la vista correspondiente.
     */
    async handleHashRoute() {
        const clean = (window.location.hash || '#/dashboard').replace(/^#\/?/, '');
        const [routeRaw, paramRaw] = clean.split('/');
        const route = this.views[routeRaw] ? routeRaw : 'dashboard';
        const param = paramRaw ? Number(paramRaw) : null;

        if (this.currentView && this.currentView.unmount) {
            this.currentView.unmount();
        }

        document.querySelectorAll('[data-route]').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.route === route);
        });

        this.currentView = this.views[route];
        await this.currentView.mount(param);
        window.scrollTo({ top: 0, behavior: 'instant' });
    }
}

window.addEventListener('DOMContentLoaded', () => {
    const app = new AppController();
    app.boot();
});
