// labirinto.js — v25.8 Labirinto destrutivel (muros quebraveis + poucos muros de ferro inquebraveis).
// Gera setores deterministicos ao redor do mundo, com clareira livre em (0,0) e colisao circulo-vs-AABB.
'use strict';

const LAB_CEL = 520;
const LAB_ESP = 28;
const LAB_RAIO_LIVRE = 280;

let murosEstado = {};
let cacheMuros = { chave: '', lista: [] };
let ultimoClinkFerro = 0;

function reiniciarLabirinto() {
  murosEstado = {};
  cacheMuros = { chave: '', lista: [] };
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
    chanceFerro: b ? b.chanceFerro : 0.17,
    chanceOrbe: b ? b.chanceOrbe : 0.20,
    chanceOuro: b ? b.chanceOuro : 0.08,
    chanceVida: b ? b.chanceVida : 0.03
  };
}

function vidaMaxMuroAtual() {
  const cfg = cfgMuros();
  const cap = (typeof capitulo === 'number' && capitulo >= 1) ? capitulo : 1;
  return Math.round(cfg.vidaBase + (cap - 1) * cfg.vidaPorCap);
}

function criarSegmentoMuro(id, cx, cy, larg, alt, ehFerro) {
  const est = murosEstado[id];
  const vidaMax = vidaMaxMuroAtual();
  const quebrado = !!(est && est.quebrado);
  const vida = ehFerro ? Infinity : (est && Number.isFinite(est.vida) ? est.vida : vidaMax);
  return {
    id,
    x: cx - larg / 2,
    y: cy - alt / 2,
    w: larg,
    h: alt,
    cx,
    cy,
    tipo: ehFerro ? 'ferro' : 'quebravel',
    vidaMax,
    vida: quebrado ? 0 : vida,
    quebrado,
    pisca: est && est.pisca ? est.pisca : 0
  };
}

