// labirinto.js — v26.3 Labirinto agradavel sem lava: caminhos de pedra/musgo, flores noturnas,
// muros quebraveis, caixas de suprimento e poucos muros de ferro inquebraveis.
'use strict';

const LAB_CEL = 440;
const LAB_ESP = 28;
const LAB_RAIO_LIVRE = 265;

let murosEstado = {};
let cacheMuros = { chave: '', lista: [] };
let cacheTrilhas = { chave: '', lista: [] };
let cacheCelulaMuros = new Map();
let ultimoClinkFerro = 0;

function reiniciarLabirinto() {
  murosEstado = {};
  cacheMuros = { chave: '', lista: [] };
  cacheTrilhas = { chave: '', lista: [] };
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
    id, x: cx - larg / 2, y: cy - alt / 2, w: larg, h: alt, cx, cy, tipo,
    vidaMax, vida: quebrado ? 0 : vida, quebrado, pisca: est && est.pisca ? est.pisca : 0
  };
}

// Compatibilidade segura: lava removida na v26.3
function canaisLavaPerto() { return []; }
function estaEmCanalLava() { return false; }
function desenharCanaisLava() { return 0; }

function gerarTrilhaCelula(gx, gy) {
  const sem = (typeof mundo !== 'undefined' && mundo && Number.isFinite(mundo.semente)) ? (mundo.semente % 9973) : 137;
  const ox = gx * LAB_CEL + LAB_CEL / 2;
  const oy = gy * LAB_CEL + LAB_CEL / 2;
  const pedras = [];
  const flores = [];
  const lanternas = [];

  // Lajes suaves formando caminhos naturais nos corredores (sempre agradavel de andar!)
  const qtdLajes = 5;
  for (let i = 0; i < qtdLajes; i++) {
    const h1 = hashLab(gx * 7 + i, gy * 3, sem + 19);
    const h2 = hashLab(gx * 5, gy * 11 + i, sem + 29);
    const horizontal = (Math.abs(gx + gy) % 2 === 0);
    const px = horizontal ? gx * LAB_CEL + 44 + (i / qtdLajes) * (LAB_CEL - 88) : ox + (h1 - 0.5) * 44;
    const py = horizontal ? oy + (h2 - 0.5) * 44 : gy * LAB_CEL + 44 + (i / qtdLajes) * (LAB_CEL - 88);
    pedras.push({ x: px, y: py, rx: 14 + h1 * 10, ry: 9 + h2 * 6, rot: (h1 - 0.5) * 0.5 });
  }
  // Flores noturnas discretas e tufos de trevo nas margens
  const coresFlor = ['#e2e8f0', '#bae6fd', '#fde68a', '#ddd6fe', '#bbf7d0'];
  for (let f = 0; f < 6; f++) {
    const h1 = hashLab(gx + f * 3, gy - f * 2, sem + 61);
    const h2 = hashLab(gx - f, gy + f * 5, sem + 79);
    flores.push({
      x: gx * LAB_CEL + 26 + h1 * (LAB_CEL - 52),
      y: gy * LAB_CEL + 26 + h2 * (LAB_CEL - 52),
      cor: coresFlor[Math.floor(h1 * coresFlor.length) % coresFlor.length],
      r: 2.2 + h2 * 1.4,
      ehTufo: f % 2 === 0
    });
  }
  // Pequena lanterna de pedra quente no canto de ~45% dos setores (aconchego visual)
  const hL = hashLab(gx * 13, gy * 17, sem + 97);
  if (hL > 0.55 && Math.hypot(ox, oy) >= 180) {
    lanternas.push({ x: ox + (hL - 0.75) * 260, y: oy + (hashLab(gx, gy, 103) - 0.5) * 180, fase: hL * 6.28 });
  }
  return { pedras, flores, lanternas };
}

