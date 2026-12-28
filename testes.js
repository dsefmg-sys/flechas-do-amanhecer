// testes.js — suíte automatizada de verificação do Flechas do Amanhecer + Party Games (v19.0)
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

teste('Service Worker lista todos os scripts e estilos atuais (?v=190)', () => {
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
  }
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
  const fakeEl = () => ({
    style: { setProperty: noop },
    classList: { toggle: noop, add: noop, remove: noop, contains: () => false },
    setAttribute: noop, getAttribute: () => '',
    addEventListener: noop, appendChild: noop, append: noop,
    querySelectorAll: () => [], focus: noop, click: noop,
    innerHTML: '', textContent: '', value: '', dataset: {}
  });
  const sandbox = {
    console, Math, Date, JSON, Array, Object, Set, Map, RegExp, String, Number, Boolean, Error,
    encodeURIComponent, decodeURIComponent, parseInt, parseFloat, isFinite, isNaN,
    setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
    requestAnimationFrame: noop, alert: noop, confirm: () => false,
    addEventListener: noop, scrollTo: noop, AudioContext: null,
    document: {
      getElementById: () => fakeEl(),
      querySelector: () => fakeEl(),
      querySelectorAll: () => [],
      createElement: () => fakeEl(),
      body: { appendChild: noop },
      documentElement: {}
    },
    location: { search: '', origin: 'https://example.com', pathname: '/party.html' },
    history: { replaceState: noop },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    navigator: {}, screen: {}
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync('capas-party.js', 'utf8'), sandbox);
  vm.runInContext(fs.readFileSync('sons-party.js', 'utf8'), sandbox);
  vm.runInContext(fs.readFileSync('qr-offline.js', 'utf8'), sandbox);
  const partyHtml = fs.readFileSync('party.html', 'utf8');
  const script = partyHtml.match(/<script>([\s\S]*?)<\/script>/)[1];
  vm.runInContext(script + `;globalThis.__P={CARTAS,TEMAS,TEMAS_ITO,MANUAIS,FICHAS_PARTY,TEMPOS_PARTY,CATALOGO,GENERICOS,CATEGORIAS,CAPAS_PARTY,BANCO_MUSICA,sequenciaMusica,dicaMusica};`, sandbox);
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
  for (const mod of ['sons.js', 'mundo.js', 'skills.js', 'atributos.js', 'combinacoes.js', 'campo.js', 'entrada.js', 'builds.js', 'falas.js']) {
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
    novoJogo();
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

teste('desenharPedra chama beginPath separado da sombra e Fang existe em jogo', () => {
  const campo = fs.readFileSync('campo.js', 'utf8');
  assert.ok(!/\/\/[^\n]*ctx\.beginPath/.test(campo), 'beginPath comentado em campo.js');
  const idx = fs.readFileSync('index.html', 'utf8');
  assert.ok(!/\/\/[^\n]*ctx\.beginPath/.test(idx), 'beginPath comentado em index.html');
  vm.runInContext('novoJogo();', F);
  assert.ok(vm.runInContext('!!fang', F), 'Fang nao nasceu no novoJogo');
});

teste('simulacao de partida de 12 min: loop, Vharok aos 720s, vitoria sobe Noite e fortalece o jogador', () => {
  vm.runInContext(`
    perfil.diasCampanha = 1; perfil.maestriaNivel = 1; perfil.maestriaXp = 0; perfil.ouro = 0;
    novoJogo();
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

teste('salvarPartida e continuarPartida preservam skills ligadas e frascoCargas', () => {
  vm.runInContext(`
    novoJogo();
    especiaisColetados = ['chuva','meteoro','tornado','raio'];
    tempo = 300; jogador.nivel = 10;
    desbloquearEspeciaisDaNoite();
    reiniciarEspeciaisLigados();
    ligarEspecial('meteoro', false);
    ligarEspecial('raio', false);
    frascoCargas = 2.6;
    salvarPartida();
    continuarPartida();
    globalThis.__retomado = { ligadas: [...especiaisLigados], frasco: frascoCargas, tempo };
  `, F);
  assert.deepStrictEqual(Array.from(F.__retomado.ligadas), ['meteoro', 'raio']);
  assert.ok(Math.abs(F.__retomado.frasco - 2.6) < 0.01);
  assert.strictEqual(F.__retomado.tempo, 300);
});

console.log('\n========================================');
console.log('Resultado:', passou, 'passaram,', falhou, 'falharam.');
process.exit(falhou > 0 ? 1 : 0);
