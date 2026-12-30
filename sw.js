// Guarda o caderno no aparelho para abrir sem internet. montar.py preenche a versão e a lista.
const CACHE = 'caderno-22ae4963218a', ARQUIVOS = ["./", "manifest.webmanifest", "rubik.woff2", "icone-180.png", "icone-192.png", "icone-512.png"];

// Só passa a valer se todos os arquivos chegarem; com sinal ruim, a versão anterior continua.
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(ARQUIVOS.map(a => new Request(a, {cache: 'reload'})));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('caderno-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

// Primeiro o que está no aparelho: na roça não se espera a rede.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const r = await c.match(e.request.mode === 'navigate' ? './' : e.request, {ignoreSearch: true});
    return r || fetch(e.request);
  })());
});
