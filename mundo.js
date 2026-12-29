// v11.4 icones desenhados (game-icons CC BY, sprite icones-ui.svg) no lugar de emoji na interface
function iconeUI(nome,classe){return '<svg class="ico '+(classe||'')+'" aria-hidden="true"><use href="icones-ui.svg#'+nome+'"/></svg>';}
function rotuloBotao(id,icone,texto){const b=document.getElementById(id);if(b)b.innerHTML=iconeUI(icone)+'<span>'+texto+'</span>';}
// v12.5 U3: paineis sem emoji — traduz o icone emoji dos dados para o sprite desenhado.
// U8 v14.3: anuncios e canvas tambem sem emoji (semEmoji); dados guardam o icone so p/ traduzir.
const ICONE_PAINEL={'🪙':'coin','🏆':'trophy','💀':'skull','🏹':'bow','🔥':'fire','❄️':'spark','⚡':'esp-raio','🌿':'pine','☠️':'skull','🌪️':'esp-tornado','☀️':'sunrise','🌑':'moon','⚒️':'gear','❤️':'heart','👢':'sprint','🧲':'crystal','🌅':'sunrise','🔒':'lock','📖':'book','❓':'lock','✨':'spark','🏺':'crystal','👑':'trophy','🎯':'star','🌙':'moon','♾️':'infinity','📊':'star','🏅':'star','🎄':'pine','🌲':'pine','🌫️':'spark','🏰':'village','🌋':'fire','⚖️':'scales','⚔️':'bow','🛡️':'shield','🔮':'crystal','💨':'sprint','🍀':'star','💪':'fire','🦅':'star','🫀':'heart','💠':'crystal','👝':'coin','🧿':'crystal','🌧️':'esp-chuva','🌀':'esp-tornado','🪃':'rotate','📌':'star','🔱':'spark','🐝':'star','❄':'spark','☀':'sunrise','🪐':'esp-aurora','🗡️':'esp-lanca-aurora','🗡':'esp-lanca-aurora','⛓️':'esp-raio','⛓':'esp-raio','🌈':'esp-aurora','👻':'esp-fantasmas','☄️':'esp-meteoro','☄':'esp-meteoro','🌌':'esp-aurora','💥':'fire','🌟':'star','🧪':'flask','💰':'coin','🎁':'presente','⭐':'star','🔋':'spark','🫧':'shield','🚫':'proibido','✂️':'esp-ricochete','⏳':'clock','🩸':'heart','🔁':'esp-eco','☣️':'esp-enxame','🧱':'shield','💣':'esp-meteoro','🦉':'esp-sentinela','🔺':'bow','⭕':'esp-solar','➖':'esp-lanca-aurora'};
// U8: limpa qualquer texto de anuncio/canvas — tira pictogramas, ZWJ e seletores.
function desenharStatusInimigo(e,camX,camY){ // U8 losangos por estado
  const st=[];if(e.queimando>0)st.push('#fb923c');if(e.lento>0)st.push('#7dd3fc');
  if(e.veneno>0)st.push('#a3e635');if(e.marcadoLuz>0)st.push('#fef08a');if(e.medo>0)st.push('#c084fc');
  st.forEach((cor,i)=>{const x=e.x-camX+(i-(st.length-1)/2)*13,y=e.y-camY-e.raio-18;
    ctx.fillStyle=cor;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=1.2;ctx.beginPath();
    ctx.moveTo(x,y-5.5);ctx.lineTo(x+4.5,y);ctx.lineTo(x,y+5.5);ctx.lineTo(x-4.5,y);
    ctx.closePath();ctx.fill();ctx.stroke();});
}
function semEmoji(texto){
  return String(texto==null?'':texto)
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\uFE0F\u200D]/gu,'')
    .replace(/\s{2,}/g,' ').replace(/^[\s·:—-]+/,'').trim();
}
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
// v13.7 espetaculo procedural: cada semente define clima, cor e nome da
// noite (vagalumes, petalas, cinzas...). Particulas deterministicas por
// hash, teto pela qualidade, zero entidade nova no loop do jogo.
const CLIMAS=[
  {id:'vagalumes',nome:'Vagalumes',forma:'ponto',vel:14,balanco:26},
  {id:'polen',nome:'Pólen Dourado',forma:'ponto',vel:22,balanco:18},
  {id:'petalas',nome:'Pétalas ao Vento',forma:'petala',vel:34,balanco:42},
  {id:'cinzas',nome:'Cinzas Mornas',forma:'ponto',vel:28,balanco:14},
  {id:'neve',nome:'Neve Serena',forma:'floco',vel:30,balanco:24},
  {id:'chuva',nome:'Chuva Fina',forma:'risco',vel:260,balanco:4},
  {id:'estrelas',nome:'Estrelas Cadentes',forma:'risco',vel:150,balanco:8},
  {id:'nevoa',nome:'Névoa Baixa',forma:'nevoa',vel:10,balanco:30}
];
const CORES_NOITE=['Violeta','Dourada','Esmeralda','Carmesim','Celeste','Âmbar','Turquesa','Rosa','Índigo','Jade'];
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
    assinatura:ASSINATURAS[Math.floor(rng()*ASSINATURAS.length)],
    espetaculo:null
  };
  const clima=CLIMAS[Math.floor(rng()*CLIMAS.length)];
  mundo.espetaculo={clima:clima,matiz:Math.floor(rng()*360),
    intensidade:0.55+rng()*0.45,
    nome:'Noite de '+clima.nome+' '+CORES_NOITE[Math.floor(rng()*CORES_NOITE.length)]};
  regioesVisitadas=new Set(['0,0']);poisColetados=new Set();regiaoAtual='0,0';
  return mundo;
}
function anunciarMundo(){
  if(!mundo)return;
  anunciar(mundo.bioma.icone+' '+mundo.bioma.nome.toUpperCase()+' · '+mundo.assinatura.nome+' · '+(mundo.espetaculo?mundo.espetaculo.nome:''),mundo.bioma.cor);
  anunciar('Inimigos da noite: '+mundo.modificadores.map(m=>m.nome).join(' · '),'#e7f5ec');
}
function aplicarModificadorProcedural(e){
  const chance=(!modoDiario&&!modoInfinito&&typeof multiplicadoresCampanha==='function')?multiplicadoresCampanha().chanceMod:0.2;
  if(!mundo||e.chefe||Math.random()>chance)return e;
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
  {id:'ruina',icone:'🏛️',nome:'Ruína Dourada'},
  {id:'fenda',icone:'',nome:'Fenda do Abismo'},
  {id:'bauForte',icone:'',nome:'Baú Guardado'},
  {id:'santuarioTemp',icone:'',nome:'Santuário Ancestral'},
  {id:'orbeMoeda',icone:'',nome:'Orbe de Moeda'}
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

// v13.8 fendas e baus guardados (Diablo/PoE): lugar especial nao entrega
// de graca - guardioes nascem ao redor e a recompensa so vem ao limpar.
// Um evento por vez, teto de guardioes, sem emoji novo.
let eventoGuardado=null;
function nascerGuardiao(x,y,tipo,escala){
  const base={goblin:{raio:17,vida:26,vel:86,dano:11},orc:{raio:26,vida:320,vel:52,dano:24},
    elite:{raio:34,vida:950,vel:68,dano:28}}[tipo];
  const mc=(typeof modoDiario!=='undefined'&&!modoDiario&&typeof modoInfinito!=='undefined'&&!modoInfinito&&typeof multiplicadoresCampanha==='function')?multiplicadoresCampanha():{vida:1,dano:1,velocidade:1};
  const mVel=Number.isFinite(mc.velocidade)?mc.velocidade:1;
  const mVida=Number.isFinite(mc.vida)?mc.vida:1;
  const mDanoCamp=Number.isFinite(mc.dano)?mc.dano:1;
  const mDano=(typeof maldicao!=='undefined'&&maldicao===1)?2:1;
  if(typeof jogador!=='undefined'&&jogador&&Number.isFinite(jogador.x)&&Number.isFinite(jogador.y)){
    const dxJ=x-jogador.x,dyJ=y-jogador.y,dJ=Math.hypot(dxJ,dyJ);
    if(dJ<130){const ang=dJ>0.01?Math.atan2(dyJ,dxJ):Math.random()*Math.PI*2;x=jogador.x+Math.cos(ang)*145;y=jogador.y+Math.sin(ang)*145;}
  }
  const g={x:x,y:y,tipo:tipo,raio:base.raio,vida:Math.round(base.vida*escala*mVida),vidaMax:Math.round(base.vida*escala*mVida),
    velocidade:base.vel*mVel,dano:Math.round(base.dano*mDanoCamp*mDano),ataqueTimer:0,pisca:0,fase:Math.random()*10,
    lento:0,queimando:0,veneno:0,venenoDano:0,magiaTimer:2,guardiaoEvento:true};
  if(tipo==='elite'&&typeof afinidadeElite==='function')afinidadeElite(g);
  inimigos.push(g);return g;
}
function abrirEventoGuardado(poi){
  if(eventoGuardado||inimigos.length>120)return false;
  const escala=1+tempo/240,guardioes=[];
  if(poi.tipo.id==='fenda'){
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2;
      guardioes.push(nascerGuardiao(poi.x+Math.cos(a)*150,poi.y+Math.sin(a)*150,i%3===0?'orc':'goblin',escala));}
    anunciar('A Fenda do Abismo se abriu: derrote os 6 guardiões!','#c084fc');
  }else{
    guardioes.push(nascerGuardiao(poi.x,poi.y-120,'elite',escala));
    for(let i=0;i<4;i++){const a=i/4*Math.PI*2+0.7;
      guardioes.push(nascerGuardiao(poi.x+Math.cos(a)*130,poi.y+Math.sin(a)*130,'goblin',escala));}
    anunciar('Baú Guardado: um elite protege o tesouro!','#facc15');
  }
  eventoGuardado={tipo:poi.tipo.id,x:poi.x,y:poi.y,guardioes:guardioes};
  aneis.push({x:poi.x,y:poi.y,raio:16,max:210,cor:poi.tipo.id==='fenda'?'rgba(192,132,252,':'rgba(250,204,21,',vida:0.9});
  return true;
}
function atualizarEventoGuardado(){
  if(!eventoGuardado)return;
  const vivos=eventoGuardado.guardioes.filter(g=>g.vida>0&&inimigos.includes(g));
  if(vivos.length)return;
  const ev=eventoGuardado;eventoGuardado=null;
  if(ev.tipo==='fenda'){ouroExtra+=120;tentarLoot({x:ev.x,y:ev.y,tipo:'elite'});
    if(typeof evoluirAutomaticamente==='function'){evoluirAutomaticamente('fenda');evoluirAutomaticamente('fenda');}
    anunciar('Fenda fechada! +120 ouro, loot e 2 evoluções','#c084fc');
  }else{ouroExtra+=150;tentarLoot({x:ev.x,y:ev.y,tipo:'elite'});
    if(typeof evoluirAutomaticamente==='function')evoluirAutomaticamente('bauForte');
    anunciar('Baú Guardado aberto! +150 ouro, loot e evolução','#facc15');}
  aneis.push({x:ev.x,y:ev.y,raio:16,max:240,cor:'rgba(253,224,71,',vida:1});
}
function eventoGuardadoTeste(){return eventoGuardado?{tipo:eventoGuardado.tipo,
  vivos:eventoGuardado.guardioes.filter(g=>g.vida>0).length}:null;}