function trilhasPerto(x, y, rx, ry) {
  const nx = rx || 1, ny = ry || 1;
  const cx = Math.floor(x / LAB_CEL), cy = Math.floor(y / LAB_CEL);
  const sem = (typeof mundo !== 'undefined' && mundo && Number.isFinite(mundo.semente)) ? (mundo.semente % 9973) : 137;
  const chave = cx + ',' + cy + ',' + nx + ',' + ny + ',' + sem;
  if (cacheTrilhas.chave !== chave) {
    const lista = [];
    for (let i = -nx; i <= nx; i++) for (let j = -ny; j <= ny; j++) lista.push(gerarTrilhaCelula(cx + i, cy + j));
    cacheTrilhas = { chave, lista };
  }
  return cacheTrilhas.lista;
}

function desenharTrilhasAmbiente(camX, camY) {
  if (typeof ctx === 'undefined' || !ctx || typeof W !== 'number' || typeof H !== 'number') return 0;
  const z = (typeof zoom === 'number' && zoom > 0) ? zoom : 1;
  const wz = W / z, hz = H / z;
  const t = (typeof tempo === 'number') ? tempo : 0;
  const rx = Math.max(1, Math.ceil((wz / 2 + 120) / LAB_CEL));
  const ry = Math.max(1, Math.ceil((hz / 2 + 120) / LAB_CEL));
  const cap = (typeof capitulo === 'number' && capitulo >= 1) ? capitulo : 1;
  const corPedra = cap === 4 ? 'rgba(98,86,82,0.34)' : cap === 3 ? 'rgba(168,176,192,0.30)' : cap === 2 ? 'rgba(116,132,158,0.28)' : 'rgba(130,142,156,0.28)';
  const corBorda = cap === 4 ? 'rgba(28,22,22,0.42)' : 'rgba(12,18,28,0.40)';
  const corTufo = cap === 4 ? 'rgba(148,163,184,0.24)' : cap === 2 ? 'rgba(125,211,252,0.28)' : 'rgba(94,234,212,0.24)';
  const sets = trilhasPerto(camX + wz / 2, camY + hz / 2, rx, ry);

  // Passo 1: lajes de pedra suaves nos caminhos
  for (let i = 0; i < sets.length; i++) {
    const pds = sets[i].pedras;
    for (let j = 0; j < pds.length; j++) {
      const p = pds[j];
      const sx = p.x - camX, sy = p.y - camY;
      if (sx < -40 || sx > wz + 40 || sy < -40 || sy > hz + 40) continue;
      ctx.fillStyle = corBorda;
      ctx.beginPath(); ctx.ellipse(sx, sy + 2, p.rx + 2, p.ry + 1.5, p.rot, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = corPedra;
      ctx.beginPath(); ctx.ellipse(sx, sy, p.rx, p.ry, p.rot, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Passo 2: tufos de vegetacao e flores discretas
  for (let i = 0; i < sets.length; i++) {
    const fls = sets[i].flores;
    for (let j = 0; j < fls.length; j++) {
      const f = fls[j];
      const sx = f.x - camX, sy = f.y - camY;
      if (sx < -20 || sx > wz + 20 || sy < -20 || sy > hz + 20) continue;
      if (f.ehTufo) {
        ctx.fillStyle = corTufo;
        ctx.beginPath();
        ctx.ellipse(sx - 4, sy, 4.5, 2.2, -0.4, 0, Math.PI * 2);
        ctx.ellipse(sx + 4, sy, 4.5, 2.2, 0.4, 0, Math.PI * 2);
        ctx.ellipse(sx, sy - 2, 3.2, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = f.cor;
        ctx.globalAlpha = 0.62;
        ctx.beginPath(); ctx.arc(sx, sy, f.r, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(sx + 5, sy + 2, f.r * 0.72, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
  }
  // Passo 3: lanterninhas de pedra com brilho suave
  for (let i = 0; i < sets.length; i++) {
    const lts = sets[i].lanternas;
    for (let j = 0; j < lts.length; j++) {
      const l = lts[j];
      const sx = l.x - camX, sy = l.y - camY;
      if (sx < -60 || sx > wz + 60 || sy < -60 || sy > hz + 60) continue;
      const br = 0.75 + 0.25 * Math.sin(t * 2.6 + l.fase);
      ctx.fillStyle = 'rgba(253,224,71,' + (0.09 * br).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(sx, sy, 38, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#57534e';
      ctx.beginPath(); ctx.arc(sx, sy + 2, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(sx, sy - 1, 3.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  return sets.length;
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

  let defs;
  let caixas;
  if (padrao === 0) {
    defs = [
      [ox - 84, oy - 72, e, comp * 0.92],
      [ox + 84, oy - 72, e, comp * 0.92],
      [ox, oy - 134, 168 + e, e],
      [ox - 62, oy + 62, 118, e]
    ];
    caixas = [[ox + 42, oy - 96], [ox - 42, oy - 96]];
  } else if (padrao === 1) {
    defs = [
      [ox - 40, oy - 56, comp * 1.15, e],
      [ox + 40, oy + 56, comp * 1.15, e],
      [ox + 124, oy - 48, e, 110]
    ];
    caixas = [[ox - 92, oy + 2], [ox + 88, oy - 96]];
  } else if (padrao === 2) {
    defs = [
      [ox - 112, oy - 12, 116, e],
      [ox + 112, oy - 12, 116, e],
      [ox - 124, oy - 84, e, 112],
      [ox + 124, oy + 60, e, 112]
    ];
    caixas = [[ox - 66, oy + 32], [ox + 68, oy - 52]];
  } else if (padrao === 3) {
    defs = [
      [ox - 76, oy - 64, 152, e],
      [ox - 138, oy + 8, e, 138],
      [ox + 76, oy + 64, 152, e],
      [ox + 138, oy - 8, e, 138]
    ];
    caixas = [[ox, oy], [ox + 92, oy - 92]];
  } else if (padrao === 4) {
    defs = [
      [ox - 92, oy - 60, 128, e],
      [ox + 92, oy - 60, 128, e],
      [ox, oy + 46, e, 132],
      [ox - 98, oy + 92, 108, e]
    ];
    caixas = [[ox + 44, oy + 84], [ox - 44, oy - 22]];
  } else {
    defs = [
      [ox, oy - 86, 176, e],
      [ox - 88, oy - 22, e, 112],
      [ox + 88, oy + 44, e, 112],
      [ox, oy + 92, 132, e]
    ];
    caixas = [[ox - 34, oy + 2], [ox + 34, oy - 48]];
  }

  const cfg = cfgMuros();
  let jaTeveFerro = false;
  const saida = [];
  for (let i = 0; i < defs.length; i++) {
    const [sx, sy, sw, sh] = defs[i];
    if (Math.hypot(sx, sy) < LAB_RAIO_LIVRE + 36) continue;
    const hFerro = hashLab(gx * 5 + i, gy * 7 - i, sem + 91);
    const ehFerro = !jaTeveFerro && hFerro < cfg.chanceFerro;
    if (ehFerro) jaTeveFerro = true;
    saida.push(criarSegmentoMuro(gx + ',' + gy + ':' + i, sx, sy, sw, sh, ehFerro ? 'ferro' : 'quebravel'));
  }
  for (let c = 0; c < caixas.length; c++) {
    const [bx, by] = caixas[c];
    if (Math.hypot(bx, by) < LAB_RAIO_LIVRE) continue;
    saida.push(criarSegmentoMuro(gx + ',' + gy + ':C' + c, bx, by, 26, 26, 'caixa'));
  }
  return saida;
}

function murosPerto(x, y, rx, ry) {
  const nx = rx || 1, ny = ry || 1;
  const cx = Math.floor(x / LAB_CEL), cy = Math.floor(y / LAB_CEL);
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
      ? ['#78716c', '#57534e', '#a8a29e', '#292524']
      : cap === 3
        ? ['#d6d3d1', '#a8a29e', '#78716c', '#e7e5e4']
        : cap === 2
          ? ['#64748b', '#94a3b8', '#7dd3fc', '#334155']
          : ['#78716c', '#57534e', '#4ade80', '#a8a29e'];
  if (typeof particulas !== 'undefined' && Array.isArray(particulas)) {
    const q = (typeof qualidade === 'number') ? qualidade : 1;
    const n = Math.max(6, Math.round((m.tipo === 'caixa' ? 10 : 18) * q));
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 70 + Math.random() * 230;
      particulas.push({
        x: m.cx + (Math.random() - 0.5) * m.w * 0.7,
        y: m.cy + (Math.random() - 0.5) * m.h * 0.7,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - 65,
        vida: 0.45 + Math.random() * 0.5, gravidade: 480,
        cor: cores[i % cores.length], tamanho: 3 + Math.random() * (m.tipo === 'caixa' ? 3 : 5)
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
        x, y, vx: Math.cos(a) * (95 + Math.random() * 145), vy: Math.sin(a) * (95 + Math.random() * 145),
        vida: 0.22 + Math.random() * 0.16, cor: i % 2 === 0 ? '#e0f2fe' : '#fde047', tamanho: 2.3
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
  if (!est) { est = { vida: m.vidaMax, quebrado: false, pisca: 0 }; murosEstado[m.id] = est; }
  if (est.quebrado) return false;
  est.vida -= d; est.pisca = 0.12; m.vida = est.vida; m.pisca = 0.12;
  if (est.vida <= 0) {
    est.vida = 0; est.quebrado = true; m.vida = 0; m.quebrado = true;
    explodirMuroVisual(m); soltarLootMuro(m);
    return true;
  }
  if (typeof particulas !== 'undefined' && Array.isArray(particulas)) {
    const px = hx !== undefined ? hx : m.cx, py = hy !== undefined ? hy : m.cy;
    for (let i = 0; i < 3; i++) {
      particulas.push({
        x: px, y: py, vx: (Math.random() - 0.5) * 140, vy: (Math.random() - 0.5) * 120 - 30,
        vida: 0.25 + Math.random() * 0.18, gravidade: 320,
        cor: m.tipo === 'caixa' ? '#d97706' : '#d6d3d1', tamanho: 2.5 + Math.random() * 2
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
    if (Math.hypot(x - px, y - py) <= raio && danificarMuro(m, dano, px, py)) quebrados++;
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
    const dx = obj.x - px, dy = obj.y - py, dist = Math.hypot(dx, dy);
    if (dist < r) {
      if (obj.chefe && m.tipo !== 'ferro') { danificarMuro(m, m.vidaMax + 10, px, py); continue; }
      if (dist > 0.001) {
        const empurra = r - dist;
        obj.x += (dx / dist) * empurra; obj.y += (dy / dist) * empurra;
      } else {
        const dl = Math.abs(obj.x - m.x), dr = Math.abs(m.x + m.w - obj.x);
        const dt = Math.abs(obj.y - m.y), db = Math.abs(m.y + m.h - obj.y);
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
    if (m.tipo === 'ferro') { faiscaFerroVisual(f.x, f.y); f.vida = 0; return true; }
    const jaBateu = f.murosAtingidos && f.murosAtingidos.has(m.id);
    if (jaBateu) continue;
    f.murosAtingidos = f.murosAtingidos || new Set();
    f.murosAtingidos.add(m.id);
    const quebrou = danificarMuro(m, (f.dano || 14) * 1.25, f.x, f.y);
    if (!quebrou && !f.perfurante) { f.vida = 0; return true; }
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
  if (!estaEmMuro(x, y, 16)) return { x, y };
  for (let r = 36; r <= 180; r += 36) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r;
      if (!estaEmMuro(nx, ny, 16)) return { x: nx, y: ny };
    }
  }
  return null;
}

function paletaMuroCap(cap) {
  if (cap === 4) return { topo: '#57534e', frente: '#292524', borda: '#78716c', detalhe: '#d6d3d1' };
  if (cap === 3) return { topo: '#a8a29e', frente: '#57534e', borda: '#d6d3d1', detalhe: '#e7e5e4' };
  if (cap === 2) return { topo: '#475569', frente: '#1e293b', borda: '#94a3b8', detalhe: '#7dd3fc' };
  return { topo: '#64707d', frente: '#303846', borda: '#9aa7b6', detalhe: '#5eead4' };
}

function desenharEscombrosMuro(m, sx, sy) {
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(sx + m.w / 2, sy + m.h / 2 + 2, m.w * 0.44, m.h * 0.48, 0, 0, Math.PI * 2); ctx.fill();
  const cap = (typeof capitulo === 'number' && capitulo >= 1) ? capitulo : 1;
  const pal = paletaMuroCap(cap);
  const nPedras = Math.max(3, Math.floor(Math.max(m.w, m.h) / 26));
  for (let i = 0; i < nPedras; i++) {
    const hx = hashLab(m.cx + i * 7, m.cy, 3), hy = hashLab(m.cy + i * 5, m.cx, 9);
    const rx = sx + 6 + hx * Math.max(6, m.w - 12), ry = sy + 5 + hy * Math.max(6, m.h - 10);
    ctx.fillStyle = m.tipo === 'caixa' ? (i % 2 ? '#92400e' : '#78350f') : (i % 2 === 0 ? pal.frente : pal.topo);
    ctx.beginPath(); ctx.ellipse(rx, ry, 5 + hx * 4, 3 + hy * 3, hx * 3, 0, Math.PI * 2); ctx.fill();
  }
}

function desenharCaixaQuebravel(m, sx, sy) {
  const hAlt = 14;
  ctx.fillStyle = 'rgba(0,0,0,0.36)'; ctx.fillRect(sx + 2, sy + 4, m.w, m.h + 2);
  ctx.fillStyle = m.pisca > 0 ? '#ffffff' : '#78350f'; ctx.fillRect(sx, sy + m.h - 4, m.w, 8);
  ctx.fillStyle = m.pisca > 0 ? '#fef3c7' : '#b45309'; ctx.fillRect(sx, sy - hAlt, m.w, m.h + hAlt - 2);
  ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 1.4; ctx.strokeRect(sx + 1, sy - hAlt + 1, m.w - 2, m.h + hAlt - 4);
  ctx.beginPath();
  ctx.moveTo(sx + 2, sy - hAlt + 2); ctx.lineTo(sx + m.w - 2, sy + m.h - 4);
  ctx.moveTo(sx + m.w - 2, sy - hAlt + 2); ctx.lineTo(sx + 2, sy + m.h - 4);
  ctx.strokeStyle = 'rgba(69,26,3,0.65)'; ctx.lineWidth = 2; ctx.stroke();
}

function desenharMuroFerro(m, sx, sy) {
  const hAlt = 24;
  ctx.fillStyle = 'rgba(0,0,0,0.48)'; ctx.fillRect(sx + 4, sy + 6, m.w, m.h + 4);
  ctx.fillStyle = '#0f172a'; ctx.fillRect(sx, sy + m.h - 6, m.w, 12);
  ctx.fillStyle = '#334155'; ctx.fillRect(sx, sy - hAlt, m.w, m.h + hAlt - 4);
  ctx.fillStyle = '#64748b'; ctx.fillRect(sx + 2, sy - hAlt + 2, m.w - 4, 6);
  ctx.fillStyle = 'rgba(226,232,240,0.14)'; ctx.fillRect(sx + 6, sy - hAlt + 10, Math.max(8, m.w * 0.24), Math.max(4, m.h + hAlt - 22));
  ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.8; ctx.strokeRect(sx + 0.5, sy - hAlt + 0.5, m.w - 1, m.h + hAlt - 4);
  ctx.fillStyle = '#e2e8f0';
  for (const [rx, ry] of [[sx + 7, sy - hAlt + 7], [sx + m.w - 7, sy - hAlt + 7], [sx + 7, sy + m.h - 11], [sx + m.w - 7, sy + m.h - 11]]) {
    ctx.beginPath(); ctx.arc(rx, ry, 2.2, 0, Math.PI * 2); ctx.fill();
  }
}

function desenharMuroQuebravel(m, sx, sy) {
  const cap = (typeof capitulo === 'number' && capitulo >= 1) ? capitulo : 1;
  const pal = paletaMuroCap(cap);
  const hAlt = 20;
  const pct = Math.max(0, Math.min(1, m.vida / Math.max(1, m.vidaMax)));

  ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fillRect(sx + 3, sy + 4, m.w, m.h + 4);
  ctx.fillStyle = m.pisca > 0 ? '#f8fafc' : pal.frente; ctx.fillRect(sx, sy + m.h - 6, m.w, 10);
  ctx.fillStyle = m.pisca > 0 ? '#ffffff' : pal.topo; ctx.fillRect(sx, sy - hAlt, m.w, m.h + hAlt - 4);
  ctx.strokeStyle = 'rgba(0,0,0,0.32)'; ctx.lineWidth = 1.3;
  const passo = 28;
  if (m.w >= m.h) {
    for (let bx = sx + passo; bx < sx + m.w - 6; bx += passo) { ctx.beginPath(); ctx.moveTo(bx, sy - hAlt); ctx.lineTo(bx, sy + m.h - 4); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(sx, sy - hAlt * 0.4); ctx.lineTo(sx + m.w, sy - hAlt * 0.4); ctx.stroke();
  } else {
    for (let by = sy - hAlt + passo; by < sy + m.h - 6; by += passo) { ctx.beginPath(); ctx.moveTo(sx, by); ctx.lineTo(sx + m.w, by); ctx.stroke(); }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(sx + 1, sy - hAlt + 1, m.w - 2, 4);
  ctx.fillStyle = pal.frente;
  ctx.fillRect(sx - 2, sy - hAlt - 2, 8, 8); ctx.fillRect(sx + m.w - 6, sy - hAlt - 2, 8, 8);
  if (cap === 1) {
    ctx.fillStyle = pal.detalhe; ctx.globalAlpha = 0.38;
    ctx.fillRect(sx + 8, sy - hAlt + 6, Math.min(20, m.w * 0.22), 3); ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = pal.borda; ctx.lineWidth = 1.2; ctx.strokeRect(sx + 0.5, sy - hAlt + 0.5, m.w - 1, m.h + hAlt - 4);
  if (pct < 0.78) {
    ctx.strokeStyle = 'rgba(15,23,42,0.88)'; ctx.lineWidth = pct < 0.42 ? 2.4 : 1.6;
    const mx = sx + m.w * 0.5, my = sy - hAlt * 0.45 + m.h * 0.35;
    ctx.beginPath(); ctx.moveTo(mx - 10, my - 10); ctx.lineTo(mx + 2, my - 1); ctx.lineTo(mx - 5, my + 9);
    if (pct < 0.42) { ctx.moveTo(mx + 2, my - 1); ctx.lineTo(mx + 14, my + 7); ctx.moveTo(mx - 14, my + 2); ctx.lineTo(mx - 2, my + 3); }
    ctx.stroke();
  }
  if (pct < 0.999) {
    const bw = Math.min(50, Math.max(24, m.w * 0.55)), bx = sx + (m.w - bw) / 2, by = sy - hAlt - 8;
    ctx.fillStyle = 'rgba(0,0,0,0.68)'; ctx.fillRect(bx - 1, by - 1, bw + 2, 5);
    ctx.fillStyle = pct > 0.5 ? '#fde047' : '#f97316'; ctx.fillRect(bx, by, bw * pct, 3);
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
    desenharEscombrosMuro(m, sx, sy); desenhados++;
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
  globalThis.desenharCanaisLava = desenharCanaisLava;
  globalThis.desenharTrilhasAmbiente = desenharTrilhasAmbiente;
  globalThis.estaEmMuro = estaEmMuro;
  globalThis.pontoSeguroLoot = pontoSeguroLoot;
  globalThis.murosPerto = murosPerto;
  globalThis.colidirMuros = colidirMuros;
  globalThis.projetilAtingiuMuro = projetilAtingiuMuro;
  globalThis.danificarMurosNoRaio = danificarMurosNoRaio;
  globalThis.danificarMuro = danificarMuro;
  globalThis.atualizarPiscaMuros = atualizarPiscaMuros;
  globalThis.desenharMurosLabirinto = desenharMurosLabirinto;
}
