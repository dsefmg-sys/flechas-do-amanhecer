// Flechas do Amanhecer — funciona offline depois da primeira visita
const CACHE = 'flechas-v119';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.json','./capa.webp','./party.html','./party-capa-v2.webp','./jogos.html','./sons.js?v=177','./mundo.js?v=177','./skills.js?v=177','./estilo.css?v=177','./ui.css?v=177','./icones-ui.svg','./atributos.js?v=177','./combinacoes.js?v=177','./campo.js?v=177','./entrada.js?v=177','./builds.js?v=177','./falas.js?v=177','./party-online.js?v=177'])).then(() => self.skipWaiting()));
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