function matarGuardioesTeste(){if(eventoGuardado)for(const g of eventoGuardado.guardioes)g.vida=0;}
function abrirFendaTeste(){return abrirEventoGuardado({tipo:{id:'fenda'},x:jogador.x+200,y:jogador.y});}

// v14.1 santuarios temporarios + orbes de moeda (Diablo/PoE): o santuario
// ancestral da uma bencao forte por 45s (a cor do cristal diz qual e);
// o orbe de moeda rerrola uma mutacao (tira 1 nivel dela e concede outra
// evolucao), ou paga ouro se ainda nao ha mutacao. Sem menu, sem emoji.
const BENCAOS_SANTUARIO=[
  {id:'furia',nome:'Fúria Ancestral',cor:'#fb7185',desc:'+50% de dano por 45s'},
  {id:'vento',nome:'Vento Ancestral',cor:'#7dd3fc',desc:'+35% de velocidade por 45s'},
  {id:'ima',nome:'Ímã Ancestral',cor:'#fca5a5',desc:'orbes e itens vêm de longe por 45s'},
  {id:'aurora',nome:'Aurora Ancestral',cor:'#fde68a',desc:'escudo cheio, cura e proteção por 45s'}
];
function bencaoDoSantuario(poi){
  const h=Math.abs(Math.sin((poi?poi.x:0)*0.013+(poi?poi.y:0)*0.017+(mundo?mundo.semente:0)*0.001))%1;
  return BENCAOS_SANTUARIO[Math.floor(h*BENCAOS_SANTUARIO.length)%BENCAOS_SANTUARIO.length];
}
function ativarSantuarioTemp(poi){
  const b=bencaoDoSantuario(poi);
  if(b.id==='furia')efeitosItem.furia=Math.max(efeitosItem.furia,45);
  else if(b.id==='vento')efeitosItem.velocidade=Math.max(efeitosItem.velocidade,45);
  else if(b.id==='ima')efeitosItem.ima=Math.max(efeitosItem.ima,45);
  else{jogador.invencivel=Math.max(jogador.invencivel,3);
    jogador.vida=Math.min(jogador.vidaMax,jogador.vida+Math.round(jogador.vidaMax*0.3));
    if(typeof escudo!=='undefined')escudo=Math.max(escudo,60);}
  anunciar('Santuário Ancestral: '+b.nome+' — '+b.desc,b.cor);
  aneis.push({x:poi.x,y:poi.y,raio:16,max:190,cor:'rgba(253,224,71,',vida:0.9});
  return b.id;
}
let ultimoOrbeMoeda=null;
function usarOrbeMoeda(poi){
  const possuidas=Object.keys(mutacoes).filter(id=>mutacoes[id]>0);
  if(!possuidas.length){ouroExtra+=80;
    anunciar('Orbe de Moeda: sem mutação para trocar, virou +80 ouro','#facc15');return 'ouro';}
  const id=possuidas[Math.floor(Math.random()*possuidas.length)];
  const nome=(typeof MUTACOES!=='undefined'&&MUTACOES[id])?MUTACOES[id].nome:id;
  const antesTroca=mutacoes[id];
  mutacoes[id]--;if(mutacoes[id]<=0)delete mutacoes[id];
  ultimoOrbeMoeda={trocada:id,antes:antesTroca,depois:mutacoes[id]||0};
  const nova=(typeof evoluirAutomaticamente==='function')?evoluirAutomaticamente('orbeMoeda'):'';
  anunciar('Orbe de Moeda trocou '+nome+' por uma nova evolução','#facc15');
  aneis.push({x:poi.x,y:poi.y,raio:16,max:190,cor:'rgba(250,204,21,',vida:0.9});
  return id;
}
function santuarioTempTeste(){return ativarSantuarioTemp({x:jogador.x,y:jogador.y});}
function orbeMoedaTeste(){for(const k in mutacoes)delete mutacoes[k];mutacoes.ricochete=2;
  const trocada=usarOrbeMoeda({x:jogador.x,y:jogador.y});
  return {trocada:trocada,antes:ultimoOrbeMoeda?ultimoOrbeMoeda.antes:0,
    depois:ultimoOrbeMoeda?ultimoOrbeMoeda.depois:0,
    furia:efeitosItem.furia,velocidade:efeitosItem.velocidade,ima:efeitosItem.ima};}
