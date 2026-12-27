// Flechas do Amanhecer — funciona offline depois da primeira visita
const CACHE = 'flechas-v65';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.json','./capa.webp','./party.html','./party-capa.webp','./jogos.html','./mundo.js?v=123','./estilo.css?v=123','./ui.css?v=123','./icones-ui.svg','./atributos.js?v=123','./combinacoes.js?v=123','./entrada.js?v=123','./builds.js?v=123'])).then(() => self.skipWaiting()));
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
