// Rede primeiro: quem tem internet vê sempre a versão nova; sem internet, joga pela cópia guardada.
const CAIXA = 'voz-do-ceu-13';
const ARQUIVOS = ['./', 'index.html', 'sprites.js', 'falas.js', 'jogo.js', 'manifest.webmanifest', 'icone.svg', 'icone-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CAIXA).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('voz-do-ceu-') && k !== CAIXA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(e.request).then(r => {
    const copia = r.clone();
    e.waitUntil(caches.open(CAIXA).then(c => c.put(e.request, copia)));
    return r;
  }).catch(() => caches.match(e.request)));
});