function gerarMurosCelula(gx, gy) {
  const sem = (typeof mundo !== 'undefined' && mundo && Number.isFinite(mundo.semente)) ? (mundo.semente % 9973) : 137;
  const h0 = hashLab(gx, gy, sem);
  // 15% dos setores ficam mais abertos para dar respiro visual e arenas naturais
  if (h0 < 0.15) return [];

  const padrao = Math.floor(hashLab(gx + 3, gy - 5, sem + 11) * 5);
  const ox = gx * LAB_CEL + LAB_CEL / 2;
  const oy = gy * LAB_CEL + LAB_CEL / 2;
  const jx = (hashLab(gx, gy, sem + 23) - 0.5) * 60;
  const jy = (hashLab(gx, gy, sem + 37) - 0.5) * 60;
  const cx = ox + jx;
  const cy = oy + jy;
  const comp = 104 + Math.round(hashLab(gx + 7, gy + 2, sem + 53) * 32);
  const e = LAB_ESP;

  // Cada padrao tem vaos largos (>= 76px) garantindo circulacao livre sem nunca prender o jogador
  let defs;
  if (padrao === 0) {
    // Canto em L
    defs = [
      [cx - 48, cy - 68, comp, e],
      [cx - 102, cy + 4, e, comp * 0.92],
      [cx + 110, cy + 72, comp * 0.85, e]
    ];
  } else if (padrao === 1) {
    // Corredor partido com brechas laterais
    defs = [
      [cx - 32, cy - 82, comp * 1.15, e],
      [cx + 32, cy + 82, comp * 1.15, e]
    ];
  } else if (padrao === 2) {
    // Portao duplo com passagem central ampla
    defs = [
      [cx - 108, cy, comp * 0.92, e],
      [cx + 108, cy, comp * 0.92, e],
      [cx, cy - 122, e, comp * 0.72]
    ];
  } else if (padrao === 3) {
    // Ruina de patio (3 trechos abertos)
    defs = [
      [cx - 98, cy - 78, e, comp * 0.88],
      [cx + 98, cy - 78, e, comp * 0.88],
      [cx, cy + 92, comp * 1.12, e]
    ];
  } else {
    // Barricada em zigue-zague
    defs = [
      [cx - 88, cy - 64, comp * 0.92, e],
      [cx + 88, cy + 12, comp * 0.92, e],
      [cx - 36, cy + 96, comp * 0.82, e]
    ];
  }

  const cfg = cfgMuros();
  const pocasLocais = (typeof pocasPerigoPerto === 'function') ? pocasPerigoPerto(cx, cy, 1, 1) : [];
  let jaTeveFerro = false;
  const saida = [];
  for (let i = 0; i < defs.length; i++) {
    const [sx, sy, sw, sh] = defs[i];
    if (Math.hypot(sx, sy) < LAB_RAIO_LIVRE) continue; // mantem a Arvore-Mae totalmente livre
    let emPoca = false;
    for (let p = 0; p < pocasLocais.length; p++) {
      const pc = pocasLocais[p];
      if (Math.hypot(sx - pc.x, sy - pc.y) < (pc.raio || 70) + Math.max(sw, sh) * 0.45) { emPoca = true; break; }
    }
    if (emPoca) continue;
    const hFerro = hashLab(gx * 5 + i, gy * 7 - i, sem + 91);
    const ehFerro = !jaTeveFerro && hFerro < cfg.chanceFerro;
    if (ehFerro) jaTeveFerro = true;
    const id = gx + ',' + gy + ':' + i;
    saida.push(criarSegmentoMuro(id, sx, sy, sw, sh, ehFerro));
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
  // Sincroniza estado mutavel (vida/quebrado/pisca) mantendo o cache rapido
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
  if (r < cfg.chanceVida && typeof itens !== 'undefined' && Array.isArray(itens)) {
    itens.push({ x: m.cx, y: m.cy, tipo: 'vida', vida: 20, fase: Math.random() * 6 });
  } else if (r < cfg.chanceVida + cfg.chanceOuro && typeof itens !== 'undefined' && Array.isArray(itens)) {
    itens.push({ x: m.cx, y: m.cy, tipo: 'ouro', vida: 20, fase: Math.random() * 6 });
  } else if (r < cfg.chanceVida + cfg.chanceOuro + cfg.chanceOrbe && typeof sementes !== 'undefined' && Array.isArray(sementes)) {
    sementes.push({ x: m.cx, y: m.cy, valor: 2 });
  }
}

function explodirMuroVisual(m) {
  const cap = (typeof capitulo === 'number' && capitulo >= 1) ? capitulo : 1;
  const cores = cap === 4
    ? ['#7c2d12', '#c2410c', '#fb923c', '#292524']
    : cap === 3
      ? ['#d6d3d1', '#a8a29e', '#78716c', '#e7e5e4']
      : cap === 2
        ? ['#64748b', '#94a3b8', '#7dd3fc', '#334155']
        : ['#78716c', '#57534e', '#4ade80', '#a8a29e'];
  if (typeof particulas !== 'undefined' && Array.isArray(particulas)) {
    const q = (typeof qualidade === 'number') ? qualidade : 1;
    const n = Math.max(6, Math.round(16 * q));
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 70 + Math.random() * 210;
      particulas.push({
        x: m.cx + (Math.random() - 0.5) * m.w * 0.7,
        y: m.cy + (Math.random() - 0.5) * m.h * 0.7,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 55,
        vida: 0.45 + Math.random() * 0.45,
        gravidade: 480,
        cor: cores[i % cores.length],
        tamanho: 3 + Math.random() * 4.5
      });
    }
  }
  if (typeof aneis !== 'undefined' && Array.isArray(aneis)) {
    aneis.push({ x: m.cx, y: m.cy, raio: 12, max: 76, cor: 'rgba(214,211,209,', vida: 0.45 });
  }
  if (typeof tremida === 'number') tremida = Math.max(tremida, 1.4);
  if (typeof ruido === 'function') ruido(0.18, 0.06, 260);
  if (typeof nota === 'function') nota(95, 0.14, 0.05, 'triangle', null, 52);
}

