// Flechas do Amanhecer — funciona offline depois da primeira visita
const CACHE = 'flechas-v134';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll([
    './', './index.html', './manifest.json','./capa.webp','./party.html','./party-capa-v2.webp','./jogos.html',
    './assets/fontes.css?v=220',
    './assets/fontes/cinzel-700-latin.woff2','./assets/fontes/cinzel-700-latin-ext.woff2',
    './assets/fontes/jakarta-500-latin.woff2','./assets/fontes/jakarta-500-latin-ext.woff2',
    './assets/fontes/jakarta-800-latin.woff2','./assets/fontes/jakarta-800-latin-ext.woff2',
    './sons.js?v=220','./mundo.js?v=220','./skills-catalogo.js?v=220','./skills.js?v=220','./mutadores.js?v=220','./efeitos.js?v=220',
    './estilo.css?v=220','./ui.css?v=220','./icones-ui.svg',
    './atributos.js?v=220','./combinacoes.js?v=220','./campo.js?v=220','./entrada.js?v=220','./builds.js?v=220','./falas.js?v=220',
    './party-online.js?v=220','./capas-party.js?v=220','./sons-party.js?v=220','./qr-offline.js?v=220','./bandeiras-oficiais.js?v=220','./party-modulos.js?v=220',
    './assets/sons/click.wav','./assets/sons/switch.wav','./assets/sons/carta.ogg','./assets/sons/rolar.ogg','./assets/sons/corte.ogg',
    './assets/sons/acerto.ogg','./assets/sons/critico.ogg','./assets/sons/cristal.ogg','./assets/sons/escudo.ogg','./assets/sons/sino.ogg',
    './assets/sprites/pinheiro.png','./assets/sprites/arvore-alta.png','./assets/sprites/arvore-copa.png',
    './assets/sprites/pedra-1.png','./assets/sprites/pedra-2.png','./assets/sprites/pedra-ouro.png',
    './assets/sprites/rocha-cinzas.png','./assets/sprites/arbusto.png','./assets/sprites/chama.png'
  ])).then(() => self.skipWaiting()));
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