function atualizarExploracao(entidade){
  atualizarEventoGuardado();
  if(!mundo||!entidade)return;
  const rx=Math.floor(entidade.x/TAM_REGIAO),ry=Math.floor(entidade.y/TAM_REGIAO);
  const chave=rx+','+ry;
  if(chave!==regiaoAtual){
    regiaoAtual=chave;
    if(!regioesVisitadas.has(chave)){
      regioesVisitadas.add(chave);
      const bioma=biomaDaRegiao(rx,ry);
      ouroExtra+=12;
      if(typeof falar==='function')falar('regiao');anunciar('🗺️ Nova região: '+bioma.icone+' '+bioma.nome+' · +12 ouro ('+regioesVisitadas.size+' regiões)',bioma.cor);
    }
  }
  const poi=poiDaRegiao(rx,ry);
  if(poi&&!poisColetados.has(poi.chave)&&Math.hypot(entidade.x-poi.x,entidade.y-poi.y)<74){
    poisColetados.add(poi.chave);
    if(poi.tipo.id==='fenda'||poi.tipo.id==='bauForte'){if(!abrirEventoGuardado(poi)){poisColetados.delete(poi.chave);return;}}
    else if(poi.tipo.id==='santuario'&&typeof evoluirAutomaticamente==='function')evoluirAutomaticamente('fonte');
    else if(poi.tipo.id==='bau'){ouroExtra+=60;if(typeof evoluirAutomaticamente==='function')evoluirAutomaticamente('bau');}
    else if(poi.tipo.id==='santuarioTemp')ativarSantuarioTemp(poi);
    else if(poi.tipo.id==='orbeMoeda')usarOrbeMoeda(poi);
    else if(poi.tipo.id==='fonte'){entidade.vida=Math.min(entidade.vidaMax,entidade.vida+Math.round(entidade.vidaMax*0.4));frascoCargas=Math.min(3,frascoCargas+1);if(typeof frascosPoE!=='undefined'&&frascosPoE.vida)frascosPoE.vida.cargas=Math.min(3,frascosPoE.vida.cargas+1);atualizarBotaoFrasco();}
    else{ouroExtra+=90;tentarLoot({x:poi.x,y:poi.y,tipo:'elite'});}
    if(poi.tipo.id!=='fenda'&&poi.tipo.id!=='bauForte'&&poi.tipo.id!=='santuarioTemp'&&poi.tipo.id!=='orbeMoeda')anunciar(poi.tipo.icone+' '+poi.tipo.nome+' descoberto explorando!','#fde68a');
    aneis.push({x:poi.x,y:poi.y,raio:16,max:170,cor:'rgba(253,224,71,',vida:0.8});
  }
}
// v13.6 caminhos com sentido: cada regiao tem um marco central e trilhas
// curvas ligando marco->marco vizinho e marco->lugar especial da regiao.
// Nada de objeto aleatorio: so lugares de fantasia desenhados (circulo de
// pedras, bau, fonte, arco quebrado), rotulo so quando o heroi esta perto.
function centroRegiao(rx,ry){return{x:rx*TAM_REGIAO+TAM_REGIAO/2+(hashRegiao(rx,ry,6)-0.5)*220,
  y:ry*TAM_REGIAO+TAM_REGIAO/2+(hashRegiao(rx,ry,7)-0.5)*220};}
