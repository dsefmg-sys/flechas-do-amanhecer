// efeitos.js — v22.0: Estética, VFX 60 FPS, sprites 2D CC0 (Kenney), arte dos 4 novos inimigos,
// halos de afixos de chefe, pós-imagem do rolamento, slashes de impacto,
// telegrafia no chão e atmosfera viva por capítulo.
'use strict';

// Preload leve dos 9 sprites 2D CC0 (Kenney RTS Medieval Retina, ~11 KB totais)
const SPRITES_CC0_MAPA = {
  pinheiro: 'assets/sprites/pinheiro.png',
  arvoreAlta: 'assets/sprites/arvore-alta.png',
  arvoreCopa: 'assets/sprites/arvore-copa.png',
  pedra1: 'assets/sprites/pedra-1.png',
  pedra2: 'assets/sprites/pedra-2.png',
  pedraOuro: 'assets/sprites/pedra-ouro.png',
  rochaCinzas: 'assets/sprites/rocha-cinzas.png',
  arbusto: 'assets/sprites/arbusto.png',
  chama: 'assets/sprites/chama.png'
};
const spritesCC0 = {};
function carregarSpritesCC0() {
  if (typeof Image === 'undefined') return;
  for (const [k, src] of Object.entries(SPRITES_CC0_MAPA)) {
    if (spritesCC0[k]) continue;
    try {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      spritesCC0[k] = img;
    } catch (_) {}
  }
}
carregarSpritesCC0();

function desenharSpriteCC0(chave, x, y, larg, alt, ancoraY) {
  const img = spritesCC0[chave];
  if (!img || !img.complete || !img.naturalWidth || !ctx || typeof ctx.drawImage !== 'function') return false;
  const ay = typeof ancoraY === 'number' ? ancoraY : 0.82;
  ctx.drawImage(img, x - larg / 2, y - alt * ay, larg, alt);
  return true;
}

const vfxV21 = {
  ghosts: [],
  slashes: [],
  telegrafos: [],
  motes: [],
  auraSinergiaCor: null,
  banner: null,
  vidaFantasmaPct: 100
};

function reiniciarEfeitosV21() {
  vfxV21.ghosts.length = 0;
  vfxV21.slashes.length = 0;
  vfxV21.telegrafos.length = 0;
  vfxV21.motes.length = 0;
  vfxV21.auraSinergiaCor = null;
  vfxV21.banner = null;
  vfxV21.vidaFantasmaPct = 100;
}

function mostrarBannerV21(texto, cor) {
  if (!texto) return;
  vfxV21.banner = { texto, cor: cor || '#fde68a', vida: 2.4, vidaMax: 2.4 };
}

function registrarGhostRolar(x, y, dirX, dirY) {
  if (typeof conforto !== 'undefined' && conforto >= 1) return;
  if (vfxV21.ghosts.length > 14) vfxV21.ghosts.shift();
  vfxV21.ghosts.push({
    x, y,
    vx: -(dirX || 0) * 18,
    vy: -(dirY || 0) * 18,
    vida: 0.28,
    vidaMax: 0.28,
    cor: '#4ade80'
  });
}

function registrarImpactoVisual(x, y, angulo, cor, critico) {
  if (typeof qualidade !== 'undefined' && qualidade < 0.45 && !critico) return;
  const maxSlashes = critico ? 28 : 22;
  if (vfxV21.slashes.length >= maxSlashes) vfxV21.slashes.shift();
  vfxV21.slashes.push({
    x, y,
    ang: Number.isFinite(angulo) ? angulo : Math.random() * Math.PI * 2,
    cor: critico ? '#fde047' : (cor || '#e0f2fe'),
    critico: !!critico,
    vida: critico ? 0.26 : 0.16,
    vidaMax: critico ? 0.26 : 0.16,
    raio: critico ? 30 : 17
  });
}

function registrarTelegrafo(x, y, raio, duracao, cor) {
  if (vfxV21.telegrafos.length >= 10) vfxV21.telegrafos.shift();
  vfxV21.telegrafos.push({
    x, y,
    raio: raio || 68,
    duracao: Math.max(0.25, duracao || 0.7),
    decorrido: 0,
    cor: cor || '#ef4444'
  });
}

