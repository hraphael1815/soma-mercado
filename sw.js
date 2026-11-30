// Ao publicar uma nova versão, aumente o número abaixo.
const VERSAO = 'soma-mercado-v7';
const ARQUIVOS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
const FONTES_CSS = 'https://fonts.googleapis.com/css2?family=Figtree:wght@500;600;700&family=JetBrains+Mono:wght@500;700&display=swap';
const ehFonte = u => u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(async c => {
    await c.addAll(ARQUIVOS); // essenciais: se faltar algum, a instalação falha e a versão anterior continua
    try { const r = await fetch(FONTES_CSS, {mode: 'no-cors'}); await c.put(FONTES_CSS, r); } catch (err) {} // opcional
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Abre sempre do cache (instantâneo e offline); arquivos das fontes ficam guardados na primeira abertura com internet.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin && !ehFonte(u)) return;
  e.respondWith(caches.match(e.request, {ignoreSearch: u.origin === location.origin}).then(hit => hit || fetch(e.request).then(res => {
    // A folha de estilo das fontes chega como resposta "opaca" (res.ok = false); ela também precisa ser guardada.
    if (res.ok || (ehFonte(u) && res.type === 'opaque')) {
      const copia = res.clone(); caches.open(VERSAO).then(c => c.put(e.request, copia));
    }
    return res;
  }).catch(() => e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
});
