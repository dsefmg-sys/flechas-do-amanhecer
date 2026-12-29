// labirinto.js — v26.1 Labirinto real de lava + muros destrutiveis (quebraveis, caixas de suprimento e poucos muros de ferro).
// Setores interconectados (440px) criam corredores guiados por canais de lava e paredes quebraveis ao redor do jogador.
'use strict';

const LAB_CEL = 440;
const LAB_ESP = 28;
const LAB_LAVA_ESP = 52;
const LAB_RAIO_LIVRE = 270;

let murosEstado = {};
let cacheMuros = { chave: '', lista: [] };
let cacheLava = { chave: '', lista: [] };
let cacheCelulaLava = new Map(); // v26.3 cache por celula: chave unica thrashava entre chamadas (62ms/frame no teste)
let cacheCelulaMuros = new Map();
let ultimoClinkFerro = 0;

function reiniciarLabirinto() {
  murosEstado = {};
  cacheMuros = { chave: '', lista: [] };
  cacheLava = { chave: '', lista: [] };
  cacheCelulaLava = new Map();
  cacheCelulaMuros = new Map();
  ultimoClinkFerro = 0;
}

function hashLab(a, b, c) {
  const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453123;
  return s - Math.floor(s);
}

function cfgMuros() {
  const b = (typeof BALANCEAMENTO !== 'undefined' && BALANCEAMENTO.labirinto) ? BALANCEAMENTO.labirinto : null;
  return {
    vidaBase: b ? b.vidaMuroBase : 48,
    vidaPorCap: b ? b.vidaMuroPorCap : 14,
    chanceFerro: b ? b.chanceFerro : 0.16,
    chanceOrbe: b ? b.chanceOrbe : 0.22,
    chanceOuro: b ? b.chanceOuro : 0.10,
    chanceVida: b ? b.chanceVida : 0.04,
    chanceEquip: b ? b.chanceEquip : 0.055
  };
}

function vidaMaxMuroAtual(tipo) {
  const cfg = cfgMuros();
  const cap = (typeof capitulo === 'number' && capitulo >= 1) ? capitulo : 1;
  if (tipo === 'caixa') return Math.round(18 + (cap - 1) * 6);
  return Math.round(cfg.vidaBase + (cap - 1) * cfg.vidaPorCap);
}

function criarSegmentoMuro(id, cx, cy, larg, alt, tipo) {
  const est = murosEstado[id];
  const vidaMax = tipo === 'ferro' ? Infinity : vidaMaxMuroAtual(tipo);
  const quebrado = !!(est && est.quebrado);
  const vida = tipo === 'ferro' ? Infinity : (est && Number.isFinite(est.vida) ? est.vida : vidaMax);
  return {
    id,
    x: cx - larg / 2,
    y: cy - alt / 2,
    w: larg,
    h: alt,
    cx,
    cy,
    tipo,
    vidaMax,
    vida: quebrado ? 0 : vida,
    quebrado,
    pisca: est && est.pisca ? est.pisca : 0
  };
}

function gerarPoligonoLava(cx, cy, w, h, seed, shrink) {
  const horiz = w >= h;
  const meiaC = (horiz ? w : h) / 2 - shrink;
  const meiaL = (horiz ? h : w) / 2 - shrink;
  const passos = 10;
  const pts = [];
  // Borda superior/esquerda (organica e ondulada)
  for (let i = 0; i <= passos; i++) {
    const f = i / passos;
    const pos = -meiaC + f * (meiaC * 2);
    const ponta = Math.sin(f * Math.PI); // afina levemente nas extremidades como fenda natural
    const onda = Math.sin(f * 8.5 + seed * 1.7) * 5.2 + (hashLab(i, seed, 11) - 0.5) * 9.5;
    const larg = Math.max(5, meiaL * (0.68 + 0.36 * ponta) + onda);
    if (horiz) pts.push([cx + pos, cy - larg + Math.sin(f * 5.1 + seed) * 6]);
    else pts.push([cx - larg + Math.sin(f * 5.1 + seed) * 6, cy + pos]);
  }
  // Borda inferior/direita (volta fechando o poligono organico)
  for (let i = passos; i >= 0; i--) {
    const f = i / passos;
    const pos = -meiaC + f * (meiaC * 2);
    const ponta = Math.sin(f * Math.PI);
    const onda = Math.cos(f * 7.8 + seed * 2.1) * 5.2 + (hashLab(i, seed, 29) - 0.5) * 9.5;
    const larg = Math.max(5, meiaL * (0.68 + 0.36 * ponta) + onda);
    if (horiz) pts.push([cx + pos, cy + larg + Math.sin(f * 5.1 + seed) * 6]);
    else pts.push([cx + larg + Math.sin(f * 5.1 + seed) * 6, cy + pos]);
  }
  return pts;
}

function gerarVeioLava(cx, cy, w, h, seed) {
  const horiz = w >= h;
  const meiaC = (horiz ? w : h) / 2 - 14;
  const pts = [];
  for (let i = 0; i <= 8; i++) {
    const f = i / 8;
    const pos = -meiaC + f * (meiaC * 2);
    const zig = Math.sin(f * 11 + seed * 2.3) * 6.5 + (hashLab(i, seed, 43) - 0.5) * 5;
    if (horiz) pts.push([cx + pos, cy + zig + Math.sin(f * 5.1 + seed) * 5]);
    else pts.push([cx + zig + Math.sin(f * 5.1 + seed) * 5, cy + pos]);
  }
  return pts;
}

