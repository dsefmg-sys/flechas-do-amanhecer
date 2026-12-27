// v11.4 icones desenhados (game-icons CC BY, sprite icones-ui.svg) no lugar de emoji na interface
function iconeUI(nome,classe){return '<svg class="ico '+(classe||'')+'" aria-hidden="true"><use href="icones-ui.svg#'+nome+'"/></svg>';}
function rotuloBotao(id,icone,texto){const b=document.getElementById(id);if(b)b.innerHTML=iconeUI(icone)+'<span>'+texto+'</span>';}
// v12.5 U3: paineis sem emoji — traduz o icone emoji dos dados para o sprite desenhado.
// Anuncios/canvas mantem emoji ate a auditoria U8; painel DOM nunca mostra emoji.
const ICONE_PAINEL={'🪙':'coin','🏆':'trophy','💀':'skull','🏹':'bow','🔥':'fire','❄️':'spark','⚡':'esp-raio','🌿':'pine','☠️':'skull','🌪️':'esp-tornado','☀️':'sunrise','🌑':'moon','⚒️':'gear','❤️':'heart','👢':'sprint','🧲':'crystal','🌅':'sunrise','🔒':'lock','📖':'book','❓':'lock','✨':'spark','🏺':'crystal','👑':'trophy','🎯':'star','🌙':'moon','♾️':'infinity','📊':'star','🏅':'star','🎄':'pine','🌲':'pine','🌫️':'spark','🏰':'village','🌋':'fire','⚖️':'scales','⚔️':'bow','🛡️':'shield','🔮':'crystal','💨':'sprint','🍀':'star','💪':'fire','🦅':'star','🫀':'heart','💠':'crystal','👝':'coin','🧿':'crystal','🌧️':'esp-chuva','🌀':'esp-tornado','🪃':'rotate','📌':'star','🔱':'spark','🐝':'star','❄':'spark','☀':'sunrise'};
function iconePainel(icone,classe){
  const bruto=String(icone||'');
  if(/^[a-z][a-z-]*$/.test(bruto))return iconeUI(bruto,classe||'icoHud');
  const primeiro=[...bruto][0]||'';
  const nome=ICONE_PAINEL[bruto]||ICONE_PAINEL[primeiro+'️']||ICONE_PAINEL[primeiro]||'spark';
  return iconeUI(nome,classe||'icoHud');
}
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
    densidade:0.7+rng()*0.8,
    modificadores:mods,
    assinatura:ASSINATURAS[Math.floor(rng()*ASSINATURAS.length)]
  };
  regioesVisitadas=new Set(['0,0']);poisColetados=new Set();regiaoAtual='0,0';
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
// Mapa exploravel estilo PoE: regioes por semente mudam ao andar,
// sem circulo limitando o heroi. Trilhas, biomas e pontos de interesse.
const TAM_REGIAO=1100;
let regioesVisitadas=new Set(['0,0']),poisColetados=new Set(),regiaoAtual='0,0';
function hashRegiao(rx,ry,sal){
  let h=(mundo?mundo.semente:1)^Math.imul(rx+0x9e37,0x85ebca6b)^Math.imul(ry+0x27d4,0xc2b2ae35)^Math.imul(sal||0,0x165667b1);
  h=Math.imul(h^(h>>>13),0x5bd1e995);return ((h^(h>>>15))>>>0)/4294967296;
}
function biomaDaRegiao(rx,ry){
  if(!mundo)return BIOMAS[0];
  if(rx===0&&ry===0)return mundo.bioma;
  return BIOMAS[Math.floor(hashRegiao(rx,ry,1)*BIOMAS.length)];
}
function biomaNoPonto(x,y){return biomaDaRegiao(Math.floor(x/TAM_REGIAO),Math.floor(y/TAM_REGIAO));}
const POIS=[
  {id:'santuario',icone:'⛩️',nome:'Santuário de Evolução'},
  {id:'bau',icone:'🎁',nome:'Baú Escondido'},
  {id:'fonte',icone:'💧',nome:'Fonte da Vida'},
  {id:'ruina',icone:'🏛️',nome:'Ruína Dourada'}
];
function poiDaRegiao(rx,ry){
  if((rx===0&&ry===0)||hashRegiao(rx,ry,2)>0.5)return null;
  const tipo=POIS[Math.floor(hashRegiao(rx,ry,3)*POIS.length)];
  return {tipo:tipo,chave:rx+','+ry,
    x:rx*TAM_REGIAO+180+hashRegiao(rx,ry,4)*(TAM_REGIAO-360),
    y:ry*TAM_REGIAO+180+hashRegiao(rx,ry,5)*(TAM_REGIAO-360)};
}
function resumoExploracao(){return {regioes:regioesVisitadas.size,pois:poisColetados.size,regiaoAtual:regiaoAtual};}
function moverHeroiTeste(x,y){jogador.x=x;jogador.y=y;camSuaveX=null;camSuaveY=null;}
function posicaoHeroiTeste(){return {x:jogador.x,y:jogador.y};}
function listarRegioes(){return [...regioesVisitadas];}
function restaurarRegioes(lista,pois){
  if(Array.isArray(lista))regioesVisitadas=new Set(lista.slice(0,400));
  if(Array.isArray(pois))poisColetados=new Set(pois.slice(0,400));
}
function atualizarExploracao(entidade){
  if(!mundo||!entidade)return;
  const rx=Math.floor(entidade.x/TAM_REGIAO),ry=Math.floor(entidade.y/TAM_REGIAO);
  const chave=rx+','+ry;
  if(chave!==regiaoAtual){
    regiaoAtual=chave;
    if(!regioesVisitadas.has(chave)){
      regioesVisitadas.add(chave);
      const bioma=biomaDaRegiao(rx,ry);
      ouroExtra+=12;
      anunciar('🗺️ Nova região: '+bioma.icone+' '+bioma.nome+' · +12 ouro ('+regioesVisitadas.size+' regiões)',bioma.cor);
    }
  }
  const poi=poiDaRegiao(rx,ry);
  if(poi&&!poisColetados.has(poi.chave)&&Math.hypot(entidade.x-poi.x,entidade.y-poi.y)<74){
    poisColetados.add(poi.chave);
    if(poi.tipo.id==='santuario'&&typeof evoluirAutomaticamente==='function')evoluirAutomaticamente('fonte');
    else if(poi.tipo.id==='bau'){ouroExtra+=60;if(typeof evoluirAutomaticamente==='function')evoluirAutomaticamente('bau');}
    else if(poi.tipo.id==='fonte'){entidade.vida=Math.min(entidade.vidaMax,entidade.vida+Math.round(entidade.vidaMax*0.4));frascoCargas=Math.min(3,frascoCargas+1);atualizarBotaoFrasco();}
    else{ouroExtra+=90;tentarLoot({x:poi.x,y:poi.y,tipo:'elite'});}
    anunciar(poi.tipo.icone+' '+poi.tipo.nome+' descoberto explorando!','#fde68a');
    aneis.push({x:poi.x,y:poi.y,raio:16,max:170,cor:'rgba(253,224,71,',vida:0.8});
  }
}
function desenharMapaExploravel(camX,camY){
  if(!mundo)return;
  const rx0=Math.floor(camX/TAM_REGIAO)-1,rx1=Math.floor((camX+W/Math.max(zoom,0.4))/TAM_REGIAO)+1;
  const ry0=Math.floor(camY/TAM_REGIAO)-1,ry1=Math.floor((camY+H/Math.max(zoom,0.4))/TAM_REGIAO)+1;
  // trilhas de terra ligando o centro das regioes (leitura de caminho, sem parede)
  ctx.strokeStyle='rgba(180,140,90,.16)';ctx.lineWidth=52;ctx.lineCap='round';
  for(let rx=rx0;rx<=rx1;rx++)for(let ry=ry0;ry<=ry1;ry++){
    const cx=rx*TAM_REGIAO+TAM_REGIAO/2+(hashRegiao(rx,ry,6)-0.5)*260;
    const cy=ry*TAM_REGIAO+TAM_REGIAO/2+(hashRegiao(rx,ry,7)-0.5)*260;
    ctx.beginPath();ctx.moveTo(cx-TAM_REGIAO/2-camX,cy-camY);ctx.lineTo(cx+TAM_REGIAO/2-camX,cy-camY);ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx-camX,cy-TAM_REGIAO/2-camY);ctx.lineTo(cx-camX,cy+TAM_REGIAO/2-camY);ctx.stroke();
  }
  for(let rx=rx0;rx<=rx1;rx++)for(let ry=ry0;ry<=ry1;ry++){
    const poi=poiDaRegiao(rx,ry);
    if(!poi||poisColetados.has(poi.chave))continue;
    const x=poi.x-camX,y=poi.y-camY;
    ctx.strokeStyle='rgba(253,224,71,'+(0.5+0.3*Math.sin(tempo*4))+')';ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(x,y,38+Math.sin(tempo*4)*4,0,7);ctx.stroke();
    ctx.font='40px serif';ctx.fillText(poi.tipo.icone,x,y);
    ctx.font='bold 12px system-ui';ctx.fillStyle='#fde68a';
    ctx.fillText(poi.tipo.nome,x,y+34);
  }
}
function desenharDecoracaoProcedural(x,y,p,bioma){
  const b=bioma||(mundo?mundo.bioma:null);
  const tipo=b?b.decoracao:'pinheiro';
  const cor=b?b.cor:'#4ade80';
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
  botao.innerHTML=iconeUI('flask','icoGrande')+'<b>'+cargas+'</b>';
  botao.style.opacity=cargas>0?'1':'0.4';
  botao.style.boxShadow=cargas>0?'0 0 14px rgba(248,113,113,.8)':'none';
}