function trilhaCurva(a,b,camX,camY,sal){
  const mx=(a.x+b.x)/2+(hashRegiao(Math.round(a.x/10),Math.round(b.y/10),sal)-0.5)*260;
  const my=(a.y+b.y)/2+(hashRegiao(Math.round(b.x/10),Math.round(a.y/10),sal+1)-0.5)*260;
  ctx.beginPath();ctx.moveTo(a.x-camX,a.y-camY);
  ctx.quadraticCurveTo(mx-camX,my-camY,b.x-camX,b.y-camY);ctx.stroke();
}
function desenharMapaExploravel(camX,camY){
  poisNaTela=[]; /* v26.3 */
  if(!mundo)return {trilhas:0,pois:0,visitados:0};
  const rx0=Math.floor(camX/TAM_REGIAO)-1,rx1=Math.floor((camX+W/Math.max(zoom,0.4))/TAM_REGIAO)+1;
  const ry0=Math.floor(camY/TAM_REGIAO)-1,ry1=Math.floor((camY+H/Math.max(zoom,0.4))/TAM_REGIAO)+1;
  let trilhas=0,pois=0,visitados=0;
  ctx.lineWidth=24;ctx.lineCap='butt';ctx.lineJoin='round';
  for(let rx=rx0;rx<=rx1;rx++)for(let ry=ry0;ry<=ry1;ry++){
    const c=centroRegiao(rx,ry);
    ctx.strokeStyle='rgba(196,154,96,.085)';
    trilhaCurva(c,centroRegiao(rx+1,ry),camX,camY,11);trilhas++; // liga ao vizinho leste
    trilhaCurva(c,centroRegiao(rx,ry+1),camX,camY,13);trilhas++; // liga ao vizinho sul
    const poi=poiDaRegiao(rx,ry);
    if(poi){ // v17.4 caminho permanente: coletar o item nao apaga a trilha
      ctx.strokeStyle=poisColetados.has(poi.chave)?'rgba(196,154,96,.05)':'rgba(196,154,96,.10)';
      trilhaCurva(c,poi,camX,camY,17);trilhas++;}
  }
  for(let rx=rx0;rx<=rx1;rx++)for(let ry=ry0;ry<=ry1;ry++){
    const poi=poiDaRegiao(rx,ry);
    if(!poi)continue;
    if(poisColetados.has(poi.chave)){poisNaTela.push({poi:poi,visitado:true});visitados++;}
    else{poisNaTela.push({poi:poi,visitado:false});pois++;} /* v26.3 desenhado na fila de profundidade */
  }
  return {trilhas:trilhas,pois:pois,visitados:visitados};
}
function coletarPoiTeste(){ // marca um POI vizinho como coletado p/ provar que a trilha fica
  const rx=Math.floor(jogador.x/TAM_REGIAO),ry=Math.floor(jogador.y/TAM_REGIAO);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const poi=poiDaRegiao(rx+i,ry+j);
    if(poi){poisColetados.add(poi.chave);return poi.chave;}}
  return null;
}
function desenharDecoracaoProcedural(x,y,p,bioma,chaveMundo){
  const b=bioma||(mundo?mundo.bioma:null);
  const tipo=b?b.decoracao:'pinheiro';
  const cor=b?b.cor:'#4ade80';
  if(tipo==='cristal'){
    ctx.fillStyle='rgba(0,0,0,.32)';ctx.beginPath();ctx.ellipse(x,y+9,18,6,0,0,7);ctx.fill();
    ctx.fillStyle=cor;ctx.globalAlpha=0.85;
    ctx.beginPath();ctx.moveTo(x,y-34);ctx.lineTo(x+13,y+8);ctx.lineTo(x-13,y+8);ctx.fill();
    ctx.globalAlpha=0.55;
    ctx.beginPath();ctx.moveTo(x+16,y-20);ctx.lineTo(x+25,y+8);ctx.lineTo(x+7,y+8);ctx.fill();
    ctx.globalAlpha=1;
  }else if(tipo==='cogumelo'){
    ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x,y+10,16,5.5,0,0,7);ctx.fill();
    ctx.fillStyle='#e7e5e4';ctx.fillRect(x-4,y-8,8,18);
    ctx.fillStyle=cor;ctx.beginPath();ctx.arc(x,y-8,19,Math.PI,0);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.85)';
    ctx.beginPath();ctx.arc(x-7,y-17,3.4,0,7);ctx.arc(x+6,y-21,2.6,0,7);ctx.fill();
  }else if(tipo==='ruina'){ // v17.4 arco quebrado de pedra irregular com hera, sem laje reta de painel
    ctx.fillStyle='#78716c';
    ctx.beginPath();ctx.moveTo(x-18,y+10);ctx.lineTo(x-15,y-26);ctx.lineTo(x-9,y-32);ctx.lineTo(x-6,y-8);ctx.lineTo(x-8,y+10);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(x+7,y+10);ctx.lineTo(x+9,y-14);ctx.lineTo(x+15,y-18);ctx.lineTo(x+17,y+10);ctx.closePath();ctx.fill();
    ctx.save();ctx.translate(x-4,y-33);ctx.rotate(-0.14);ctx.fillStyle='#a8a29e';
    ctx.beginPath();ctx.moveTo(-16,3);ctx.lineTo(-12,-4);ctx.lineTo(10,-5);ctx.lineTo(15,1);ctx.lineTo(6,5);ctx.lineTo(-8,5);ctx.closePath();ctx.fill();ctx.restore();
    ctx.fillStyle='#57534e';ctx.beginPath();ctx.ellipse(x+2,y+11,7,4,0,0,7);ctx.fill(); // pedra caida
    ctx.strokeStyle='rgba(74,222,128,.75)';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(x-13,y-28);ctx.quadraticCurveTo(x-7,y-12,x-14,y+6);ctx.stroke();
    ctx.beginPath();ctx.moveTo(x+12,y-16);ctx.quadraticCurveTo(x+16,y-4,x+11,y+8);ctx.stroke();
  }else if(tipo==='pedra'){
    desenharPedra(x,y,1.05,chaveMundo);
    ctx.fillStyle=cor;ctx.globalAlpha=0.8;
    ctx.beginPath();ctx.arc(x+8,y-12,3.2,0,7);ctx.fill();ctx.globalAlpha=1;
  }else{
    desenharPinheiro(x,y,0.85,'#166534','#14532d',chaveMundo);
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
  frascoCargas=Math.min(3,frascoCargas+0.04);if(typeof frascosPoE!=='undefined'&&frascosPoE.vida&&frascosPoE.vida.cargas<3)frascosPoE.vida.cargas=Math.min(3,Math.max(frascosPoE.vida.cargas,Math.floor(frascoCargas)));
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
  if(typeof usarFrascoPoE==='function')return usarFrascoPoE('vida');
  if(!jogando||pausado||frascoCargas<1||jogador.vida>=jogador.vidaMax)return false;
  frascoCargas-=1;
  const cura=Math.round(jogador.vidaMax*0.40);
  jogador.vida=Math.min(jogador.vidaMax,jogador.vida+cura);
  textos.push({x:jogador.x,y:jogador.y-64,texto:'+'+cura+' vida',cor:'#f87171',vida:1.2,grande:true});
  explosaoVisual(jogador.x,jogador.y,'#f87171',26,240);
  nota(660,0.25,0.05,'sine');nota(880,0.3,0.045,'sine');
  atualizarBotaoFrasco();
  return true;
}
function atualizarBotaoFrasco(){
  if(typeof atualizarHudFrascosPoE==='function')atualizarHudFrascosPoE();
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
  const durNoite=(typeof DURACAO_NOITE==='number'?DURACAO_NOITE:720);
  const fase=Math.floor(Math.min(1,(typeof tempo==='number'?tempo:0)/durNoite)*8);
  const chave=W+'x'+H+'c'+capitulo+'f'+fase;
  if(cacheP5.chave===chave)return cacheP5;
  const vinheta=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.42,W/2,H/2,Math.max(W,H)*0.78);
  vinheta.addColorStop(0,'rgba(0,0,0,0)');vinheta.addColorStop(1,'rgba(0,0,0,.42)');
  const luz=ctx.createRadialGradient(W/2,H/2,10,W/2,H/2,Math.max(W,H)*0.58);
  // v25.8 lua fria sutil para leitura noturna (sem luz solar artificial no meio da noite)
  luz.addColorStop(0,'rgba(186,230,253,0.045)');
  luz.addColorStop(0.55,'rgba(148,163,184,0.02)');
  luz.addColorStop(1,'rgba(15,23,42,0)');
  const chao=ctx.createLinearGradient(0,0,0,H);
  if(capitulo===4){chao.addColorStop(0,'rgba(69,26,3,.55)');chao.addColorStop(1,'rgba(0,0,0,.25)');}
  else if(capitulo===3){chao.addColorStop(0,'rgba(68,64,60,.5)');chao.addColorStop(1,'rgba(0,0,0,.3)');}
  else{const ceu=mundo?mundo.bioma.ceu:['rgba(20,83,45,.5)','rgba(2,20,10,.45)'];
    chao.addColorStop(0,ceu[0]);chao.addColorStop(1,ceu[1]);}
  cacheP5={chave:chave,vinheta:vinheta,luz:luz,chao:chao};
  return cacheP5;
}
function desenharProfundidadeP5(){
  // v23.0 piso limpo: removidas silhuetas gigantes que flutuavam sobre o chao em camera top-down
  return 0;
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
  $('chefePct').textContent=''; // v13.6 sem numero na barra do chefe
  $('chefeHud').classList.toggle('fase2',pct<=0.5);
  $('chefeHud').classList.toggle('fase3',pct<=0.25); // v14.5 fase final na barra
}
function desenharAuraChefeP6(e,camX,camY){ // cor do chefe, runas girando, fase 2 mais viva
  const corChefe={gorg:'74,222,128',bruxa:'192,132,252',cavaleiro:'251,146,60',vharok:'239,68,68'}[e.tipo]||'239,68,68';
  const fase2=e.vida<=e.vidaMax*0.5,fase3=e.vida<=e.vidaMax*0.25,pulso=0.5+0.5*Math.sin(tempo*(fase3?13:fase2?9:5));
  const bx=e.x-camX,by=e.y-camY,raioAura=e.raio+12+pulso*(fase2?7:4);
  ctx.strokeStyle='rgba('+corChefe+','+(0.30+0.30*pulso)+')';ctx.lineWidth=fase2?4.5:3.5;
  ctx.beginPath();ctx.ellipse(bx,by+e.raio*0.55,raioAura,raioAura*0.42,0,0,7);ctx.stroke(); // anel no chao
  ctx.lineWidth=3;ctx.lineCap='round';
  const giro=tempo*(fase3?2.4:fase2?1.5:0.8); // v14.5 runas giram mais na fase final
  for(let rI=0;rI<8;rI++){const a0=giro+rI*Math.PI/4; // runas: 8 arcos curtos girando
    ctx.beginPath();ctx.ellipse(bx,by+e.raio*0.55,raioAura+5,(raioAura+5)*0.42,0,a0,a0+0.38);ctx.stroke();}
  // U8: coroa desenhada sobre o chefe no lugar do rosto em emoji
  const cyC=by-e.raio*1.18+Math.sin(tempo*9+e.x*0.05)*2.4, cw=e.raio*0.42;
  ctx.fillStyle='#facc15';ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=1.6;
  ctx.beginPath();ctx.moveTo(bx-cw,cyC+cw*0.55);ctx.lineTo(bx-cw,cyC-cw*0.35);ctx.lineTo(bx-cw*0.45,cyC+cw*0.12);
  ctx.lineTo(bx,cyC-cw*0.6);ctx.lineTo(bx+cw*0.45,cyC+cw*0.12);ctx.lineTo(bx+cw,cyC-cw*0.35);
  ctx.lineTo(bx+cw,cyC+cw*0.55);ctx.closePath();ctx.fill();ctx.stroke();
}

