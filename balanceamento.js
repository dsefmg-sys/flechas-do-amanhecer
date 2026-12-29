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
  labirinto: {
    vidaMuroBase: 48,
    vidaMuroPorCap: 14,
    chanceFerro: 0.17,
    chanceOrbe: 0.20,
    chanceOuro: 0.08,
    chanceVida: 0.03,
    chanceEquip: 0.055
  },
  equipamentos: {
    raridades: [
      { id: 0, nome: 'Básico',    cor: '#94a3b8' },
      { id: 1, nome: 'Comum',     cor: '#86efac' },
      { id: 2, nome: 'Raro',      cor: '#38bdf8' },
      { id: 3, nome: 'Épico',     cor: '#c084fc' },
      { id: 4, nome: 'Lendário',  cor: '#facc15' }
    ],
    slots: {
      arco:     [null, { nome: 'Arco Recurvo',   dano: 4,  cad: 0.95 }, { nome: 'Arco Élfico',    dano: 10, cad: 0.89 }, { nome: 'Arco Dourado',    dano: 19, cad: 0.83 }, { nome: 'Arco Solar',      dano: 32, cad: 0.77 }],
      elmo:     [null, { nome: 'Capuz de Couro', vida: 14, crit: 0.03 }, { nome: 'Elmo de Ferro',  vida: 32, crit: 0.06 }, { nome: 'Elmo Dourado',    vida: 56, crit: 0.10 }, { nome: 'Coroa Dracônica', vida: 90, crit: 0.15 }],
      armadura: [null, { nome: 'Colete Couro',   vida: 20, red: 0.06 },  { nome: 'Peitoral Aço',   vida: 44, red: 0.12 },  { nome: 'Armadura Real',   vida: 78, red: 0.19 },  { nome: 'Couraça Solar',   vida: 125, red: 0.26 }],
      capa:     [null, { nome: 'Manto Verde',    vel: 10,  rol: 0.12 },  { nome: 'Capa Real',      vel: 22,  rol: 0.24 },  { nome: 'Capa Carmesim',   vel: 36,  rol: 0.36 },  { nome: 'Manto Estelar',   vel: 52,  rol: 0.50 }],
      botas:    [null, { nome: 'Botas de Couro', vel: 12,  ima: 28 },    { nome: 'Grevas de Aço',  vel: 26,  ima: 62 },    { nome: 'Botas do Vento',  vel: 42,  ima: 100 },   { nome: 'Botas Aladas',    vel: 60,  ima: 150 }],
      amuleto:  [null, { nome: 'Amuleto Bronze', xp: 0.10, ouro: 0.10 }, { nome: 'Gema Esmeralda', xp: 0.22, ouro: 0.22 }, { nome: 'Orbe Ametista',   xp: 0.36, ouro: 0.36 }, { nome: 'Selo do Sol',     xp: 0.55, ouro: 0.55 }]
    }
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
    gorg:      { nome: '🧌 GORG, O TROLL',            raio: 46, vida: 5600,  vel: 62, dano: 26 },
    bruxa:     { nome: '🧙‍♀️ MORWEN, BRUXA DA NÉVOA',  raio: 36, vida: 5200,  vel: 78, dano: 24 },
    cavaleiro: { nome: '🎃 CAVALEIRO SEM CABEÇA',     raio: 40, vida: 7200,  vel: 74, dano: 32 },
    vharok:    { nome: '🐉 VHAROK, DRAGÃO DAS CINZAS', raio: 56, vida: 36000, vel: 88, dano: 42, vidaCap4: 52000, velCap4: 98, danoCap4: 52 }
  },
  chefeDefesa: {
    armaduraFase1: 0.35,      // reducao inicial de dano (chefe aguenta rajadas)
    armaduraFase2: 0.45,      // abaixo de 50% vida fica mais resistente
    dpsCapPctVidaPorSeg: 0.042, // limite suave por seg (~24s minimo de luta mesmo c/ build quebrada)
    excessoMult: 0.14,        // dano acima do limite ainda soma, mas amortecido
    transicaoInvulSeg: 0.85   // breve rugido invulneravel ao entrar na fase 2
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

function aplicarDefesaChefeBalanceada(chefe, danoBruto, tempoSeg) {
  if (!chefe || !chefe.chefe || !Number.isFinite(danoBruto) || danoBruto <= 0) return Number(danoBruto) || 0;
  const def = BALANCEAMENTO.chefeDefesa;
  const vMax = Math.max(1, Number(chefe.vidaMax) || 1);
  const t = Number.isFinite(tempoSeg) ? tempoSeg : 0;
  if (chefe.invulFase > 0 && t < chefe.invulFase) return 0;
  const fase2 = chefe.vida <= vMax * 0.5;
  const arm = fase2 ? def.armaduraFase2 : def.armaduraFase1;
  let d = danoBruto * (1 - arm);
  const jan = Math.floor(t);
  if (chefe.dpsJan !== jan) { chefe.dpsJan = jan; chefe.dpsUsado = 0; }
  const cap = vMax * def.dpsCapPctVidaPorSeg;
  const resto = Math.max(0, cap - (chefe.dpsUsado || 0));
  if (d > resto) {
    d = resto + (d - resto) * def.excessoMult;
  }
  chefe.dpsUsado = (chefe.dpsUsado || 0) + d;
  return d;
}

if (typeof globalThis !== 'undefined') {
  globalThis.BALANCEAMENTO = BALANCEAMENTO;
  globalThis.calcularDificuldadeBalanceada = calcularDificuldadeBalanceada;
  globalThis.xpProximoNivelBalanceado = xpProximoNivelBalanceado;
  globalThis.resumoBalanceamento = resumoBalanceamento;
  globalThis.aplicarDefesaChefeBalanceada = aplicarDefesaChefeBalanceada;
}
