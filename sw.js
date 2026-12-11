// Service worker : installation (écran d'accueil / bureau) + MODE HORS LIGNE
// DOWNLOAD OFFLINE MODE : tous les fichiers du jeu sont mis en cache ; ensuite le jeu marche sans internet.
// v2 : Réseau d'abord (toujours la dernière version quand on est connecté), copie locale si pas de réseau.
const CACHE = 'nsf-offline-v1';
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

async function offlineOn() { const c = await caches.open(CACHE); return !!(await c.match('__offline_ready__')); }

self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url), same = url.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!same && !font) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const res = await fetch(same ? new Request(req.mode === 'navigate' ? req.url : req, { cache: 'no-cache' }) : req);   // no-cache : toujours vérifier la dernière version sur le serveur (pas la copie du navigateur)
      if (res && (res.ok || res.type === 'opaque') && await offlineOn()) c.put(req, res.clone()).catch(() => {});   // garde la copie à jour
      return res;
    } catch (err) {
      const hit = await c.match(req) || await c.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? (await c.match('./index.html', { ignoreSearch: true }) || await c.match('./')) : null);
      if (hit) return hit;
      throw err;
    }
  })());
});

self.addEventListener('message', e => {
  const d = e.data || {}, port = e.source;
  if (d.type !== 'download') return;
  const task = (async () => {
    const c = await caches.open(CACHE);
    let list = [];
    try { list = await (await fetch('offline-files.json', { cache: 'no-store' })).json(); } catch (err) { port && port.postMessage({ type: 'offline', error: true }); return; }
    list = list.concat(d.extra || []);
    const total = list.length + 1; let done = 0, fail = 0; const failed = [];
    const send = current => port && port.postMessage({ type: 'offline', done, total, current: current || '', failed: failed.slice(-3) });
    for (const u of list) {
      let saved = false;
      for (let attempt = 0; attempt < 2 && !saved; attempt++) {
        const ac = new AbortController(); let timer;
        try {
          const work = (async () => { const res = await fetch(u, { cache: 'no-store', signal: ac.signal }); if (!res.ok) throw new Error('HTTP ' + res.status); await c.put(u, res); })();
          await Promise.race([work, new Promise((_, reject) => { timer = setTimeout(() => { ac.abort(); reject(new Error('timeout')); }, 45000); })]);
          saved = true;
        } catch (err) { if (attempt === 1) { fail++; failed.push(u); } }
        finally { clearTimeout(timer); }
      }
      done++; send(u);
    }
    try {   // police pixel (Google Fonts) : la feuille de style puis les fichiers de police
      const ctrl = new AbortController(), timeout = setTimeout(() => ctrl.abort(), 15000);
      let css; try { css = await (await fetch(FONT_CSS, { signal: ctrl.signal })).text(); } finally { clearTimeout(timeout); }
      await c.put(FONT_CSS, new Response(css, { headers: { 'Content-Type': 'text/css' } }));
      for (const m of css.matchAll(/url\((https:[^)]+)\)/g)) { const ac = new AbortController(), timer = setTimeout(() => ac.abort(), 15000); try { const r = await fetch(m[1], { signal: ac.signal }); await c.put(m[1], r); } catch (err) {} finally { clearTimeout(timer); } }
    } catch (err) {}
    done++;
    if (fail < 3) await c.put('__offline_ready__', new Response('1'));
    port && port.postMessage({ type: 'offline', done, total, ready: fail < 3, fail, current: '', failed: failed.slice(-3) });
  })();
  e.waitUntil(task);   // garde le Service Worker vivant pendant le téléchargement complet sur Android
});