function chefeAtualRef(){return chefeAtual;} // P6 acesso p/ teste
// v13.5 acessos p/ teste: ima, presente e agenda de chefes
function ativarImaTeste(){efeitosItem.ima=9;sementes=[{x:jogador.x+600,y:jogador.y,valor:5,grande:true}];}
function distanciaOrbeTeste(){return sementes.length?Math.hypot(sementes[0].x-jogador.x,sementes[0].y-jogador.y):0;}
function cairPresenteTeste(){inimigos.push({x:jogador.x+40,y:jogador.y,tipo:'elite',raio:34,vida:0,vidaMax:10,velocidade:0,dano:1,ataqueTimer:9,pisca:0,fase:0,lento:0,queimando:0,veneno:0,venenoDano:0,magiaTimer:9});}
function qtdPresenteTeste(){return bau?(bau.qtd||2):0;}
function abrirPresenteTeste(){if(bau){bau.x=jogador.x;bau.y=jogador.y;}}
function tempoTeste(t){tempo=t;}
function vidaHeroiTeste(){return jogador.vida;} // v13.6
function cargasFrascoTeste(){return frascoCargas;}

// v13.7 desenho do espetaculo: aurora fina na cor da noite + clima da
// semente. Deterministico (hash por indice), teto 26 particulas e some
// no modo economia. Sem alocacao por frame alem de strings de cor.
function desenharEspetaculo(){
  if(!mundo||!mundo.espetaculo)return 0;
  if(typeof qualidade==='number'&&qualidade<0.3)return 0;
  const esp=mundo.espetaculo,clima=esp.clima,t=(typeof tempo==='number'?tempo:0);
  // aurora: duas fitas senoidais bem transparentes no topo da tela
  if(typeof qualidade!=='number'||qualidade>=0.45){
    for(let f=0;f<2;f++){
      ctx.fillStyle='hsla('+((esp.matiz+f*36)%360)+',85%,65%,'+(0.045-f*0.015)+')';
      ctx.beginPath();ctx.moveTo(0,0);
      for(let x=0;x<=W;x+=48)ctx.lineTo(x,34+f*30+Math.sin(x*0.004+t*0.25+f*1.7)*20);
      ctx.lineTo(W,0);ctx.closePath();ctx.fill();
    }
  }
  const tetoBase=Math.round(26*esp.intensidade*(typeof qualidade==='number'?Math.max(0.4,qualidade):1));
  const teto=clima.id==='vagalumes'?Math.min(tetoBase,7):tetoBase; // v17.4 vagalumes raros, sem poluir
  let desenhadas=0;
  for(let i=0;i<teto;i++){
    const h1=hashP5(i*3+1,mundo.semente%997),h2=hashP5(i*7+2,mundo.semente%991);
    const queda=(h2*H+t*clima.vel*(0.6+h1*0.7))%(H+60)-30;
    const x=((h1*(W+80)+Math.sin(t*0.7+i*1.9)*clima.balanco)%(W+80)+(W+80))%(W+80)-40;
    const y=clima.id==='vagalumes'?((h2*H+Math.sin(t*0.5+i*2.3)*36)%H+H)%H:queda;
    const brilho=clima.id==='vagalumes'?0.2+0.45*Math.abs(Math.sin(t*1.6+i*2.1)):0.5;
    ctx.fillStyle='hsla('+esp.matiz+',90%,78%,'+(0.28*brilho+0.12)+')';
    ctx.strokeStyle=ctx.fillStyle;
    if(clima.forma==='risco'){ctx.lineWidth=1.6;ctx.beginPath();
      ctx.moveTo(x,y);ctx.lineTo(x-(clima.id==='chuva'?3:16),y+(clima.id==='chuva'?15:7));ctx.stroke();}
    else if(clima.forma==='petala'){ctx.save();ctx.translate(x,y);ctx.rotate(t*1.3+i);
      ctx.beginPath();ctx.ellipse(0,0,5.5,2.8,0,0,7);ctx.fill();ctx.restore();}
    else if(clima.forma==='nevoa'){ctx.beginPath();ctx.ellipse(x,H-40-h1*90,90+h2*70,16,0,0,7);ctx.fill();}
    else{ctx.beginPath();ctx.arc(x,y,clima.forma==='floco'?2.6:2.2,0,7);ctx.fill();
      if(clima.id==='vagalumes'){ctx.beginPath();ctx.arc(x,y,4,0,7);
        ctx.fillStyle='hsla('+esp.matiz+',95%,80%,'+(0.07*brilho)+')';ctx.fill();}}
    desenhadas++;
  }
  return desenhadas;
}
function espetaculoTeste(){return mundo&&mundo.espetaculo?{nome:mundo.espetaculo.nome,clima:mundo.espetaculo.clima.id,matiz:mundo.espetaculo.matiz}:null;}