function resumoComboTeste(){return{combo:comboAbates,marcos:Object.keys(marcosCombo).length};}

// v11.6 horda esperta: cada tipo se move com intencao, sem custo quadratico.
// Retorna empurrao lateral (fracao da velocidade) perpendicular ao heroi:
// goblin flanqueia oscilando, aranha circula antes do bote, orc curva na
// aproximacao, elite tenta cercar por um lado, xama orbita a distancia de tiro.
function inteligenciaHorda(e,dx,dy,m,t){
  const ux=dx/m,uy=dy/m,lado=(e.fase%2<1)?1:-1;let f=0;
  if(e.tipo==='goblin'&&m>150)f=Math.sin(t*1.7+e.fase)*0.55;
  else if(e.tipo==='aranha'&&m>190&&m<340)f=lado*0.8;
  else if(e.tipo==='orc'&&m>260)f=Math.sin(t*0.9+e.fase)*0.22;
  else if(e.tipo==='elite'&&m>200)f=lado*0.35;
  else if(e.tipo==='xama'&&m>=300&&m<430)f=lado*0.5;
  return [-uy*f,ux*f];
}

// v12.4 P5 cenario: profundidade sem pesar. Silhuetas distantes em parallax
// (andam a 45% da camera), luz ambiente que esquenta rumo ao amanhecer e
// gradientes em cache (antes vinheta/chao eram recriados a cada frame).
let cacheP5={chave:'',vinheta:null,luz:null,chao:null};
function hashP5(gx,gy){return Math.abs(Math.sin(gx*157.3+gy*269.5)*28001.8384)%1;}
function gradientesP5(){
  const fase=Math.floor(Math.min(1,(typeof tempo==='number'?tempo:0)/600)*8);
  const chave=W+'x'+H+'c'+capitulo+'f'+fase;
  if(cacheP5.chave===chave)return cacheP5;
  const vinheta=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.42,W/2,H/2,Math.max(W,H)*0.78);
  vinheta.addColorStop(0,'rgba(0,0,0,0)');vinheta.addColorStop(1,'rgba(0,0,0,.42)');
  const luz=ctx.createRadialGradient(W/2,H/2,10,W/2,H/2,Math.max(W,H)*0.62);
  const calor=fase/8; // noite fria -> amanhecer dourado
  luz.addColorStop(0,'rgba(255,'+Math.round(214+30*calor)+','+Math.round(150+60*calor)+','+(0.05+0.09*calor)+')');
  luz.addColorStop(0.55,'rgba(255,190,110,'+(0.02+0.04*calor)+')');
  luz.addColorStop(1,'rgba(255,170,90,0)');
  const chao=ctx.createLinearGradient(0,0,0,H);
  if(capitulo===4){chao.addColorStop(0,'rgba(69,26,3,.55)');chao.addColorStop(1,'rgba(0,0,0,.25)');}
  else if(capitulo===3){chao.addColorStop(0,'rgba(68,64,60,.5)');chao.addColorStop(1,'rgba(0,0,0,.3)');}
  else{const ceu=mundo?mundo.bioma.ceu:['rgba(20,83,45,.5)','rgba(2,20,10,.45)'];
    chao.addColorStop(0,ceu[0]);chao.addColorStop(1,ceu[1]);}
  cacheP5={chave:chave,vinheta:vinheta,luz:luz,chao:chao};
  return cacheP5;
}
function desenharProfundidadeP5(camX,camY){
  if(typeof qualidade==='number'&&qualidade<0.45)return 0; // economia: sem camada extra
  const cel=360,px=camX*0.45,py=camY*0.45;let desenhadas=0;
  const tipo=capitulo===4?'pedra':capitulo===3?'ruina':(mundo?mundo.bioma.decoracao:'pinheiro');
  ctx.fillStyle=capitulo===4?'rgba(0,0,0,.30)':'rgba(2,12,8,.34)';
  for(let i=-1;i<W/cel+2&&desenhadas<24;i++)for(let j=-1;j<H/cel+2&&desenhadas<24;j++){
    const gx=Math.floor(px/cel)+i,gy=Math.floor(py/cel)+j,p=hashP5(gx,gy);
    if(p<0.42)continue;
    const x=gx*cel+p*220-px,y=gy*cel+hashP5(gy,gx+3)*220-py,s=0.8+p*0.9;
    ctx.beginPath();
    if(tipo==='cristal'){ctx.moveTo(x-16*s,y);ctx.lineTo(x,y-74*s);ctx.lineTo(x+16*s,y);}
    else if(tipo==='ruina'){ctx.rect(x-30*s,y-58*s,14*s,58*s);ctx.rect(x+16*s,y-58*s,14*s,58*s);ctx.rect(x-34*s,y-70*s,68*s,13*s);}
    else if(tipo==='cogumelo'){ctx.rect(x-6*s,y-34*s,12*s,34*s);ctx.moveTo(x-36*s,y-32*s);ctx.quadraticCurveTo(x,y-72*s,x+36*s,y-32*s);}
    else{ctx.moveTo(x-30*s,y);ctx.lineTo(x,y-86*s);ctx.lineTo(x+30*s,y);
      ctx.moveTo(x-22*s,y-34*s);ctx.lineTo(x,y-104*s);ctx.lineTo(x+22*s,y-34*s);}
    ctx.fill();desenhadas++;
  }
  return desenhadas;
}
function desenharLuzAmbienteP5(){
  const g=gradientesP5();
  ctx.fillStyle=g.luz;ctx.fillRect(0,0,W,H);      // poco de luz quente no heroi
  ctx.fillStyle=g.vinheta;ctx.fillRect(0,0,W,H);  // bordas escuras, foco no centro
}

