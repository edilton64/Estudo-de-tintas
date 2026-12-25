// Estudo de Tintas — service worker simples
const CACHE = "estudo-tintas-v1";
const ARQUIVOS = ["./", "index.html", "manifest.webmanifest", "icon.svg"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(chaves =>
    Promise.all(chaves.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  const pagina = e.request.mode === "navigate" || url.pathname.endsWith("/") ||
                 url.pathname.endsWith("index.html");
  if (pagina) {
    // network-first: atualização não trava; cache só quando offline
    e.respondWith(fetch(e.request).then(resp => {
      const copia = resp.clone();
      caches.open(CACHE).then(c => c.put("index.html", copia));
      return resp;
    }).catch(() => caches.match("index.html")));
  } else {
    e.respondWith(caches.match(e.request).then(resp => resp || fetch(e.request)));
  }
});
