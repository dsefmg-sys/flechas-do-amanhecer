// Combinações da build — despertam sozinhas quando os ingredientes entram.
const COMBINACOES=[
  {id:'plasma',icone:'⚡🔥',nome:'Plasma',cor:'#f0abfc',desc:'fogo e raio explodem juntos',
    tem:()=>jogador.armas.fogo&&jogador.armas.raio},
  {id:'geada',icone:'❄️☠️',nome:'Geada Venenosa',cor:'#a7f3d0',desc:'gelo prende e veneno corrói',
    tem:()=>jogador.armas.gelo&&jogador.armas.veneno},
  {id:'tempestadeFogo',icone:'🌪️🔥',nome:'Tempestade de Fogo',cor:'#fb923c',desc:'vento espalha queimadura',
    tem:()=>jogador.armas.vento&&jogador.armas.fogo},
  {id:'chuvaLaminas',icone:'🌧️🔱',nome:'Chuva de Lâminas',cor:'#93c5fd',desc:'a chuva passiva cai multiplicada',
    tem:()=>nivelMutacao('chuva')&&nivelMutacao('bifurcacao')},
  {id:'bumerangueEspiral',icone:'🌀🌙',nome:'Bumerangue Espiral',cor:'#f0abfc',desc:'projéteis que voltam soltam lâminas laterais',
    tem:()=>nivelMutacao('espiral')&&nivelMutacao('bumerangue')},
  {id:'ricochetePerfurante',icone:'🪃📌',nome:'Ricochete Perfurante',cor:'#7dd3fc',desc:'saltos não perdem força',
    tem:()=>nivelMutacao('ricochete')&&nivelMutacao('perfuracao')},
  {id:'novaOrbital',icone:'🪐🌟',nome:'Nova Orbital',cor:'#facc15',desc:'lâminas orbitais podem explodir em luz',
    tem:()=>nivelMutacao('orbital')&&nivelMutacao('nova')},
  {id:'giganteArea',icone:'🗡️💥',nome:'Gigante de Área',cor:'#fde047',desc:'projéteis gigantes causam dano em área ao acertar',
    tem:()=>nivelMutacao('gigante')&&nivelMutacao('area')},
  {id:'cadeiaVeloz',icone:'⛓️💨',nome:'Cadeia Veloz',cor:'#fde047',desc:'raios em cadeia mantêm quase toda a força',
    tem:()=>nivelMutacao('cadeia')&&nivelMutacao('veloz')},
  {id:'elementalCompleto',icone:'🌈',nome:'Elemental Completo',cor:'#f0abfc',desc:'quatro elementos disparam uma aurora de flechas',
    tem:()=>['fogo','gelo','raio','veneno'].filter(tipo=>jogador.armas[tipo]).length>=4},
  {id:'lequeChamas',icone:'🔥🔱',nome:'Leque de Chamas',cor:'#fb923c',desc:'fogo abre em leque largo e incendeia a área',
    tem:()=>jogador.armas.fogo&&nivelMutacao('bifurcacao')},
  {id:'redemoinhoCongelante',icone:'❄️🌀',nome:'Redemoinho Congelante',cor:'#7dd3fc',desc:'gelo curva forte e congela ao redor do impacto',
    tem:()=>jogador.armas.gelo&&nivelMutacao('espiral')},
  {id:'arcoEletrico',icone:'⚡🌙',nome:'Arco Elétrico',cor:'#fde047',desc:'raio que volta solta descargas pelo caminho',
    tem:()=>jogador.armas.raio&&nivelMutacao('bumerangue')},
  {id:'anelToxico',icone:'☠️🪐',nome:'Anel Tóxico',cor:'#4ade80',desc:'lâminas orbitais envenenam tudo que tocam',
    tem:()=>jogador.armas.veneno&&nivelMutacao('orbital')},
  {id:'laminasVento',icone:'🌪️🪃',nome:'Lâminas de Vento',cor:'#e2e8f0',desc:'ricochetes de vento empurram a horda',
    tem:()=>jogador.armas.vento&&nivelMutacao('ricochete')},
  {id:'orbesElementais',icone:'🔮🌈',nome:'Orbes Elementais',cor:'#c084fc',desc:'orbes atiram mais rápido com os elementos da build',
    tem:()=>nivelMutacao('orbes')&&['fogo','gelo','raio','veneno','vento','luz','sombra'].filter(tipo=>jogador.armas[tipo]).length>=2},
  {id:'combustaoToxica',icone:'🔥☠️',nome:'Combustão Tóxica',cor:'#a3e635',desc:'queimando + envenenado explode em nuvem tóxica',
    tem:()=>jogador.armas.fogo&&jogador.armas.veneno},
  {id:'choqueTermico',icone:'❄️🔥',nome:'Choque Térmico',cor:'#fda4af',desc:'congelado + queimando estilhaça com dano brutal',
    tem:()=>jogador.armas.gelo&&jogador.armas.fogo},
  {id:'pesteCongelada',icone:'☠️❄️',nome:'Peste Congelada',cor:'#67e8f9',desc:'veneno em alvo lento espalha para os vizinhos',
    tem:()=>jogador.armas.veneno&&jogador.armas.gelo},
  {id:'condutorGlacial',icone:'⚡❄️',nome:'Condutor Glacial',cor:'#fde68a',desc:'raio em alvo congelado salta mais longe',
    tem:()=>jogador.armas.raio&&jogador.armas.gelo},
  {id:'fagulhaVentania',icone:'🌪️🔥',nome:'Fagulha na Ventania',cor:'#fdba74',desc:'vento espalha o fogo para a horda',
    tem:()=>jogador.armas.vento&&jogador.armas.fogo},
  {id:'campoChamas',icone:'🔥🌋',nome:'Campo de Chamas',cor:'#fb923c',desc:'impactos de fogo deixam chão queimando',
    tem:()=>jogador.armas.fogo&&nivelMutacao('area')},
  {id:'lagoGelo',icone:'❄️🧊',nome:'Lago de Gelo',cor:'#7dd3fc',desc:'impactos de gelo deixam lago que congela',
    tem:()=>jogador.armas.gelo&&nivelMutacao('area')},
  {id:'pantanoToxico',icone:'☠️🟢',nome:'Pântano Tóxico',cor:'#4ade80',desc:'impactos de veneno deixam pântano venenoso',
    tem:()=>jogador.armas.veneno&&nivelMutacao('area')},
  {id:'trilhaRaios',icone:'⚡✨',nome:'Trilha de Raios',cor:'#fde047',desc:'seus passos deixam faíscas que eletrocutam',
    tem:()=>jogador.armas.raio&&nivelMutacao('veloz')},
  {id:'circuloVento',icone:'🌪️⭕',nome:'Círculo de Vento',cor:'#e2e8f0',desc:'anel de vento empurra monstros para longe',
    tem:()=>jogador.armas.vento&&nivelMutacao('orbital')},
  {id:'orbesFantasmas',icone:'👻🔮',nome:'Orbes Fantasmas',cor:'#e2e8f0',desc:'invisível, orbes causam dano dobrado',
    tem:()=>nivelMutacao('orbes')&&nivelMutacao('invisibilidade')},
  {id:'escudoOrbital',icone:'🛡️🔮',nome:'Escudo Orbital',cor:'#7dd3fc',desc:'escudo cheio acelera orbes; ao quebrar, nova',
    tem:()=>nivelMutacao('escudo')&&nivelMutacao('orbes')},
  {id:'sombraEscudada',icone:'👻🛡️',nome:'Sombra Escudada',cor:'#c4b5fd',desc:'sumir recarrega o escudo; quebrar some você',
    tem:()=>nivelMutacao('invisibilidade')&&nivelMutacao('escudo')},
  {id:'orbesSentinelas',icone:'🔮🗡️',nome:'Orbes Sentinelas',cor:'#f0abfc',desc:'lâminas orbitais e orbes se fortalecem',
    tem:()=>nivelMutacao('orbes')&&nivelMutacao('orbital')},
  {id:'armaduraArcana',icone:'🛡️✨',nome:'Armadura Arcana',cor:'#fde68a',desc:'armadura avançada recarrega o escudo rápido',
    tem:()=>nivelMutacao('escudo')&&armadura>=2},
  {id:'meteoroVulcanico',icone:'☄️🌋',nome:'Meteoro Vulcânico',cor:'#fb923c',desc:'meteoro deixa campo de chamas',
    tem:()=>especiaisEquipados.includes('meteoro')&&jogador.armas.fogo},
  {id:'tornadoToxico',icone:'🌪️☠️',nome:'Tornado Tóxico',cor:'#a3e635',desc:'tornado envenena e arrasta a horda',
    tem:()=>especiaisEquipados.includes('tornado')&&jogador.armas.veneno},
  {id:'fantasmasInvisiveis',icone:'👻🌌',nome:'Fantasmas Invisíveis',cor:'#e2e8f0',desc:'flechas fantasmas te deixam invisível',
    tem:()=>especiaisEquipados.includes('fantasmas')&&nivelMutacao('invisibilidade')},
  {id:'solarEscudado',icone:'☀️🛡️',nome:'Sol Escudado',cor:'#fde047',desc:'explosão solar recarrega escudo e cura',
    tem:()=>especiaisEquipados.includes('solar')&&nivelMutacao('escudo')},
  {id:'nevascaEterna',icone:'❄️🧊',nome:'Nevasca Eterna',cor:'#7dd3fc',desc:'nevasca deixa lagos de gelo pelo campo',
    tem:()=>especiaisEquipados.includes('nevasca')&&jogador.armas.gelo},
  {id:'portalOrbital',icone:'🌌🔮',nome:'Portal Orbital',cor:'#f0abfc',desc:'portal da aurora dispara os orbes em rajada',
    tem:()=>especiaisEquipados.includes('aurora')&&nivelMutacao('orbes')},
  {id:'olhoExplosivo',icone:'🦅💥',nome:'Olho Explosivo',cor:'#fde047',desc:'críticos do Olho de Falcão explodem em área',
    tem:()=>reliquias.includes('falcao')&&nivelMutacao('bifurcacao')},
  {id:'botasSombra',icone:'🌫️👻',nome:'Botas da Sombra',cor:'#c4b5fd',desc:'Botas de Névoa prolongam a invisibilidade',
    tem:()=>reliquias.includes('nevoa')&&nivelMutacao('invisibilidade')},
  {id:'coracaoEscudado',icone:'🫀🛡️',nome:'Coração Escudado',cor:'#fca5a5',desc:'coletar vida recarrega o escudo arcano',
    tem:()=>reliquias.includes('coracao')&&nivelMutacao('escudo')},
  {id:'cristalSentinela',icone:'💠🔮',nome:'Cristal Sentinela',cor:'#67e8f9',desc:'Cristal Arcano fortalece ainda mais os orbes',
    tem:()=>reliquias.includes('presa')&&nivelMutacao('orbes')},
  {id:'bolsaDourada',icone:'👝💥',nome:'Bolsa Dourada',cor:'#fde047',desc:'coletar ouro explode e rende ouro extra',
    tem:()=>reliquias.includes('bolsa')&&nivelMutacao('area')},
  {id:'imaOrbital',icone:'🧿🔮',nome:'Ímã Orbital',cor:'#f0abfc',desc:'orbes puxam orbes de XP de muito longe',
    tem:()=>reliquias.includes('ima')&&nivelMutacao('orbes')},
  {id:'vorticePlasma',icone:'🔥⚡🌀',nome:'Vórtice de Plasma',cor:'#f0abfc',desc:'projéteis em espiral de fogo e raio explodem ao acertar',
    tem:()=>jogador.armas.fogo&&jogador.armas.raio&&nivelMutacao('espiral')},
  {id:'pesteGelada',icone:'❄️☠️🪐',nome:'Anel da Peste Gelada',cor:'#a5f3fc',desc:'lâminas orbitais envenenam e congelam',
    tem:()=>jogador.armas.gelo&&jogador.armas.veneno&&nivelMutacao('orbital')},
  {id:'tempestadeApocaliptica',icone:'🌪️🔥🌧️',nome:'Tempestade Apocalíptica',cor:'#fb923c',desc:'chuva passiva deixa campos de chamas',
    tem:()=>jogador.armas.vento&&jogador.armas.fogo&&nivelMutacao('chuva')},
  {id:'trindadeSombria',icone:'👻🛡️🔮',nome:'Trindade Sombria',cor:'#c4b5fd',desc:'invisível e escudado, os orbes causam dano triplo',
    tem:()=>nivelMutacao('invisibilidade')&&nivelMutacao('escudo')&&nivelMutacao('orbes')},
  {id:'olhoDestino',icone:'🦅🎯💥',nome:'Olho do Destino',cor:'#fde047',desc:'precisão alta faz críticos ricochetearem para outro monstro',
    tem:()=>reliquias.includes('falcao')&&atributos.precisao>=5&&nivelMutacao('bifurcacao')},
  {id:'coracaoNevoa',icone:'🫀🌫️🛡️',nome:'Coração da Névoa',cor:'#fca5a5',desc:'escudo quebrado cura e te deixa invisível',
    tem:()=>reliquias.includes('coracao')&&reliquias.includes('nevoa')&&nivelMutacao('escudo')},
  {id:'eclipse',icone:'☀️🌑',nome:'Eclipse',cor:'#f0abfc',desc:'a luz detona espalhando medo da sombra',
    tem:()=>jogador.armas.luz&&jogador.armas.sombra},
  {id:'auroraEscudada',icone:'☀️🛡️',nome:'Aurora Escudada',cor:'#fef08a',desc:'detonar a marca de luz recarrega o escudo',
    tem:()=>jogador.armas.luz&&nivelMutacao('escudo')},
  {id:'mantoSombrio',icone:'🌑👻',nome:'Manto Sombrio',cor:'#c084fc',desc:'sombra drena mais e o medo dura mais',
    tem:()=>jogador.armas.sombra&&nivelMutacao('invisibilidade')}
];
function temCombinacao(id){return combinacoesAtivas.includes(id);}
function verificarCombinacoes(){
  for(const combinacao of COMBINACOES){
    if(combinacao.tem()&&!temCombinacao(combinacao.id)){
      combinacoesAtivas.push(combinacao.id);
      registrarNaColecao(combinacao);
      anunciar('✨ COMBINAÇÃO DESPERTOU: '+combinacao.icone+' '+combinacao.nome+' — '+combinacao.desc,combinacao.cor);
      explosaoDeRecompensa(jogador.x,jogador.y,combinacao.cor,56);
      aneis.push({x:jogador.x,y:jogador.y,raio:16,max:240,cor:'rgba(240,171,252,',vida:0.9});
      nota(659,0.32,0.055,'triangle');nota(988,0.36,0.05,'sine');nota(1319,0.42,0.045,'sine');
      if(typeof navigator!=='undefined'&&navigator.vibrate)navigator.vibrate([25,40,25]);
    }
  }
  verificarFormaLendaria();
}

