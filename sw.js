// Service worker for info.sahaj.si (written to /sw.js by scripts/build.mjs, which fills in the versions and the list).
// Repeat visits load from the device, and the site works offline once seen.
//   pages and /data/*.json   network first (fresh hourly data), the saved copy when offline or after 3.5 s
//   CSS, JS, fonts           saved at install, one set per build (ASSET_VERSION); old sets are deleted
//   images and other files   the saved copy at once, refreshed in the background
//   AI models and runtime    saved the first time they are used, never fetched again (until MODEL_VERSION changes)
// If a page comes from a newer build than this worker, that page's files skip the saved set (no old JS with new
// HTML), and the worker updates itself.
const V = 'efd774f3';
const MV = '0249a429';
const SHELL = `shell-${V}`, PAGES = 'pages', FILES = 'files', MODELS = `models-${MV}`;
const PRECACHE = [
  "/",
  "/resume/",
  "/assets/css/main.css?v=efd774f3",
  "/assets/js/adapters.js",
  "/assets/js/ask/ask.js",
  "/assets/js/ask/engine.js",
  "/assets/js/ask/planner.js",
  "/assets/js/ask/tools.js",
  "/assets/js/attention.js",
  "/assets/js/badge.js",
  "/assets/js/boot-fx.js",
  "/assets/js/brand.js",
  "/assets/js/busy.js",
  "/assets/js/context.js",
  "/assets/js/fit.js",
  "/assets/js/footer.js",
  "/assets/js/generate.js",
  "/assets/js/gwr.js",
  "/assets/js/heat.js",
  "/assets/js/hero-verbs.js",
  "/assets/js/hero.js",
  "/assets/js/hscroll.js",
  "/assets/js/latex-pdf.js",
  "/assets/js/latex-viewer.js",
  "/assets/js/lens.js",
  "/assets/js/loading.js",
  "/assets/js/loss.js",
  "/assets/js/main.js",
  "/assets/js/map-core.js",
  "/assets/js/map.js",
  "/assets/js/motion.js",
  "/assets/js/neuron-acts.js",
  "/assets/js/neuron.js",
  "/assets/js/origin.js",
  "/assets/js/palette.js",
  "/assets/js/persona.js",
  "/assets/js/popup.js",
  "/assets/js/profile-card.js",
  "/assets/js/rail.js",
  "/assets/js/resume.js",
  "/assets/js/rsa.js",
  "/assets/js/s-loader.js",
  "/assets/js/see.js",
  "/assets/js/tf.js",
  "/assets/js/theme.js",
  "/assets/js/think-core.js",
  "/assets/js/think.js",
  "/assets/js/tour.js",
  "/assets/fonts/pagio/pagio.woff",
  "/assets/fonts/botera/botera-regular-stencil.otf",
  "/assets/fonts/anthropic-serif/AnthropicSerif-Display-BoldItalic-Static.otf",
  "/assets/fonts/instrument-serif-latin-400-italic.woff2",
  "/assets/fonts/instrument-serif-latin-400-normal.woff2"
];
const newer = new Set(); // ids of pages built after this worker

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    // one by one, so a single missing file does not stop the rest
    await Promise.all(PRECACHE.map((u) => fetch(u, { cache: 'reload' }).then((r) => r.ok && c.put(u, r)).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) {
      if ((k.startsWith('shell-') && k !== SHELL) || (k.startsWith('models-') && k !== MODELS)) await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

const timeout = (p, ms) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('timeout')), ms); p.then((v) => { clearTimeout(t); res(v); }, (err) => { clearTimeout(t); rej(err); }); });

async function networkFirst(req, cacheName, e) {
  const c = await caches.open(cacheName);
  const net = fetch(req).then(async (r) => {
    if (r.ok && r.type === 'basic') {
      await c.put(req, r.clone());
      if (req.mode === 'navigate') {
        const m = (await r.clone().text()).match(/main\.js\?v=([0-9a-f]+)/);
        if (m && m[1] !== V) { if (e.resultingClientId) newer.add(e.resultingClientId); self.registration.update(); }
      }
    }
    return r;
  });
  e.waitUntil(net.catch(() => {}));
  try { return await timeout(net, 3500); } catch {
    const hit = await c.match(req, { ignoreSearch: req.mode === 'navigate' }) || (req.mode === 'navigate' && (await c.match('/') || await caches.match('/')));
    if (hit) return hit;
    return net; // nothing saved: wait for the network after all (it fails if offline)
  }
}

async function cacheFirst(req, cacheName) {
  const hit = await caches.match(req, { ignoreSearch: true, cacheName });
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok && r.status === 200 && r.type === 'basic') (await caches.open(cacheName)).put(req, r.clone());
  return r;
}

async function staleWhileRevalidate(req, e) {
  const c = await caches.open(FILES);
  const hit = await c.match(req);
  const net = fetch(req).then((r) => { if (r.ok && r.status === 200 && r.type === 'basic') c.put(req, r.clone()); return r; });
  if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
  return net;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname === '/sw.js') return;
  const p = url.pathname;
  if (req.mode === 'navigate' || p.startsWith('/data/')) return e.respondWith(networkFirst(req, PAGES, e));
  if (p.startsWith('/assets/models/') || p.startsWith('/assets/vendor/')) return e.respondWith(cacheFirst(req, MODELS));
  if (/\.(css|js|woff2?|otf|ttf)$/.test(p)) {
    if (newer.has(e.clientId)) return e.respondWith(fetch(req));
    return e.respondWith((async () => (await caches.match(req, { ignoreSearch: true, cacheName: SHELL })) || staleWhileRevalidate(req, e))());
  }
  e.respondWith(staleWhileRevalidate(req, e));
});
