// Flechas do Amanhecer — funciona offline depois da primeira visita
const CACHE = 'flechas-v127';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.json','./capa.webp','./party.html','./party-capa-v2.webp','./jogos.html','./sons.js?v=185','./mundo.js?v=185','./skills.js?v=185','./estilo.css?v=185','./ui.css?v=185','./icones-ui.svg','./atributos.js?v=185','./combinacoes.js?v=185','./campo.js?v=185','./entrada.js?v=185','./builds.js?v=185','./falas.js?v=185','./party-online.js?v=185','./capas-party.js?v=185'])).then(() => self.skipWaiting()));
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