function gerarPedrasMargemLava(cx, cy, w, h, seed) {
  const horiz = w >= h;
  const meiaC = (horiz ? w : h) / 2;
  const meiaL = (horiz ? h : w) / 2;
  const pedras = [];
  const n = Math.max(5, Math.floor((horiz ? w : h) / 48));
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n;
    const pos = -meiaC + f * (meiaC * 2);
    const lado = (hashLab(i, seed, 71) < 0.5) ? -1 : 1;
    const rx = 6 + hashLab(i, seed, 83) * 6;
    const ry = 4 + hashLab(i, seed, 89) * 4;
    if (horiz) pedras.push([cx + pos, cy + lado * (meiaL + 4) + Math.sin(f * 5.1 + seed) * 5, rx, ry]);
    else pedras.push([cx + lado * (meiaL + 4) + Math.sin(f * 5.1 + seed) * 5, cy + pos, ry, rx]);
  }
  return pedras;
}

function gerarLavaCelula(gx, gy) {
  const semCache = (typeof mundo !== 'undefined' && mundo && Number.isFinite(mundo.semente)) ? (mundo.semente % 9973) : 137;
  const chaveCel = gx + ',' + gy + ',' + semCache;
  if (cacheCelulaLava.has(chaveCel)) return cacheCelulaLava.get(chaveCel);
  const resultado = gerarLavaCelulaSemCache(gx, gy);
  if (cacheCelulaLava.size > 400) cacheCelulaLava.clear();
  cacheCelulaLava.set(chaveCel, resultado);
  return resultado;
}
function gerarLavaCelulaSemCache(gx, gy) {
  if (gx === 0 && gy === 0) return [];
  const sem = (typeof mundo !== 'undefined' && mundo && Number.isFinite(mundo.semente)) ? (mundo.semente % 9973) : 137;
  const h = hashLab(gx * 3 + 1, gy * 5 - 2, sem + 41);
  if (h < 0.15) return [];

  const ox = gx * LAB_CEL + LAB_CEL / 2;
  const oy = gy * LAB_CEL + LAB_CEL / 2;
  const mod = Math.floor(hashLab(gx - 2, gy + 7, sem + 67) * 4);
  const esp = LAB_LAVA_ESP;
  const raw = [];
  if (mod === 0) {
    raw.push([ox, oy - 138, 255 + Math.round(h * 75), esp]);
    if (h > 0.62) raw.push([ox + 128, oy + 62, esp, 195]);
  } else if (mod === 1) {
    raw.push([ox - 136, oy, esp, 255 + Math.round(h * 75)]);
    if (h > 0.58) raw.push([ox + 56, oy + 126, 205, esp]);
  } else if (mod === 2) {
    raw.push([ox - 132, oy, 148, esp]);
    raw.push([ox + 132, oy, 148, esp]);
  } else {
    raw.push([ox - 30, oy + 136, 245, esp]);
    raw.push([ox + 134, oy - 16, esp, 215]);
  }

  const out = [];
  for (let i = 0; i < raw.length; i++) {
    const [cx, cy, w, hSeg] = raw[i];
    if (Math.hypot(cx, cy) < LAB_RAIO_LIVRE + Math.max(w, hSeg) * 0.42) continue;
    const seedSeg = gx * 31 + gy * 17 + i * 7 + (sem % 97);
    out.push({
      id: 'L:' + gx + ',' + gy + ':' + i,
      x: cx - w / 2, y: cy - hSeg / 2, w, h: hSeg, cx, cy, seed: seedSeg,
      polyBorda: gerarPoligonoLava(cx, cy, w, hSeg, seedSeg, -7),
      polyRim: gerarPoligonoLava(cx, cy, w, hSeg, seedSeg, 0),
      polyMagma: gerarPoligonoLava(cx, cy, w, hSeg, seedSeg, 6),
      veio: gerarVeioLava(cx, cy, w, hSeg, seedSeg),
      pedras: gerarPedrasMargemLava(cx, cy, w, hSeg, seedSeg)
    });
  }
  return out;
}

function canaisLavaPerto(x, y, rx, ry) {
  const nx = rx || 1;
  const ny = ry || 1;
  const cx = Math.floor(x / LAB_CEL);
  const cy = Math.floor(y / LAB_CEL);
  const sem = (typeof mundo !== 'undefined' && mundo && Number.isFinite(mundo.semente)) ? (mundo.semente % 9973) : 137;
  const chave = cx + ',' + cy + ',' + nx + ',' + ny + ',' + sem;
  if (cacheLava.chave !== chave) {
    const lista = [];
    for (let i = -nx; i <= nx; i++) {
      for (let j = -ny; j <= ny; j++) {
        const segs = gerarLavaCelula(cx + i, cy + j);
        for (let k = 0; k < segs.length; k++) lista.push(segs[k]);
      }
    }
    cacheLava = { chave, lista };
  }
  return cacheLava.lista;
}

