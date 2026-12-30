/**
 * Service Worker nativo sin dependencias:
 * Network-First para el App Shell y API (evita cachés obsoletas al actualizar código)
 * con respaldo en caché para uso completamente offline.
 */

const CACHE_NAME = 'guitarlab-shell-v13';
const SHELL_ASSETS = [
    './',
    './index.html',
    './manifest.json',
    './css/tokens.css',
    './css/layout.css',
    './css/components.css',
    './js/main.js',
    './js/store/catalog_seed.js',
    './js/config/real_stems_manifest.js',
    './js/config/songs/index.js',
    './js/config/songs/grid_compiler.js',
    './js/config/songs/en_batch_1.js',
    './js/config/songs/en_batch_2.js',
    './js/config/songs/es_batch_1.js',
    './js/config/songs/es_batch_2.js',
    './js/store/curriculum/index.js',
    './js/store/curriculum/mod_00.js',
    './js/store/curriculum/mod_01.js',
    './js/store/curriculum/mod_02.js',
    './js/store/curriculum/mod_03.js',
    './js/store/curriculum/mod_04.js',
    './js/store/curriculum/mod_05.js',
    './js/store/curriculum/mod_06.js',
    './js/store/curriculum/mod_07.js',
    './js/store/curriculum/mod_08.js',
    './js/ui/guitar_anatomy_widget.js',
    './js/ui/lesson_animator.js',
    './js/ui/html_utils.js',
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).catch(() => {})
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        )
    );
    self.clients.claim();
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);
    if (url.pathname.includes('/api/')) {
        event.respondWith(
            fetch(req).catch(() => new Response(JSON.stringify({ ok: false, offline: true }), {
                headers: { 'Content-Type': 'application/json' },
            }))
        );
        return;
    }

    // Nunca cachear los 13 GB de stems MP3 de public_html/canciones/ en CacheStorage
    if (url.pathname.includes('/canciones/')) {
        return;
    }

    // Network-First para servir siempre código actualizado y guardar copia offline
    event.respondWith(
        fetch(req)
            .then((res) => {
                if (res && res.status === 200 && res.type === 'basic') {
                    const clone = res.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
                }
                return res;
            })
            .catch(() => caches.match(req))
    );
});
