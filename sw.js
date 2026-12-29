// Rede primeiro: quem tem internet vê sempre a versão nova; sem internet, joga pela cópia guardada.
const CAIXA = 'voz-do-ceu-51';
const ARQUIVOS = ['./', 'index.html', 'medicao.js', 'sprites.js', 'tecnologia.js', 'falas.js', 'vozes.js', 'oficina.js', 'conversas.js', 'amigo.js', 'jogo.js', 'perigo.js', 'bichos.js', 'cinema.js', 'roda.js', 'ritmo.js', 'ambiente.js', 'manifest.webmanifest', 'icone.svg', 'icone-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CAIXA).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('voz-do-ceu-') && k !== CAIXA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  // O nome do áudio muda quando a fala muda, então a cópia guardada vale pra sempre.
  if (e.request.url.endsWith('.mp3')) return e.respondWith(caches.open('vozes').then(c => c.match(e.request).then(g => g || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
  // no-cache: confere com o site, senão o navegador mistura arquivo novo com velho por alguns minutos.
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => {
    const copia = r.clone();
    e.waitUntil(caches.open(CAIXA).then(c => c.put(e.request, copia)));
    return r;
  }).catch(() => caches.match(e.request)));
});