function estaEmCanalLava(x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  if (Math.hypot(x, y) < LAB_RAIO_LIVRE) return false;
  const segs = canaisLavaPerto(x, y, 1, 1);
  for (let i = 0; i < segs.length; i++) {
    const c = segs[i];
    if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) return true;
  }
  return false;
}

function sobrepoeCanalLava(sx, sy, sw, sh, canais) {
  const pad = 10;
  for (let i = 0; i < canais.length; i++) {
    const c = canais[i];
    if (sx + sw / 2 + pad > c.x && sx - sw / 2 - pad < c.x + c.w && sy + sh / 2 + pad > c.y && sy - sh / 2 - pad < c.y + c.h) {
      return true;
    }
  }
  return false;
}

function gerarMurosCelula(gx, gy) {
  const semCache = (typeof mundo !== 'undefined' && mundo && Number.isFinite(mundo.semente)) ? (mundo.semente % 9973) : 137;
  const chaveCel = gx + ',' + gy + ',' + semCache + ',' + (typeof capitulo === 'number' ? capitulo : 1);
  if (cacheCelulaMuros.has(chaveCel)) return cacheCelulaMuros.get(chaveCel);
  const resultado = gerarMurosCelulaSemCache(gx, gy);
  if (cacheCelulaMuros.size > 400) cacheCelulaMuros.clear();
  cacheCelulaMuros.set(chaveCel, resultado);
  return resultado;
}
function gerarMurosCelulaSemCache(gx, gy) {
  const sem = (typeof mundo !== 'undefined' && mundo && Number.isFinite(mundo.semente)) ? (mundo.semente % 9973) : 137;
  const ox = gx * LAB_CEL + LAB_CEL / 2;
  const oy = gy * LAB_CEL + LAB_CEL / 2;
  const padrao = Math.floor(hashLab(gx + 3, gy - 5, sem + 11) * 6);
  const e = LAB_ESP;
  const comp = 138 + Math.round(hashLab(gx + 7, gy + 2, sem + 53) * 32);

  // 6 layouts de labirinto conectado (com corredores largos >= 84px + caixas quebraveis!)
  let defs;
  let caixas;
  if (padrao === 0) {
    // Camara em U com saida larga
    defs = [
      [ox - 84, oy - 72, e, comp * 0.92],
      [ox + 84, oy - 72, e, comp * 0.92],
      [ox, oy - 134, 168 + e, e],
      [ox - 62, oy + 62, 118, e]
    ];
    caixas = [[ox + 42, oy - 96], [ox - 42, oy - 96]];
  } else if (padrao === 1) {
    // Corredor duplo escalonado
    defs = [
      [ox - 40, oy - 56, comp * 1.15, e],
      [ox + 40, oy + 56, comp * 1.15, e],
      [ox + 124, oy - 48, e, 110]
    ];
    caixas = [[ox - 92, oy + 2], [ox + 88, oy - 96]];
  } else if (padrao === 2) {
    // Portao de fortaleza com pilares laterais
    defs = [
      [ox - 112, oy - 12, 116, e],
      [ox + 112, oy - 12, 116, e],
      [ox - 124, oy - 84, e, 112],
      [ox + 124, oy + 60, e, 112]
    ];
    caixas = [[ox - 66, oy + 32], [ox + 68, oy - 52]];
  } else if (padrao === 3) {
    // Fortaleza em L duplo
    defs = [
      [ox - 76, oy - 64, 152, e],
      [ox - 138, oy + 8, e, 138],
      [ox + 76, oy + 64, 152, e],
      [ox + 138, oy - 8, e, 138]
    ];
    caixas = [[ox, oy], [ox + 92, oy - 92]];
  } else if (padrao === 4) {
    // Encruzilhada quebrada
    defs = [
      [ox - 92, oy - 60, 128, e],
      [ox + 92, oy - 60, 128, e],
      [ox, oy + 46, e, 132],
      [ox - 98, oy + 92, 108, e]
    ];
    caixas = [[ox + 44, oy + 84], [ox - 44, oy - 22]];
  } else {
    // Patio de ruinas com barricada central
    defs = [
      [ox, oy - 86, 176, e],
      [ox - 88, oy - 22, e, 112],
      [ox + 88, oy + 44, e, 112],
      [ox, oy + 92, 132, e]
    ];
    caixas = [[ox - 34, oy + 2], [ox + 34, oy - 48]];
  }

  const cfg = cfgMuros();
  const canais = canaisLavaPerto(ox, oy, 1, 1);
  let jaTeveFerro = false;
  const saida = [];
  for (let i = 0; i < defs.length; i++) {
    const [sx, sy, sw, sh] = defs[i];
    if (Math.hypot(sx, sy) < LAB_RAIO_LIVRE + 36) continue;
    if (sobrepoeCanalLava(sx, sy, sw, sh, canais)) continue;
    const hFerro = hashLab(gx * 5 + i, gy * 7 - i, sem + 91);
    const ehFerro = !jaTeveFerro && hFerro < cfg.chanceFerro;
    if (ehFerro) jaTeveFerro = true;
    saida.push(criarSegmentoMuro(gx + ',' + gy + ':' + i, sx, sy, sw, sh, ehFerro ? 'ferro' : 'quebravel'));
  }
  for (let c = 0; c < caixas.length; c++) {
    const [bx, by] = caixas[c];
    if (Math.hypot(bx, by) < LAB_RAIO_LIVRE) continue;
    if (sobrepoeCanalLava(bx, by, 26, 26, canais)) continue;
    saida.push(criarSegmentoMuro(gx + ',' + gy + ':C' + c, bx, by, 26, 26, 'caixa'));
  }
  return saida;
}

