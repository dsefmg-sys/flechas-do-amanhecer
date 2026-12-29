// equipamentos.js — v25.9 Equipamentos uteis encontrados durante a partida que evoluem a aparencia do arqueiro.
// 6 slots (arco, elmo, armadura, capa, botas, amuleto) com niveis 0..4 (Basico -> Comum -> Raro -> Epico -> Lendario).
'use strict';

const SLOTS_EQUIP = ['arco', 'elmo', 'armadura', 'capa', 'botas', 'amuleto'];
const ICONES_EQUIP_SVG = {
  arco: 'bow',
  elmo: 'shield',
  armadura: 'shield',
  capa: 'spark',
  botas: 'sprint',
  amuleto: 'crystal'
};
const ROTULOS_EQUIP = {
  arco: 'Arco',
  elmo: 'Elmo',
  armadura: 'Armadura',
  capa: 'Capa',
  botas: 'Botas',
  amuleto: 'Amuleto'
};

let equipamentos = { arco: 0, elmo: 0, armadura: 0, capa: 0, botas: 0, amuleto: 0 };
let itensEquip = [];
let equipMundoTimer = 28;
let _equipAplicado = { dano: 0, vida: 0, vel: 0, ima: 0, crit: 0, rol: 0, cadMult: 1 };

function cfgEquip() {
  return (typeof BALANCEAMENTO !== 'undefined' && BALANCEAMENTO.equipamentos) ? BALANCEAMENTO.equipamentos : null;
}

function raridadeEquip(tier) {
  const cfg = cfgEquip();
  const r = cfg && cfg.raridades[tier];
  return r || { id: tier, nome: 'Básico', cor: '#94a3b8' };
}

function infoSlotTier(slot, tier) {
  const cfg = cfgEquip();
  if (!cfg || !cfg.slots[slot]) return null;
  return cfg.slots[slot][tier] || null;
}

function resetarEquipamentos() {
  for (const s of SLOTS_EQUIP) equipamentos[s] = 0;
  itensEquip.length = 0;
  equipMundoTimer = 26;
  _equipAplicado = { dano: 0, vida: 0, vel: 0, ima: 0, crit: 0, rol: 0, cadMult: 1 };
  atualizarHudEquip();
}

function bonusEquipamentos() {
  let dano = 0, vida = 0, vel = 0, ima = 0, crit = 0, rol = 0, red = 0, xp = 0, ouro = 0, cadMult = 1, poder = 0, equipados = 0;
  for (const s of SLOTS_EQUIP) {
    const t = Math.max(0, Math.min(4, Math.floor(equipamentos[s] || 0)));
    poder += t;
    if (t > 0) equipados++;
    const info = infoSlotTier(s, t);
    if (!info) continue;
    if (info.dano) dano += info.dano;
    if (info.vida) vida += info.vida;
    if (info.vel) vel += info.vel;
    if (info.ima) ima += info.ima;
    if (info.crit) crit += info.crit;
    if (info.rol) rol += info.rol;
    if (info.red) red += info.red;
    if (info.xp) xp += info.xp;
    if (info.ouro) ouro += info.ouro;
    if (info.cad) cadMult *= info.cad;
  }
  return { dano, vida, vel, ima, crit, rol, reducaoDano: Math.min(0.40, red), xpMult: 1 + xp, ouroMult: 1 + ouro, cadMult, poder, equipados };
}

function aplicarStatsEquipamentos(curarDiferenca) {
  if (typeof jogador === 'undefined' || !jogador) return;
  const b = bonusEquipamentos();
  const dDano = b.dano - _equipAplicado.dano;
  const dVida = b.vida - _equipAplicado.vida;
  const dVel = b.vel - _equipAplicado.vel;
  const dIma = b.ima - _equipAplicado.ima;
  const dCrit = b.crit - _equipAplicado.crit;
  const dRol = b.rol - _equipAplicado.rol;

  jogador.dano = Math.max(1, (jogador.dano || 14) + dDano);
  jogador.vidaMax = Math.max(20, (jogador.vidaMax || 110) + dVida);
  if (curarDiferenca && dVida > 0 && jogador.vida > 0) jogador.vida = Math.min(jogador.vidaMax, jogador.vida + dVida);
  jogador.velocidade = Math.max(100, (jogador.velocidade || 235) + dVel);
  jogador.ima = Math.max(80, (jogador.ima || 165) + dIma);
  jogador.tempoRecargaRolar = Math.max(0.85, (jogador.tempoRecargaRolar || 2.0) - dRol);
  if (typeof critBonus === 'number') critBonus = Math.max(0, critBonus + dCrit);

  _equipAplicado = { dano: b.dano, vida: b.vida, vel: b.vel, ima: b.ima, crit: b.crit, rol: b.rol, cadMult: b.cadMult };
  atualizarHudEquip();
}

