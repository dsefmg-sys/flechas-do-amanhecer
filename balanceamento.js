// balanceamento.js — Fonte unica de verdade para numeros de combate, curva de 12 min e progressao.
// Rebalanceie aqui; nunca espalhe constantes soltas pelo loop do jogo.
'use strict';

const BALANCEAMENTO = {
  jogador: {
    vidaMax: 110,
    velocidade: 235,
    dano: 14,
    cadencia: 0.42,
    ima: 165,
    tempoRecargaRolar: 2.0,
    invencivelContato: 0.45
  },
  skills: {
    danoSemBasicoMult: 1.38,   // como o ataque basico desliga com skills ativas, skills compensam
    cdSemBasicoMult: 0.80      // ritmo 20% mais agil com skills ligadas
  },
  curva: {
    duracaoNoite: 720,
    intervaloInicio: 0.96,
    intervaloQueda: 0.68,
    duploInicioSeg: 55,
    duploMax: 0.88,
    escalaVidaPorMinuto: 0.30,
    escalaDanoInicio: 1.0,
    escalaDanoFim: 2.10
  },
  xp: {
    base: 8,
    linear: 5.5,
    expo: 1.65
  },
  perigos: {
    lava: 15,
    brasa: 13,
    acido: 11,
    espinho: 16,
    raioOrigemSegura: 280
  },
  frascos: {
    ima:    { max: 3, abatesPorCarga: 18, duracao: 5, cor: '#38bdf8', rotulo: 'Ímã',    mouse: 'ESQ', icone: 'crystal' },
    ataque: { max: 2, abatesPorCarga: 25, duracao: 5, cor: '#fb923c', rotulo: 'Ataque', mouse: 'MEIO', icone: 'fire' },
    vida:   { max: 3, abatesPorCarga: 30, curaPct: 0.40, cor: '#ef4444', rotulo: 'Vida', mouse: 'DIR', icone: 'heart' }
  },
  campanha: {
    vidaBase: 1.22,
    danoLinear: 0.18,
    danoPow: 0.04,
    danoExpo: 1.32,
    chefeBase: 1.24,
    ouroBase: 1.22
  },
  inimigos: {
    goblin:      { raio: 17, vida: 16,  vel: 76,  dano: 8  },
    morcego:     { raio: 13, vida: 8,   vel: 152, dano: 7  },
    lobo:        { raio: 16, vida: 52,  vel: 146, dano: 13 },
    esqueleto:   { raio: 17, vida: 46,  vel: 74,  dano: 11 },
    golem:       { raio: 28, vida: 300, vel: 42,  dano: 22 },
    miniGolem:   { raio: 15, vida: 90,  vel: 86,  dano: 12 },
    assassino:   { raio: 15, vida: 62,  vel: 142, dano: 16 },
    necromante:  { raio: 19, vida: 115, vel: 58,  dano: 13 },
    orc:         { raio: 26, vida: 215, vel: 48,  dano: 18 },
    xama:        { raio: 18, vida: 56,  vel: 62,  dano: 10 },
    barril:      { raio: 16, vida: 20,  vel: 114, dano: 28 },
    dragaozinho: { raio: 22, vida: 145, vel: 94,  dano: 17 },
    aranha:      { raio: 18, vida: 40,  vel: 134, dano: 11 }
  },
  chefes: {
    gorg:      { nome: '🧌 GORG, O TROLL',            raio: 44, vida: 3100,  vel: 58, dano: 22 },
    bruxa:     { nome: '🧙‍♀️ MORWEN, BRUXA DA NÉVOA',  raio: 34, vida: 2900,  vel: 76, dano: 20 },
    cavaleiro: { nome: '🎃 CAVALEIRO SEM CABEÇA',     raio: 38, vida: 4100,  vel: 70, dano: 28 },
    vharok:    { nome: '🐉 VHAROK, DRAGÃO DAS CINZAS', raio: 54, vida: 12000, vel: 84, dano: 36, vidaCap4: 17500, velCap4: 94, danoCap4: 44 }
  }
};

function calcularDificuldadeBalanceada(tSeg, durSeg, diretorFator, camp, ameaca) {
  const c = BALANCEAMENTO.curva;
  const dur = durSeg || c.duracaoNoite;
  const t = Math.min(dur, Math.max(0, Number(tSeg) || 0));
  const dir = (Number.isFinite(diretorFator) && diretorFator > 0) ? diretorFator : 1;
  const mCamp = camp || { vida: 1, dano: 1, intervalo: 1 };
  const mAm = ameaca || { vida: 1, dano: 1, ouro: 1 };
  const frac = t / dur;
  return {
    intervalo: (c.intervaloInicio - frac * c.intervaloQueda) / dir * mCamp.intervalo,
    duplo: Math.max(0, (t - c.duploInicioSeg) / Math.max(1, dur - c.duploInicioSeg)) * c.duploMax,
    escalaVida: (1 + (t / 60) * c.escalaVidaPorMinuto) * dir * mCamp.vida * mAm.vida,
    escalaDano: (c.escalaDanoInicio + frac * (c.escalaDanoFim - c.escalaDanoInicio)) * dir * mCamp.dano * mAm.dano
  };
}

function xpProximoNivelBalanceado(nivel) {
  const nv = Math.max(1, Number(nivel) || 1);
  return Math.floor(BALANCEAMENTO.xp.base + nv * BALANCEAMENTO.xp.linear + Math.pow(nv, BALANCEAMENTO.xp.expo));
}

function resumoBalanceamento(noite) {
  const n = Math.max(1, Math.floor(Number(noite) || 1));
  const e = n - 1;
  const mVida = Math.pow(BALANCEAMENTO.campanha.vidaBase, e);
  const mDano = 1 + e * BALANCEAMENTO.campanha.danoLinear + Math.pow(e, BALANCEAMENTO.campanha.danoExpo) * BALANCEAMENTO.campanha.danoPow;
  const dpsBasico = +(BALANCEAMENTO.jogador.dano / BALANCEAMENTO.jogador.cadencia).toFixed(1);
  const marcos = [0, 120, 240, 360, 480, 600, 720].map(t => {
    const d = calcularDificuldadeBalanceada(t, BALANCEAMENTO.curva.duracaoNoite, 1, { vida: mVida, dano: mDano, intervalo: 1 }, { vida: 1, dano: 1, ouro: 1 });
    const hpGoblin = Math.round(BALANCEAMENTO.inimigos.goblin.vida * d.escalaVida);
    const ttkGoblin = +(hpGoblin / dpsBasico).toFixed(2);
    return { t, hpGoblin, danoGoblin: Math.round(BALANCEAMENTO.inimigos.goblin.dano * d.escalaDano), ttkGoblin, intervalo: +d.intervalo.toFixed(2) };
  });
  return { noite: n, dpsBasico, skillMultSemBasico: BALANCEAMENTO.skills.danoSemBasicoMult, marcos };
}

if (typeof globalThis !== 'undefined') {
  globalThis.BALANCEAMENTO = BALANCEAMENTO;
  globalThis.calcularDificuldadeBalanceada = calcularDificuldadeBalanceada;
  globalThis.xpProximoNivelBalanceado = xpProximoNivelBalanceado;
  globalThis.resumoBalanceamento = resumoBalanceamento;
}