function murosPerto(x, y, rx, ry) {
  const nx = rx || 1;
  const ny = ry || 1;
  const cx = Math.floor(x / LAB_CEL);
  const cy = Math.floor(y / LAB_CEL);
  const sem = (typeof mundo !== 'undefined' && mundo && Number.isFinite(mundo.semente)) ? (mundo.semente % 9973) : 137;
  const chave = cx + ',' + cy + ',' + nx + ',' + ny + ',' + sem;
  if (cacheMuros.chave !== chave) {
    const lista = [];
    for (let i = -nx; i <= nx; i++) {
      for (let j = -ny; j <= ny; j++) {
        const segs = gerarMurosCelula(cx + i, cy + j);
        for (let k = 0; k < segs.length; k++) lista.push(segs[k]);
      }
    }
    cacheMuros = { chave, lista };
  }
  const out = cacheMuros.lista;
  for (let i = 0; i < out.length; i++) {
    const m = out[i];
    const est = murosEstado[m.id];
    if (est) {
      m.quebrado = !!est.quebrado;
      m.vida = m.tipo === 'ferro' ? Infinity : (m.quebrado ? 0 : est.vida);
      m.pisca = est.pisca || 0;
    }
  }
  return out;
}

function soltarLootMuro(m) {
  if (typeof tentarDropEquipMuro === 'function' && tentarDropEquipMuro(m)) return;
  const cfg = cfgMuros();
  const r = Math.random();
  const multCaixa = m.tipo === 'caixa' ? 2.1 : 1;
  if (r < cfg.chanceVida * multCaixa && typeof itens !== 'undefined' && Array.isArray(itens)) {
    itens.push({ x: m.cx, y: m.cy, tipo: 'vida', vida: 20, fase: Math.random() * 6 });
  } else if (r < (cfg.chanceVida + cfg.chanceOuro) * multCaixa && typeof itens !== 'undefined' && Array.isArray(itens)) {
    itens.push({ x: m.cx, y: m.cy, tipo: 'ouro', vida: 20, fase: Math.random() * 6 });
  } else if (r < (cfg.chanceVida + cfg.chanceOuro + cfg.chanceOrbe) * multCaixa && typeof sementes !== 'undefined' && Array.isArray(sementes)) {
    sementes.push({ x: m.cx, y: m.cy, valor: m.tipo === 'caixa' ? 3 : 2 });
  }
}

function explodirMuroVisual(m) {
  const cap = (typeof capitulo === 'number' && capitulo >= 1) ? capitulo : 1;
  const cores = m.tipo === 'caixa'
    ? ['#92400e', '#b45309', '#f59e0b', '#78350f']
    : cap === 4
      ? ['#7c2d12', '#c2410c', '#fb923c', '#292524']
      : cap === 3
        ? ['#d6d3d1', '#a8a29e', '#78716c', '#e7e5e4']
        : cap === 2
          ? ['#64748b', '#94a3b8', '#7dd3fc', '#334155']
          : ['#78716c', '#57534e', '#4ade80', '#a8a29e'];
  if (typeof particulas !== 'undefined' && Array.isArray(particulas)) {
    const q = (typeof qualidade === 'number') ? qualidade : 1;
    const baseN = m.tipo === 'caixa' ? 10 : 18;
    const n = Math.max(6, Math.round(baseN * q));
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 70 + Math.random() * 230;
      particulas.push({
        x: m.cx + (Math.random() - 0.5) * m.w * 0.7,
        y: m.cy + (Math.random() - 0.5) * m.h * 0.7,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 65,
        vida: 0.45 + Math.random() * 0.5,
        gravidade: 480,
        cor: cores[i % cores.length],
        tamanho: 3 + Math.random() * (m.tipo === 'caixa' ? 3 : 5)
      });
    }
  }
  if (typeof aneis !== 'undefined' && Array.isArray(aneis)) {
    aneis.push({ x: m.cx, y: m.cy, raio: 12, max: m.tipo === 'caixa' ? 48 : 88, cor: m.tipo === 'caixa' ? 'rgba(245,158,11,' : 'rgba(214,211,209,', vida: 0.48 });
  }
  if (typeof tremida === 'number') tremida = Math.max(tremida, m.tipo === 'caixa' ? 0.9 : 1.7);
  if (typeof ruido === 'function') ruido(m.tipo === 'caixa' ? 0.12 : 0.20, 0.06, m.tipo === 'caixa' ? 420 : 250);
  if (typeof nota === 'function') nota(m.tipo === 'caixa' ? 150 : 88, 0.14, 0.05, 'triangle', null, 50);
}

function faiscaFerroVisual(x, y) {
  if (typeof particulas !== 'undefined' && Array.isArray(particulas)) {
    for (let i = 0; i < 6; i++) {
      const a = Math.random() * Math.PI * 2;
      particulas.push({
        x, y,
        vx: Math.cos(a) * (95 + Math.random() * 145),
        vy: Math.sin(a) * (95 + Math.random() * 145),
        vida: 0.22 + Math.random() * 0.16,
        cor: i % 2 === 0 ? '#e0f2fe' : '#fde047',
        tamanho: 2.3
      });
    }
  }
  const agora = (typeof tempo === 'number') ? tempo : 0;
  if (agora - ultimoClinkFerro > 0.12) {
    ultimoClinkFerro = agora;
    if (typeof nota === 'function') nota(1280, 0.06, 0.025, 'square', null, 920);
  }
}