function restaurarEquipamentos(salvo) {
  resetarEquipamentos();
  if (!salvo || typeof salvo !== 'object') return;
  for (const s of SLOTS_EQUIP) {
    const v = Math.floor(Number(salvo[s]) || 0);
    equipamentos[s] = Math.max(0, Math.min(4, v));
  }
  // Os atributos ja vieram salvos no jogador; sincronizamos o delta para nunca dobrar!
  const b = bonusEquipamentos();
  _equipAplicado = { dano: b.dano, vida: b.vida, vel: b.vel, ima: b.ima, crit: b.crit, rol: b.rol, cadMult: b.cadMult };
  atualizarHudEquip();
}

function resumoCurtoEquip(slot, tier) {
  const info = infoSlotTier(slot, tier);
  if (!info) return '';
  const p = [];
  if (info.dano) p.push('+' + info.dano + ' dano');
  if (info.cad) p.push('+' + Math.round((1 - info.cad) * 100) + '% vel. tiro');
  if (info.vida) p.push('+' + info.vida + ' vida');
  if (info.crit) p.push('+' + Math.round(info.crit * 100) + '% crít');
  if (info.red) p.push('-' + Math.round(info.red * 100) + '% dano recebido');
  if (info.vel) p.push('+' + info.vel + ' vel');
  if (info.rol) p.push('-' + info.rol.toFixed(2) + 's rolamento');
  if (info.ima) p.push('+' + info.ima + ' ímã');
  if (info.xp) p.push('+' + Math.round(info.xp * 100) + '% XP');
  if (info.ouro) p.push('+' + Math.round(info.ouro * 100) + '% ouro');
  return p.join(' · ');
}

function escolherTierDrop(origem) {
  const t = (typeof tempo === 'number') ? tempo : 0;
  const r = Math.random();
  if (origem === 'chefe') return t >= 480 ? 4 : (r < 0.55 ? 3 : 4);
  if (origem === 'elite') return t >= 420 ? (r < 0.5 ? 4 : 3) : (r < 0.55 ? 2 : 3);
  if (t >= 540) return r < 0.30 ? 4 : (r < 0.80 ? 3 : 2);
  if (t >= 300) return r < 0.14 ? 4 : (r < 0.62 ? 3 : 2);
  if (t >= 120) return r < 0.08 ? 3 : (r < 0.62 ? 2 : 1);
  return r < 0.22 ? 2 : 1;
}

function soltarEquipamento(x, y, origem, slotForcado, tierForcado) {
  const tier = Number.isInteger(tierForcado) ? Math.max(1, Math.min(4, tierForcado)) : escolherTierDrop(origem);
  let slot = slotForcado;
  if (!slot || !SLOTS_EQUIP.includes(slot)) {
    const elegiveis = SLOTS_EQUIP.filter(s => (equipamentos[s] || 0) < tier);
    const pool = elegiveis.length ? elegiveis : SLOTS_EQUIP;
    slot = pool[Math.floor(Math.random() * pool.length)];
  }
  const info = infoSlotTier(slot, tier);
  if (!info) return null;
  // v26.2 nunca solta equipamento dentro de canal de lava ou muro
  if (typeof pontoSeguroLoot === 'function') {
    const seg = pontoSeguroLoot(x, y);
    if (!seg) return null;
    x = seg.x; y = seg.y;
  }
  // Limita drops no chao para manter 60 FPS e clareza visual
  if (itensEquip.length >= 12) itensEquip.shift();
  const drop = { x, y, slot, tier, nome: info.nome, vida: 35, fase: Math.random() * Math.PI * 2, origem: origem || 'mundo' };
  itensEquip.push(drop);
  return drop;
}