function atualizarEfeitosV21(dt) {
  if (!Number.isFinite(dt) || dt <= 0) return;
  for (let i = vfxV21.ghosts.length - 1; i >= 0; i--) {
    const g = vfxV21.ghosts[i];
    g.x += g.vx * dt;
    g.y += g.vy * dt;
    g.vida -= dt;
    if (g.vida <= 0) vfxV21.ghosts.splice(i, 1);
  }
  for (let i = vfxV21.slashes.length - 1; i >= 0; i--) {
    const s = vfxV21.slashes[i];
    s.vida -= dt;
    if (s.vida <= 0) vfxV21.slashes.splice(i, 1);
  }
  for (let i = vfxV21.telegrafos.length - 1; i >= 0; i--) {
    const tg = vfxV21.telegrafos[i];
    tg.decorrido += dt;
    if (tg.decorrido >= tg.duracao) vfxV21.telegrafos.splice(i, 1);
  }
  if (vfxV21.banner) {
    vfxV21.banner.vida -= dt;
    if (vfxV21.banner.vida <= 0) vfxV21.banner = null;
  }
  // Barra de dano fantasma suave do jogador
  if (typeof jogador !== 'undefined' && jogador && jogador.vidaMax > 0) {
    const pctAtual = Math.max(0, Math.min(100, (jogador.vida / jogador.vidaMax) * 100));
    if (pctAtual > vfxV21.vidaFantasmaPct) vfxV21.vidaFantasmaPct = pctAtual;
    else vfxV21.vidaFantasmaPct += (pctAtual - vfxV21.vidaFantasmaPct) * Math.min(1, dt * 3.8);
    const elFant = typeof document !== 'undefined' && document.getElementById('vidaFantasma');
    if (elFant) elFant.style.width = vfxV21.vidaFantasmaPct.toFixed(1) + '%';
  }
  // Pós-imagem contínua durante o rolamento do arqueiro
  if (typeof jogador !== 'undefined' && jogador && jogador.rolando > 0) {
    if (Math.random() < 0.7) registrarGhostRolar(jogador.x, jogador.y, jogador.dirX, jogador.dirY);
  }
  // Motes atmosféricos leves por capítulo (máx 18)
  const q = typeof qualidade === 'number' ? qualidade : 1;
  const alvoMotes = (typeof conforto !== 'undefined' && conforto >= 1) ? 0 : Math.round(16 * q);
  if (typeof W === 'number' && typeof H === 'number' && W > 0 && H > 0) {
    while (vfxV21.motes.length < alvoMotes) {
      vfxV21.motes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 20,
        vy: -12 - Math.random() * 24,
        r: 1.3 + Math.random() * 2.1,
        fase: Math.random() * 6.28
      });
    }
    if (vfxV21.motes.length > alvoMotes) vfxV21.motes.length = alvoMotes;
    for (const m of vfxV21.motes) {
      m.fase += dt * 2.2;
      m.x += (m.vx + Math.sin(m.fase) * 14) * dt;
      m.y += m.vy * dt;
      if (m.y < -12) { m.y = H + 12; m.x = Math.random() * W; }
      if (m.x < -12) m.x = W + 12;
      if (m.x > W + 12) m.x = -12;
    }
  }
  // Detecta sinergia ativa entre skills ligadas para cor do halo
  vfxV21.auraSinergiaCor = null;
  if (typeof especiaisLigados !== 'undefined' && especiaisLigados.length >= 2 && typeof fichaSkill === 'function') {
    const contagem = {};
    for (const sid of especiaisLigados) {
      const f = fichaSkill(sid);
      if (!f || !Array.isArray(f.etiquetas)) continue;
      for (const et of f.etiquetas) {
        contagem[et] = (contagem[et] || 0) + 1;
        if (contagem[et] >= 2) { vfxV21.auraSinergiaCor = f.cor || '#fde047'; break; }
      }
      if (vfxV21.auraSinergiaCor) break;
    }
  }
}

