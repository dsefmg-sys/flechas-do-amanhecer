// Flechas do Amanhecer — funciona offline depois da primeira visita
const CACHE = 'flechas-v123';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.json','./capa.webp','./party.html','./party-capa-v2.webp','./jogos.html','./sons.js?v=181','./mundo.js?v=181','./skills.js?v=181','./estilo.css?v=181','./ui.css?v=181','./icones-ui.svg','./atributos.js?v=181','./combinacoes.js?v=181','./campo.js?v=181','./entrada.js?v=181','./builds.js?v=181','./falas.js?v=181','./party-online.js?v=181'])).then(() => self.skipWaiting()));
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