// C9: forma lendária da build completa, conforme o estilo de upgrade.
const FORMAS_LENDARIAS={
  equilibrado:{icone:'🌅',nome:'Lenda do Amanhecer',cor:'#fde047'},
  agressivo:{icone:'⚔️',nome:'Deus da Guerra',cor:'#f87171'},
  defensivo:{icone:'🛡️',nome:'Guardião Eterno',cor:'#7dd3fc'},
  arcano:{icone:'🔮',nome:'Arquimago da Aurora',cor:'#c084fc'},
  veloz:{icone:'💨',nome:'Sombra do Vento',cor:'#a7f3d0'},
  sortudo:{icone:'🍀',nome:'Favorito da Fortuna',cor:'#a3e635'}
};
function verificarFormaLendaria(){
  if(formaLendaria||!jogador)return;
  const elementos=['fogo','gelo','raio','veneno','vento','luz','sombra'].filter(t=>jogador.armas[t]).length;
  const pontos=Object.values(atributos).reduce((a,b)=>a+b,0);
  if(combinacoesAtivas.length<5||elementos<3||pontos<18)return;
  formaLendaria=estiloAtual().id;
  formaTimer=0.5;
  armadura=5;
  jogador.dano*=1.25;
  jogador.vidaMax+=30;
  jogador.vida=Math.min(jogador.vidaMax,jogador.vida+30);
  orbeDano*=1.35;
  critBonus+=0.05;
  escudo=Math.max(escudo,nivelMutacao('escudo')*28);
  const forma=FORMAS_LENDARIAS[formaLendaria];
  anunciar(forma.icone+' FORMA LENDÁRIA: '+forma.nome.toUpperCase()+'!',forma.cor);
  cartaoChefe={texto:forma.icone+' '+forma.nome,vida:2.6};
  explosaoDeRecompensa(jogador.x,jogador.y,forma.cor,90);
  aneis.push({x:jogador.x,y:jogador.y,raio:24,max:340,cor:'rgba(253,224,71,',vida:1.1});
  clarao=1;tremida=1;
  nota(392,0.5,0.06,'triangle');nota(587,0.5,0.055,'sine');
  nota(784,0.6,0.05,'sine');nota(1175,0.7,0.045,'triangle');
  if(typeof navigator!=='undefined'&&navigator.vibrate)navigator.vibrate([60,50,60,50,120]);
}

