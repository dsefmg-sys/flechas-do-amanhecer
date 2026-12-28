// Flechas do Amanhecer — funciona offline depois da primeira visita
const CACHE = 'flechas-v132';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.json','./capa.webp','./party.html','./party-capa-v2.webp','./jogos.html','./sons.js?v=200','./mundo.js?v=200','./skills-catalogo.js?v=200','./skills.js?v=200','./mutadores.js?v=200','./estilo.css?v=200','./ui.css?v=200','./icones-ui.svg','./atributos.js?v=200','./combinacoes.js?v=200','./campo.js?v=200','./entrada.js?v=200','./builds.js?v=200','./falas.js?v=200','./party-online.js?v=200','./capas-party.js?v=200','./sons-party.js?v=200','./qr-offline.js?v=200','./party-modulos.js?v=200'])).then(() => self.skipWaiting()));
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
