// Flechas do Amanhecer & Party Games — funciona 100% offline depois da primeira visita
const CACHE = 'flechas-v140';
const PRECACHE = [
  './', './index.html', './manifest.json', './favicon.svg',
  './assets/icones/icon-192.png', './assets/icones/icon-512.png',
  './capa.webp', './party.html', './party-capa-v2.webp', './jogos.html',
  './assets/fontes.css?v=253',
  './assets/fontes/cinzel-700-latin.woff2', './assets/fontes/cinzel-700-latin-ext.woff2',
  './assets/fontes/jakarta-500-latin.woff2', './assets/fontes/jakarta-500-latin-ext.woff2',
  './assets/fontes/jakarta-800-latin.woff2', './assets/fontes/jakarta-800-latin-ext.woff2',
  './sons.js?v=253', './mundo.js?v=253', './skills-catalogo.js?v=253', './skills.js?v=253', './mutadores.js?v=253', './efeitos.js?v=253',
  './estilo.css?v=253', './ui.css?v=253', './icones-ui.svg',
  './atributos.js?v=253', './combinacoes.js?v=253', './campo.js?v=253', './entrada.js?v=253', './builds.js?v=253', './falas.js?v=253',
  './party-online.js?v=253', './capas-party.js?v=253', './sons-party.js?v=253', './qr-offline.js?v=253', './party-modulos.js?v=253',
  './assets/sons/click.wav', './assets/sons/switch.wav', './assets/sons/carta.ogg', './assets/sons/rolar.ogg', './assets/sons/corte.ogg',
  './assets/sons/acerto.ogg', './assets/sons/critico.ogg', './assets/sons/cristal.ogg', './assets/sons/escudo.ogg', './assets/sons/sino.ogg',
  './assets/sprites/pinheiro.png', './assets/sprites/arvore-alta.png', './assets/sprites/arvore-copa.png',
  './assets/sprites/pedra-1.png', './assets/sprites/pedra-2.png', './assets/sprites/pedra-ouro.png',
  './assets/sprites/rocha-cinzas.png', './assets/sprites/arbusto.png', './assets/sprites/chama.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(chaves => Promise.all(chaves.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const ehAssetImutavel = url.search.includes('v=') || url.pathname.includes('/assets/') || /\.(woff2|png|webp|svg|ogg|wav|mp3)$/i.test(url.pathname);
  if (ehAssetImutavel) {
    // Cache-first para assets versionados e midia (instantaneo em 4G/offline; nunca devolve HTML para audio/imagem!)
    e.respondWith(
      caches.match(req).then(hit => {
        if (hit) return hit;
        return fetch(req).then(res => {
          if (res && res.ok && res.status === 200) {
            const copia = res.clone();
            caches.open(CACHE).then(c => c.put(req, copia)).catch(() => {});
          }
          return res;
        }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || new Response('', { status: 503 })));
      })
    );
    return;
  }

  // Network-first para paginas HTML (navegacao) com fallback offline seguro
  e.respondWith(
    fetch(req).then(res => {
      if (res && res.ok && res.status === 200) {
        const copia = res.clone();
        caches.open(CACHE).then(c => c.put(req, copia)).catch(() => {});
      }
      return res;
    }).catch(() =>
      caches.match(req, { ignoreSearch: true }).then(r => {
        if (r) return r;
        if (req.mode === 'navigate') {
          if (url.pathname.endsWith('party.html')) return caches.match('./party.html');
          if (url.pathname.endsWith('jogos.html')) return caches.match('./jogos.html');
          return caches.match('./index.html');
        }
        return new Response('', { status: 503 });
      })
    )
  );
});