function tentarDropEquipInimigo(e) {
  if (!e) return null;
  if (e.chefe) return soltarEquipamento(e.x + 28, e.y + 12, 'chefe');
  if (e.tipo === 'elite') return soltarEquipamento(e.x - 24, e.y + 16, 'elite');
  const ch = (e.tipo === 'orc' || e.tipo === 'dragaozinho' || e.tipo === 'xama' || e.tipo === 'golem') ? 0.055 : 0.02;
  if (Math.random() < ch) return soltarEquipamento(e.x, e.y, 'inimigo');
  return null;
}

function tentarDropEquipMuro(m) {
  if (!m) return null;
  const ch = (typeof BALANCEAMENTO !== 'undefined' && BALANCEAMENTO.labirinto) ? BALANCEAMENTO.labirinto.chanceEquip : 0.055;
  if (Math.random() < ch) return soltarEquipamento(m.cx, m.cy, 'muro');
  return null;
}

function equiparOuConverter(drop) {
  if (!drop || !SLOTS_EQUIP.includes(drop.slot)) return false;
  const atual = equipamentos[drop.slot] || 0;
  const rar = raridadeEquip(drop.tier);
  if (drop.tier > atual) {
    equipamentos[drop.slot] = drop.tier;
    aplicarStatsEquipamentos(true);
    const resumo = resumoCurtoEquip(drop.slot, drop.tier);
    if (typeof textos !== 'undefined' && Array.isArray(textos) && typeof jogador !== 'undefined' && jogador) {
      for (const t of textos) if (t.equipToast) t.vida = 0;
      textos.push({ x: jogador.x, y: jogador.y - 64, texto: drop.nome + ' · ' + resumo, cor: rar.cor, vida: 2.0, grande: true, equipToast: true });
    }
    if (typeof aneis !== 'undefined' && Array.isArray(aneis) && typeof jogador !== 'undefined' && jogador) {
      aneis.push({ x: jogador.x, y: jogador.y, raio: 10, max: 82, cor: hexParaRgbaPrefixo(rar.cor), vida: 0.65 });
    }
    if (typeof particulas !== 'undefined' && Array.isArray(particulas) && typeof jogador !== 'undefined' && jogador) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const v = 90 + Math.random() * 140;
        particulas.push({ x: jogador.x, y: jogador.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, vida: 0.65 + Math.random() * 0.35, cor: rar.cor, tamanho: 3 + Math.random() * 2.5 });
      }
    }
    if (typeof nota === 'function') { nota(587, 0.14, 0.05, 'triangle'); nota(880, 0.22, 0.05, 'sine'); nota(1175, 0.28, 0.045, 'triangle'); }
    return true;
  }
  const ouro = 14 * drop.tier;
  if (typeof ouroExtra === 'number') ouroExtra += ouro;
  if (typeof textos !== 'undefined' && Array.isArray(textos) && typeof jogador !== 'undefined' && jogador) {
    textos.push({ x: jogador.x, y: jogador.y - 46, texto: '+' + ouro + ' OURO (repetido)', cor: '#fde047', vida: 1.3 });
  }
  if (typeof nota === 'function') nota(980, 0.1, 0.03, 'sine');
  return false;
}

function hexParaRgbaPrefixo(hex) {
  if (!hex || hex[0] !== '#') return 'rgba(250,204,21,';
  const r = parseInt(hex.slice(1, 3), 16) || 250;
  const g = parseInt(hex.slice(3, 5), 16) || 204;
  const b = parseInt(hex.slice(5, 7), 16) || 21;
  return 'rgba(' + r + ',' + g + ',' + b + ',';
}