function faiscaFerroVisual(x, y) {
  if (typeof particulas !== 'undefined' && Array.isArray(particulas)) {
    for (let i = 0; i < 5; i++) {
      const a = Math.random() * Math.PI * 2;
      particulas.push({
        x, y,
        vx: Math.cos(a) * (90 + Math.random() * 140),
        vy: Math.sin(a) * (90 + Math.random() * 140),
        vida: 0.22 + Math.random() * 0.16,
        cor: i % 2 === 0 ? '#e0f2fe' : '#fde047',
        tamanho: 2.2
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
  est.pisca = 0.11;
  m.vida = est.vida;
  m.pisca = 0.11;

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
        cor: '#d6d3d1',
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
      // Chefes destroem muros quebraveis ao passar — presenca de chefe!
      if (obj.chefe && m.tipo === 'quebravel') {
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
    const quebrou = danificarMuro(m, (f.dano || 14) * 1.15, f.x, f.y);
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

function paletaMuroCap(cap) {
  if (cap === 4) return { topo: '#572419', frente: '#3b150e', borda: '#9a3412', detalhe: '#fb923c' };
  if (cap === 3) return { topo: '#a8a29e', frente: '#57534e', borda: '#d6d3d1', detalhe: '#e7e5e4' };
  if (cap === 2) return { topo: '#475569', frente: '#1e293b', borda: '#94a3b8', detalhe: '#7dd3fc' };
  return { topo: '#6b7280', frente: '#374151', borda: '#9ca3af', detalhe: '#4ade80' };
}

function desenharEscombrosMuro(m, sx, sy) {
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(sx + m.w / 2, sy + m.h / 2 + 2, m.w * 0.44, m.h * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();
  const cap = (typeof capitulo === 'number' && capitulo >= 1) ? capitulo : 1;
  const pal = paletaMuroCap(cap);
  const nPedras = Math.max(3, Math.floor(Math.max(m.w, m.h) / 26));
  for (let i = 0; i < nPedras; i++) {
    const hx = hashLab(m.cx + i * 7, m.cy, 3);
    const hy = hashLab(m.cy + i * 5, m.cx, 9);
    const rx = sx + 8 + hx * (m.w - 16);
    const ry = sy + 6 + hy * (m.h - 12);
    ctx.fillStyle = i % 2 === 0 ? pal.frente : pal.topo;
    ctx.beginPath();
    ctx.ellipse(rx, ry, 5 + hx * 4, 3 + hy * 3, hx * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function desenharMuroFerro(m, sx, sy) {
  const hAlt = 22;
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.fillRect(sx + 4, sy + 6, m.w, m.h + 4);
  // Face frontal aco escuro
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(sx, sy + m.h - 6, m.w, 12);
  // Corpo metalico superior
  ctx.fillStyle = '#334155';
  ctx.fillRect(sx, sy - hAlt, m.w, m.h + hAlt - 4);
  // Borda superior chanfrada
  ctx.fillStyle = '#64748b';
  ctx.fillRect(sx + 2, sy - hAlt + 2, m.w - 4, 6);
  // Reflexo diagonal escovado
  ctx.fillStyle = 'rgba(226,232,240,0.12)';
  ctx.fillRect(sx + 6, sy - hAlt + 10, Math.max(8, m.w * 0.24), Math.max(4, m.h + hAlt - 22));
  // Contorno
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(sx + 0.5, sy - hAlt + 0.5, m.w - 1, m.h + hAlt - 4);
  // Rebites
  ctx.fillStyle = '#cbd5e1';
  const rPos = [
    [sx + 7, sy - hAlt + 7],
    [sx + m.w - 7, sy - hAlt + 7],
    [sx + 7, sy + m.h - 11],
    [sx + m.w - 7, sy + m.h - 11]
  ];
  for (let i = 0; i < rPos.length; i++) {
    ctx.beginPath();
    ctx.arc(rPos[i][0], rPos[i][1], 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

function desenharMuroQuebravel(m, sx, sy) {
  const cap = (typeof capitulo === 'number' && capitulo >= 1) ? capitulo : 1;
  const pal = paletaMuroCap(cap);
  const hAlt = 18;
  const pct = Math.max(0, Math.min(1, m.vida / Math.max(1, m.vidaMax)));

  // Sombra no chao
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.fillRect(sx + 3, sy + 4, m.w, m.h + 4);
  // Face frontal sombreada
  ctx.fillStyle = m.pisca > 0 ? '#f8fafc' : pal.frente;
  ctx.fillRect(sx, sy + m.h - 6, m.w, 10);
  // Topo da parede (blocos de pedra/tijolo)
  ctx.fillStyle = m.pisca > 0 ? '#ffffff' : pal.topo;
  ctx.fillRect(sx, sy - hAlt, m.w, m.h + hAlt - 4);
  // Divisoes de tijolos
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 1.2;
  const passo = 26;
  if (m.w >= m.h) {
    for (let bx = sx + passo; bx < sx + m.w - 6; bx += passo) {
      ctx.beginPath();
      ctx.moveTo(bx, sy - hAlt);
      ctx.lineTo(bx, sy + m.h - 4);
      ctx.stroke();
    }
  } else {
    for (let by = sy - hAlt + passo; by < sy + m.h - 6; by += passo) {
      ctx.beginPath();
      ctx.moveTo(sx, by);
      ctx.lineTo(sx + m.w, by);
      ctx.stroke();
    }
  }
  // Borda superior iluminada
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(sx + 1, sy - hAlt + 1, m.w - 2, 4);
  // Detalhe de musgo/runa/brasa
  if (cap === 1 || cap === 4) {
    ctx.fillStyle = pal.detalhe;
    ctx.globalAlpha = cap === 4 ? 0.45 : 0.35;
    ctx.fillRect(sx + 6, sy - hAlt + 6, Math.min(18, m.w * 0.2), 3);
    ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = pal.borda;
  ctx.lineWidth = 1.1;
  ctx.strokeRect(sx + 0.5, sy - hAlt + 0.5, m.w - 1, m.h + hAlt - 4);

  // Rachaduras progressivas conforme apanha
  if (pct < 0.72) {
    ctx.strokeStyle = 'rgba(15,23,42,0.85)';
    ctx.lineWidth = pct < 0.38 ? 2.2 : 1.5;
    const mx = sx + m.w * 0.5;
    const my = sy - hAlt * 0.45 + m.h * 0.35;
    ctx.beginPath();
    ctx.moveTo(mx - 8, my - 9);
    ctx.lineTo(mx + 2, my - 1);
    ctx.lineTo(mx - 4, my + 8);
    if (pct < 0.38) {
      ctx.moveTo(mx + 2, my - 1);
      ctx.lineTo(mx + 12, my + 6);
      ctx.moveTo(mx - 12, my + 1);
      ctx.lineTo(mx - 2, my + 3);
    }
    ctx.stroke();
  }
  // Barra fina de integridade apenas quando danificado
  if (pct < 0.999) {
    const bw = Math.min(46, Math.max(24, m.w * 0.55));
    const bx = sx + (m.w - bw) / 2;
    const by = sy - hAlt - 8;
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(bx - 1, by - 1, bw + 2, 5);
    ctx.fillStyle = pct > 0.5 ? '#fde047' : '#f97316';
    ctx.fillRect(bx, by, bw * pct, 3);
  }
}

function desenharMurosLabirinto(camX, camY) {
  if (typeof ctx === 'undefined' || !ctx || typeof W !== 'number' || typeof H !== 'number') return 0;
  const z = (typeof zoom === 'number' && zoom > 0) ? zoom : 1;
  const wz = W / z;
  const hz = H / z;
  const rx = Math.max(1, Math.ceil((wz / 2 + 180) / LAB_CEL));
  const ry = Math.max(1, Math.ceil((hz / 2 + 180) / LAB_CEL));
  const segs = murosPerto(camX + wz / 2, camY + hz / 2, rx, ry);
  let desenhados = 0;

  // Passo 1: escombros no chao
  for (let i = 0; i < segs.length; i++) {
    const m = segs[i];
    if (!m.quebrado) continue;
    const sx = m.x - camX;
    const sy = m.y - camY;
    if (sx + m.w < -40 || sx > wz + 40 || sy + m.h < -40 || sy > hz + 40) continue;
    desenharEscombrosMuro(m, sx, sy);
    desenhados++;
  }
  // Passo 2: paredes intactas (ordenadas por Y p/ profundidade limpa)
  const intactos = [];
  for (let i = 0; i < segs.length; i++) {
    const m = segs[i];
    if (m.quebrado) continue;
    const sx = m.x - camX;
    const sy = m.y - camY;
    if (sx + m.w < -40 || sx > wz + 40 || sy + m.h < -50 || sy > hz + 60) continue;
    intactos.push(m);
  }
  intactos.sort((a, b) => (a.y + a.h) - (b.y + b.h));
  for (let i = 0; i < intactos.length; i++) {
    const m = intactos[i];
    if (m.tipo === 'ferro') desenharMuroFerro(m, m.x - camX, m.y - camY);
    else desenharMuroQuebravel(m, m.x - camX, m.y - camY);
    desenhados++;
  }
  return desenhados;
}

if (typeof globalThis !== 'undefined') {
  globalThis.reiniciarLabirinto = reiniciarLabirinto;
  globalThis.murosPerto = murosPerto;
  globalThis.colidirMuros = colidirMuros;
  globalThis.projetilAtingiuMuro = projetilAtingiuMuro;
  globalThis.danificarMurosNoRaio = danificarMurosNoRaio;
  globalThis.danificarMuro = danificarMuro;
  globalThis.atualizarPiscaMuros = atualizarPiscaMuros;
  globalThis.desenharMurosLabirinto = desenharMurosLabirinto;
}