// P8 v13.9 transicoes: anuncios e textos flutuantes entram/saem suaves
// (fade-in 0.18s, fade-out 0.35s, anuncio grande com pilula de vidro).
// So desenha o que ja existe: nenhuma entidade nova, custo ~zero.
function alfaTextoP8(t){
  const idade=t.idade||0;
  return Math.max(0,Math.min(1,idade/0.18,t.vida/0.35));
}
function desenharTextosP8(camX,camY){
  ctx.textAlign='center';
  for(const t of textos){
    const a=alfaTextoP8(t);if(a<=0)continue;
    const x=t.x-camX,y=t.y-camY-(t.grande?Math.max(0,6-(t.idade||0)*30):0);
    ctx.globalAlpha=a;
    ctx.font=t.grande?'bold 16px system-ui':t.critico?'bold 16px system-ui':'bold 12px system-ui';
    if(t.grande){ // pilula discreta atras do anuncio, largura do texto
      const larg=Math.min(W-24,((ctx.measureText(t.texto)||{}).width||120)+28); // guarda: canvas sem measureText nao trava o loop
      ctx.fillStyle='rgba(3,16,9,.62)';
      ctx.beginPath();
      if(ctx.roundRect)ctx.roundRect(x-larg/2,y-21,larg,30,15);else ctx.rect(x-larg/2,y-21,larg,30);
      ctx.fill();
      ctx.strokeStyle='rgba(253,224,71,.35)';ctx.lineWidth=1;ctx.stroke();
    }
    ctx.fillStyle=t.cor;ctx.strokeStyle='rgba(0,0,0,.65)';ctx.lineWidth=3;
    const limpo=semEmoji(t.texto);ctx.strokeText(limpo,x,y);ctx.fillText(limpo,x,y);
  }
  ctx.globalAlpha=1;
}
function alfaTextoTeste(idade,vida){return alfaTextoP8({idade:idade,vida:vida});}