function atualizarItensEquip(dt) {
  if (!Number.isFinite(dt) || dt <= 0) return;
  equipMundoTimer -= dt;
  if (equipMundoTimer <= 0 && typeof jogador !== 'undefined' && jogador) {
    equipMundoTimer = 34 + Math.random() * 14;
    const a = Math.random() * Math.PI * 2;
    const d = 240 + Math.random() * 190;
    const drop = soltarEquipamento(jogador.x + Math.cos(a) * d, jogador.y + Math.sin(a) * d, 'mundo');
    if (drop && typeof textos !== 'undefined' && Array.isArray(textos)) {
      textos.push({ x: jogador.x, y: jogador.y - 82, texto: drop.nome + ' por perto!', cor: raridadeEquip(drop.tier).cor, vida: 2.2 });
    }
  }
  for (let i = itensEquip.length - 1; i >= 0; i--) {
    const d = itensEquip[i];
    d.vida -= dt;
    if (d.vida <= 0) { itensEquip.splice(i, 1); continue; }
    if (typeof jogador !== 'undefined' && jogador && Math.hypot(d.x - jogador.x, d.y - jogador.y) < (jogador.raio || 18) + 26) {
      itensEquip.splice(i, 1);
      equiparOuConverter(d);
    }
  }
}

function desenharIconeEquipCanvas(slot, x, y, cor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3.2;
  if (slot === 'arco') {
    ctx.strokeStyle = cor; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(-2, 0, 12, -1.15, 1.15); ctx.stroke();
    ctx.strokeStyle = '#fef9c3'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-2 + Math.cos(-1.15) * 12, Math.sin(-1.15) * 12); ctx.lineTo(-4, 0); ctx.lineTo(-2 + Math.cos(1.15) * 12, Math.sin(1.15) * 12); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(13, 0); ctx.stroke();
  } else if (slot === 'elmo') {
    ctx.fillStyle = cor; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, 0); ctx.lineTo(10, 9); ctx.lineTo(4, 9); ctx.lineTo(3, 2); ctx.lineTo(-3, 2); ctx.lineTo(-4, 9); ctx.lineTo(-10, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (slot === 'armadura') {
    ctx.fillStyle = cor; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-9, -9); ctx.lineTo(-4, -11); ctx.lineTo(0, -7); ctx.lineTo(4, -11); ctx.lineTo(9, -9); ctx.lineTo(12, -2); ctx.lineTo(7, 2); ctx.lineTo(7, 11); ctx.lineTo(-7, 11); ctx.lineTo(-7, 2); ctx.lineTo(-12, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (slot === 'capa') {
    ctx.fillStyle = cor; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-7, -10); ctx.lineTo(7, -10); ctx.lineTo(12, 10); ctx.quadraticCurveTo(0, 14, -12, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(0, -9, 2.4, 0, Math.PI * 2); ctx.fill();
  } else if (slot === 'botas') {
    ctx.fillStyle = cor; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-6, -11); ctx.lineTo(3, -11); ctx.lineTo(3, 2); ctx.quadraticCurveTo(11, 3, 11, 10); ctx.lineTo(-6, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    ctx.fillStyle = cor; ctx.strokeStyle = '#fef9c3'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(9, 0); ctx.lineTo(0, 12); ctx.lineTo(-9, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-2, -3, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function desenharItensEquip(camX, camY) {
  if (typeof ctx === 'undefined' || !ctx || typeof W !== 'number' || typeof H !== 'number') return;
  const z = (typeof zoom === 'number' && zoom > 0) ? zoom : 1;
  const wz = W / z, hz = H / z;
  const t = (typeof tempo === 'number') ? tempo : 0;
  for (let i = 0; i < itensEquip.length; i++) {
    const d = itensEquip[i];
    if (d.vida < 4 && Math.floor(t * 8) % 2 === 0) continue;
    // v26.2 item preso em lava/muro nunca fica visivel
    if ((typeof estaEmCanalLava === 'function' && estaEmCanalLava(d.x, d.y)) || (typeof estaEmMuro === 'function' && estaEmMuro(d.x, d.y, 4))) continue;
    const rar = raridadeEquip(d.tier);
    const ix = d.x - camX;
    const iy = d.y - camY + Math.sin(t * 3.8 + d.fase) * 3.5;
    if (ix < -80 || ix > wz + 80 || iy < -110 || iy > hz + 80) continue;
    const pulso = 0.65 + 0.35 * Math.sin(t * 4.5 + d.fase);
    const pref = hexParaRgbaPrefixo(rar.cor);
    // Feixe vertical de luz na cor da raridade (estilo PoE / Diablo)
    ctx.fillStyle = pref + (0.10 + d.tier * 0.035) * pulso + ')';
    ctx.beginPath(); ctx.moveTo(ix - 9, iy + 8); ctx.lineTo(ix + 9, iy + 8); ctx.lineTo(ix + 16, iy - 64 - d.tier * 14); ctx.lineTo(ix - 16, iy - 64 - d.tier * 14); ctx.closePath(); ctx.fill();
    // Base no chao
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath(); ctx.ellipse(ix, iy + 18, 20, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = rar.cor; ctx.globalAlpha = 0.55 + 0.35 * pulso; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(ix, iy + 17, 22, 7.5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    // Aura circular suave no item
    ctx.fillStyle = pref + (0.20 + 0.12 * pulso) + ')';
    ctx.beginPath(); ctx.arc(ix, iy, 19, 0, Math.PI * 2); ctx.fill();
    desenharIconeEquipCanvas(d.slot, ix, iy, rar.cor);
    // Etiqueta compacta e legivel
    const rot = d.nome;
    ctx.font = '800 10.5px "Plus Jakarta Sans",system-ui,sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lw = (ctx.measureText ? ctx.measureText(rot).width : rot.length * 6) + 14;
    ctx.fillStyle = 'rgba(6,14,10,0.92)';
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(ix - lw / 2, iy + 23, lw, 17, 8); ctx.fill(); }
    else ctx.fillRect(ix - lw / 2, iy + 23, lw, 17);
    ctx.strokeStyle = rar.cor; ctx.lineWidth = 1.3;
    if (ctx.roundRect) ctx.stroke(); else ctx.strokeRect(ix - lw / 2, iy + 23, lw, 17);
    ctx.fillStyle = rar.cor; ctx.fillText(rot, ix, iy + 31.5);
  }
}

function atualizarHudEquip() {
  if (typeof document === 'undefined') return;
  const wrap = document.getElementById('equipHud');
  if (!wrap || typeof wrap.querySelectorAll !== 'function') return;
  const botoes = wrap.querySelectorAll('.eqSlot');
  for (let i = 0; i < botoes.length; i++) {
    const el = botoes[i];
    const slot = el.dataset && el.dataset.slot;
    if (!slot) continue;
    const t = Math.max(0, Math.min(4, Math.floor(equipamentos[slot] || 0)));
    const rar = raridadeEquip(t);
    const info = infoSlotTier(slot, t);
    el.dataset.tier = String(t);
    el.style.borderColor = t > 0 ? rar.cor : 'rgba(255,255,255,0.16)';
    el.style.color = t > 0 ? rar.cor : 'rgba(148,163,184,0.55)';
    el.title = info ? (info.nome + ' (' + rar.nome + '): ' + resumoCurtoEquip(slot, t)) : (ROTULOS_EQUIP[slot] + ': básico');
  }
}

if (typeof globalThis !== 'undefined') {
  globalThis.SLOTS_EQUIP = SLOTS_EQUIP;
  globalThis.ICONES_EQUIP_SVG = ICONES_EQUIP_SVG;
  globalThis.ROTULOS_EQUIP = ROTULOS_EQUIP;
  globalThis.equipamentos = equipamentos;
  globalThis.itensEquip = itensEquip;
  globalThis.resetarEquipamentos = resetarEquipamentos;
  globalThis.bonusEquipamentos = bonusEquipamentos;
  globalThis.aplicarStatsEquipamentos = aplicarStatsEquipamentos;
  globalThis.restaurarEquipamentos = restaurarEquipamentos;
  globalThis.soltarEquipamento = soltarEquipamento;
  globalThis.tentarDropEquipInimigo = tentarDropEquipInimigo;
  globalThis.tentarDropEquipMuro = tentarDropEquipMuro;
  globalThis.equiparOuConverter = equiparOuConverter;
  globalThis.atualizarItensEquip = atualizarItensEquip;
  globalThis.desenharItensEquip = desenharItensEquip;
  globalThis.atualizarHudEquip = atualizarHudEquip;
  globalThis.raridadeEquip = raridadeEquip;
}
