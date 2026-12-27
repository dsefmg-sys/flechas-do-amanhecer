// Flechas do Amanhecer — funciona offline depois da primeira visita
const CACHE = 'flechas-v130';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.json','./capa.webp','./party.html','./party-capa-v2.webp','./jogos.html','./sons.js?v=188','./mundo.js?v=188','./skills.js?v=188','./estilo.css?v=188','./ui.css?v=188','./icones-ui.svg','./atributos.js?v=188','./combinacoes.js?v=188','./campo.js?v=188','./entrada.js?v=188','./builds.js?v=188','./falas.js?v=188','./party-online.js?v=188','./capas-party.js?v=188','./sons-party.js?v=188'])).then(() => self.skipWaiting()));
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