function protegerHeroiTeste(){jogador.vida=jogador.vidaMax=99999;jogador.invencivel=9999;}
function alfaHeroi(){return (typeof invisivel!=='undefined'&&invisivel>0)?0:1;} // v17.4 corpo some de verdade
function forcarInvisivelTeste(seg){invisivel=seg===undefined?3:seg;return {invisivel:invisivel,alfa:alfaHeroi()};}
function liberarEspecialTeste(id){recargasEspeciais[id]=0;pausado=false;escolhendo=false;jogando=true;}
function ligarEspecialTeste(id){if(typeof especiaisLigados!=='undefined'&&!especiaisLigados.includes(id))especiaisLigados.push(id);if(typeof garantirEspecialContinuo==='function')garantirEspecialContinuo(id,1);pausado=false;escolhendo=false;jogando=true;}
function desligarEspeciaisTeste(){if(typeof especiaisLigados!=='undefined')especiaisLigados.length=0;if(typeof efeitosDuracao!=='undefined')efeitosDuracao.length=0;pausado=false;escolhendo=false;jogando=true;} // v17.2 continuo tambem sai
function empilharFontesTeste(){jogador.flechasExtra=3;mutacoes.bifurcacao=2;mutacoes.cone=2;if(!inimigos.length)inimigos.push({x:jogador.x+200,y:jogador.y,raio:17,vida:9999,vidaMax:9999,velocidade:0,dano:0,tipo:'goblin',pisca:0,fase:0,lento:0,queimando:0,veneno:0});} // v18.0
function contarFlechasTeste(){return flechas.length;}
function contarExtrasTeste(){return flechas.filter(f=>f.fonte&&f.fonte!=='basico').length;} // v18.3
function ultimaFlechaTeste(){return flechas[flechas.length-1];}
function forcarOrbesTeste(nivel){if(nivel>0)mutacoes.orbes=nivel;else delete mutacoes.orbes;orbeTimer=0;atualizarOrbes(0.01);}
function estadoTeste(){return {jogando,pausado,escolhendo,tempo,vida:jogador.vida,efeitos:resumoEspeciaisDuracao()};}

