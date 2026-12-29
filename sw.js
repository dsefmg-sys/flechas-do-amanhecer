// Flechas do Amanhecer — funciona offline depois da primeira visita
const CACHE = 'flechas-v135';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll([
    './', './index.html', './manifest.json','./capa.webp','./party.html','./party-capa-v2.webp','./jogos.html',
    './assets/fontes.css?v=230',
    './assets/fontes/cinzel-700-latin.woff2','./assets/fontes/cinzel-700-latin-ext.woff2',
    './assets/fontes/jakarta-500-latin.woff2','./assets/fontes/jakarta-500-latin-ext.woff2',
    './assets/fontes/jakarta-800-latin.woff2','./assets/fontes/jakarta-800-latin-ext.woff2',
    './sons.js?v=230','./mundo.js?v=230','./skills-catalogo.js?v=230','./skills.js?v=230','./mutadores.js?v=230','./efeitos.js?v=230',
    './estilo.css?v=230','./ui.css?v=230','./icones-ui.svg',
    './atributos.js?v=230','./combinacoes.js?v=230','./campo.js?v=230','./entrada.js?v=230','./builds.js?v=230','./falas.js?v=230',
    './party-online.js?v=230','./capas-party.js?v=230','./sons-party.js?v=230','./qr-offline.js?v=230','./bandeiras-oficiais.js?v=230','./party-modulos.js?v=230',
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