function danificarMuro(m, dano, hx, hy) {
  if (!m || m.quebrado) return false;
  if (m.tipo === 'ferro') {
    faiscaFerroVisual(hx !== undefined ? hx : m.cx, hy !== undefined ? hy : m.cy);
    return false;
  }
  const d = Number.isFinite(dano) && dano > 0 ? dano : 10;
  let est = murosEstado[m.id];
  if (!est) {
    est = { vida: m.vidaMax, quebrado: false, pisca: 0 };
    murosEstado[m.id] = est;
  }
  if (est.quebrado) return false;
  est.vida -= d;
  est.pisca = 0.12;
  m.vida = est.vida;
  m.pisca = 0.12;

  if (est.vida <= 0) {
    est.vida = 0;
    est.quebrado = true;
    m.vida = 0;
    m.quebrado = true;
    explodirMuroVisual(m);
    soltarLootMuro(m);
    return true;
  }
  if (typeof particulas !== 'undefined' && Array.isArray(particulas)) {
    const px = hx !== undefined ? hx : m.cx;
    const py = hy !== undefined ? hy : m.cy;
    for (let i = 0; i < 3; i++) {
      particulas.push({
        x: px, y: py,
        vx: (Math.random() - 0.5) * 140,
        vy: (Math.random() - 0.5) * 120 - 30,
        vida: 0.25 + Math.random() * 0.18,
        gravidade: 320,
        cor: m.tipo === 'caixa' ? '#d97706' : '#d6d3d1',
        tamanho: 2.5 + Math.random() * 2
      });
    }
  }
  return false;
}

function danificarMurosNoRaio(x, y, raio, dano) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !(raio > 0)) return 0;
  const rx = Math.max(1, Math.ceil(raio / LAB_CEL) + 1);
  const segs = murosPerto(x, y, rx, rx);
  let quebrados = 0;
  for (let i = 0; i < segs.length; i++) {
    const m = segs[i];
    if (m.quebrado || m.tipo === 'ferro') continue;
    const px = Math.max(m.x, Math.min(x, m.x + m.w));
    const py = Math.max(m.y, Math.min(y, m.y + m.h));
    if (Math.hypot(x - px, y - py) <= raio) {
      if (danificarMuro(m, dano, px, py)) quebrados++;
    }
  }
  return quebrados;
}

function colidirMuros(obj) {
  if (!obj || !Number.isFinite(obj.x) || !Number.isFinite(obj.y)) return;
  const r = obj.raio || 16;
  const segs = murosPerto(obj.x, obj.y, 1, 1);
  for (let i = 0; i < segs.length; i++) {
    const m = segs[i];
    if (m.quebrado) continue;
    const px = Math.max(m.x, Math.min(obj.x, m.x + m.w));
    const py = Math.max(m.y, Math.min(obj.y, m.y + m.h));
    const dx = obj.x - px;
    const dy = obj.y - py;
    const dist = Math.hypot(dx, dy);
    if (dist < r) {
      if (obj.chefe && m.tipo !== 'ferro') {
        danificarMuro(m, m.vidaMax + 10, px, py);
        continue;
      }
      if (dist > 0.001) {
        const empurra = r - dist;
        obj.x += (dx / dist) * empurra;
        obj.y += (dy / dist) * empurra;
      } else {
        const dl = Math.abs(obj.x - m.x);
        const dr = Math.abs(m.x + m.w - obj.x);
        const dt = Math.abs(obj.y - m.y);
        const db = Math.abs(m.y + m.h - obj.y);
        const minD = Math.min(dl, dr, dt, db);
        if (minD === dl) obj.x = m.x - r;
        else if (minD === dr) obj.x = m.x + m.w + r;
        else if (minD === dt) obj.y = m.y - r;
        else obj.y = m.y + m.h + r;
      }
    }
  }
}

function projetilAtingiuMuro(f) {
  if (!f || !Number.isFinite(f.x) || !Number.isFinite(f.y)) return false;
  const r = f.raio || 5;
  const segs = murosPerto(f.x, f.y, 1, 1);
  for (let i = 0; i < segs.length; i++) {
    const m = segs[i];
    if (m.quebrado) continue;
    if (f.x + r < m.x || f.x - r > m.x + m.w || f.y + r < m.y || f.y - r > m.y + m.h) continue;
    if (m.tipo === 'ferro') {
      faiscaFerroVisual(f.x, f.y);
      f.vida = 0;
      return true;
    }
    const jaBateu = f.murosAtingidos && f.murosAtingidos.has(m.id);
    if (jaBateu) continue;
    f.murosAtingidos = f.murosAtingidos || new Set();
    f.murosAtingidos.add(m.id);
    const quebrou = danificarMuro(m, (f.dano || 14) * 1.25, f.x, f.y);
    if (!quebrou && !f.perfurante) {
      f.vida = 0;
      return true;
    }
    return quebrou;
  }
  return false;
}