function atualizarFormaLendaria(dt){
  if(formaLendaria){
    formaTimer-=dt;
    if(formaTimer<=0){
      formaTimer=5;
      const forma=FORMAS_LENDARIAS[formaLendaria];
      explosaoVisual(jogador.x,jogador.y,forma.cor,44,420);
      aneis.push({x:jogador.x,y:jogador.y,raio:20,max:230,cor:'rgba(253,224,71,',vida:0.8});
      for(const e of inimigos)if(e.vida>0&&Math.hypot(e.x-jogador.x,e.y-jogador.y)<235){
        e.vida-=danoAtual()*1.6;e.pisca=0.16;
        const a=Math.atan2(e.y-jogador.y,e.x-jogador.x);
        e.x+=Math.cos(a)*46;e.y+=Math.sin(a)*46;
      }
      nota(523,0.3,0.045,'triangle');nota(784,0.34,0.04,'sine');
    }
  }
}
function desenharAuraLendaria(px,py){
  if(formaLendaria){
    const forma=FORMAS_LENDARIAS[formaLendaria];
    const raioL=56+Math.sin(tempo*5)*4;
    ctx.strokeStyle=forma.cor;ctx.lineWidth=2.6;ctx.globalAlpha=0.55;
    ctx.beginPath();ctx.arc(px,py,raioL,0,7);ctx.stroke();
    ctx.lineWidth=4;
    for(let i=0;i<8;i++){
      const inicio=-tempo*1.8+i*Math.PI/4;
      ctx.beginPath();ctx.arc(px,py,raioL+10,inicio,inicio+0.3);ctx.stroke();
    }
    ctx.globalAlpha=1;
    ctx.font='20px serif';ctx.fillText(forma.icone,px,py-46+Math.sin(tempo*4)*3);
  }
}