// P10 leitura final: qualidade adaptativa cai rapido sob pressao e
// recupera devagar (passo a cada ~4s bons) so com folga de verdade;
// modo economia trava a recuperacao. Sem custo por frame alem de contadores.
function ajustarQualidadeP10(dtBruto){
  if(dtBruto>0.026){framesBons=0;framesLentos++;
    if(framesLentos>24&&qualidade>0.25){qualidade=Math.max(0.25,qualidade-0.25);framesLentos=0;}}
  else{framesLentos=Math.max(0,framesLentos-2);
    if(dtBruto>0&&dtBruto<0.02&&qualidade<1&&!(typeof economia!=='undefined'&&economia)){
      if(++framesBons>240){qualidade=Math.min(1,qualidade+0.25);framesBons=0;}}
    else framesBons=0;}
  return qualidade;
}
function qualidadeTesteP10(q){if(q!==undefined){qualidade=q;framesLentos=0;framesBons=0;}return qualidade;}


// v17.6 enxames de verdade (pedido do Darlan 07:58: chegadas cadenciadas
// demais). A cada ~16s (menos na Lua de Sangue) um enxame tematico chega
// em arco de uma direcao so, cercando; tamanho cresce com a noite
// (6 -> 16). Respeita o teto unico de 110 inimigos vivos: o que nao cabe
// espera na fila da onda e entra conforme a horda cai.
let enxameTimer=10,filaEnxame=[],ultimoEnxame=null,avisoEnxame=null;
function reiniciarMundoNoite(){eventoGuardado=null;enxameTimer=10;filaEnxame=[];ultimoEnxame=null;avisoEnxame=null;}
const TEMAS_ENXAME=[
  {nome:'Enxame de morcegos',tipo:'morcego',cor:'#c4b5fd',desde:20},
  {nome:'Horda de goblins',tipo:'goblin',cor:'#86efac',desde:0},
  {nome:'Nuvem de aranhas',tipo:'aranha',cor:'#fca5a5',desde:110},
  {nome:'Alcateia de lobos',tipo:'lobo',cor:'#cbd5e1',desde:180},
  {nome:'Barris rolando',tipo:'barril',cor:'#fdba74',desde:170},
  {nome:'Cerco de xamãs',tipo:'xama',cor:'#67e8f9',desde:200},
  {nome:'Orcs em marcha',tipo:'orc',cor:'#fde68a',desde:150}];
function tamanhoEnxame(t){const extra=(typeof modoDiario!=='undefined'&&!modoDiario&&typeof modoInfinito!=='undefined'&&!modoInfinito&&typeof multiplicadoresCampanha==='function')?multiplicadoresCampanha().enxame:0;return Math.min(24,6+Math.floor((t===undefined?tempo:t)/45)+extra);} // v18.6 enxame cresce com a noite
function soltarEnxame(){
  const temas=TEMAS_ENXAME.filter(x=>tempo>=x.desde);
  const tema=temas[Math.floor(Math.random()*temas.length)];
  const centro=Math.random()*Math.PI*2,total=tamanhoEnxame();
  for(let i=0;i<total;i++){
    const fracao=total===1?0:(i/(total-1)-0.5);
    filaEnxame.push({angulo:centro+fracao*1.15,tipo:tema.tipo,extra:-10+(i%3)*36,doEnxame:true});
  }
  ultimoEnxame={nome:tema.nome,tipo:tema.tipo,total:total,tempo:tempo,angulo:centro,cor:tema.cor};
  avisoEnxame={angulo:centro,cor:tema.cor,nome:tema.nome,vida:2.8,vidaMax:2.8};
  anunciar(tema.nome+' se aproximando! ('+total+')',tema.cor);
  return ultimoEnxame;
}
function atualizarEnxame(dt,luaDeSangue){
  if(avisoEnxame){avisoEnxame.vida-=dt;if(avisoEnxame.vida<=0)avisoEnxame=null;}
  let soltou=0;
  while(filaEnxame.length&&inimigos.length<110&&soltou<5){nascerInimigo(filaEnxame.shift());soltou++;}
  enxameTimer-=dt;
  if(enxameTimer<=0){soltarEnxame();enxameTimer=(luaDeSangue?9:16)+Math.random()*5;}
}
function enxameTeste(){return {timer:enxameTimer,fila:filaEnxame.length,ultimo:ultimoEnxame,tamanho:tamanhoEnxame()};}