// Arte dedicada para os 4 novos inimigos e os 4 Chefes (Gorg, Morwen, Cavaleiro, Vharok)
function desenharDetalhesNovoInimigo(e, r, fase) {
  const t = typeof tempo === 'number' ? tempo : 0;
  if (e.tipo === 'gorg') {
    // v26.2 Gorg, o Troll da Clareira: silhueta musculosa com ombros largos, couraça, presas e clava reforçada
    const passo = Math.sin(fase * 0.7) * r * 0.14;
    // Pernas macicas
    ctx.fillStyle = '#0f3f21';
    ctx.beginPath(); ctx.ellipse(-r * 0.42 + passo, r * 0.88, r * 0.30, r * 0.22, 0, 0, Math.PI * 2);
    ctx.ellipse(r * 0.42 - passo, r * 0.88, r * 0.30, r * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    // Clava gigante com faixa de ferro e espinhos
    ctx.save(); ctx.translate(r * 0.82, -r * 0.08); ctx.rotate(0.42 + Math.sin(t * 4.2) * 0.26);
    ctx.fillStyle = '#5c2d0e'; ctx.strokeStyle = '#2b1204'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-6, r * 0.56); ctx.lineTo(-10, -r * 0.78); ctx.lineTo(13, -r * 0.86); ctx.lineTo(7, r * 0.56); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#475569'; ctx.fillRect(-10, -r * 0.62, 22, r * 0.16);
    ctx.fillStyle = '#e2e8f0';
    for (const sy of [-0.74, -0.46, -0.2]) { ctx.beginPath(); ctx.moveTo(10, r * sy); ctx.lineTo(20, r * (sy - 0.08)); ctx.lineTo(9, r * (sy + 0.12)); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    // Ombros largos e tronco trapezoidal (silhueta de chefe, nao bola!)
    ctx.fillStyle = '#166534'; ctx.strokeStyle = '#052e16'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-r * 0.96, -r * 0.12); ctx.quadraticCurveTo(-r * 0.86, -r * 0.72, 0, -r * 0.76);
    ctx.quadraticCurveTo(r * 0.86, -r * 0.72, r * 0.96, -r * 0.12);
    ctx.quadraticCurveTo(r * 0.82, r * 0.68, 0, r * 0.78);
    ctx.quadraticCurveTo(-r * 0.82, r * 0.68, -r * 0.96, -r * 0.12);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Peito musgoso mais claro + ombreira de couro e espinhos
    ctx.fillStyle = '#15803d';
    ctx.beginPath(); ctx.ellipse(0, -r * 0.14, r * 0.62, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#713f12'; ctx.strokeStyle = '#451a03'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(-r * 0.68, -r * 0.38, r * 0.34, r * 0.22, -0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = r * 0.18;
    ctx.beginPath(); ctx.moveTo(-r * 0.62, -r * 0.42); ctx.lineTo(r * 0.62, r * 0.42); ctx.stroke();
    // Cinto com fivela de ferro
    ctx.fillStyle = '#451a03'; ctx.fillRect(-r * 0.68, r * 0.36, r * 1.36, r * 0.2);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(-r * 0.16, r * 0.34, r * 0.32, r * 0.24);
    // Sobrancelha pesada + olhos em brasa + mandibula com presas
    ctx.fillStyle = '#052e16'; ctx.fillRect(-r * 0.46, -r * 0.36, r * 0.92, r * 0.14);
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(-r * 0.24, -r * 0.18, r * 0.10, 0, Math.PI * 2); ctx.arc(r * 0.24, -r * 0.18, r * 0.10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c1917';
    ctx.beginPath(); ctx.arc(-r * 0.24, -r * 0.18, r * 0.045, 0, Math.PI * 2); ctx.arc(r * 0.24, -r * 0.18, r * 0.045, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#451a03'; ctx.lineWidth = 1.6;
    for (const ld of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(ld * r * 0.32, r * 0.28); ctx.lineTo(ld * r * 0.44, -r * 0.04); ctx.lineTo(ld * r * 0.16, r * 0.24); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    return true;
  }
  if (e.tipo === 'bruxa') {
    // Morwen, a Bruxa da Névoa: manto violeta flutuante, chapéu pontudo com lua crescente e grimório orbitando
    const flut = Math.sin(t * 4.2) * 4;
    ctx.save(); ctx.translate(0, flut);
    // Manto esvoaçante em pontas
    ctx.fillStyle = '#312e81'; ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, -r * 0.8); ctx.quadraticCurveTo(r * 0.95, 0, r * 0.82, r * 0.95);
    ctx.lineTo(r * 0.3, r * 0.72); ctx.lineTo(0, r * 1.05); ctx.lineTo(-r * 0.3, r * 0.72);
    ctx.lineTo(-r * 0.82, r * 0.95); ctx.quadraticCurveTo(-r * 0.95, 0, 0, -r * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Rosto sombreado + olhos ciano brilhantes
    ctx.fillStyle = '#1e1b4b'; ctx.beginPath(); ctx.arc(0, -r * 0.34, r * 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#67e8f9';
    ctx.beginPath(); ctx.arc(-r * 0.16, -r * 0.34, r * 0.09, 0, Math.PI * 2); ctx.arc(r * 0.16, -r * 0.34, r * 0.09, 0, Math.PI * 2); ctx.fill();
    // Chapéu pontudo com crescente dourada
    ctx.fillStyle = '#4c1d95'; ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, -r * 0.66, r * 1.15, r * 0.28, -0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r * 0.65, -r * 0.7); ctx.quadraticCurveTo(-r * 0.1, -r * 1.95, r * 0.72, -r * 1.62);
    ctx.quadraticCurveTo(r * 0.28, -r * 1.05, r * 0.62, -r * 0.7); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(0, -r * 1.02, r * 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4c1d95'; ctx.beginPath(); ctx.arc(r * 0.06, -r * 1.04, r * 0.12, 0, Math.PI * 2); ctx.fill();
    // Orbe espectral orbitando ao lado
    const ox = Math.cos(t * 3.5) * r * 1.15, oy = Math.sin(t * 3.5) * r * 0.45;
    ctx.fillStyle = 'rgba(192,132,252,.4)'; ctx.beginPath(); ctx.arc(ox, oy, r * 0.34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e879f9'; ctx.beginPath(); ctx.arc(ox, oy, r * 0.18, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return true;
  }
  if (e.tipo === 'cavaleiro') {
    // O Cavaleiro Sem Cabeça: armadura de aço, capa carmesim, escudo e abóbora flamejante flutuando
    // Capa carmesim esvoaçante atrás
    ctx.fillStyle = '#991b1b'; ctx.strokeStyle = '#450a0a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-r * 0.75, -r * 0.45); ctx.quadraticCurveTo(-r * 1.15, r * 0.35, -r * 0.85, r * 1.05);
    ctx.lineTo(r * 0.85, r * 1.05); ctx.quadraticCurveTo(r * 1.15, r * 0.35, r * 0.75, -r * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Peitoral metálico + ombreiras
    ctx.fillStyle = '#334155'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-r * 0.68, -r * 0.45, r * 1.36, r * 1.25, 10) : ctx.rect(-r * 0.68, -r * 0.45, r * 1.36, r * 1.25);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.beginPath(); ctx.arc(-r * 0.72, -r * 0.3, r * 0.32, Math.PI, 0); ctx.arc(r * 0.72, -r * 0.3, r * 0.32, Math.PI, 0); ctx.fill();
    // Escudo heráldico + lâmina espectral
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-r * 1.05, -r * 0.15); ctx.lineTo(-r * 0.55, -r * 0.15); ctx.lineTo(-r * 0.55, r * 0.45); ctx.lineTo(-r * 0.8, r * 0.72); ctx.lineTo(-r * 1.05, r * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(r * 0.85, r * 0.25); ctx.lineTo(r * 1.35, -r * 0.85); ctx.stroke();
    // Abóbora flamejante flutuando acima da gola!
    const fy = -r * 0.92 + Math.sin(t * 7) * 3.5;
    ctx.fillStyle = 'rgba(251,146,60,.35)'; ctx.beginPath(); ctx.arc(0, fy, r * 0.56, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ea580c'; ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, fy, r * 0.44, r * 0.38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.moveTo(-r * 0.2, fy - r * 0.08); ctx.lineTo(-r * 0.06, fy - r * 0.14); ctx.lineTo(-r * 0.08, fy + r * 0.02); ctx.closePath();
    ctx.moveTo(r * 0.2, fy - r * 0.08); ctx.lineTo(r * 0.06, fy - r * 0.14); ctx.lineTo(r * 0.08, fy + r * 0.02); ctx.closePath(); ctx.fill();
    return true;
  }
  if (e.tipo === 'vharok') {
    // Vharok, o Dragão das Cinzas: asas enormes batendo, chifres obsidiana, fendas de magma no peito
    const furia = e.vida < e.vidaMax * 0.5;
    const batida = Math.sin(t * (furia ? 11 : 7)) * 0.42;
    // Asas enormes de dragão nos dois lados
    for (const lado of [-1, 1]) {
      ctx.save(); ctx.scale(lado, 1); ctx.rotate(-batida);
      ctx.fillStyle = furia ? '#991b1b' : '#450a0a'; ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(r * 0.35, -r * 0.2);
      ctx.quadraticCurveTo(r * 1.45, -r * 1.25, r * 2.15, -r * 0.35);
      ctx.quadraticCurveTo(r * 1.55, r * 0.15, r * 1.45, r * 0.65);
      ctx.quadraticCurveTo(r * 0.95, r * 0.35, r * 0.45, r * 0.55);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Nervuras da asa
      ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(r * 0.45, -r * 0.1); ctx.lineTo(r * 1.9, -r * 0.32);
      ctx.moveTo(r * 0.45, 0); ctx.lineTo(r * 1.4, r * 0.45); ctx.stroke();
      ctx.restore();
    }
    // Corpo escamoso carmesim-obsidiana
    ctx.fillStyle = '#5c1010'; ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, r * 0.05, r * 0.92, r * 0.95, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Chifres curvos de obsidiana
    ctx.fillStyle = '#292524';
    for (const lado of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(lado * r * 0.35, -r * 0.72); ctx.quadraticCurveTo(lado * r * 0.95, -r * 1.45, lado * r * 0.75, -r * 1.65);
      ctx.quadraticCurveTo(lado * r * 0.5, -r * 1.2, lado * r * 0.16, -r * 0.8); ctx.closePath(); ctx.fill();
    }
    // Peito com rachaduras de magma pulsante
    const pul = 0.65 + 0.35 * Math.sin(t * 8);
    ctx.strokeStyle = 'rgba(251,191,36,' + pul + ')'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, -r * 0.1); ctx.lineTo(-r * 0.25, r * 0.35); ctx.lineTo(0, r * 0.65); ctx.lineTo(r * 0.25, r * 0.35); ctx.closePath(); ctx.stroke();
    // Olhos dracônicos dourados + fenda de fogo na boca
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.ellipse(-r * 0.32, -r * 0.3, r * 0.15, r * 0.1, 0.3, 0, Math.PI * 2);
    ctx.ellipse(r * 0.32, -r * 0.3, r * 0.15, r * 0.1, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(-r * 0.33, -r * 0.37, 2.5, r * 0.14); ctx.fillRect(r * 0.31, -r * 0.37, 2.5, r * 0.14);
    ctx.fillStyle = furia ? '#fef08a' : '#fb923c';
    ctx.beginPath(); ctx.ellipse(0, r * 0.15, r * 0.34, r * 0.12 * pul, 0, 0, Math.PI * 2); ctx.fill();
    return true;
  }
  if (e.tipo === 'esqueleto') {
    // Crânio + fenda nasal + arco tenso apontando para o jogador
    ctx.fillStyle = '#f5f5f4';
    ctx.beginPath(); ctx.arc(0, -r * 0.22, r * 0.62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c1917';
    ctx.beginPath(); ctx.arc(-r * 0.22, -r * 0.25, r * 0.16, 0, Math.PI * 2);
    ctx.arc(r * 0.22, -r * 0.25, r * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(-r * 0.22, -r * 0.25, r * 0.06, 0, Math.PI * 2);
    ctx.arc(r * 0.22, -r * 0.25, r * 0.06, 0, Math.PI * 2); ctx.fill();
    // Costelas
    ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 1.8;
    for (const dy of [0.22, 0.44, 0.66]) {
      ctx.beginPath(); ctx.moveTo(-r * 0.42, r * dy); ctx.lineTo(r * 0.42, r * dy); ctx.stroke();
    }
    // Arco de osso na lateral
    const ang = (typeof jogador !== 'undefined' && jogador) ? Math.atan2(jogador.y - e.y, jogador.x - e.x) : 0;
    ctx.save(); ctx.rotate(ang);
    ctx.strokeStyle = '#a8a29e'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(r * 0.5, 0, r * 0.65, -1.1, 1.1); ctx.stroke();
    ctx.strokeStyle = '#e7e5e4'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(r * 0.78, -r * 0.56); ctx.lineTo(r * 0.78, r * 0.56); ctx.stroke();
    ctx.restore();
    return true;
  }
  if (e.tipo === 'golem' || e.tipo === 'miniGolem') {
    // Corpo poligonal de rocha com rachaduras brilhantes e núcleo rúnico
    const pulso = 0.7 + 0.3 * Math.sin(t * 5 + e.x);
    ctx.fillStyle = '#57534e';
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, -r * 0.85);
    ctx.lineTo(r * 0.65, -r * 0.9);
    ctx.lineTo(r * 1.05, -r * 0.1);
    ctx.lineTo(r * 0.82, r * 0.88);
    ctx.lineTo(-r * 0.85, r * 0.82);
    ctx.lineTo(-r * 1.05, -r * 0.12);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Rachaduras luminosas
    ctx.strokeStyle = e.tipo === 'golem' ? 'rgba(251,146,60,' + pulso + ')' : 'rgba(56,189,248,' + pulso + ')';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r * 0.45); ctx.lineTo(0, 0); ctx.lineTo(r * 0.55, -r * 0.3);
    ctx.moveTo(0, 0); ctx.lineTo(-r * 0.2, r * 0.55); ctx.stroke();
    // Núcleo brilhante
    ctx.fillStyle = e.tipo === 'golem' ? '#fb923c' : '#38bdf8';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.24 * pulso, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff7ed';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.1, 0, Math.PI * 2); ctx.fill();
    return true;
  }
  if (e.tipo === 'assassino') {
    // Capuz sombrio pontudo + adagas duplas violetas + aura de dash
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.35); ctx.lineTo(r * 0.9, -r * 0.35); ctx.lineTo(-r * 0.9, -r * 0.35);
    ctx.closePath(); ctx.fill();
    // Adagas brilhantes nos dois lados
    const bal = Math.sin(fase * 1.6) * 0.35;
    ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (const lado of [-1, 1]) {
      ctx.save(); ctx.translate(lado * r * 0.85, r * 0.15); ctx.rotate(lado * (0.5 + bal));
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(lado * r * 0.72, -r * 0.35); ctx.stroke();
      ctx.restore();
    }
    if ((e.dashTimer || 9) < 0.7) {
      ctx.strokeStyle = 'rgba(232,121,249,.75)'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(0, 0, r * 1.28, 0, Math.PI * 2); ctx.stroke();
    }
    return false;
  }
  if (e.tipo === 'necromante') {
    // Cajado com orbe roxo flutuante e aura de invocação
    const flut = Math.sin(t * 6 + e.y) * 3;
    ctx.strokeStyle = '#4c1d95'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(r * 0.95, r * 0.9); ctx.lineTo(r * 1.05, -r * 1.25); ctx.stroke();
    ctx.fillStyle = 'rgba(192,132,252,.38)';
    ctx.beginPath(); ctx.arc(r * 1.05, -r * 1.35 + flut, r * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e879f9';
    ctx.beginPath(); ctx.arc(r * 1.05, -r * 1.35 + flut, r * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(r * 1.0, -r * 1.4 + flut, r * 0.08, 0, Math.PI * 2); ctx.fill();
    return false;
  }
  return false;
}

// Halos próprios para os 6 afixos aleatórios de chefes
function desenharAfixosChefe(e, x, y) {
  if (!e || !Array.isArray(e.afixos) || !e.afixos.length) return;
  const t = typeof tempo === 'number' ? tempo : 0;
  const r = (e.raio || 34) + 12;
  ctx.save();
  ctx.translate(x, y);
  for (const af of e.afixos) {
    const id = typeof af === 'string' ? af : af.id;
    if (id === 'escudado') {
      ctx.strokeStyle = 'rgba(125,211,252,.78)'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = t * 1.4 + i * Math.PI / 3;
        const px = Math.cos(a) * (r + 5), py = Math.sin(a) * (r + 5);
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.stroke();
    } else if (id === 'veloz') {
      ctx.strokeStyle = 'rgba(110,231,183,.72)'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const a = t * 5 + i * 2.1;
        ctx.beginPath(); ctx.arc(0, 0, r + 2 + i * 3, a, a + 0.85); ctx.stroke();
      }
    } else if (id === 'invocador') {
      ctx.strokeStyle = 'rgba(192,132,252,.72)'; ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 5]); ctx.lineDashOffset = -t * 24;
      ctx.beginPath(); ctx.ellipse(0, r * 0.45, r * 1.15, r * 0.36, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    } else if (id === 'explosivo') {
      const p = 0.55 + 0.45 * Math.sin(t * 9);
      ctx.strokeStyle = 'rgba(251,146,60,' + p + ')'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, r + p * 6, 0, Math.PI * 2); ctx.stroke();
    } else if (id === 'vampirico') {
      ctx.fillStyle = '#fb7185';
      for (let i = 0; i < 4; i++) {
        const a = -t * 3.2 + i * Math.PI / 2;
        ctx.beginPath(); ctx.arc(Math.cos(a) * (r + 4), Math.sin(a) * (r + 4), 3.6, 0, Math.PI * 2); ctx.fill();
      }
    } else if (id === 'teletransportador') {
      const fase = Math.sin(t * 8) * 6;
      ctx.strokeStyle = 'rgba(226,232,240,.55)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(fase, 0, r, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.restore();
}

// Desenho no chão (antes dos monstros e herói): telegrafia + pós-imagens + aura de sinergia
function desenharEfeitosFundoV21(camX, camY) {
  const t = typeof tempo === 'number' ? tempo : 0;
  for (const tg of vfxV21.telegrafos) {
    const p = Math.min(1, tg.decorrido / tg.duracao);
    const tx = tg.x - camX, ty = tg.y - camY;
    ctx.save();
    ctx.fillStyle = 'rgba(239,68,68,' + (0.08 + p * 0.24) + ')';
    ctx.beginPath(); ctx.arc(tx, ty, tg.raio * p, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = tg.cor;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(tx, ty, tg.raio, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
  for (const g of vfxV21.ghosts) {
    const a = Math.max(0, g.vida / g.vidaMax) * 0.42;
    const gx = g.x - camX, gy = g.y - camY;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = g.cor;
    ctx.beginPath();
    ctx.moveTo(gx, gy - 22); ctx.lineTo(gx + 14, gy + 18); ctx.lineTo(gx - 14, gy + 18);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(gx, gy - 12, 8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Aura rúnica discreta ao redor do arqueiro APENAS quando há skill + sinergia ativa
  if (vfxV21.auraSinergiaCor && typeof algumaSkillLigada === 'function' && algumaSkillLigada() && typeof jogador !== 'undefined' && jogador && (typeof invisivel === 'undefined' || invisivel <= 0)) {
    const px = jogador.x - camX, py = jogador.y - camY;
    ctx.save();
    ctx.translate(px, py + 20);
    ctx.strokeStyle = vfxV21.auraSinergiaCor;
    ctx.globalAlpha = 0.34 + 0.14 * Math.sin(t * 5);
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 8]);
    ctx.lineDashOffset = -t * 20;
    ctx.beginPath(); ctx.ellipse(0, 0, 32, 11, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
}

// Slashes/faíscas direcionais nos impactos (acima dos inimigos)
function desenharEfeitosFrenteV21(camX, camY) {
  for (const s of vfxV21.slashes) {
    const p = 1 - s.vida / s.vidaMax;
    const alpha = Math.max(0, 1 - p);
    const sx = s.x - camX, sy = s.y - camY;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(s.ang);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = s.cor;
    ctx.lineCap = 'round';
    ctx.lineWidth = s.critico ? 3.8 * (1 - p * 0.5) : 2.4 * (1 - p * 0.5);
    const comp = s.raio * (0.55 + p * 0.75);
    ctx.beginPath(); ctx.moveTo(-comp * 0.6, 0); ctx.lineTo(comp, 0); ctx.stroke();
    if (s.critico) {
      ctx.beginPath(); ctx.moveTo(0, -comp * 0.55); ctx.lineTo(0, comp * 0.55); ctx.stroke();
      ctx.strokeStyle = '#fffbeb'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, comp * 0.5, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
}

// Chão 2.5D limpo e orgânico: tufos discretos de relva/pedrinhas estáveis no mundo (sem manchas estranhas)
function desenharProfundidadeTerrenoV21(camX, camY) {
  if (typeof W !== 'number' || typeof H !== 'number' || W <= 0 || H <= 0) return;
  const cap = typeof capitulo === 'number' ? capitulo : 1;
  const passo = 240;
  const z = zoom || 1;
  const x0 = Math.floor(camX / passo) - 1, y0 = Math.floor(camY / passo) - 1;
  const x1 = Math.ceil((camX + W / z) / passo) + 1;
  const y1 = Math.ceil((camY + H / z) / passo) + 1;
  const corRelva = cap === 4 ? 'rgba(251,146,60,.16)' : cap === 3 ? 'rgba(214,211,209,.14)' : cap === 2 ? 'rgba(125,211,252,.14)' : 'rgba(74,222,128,.16)';
  ctx.save();
  ctx.strokeStyle = corRelva;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  for (let gx = x0; gx <= x1; gx++) {
    for (let gy = y0; gy <= y1; gy++) {
      const h = Math.abs(Math.sin(gx * 127.1 + gy * 311.7) * 43758.5453) % 1;
      if (h < 0.45) continue;
      const h2 = Math.abs(Math.sin(gx * 269.5 + gy * 183.3) * 19283.23) % 1;
      const wx = gx * passo + h * 180 - camX;
      const wy = gy * passo + h2 * 180 - camY;
      if (cap === 3 || cap === 4) {
        // Pequena rachadura fina no piso de pedra/cinzas
        ctx.beginPath();
        ctx.moveTo(wx - 9, wy + 2); ctx.lineTo(wx, wy - 2); ctx.lineTo(wx + 8, wy + 3);
        ctx.stroke();
      } else {
        // Pequeno tufo de relva em V suave (3 hastes curtas, leitura limpa)
        ctx.beginPath();
        ctx.moveTo(wx, wy); ctx.lineTo(wx - 4, wy - 7);
        ctx.moveTo(wx, wy); ctx.lineTo(wx + 1, wy - 9);
        ctx.moveTo(wx, wy); ctx.lineTo(wx + 5, wy - 6);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

let cacheTopoAtm = { chave: '', grad: null, h: 0 };
// Clima atmosférico leve por capítulo + profundidade de horizonte 2.5D + banner limpo no topo
function desenharAtmosferaV21(camX, camY) {
  const cap = typeof capitulo === 'number' ? capitulo : 1;
  // Horizonte superior sutil com profundidade atmosférica em cache (sem recriar gradiente/frame)
  if (typeof W === 'number' && typeof H === 'number' && W > 0 && H > 0) {
    const hTopo = Math.min(130, H * 0.2);
    const chaveTopo = cap + 'x' + Math.round(hTopo);
    if (cacheTopoAtm.chave !== chaveTopo) {
      const g = ctx.createLinearGradient(0, 0, 0, hTopo);
      g.addColorStop(0, cap === 4 ? 'rgba(28,8,6,0.52)' : cap === 3 ? 'rgba(14,18,28,0.48)' : 'rgba(4,12,18,0.52)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      cacheTopoAtm = { chave: chaveTopo, grad: g, h: hTopo };
    }
    ctx.fillStyle = cacheTopoAtm.grad;
    ctx.fillRect(0, 0, W, cacheTopoAtm.h);
    // Silhueta distante em paralaxe suave indexada no mundo (zero salto ao caminhar)
    const passoCol = 70;
    const baseMundo = (camX || 0) * 0.12;
    const col0 = Math.floor(baseMundo / passoCol) - 2;
    const col1 = col0 + Math.ceil(W / passoCol) + 4;
    ctx.fillStyle = cap === 4 ? 'rgba(32,10,8,0.30)' : 'rgba(5,16,14,0.32)';
    ctx.beginPath();
    ctx.moveTo(-passoCol, 0);
    for (let col = col0; col <= col1; col++) {
      const sx = col * passoCol - baseMundo;
      const alt = 20 + Math.abs(Math.sin(col * 1.13)) * 20;
      ctx.lineTo(sx + 35, alt);
      ctx.lineTo(sx + passoCol, 8);
    }
    ctx.lineTo(W + passoCol, 0);
    ctx.closePath();
    ctx.fill();
  }
  if (typeof conforto === 'undefined' || conforto < 1) {
    const corMote = cap === 4 ? 'rgba(251,146,60,' : cap === 3 ? 'rgba(214,211,209,' : cap === 2 ? 'rgba(125,211,252,' : 'rgba(253,224,71,';
    for (const m of vfxV21.motes) {
      const a = 0.16 + 0.24 * Math.abs(Math.sin(m.fase));
      ctx.fillStyle = corMote + a.toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Banner discreto no topo com quebra automatica em ate 2 linhas (nunca trunca a frase no meio!)
  if (vfxV21.banner && vfxV21.banner.vida > 0) {
    const b = vfxV21.banner;
    const entrada = Math.min(1, (b.vidaMax - b.vida) / 0.22);
    const saida = Math.min(1, b.vida / 0.35);
    const alpha = Math.min(entrada, saida);
    const by = Math.max(58, Math.min(96, H * 0.115)) - (1 - entrada) * 10;
    ctx.save();
    ctx.globalAlpha = alpha;
    const tamFonte = W < 480 ? 11.5 : 13.5;
    ctx.font = '700 ' + tamFonte + 'px "Plus Jakarta Sans",system-ui,sans-serif';
    const maxLarg = Math.min(540, W - 44);
    const palavras = String(b.texto || '').split(/\s+/);
    const linhas = [];
    let linha = '';
    for (const pal of palavras) {
      const teste = linha ? linha + ' ' + pal : pal;
      if (ctx.measureText(teste).width <= maxLarg || !linha) linha = teste;
      else { linhas.push(linha); linha = pal; if (linhas.length >= 2) break; }
    }
    if (linha && linhas.length < 2) linhas.push(linha);
    const largReal = Math.max(...linhas.map(l => ctx.measureText(l).width));
    const bw = Math.min(W - 24, largReal + 30);
    const altLinha = tamFonte + 5;
    const bh = linhas.length > 1 ? altLinha * 2 + 14 : 30;
    const bx = (W - bw) / 2;
    ctx.fillStyle = 'rgba(8,18,14,0.88)';
    ctx.strokeStyle = b.cor;
    ctx.lineWidth = 1.4;
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(bx, by - bh / 2, bw, bh, 14); ctx.fill(); ctx.stroke(); }
    else { ctx.fillRect(bx, by - bh / 2, bw, bh); ctx.strokeRect(bx, by - bh / 2, bw, bh); }
    ctx.fillStyle = b.cor;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (linhas.length === 1) ctx.fillText(linhas[0], W / 2, by + 0.5, bw - 16);
    else {
      ctx.fillText(linhas[0], W / 2, by - altLinha * 0.48, bw - 16);
      ctx.fillText(linhas[1], W / 2, by + altLinha * 0.52, bw - 16);
    }
    ctx.restore();
  }
}

if (typeof globalThis !== 'undefined') {
  globalThis.vfxV21 = vfxV21;
  globalThis.SPRITES_CC0_MAPA = SPRITES_CC0_MAPA;
  globalThis.desenharSpriteCC0 = desenharSpriteCC0;
  globalThis.reiniciarEfeitosV21 = reiniciarEfeitosV21;
  globalThis.mostrarBannerV21 = mostrarBannerV21;
  globalThis.registrarGhostRolar = registrarGhostRolar;
  globalThis.registrarImpactoVisual = registrarImpactoVisual;
  globalThis.registrarTelegrafo = registrarTelegrafo;
  globalThis.atualizarEfeitosV21 = atualizarEfeitosV21;
  globalThis.desenharDetalhesNovoInimigo = desenharDetalhesNovoInimigo;
  globalThis.desenharAfixosChefe = desenharAfixosChefe;
  globalThis.desenharProfundidadeTerrenoV21 = desenharProfundidadeTerrenoV21;
  globalThis.desenharEfeitosFundoV21 = desenharEfeitosFundoV21;
  globalThis.desenharEfeitosFrenteV21 = desenharEfeitosFrenteV21;
  globalThis.desenharAtmosferaV21 = desenharAtmosferaV21;
}