// C10: chefes leem a sua build e se adaptam — resistência, fraqueza e fúria.
const OPOSTOS={fogo:'gelo',gelo:'fogo',raio:'veneno',veneno:'raio',vento:'fogo',luz:'sombra',sombra:'luz'};
function adaptarChefe(chefe){
  const elementos=['fogo','gelo','raio','veneno','vento','luz','sombra']
    .filter(t=>jogador.armas[t]).sort((a,b)=>jogador.armas[b]-jogador.armas[a]);
  const dominante=elementos[0];
  if(dominante){
    chefe.resistencia=dominante;
    chefe.fraqueza=OPOSTOS[dominante];
  }
  const adaptacoes=[];
  if(dominante)adaptacoes.push('resiste a '+ARMAS[dominante].icone);
  if(nivelMutacao('orbes')>=2){chefe.velocidade*=1.18;adaptacoes.push('caça os orbes');}
  if(nivelMutacao('invisibilidade')){chefe.fareja=true;adaptacoes.push('fareja invisibilidade');}
  if(combinacoesAtivas.length>=6){chefe.vida*=1.25;chefe.vidaMax*=1.25;adaptacoes.push('teme suas combinações');}
  if(formaLendaria){
    chefe.vida*=1.4;chefe.vidaMax*=1.4;chefe.dano*=1.25;chefe.velocidade*=1.12;
    chefe.nome+=' ENRAIVECIDO';
    adaptacoes.push('enraivecido pela forma lendária');
  }
  if(adaptacoes.length){
    chefe.nome+=' · '+adaptacoes.join(' · ');
    setTimeout(()=>anunciar('☠️ O chefe se adaptou: '+adaptacoes.join(' · ')+
      (chefe.fraqueza?' — fraqueza: '+ARMAS[chefe.fraqueza].icone+' '+ARMAS[chefe.fraqueza].nome:''),'#fca5a5'),900);
  }
}

