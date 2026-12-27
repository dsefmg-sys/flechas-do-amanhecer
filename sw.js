// Flechas do Amanhecer — funciona offline depois da primeira visita
const CACHE = 'flechas-v129';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.json','./capa.webp','./party.html','./party-capa-v2.webp','./jogos.html','./sons.js?v=187','./mundo.js?v=187','./skills.js?v=187','./estilo.css?v=187','./ui.css?v=187','./icones-ui.svg','./atributos.js?v=187','./combinacoes.js?v=187','./campo.js?v=187','./entrada.js?v=187','./builds.js?v=187','./falas.js?v=187','./party-online.js?v=187','./capas-party.js?v=187','./sons-party.js?v=187'])).then(() => self.skipWaiting()));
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
