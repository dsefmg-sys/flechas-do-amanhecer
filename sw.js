// Flechas do Amanhecer — funciona offline depois da primeira visita
const CACHE = 'flechas-v114';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.json','./capa.webp','./party.html','./party-capa-v2.webp','./jogos.html','./sons.js?v=172','./mundo.js?v=172','./estilo.css?v=172','./ui.css?v=172','./icones-ui.svg','./atributos.js?v=172','./combinacoes.js?v=172','./entrada.js?v=172','./builds.js?v=172','./falas.js?v=172','./party-online.js?v=172'])).then(() => self.skipWaiting()));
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