// C11: coleção persistente — descobrir combinações novas rende ouro e progresso.
function registrarNaColecao(combinacao){
  if(!perfil.colecaoCombinacoes)perfil.colecaoCombinacoes=[];
  if(perfil.colecaoCombinacoes.includes(combinacao.id))return;
  perfil.colecaoCombinacoes.push(combinacao.id);
  ouroExtra+=40;
  salvarPerfil();
  setTimeout(()=>anunciar('📖 NOVA NA COLEÇÃO ('+perfil.colecaoCombinacoes.length+'/'+
    COMBINACOES.length+'): '+combinacao.nome+' +40 ouro','#fde047'),1200);
}
function mostrarColecao(){
  const descobertas=perfil.colecaoCombinacoes||[];
  document.getElementById('colecaoResumo').textContent=
    descobertas.length+' de '+COMBINACOES.length+' combinações descobertas'+
    (descobertas.length>=COMBINACOES.length?' — coleção completa! 🏆':' — faltam '+
    (COMBINACOES.length-descobertas.length)+' para completar');
  document.getElementById('colecaoBtn').textContent=
    '📖 Coleção '+descobertas.length+'/'+COMBINACOES.length;
  const caixa=document.getElementById('colecaoItens');
  caixa.innerHTML=COMBINACOES.map(combinacao=>{
    const tem=descobertas.includes(combinacao.id);
    return '<div style="background:rgba(255,255,255,.06);border:1px solid '+
      (tem?combinacao.cor:'rgba(255,255,255,.15)')+';border-radius:12px;padding:9px 12px;opacity:'+
      (tem?'1':'0.55')+'"><b>'+(tem?combinacao.icone+' '+combinacao.nome:'❓ ???')+
      '</b><br><span style="font-size:13px;color:#b7d8c2">'+
      (tem?combinacao.desc:'ainda não despertou em nenhuma noite')+'</span></div>';
  }).join('');
}

