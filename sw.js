// Flechas do Amanhecer — funciona offline depois da primeira visita
const CACHE = 'flechas-v113';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.json','./capa.webp','./party.html','./party-capa-v2.webp','./jogos.html','./sons.js?v=171','./mundo.js?v=171','./estilo.css?v=171','./ui.css?v=171','./icones-ui.svg','./atributos.js?v=171','./combinacoes.js?v=171','./entrada.js?v=171','./builds.js?v=171','./falas.js?v=171','./party-online.js?v=171'])).then(() => self.skipWaiting()));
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
