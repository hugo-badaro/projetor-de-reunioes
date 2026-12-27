// Versão online funciona sem internet depois da primeira visita. Mude VER a cada atualização.
const VER = 'pc-1.10.0', FILES = ['./', 'index.html', 'style.css', 'stage.css', 'app.js', 'config.js', 'data.js', 'melodias.js', 'estudo.js', 'estudo-img.js', 'recursos-dados.js', 'recursos.js','icon.svg', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest', 'fonts/inter.woff2', 'fonts/sans3.woff2', 'fonts/serif4-600.woff2', 'fonts/manrope.woff2', 'fonts/montserrat.woff2', 'fonts/nunito.woff2', 'fonts/lora.woff2', 'fundos/fundos.js', 'i18n.js', 'apibible.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(VER).then(c => c.addAll(FILES.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // rede primeiro (pega atualizações), cache se estiver offline
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(r => {const c = r.clone(); caches.open(VER).then(x => x.put(e.request, c)); return r}).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
