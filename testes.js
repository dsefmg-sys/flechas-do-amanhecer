// testes.js — suíte automatizada de verificação do Flechas do Amanhecer + Party Games (v24.0)
// Rode com: node testes.js
'use strict';

const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

let passou = 0;
let falhou = 0;

function teste(nome, fn) {
  try {
    fn();
    passou++;
    console.log('  OK ', nome);
  } catch (err) {
    falhou++;
    console.error('  FAIL', nome, '->', err.message);
  }
}

console.log('=== 1. SINTAXE, ICONES E SERVICE WORKER ===');

const jsFiles = fs.readdirSync('.').filter(f => f.endsWith('.js') && f !== 'testes.js');
for (const f of jsFiles) {
  teste('sintaxe JS: ' + f, () => {
    const code = fs.readFileSync(f, 'utf8');
    new Function(code);
  });
}

for (const f of ['index.html', 'party.html', 'jogos.html']) {
  teste('sintaxe inline script: ' + f, () => {
    const html = fs.readFileSync(f, 'utf8');
    const re = /<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi;
    let m;
    while ((m = re.exec(html))) {
      const code = m[1].trim();
      if (code) new Function(code);
    }
  });
}

teste('todos os icones SVG referenciados existem em icones-ui.svg', () => {
  const svg = fs.readFileSync('icones-ui.svg', 'utf8');
  const symbols = new Set([...svg.matchAll(/<symbol[^>]*id=["']([^"']+)["']/g)].map(m => m[1]));
  const faltando = [];
  for (const f of fs.readdirSync('.').filter(x => /\.(html|js)$/.test(x) && x !== 'testes.js')) {
    const c = fs.readFileSync(f, 'utf8');
    for (const m of c.matchAll(/icones-ui\.svg#([a-zA-Z0-9_-]+)/g))
      if (!symbols.has(m[1])) faltando.push(f + ':' + m[1]);
    for (const m of c.matchAll(/\b(?:iconeUI|icoParty)\(\s*['"]([a-zA-Z0-9_-]+)['"]/g))
      if (!symbols.has(m[1])) faltando.push(f + ':' + m[1]);
  }
  assert.deepStrictEqual(faltando, []);
});

teste('nenhum <use href=icones-ui.svg#...> sem aspas quebrando simbolos SVG', () => {
  const quebrados = [];
  for (const f of ['index.html', 'party.html', 'jogos.html']) {
    const html = fs.readFileSync(f, 'utf8');
    for (const m of html.matchAll(/href=icones-ui\.svg#[^\s"'>]+/g)) quebrados.push(f + ':' + m[0]);
  }
  assert.deepStrictEqual(quebrados, []);
});

teste('Service Worker lista todos os scripts, estilos (?v=263), fontes, sprites, icones PWA e SFX CC0', () => {
  const sw = fs.readFileSync('sw.js', 'utf8');
  const swItems = [...sw.matchAll(/'\.\/([^']+)'/g)].map(m => m[1]);
  for (const f of ['index.html', 'party.html', 'jogos.html']) {
    const html = fs.readFileSync(f, 'utf8');
    const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
      .map(m => m[1])
      .filter(r => !/^https?:|^data:|^#|\.md$/.test(r) && !r.includes('#'));
    for (const r of refs) {
      const clean = r.replace(/^\.\//, '');
      assert.ok(swItems.includes(clean), f + ' referencia ' + clean + ' fora do sw.js');
    }
    assert.ok(html.includes('serviceWorker.register'), f + ' nao registra Service Worker');
    assert.ok(!/<a\b[^>]*>\s*<button\b/i.test(html), f + ' possui HTML invalido <a><button>');
  }
  assert.ok(!swItems.some(x => x.startsWith('bandeiras-oficiais.js')), 'bandeiras-oficiais.js (970KB) deve ser lazy, fora do precache obrigatorio');
  assert.ok(fs.existsSync('favicon.svg') && fs.existsSync('assets/icones/icon-192.png') && fs.existsSync('assets/icones/icon-512.png'), 'favicon/icones PWA ausentes');
  const sons = fs.readdirSync('assets/sons').filter(x => /\.(ogg|wav)$/.test(x));
  assert.strictEqual(sons.length, 10, 'esperado 10 arquivos CC0 em assets/sons');
  for (const s of sons) assert.ok(swItems.includes('assets/sons/' + s), 'assets/sons/' + s + ' fora do sw.js');
  const sprites = fs.readdirSync('assets/sprites').filter(x => /\.png$/.test(x));
  assert.strictEqual(sprites.length, 9, 'esperado 9 sprites CC0 em assets/sprites');
  for (const sp of sprites) assert.ok(swItems.includes('assets/sprites/' + sp), 'assets/sprites/' + sp + ' fora do sw.js');
  const fontes = fs.readdirSync('assets/fontes').filter(x => /\.woff2$/.test(x));
  assert.strictEqual(fontes.length, 6, 'esperado 6 arquivos .woff2 OFL em assets/fontes');
  for (const fn of fontes) assert.ok(swItems.includes('assets/fontes/' + fn), 'assets/fontes/' + fn + ' fora do sw.js');
  assert.ok(fs.existsSync('assets/musica/noite.mp3') && fs.existsSync('assets/musica/chefe.mp3'), 'trilhas CC0 ausentes em assets/musica');
});

teste('nenhum arquivo de imagem orfao (party-capa.webp removido) e CREDITOS-ICONES.md presente', () => {
  assert.ok(!fs.existsSync('party-capa.webp'), 'party-capa.webp ainda existe');
  assert.ok(fs.existsSync('CREDITOS-ICONES.md'), 'CREDITOS-ICONES.md ausente');
});

console.log('\n=== 2. QR CODE OFFLINE ===');

const qrMod = require('./qr-offline.js');
teste('QR offline gera matriz e SVG validos para URL de sala', () => {
  const url = 'https://dsefmg-sys.github.io/flechas-do-amanhecer/party.html?sala=ABC23';
  const mat = qrMod.buildQrMatrix(url);
  assert.ok(mat.version >= 4 && mat.version <= 6, 'versao esperada 4..6, veio ' + mat.version);
  assert.strictEqual(mat.size, 17 + 4 * mat.version);
  // Finder pattern no canto superior esquerdo (7x7)
  assert.strictEqual(mat.mat[0][0], 1);
  assert.strictEqual(mat.mat[1][1], -1);
  assert.strictEqual(mat.mat[3][3], 1);
  // Dark module obrigatorio
  assert.strictEqual(mat.mat[mat.size - 8][8], 1);
  const svg = qrMod.gerarQrSvg(url);
  assert.ok(svg.startsWith('<svg') && svg.includes('<path d="M'), 'SVG invalido');
  const dataUrl = qrMod.gerarQrDataUrl(url);
  assert.ok(dataUrl.startsWith('data:image/svg+xml;charset=utf-8,'));
});

console.log('\n=== 3. PARTY GAMES (48 JOGOS x 105 CARTAS) ===');

function carregarParty() {
  const noop = () => {};
  const makeEl = (tag) => {
    const classes = new Set();
    const el = {
      tagName: (tag || 'DIV').toUpperCase(),
      style: { setProperty: noop },
      classList: {
        toggle: (c, v) => { if (v === undefined) classes.has(c) ? classes.delete(c) : classes.add(c); else v ? classes.add(c) : classes.delete(c); },
        add: c => classes.add(c), remove: c => classes.delete(c), contains: c => classes.has(c)
      },
      children: [],
      isConnected: true,
      disabled: false,
      setAttribute: noop, getAttribute: () => '',
      addEventListener: noop,
      appendChild(c) { this.children.push(c); return c; },
      append(...cs) { for (const c of cs) this.children.push(c); },
      remove() {},
      querySelector: () => null,
      querySelectorAll: () => [],
      focus: noop,
      click() { if (typeof this.onclick === 'function' && !this.disabled) this.onclick(); },
      getContext: () => ({
        beginPath: noop, moveTo: noop, lineTo: noop, stroke: noop, clearRect: noop,
        lineCap: 'round', lineJoin: 'round', lineWidth: 5, strokeStyle: '#000'
      }),
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 320, height: 300 }),
      setPointerCapture: noop,
      _html: '',
      get innerHTML() { return this._html; },
      set innerHTML(v) { this._html = String(v); if (v === '') this.children = []; },
      textContent: '', value: '', dataset: {}
    };
    return el;
  };
  const els = {};
  const getEl = id => (els[id] || (els[id] = makeEl('div')));
  const sandbox = {
    console, Math, Date, JSON, Array, Object, Set, Map, RegExp, String, Number, Boolean, Error, Promise,
    encodeURIComponent, decodeURIComponent, parseInt, parseFloat, isFinite, isNaN,
    setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
    requestAnimationFrame: noop, alert: noop, confirm: () => false,
    addEventListener: noop, removeEventListener: noop, scrollTo: noop, AudioContext: null,
    document: {
      hidden: false,
      getElementById: getEl,
      querySelector: () => makeEl('div'),
      querySelectorAll: () => [],
      createElement: makeEl,
      addEventListener: noop,
      body: makeEl('body'),
      head: makeEl('head'),
      documentElement: makeEl('html')
    },
    location: { protocol: 'https:', search: '', origin: 'https://example.com', pathname: '/party.html' },
    history: { replaceState: noop },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    navigator: {}, screen: {}
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('capas-party.js', 'utf8'), sandbox);
  vm.runInContext(fs.readFileSync('party-online-jogos.js', 'utf8'), sandbox);
  vm.runInContext(fs.readFileSync('party-guia.js', 'utf8'), sandbox);
  vm.runInContext(fs.readFileSync('sons-party.js', 'utf8'), sandbox);
  vm.runInContext(fs.readFileSync('qr-offline.js', 'utf8'), sandbox);
  vm.runInContext(fs.readFileSync('bandeiras-oficiais.js', 'utf8'), sandbox);
  vm.runInContext(fs.readFileSync('party-modulos.js', 'utf8'), sandbox);
  if (fs.existsSync('segredos-party.js')) vm.runInContext(fs.readFileSync('segredos-party.js', 'utf8'), sandbox);
  vm.runInContext(fs.readFileSync('party-online.js', 'utf8'), sandbox);
  const partyHtml = fs.readFileSync('party.html', 'utf8');
  const script = partyHtml.match(/<script>([\s\S]*?)<\/script>/)[1];
  vm.runInContext(script + `;globalThis.__P={CARTAS,TEMAS,TEMAS_ITO,MANUAIS,FICHAS_PARTY,TEMPOS_PARTY,CATALOGO,GENERICOS,CATEGORIAS,CAPAS_PARTY,BANCO_MUSICA,MELODIAS_ADIVINHE,SONS_ADIVINHE,sequenciaMusica,dicaMusica,BANDEIRAS_DB,BANDEIRAS_OFICIAIS_SVG,desenharBandeiraSvg,montarBandeira,montarPistaFilme,montarNumero,sortearNumeroDaCarta,analisarContagem,montarVerdade,montarRitmo,montarTelefone,montarContagem,montarQuem,montarDesenhaOculto,montarEuNunca,montarSegredo,montarForca,montarCharada,montarDilema,montarTopCinco,montarVeredicto,montarMelhorResposta,sortearSegredosOnline,opcoesVotoParaJogo,GUIA_PARTY,renderizarGuiaHtml,inverterPalavraSoletrando,montarRelampago,montarRimas,montarSinAnt,montarTrava,montarSimNao,montarUmaPalavra,montarMimiDupla,montarConvidadoInterativo,registrar,encerrarPartidaParty,comecarIto,PartyOnline:window.PartyOnline,getEl:(id)=>$(id),setJogo:(id)=>{jogoEscolhido=id;},getRodada:()=>rodadaSala,setSala:(s)=>{sala=s;rodadaSala=1;},getGenPalavra:()=>$('genPalavra').textContent};`, sandbox);
  return sandbox.__P;
}

const P = carregarParty();

teste('todos os 48 jogos do Party tem exatamente 105 itens unicos', () => {
  const ids = Object.keys(P.CATALOGO);
  assert.strictEqual(ids.length, 48);
  for (const id of ids) {
    const lista = id === 'naopode' ? P.CARTAS.map(c => c[0])
      : id === 'fluxo' ? P.TEMAS
      : id === 'ito' ? P.TEMAS_ITO
      : P.GENERICOS[id].itens;
    assert.strictEqual(lista.length, 105, id + ' tem ' + lista.length + ' itens (esperado 105)');
    assert.strictEqual(new Set(lista).size, 105, id + ' possui itens duplicados');
  }
});

teste('todas as 105 melodias geram sequencia de notas e dica', () => {
  assert.strictEqual(P.BANCO_MUSICA.length, 105);
  for (const nome of P.BANCO_MUSICA) {
    const seq = P.sequenciaMusica(nome);
    const dica = P.dicaMusica(nome);
    assert.ok(Array.isArray(seq) && seq.length >= 4, 'melodia curta: ' + nome);
    assert.ok(typeof dica === 'string' && dica.length > 2, 'sem dica: ' + nome);
  }
});

teste('FICHAS_PARTY, CAPAS_PARTY, TEMPOS_PARTY e CATEGORIAS 100% alinhados (incluindo memoria)', () => {
  const ids = Object.keys(P.CATALOGO);
  for (const id of ids) {
    assert.ok(P.CAPAS_PARTY[id], 'sem capa: ' + id);
    assert.ok(P.TEMPOS_PARTY[id], 'sem tempo: ' + id);
    assert.ok(P.MANUAIS[id] || P.FICHAS_PARTY[id], 'sem manual/ficha: ' + id);
  }
  assert.ok(!P.FICHAS_PARTY['memória'], 'chave orfa memória ainda existe');
  assert.ok(P.FICHAS_PARTY['memoria'], 'chave memoria ausente');
});

teste('Party: todas as 105 bandeiras existem em BANDEIRAS_DB e BANDEIRAS_OFICIAIS_SVG (MIT)', () => {
  const paises = P.GENERICOS.bandeira.itens;
  assert.strictEqual(paises.length, 105);
  const faltando = [];
  for (const p of paises) {
    if (!P.BANDEIRAS_DB[p] || !P.BANDEIRAS_OFICIAIS_SVG[p]) faltando.push(p);
    const b = P.desenharBandeiraSvg(p);
    assert.ok(b && b.svg.startsWith('<svg') && b.svg.includes('</svg>') && b.continente, 'SVG invalido para ' + p);
  }
  assert.deepStrictEqual(faltando, [], 'paises sem bandeira oficial: ' + faltando.join(', '));
});

teste('Party v27.0: 5 novos jogos online substituem formatos locais e segredos/votacao funcionam', () => {
  for (const antigo of ['desenha', 'telefone', 'olhares', 'espelho', 'pose']) {
    assert.ok(!P.CATALOGO[antigo], 'jogo local antigo ainda no catalogo: ' + antigo);
  }
  for (const novo of ['charadas', 'dilema', 'topcinco', 'veredicto', 'melhorresposta']) {
    assert.ok(P.CATALOGO[novo], 'novo jogo online ausente: ' + novo);
    assert.strictEqual(P.GENERICOS[novo].itens.length, 105, novo + ' nao tem 105 itens');
    assert.strictEqual(new Set(P.GENERICOS[novo].itens).size, 105, novo + ' tem duplicatas');
    assert.ok(P.CAPAS_PARTY[novo], 'capa ausente para ' + novo);
  }
  // PartyOnline expoe API completa do Worker ao vivo
  for (const fn of ['definirEstado', 'definirSegredos', 'revelarSegredos', 'definirTime', 'iniciarRelogio', 'pausarRelogio', 'pararRelogio', 'encerrarJogo', 'voltarLobby', 'restanteRelogioSeg']) {
    assert.strictEqual(typeof P.PartyOnline[fn], 'function', 'PartyOnline.' + fn + ' ausente');
  }
  const jogs = [
    { id: 'j1', nome: 'Ana', conectado: true },
    { id: 'j2', nome: 'Beto', conectado: true },
    { id: 'j3', nome: 'Caio', conectado: true },
    { id: 'j4', nome: 'Dani', conectado: true }
  ];
  // Ito online: numeros garantidamente distintos
  const segIto = P.sortearSegredosOnline('ito', 'Coisas frias', jogs, { desafio: false });
  const nums = Object.values(segIto).map(s => s.numero);
  assert.strictEqual(new Set(nums).size, 4, 'Ito online repetiu numero secreto!');
  // Impostor online: exatamente 1 impostor com palavra diferente
  const segImp = P.sortearSegredosOnline('impostor', 'Praia / Piscina', jogs, { especialIdx: 2 });
  assert.strictEqual(segImp.j3.palavra, 'Piscina');
  assert.strictEqual(segImp.j1.palavra, 'Praia');
  // Artista Falso (Pista Falsa): exatamente 1 blefador sem palavra
  const segArt = P.sortearSegredosOnline('artista', 'Castelo', jogs, { especialIdx: 1 });
  assert.strictEqual(segArt.j2.papel, 'falso');
  assert.strictEqual(segArt.j2.palavra, '');
  assert.strictEqual(segArt.j1.palavra, 'Castelo');
  // Quem Sou Eu online: adivinhador NAO ve, todos os outros veem!
  const segQuem = P.sortearSegredosOnline('quem', 'Shrek', jogs, { turnoId: 'j1' });
  assert.strictEqual(segQuem.j1.papel, 'adivinhador');
  assert.ok(!segQuem.j1.texto.includes('Shrek'), 'Quem Sou Eu vazou personagem pro adivinhador!');
  assert.strictEqual(segQuem.j2.palavra, 'Shrek');
  // Nao Pode online: so o jogador da vez ve a carta
  const segNp = P.sortearSegredosOnline('naopode', 'PIZZA', jogs, { turnoId: 'j4' });
  assert.strictEqual(segNp.j4.palavra, 'PIZZA');
  assert.strictEqual(segNp.j1.papel, 'plateia');
  // Votacoes contextuais reais
  assert.strictEqual(P.opcoesVotoParaJogo('dilema', 'A | B', jogs).opcoes.length, 2);
  assert.strictEqual(P.opcoesVotoParaJogo('veredicto', 'Caso', jogs).opcoes[0].id, 'culpado');
  assert.strictEqual(P.opcoesVotoParaJogo('verdades', 'Tema', jogs).opcoes.length, 3);
  assert.strictEqual(P.opcoesVotoParaJogo('impostor', 'Praia / Piscina', jogs).opcoes.length, 4);
  assert.strictEqual(P.opcoesVotoParaJogo('melhorresposta', 'Frase', jogs).opcoes.length, 4);
  // Modulos novos executam sem erro
  P.montarCharada('O que é? — Resposta');
  P.montarDilema('Pizza | Chocolate');
  P.montarTopCinco('Quantos dias? — 365');
  P.montarVeredicto('Comeu a última fatia');
  P.montarMelhorResposta('O pior lugar é ____');
});

teste('Party v27.1: todos os 48 jogos tem guia 3 passos, ajudantes e zero vazamentos', () => {
  const ids = Object.keys(P.CATALOGO);
  assert.strictEqual(ids.length, 48);
  for (const id of ids) {
    const g = P.GUIA_PARTY[id];
    assert.ok(g, 'sem GUIA_PARTY para ' + id);
    assert.strictEqual(g.passos.length, 3, id + ' deve ter exatamente 3 passos');
    assert.ok(g.dicaHost && g.dicaGuest && g.exemplo, id + ' sem dicaHost/dicaGuest/exemplo');
    const html = P.renderizarGuiaHtml(id, true, false);
    assert.ok(html.includes('guiaPassosStrip') && html.includes('guiaDicaLinha'), 'HTML do guia invalido: ' + id);
  }
  // Soletrando invertido automatico
  assert.strictEqual(P.inverterPalavraSoletrando('Casa'), 'A - S - A - C');
  // Filme em Pistas sem vazamento de titulo
  for (const item of P.GENERICOS.emoji.itens) {
    const [p, r] = item.split(' — ');
    assert.ok(p && r && !p.toLowerCase().includes(r.toLowerCase()), 'emoji vazando titulo: ' + item);
  }
  // TopCinco (Chute Certo!) sempre numerico
  for (const item of P.GENERICOS.topcinco.itens) {
    const [, r] = item.split(' — ');
    assert.ok(r && /\d/.test(r), 'topcinco sem resposta numerica: ' + item);
  }
  // Ajudantes executam sem erro
  P.montarRelampago('Comece com: CASA');
  P.montarRimas('Coração');
  P.montarSinAnt('sinomimo', 'Feliz');
  P.montarSinAnt('antonimo', 'Alto');
  P.montarTrava();
  P.montarSimNao();
  P.montarUmaPalavra('Um dragão com fome');
  P.montarMimiDupla('Empurrando um carro');
  P.montarConvidadoInterativo('adedanha', 'Letra: B · Clássico', P.CATALOGO.adedanha);
  P.montarConvidadoInterativo('quiz', 'Quantos lados tem um hexágono? (6)', P.CATALOGO.quiz);
  P.montarConvidadoInterativo('quemdise', 'Penso, logo existo (René Descartes)', P.CATALOGO.quemdise);
  P.montarConvidadoInterativo('bandeira', 'Brasil', P.CATALOGO.bandeira);
  P.montarConvidadoInterativo('eununca', 'Eu nunca dormi numa festa', P.CATALOGO.eununca);
  // Botao Regras e containers de guia presentes no HTML
  const html = fs.readFileSync('party.html', 'utf8');
  for (const id of ['btnRegrasTopo', 'modalRegrasParty', 'guiaJogo', 'guiaFluxo', 'guiaGenerico', 'guiaIto']) {
    assert.ok(html.includes('id="' + id + '"'), 'elemento ausente em party.html: ' + id);
  }
});

teste('Party v27.2: QR/Party isolado (arqueiro so para dsefmg@gmail.com) + bugs corrigidos', () => {
  const mp = JSON.parse(fs.readFileSync('manifest-party.json', 'utf8'));
  assert.strictEqual(mp.name, 'Party Games');
  assert.strictEqual(mp.start_url, './party.html');
  const partyHtml = fs.readFileSync('party.html', 'utf8');
  assert.ok(partyHtml.includes('manifest-party.json'), 'party.html nao usa manifest-party.json');
  assert.ok(partyHtml.includes('class="hubLink oculto" id="hubLinkTopo"'), 'hubLinkTopo nao comeca oculto!');
  assert.ok(partyHtml.includes('modoConviteQR') && partyHtml.includes('bannerEsperaHost'), 'modo convite QR ou bannerEsperaHost ausente!');
  assert.ok(partyHtml.includes('dsefmg@gmail.com'), 'trava de email do dono ausente em party.html');
  const jogosHtml = fs.readFileSync('jogos.html', 'utf8');
  assert.ok(jogosHtml.includes('id="cardFlechas"') && jogosHtml.includes('cartao oculto'), 'cardFlechas nao comeca oculto em jogos.html!');
  assert.ok(jogosHtml.includes("location.replace('party.html?sala="), 'jogos.html nao redireciona ?sala= direto pro Party!');
  const entradaJs = fs.readFileSync('entrada.js', 'utf8');
  assert.ok(entradaJs.includes('EMAIL_DONO_ARQUEIRO') && entradaJs.includes('ehDonoArqueiro'), 'entrada.js nao filtra slide do arqueiro para o dono!');
  const swJs = fs.readFileSync('sw.js', 'utf8');
  assert.ok(swJs.includes("'./manifest-party.json'"), 'sw.js nao precacheia manifest-party.json!');
});

teste('Party: todos os novos modulos interativos executam sem erro', () => {
  P.montarBandeira('Brasil');
  P.montarPistaFilme('Leão + coroa — Rei Leão');
  P.montarNumero('Pensei num número de 1 a 100');
  P.montarVerdade('Verdade: qual seu maior mico?');
  P.montarRitmo('Palma · Palma · Pé · Pausa');
  P.montarTelefone('O gato comeu o bolo de cenoura');
  P.montarContagem('Contem até 20, um número por pessoa, sem combinar');
  P.montarContagem('De trás pra frente, do 15 ao 1, um número por pessoa');
  P.montarQuem('Super-Homem');
  P.montarDesenhaOculto('Castelo');
  P.montarEuNunca();
  P.setJogo('artista');
  P.montarSegredo('Castelo');
});

console.log('\n=== 4. FLECHAS DO AMANHECER (MOTOR, 12 MIN INFINITO, BUGS CORRIGIDOS) ===');

function carregarFlechas() {
  const noop = () => {};
  const els = new Map();
  function getEl(id) {
    if (!els.has(id)) {
      const classes = new Set();
      els.set(id, {
        id, style: {}, dataset: {}, value: '50', innerHTML: '', textContent: '', children: [],
        classList: {
          add: (...cs) => cs.forEach(c => classes.add(c)),
          remove: (...cs) => cs.forEach(c => classes.delete(c)),
          toggle: (c, f) => { if (f === undefined) { if (classes.has(c)) classes.delete(c); else classes.add(c); } else if (f) classes.add(c); else classes.delete(c); },
          contains: c => classes.has(c)
        },
        setAttribute: noop, getAttribute: () => '',
        addEventListener: noop, appendChild: function (ch) { this.children.push(ch); return ch; },
        getContext: () => ({
          save: noop, restore: noop, translate: noop, rotate: noop, scale: noop,
          beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop, arc: noop, ellipse: noop,
          quadraticCurveTo: noop, bezierCurveTo: noop, rect: noop, roundRect: noop,
          fill: noop, stroke: noop, fillRect: noop, strokeRect: noop, fillText: noop, strokeText: noop,
          setLineDash: noop, measureText: () => ({ width: 40 }),
          createRadialGradient: () => ({ addColorStop: noop }),
          createLinearGradient: () => ({ addColorStop: noop })
        }),
        click: function () { if (this.onclick) this.onclick({ currentTarget: this }); }
      });
    }
    return els.get(id);
  }
  const store = new Map();
  const listeners = {};
  const sandbox = {
    console, Math, Date, JSON, Array, Object, Set, Map, RegExp, String, Number, Boolean, Error,
    encodeURIComponent, decodeURIComponent, parseInt, parseFloat, isFinite, isNaN,
    innerWidth: 1280, innerHeight: 720,
    setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
    requestAnimationFrame: noop,
    addEventListener: (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); },
    document: {
      getElementById: getEl,
      querySelector: () => getEl('q'),
      querySelectorAll: () => [],
      createElement: () => getEl('dyn_' + Math.random()),
      addEventListener: noop,
      body: { appendChild: noop, style: {}, classList: { toggle: noop, add: noop, remove: noop } },
      documentElement: {}
    },
    localStorage: {
      getItem: k => store.has(k) ? store.get(k) : null,
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k)
    },
    location: { protocol: 'file:', href: 'index.html' },
    navigator: {}, screen: {}
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  for (const mod of ['balanceamento.js', 'labirinto.js', 'equipamentos.js', 'sons-reais.js', 'sons.js', 'mundo.js', 'skills-catalogo.js', 'skills.js', 'atributos.js', 'combinacoes.js', 'mutadores.js', 'efeitos.js', 'campo.js', 'entrada.js', 'builds.js', 'falas.js']) {
    vm.runInContext(fs.readFileSync(mod, 'utf8'), sandbox);
  }
  const indexHtml = fs.readFileSync('index.html', 'utf8');
  const mainScript = indexHtml.match(/<script>([\s\S]*?)<\/script>/)[1];
  vm.runInContext(mainScript, sandbox);
  sandbox.__listeners = listeners;
  sandbox.__getEl = getEl;
  return sandbox;
}

const F = carregarFlechas();

teste('ciclo de campanha de 12 min (720s) e escalada infinita SEM TETO', () => {
  assert.strictEqual(vm.runInContext('DURACAO_NOITE', F), 720);
  const n1 = F.multiplicadoresCampanha(1);
  const n10 = F.multiplicadoresCampanha(10);
  const n25 = F.multiplicadoresCampanha(25);
  const n50 = F.multiplicadoresCampanha(50);
  assert.ok(n10.vida > n1.vida && n25.vida > n10.vida && n50.vida > n25.vida, 'vida travou num teto');
  assert.ok(n10.dano > n1.dano && n25.dano > n10.dano && n50.dano > n25.dano, 'dano travou num teto');
  assert.ok(n10.chefe > n1.chefe && n25.chefe > n10.chefe && n50.chefe > n25.chefe, 'chefe travou num teto');
  assert.ok(n10.ouro > n1.ouro && n25.ouro > n10.ouro && n50.ouro > n25.ouro, 'ouro travou num teto');
  assert.ok(n25.velocidade <= 1.56 && n25.intervalo >= 0.42, 'velocidade/intervalo passaram do limite seguro');
});

teste('progressao permanente: toda partida fortalece Maestria e preco da Vila escala suavemente', () => {
  F.novoJogo();
  const b1 = F.bonusMaestria(1);
  const r = F.ganharMaestria(720, 400, true);
  assert.ok(r.xpGanho > 300 && r.subiu >= 1 && r.nivel > 1, 'Maestria nao subiu');
  const b2 = F.bonusMaestria(r.nivel);
  assert.ok(b2.dano > b1.dano && b2.vida > b1.vida && b2.ouro > b1.ouro);
  // Mesmo perdendo uma partida de 4 minutos, ganha XP de Maestria
  const rDerrota = F.ganharMaestria(240, 80, false);
  assert.ok(rDerrota.xpGanho > 50, 'derrota nao premiou Maestria');
  // Preco da Vila no nivel 20 permanece compravel (nao explode pra milhoes)
  vm.runInContext('perfil.melhorias.dano = 20;', F);
  const preco20 = F.precoMelhoria('dano');
  assert.ok(preco20 < 5000, 'preco da Vila explodiu no nivel 20: ' + preco20);
});

teste('tiro carregado no mouseup nao da crash (ReferenceError corrigido)', () => {
  vm.runInContext('novoJogo(); mouse.pressionado = true; carregando = 0.8; flechas.length = 0;', F);
  for (const fn of (F.__listeners.mouseup || [])) fn();
  const qtd = vm.runInContext('flechas.length', F);
  assert.strictEqual(qtd, 1, 'tiro carregado nao disparou');
});

teste('maldicao Sem Rolamento (maldicao=3) bloqueia rolar()', () => {
  vm.runInContext('maldicao = 3; novoJogo(); rolar();', F);
  const rolando = vm.runInContext('jogador.rolando', F);
  assert.strictEqual(rolando, 0, 'rolar() executou mesmo com maldicao Sem Rolamento');
  vm.runInContext('maldicao = 0;', F);
});

teste('armadilhas do Cap 3 compartilham estado ativa/aviso e disparam 1x por ciclo', () => {
  vm.runInContext('capitulo = 3; novoJogo(); tempo = 10;', F);
  const a = vm.runInContext('armadilhasPerto(0, 0)[0]', F);
  assert.ok(a && typeof a.ativa === 'boolean' && typeof a.aviso === 'boolean' && a.chave);
  // Forca tempo exatamente quando essa armadilha esta ativa
  vm.runInContext(`
    const alvo = armadilhasPerto(0, 0)[0];
    tempo = 3 - alvo.fase + 2.5;
    jogador.x = alvo.x; jogador.y = alvo.y; jogador.invencivel = 0;
    inimigos = [{x: alvo.x, y: alvo.y, vida: 500, vidaMax: 500, raio: 16}];
    atualizarArmadilhas(0.016);
    const v1 = inimigos[0].vida;
    atualizarArmadilhas(0.016);
    const v2 = inimigos[0].vida;
    globalThis.__trapCheck = { v1, v2 };
  `, F);
  assert.strictEqual(F.__trapCheck.v1, 410);
  assert.strictEqual(F.__trapCheck.v2, 410, 'armadilha deu dano duas vezes no mesmo ciclo');
  vm.runInContext('capitulo = 1;', F);
});

teste('seletor de Capitulo e Arco nao travam em item bloqueado', () => {
  vm.runInContext('perfil.melhorTempo = 350; perfil.vitorias = 0; capitulo = 1; arco = 0;', F);
  F.__getEl('capituloBtn').click(); // 1 -> 2
  assert.strictEqual(vm.runInContext('capitulo', F), 2);
  F.__getEl('capituloBtn').click(); // 2 -> volta para 1 (nao trava no 3!)
  assert.strictEqual(vm.runInContext('capitulo', F), 1);

  F.__getEl('arcoBtn').click(); // 0 -> 1
  assert.strictEqual(vm.runInContext('arco', F), 1);
  F.__getEl('arcoBtn').click(); // 1 -> volta para 0 (nao trava no 2!)
  assert.strictEqual(vm.runInContext('arco', F), 0);
});

teste('Coop: morte de J1 por dano de evento nao encerra partida com J2 vivo', () => {
  vm.runInContext('modoCoop = true; novoJogo(); jogador.vida = 5; jogador.invencivel = 0; jogador.reviver = false; ferirArqueiro(jogador, 30, 0.4);', F);
  assert.strictEqual(vm.runInContext('jogando', F), true, 'encerrou partida mesmo com J2 vivo');
  assert.strictEqual(vm.runInContext('jogador.vida', F), 0);
  // Agora se J2 tambem cai, encerra!
  vm.runInContext('jogador2.vida = 5; jogador2.invencivel = 0; ferirArqueiro(jogador2, 30, 0.4);', F);
  assert.strictEqual(vm.runInContext('jogando', F), false, 'nao encerrou quando ambos cairam');
  vm.runInContext('modoCoop = false;', F);
});

teste('skills passivas escalam de Nv 1 para Nv 3 e mao respeita teto de 12', () => {
  vm.runInContext(`
    novoJogo(true, 123456);
    if (typeof aneis !== 'undefined') aneis.length = 0;
    especiaisColetados = idsPoolSkills();
    tempo = 999; jogador.nivel = 40;
    desbloquearEspeciaisDaNoite();
    globalThis.__maoAtiva = especiaisAtivos.length;
    perfil.niveisEspeciais = { amplifica: 1, 'olho-falcao': 1 };
    especiaisLigados = ['amplifica', 'olho-falcao'];
    globalThis.__nv1 = { raio: raioAreaSkill(100), crit: chanceCriticoSkill() };
    perfil.niveisEspeciais = { amplifica: 3, 'olho-falcao': 3 };
    globalThis.__nv3 = { raio: raioAreaSkill(100), crit: chanceCriticoSkill() };
  `, F);
  assert.strictEqual(F.__maoAtiva, 12, 'passou do teto de 12 skills');
  assert.ok(F.__nv3.raio > F.__nv1.raio, 'amplifica nao escalou');
  assert.ok(F.__nv3.crit > F.__nv1.crit, 'olho-falcao nao escalou');
});

teste('desenharPedra chama beginPath separado da sombra e Fang foi removido', () => {
  const campo = fs.readFileSync('campo.js', 'utf8');
  assert.ok(!/\/\/[^\n]*ctx\.beginPath/.test(campo), 'beginPath comentado em campo.js');
  assert.ok(!campo.includes('function desenharFang'), 'desenharFang ainda existe em campo.js');
  const idx = fs.readFileSync('index.html', 'utf8');
  assert.ok(!/\/\/[^\n]*ctx\.beginPath/.test(idx), 'beginPath comentado em index.html');
  vm.runInContext('novoJogo();', F);
  assert.strictEqual(vm.runInContext('typeof fang', F), 'undefined', 'Fang ainda existe em runtime!');
});

teste('simulacao de partida de 12 min: loop, Vharok aos 720s, vitoria sobe Noite e fortalece o jogador', () => {
  vm.runInContext(`
    perfil.diasCampanha = 1; perfil.maestriaNivel = 1; perfil.maestriaXp = 0; perfil.ouro = 0;
    novoJogo(true, 123456);
    if (typeof aneis !== 'undefined') aneis.length = 0;
    const bm1 = bonusMaestria();
    const multNoite1 = multiplicadoresCampanha();
    // Simula frames durante a noite, incluindo lobos (180s), Lua de Sangue (570s) e Vharok (720s)
    for (const t of [10, 185, 575, 650, 721]) {
      tempo = t;
      atualizar(0.016);
      desenhar();
    }
    globalThis.__vharokNasceu = !!eventosFeitos.vharok;
    // Simula vitoria na Noite 1
    fimDeJogo(true);
    globalThis.__noiteDepois = nivelNoiteCampanha();
    globalThis.__ouroDepois = perfil.ouro;
    globalThis.__bm1 = bm1;
    globalThis.__bm2 = bonusMaestria();
    globalThis.__multNoite1 = multNoite1;
    globalThis.__multNoite2 = multiplicadoresCampanha();
  `, F);
  assert.strictEqual(F.__vharokNasceu, true, 'Vharok nao nasceu aos 720s (12 min)');
  assert.strictEqual(F.__noiteDepois, 2, 'vitoria nao avancou para Noite 2');
  assert.ok(F.__ouroDepois > 0, 'vitoria nao gerou ouro');
  assert.ok(F.__bm2.dano > F.__bm1.dano && F.__bm2.vida > F.__bm1.vida, 'jogador nao ficou permanentemente mais forte na partida seguinte');
  assert.ok(F.__multNoite2.vida > F.__multNoite1.vida && F.__multNoite2.dano > F.__multNoite1.dano, 'Noite 2 nao ficou mais dificil');
});

teste('salvarPartida e continuarPartida preservam mao da noite, skills ligadas e frascoCargas', () => {
  vm.runInContext(`(() => {
    novoJogo(true, 123456);
    if (typeof aneis !== 'undefined') aneis.length = 0;
    tempo = 300; jogador.nivel = 10;
    desbloquearEspeciaisDaNoite();
    const sA = especiaisAtivos[0], sB = especiaisAtivos[1];
    reiniciarEspeciaisLigados();
    ligarEspecial(sA, false);
    ligarEspecial(sB, false);
    frascoCargas = 2.6;
    salvarPartida();
    continuarPartida();
    globalThis.__retomado = { esperado: [sA, sB], ligadas: [...especiaisLigados], frasco: frascoCargas, tempo };
  })();`, F);
  assert.deepStrictEqual(Array.from(F.__retomado.ligadas), Array.from(F.__retomado.esperado));
  assert.ok(Math.abs(F.__retomado.frasco - 2.6) < 0.01);
  assert.strictEqual(F.__retomado.tempo, 300);
});

console.log('\n=== 5. 100 SKILLS, ALEATORIEDADE VIVA, MUTADORES E NOVOS INIMIGOS (v20.0) ===');

teste('POOL_SKILLS tem exatamente 100 skills unicas, equilibradas nas 6 familias, com icones validos e Nv 2/3', () => {
  const svg = fs.readFileSync('icones-ui.svg', 'utf8');
  const symbols = new Set([...svg.matchAll(/<symbol[^>]*id=["']([^"']+)["']/g)].map(m => m[1]));
  const dados = vm.runInContext(`({
    total: POOL_SKILLS.length,
    ids: POOL_SKILLS.map(s => s.id),
    familias: POOL_SKILLS.reduce((a, s) => { a[s.familia] = (a[s.familia] || 0) + 1; return a; }, {}),
    icones: POOL_SKILLS.map(s => ({ id: s.id, icone: s.icone })),
    semForma: POOL_SKILLS.filter(s => !FORMAS_ESPECIAL[s.id] || FORMAS_ESPECIAL[s.id].length < 2).map(s => s.id)
  })`, F);
  assert.strictEqual(dados.total, 100, 'esperado 100 skills, veio ' + dados.total);
  assert.strictEqual(new Set(dados.ids).size, 100, 'ha IDs duplicados em POOL_SKILLS');
  for (const fam of ['trajetoria', 'elemental', 'campo', 'orbe', 'defesa', 'suporte']) {
    assert.ok(dados.familias[fam] >= 15, 'familia ' + fam + ' com poucas skills: ' + dados.familias[fam]);
  }
  const iconesInvalidos = Array.from(dados.icones).filter(x => !symbols.has(x.icone)).map(x => x.id + ':' + x.icone);
  assert.deepStrictEqual(iconesInvalidos, [], 'icones inexistentes em icones-ui.svg: ' + iconesInvalidos.join(', '));
  assert.deepStrictEqual(Array.from(dados.semForma), [], 'skills sem nomes de Nv 2/3 em FORMAS_ESPECIAL');
});

teste('maoDaNoite sorteia 12 skills variadas das 100 cobrindo todas as 6 familias', () => {
  const res = vm.runInContext(`(() => {
    const m1 = maoDaNoite(101, 12);
    const m2 = maoDaNoite(202, 12);
    const fams1 = [...new Set(m1.map(id => POOL_SKILLS.find(s => s.id === id).familia))];
    return { m1, m2, fams1 };
  })()`, F);
  assert.strictEqual(res.m1.length, 12);
  assert.strictEqual(new Set(res.m1).size, 12);
  assert.strictEqual(res.fams1.length, 6, 'mao da noite nao cobriu todas as 6 familias');
  assert.notDeepStrictEqual(Array.from(res.m1), Array.from(res.m2), 'sementes diferentes geraram a mesma mao');
});

teste('todas as 100 skills executam sem erro no motor de combate, desenho, rolamento e contra-ataque', () => {
  const ok = vm.runInContext(`
    novoJogo(true, 123456);
    if (typeof aneis !== 'undefined') aneis.length = 0;
    inimigos = [
      { x: jogador.x + 120, y: jogador.y, vida: 5000, vidaMax: 5000, raio: 18, vx: 0, vy: 0, tipo: 'goblin' },
      { x: jogador.x - 140, y: jogador.y + 60, vida: 5000, vidaMax: 5000, raio: 18, vx: 0, vy: 0, tipo: 'orc' }
    ];
    for (const s of POOL_SKILLS) {
      especiaisLigados = [s.id];
      perfil.niveisEspeciais[s.id] = 2;
      atualizarMotor100Skills(0.05);
      desenharMotor100Skills(0, 0);
      aplicarModTiro100Skills(inimigos[0], 40);
      dispararAoRolar100Skills();
      dispararContraAtaque100Skills(inimigos[0]);
      somEspecial(s.id);
    }
    true;
  `, F);
  assert.strictEqual(ok, true);
});

teste('mutadores da noite, afixos de chefe, agenda aleatoria, 4 novos inimigos e Grimorio funcionam', () => {
  const res = vm.runInContext(`(() => {
    const m1 = sortearMutadoresNoite(77, 1);
    const m3 = sortearMutadoresNoite(77, 3);
    const ag = agendaChefesDaNoite(77, 1);
    const c1 = { x: 200, y: 0, vida: 1000, vidaMax: 1000, raio: 36, velocidade: 70, dano: 20, chefe: true };
    const c2 = { x: 200, y: 0, vida: 1000, vidaMax: 1000, raio: 36, velocidade: 70, dano: 20, chefe: true };
    const c5 = { x: 200, y: 0, vida: 1000, vidaMax: 1000, raio: 36, velocidade: 70, dano: 20, chefe: true };
    modoInfinito = false;
    perfil.diasCampanha = 1; aplicarAfixosChefe(c1);
    perfil.diasCampanha = 2; aplicarAfixosChefe(c2);
    perfil.diasCampanha = 5; aplicarAfixosChefe(c5);
    perfil.diasCampanha = 1;
    novoJogo(true, 123456);
    if (typeof aneis !== 'undefined') aneis.length = 0;
    inimigos = [
      { x: 200, y: 0, vida: 100, vidaMax: 100, raio: 16, velocidade: 70, dano: 10, tipo: 'esqueleto', cdTiro: 0 },
      { x: 220, y: 0, vida: 100, vidaMax: 100, raio: 15, velocidade: 100, dano: 12, tipo: 'assassino', cdDash: 0 },
      { x: 260, y: 0, vida: 120, vidaMax: 120, raio: 18, velocidade: 60, dano: 10, tipo: 'necromante', cdInv: 0 },
      { x: 180, y: 0, vida: 0, vidaMax: 300, raio: 24, velocidade: 45, dano: 20, tipo: 'golem' }
    ];
    for (const e of [...inimigos]) atualizarNovoInimigo(e, 0.05);
    const antesGolem = inimigos.length;
    aoMorrerNovoInimigo(inimigos[3]);
    const depoisGolem = inimigos.length;
    mostrarGrimorio('todas');
    const htmlTodas = document.getElementById('grimorioItens').innerHTML;
    mostrarGrimorio('elemental');
    const htmlElem = document.getElementById('grimorioItens').innerHTML;
    const novaSkill = sortearNovaSkillNaPartida();
    return {
      m1: m1.length, m3: m3.length, agLen: ag.length,
      af1: (c1.afixos || []).length, af2: (c2.afixos || []).length, af5: (c5.afixos || []).length,
      minisGerados: depoisGolem - antesGolem,
      temGrimorio: htmlTodas.includes('Chuva de Flechas') && htmlTodas.length > htmlElem.length && htmlElem.includes('Meteoro'),
      novaSkillOk: !!(novaSkill && novaSkill.id)
    };
  })()`, F);
  assert.strictEqual(res.m1, 1, 'Noite 1 deveria ter 1 mutador');
  assert.strictEqual(res.m3, 2, 'Noite 3 deveria ter 2 mutadores');
  assert.strictEqual(res.agLen, 5, 'agenda de chefes intermediarios deveria ter 5 marcos');
  assert.strictEqual(res.af1, 0, 'chefe Noite 1 nao deveria ter afixo');
  assert.strictEqual(res.af2, 1, 'chefe Noite 2 deveria ter 1 afixo');
  assert.strictEqual(res.af5, 2, 'chefe Noite 5 deveria ter 2 afixos');
  assert.strictEqual(res.minisGerados, 2, 'Golem nao se dividiu em 2 mini-golems ao morrer');
  assert.strictEqual(res.temGrimorio, true, 'Grimorio nao renderizou ou nao filtrou cards');
  assert.strictEqual(res.novaSkillOk, true, 'sortearNovaSkillNaPartida nao retornou skill');
});

teste('efeitos.js v21.0: perspectiva 2.5D, novos inimigos, afixos, banner e VFX rodam sem erro', () => {
  const ok = vm.runInContext(`(() => {
    novoJogo(true, 123456);
    if (typeof aneis !== 'undefined') aneis.length = 0;
    reiniciarEfeitosV21();
    mostrarBannerV21('Teste de Banner', '#fde047');
    registrarGhostRolar(0, 0, 1, 0);
    registrarImpactoVisual(40, 10, 0.5, '#facc15', true);
    registrarTelegrafo(80, 20, 60, 0.5, '#ef4444');
    atualizarEfeitosV21(0.05);
    desenharProfundidadeTerrenoV21(0, 0);
    desenharEfeitosFundoV21(0, 0);
    for (const tp of ['esqueleto', 'golem', 'miniGolem', 'assassino', 'necromante']) {
      desenharDetalhesNovoInimigo({ tipo: tp, x: 50, y: 10, cdDash: 0.3 }, 18, 1);
    }
    desenharAfixosChefe({ raio: 36, afixos: ['escudado', 'veloz', 'invocador', 'explosivo', 'vampirico', 'teletransportador'] }, 100, 100);
    desenharEfeitosFrenteV21(0, 0);
    desenharAtmosferaV21(0, 0);
    return vfxV21.ghosts.length > 0 && vfxV21.slashes.length > 0 && vfxV21.telegrafos.length > 0 && !!vfxV21.banner;
  })()`, F);
  assert.strictEqual(ok, true);
});

teste('arvores e pedras nao mudam de sprite quando a camera anda (zero tremor v23.0)', () => {
  const res = vm.runInContext(`(() => {
    const escolhidas = [];
    const orig = globalThis.desenharSpriteCC0;
    globalThis.desenharSpriteCC0 = (ch) => { escolhidas.push(ch); return true; };
    const obst = { x: 420, y: 260 };
    desenharObstaculoCampo(obst, 0, 0);
    desenharObstaculoCampo(obst, 37, 19);
    desenharObstaculoCampo(obst, 143, 88);
    desenharPedra(100, 100, 1, 77);
    desenharPedra(142, 118, 1, 77);
    globalThis.desenharSpriteCC0 = orig;
    return escolhidas;
  })()`, F);
  assert.strictEqual(res[0], res[1], 'arvore mudou de sprite ao mover a camera');
  assert.strictEqual(res[1], res[2], 'arvore mudou de sprite ao mover a camera');
  assert.strictEqual(res[3], res[4], 'pedra mudou de sprite ao mover a camera');
});

teste('audio 100% WebAudio ambient (zero HTMLAudioElement para nunca pausar YouTube/Spotify)', () => {
  const sonsCode = fs.readFileSync('sons.js', 'utf8');
  const partyCode = fs.readFileSync('party.html', 'utf8');
  assert.ok(!/\bnew\s+Audio\s*\(/.test(sonsCode), 'sons.js ainda usa new Audio() que pausa YouTube/Spotify');
  assert.ok(!/\bnew\s+Audio\s*\(/.test(partyCode), 'party.html usa new Audio()');
  assert.ok(sonsCode.includes("audioSession.type"), 'sons.js nao configura audioSession ambient');
  assert.ok(partyCode.includes("audioSession.type"), 'party.html nao configura audioSession ambient');
});

teste('4 Chefes (gorg, bruxa, cavaleiro, vharok) tem arte dedicada em efeitos.js', () => {
  const ok = vm.runInContext(`(() => {
    for (const tp of ['gorg', 'bruxa', 'cavaleiro', 'vharok']) {
      if (!desenharDetalhesNovoInimigo({ tipo: tp, x: 0, y: 0, vida: 500, vidaMax: 1000 }, 42, 1)) return false;
    }
    return true;
  })()`, F);
  assert.strictEqual(ok, true, 'algum chefe ficou sem arte dedicada');
});

console.log('\n=== 6. AUDITORIA GERAL v25.0 (REGRESSOES REAIS) ===');

teste('Flechas v25.0: tentarReviver limpa caido=false, novoJogo limpa globais e continuarPartida preserva estado', () => {
  const res = vm.runInContext(`(() => {
    novoJogo(true, 123456);
    if (typeof aneis !== 'undefined') aneis.length = 0;
    perfil.melhorias.reviver = 1;
    novoJogo(true, 123456);
    if (typeof aneis !== 'undefined') aneis.length = 0;
    jogador.vida = 0; jogador.caido = true;
    const reviveu = tentarReviver();
    const caidoApos = jogador.caido;
    const revRestante = jogador.reviver;
    // Simular estado sujo antes de novoJogo
    eventoGuardado = { tipo: 'fenda', x: 0, y: 0, guardioes: [] };
    filaEnxame.push({ tipo: 'orc', angulo: 0, extra: 0 });
    aneis.push({ x: 0, y: 0, raio: 10, max: 100, cor: 'rgba(255,0,0,', vida: 1 });
    novoJogo(true, 123456);
    const limpo = eventoGuardado === null && filaEnxame.length === 0 && aneis.length === 0;
    // Testar salvar/continuar preservando reviver=false e proximoChefeInfinito
    modoInfinito = true; tempo = 1500; proximoChefeInfinito = 1560; jogador.reviver = false;
    salvarPartida();
    modoCoop = true; // simula contaminacao de modoCoop
    continuarPartida();
    return {
      reviveu, caidoApos, revRestante, limpo,
      salvoReviver: jogador.reviver, salvoProx: proximoChefeInfinito, salvoCoop: modoCoop
    };
  })()`, F);
  assert.strictEqual(res.reviveu, true);
  assert.strictEqual(res.caidoApos, false, 'jogador.caido permaneceu true apos reviver!');
  assert.strictEqual(res.revRestante, false);
  assert.strictEqual(res.limpo, true, 'novoJogo vazou eventoGuardado/filaEnxame/aneis');
  assert.strictEqual(res.salvoReviver, false, 'continuarPartida restaurou revive infinito');
  assert.strictEqual(res.salvoProx, 1560, 'continuarPartida perdeu proximoChefeInfinito');
  assert.strictEqual(res.salvoCoop, false, 'continuarPartida nao limpou modoCoop');
});

teste('Flechas v25.0: ressonanciasDaNoite sao 100% alcancaveis na mao de 12 e poco-gravidade nao puxa pro heroi', () => {
  const res = vm.runInContext(`(() => {
    novoJogo(true, 123456);
    if (typeof aneis !== 'undefined') aneis.length = 0;
    const mao = maoAtualDaNoite();
    const resList = ressonanciasDaNoite();
    const todasNaMao = resList.length > 0 && resList.every(r => r.par.every(id => mao.includes(id)));
    // Testar poco-gravidade com inimigo a 180px: nao deve ser puxado para < 120px do jogador
    especiaisAtivos = ['poco-gravidade'];
    reiniciarEspeciaisLigados();
    ligarEspecial('poco-gravidade', false);
    jogador.x = 0; jogador.y = 0; jogador.dirX = 1; jogador.dirY = 0;
    inimigos = [{ x: 180, y: 0, vida: 500, vidaMax: 500, raio: 18, chefe: false }];
    for (let i = 0; i < 10; i++) atualizarMotor100Skills(0.1);
    const distFinal = Math.hypot(inimigos[0].x - jogador.x, inimigos[0].y - jogador.y);
    return { todasNaMao, distFinal };
  })()`, F);
  assert.strictEqual(res.todasNaMao, true, 'ressonancia da noite anunciou skills fora da mao sorteada');
  assert.ok(res.distFinal >= 130, 'poco-gravidade puxou inimigo para cima do heroi: dist=' + res.distFinal);
});

teste('Party v25.0: montarNumero (negativos/regras), analisarContagem, melodias unicas, XSS e rodadaSala', () => {
  const neg = P.sortearNumeroDaCarta('Número de -50 a 50');
  assert.strictEqual(neg.min, -50); assert.strictEqual(neg.max, 50);
  const neg2 = P.sortearNumeroDaCarta('Número de -100 a 0');
  assert.strictEqual(neg2.min, -100); assert.strictEqual(neg2.max, 0);
  const par = P.sortearNumeroDaCarta('Número par de 1 a 100');
  assert.strictEqual(Math.abs(par.secreto) % 2, 0, 'sorteou impar na carta par');
  const mult3 = P.sortearNumeroDaCarta('Múltiplo de 3 entre 3 e 99');
  assert.strictEqual(mult3.secreto % 3, 0, 'nao respeitou multiplo de 3');
  const primo = P.sortearNumeroDaCarta('Número primo entre 2 e 100');
  assert.ok(primo.secreto >= 2 && primo.secreto <= 100);

  const reg = P.analisarContagem('Regressiva do 50 ao 31, um número por pessoa');
  assert.strictEqual(reg[0], 50); assert.strictEqual(reg[reg.length - 1], 31); assert.strictEqual(reg.length, 20);
  const tab7 = P.analisarContagem('Tabuada do 7 em roda, do 7 até o 70');
  assert.strictEqual(tab7[0], 7); assert.strictEqual(tab7[tab7.length - 1], 70); assert.strictEqual(tab7.length, 10);

  // Todas as 105 melodias com assinatura sonora unica
  const assinaturas = new Set(P.MELODIAS_ADIVINHE.map(m => JSON.stringify(m[5])));
  assert.strictEqual(assinaturas.size, 105, 'existem melodias duplicadas em sons-party.js');
  const tel = P.SONS_ADIVINHE.find(s => s[0] === 'Telefone tocando');
  assert.notStrictEqual(tel[3], tel[4], 'Telefone tocando ainda tem freqA === freqB');

  // Desenha abre oculto
  P.setJogo('desenha');
  P.montarDesenhaOculto('Astronauta na Lua');
  assert.ok(!P.getGenPalavra().includes('Astronauta'), 'Desenha vazou palavra secreta ao abrir');

  // Forca trava teclado ao perder (6 erros)
  P.setJogo('forca');
  P.getEl('genModulo').innerHTML = '';
  P.montarForca('AB');
  const mod = P.getEl('genModulo');
  const teclado = mod.children[1];
  for (const l of ['C', 'D', 'E', 'F', 'G', 'H']) {
    const b = teclado.children.find(x => x.textContent === l);
    if (b) b.click();
  }
  const btnA = teclado.children.find(x => x.textContent === 'A');
  assert.strictEqual(btnA.disabled, true, 'Forca nao travou teclado apos 6 erros');

  // XSS bloqueado em registrar()
  P.getEl('registro').innerHTML = '';
  P.registrar('<img src=x onerror=alert(1)>');
  assert.ok(!P.getEl('registro').innerHTML.includes('<img'), 'XSS nao escapado em registrar()');

  // rodadaSala incrementa em novoIto e encerrarPartidaParty
  P.setSala('ABC23');
  const r1 = P.getRodada();
  P.getEl('novoIto').click();
  assert.ok(P.getRodada() > r1, 'novoIto nao incrementou rodadaSala');
  const r2 = P.getRodada();
  P.encerrarPartidaParty();
  assert.ok(P.getRodada() > r2, 'encerrarPartidaParty nao incrementou rodadaSala');

  // QR preserva ?sala= em URL longa
  const urlLonga = 'https://exemplo-muito-longo-para-testar-capacidade-qr.github.io/subpasta/muito/comprida/mesmo/caminho/enorme/party.html?sala=XYZ89';
  const qrLong = qrMod.gerarQrSvg(urlLonga);
  assert.ok(qrLong.startsWith('<svg'));
});

teste('Flechas v25.1: Elites, Guardioes e Chefes nunca viram NaN e nao vazam esp-raio', () => {
  const res = vm.runInContext(`(() => {
    modoDiario = false; modoInfinito = false; modoCoop = false; capitulo = 1;
    novoJogo(true, 123456);
    if (typeof aneis !== 'undefined') aneis.length = 0;
    jogador.armas = { certeira: 1, raio: 5 };
    eliteTimer = 0.01;
    atualizarElite(0.05);
    const g = nascerGuardiao(200, 100, 'orc', 1.2);
    nascerChefe('gorg', 0.5);
    const chefeNome = chefeAtual ? chefeAtual.nome : '';
    for (let i = 0; i < 60; i++) atualizar(0.05);
    const todosFinitos = inimigos.every(e =>
      Number.isFinite(e.x) && Number.isFinite(e.y) &&
      Number.isFinite(e.velocidade) && Number.isFinite(e.vida) && Number.isFinite(e.dano)
    );
    const jogFinito = Number.isFinite(jogador.x) && Number.isFinite(jogador.y) && Number.isFinite(jogador.vida);
    return {
      todosFinitos, jogFinito,
      eliteOk: Number.isFinite(g.velocidade) && g.velocidade > 0,
      semEspRaio: !chefeNome.includes('esp-raio'),
      danoOk: g.dano > 0
    };
  })()`, F);
  assert.strictEqual(res.todosFinitos, true, 'algum inimigo ficou com x/y/velocidade/vida/dano NaN!');
  assert.strictEqual(res.jogFinito, true, 'jogador ficou com coordenada ou vida NaN!');
  assert.strictEqual(res.eliteOk, true, 'guardiao nasceu com velocidade invalida!');
  assert.strictEqual(res.semEspRaio, true, 'texto do chefe vazou ID interno esp-raio!');
  assert.strictEqual(res.danoOk, true, 'guardiao nasceu sem dano valido!');
});

teste('Flechas v25.2: sem dano de inimigo morto, guardiao longe, mira mouse e corrida com Shift', () => {
  const res = vm.runInContext(`(() => {
    modoDiario = false; modoInfinito = false; modoCoop = false; capitulo = 1;
    novoJogo(true, 123456);
    if (typeof aneis !== 'undefined') aneis.length = 0;
    // 1. Inimigo com vida <= 0 (morto por veneno/queimadura no mesmo frame) NAO pode bater no jogador
    inimigos = [{ x: 0, y: 0, tipo: 'morcego', raio: 13, vida: 0.01, vidaMax: 10, velocidade: 100, dano: 20, ataqueTimer: 0, pisca: 0, fase: 0, lento: 0, queimando: 3, veneno: 0, venenoDano: 0, magiaTimer: 5 }];
    const vidaAntesMorto = jogador.vida;
    jogador.invencivel = 0;
    atualizar(0.05);
    const vidaDepoisMorto = jogador.vida;

    // 2. ferirArqueiro rejeita NaN
    const rejeitouNaN = !ferirArqueiro(jogador, NaN, 0.4) && Number.isFinite(jogador.vida);

    // 3. Guardiao de Fenda/Bau nao nasce em cima do jogador
    jogador.x = 0; jogador.y = 0;
    const gPerto = nascerGuardiao(10, 5, 'orc', 1);
    const distGuardiao = Math.hypot(gPerto.x - jogador.x, gPerto.y - jogador.y);

    // 4. Mira e selecao com mouse no PC (escolhe criatura sob o cursor, nao a mais proxima)
    jogador.x = 0; jogador.y = 0; camSuaveX = 0; camSuaveY = 0; zoom = 1;
    const ePerto = { x: 80, y: 0, tipo: 'goblin', raio: 17, vida: 50, vidaMax: 50 };
    const eLonge = { x: -300, y: 0, tipo: 'orc', raio: 26, vida: 200, vidaMax: 200 };
    inimigos = [ePerto, eLonge];
    mouse.ativo = true;
    mouse.x = W / 2 - 290;
    mouse.y = H / 2;
    const miraMouse = alvoMiraAtual();
    // Touch/mobile desativa mouse.ativo e volta pro auto-aim
    mouse.ativo = false;
    const miraAuto = alvoMiraAtual();

    // 5. Corrida com Shift (1.45x mais rapido)
    inimigos = []; jogador.x = 0; jogador.y = 0; jogador.rolando = 0; carregando = 0;
    teclas = { d: true };
    atualizar(0.02);
    const distAndando = jogador.x;
    jogador.x = 0;
    teclas = { d: true, shift: true };
    atualizar(0.02);
    const distCorrendo = jogador.x;
    teclas = {};

    return {
      semDanoMorto: vidaDepoisMorto === vidaAntesMorto,
      rejeitouNaN,
      guardiaoAfastado: distGuardiao >= 125,
      selecionouAlvoMouse: miraMouse.selecionado === true && miraMouse.alvo === eLonge,
      voltouAutoAim: miraAuto.selecionado === false && miraAuto.alvo === ePerto,
      shiftMaisRapido: distCorrendo > distAndando * 1.35 && distCorrendo < distAndando * 1.55
    };
  })()`, F);
  assert.strictEqual(res.semDanoMorto, true, 'inimigo morto no quadro ainda causou dano!');
  assert.strictEqual(res.rejeitouNaN, true, 'ferirArqueiro nao rejeitou NaN!');
  assert.strictEqual(res.guardiaoAfastado, true, 'guardiao nasceu em cima do jogador!');
  assert.strictEqual(res.selecionouAlvoMouse, true, 'mira com mouse nao selecionou o alvo sob o cursor!');
  assert.strictEqual(res.voltouAutoAim, true, 'desativar mouse nao voltou para o auto-aim!');
  assert.strictEqual(res.shiftMaisRapido, true, 'correr com Shift nao acelerou o jogador (~1.45x)!');
});

teste('Flechas v25.3: 12 atalhos livres, skills aleatorias no inicio e evolucao/ameaca crescentes', () => {
  const res = vm.runInContext(`(() => {
    // 1. 12 teclas de atalho unicas e sem conflito com WASD/F/T/P
    const unicas = new Set(TECLAS_SKILLS);
    const proibidas = ['W','A','S','D','F','T','P'];
    const teclasOk = TECLAS_SKILLS.length === 12 && unicas.size === 12 && !TECLAS_SKILLS.some(t => proibidas.includes(t));

    // 2. Aleatoriedade real: 8 partidas novas geram maos diferentes e comecam com 3 skills (0 auto-ligadas -> Arco Basico)
    const assinatura = new Set();
    let comecou3e0 = true;
    for (let i = 0; i < 8; i++) {
      novoJogo(true, 100000 + i * 7919);
      assinatura.add(especiaisAtivos.join(','));
      if (especiaisAtivos.length !== 3 || especiaisLigados.length !== 0) comecou3e0 = false;
    }

    // 3. Escalada de ameaca durante a noite (I -> VI) e entre noites
    const a0 = ameacaDaNoite(0);
    const a10 = ameacaDaNoite(600);
    const m1 = multiplicadoresCampanha(1);
    const m4 = multiplicadoresCampanha(4);

    // 4. Evolucao permanente por partida (Maestria sobe, concede velocidade e escudo inicial)
    const b1 = bonusMaestria(1);
    const b8 = bonusMaestria(8);
    perfil.maestriaNivel = 1; perfil.maestriaXp = 0;
    const ganho = ganharMaestria(300, 150, false, 2);

    return {
      teclasOk,
      comecou3e0,
      variedade: assinatura.size,
      ameacaCresce: a10.nivel === 6 && a10.vida > a0.vida && a10.dano > a0.dano && a10.ouro > a0.ouro,
      noiteCresce: m4.vida > m1.vida && m4.dano > m1.dano && m4.ouro > m1.ouro,
      maestriaForte: b8.dano > b1.dano && b8.vida > b1.vida && b8.velocidade > b1.velocidade && b8.escudoInicial > b1.escudoInicial,
      xpMesmoPerdendo: ganho.xpGanho > 100 && ganho.subiu >= 1
    };
  })()`, F);
  assert.strictEqual(res.teclasOk, true, 'TECLAS_SKILLS invalida ou com conflito!');
  assert.strictEqual(res.comecou3e0, true, 'partida nao comecou com 3 skills aleatorias e 0 auto-ligadas!');
  assert.ok(res.variedade >= 7, 'maos de skills nao estao variando de verdade: ' + res.variedade);
  assert.strictEqual(res.ameacaCresce, true, 'ameaca da noite nao escalou de I a VI!');
  assert.strictEqual(res.noiteCresce, true, 'multiplicadores entre noites nao cresceram!');
  assert.strictEqual(res.maestriaForte, true, 'Maestria nao concedeu velocidade/escudo/dano/vida crescentes!');
  assert.strictEqual(res.xpMesmoPerdendo, true, 'jogador nao evoluiu Maestria ao encerrar uma noite sem vencer!');
});

teste('Flechas v25.4: itens claros, sem botao de arma/rolar, pocas de lava, enxame e arvores sem pop-in', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(!html.includes('id="armaBtn"'), 'armaBtn ainda existe no HTML');
  assert.ok(!html.includes('id="rolar"'), 'botao rolar ainda existe no HTML');
  assert.ok(html.includes('id="linhaNoite"') && html.includes('id="buffsHud"'), 'linhaNoite ou buffsHud ausente no HTML');

  const res = vm.runInContext(`(() => {
    modoDiario = false; modoInfinito = false; modoCoop = false; capitulo = 1;
    novoJogo(true, 424242);
    // 1. Todos os itens tem rotulo curto claro
    const itensOk = Object.keys(ITENS).every(k => ITENS[k].curto && ITENS[k].curto.length <= 16);
    // 2. Arvores cobrem raio maior e mantem origem (0,0) livre
    const arvs = obstaculosPerto(0, 0, 3, 3);
    const origemLivre = arvs.every(o => Math.hypot(o.x, o.y) >= 145);
    // 3. v26.3: ambiente sem lava nem pocas de perigo
    const pocas = pocasPerigoPerto(0, 0, 3, 3);
    jogador.vida = jogador.vidaMax;
    atualizarLava(0.5);
    const semLava = jogador.vida === jogador.vidaMax && !jogador.naLava;
    // 4. Enxame gera aviso direcional
    const ex = soltarEnxame();
    // 5. trocarArma desabilitado (sempre Arco)
    const semTroca = trocarArma() === false && armaAtualInfo().id === 'arco';
    return {
      itensOk, arvsQtd: arvs.length, origemLivre,
      pocasQtd: pocas.length, semLava,
      avisoEnxameOk: !!(avisoEnxame && Number.isFinite(avisoEnxame.angulo) && ex.total >= 6),
      semTroca
    };
  })()`, F);
  assert.strictEqual(res.itensOk, true, 'algum item sem rotulo curto claro');
  assert.ok(res.arvsQtd >= 8, 'poucas arvores no raio estendido: ' + res.arvsQtd);
  assert.strictEqual(res.origemLivre, true, 'arvore nasceu dentro da clareira da Arvore-Mae!');
  assert.strictEqual(res.pocasQtd, 0, 'ainda restou poca de lava/perigo!');
  assert.strictEqual(res.semLava, true, 'atualizarLava ainda drenou vida!');
  assert.strictEqual(res.avisoEnxameOk, true, 'aviso direcional do enxame nao foi gerado!');
  assert.strictEqual(res.semTroca, true, 'trocarArma nao foi desativado!');
});

teste('Flechas v25.5: ataque basico desliga com skill ativa, zero aureola padrao e balanceamento.js', () => {
  const res = vm.runInContext(`(() => {
    modoDiario = false; modoInfinito = false; modoCoop = false; capitulo = 1;
    novoJogo(true, 777777);
    const basicoSemSkill = ataqueBasicoPermitido() === true;
    // Liga primeira skill da mao -> basico deve DESLIGAR automaticamente
    const sk0 = especiaisAtivos[0];
    alternarEspecial(sk0);
    const basicoComSkill = ataqueBasicoPermitido() === false;
    // Desliga -> basico VOLTA automaticamente
    alternarEspecial(sk0);
    const basicoVoltou = ataqueBasicoPermitido() === true;

    // Balanceamento centralizado
    const bal1 = resumoBalanceamento(1);
    const bal4 = resumoBalanceamento(4);
    const ttkInicioOk = bal1.marcos[0].ttkGoblin > 0 && bal1.marcos[0].ttkGoblin <= 0.65;
    const escalaNoiteOk = bal4.marcos[6].hpGoblin > bal1.marcos[6].hpGoblin;
    const compensaSkill = BALANCEAMENTO.skills.danoSemBasicoMult >= 1.3 && BALANCEAMENTO.skills.cdSemBasicoMult <= 0.85;

    return { basicoSemSkill, basicoComSkill, basicoVoltou, ttkInicioOk, escalaNoiteOk, compensaSkill };
  })()`, F);
  assert.strictEqual(res.basicoSemSkill, true, 'ataque basico deveria funcionar sem skills ativas!');
  assert.strictEqual(res.basicoComSkill, true, 'ataque basico deveria desligar quando outra skill ativa!');
  assert.strictEqual(res.basicoVoltou, true, 'ataque basico deveria voltar ao desligar todas as skills!');
  assert.strictEqual(res.ttkInicioOk, true, 'TTK inicial do goblin fora da faixa justa (<= 0.65s)!');
  assert.strictEqual(res.escalaNoiteOk, true, 'escala da Noite 4 nao superou Noite 1!');
  assert.strictEqual(res.compensaSkill, true, 'skills nao compensam o desligamento do ataque basico!');
});

teste('Flechas v25.6: revelacao visual de presentes e cache de obstaculos por quadro', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(html.includes('id="presenteReveal"'), 'presenteReveal ausente no HTML');
  const res = vm.runInContext(`(() => {
    novoJogo(true, 999111);
    bau = { x: jogador.x, y: jogador.y, qtd: 2 };
    ultimaRevelacaoPresente = [];
    atualizar(0.05);
    const revelou = !bau && ultimaRevelacaoPresente.length === 2 && ultimaRevelacaoPresente.every(x => !!x.nome);
    const o1 = obstaculosPerto(100, 100, 2, 2);
    const o2 = obstaculosPerto(100, 100, 2, 2);
    return { revelou, cacheOk: o1 === o2, qtd: ultimaRevelacaoPresente.length };
  })()`, F);
  assert.strictEqual(res.revelou, true, 'abrir presente nao disparou revelacao visual com os 2 itens!');
  assert.strictEqual(res.cacheOk, true, 'obstaculosPerto nao reaproveitou cache do mesmo quadro!');
});

teste('Flechas v25.7: 3 especiais PoE (mouse Esq/Meio/Dir e mobile) com limite e recarga por abates', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(html.includes('id="frascosPoE"') && html.includes('data-frasco="ima"') && html.includes('data-frasco="ataque"') && html.includes('data-frasco="vida"'), 'frascosPoE incompleto no HTML');
  assert.ok(html.includes("contextmenu"), 'menu de contexto do botao direito nao bloqueado no canvas');

  const res = vm.runInContext(`(() => {
    novoJogo(true, 555333);
    const cInit = { ima: frascosPoE.ima.cargas, atk: frascosPoE.ataque.cargas, vida: frascosPoE.vida.cargas };
    // 1. Ima (esq) gasta 1 carga e liga efeito
    const usouIma = usarFrascoPoE('ima');
    const imaAtivo = efeitosItem.ima >= 4.5 && frascosPoE.ima.cargas === cInit.ima - 1;
    // 2. Ataque (meio) gasta 1 carga e liga furia
    const usouAtk = usarFrascoPoE('ataque');
    const atkAtivo = efeitosItem.furia >= 4.5 && frascosPoE.ataque.cargas === cInit.atk - 1;
    // 3. Vida (dir) com vida cheia NAO desperdiça carga
    const recusouCheia = usarFrascoPoE('vida') === false && frascosPoE.vida.cargas === cInit.vida;
    // 4. Vida com dano cura 40% e respeita limite 0 (nao e infinita!)
    jogador.vida = 20;
    const u1 = usarFrascoPoE('vida');
    jogador.vida = 20; const u2 = usarFrascoPoE('vida');
    jogador.vida = 20; const u3 = usarFrascoPoE('vida');
    jogador.vida = 20; const bloqueouQuarta = usarFrascoPoE('vida') === false && frascosPoE.vida.cargas === 0;
    // 5. Abates recarregam frasco (PoE)
    recarregarFrascosPorAbate(30);
    const recarregouVida = frascosPoE.vida.cargas === 1;
    return { usouIma, imaAtivo, usouAtk, atkAtivo, recusouCheia, u3Ok: u1 && u2 && u3, bloqueouQuarta, recarregouVida };
  })()`, F);
  assert.strictEqual(res.usouIma && res.imaAtivo, true, 'frasco Ima nao ativou ou nao gastou carga!');
  assert.strictEqual(res.usouAtk && res.atkAtivo, true, 'frasco Ataque nao ativou ou nao gastou carga!');
  assert.strictEqual(res.recusouCheia, true, 'frasco Vida gastou carga com vida cheia!');
  assert.strictEqual(res.u3Ok && res.bloqueouQuarta, true, 'frasco Vida nao respeitou o limite de 3 cargas!');
  assert.strictEqual(res.recarregouVida, true, 'abates nao recarregaram carga do frasco de Vida!');
});

teste('Flechas v25.8: labirinto destrutivel (ferro inquebravel), sem sol noturno, chefes resistentes e fim compacto', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(!html.includes('for(let i=0;i<12;i++){ctx.rotate(Math.PI/6)'), 'cones giratorios de sol ainda existem no canvas!');
  assert.ok(!html.includes('Combinações despertadas:'), 'paredao de texto de combinacoes ainda aparece na tela final!');

  const res = vm.runInContext(`(() => {
    novoJogo(true, 777444);
    // 1. Geracao do labirinto: maioria quebravel, minoria de ferro, clareira (0,0) livre
    const segs = murosPerto(0, 0, 2, 2);
    const livresOrigem = segs.every(m => Math.hypot(m.cx, m.cy) >= 280);
    const quebraveis = segs.filter(m => m.tipo === 'quebravel');
    const ferros = segs.filter(m => m.tipo === 'ferro');
    // 2. Muro quebravel quebra e vira escombro; muro de ferro NAO quebra
    const mQ = quebraveis[0];
    const quebrouQ = mQ ? danificarMuro(mQ, mQ.vidaMax + 20) : false;
    const mF = ferros[0];
    const quebrouF = mF ? danificarMuro(mF, 99999) : false;
    // 3. Chefe resiste a rajada instantanea (armadura + limite suave de DPS/s)
    const vharok = { chefe: true, tipo: 'vharok', vida: 36000, vidaMax: 36000, dpsJan: -1, dpsUsado: 0, invulFase: 0 };
    const dano1 = aplicarDefesaChefeBalanceada(vharok, 10000, 10.1);
    const danoBurst = aplicarDefesaChefeBalanceada(vharok, 10000, 10.2);
    // 4. Tela final compacta com grade e sem despejo de combinacoes/reliquias
    reliquias = ['bolsa', 'bolsa', 'bota', 'coracao'];
    combinacoesAtivas = COMBINACOES.slice(0, 20).map(c => c.id);
    fimDeJogo(true);
    const htmlFim = document.getElementById('fimTexto').innerHTML;
    return {
      total: segs.length, nQ: quebraveis.length, nF: ferros.length,
      livresOrigem, quebrouQ, quebrouF,
      dano1, danoBurst,
      vharokHp: BALANCEAMENTO.chefes.vharok.vida,
      fimCompacto: htmlFim.includes('fimGrade') && !htmlFim.includes('Diretor da Noite') && !htmlFim.includes('Bolsa Sem Fundo')
    };
  })()`, F);
  assert.ok(res.total >= 10 && res.nQ > res.nF, 'labirinto precisa ter mais muros quebraveis que de ferro: ' + JSON.stringify(res));
  assert.strictEqual(res.livresOrigem, true, 'clareira (0,0) precisa estar livre de muros');
  assert.strictEqual(res.quebrouQ, true, 'muro quebravel nao quebrou');
  assert.strictEqual(res.quebrouF, false, 'muro de ferro nao pode quebrar');
  assert.ok(res.vharokHp >= 30000 && res.dano1 < 5000 && res.danoBurst < res.dano1, 'chefe nao amorteceu rajada de DPS!');
  assert.strictEqual(res.fimCompacto, true, 'tela final ainda despeja texto longo!');
});

teste('Flechas v25.9: equipamentos uteis (6 slots, delta sem dobrar, repetido->ouro, save) e evolucao visual', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(html.includes('id="equipHud"') && html.includes('equipamentos.js?v=265'), 'equipHud ou script ausente no HTML');
  const res = vm.runInContext(`(() => {
    novoJogo(true, 991122);
    const dano0 = jogador.dano, vida0 = jogador.vidaMax;
    // Drop e equipar Arco Lendario + Elmo Raro + Armadura Epica
    const ok1 = equiparOuConverter({ slot: 'arco', tier: 4, nome: 'Arco Solar' });
    const ok2 = equiparOuConverter({ slot: 'elmo', tier: 2, nome: 'Elmo de Ferro' });
    const ok3 = equiparOuConverter({ slot: 'armadura', tier: 3, nome: 'Armadura Real' });
    const dano1 = jogador.dano, vida1 = jogador.vidaMax;
    const red = bonusEquipamentos().reducaoDano;
    // Repetido/inferior vira ouro, NAO dobra stats
    const ouroAntes = ouroExtra;
    const repetidoEquipou = equiparOuConverter({ slot: 'arco', tier: 2, nome: 'Arco Élfico' });
    const ouroDepois = ouroExtra;
    // Salvar e restaurar preserva tiers SEM dobrar stats
    salvarPartida();
    continuarPartida();
    const danoPosSave = jogador.dano, vidaPosSave = jogador.vidaMax;
    const eqPosSave = { ...equipamentos };
    // Desenho do arqueiro em tier alto roda sem erro
    desenharArqueiro3D(640, 400, 1, 1.5, 0, false);
    return {
      ok1, ok2, ok3, danoSubiu: dano1 > dano0, vidaSubiu: vida1 > vida0, redPos: red > 0,
      repetidoEquipou, ouroGanhou: ouroDepois > ouroAntes,
      semDobrarSave: Math.abs(danoPosSave - dano1) < 0.01 && Math.abs(vidaPosSave - vida1) < 0.01,
      eqPosSave
    };
  })()`, F);
  assert.strictEqual(res.ok1 && res.ok2 && res.ok3, true, 'falhou ao equipar pecas novas');
  assert.strictEqual(res.danoSubiu && res.vidaSubiu && res.redPos, true, 'equipamentos nao aplicaram stats uteis');
  assert.strictEqual(res.repetidoEquipou, false, 'peca inferior nao deve sobrescrever superior');
  assert.strictEqual(res.ouroGanhou, true, 'peca repetida nao virou ouro');
  assert.strictEqual(res.semDobrarSave, true, 'continuarPartida dobrou ou perdeu stats de equipamento!');
  assert.strictEqual(res.eqPosSave.arco, 4);
  assert.strictEqual(res.eqPosSave.elmo, 2);
  assert.strictEqual(res.eqPosSave.armadura, 3);
});

teste('Flechas v26.0: presente flutua acima do heroi sem caixa solida e skills evoluem cor (original / prata / ouro)', () => {
  const css = fs.readFileSync('estilo.css', 'utf8');
  assert.ok(css.includes('align-items:flex-start') && css.includes('.presBox{display:flex;flex-direction:column;align-items:center;gap:4px;padding:0;background:none;border:0'), 'presenteReveal nao esta flutuando sem caixa solida!');
  const atr = fs.readFileSync('atributos.js', 'utf8');
  assert.ok(atr.includes("nv>=3?'#facc15':nv===2?'#e2e8f0':esp.cor"), 'skills nao mudam cor para prata (Nv2) e ouro (Nv3)!');
});

teste('Flechas v26.1: labirinto de muros/caixas destrutiveis sem lava e mira direcionada ao mouse no PC', () => {
  const res = vm.runInContext(`(() => {
    novoJogo(true, 333777);
    const canais = canaisLavaPerto(0, 0, 2, 2);
    const segs = murosPerto(0, 0, 2, 2);
    const caixas = segs.filter(m => m.tipo === 'caixa');
    // Mira direcionada no PC: aponta exatamente para o cursor mesmo sem inimigo!
    inimigos = [{ x: -200, y: 0, raio: 16, vida: 100, vidaMax: 100 }];
    jogador.x = 0; jogador.y = 0; camSuaveX = 0; camSuaveY = 0; zoom = 1;
    mouse.ativo = true; mouse.pressionado = false;
    mouse.x = W / 2 + 180; mouse.y = H / 2; // direita (angulo 0), inimigo esta na esquerda!
    const miraPC = alvoMiraAtual();
    // No mobile (touch), mouse.ativo = false volta para auto-aim!
    mouse.ativo = false;
    const miraMob = alvoMiraAtual();
    return {
      nCanais: canais.length, nCaixas: caixas.length,
      pcManual: miraPC.manualMouse && Math.abs(miraPC.angulo) < 0.05,
      mobAuto: !miraMob.manualMouse && !!miraMob.alvo && Math.abs(Math.abs(miraMob.angulo) - Math.PI) < 0.05
    };
  })()`, F);
  assert.strictEqual(res.nCanais, 0, 'lava ainda foi gerada na v26.3!');
  assert.ok(res.nCaixas >= 8, 'esperado caixas quebraveis no labirinto: ' + res.nCaixas);
  assert.strictEqual(res.pcManual, true, 'PC nao mirou exatamente para o ponteiro do mouse!');
  assert.strictEqual(res.mobAuto, true, 'mobile nao manteve auto-aim!');
});

teste('Flechas v26.3: ambiente agradavel sem lava, trilhas de pedra, drops fora de muro e item vida->ouro', () => {
  const lab = fs.readFileSync('labirinto.js', 'utf8');
  assert.ok(lab.includes('desenharTrilhasAmbiente') && lab.includes('pontoSeguroLoot'), 'trilhas ou pontoSeguroLoot ausente!');
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(html.includes('icones-ui.svg#capacete') && html.includes('icones-ui.svg#armadura'), 'icones proprios de capacete/armadura ausentes!');
  const res = vm.runInContext(`(() => {
    novoJogo(true, 888444);
    const segs = murosPerto(0, 0, 2, 2);
    const m0 = segs[0];
    itensEquip.length = 0;
    const eq = m0 ? soltarEquipamento(m0.cx, m0.cy, 'chefe', 'amuleto', 3) : null;
    const dropForaMuro = eq ? !estaEmMuro(eq.x, eq.y, 4) : true;
    jogador.vida = jogador.vidaMax;
    itens.length = 0;
    soltarItem(jogador.x + 80, jogador.y, 'vida');
    const converteuOuro = itens.length === 1 && itens[0].tipo === 'ouro';
    return { semLava: canaisLavaPerto(0, 0, 2, 2).length === 0 && !estaEmCanalLava(500, 500), dropForaMuro, converteuOuro };
  })()`, F);
  assert.strictEqual(res.semLava, true, 'canais de lava ainda retornam ativo!');
  assert.strictEqual(res.dropForaMuro, true, 'drop de equipamento ficou preso em muro!');
  assert.strictEqual(res.converteuOuro, true, 'item de vida com HP cheio nao converteu em ouro!');
});

teste('Flechas v26.5: identidade visual obsidiana e ouro antigo sem paineis verdes legados', () => {
  const proibidos = ['#05140c', '#07130c', '#08120d', '#0a120f', '#052e16', '#04120a', '#102218', '#0e1c15', '#14532d', 'rgba(8,30,18', 'rgba(10,38,22', 'rgba(16,34,24', 'rgba(4,18,10', 'rgba(6,40,24', 'rgba(24,44,33', 'rgba(14,28,21', 'rgba(12,24,18', 'rgba(4,12,8'];
  for (const arq of ['estilo.css', 'ui.css', 'jogos.html', 'manifest.json']) {
    const txt = fs.readFileSync(arq, 'utf8');
    for (const cor of proibidos) {
      assert.ok(!txt.includes(cor), arq + ' ainda contem cor verde legada: ' + cor);
    }
  }
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(html.includes('theme-color" content="#0b0e17"'), 'index.html theme-color nao atualizado!');
  assert.ok(!html.includes('rgba(4,12,8'), 'index.html #menu ainda usa overlay verde!');
});

console.log('\n========================================');
console.log('Resultado:', passou, 'passaram,', falhou, 'falharam.');
process.exit(falhou > 0 ? 1 : 0);