function atualizarPiscaMuros(dt) {
  for (const id in murosEstado) {
    const est = murosEstado[id];
    if (est.pisca > 0) est.pisca = Math.max(0, est.pisca - dt);
  }
}

function estaEmMuro(x, y, pad) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  const p = pad || 8;
  const segs = murosPerto(x, y, 1, 1);
  for (let i = 0; i < segs.length; i++) {
    const m = segs[i];
    if (m.quebrado) continue;
    if (x >= m.x - p && x <= m.x + m.w + p && y >= m.y - p && y <= m.y + m.h + p) return true;
  }
  return false;
}

function pontoSeguroLoot(x, y) {
  if (!estaEmCanalLava(x, y) && !estaEmMuro(x, y, 16)) return { x, y };
  for (let r = 36; r <= 180; r += 36) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const nx = x + Math.cos(a) * r;
      const ny = y + Math.sin(a) * r;
      if (!estaEmCanalLava(nx, ny) && !estaEmMuro(nx, ny, 16)) return { x: nx, y: ny };
    }
  }
  return null;
}

function tracarPoligonoLab(pts, camX, camY) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0] - camX, pts[0][1] - camY);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] - camX, pts[i][1] - camY);
  ctx.closePath();
}

function desenharCanaisLava(camX, camY) {
  if (typeof ctx === 'undefined' || !ctx || typeof W !== 'number' || typeof H !== 'number') return 0;
  const z = (typeof zoom === 'number' && zoom > 0) ? zoom : 1;
  const wz = W / z, hz = H / z;
  const t = (typeof tempo === 'number') ? tempo : 0;
  const rx = Math.max(1, Math.ceil((wz / 2 + 220) / LAB_CEL));
  const ry = Math.max(1, Math.ceil((hz / 2 + 220) / LAB_CEL));
  const segs = canaisLavaPerto(camX + wz / 2, camY + hz / 2, rx, ry);
  const pulso = 0.5 + 0.5 * Math.sin(t * 2.8);
  let desenhados = 0;

  // Passo 1: margens de rocha vulcanica escura (poligonos em cache, zero roundRect!)
  ctx.fillStyle = '#1c0d09';
  for (let i = 0; i < segs.length; i++) {
    const c = segs[i];
    if (c.x + c.w - camX < -50 || c.x - camX > wz + 50 || c.y + c.h - camY < -50 || c.y - camY > hz + 50) continue;
    tracarPoligonoLab(c.polyBorda, camX, camY);
    ctx.fill();
  }
  // Passo 2: borda esfriada carmesim-ferrugem
  ctx.fillStyle = '#7f1d1d';
  for (let i = 0; i < segs.length; i++) {
    const c = segs[i];
    if (c.x + c.w - camX < -50 || c.x - camX > wz + 50 || c.y + c.h - camY < -50 || c.y - camY > hz + 50) continue;
    tracarPoligonoLab(c.polyRim, camX, camY);
    ctx.fill();
  }
  // Passo 3: magma fluido laranja-vermelho
  ctx.fillStyle = '#ea580c';
  for (let i = 0; i < segs.length; i++) {
    const c = segs[i];
    if (c.x + c.w - camX < -50 || c.x - camX > wz + 50 || c.y + c.h - camY < -50 || c.y - camY > hz + 50) continue;
    tracarPoligonoLab(c.polyMagma, camX, camY);
    ctx.fill();
    desenhados++;
  }
  // Passo 4: veio incandescente pulsante + pedras na margem + crostas flutuando
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < segs.length; i++) {
    const c = segs[i];
    if (c.x + c.w - camX < -50 || c.x - camX > wz + 50 || c.y + c.h - camY < -50 || c.y - camY > hz + 50) continue;
    const v = c.veio;
    ctx.strokeStyle = 'rgba(253,224,71,' + (0.62 + 0.28 * pulso).toFixed(2) + ')';
    ctx.lineWidth = 6 + pulso * 2.5;
    ctx.beginPath();
    ctx.moveTo(v[0][0] - camX, v[0][1] - camY);
    for (let k = 1; k < v.length; k++) ctx.lineTo(v[k][0] - camX, v[k][1] - camY);
    ctx.stroke();

    // Pedras vulcanicas na margem (quebram qualquer cara de barra reta!)
    ctx.fillStyle = '#292524';
    for (let p = 0; p < c.pedras.length; p++) {
      const pd = c.pedras[p];
      ctx.beginPath(); ctx.ellipse(pd[0] - camX, pd[1] - camY, pd[2], pd[3], 0.3, 0, Math.PI * 2); ctx.fill();
    }
    // Crostas escuras flutuando suavemente
    const horiz = c.w >= c.h;
    ctx.fillStyle = 'rgba(67,20,7,0.78)';
    for (let b = 0; b < 2; b++) {
      const f = ((b * 0.5) + t * 0.035 + (c.seed % 7) * 0.1) % 1;
      const bx = horiz ? c.x + 28 + f * (c.w - 56) : c.cx + (b === 0 ? -7 : 7);
      const by = horiz ? c.cy + (b === 0 ? -6 : 6) : c.y + 28 + f * (c.h - 56);
      ctx.beginPath(); ctx.ellipse(bx - camX, by - camY, horiz ? 13 : 6, horiz ? 6 : 13, 0.25, 0, Math.PI * 2); ctx.fill();
    }
  }
  return desenhados;
}

