// Flechas do Amanhecer — funciona offline depois da primeira visita
const CACHE = 'flechas-v131';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.json','./capa.webp','./party.html','./party-capa-v2.webp','./jogos.html','./sons.js?v=190','./mundo.js?v=190','./skills.js?v=190','./estilo.css?v=190','./ui.css?v=190','./icones-ui.svg','./atributos.js?v=190','./combinacoes.js?v=190','./campo.js?v=190','./entrada.js?v=190','./builds.js?v=190','./falas.js?v=190','./party-online.js?v=190','./capas-party.js?v=190','./sons-party.js?v=190','./qr-offline.js?v=190'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(chaves => Promise.all(chaves.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  e.respondWith(
    fetch(e.request).then(resposta => {
      const copia = resposta.clone();
      caches.open(CACHE).then(c => c.put(e.request, copia));
      return resposta;
    }).catch(() => caches.match(e.request,{ignoreSearch:true}).then(r => r || caches.match('./index.html')))
  );
});