// C12: leitura visual — ícones de estado sobre o inimigo, sem custo pesado.
function desenharStatusInimigo(e,camX,camY){
  const estados=[];
  if(e.queimando>0)estados.push('🔥');
  if(e.lento>0)estados.push('❄️');
  if(e.veneno>0)estados.push('☠️');
  if(e.marcadoLuz>0)estados.push('☀️');
  if(e.medo>0)estados.push('🌑');
  if(!estados.length)return;
  ctx.font='13px serif';
  ctx.fillText(estados.join(''),e.x-camX,e.y-camY-e.raio-20);
}

// E2: luz e sombra como armas proprias (sem poluir: marca/medo sao icones pequenos).
function aplicarElementoE2(f,e,danoFinal){
  if(f.tipo==='luz'){
    if(e.marcadoLuz>0){
      e.marcadoLuz=0;
      const raio=92+nivelMutacao('area')*24;
      aneis.push({x:e.x,y:e.y,raio:10,max:raio,cor:'rgba(254,240,138,',vida:0.45});
      if(qualidade>0.45)explosaoVisual(e.x,e.y,'#fef08a',14,240);
      for(const outro of inimigos)if(outro!==e&&outro.vida>0&&Math.hypot(outro.x-e.x,outro.y-e.y)<raio+outro.raio){
        outro.vida-=f.dano*0.85;outro.pisca=0.12;
        if(temCombinacao('eclipse'))outro.medo=Math.max(outro.medo||0,outro.chefe?0.8:2);
      }
      const escudoMax=nivelMutacao('escudo')*28;
      if(temCombinacao('auroraEscudada')&&escudoMax>0)escudo=Math.min(escudoMax,escudo+10);
      else jogador.vida=Math.min(jogador.vidaMax,jogador.vida+1.2);
      nota(1760,0.22,0.04,'sine',null,2349);
    }else e.marcadoLuz=3.5;
  }else if(f.tipo==='sombra'){
    const manto=temCombinacao('mantoSombrio');
    e.medo=Math.max(e.medo||0,(e.chefe?0.8:2.2)*(manto?1.6:1));
    const dreno=Math.min(manto?4:2.2,danoFinal*(manto?0.06:0.035));
    jogador.vida=Math.min(jogador.vidaMax,jogador.vida+dreno);
    if(e.marcadoLuz>0&&temCombinacao('eclipse')){e.marcadoLuz=0;e.vida-=f.dano*1.2;
      textos.push({x:e.x,y:e.y-40,texto:'☀️🌑 ECLIPSE!',cor:'#f0abfc',vida:0.9,critico:true});}
  }
}
function desenharProjetilE2(f){
  if(f.tipo==='luz'){
    ctx.strokeStyle='#fef08a';ctx.lineWidth=2.4;ctx.lineCap='round';
    for(let i=0;i<8;i++){const a=i*Math.PI/4+tempo*7;
      ctx.beginPath();ctx.moveTo(Math.cos(a)*7,Math.sin(a)*7);
      ctx.lineTo(Math.cos(a)*13,Math.sin(a)*13);ctx.stroke();}
    ctx.fillStyle='#fffbeb';ctx.beginPath();ctx.arc(0,0,6.5,0,7);ctx.fill();
    ctx.fillStyle='#facc15';ctx.beginPath();ctx.arc(0,0,3.6,0,7);ctx.fill();
  }else{
    ctx.fillStyle='#1e1033';ctx.strokeStyle='#c084fc';ctx.lineWidth=2.2;
    ctx.beginPath();ctx.arc(0,0,9,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(192,132,252,.85)';
    ctx.beginPath();ctx.arc(3.5,0,6.5,0,7);ctx.fill();
  }
}