// P6 v12.6 chefes com presenca (fora do index p/ respeitar a catraca de tamanho)
function atualizarBarraChefeP6(){ // barra com dano fantasma: branco desce atras do dano
  const pct=Math.max(0,chefeAtual.vida/chefeAtual.vidaMax);
  if(chefeAtual.fantasma===undefined||chefeAtual.fantasma<pct)chefeAtual.fantasma=pct;
  chefeAtual.fantasma=Math.max(pct,chefeAtual.fantasma-0.006);
  $('chefeVida').style.width=(pct*100)+'%';$('chefeFantasma').style.width=(chefeAtual.fantasma*100)+'%';
  $('chefePct').textContent=Math.ceil(pct*100)+'%';
  $('chefeHud').classList.toggle('fase2',pct<=0.5);
}
function desenharAuraChefeP6(e,camX,camY){ // cor do chefe, runas girando, fase 2 mais viva
  const corChefe={gorg:'74,222,128',bruxa:'192,132,252',cavaleiro:'251,146,60',vharok:'239,68,68'}[e.tipo]||'239,68,68';
  const fase2=e.vida<=e.vidaMax*0.5,pulso=0.5+0.5*Math.sin(tempo*(fase2?9:5));
  const bx=e.x-camX,by=e.y-camY,raioAura=e.raio+12+pulso*(fase2?7:4);
  ctx.strokeStyle='rgba('+corChefe+','+(0.30+0.30*pulso)+')';ctx.lineWidth=fase2?4.5:3.5;
  ctx.beginPath();ctx.ellipse(bx,by+e.raio*0.55,raioAura,raioAura*0.42,0,0,7);ctx.stroke(); // anel no chao
  ctx.lineWidth=3;ctx.lineCap='round';
  const giro=tempo*(fase2?1.5:0.8);
  for(let rI=0;rI<8;rI++){const a0=giro+rI*Math.PI/4; // runas: 8 arcos curtos girando
    ctx.beginPath();ctx.ellipse(bx,by+e.raio*0.55,raioAura+5,(raioAura+5)*0.42,0,a0,a0+0.38);ctx.stroke();}
  ctx.font=(e.raio*0.72)+'px serif';
  ctx.fillText({gorg:'🧌',bruxa:'🧙‍♀️',cavaleiro:'🎃',vharok:'🐉'}[e.tipo]||'👺',bx,by-e.raio*0.55+Math.sin(tempo*9+e.x*0.05)*2.4);
}

function chefeAtualRef(){return chefeAtual;} // P6 acesso p/ teste
// v13.5 acessos p/ teste: ima, presente e agenda de chefes
function ativarImaTeste(){efeitosItem.ima=9;sementes=[{x:jogador.x+600,y:jogador.y,valor:5,grande:true}];}
function distanciaOrbeTeste(){return sementes.length?Math.hypot(sementes[0].x-jogador.x,sementes[0].y-jogador.y):0;}
function cairPresenteTeste(){inimigos.push({x:jogador.x+40,y:jogador.y,tipo:'elite',raio:34,vida:0,vidaMax:10,velocidade:0,dano:1,ataqueTimer:9,pisca:0,fase:0,lento:0,queimando:0,veneno:0,venenoDano:0,magiaTimer:9});}
function qtdPresenteTeste(){return bau?(bau.qtd||2):0;}
function abrirPresenteTeste(){if(bau){bau.x=jogador.x;bau.y=jogador.y;}}
function tempoTeste(t){tempo=t;}
