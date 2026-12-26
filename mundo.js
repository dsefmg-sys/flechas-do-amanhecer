// Mundo procedural: cada noite gera bioma, cores, formas, limite,
// modificadores de inimigos e assinatura de ataque a partir de uma semente.
const BIOMAS=[
  {nome:'Clareira Esmeralda',icone:'🌲',ceu:['rgba(20,83,45,.5)','rgba(2,20,10,.45)'],
   chao:['rgba(34,197,94,.14)','rgba(4,47,26,.5)'],decoracao:'pinheiro',cor:'#4ade80'},
  {nome:'Bosque Violeta',icone:'💜',ceu:['rgba(76,29,149,.5)','rgba(20,5,40,.5)'],
   chao:['rgba(168,85,247,.16)','rgba(46,16,101,.5)'],decoracao:'cristal',cor:'#c084fc'},
  {nome:'Pântano de Âmbar',icone:'🍄',ceu:['rgba(120,53,15,.5)','rgba(30,15,2,.5)'],
   chao:['rgba(245,158,11,.15)','rgba(69,26,3,.5)'],decoracao:'cogumelo',cor:'#fbbf24'},
  {nome:'Ruínas da Lua',icone:'🌙',ceu:['rgba(30,58,138,.5)','rgba(5,10,35,.55)'],
   chao:['rgba(96,165,250,.15)','rgba(23,37,84,.5)'],decoracao:'ruina',cor:'#93c5fd'},
  {nome:'Jardim de Cinzas',icone:'🌋',ceu:['rgba(127,29,29,.5)','rgba(35,5,5,.55)'],
   chao:['rgba(239,68,68,.14)','rgba(69,10,10,.5)'],decoracao:'pedra',cor:'#f87171'},
  {nome:'Floresta de Névoa',icone:'🌫️',ceu:['rgba(13,84,84,.5)','rgba(3,25,25,.5)'],
   chao:['rgba(45,212,191,.15)','rgba(4,47,46,.5)'],decoracao:'cogumelo',cor:'#5eead4'}
];
const MODIFICADORES=[
  {id:'veloz',nome:'Veloz',icone:'💨',cor:['#7dd3fc','#075985'],velocidade:1.45,vida:0.8,dano:1},
  {id:'blindado',nome:'Blindado',icone:'🛡️',cor:['#d6d3d1','#44403c'],velocidade:0.8,vida:2.1,dano:1.1},
  {id:'furioso',nome:'Furioso',icone:'🔥',cor:['#fb923c','#7c2d12'],velocidade:1.15,vida:1,dano:1.6},
  {id:'gigante',nome:'Gigante',icone:'🐘',cor:['#f0abfc','#701a75'],velocidade:0.75,vida:2.6,dano:1.4,raio:1.45},
  {id:'espectral',nome:'Espectral',icone:'👻',cor:['#e2e8f0','#475569'],velocidade:1.25,vida:0.9,dano:1.2}
];
const ASSINATURAS=[
  {elemento:'fogo',nome:'Chama Viva',cor:'#fb923c'},
  {elemento:'gelo',nome:'Geada Eterna',cor:'#7dd3fc'},
  {elemento:'raio',nome:'Fúria Elétrica',cor:'#fde047'},
  {elemento:'veneno',nome:'Peçonha Real',cor:'#a3e635'},
  {elemento:'vento',nome:'Corte do Vendaval',cor:'#e2e8f0'},
  {elemento:'luz',nome:'Aurora Viva',cor:'#fef08a'},
  {elemento:'sombra',nome:'Noite Faminta',cor:'#c084fc'}
];
let mundo=null;
function rngSemente(semente){
  let estado=semente>>>0||1;
  return function(){
    estado=(estado+0x6D2B79F5)>>>0;
    let t=estado;
    t=Math.imul(t^(t>>>15),t|1);
    t^=t+Math.imul(t^(t>>>7),t|61);
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}
function gerarMundo(semente){
  const rng=rngSemente(semente);
  const bioma=BIOMAS[Math.floor(rng()*BIOMAS.length)];
  const mods=[];
  while(mods.length<2){
    const mod=MODIFICADORES[Math.floor(rng()*MODIFICADORES.length)];
    if(!mods.includes(mod))mods.push(mod);
  }
  mundo={
    semente:semente,
    bioma:bioma,
    raioArena:1500+Math.floor(rng()*900),
    densidade:0.7+rng()*0.8,
    modificadores:mods,
    assinatura:ASSINATURAS[Math.floor(rng()*ASSINATURAS.length)]
  };
  return mundo;
}
function anunciarMundo(){
  if(!mundo)return;
  anunciar(mundo.bioma.icone+' '+mundo.bioma.nome.toUpperCase()+' · '+mundo.assinatura.nome,mundo.bioma.cor);
  textos.push({x:jogador.x,y:jogador.y-92,
    texto:'Inimigos '+mundo.modificadores.map(m=>m.icone+' '+m.nome).join(' · '),
    cor:'#e7f5ec',vida:2.2,grande:true});
}
function aplicarModificadorProcedural(e){
  if(!mundo||e.chefe||Math.random()>0.2)return e;
  const mod=mundo.modificadores[Math.floor(Math.random()*mundo.modificadores.length)];
  e.modificador=mod.id;
  e.corProcedural=mod.cor;
  e.velocidade*=mod.velocidade;
  e.vida*=mod.vida;e.vidaMax*=mod.vida;
  e.dano*=mod.dano;
  if(mod.raio)e.raio*=mod.raio;
  return e;
}
function limitarAoMundo(entidade){
  if(!mundo||!entidade)return;
  const distancia=Math.hypot(entidade.x,entidade.y);
  if(distancia>mundo.raioArena){
    entidade.x*=mundo.raioArena/distancia;
    entidade.y*=mundo.raioArena/distancia;
  }
}
function desenharLimiteMundo(camX,camY){
  if(!mundo)return;
  const x=-camX,y=-camY;
  ctx.strokeStyle=mundo.bioma.cor;ctx.lineWidth=5;ctx.globalAlpha=0.65;
  ctx.beginPath();ctx.arc(x,y,mundo.raioArena,0,7);ctx.stroke();
  ctx.lineWidth=2;ctx.globalAlpha=0.35;
  ctx.beginPath();ctx.arc(x,y,mundo.raioArena-16,0,7);ctx.stroke();
  ctx.globalAlpha=1;
  for(let i=0;i<24;i++){
    const a=i/24*Math.PI*2+tempo*0.05;
    ctx.fillStyle=mundo.bioma.cor;
    ctx.beginPath();
    ctx.arc(x+Math.cos(a)*mundo.raioArena,y+Math.sin(a)*mundo.raioArena,5,0,7);
    ctx.fill();
  }
}
function desenharDecoracaoProcedural(x,y,p){
  const tipo=mundo?mundo.bioma.decoracao:'pinheiro';
  const cor=mundo?mundo.bioma.cor:'#4ade80';
  if(tipo==='cristal'){
    ctx.fillStyle=cor;ctx.globalAlpha=0.85;
    ctx.beginPath();ctx.moveTo(x,y-34);ctx.lineTo(x+13,y+8);ctx.lineTo(x-13,y+8);ctx.fill();
    ctx.globalAlpha=0.55;
    ctx.beginPath();ctx.moveTo(x+16,y-20);ctx.lineTo(x+25,y+8);ctx.lineTo(x+7,y+8);ctx.fill();
    ctx.globalAlpha=1;
  }else if(tipo==='cogumelo'){
    ctx.fillStyle='#e7e5e4';ctx.fillRect(x-4,y-8,8,18);
    ctx.fillStyle=cor;ctx.beginPath();ctx.arc(x,y-8,19,Math.PI,0);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.85)';
    ctx.beginPath();ctx.arc(x-7,y-17,3.4,0,7);ctx.arc(x+6,y-21,2.6,0,7);ctx.fill();
  }else if(tipo==='ruina'){
    ctx.fillStyle='#78716c';ctx.fillRect(x-9,y-38,18,48);
    ctx.fillStyle='#a8a29e';ctx.fillRect(x-14,y-46,28,10);ctx.fillRect(x-14,y+6,28,8);
    ctx.strokeStyle=cor;ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(x-5,y-30);ctx.lineTo(x+4,y-8);ctx.lineTo(x-3,y+4);ctx.stroke();
  }else if(tipo==='pedra'){
    desenharPedra(x,y,1.05);
    ctx.fillStyle=cor;ctx.globalAlpha=0.8;
    ctx.beginPath();ctx.arc(x+8,y-12,3.2,0,7);ctx.fill();ctx.globalAlpha=1;
  }else{
    desenharPinheiro(x,y,0.85,'#166534','#14532d');
  }
}

