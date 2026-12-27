// Flechas do Amanhecer — funciona offline depois da primeira visita
const CACHE = 'flechas-v117';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.json','./capa.webp','./party.html','./party-capa-v2.webp','./jogos.html','./sons.js?v=175','./mundo.js?v=175','./estilo.css?v=175','./ui.css?v=175','./icones-ui.svg','./atributos.js?v=175','./combinacoes.js?v=175','./campo.js?v=175','./entrada.js?v=175','./builds.js?v=175','./falas.js?v=175','./party-online.js?v=175'])).then(() => self.skipWaiting()));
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