function paletaMuroCap(cap) {
  if (cap === 4) return { topo: '#572419', frente: '#3b150e', borda: '#9a3412', detalhe: '#fb923c' };
  if (cap === 3) return { topo: '#a8a29e', frente: '#57534e', borda: '#d6d3d1', detalhe: '#e7e5e4' };
  if (cap === 2) return { topo: '#475569', frente: '#1e293b', borda: '#94a3b8', detalhe: '#7dd3fc' };
  return { topo: '#6b7280', frente: '#374151', borda: '#9ca3af', detalhe: '#4ade80' };
}

function desenharEscombrosMuro(m, sx, sy) {
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.beginPath();
  ctx.ellipse(sx + m.w / 2, sy + m.h / 2 + 2, m.w * 0.44, m.h * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();
  const cap = (typeof capitulo === 'number' && capitulo >= 1) ? capitulo : 1;
  const pal = paletaMuroCap(cap);
  const nPedras = Math.max(3, Math.floor(Math.max(m.w, m.h) / 26));
  for (let i = 0; i < nPedras; i++) {
    const hx = hashLab(m.cx + i * 7, m.cy, 3);
    const hy = hashLab(m.cy + i * 5, m.cx, 9);
    const rx = sx + 6 + hx * Math.max(6, m.w - 12);
    const ry = sy + 5 + hy * Math.max(6, m.h - 10);
    ctx.fillStyle = m.tipo === 'caixa' ? (i % 2 ? '#92400e' : '#78350f') : (i % 2 === 0 ? pal.frente : pal.topo);
    ctx.beginPath();
    ctx.ellipse(rx, ry, 5 + hx * 4, 3 + hy * 3, hx * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function desenharCaixaQuebravel(m, sx, sy) {
  const hAlt = 14;
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.fillRect(sx + 2, sy + 4, m.w, m.h + 2);
  ctx.fillStyle = m.pisca > 0 ? '#ffffff' : '#78350f';
  ctx.fillRect(sx, sy + m.h - 4, m.w, 8);
  ctx.fillStyle = m.pisca > 0 ? '#fef3c7' : '#b45309';
  ctx.fillRect(sx, sy - hAlt, m.w, m.h + hAlt - 2);
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(sx + 1, sy - hAlt + 1, m.w - 2, m.h + hAlt - 4);
  ctx.beginPath();
  ctx.moveTo(sx + 2, sy - hAlt + 2); ctx.lineTo(sx + m.w - 2, sy + m.h - 4);
  ctx.moveTo(sx + m.w - 2, sy - hAlt + 2); ctx.lineTo(sx + 2, sy + m.h - 4);
  ctx.strokeStyle = 'rgba(69,26,3,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function desenharMuroFerro(m, sx, sy) {
  const hAlt = 24;
  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  ctx.fillRect(sx + 4, sy + 6, m.w, m.h + 4);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(sx, sy + m.h - 6, m.w, 12);
  ctx.fillStyle = '#334155';
  ctx.fillRect(sx, sy - hAlt, m.w, m.h + hAlt - 4);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(sx + 2, sy - hAlt + 2, m.w - 4, 6);
  ctx.fillStyle = 'rgba(226,232,240,0.14)';
  ctx.fillRect(sx + 6, sy - hAlt + 10, Math.max(8, m.w * 0.24), Math.max(4, m.h + hAlt - 22));
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(sx + 0.5, sy - hAlt + 0.5, m.w - 1, m.h + hAlt - 4);
  ctx.fillStyle = '#e2e8f0';
  const rPos = [
    [sx + 7, sy - hAlt + 7],
    [sx + m.w - 7, sy - hAlt + 7],
    [sx + 7, sy + m.h - 11],
    [sx + m.w - 7, sy + m.h - 11]
  ];
  for (let i = 0; i < rPos.length; i++) {
    ctx.beginPath();
    ctx.arc(rPos[i][0], rPos[i][1], 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function desenharMuroQuebravel(m, sx, sy) {
  const cap = (typeof capitulo === 'number' && capitulo >= 1) ? capitulo : 1;
  const pal = paletaMuroCap(cap);
  const hAlt = 20;
  const pct = Math.max(0, Math.min(1, m.vida / Math.max(1, m.vidaMax)));

  ctx.fillStyle = 'rgba(0,0,0,0.40)';
  ctx.fillRect(sx + 3, sy + 4, m.w, m.h + 4);
  ctx.fillStyle = m.pisca > 0 ? '#f8fafc' : pal.frente;
  ctx.fillRect(sx, sy + m.h - 6, m.w, 10);
  ctx.fillStyle = m.pisca > 0 ? '#ffffff' : pal.topo;
  ctx.fillRect(sx, sy - hAlt, m.w, m.h + hAlt - 4);
  // Tijolos + rejunte
  ctx.strokeStyle = 'rgba(0,0,0,0.32)';
  ctx.lineWidth = 1.3;
  const passo = 28;
  if (m.w >= m.h) {
    for (let bx = sx + passo; bx < sx + m.w - 6; bx += passo) {
      ctx.beginPath(); ctx.moveTo(bx, sy - hAlt); ctx.lineTo(bx, sy + m.h - 4); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(sx, sy - hAlt * 0.4); ctx.lineTo(sx + m.w, sy - hAlt * 0.4); ctx.stroke();
  } else {
    for (let by = sy - hAlt + passo; by < sy + m.h - 6; by += passo) {
      ctx.beginPath(); ctx.moveTo(sx, by); ctx.lineTo(sx + m.w, by); ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(sx + 1, sy - hAlt + 1, m.w - 2, 4);
  // Detalhes nas pontas (aspecto de ruina conectada)
  ctx.fillStyle = pal.frente;
  ctx.fillRect(sx - 2, sy - hAlt - 2, 8, 8);
  ctx.fillRect(sx + m.w - 6, sy - hAlt - 2, 8, 8);
  if (cap === 1 || cap === 4) {
    ctx.fillStyle = pal.detalhe;
    ctx.globalAlpha = cap === 4 ? 0.5 : 0.35;
    ctx.fillRect(sx + 8, sy - hAlt + 6, Math.min(20, m.w * 0.22), 3);
    ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = pal.borda;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(sx + 0.5, sy - hAlt + 0.5, m.w - 1, m.h + hAlt - 4);

  if (pct < 0.78) {
    ctx.strokeStyle = 'rgba(15,23,42,0.88)';
    ctx.lineWidth = pct < 0.42 ? 2.4 : 1.6;
    const mx = sx + m.w * 0.5;
    const my = sy - hAlt * 0.45 + m.h * 0.35;
    ctx.beginPath();
    ctx.moveTo(mx - 10, my - 10); ctx.lineTo(mx + 2, my - 1); ctx.lineTo(mx - 5, my + 9);
    if (pct < 0.42) {
      ctx.moveTo(mx + 2, my - 1); ctx.lineTo(mx + 14, my + 7);
      ctx.moveTo(mx - 14, my + 2); ctx.lineTo(mx - 2, my + 3);
    }
    ctx.stroke();
  }
  if (pct < 0.999) {
    const bw = Math.min(50, Math.max(24, m.w * 0.55));
    const bx = sx + (m.w - bw) / 2;
    const by = sy - hAlt - 8;
    ctx.fillStyle = 'rgba(0,0,0,0.68)';
    ctx.fillRect(bx - 1, by - 1, bw + 2, 5);
    ctx.fillStyle = pct > 0.5 ? '#fde047' : '#f97316';
    ctx.fillRect(bx, by, bw * pct, 3);
  }
}

function desenharMurosLabirinto(camX, camY) {
  if (typeof ctx === 'undefined' || !ctx || typeof W !== 'number' || typeof H !== 'number') return 0;
  const z = (typeof zoom === 'number' && zoom > 0) ? zoom : 1;
  const wz = W / z, hz = H / z;
  const rx = Math.max(1, Math.ceil((wz / 2 + 190) / LAB_CEL));
  const ry = Math.max(1, Math.ceil((hz / 2 + 190) / LAB_CEL));
  const segs = murosPerto(camX + wz / 2, camY + hz / 2, rx, ry);
  let desenhados = 0;

  for (let i = 0; i < segs.length; i++) {
    const m = segs[i];
    if (!m.quebrado) continue;
    const sx = m.x - camX, sy = m.y - camY;
    if (sx + m.w < -40 || sx > wz + 40 || sy + m.h < -40 || sy > hz + 40) continue;
    desenharEscombrosMuro(m, sx, sy);
    desenhados++;
  }
  const intactos = [];
  for (let i = 0; i < segs.length; i++) {
    const m = segs[i];
    if (m.quebrado) continue;
    const sx = m.x - camX, sy = m.y - camY;
    if (sx + m.w < -40 || sx > wz + 40 || sy + m.h < -50 || sy > hz + 60) continue;
    intactos.push(m);
  }
  intactos.sort((a, b) => (a.y + a.h) - (b.y + b.h));
  for (let i = 0; i < intactos.length; i++) {
    const m = intactos[i];
    if (m.tipo === 'ferro') desenharMuroFerro(m, m.x - camX, m.y - camY);
    else if (m.tipo === 'caixa') desenharCaixaQuebravel(m, m.x - camX, m.y - camY);
    else desenharMuroQuebravel(m, m.x - camX, m.y - camY);
    desenhados++;
  }
  return desenhados;
}

if (typeof globalThis !== 'undefined') {
  globalThis.reiniciarLabirinto = reiniciarLabirinto;
  globalThis.canaisLavaPerto = canaisLavaPerto;
  globalThis.estaEmCanalLava = estaEmCanalLava;
  globalThis.estaEmMuro = estaEmMuro;
  globalThis.pontoSeguroLoot = pontoSeguroLoot;
  globalThis.desenharCanaisLava = desenharCanaisLava;
  globalThis.murosPerto = murosPerto;
  globalThis.colidirMuros = colidirMuros;
  globalThis.projetilAtingiuMuro = projetilAtingiuMuro;
  globalThis.danificarMurosNoRaio = danificarMurosNoRaio;
  globalThis.danificarMuro = danificarMuro;
  globalThis.atualizarPiscaMuros = atualizarPiscaMuros;
  globalThis.desenharMurosLabirinto = desenharMurosLabirinto;
}
