// Flechas do Amanhecer — funciona offline depois da primeira visita
const CACHE = 'flechas-v133';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './index.html', './manifest.json','./capa.webp','./party.html','./party-capa-v2.webp','./jogos.html','./sons.js?v=210','./mundo.js?v=210','./skills-catalogo.js?v=210','./skills.js?v=210','./mutadores.js?v=210','./efeitos.js?v=210','./estilo.css?v=210','./ui.css?v=210','./icones-ui.svg','./atributos.js?v=210','./combinacoes.js?v=210','./campo.js?v=210','./entrada.js?v=210','./builds.js?v=210','./falas.js?v=210','./party-online.js?v=210','./capas-party.js?v=210','./sons-party.js?v=210','./qr-offline.js?v=210','./party-modulos.js?v=210','./assets/sons/click.wav','./assets/sons/switch.wav','./assets/sons/carta.ogg','./assets/sons/rolar.ogg','./assets/sons/corte.ogg','./assets/sons/acerto.ogg','./assets/sons/critico.ogg','./assets/sons/cristal.ogg','./assets/sons/escudo.ogg','./assets/sons/sino.ogg'])).then(() => self.skipWaiting()));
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