// Inspirações Diablo / PoE 2: loot com raridade e afixos, frasco com cargas.
const RARIDADES=[
  {id:'magico',nome:'Mágico',cor:'#60a5fa',afixos:1,chance:0.05},
  {id:'raro',nome:'Raro',cor:'#facc15',afixos:2,chance:0.016},
  {id:'lendario',nome:'Lendário',cor:'#fb923c',afixos:3,chance:0.004}
];
const BASES_LOOT=[
  {icone:'🏹',nome:'Arco',atributo:'forca'},
  {icone:'🛡️',nome:'Armadura',atributo:'vitalidade'},
  {icone:'👢',nome:'Botas',atributo:'agilidade'},
  {icone:'🧿',nome:'Amuleto',atributo:'arcano'},
  {icone:'🎯',nome:'Aljava',atributo:'precisao'},
  {icone:'🍀',nome:'Talismã',atributo:'sorte'}
];
const PREFIXOS=['do Amanhecer','da Aurora','do Vazio','da Tempestade','do Guardião','da Névoa','do Eclipse','da Fênix'];
let melhorLoot=0,frascoCargas=2;
function gerarLoot(forcar){
  let raridade=null;
  const sorte=Math.random();
  if(forcar)raridade=RARIDADES[1+Math.floor(Math.random()*2)];
  else if(sorte<RARIDADES[2].chance)raridade=RARIDADES[2];
  else if(sorte<RARIDADES[1].chance)raridade=RARIDADES[1];
  else if(sorte<RARIDADES[0].chance)raridade=RARIDADES[0];
  if(!raridade)return null;
  const base=BASES_LOOT[Math.floor(Math.random()*BASES_LOOT.length)];
  const poder=Math.round((10+tempo/18)*(1+raridade.afixos*0.9)*(0.8+Math.random()*0.6));
  return {base:base,raridade:raridade,poder:poder,
    nome:base.icone+' '+base.nome+' '+PREFIXOS[Math.floor(Math.random()*PREFIXOS.length)]};
}
function tentarLoot(e){
  frascoCargas=Math.min(3,frascoCargas+0.04);
  atualizarBotaoFrasco();
  const loot=gerarLoot(e.chefe||e.tipo==='elite');
  if(!loot)return;
  const equipou=loot.poder>melhorLoot;
  if(equipou){
    melhorLoot=loot.poder;
    for(let i=0;i<loot.raridade.afixos;i++){
      atributos[loot.base.atributo]++;
      if(loot.base.atributo==='forca')jogador.dano*=1.05;
      if(loot.base.atributo==='vitalidade'){jogador.vidaMax+=8;jogador.vida+=8;}
      if(loot.base.atributo==='agilidade')jogador.velocidade*=1.025;
      if(loot.base.atributo==='precisao')critBonus+=0.018;
      if(loot.base.atributo==='arcano')orbeDano*=1.08;
      if(loot.base.atributo==='sorte')ouroExtra+=6;
    }
  }else{
    ouroExtra+=Math.round(loot.poder/2);
  }
  anunciar((equipou?'✨ LOOT EQUIPADO: ':'💰 Loot vendido: ')+loot.nome+
    ' ['+loot.raridade.nome+' · poder '+loot.poder+']',loot.raridade.cor);
  explosaoDeRecompensa(e.x,e.y,loot.raridade.cor,loot.raridade.afixos*22);
  aneis.push({x:e.x,y:e.y,raio:14,max:150,cor:'rgba(251,146,60,',vida:0.7});
  nota(loot.raridade.id==='lendario'?1568:1047,0.4,0.06,'triangle');
  if(loot.raridade.id==='lendario'&&typeof navigator!=='undefined'&&navigator.vibrate)
    navigator.vibrate([40,40,80]);
}
function usarFrasco(){
  if(!jogando||pausado||frascoCargas<1||jogador.vida>=jogador.vidaMax)return;
  frascoCargas-=1;
  const cura=Math.round(jogador.vidaMax*0.38);
  jogador.vida=Math.min(jogador.vidaMax,jogador.vida+cura);
  textos.push({x:jogador.x,y:jogador.y-64,texto:'🧪 +'+cura+' vida',cor:'#f87171',vida:1.2,grande:true});
  explosaoVisual(jogador.x,jogador.y,'#f87171',30,260);
  nota(660,0.25,0.05,'sine');nota(880,0.3,0.045,'sine');
  atualizarBotaoFrasco();
}
function atualizarBotaoFrasco(){
  const botao=document.getElementById('frascoBtn');
  if(!botao)return;
  const cargas=Math.floor(frascoCargas);
  botao.textContent='🧪 '+cargas;
  botao.style.opacity=cargas>0?'1':'0.4';
  botao.style.boxShadow=cargas>0?'0 0 14px rgba(248,113,113,.8)':'none';
}
