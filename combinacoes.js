const COMBINACOES=[
  {id:'plasma',icone:'⚡🔥',nome:'Plasma',cor:'#f0abfc',desc:'fogo e raio explodem juntos',
    tem:()=>jogador.armas.fogo&&jogador.armas.raio},
  {id:'geada',icone:'❄️☠️',nome:'Geada Venenosa',cor:'#a7f3d0',desc:'gelo prende e veneno corrói',
    tem:()=>jogador.armas.gelo&&jogador.armas.veneno},
  {id:'tempestadeFogo',icone:'🌪️🔥',nome:'Tempestade de Fogo',cor:'#fb923c',desc:'vento detona chamas em inimigos queimando',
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
    tem:()=>(especiaisLigados.includes('meteoro')||especiaisAtivos.includes('meteoro'))&&jogador.armas.fogo},
  {id:'tornadoToxico',icone:'🌪️☠️',nome:'Tornado Tóxico',cor:'#a3e635',desc:'tornado envenena e arrasta a horda',
    tem:()=>(especiaisLigados.includes('tornado')||especiaisAtivos.includes('tornado'))&&jogador.armas.veneno},
  {id:'fantasmasInvisiveis',icone:'👻🌌',nome:'Fantasmas Invisíveis',cor:'#e2e8f0',desc:'flechas fantasmas te deixam invisível',
    tem:()=>(especiaisLigados.includes('fantasmas')||especiaisAtivos.includes('fantasmas'))&&nivelMutacao('invisibilidade')},
  {id:'solarEscudado',icone:'☀️🛡️',nome:'Sol Escudado',cor:'#fde047',desc:'explosão solar recarrega escudo e cura',
    tem:()=>(especiaisLigados.includes('solar')||especiaisAtivos.includes('solar'))&&nivelMutacao('escudo')},
  {id:'nevascaEterna',icone:'❄️🧊',nome:'Nevasca Eterna',cor:'#7dd3fc',desc:'nevasca deixa lagos de gelo pelo campo',
    tem:()=>(especiaisLigados.includes('nevasca')||especiaisAtivos.includes('nevasca'))&&jogador.armas.gelo},
  {id:'portalOrbital',icone:'🌌🔮',nome:'Portal Orbital',cor:'#f0abfc',desc:'portal da aurora dispara os orbes em rajada',
    tem:()=>(especiaisLigados.includes('aurora')||especiaisAtivos.includes('aurora'))&&nivelMutacao('orbes')},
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
      
    }
  }
  verificarFormaLendaria();
}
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
  if(typeof navigator!=='undefined'&&navigator.vibrate)navigator.vibrate(25);
}
function atualizarFormaLendaria(dt){
  if(formaLendaria&&ataqueExtraPermitido()){ // v18.3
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
  if(typeof algumaSkillLigada==='function'&&!algumaSkillLigada())return; // v25.5 sem aureola sem skill ativa
  if(formaLendaria){
    const forma=FORMAS_LENDARIAS[formaLendaria];
    const raioL=42+Math.sin(tempo*5)*3;
    ctx.strokeStyle=forma.cor;ctx.lineWidth=2;ctx.globalAlpha=0.3;
    ctx.beginPath();ctx.arc(px,py,raioL,0,7);ctx.stroke();
    ctx.lineWidth=3;
    for(let i=0;i<6;i++){
      const inicio=-tempo*1.8+i*Math.PI/3;
      ctx.beginPath();ctx.arc(px,py,raioL+6,inicio,inicio+0.3);ctx.stroke();
    }
    ctx.globalAlpha=1;const fy=py-38+Math.sin(tempo*4)*3;ctx.fillStyle=forma.cor; // U8 estrela desenhada
    ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?3.4:8;
      i?ctx.lineTo(px+Math.cos(a)*r,fy+Math.sin(a)*r):ctx.moveTo(px+Math.cos(a)*r,fy+Math.sin(a)*r);}
    ctx.closePath();ctx.fill();
  }
}
const OPOSTOS={fogo:'gelo',gelo:'fogo',raio:'veneno',veneno:'raio',vento:'fogo',luz:'sombra',sombra:'luz'};
function adaptarChefe(chefe){
  const elementos=['fogo','gelo','raio','veneno','vento','luz','sombra']
    .filter(t=>jogador.armas[t]).sort((a,b)=>jogador.armas[b]-jogador.armas[a]);
  const dominante=elementos[0];
  if(dominante){
    chefe.resistencia=dominante;
    chefe.fraqueza=OPOSTOS[dominante];
  }
  const nomeEl=el=>typeof nomeCurtoElemento==='function'?nomeCurtoElemento(el):((ARMAS[el]&&ARMAS[el].nome)||el);
  const adaptacoes=[];
  if(dominante)adaptacoes.push('resiste a '+nomeEl(dominante));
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
    const fnAviso=()=>anunciar('O chefe se adaptou: '+adaptacoes.join(' · ')+
      (chefe.fraqueza?' — fraqueza: '+nomeEl(chefe.fraqueza):''),'#fca5a5');
    if(typeof agendarNoite==='function')agendarNoite(fnAviso,900);else setTimeout(fnAviso,900);
  }
}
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
    (descobertas.length>=COMBINACOES.length?' — coleção completa!':' — faltam '+
    (COMBINACOES.length-descobertas.length)+' para completar');
  rotuloBotao('colecaoBtn','book','Coleção '+descobertas.length+'/'+COMBINACOES.length);
  const caixa=document.getElementById('colecaoItens');
  caixa.innerHTML=COMBINACOES.map(combinacao=>{
    const tem=descobertas.includes(combinacao.id);
    return '<div style="background:rgba(255,255,255,.06);border:1px solid '+
      (tem?combinacao.cor:'rgba(255,255,255,.15)')+';border-radius:12px;padding:9px 12px;opacity:'+
      (tem?'1':'0.55')+'"><b>'+(tem?iconePainel(combinacao.icone)+' '+combinacao.nome:iconePainel('❓')+' ???')+
      '</b><br><span style="font-size:13px;color:#b7d8c2">'+
      (tem?combinacao.desc:'ainda não despertou em nenhuma noite')+'</span></div>';
  }).join('');
}
// desenharStatusInimigo mora em mundo.js (catraca de tamanho)

function aplicarElementoE2(f,e,danoFinal){
  if(f.tipo==='luz'){
    if(e.marcadoLuz>0&&ataqueExtraPermitido()){ // v18.3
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
    if(e.marcadoLuz>0&&ataqueExtraPermitido()&&temCombinacao('eclipse')){e.marcadoLuz=0;e.vida-=f.dano*1.2;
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
let efeitosDuracao=[];
const DURACAO_ESPECIAL={chuva:2.6,tornado:4.5,nevasca:4,enxame:7,aurora:5};
function iniciarEspecialDuracao(id,nivel){
  efeitosDuracao=efeitosDuracao.filter(e=>e.id!==id);
  if(efeitosDuracao.length>=4){const i=efeitosDuracao.findIndex(e=>!e.continuo);if(i<0)return efeitosDuracao[0];efeitosDuracao.splice(i,1);} // v18.1 nunca expulsa skill continua ligada
  const nv=nivel||1,durTotal=DURACAO_ESPECIAL[id]*(1+0.18*(nv-1))*(typeof multiplicadorDuracao==='function'?multiplicadorDuracao():1);
  const ef={id,x:jogador.x,y:jogador.y,vida:durTotal,total:durTotal,continuo:false,
    nivel:nv,tick:0,angulo:Math.random()*7,feixes:[],abelhas:null};
  if(id==='enxame'){
    ef.abelhas=[];
    const nb=10+3*(nv-1);for(let i=0;i<nb;i++){const a=i/nb*Math.PI*2;
      ef.abelhas.push({x:jogador.x+Math.cos(a)*46,y:jogador.y+Math.sin(a)*46,
        angulo:a,fase:Math.random()*7,ferrao:Math.random()*0.5});}
  }
  efeitosDuracao.push(ef);return ef;
}
function resumoEspeciaisDuracao(){
  let abelhas=0;for(const e of efeitosDuracao)if(e.abelhas)abelhas+=e.abelhas.length;
  return {ativos:efeitosDuracao.length,abelhas};
}
function alvoDoEfeito(x,y,alcance){
  let melhor=null,md=alcance;
  for(const e of inimigos){const d=Math.hypot(e.x-x,e.y-y);if(d<md){md=d;melhor=e;}}
  return melhor;
}
function atualizarEspeciaisDuracao(dt){
  atualizarSuportes(dt);
  for(const ef of efeitosDuracao){
    if(!ef.continuo)ef.vida-=dt;ef.tick-=dt;ef.angulo+=dt*3;
    if(ef.id==='chuva'){
      ef.x=jogador.x;ef.y=jogador.y;
      if(ef.tick<=0){ef.tick=0.45;danoEmArea(ef.x,ef.y,440+40*(ef.nivel-1),0.34+0.13*(ef.nivel-1),null,true);
        for(let i=0;i<10;i++){const a=Math.random()*7,d=Math.random()*400;
          particulas.push({x:ef.x+Math.cos(a)*d,y:ef.y+Math.sin(a)*d-180,vx:70,vy:560,vida:0.32,cor:'#fde68a',tamanho:3});}}
    }else if(ef.id==='tornado'){
      const alvo=alvoDoEfeito(ef.x,ef.y,560);
      const tx=alvo?alvo.x:jogador.x+Math.cos(ef.angulo)*150;
      const ty=alvo?alvo.y:jogador.y+Math.sin(ef.angulo)*150;
      const d=Math.hypot(tx-ef.x,ty-ef.y)||1,vel=Math.min(d,205*dt);
      ef.x+=(tx-ef.x)/d*vel;ef.y+=(ty-ef.y)/d*vel;
      for(const e of inimigos){
        const dx=ef.x-e.x,dy=ef.y-e.y,dist=Math.hypot(dx,dy);
        if(dist<250+30*(ef.nivel-1)&&dist>34){const puxa=(e.chefe?26:120)*dt;
          e.x+=dx/dist*puxa-dy/dist*puxa*0.9;e.y+=dy/dist*puxa+dx/dist*puxa*0.9;}
      }
      if(ef.tick<=0){ef.tick=0.35;
        danoEmArea(ef.x,ef.y,155+28*(ef.nivel-1),0.55+0.18*(ef.nivel-1),e=>{
          if(temCombinacao('tornadoToxico')){e.veneno=Math.max(e.veneno,4);
            e.venenoDano=Math.max(e.venenoDano,danoAtual()*0.35);}},true);}
    }else if(ef.id==='nevasca'){
      ef.x=jogador.x;ef.y=jogador.y;
      if(ef.tick<=0){ef.tick=0.5;
        danoEmArea(ef.x,ef.y,340+45*(ef.nivel-1),0.26+0.11*(ef.nivel-1),e=>{e.lento=Math.max(e.lento||0,1.4+0.5*(ef.nivel-1));},true);}
    }else if(ef.id==='enxame'){
      ef.x=jogador.x;ef.y=jogador.y;
      ef.abelhas.forEach((b,i)=>{
        b.ferrao-=dt;
        const alvo=inimigos.length?inimigos[(i*7)%inimigos.length]:null;
        const perto=alvo&&Math.hypot(alvo.x-jogador.x,alvo.y-jogador.y)<640;
        const tx=perto?alvo.x:jogador.x+Math.cos(tempo*2.2+i)*74;
        const ty=perto?alvo.y-14:jogador.y+Math.sin(tempo*2.2+i)*54;
        const dx=tx-b.x,dy=ty-b.y,dist=Math.hypot(dx,dy)||1;
        const zigue=Math.sin(tempo*17+b.fase)*120;
        b.x+=(dx/dist*430-dy/dist*zigue)*dt;
        b.y+=(dy/dist*430+dx/dist*zigue)*dt;
        b.angulo=Math.atan2(dy,dx);
        if(perto&&dist<30&&b.ferrao<=0){
          b.ferrao=0.9;alvo.vida-=danoAtual()*(0.5+0.2*(ef.nivel-1));alvo.pisca=0.12;
          alvo.veneno=Math.max(alvo.veneno||0,5);
          alvo.venenoDano=Math.max(alvo.venenoDano||0,danoAtual()*(0.4+0.16*(ef.nivel-1)));
        }
      });
    }else if(ef.id==='aurora'){
      ef.x=jogador.x;ef.y=jogador.y-138;
      if(ef.tick<=0){ef.tick=0.7-0.12*(ef.nivel-1);
        let alvo=null;for(const e of inimigos)
          if(Math.hypot(e.x-jogador.x,e.y-jogador.y)<640&&(!alvo||e.vida>alvo.vida))alvo=e;
        if(alvo){alvo.vida-=danoAtual()*(1.15+0.45*(ef.nivel-1));alvo.pisca=0.16;
          ef.feixes.push({x:alvo.x,y:alvo.y,vida:0.24,
            cor:['#f0abfc','#7dd3fc','#a7f3d0','#fde047'][ef.feixes.length%4]});
          explosaoVisual(alvo.x,alvo.y,'#f0abfc',8,190);}}
      for(const f of ef.feixes)f.vida-=dt;
      ef.feixes=ef.feixes.filter(f=>f.vida>0);
    }
  }
  efeitosDuracao=efeitosDuracao.filter(e=>e.vida>0);
}
function desenharAbelha(b,camX,camY,escala){
  const x=b.x-camX,y=b.y-camY+Math.sin(tempo*19+b.fase)*2.4;
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x,y+13,9,3.4,0,0,7);ctx.fill();
  ctx.save();ctx.translate(x,y);ctx.rotate(b.angulo);if(escala)ctx.scale(escala,escala);
  const asa=Math.sin(tempo*46+b.fase)*0.55;
  ctx.fillStyle='rgba(224,242,254,.75)';
  for(const lado of[-1,1]){ctx.save();ctx.rotate(lado*(0.7+asa*0.4));
    ctx.beginPath();ctx.ellipse(-2,lado*8,9,4.2,lado*0.5,0,7);ctx.fill();ctx.restore();}
  ctx.fillStyle='#facc15';ctx.strokeStyle='#713f12';ctx.lineWidth=1.4;
  ctx.beginPath();ctx.ellipse(0,0,11,7.6,0,0,7);ctx.fill();ctx.stroke();
  ctx.fillStyle='#292524';
  for(const faixa of[-5.5,-1,3.5])ctx.fillRect(faixa,-6.4,3.2,12.8);
  ctx.fillStyle='#fde047';ctx.beginPath();ctx.arc(9.5,0,5,0,7);ctx.fill();
  ctx.fillStyle='#1c1917';ctx.beginPath();ctx.arc(11,-2,1.7,0,7);ctx.fill();
  ctx.beginPath();ctx.moveTo(-11,0);ctx.lineTo(-17,0);ctx.lineTo(-11,2.6);ctx.closePath();ctx.fill();
  ctx.restore();
}
function desenharEspeciaisDuracao(camX,camY){
  for(const ef of efeitosDuracao){
    const x=ef.x-camX,y=ef.y-camY,fracao=Math.max(0,ef.vida/ef.total);
    if(ef.id==='chuva'){
      ctx.strokeStyle='rgba(253,230,138,.85)';ctx.lineWidth=2.4;ctx.lineCap='round';
      for(let i=0;i<20+7*(ef.nivel-1);i++){
        const px=x+((i*173)%760)-380,py=y+(((i*211)+tempo*620)%560)-330;
        ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+7,py+34);ctx.stroke();
        ctx.fillStyle='#fffbeb';ctx.beginPath();ctx.arc(px+7,py+36,2.2,0,7);ctx.fill();}
    }else if(ef.id==='tornado'){
      ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x,y+8,52,14,0,0,7);ctx.fill();
      for(let i=0;i<6;i++){
        const yy=y+6-i*23,largura=(54-i*6.4)*(1+0.2*(ef.nivel-1))+Math.sin(tempo*11+i*1.4)*5;
        ctx.strokeStyle='rgba(167,243,208,'+(0.34+i*0.07)+')';ctx.lineWidth=7-i*0.7;
        ctx.beginPath();ctx.ellipse(x+Math.sin(tempo*7+i)*6,yy,largura,largura*0.3,0,0,7);ctx.stroke();}
      ctx.fillStyle='#d9f99d';
      for(let i=0;i<9;i++){const a=tempo*8+i*0.9,rr=34+((i*29)%34);
        ctx.beginPath();ctx.arc(x+Math.cos(a)*rr,y-((tempo*90+i*37)%118),2.6,0,7);ctx.fill();}
    }else if(ef.id==='nevasca'){
      ctx.strokeStyle='rgba(125,211,252,.22)';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(x,y,318+45*(ef.nivel-1),0,7);ctx.stroke();
      ctx.strokeStyle='rgba(224,242,254,.9)';ctx.lineWidth=1.6;ctx.lineCap='round';
      for(let i=0;i<34+11*(ef.nivel-1);i++){
        const px=x+((i*197+Math.sin(tempo*2+i)*22)%620)-310;
        const py=y+(((i*149)+tempo*130)%620)-310,s=3.6+(i%3);
        ctx.beginPath();ctx.moveTo(px-s,py);ctx.lineTo(px+s,py);
        ctx.moveTo(px,py-s);ctx.lineTo(px,py+s);
        ctx.moveTo(px-s*0.7,py-s*0.7);ctx.lineTo(px+s*0.7,py+s*0.7);ctx.stroke();}
    }else if(ef.id==='enxame'){
      ef.abelhas.forEach((b,i)=>desenharAbelha(b,camX,camY,ef.nivel>=3&&i===0?1.75:1));
    }else if(ef.id==='aurora'){
      for(const f of ef.feixes){
        ctx.strokeStyle=f.cor;ctx.globalAlpha=Math.min(1,f.vida*4);ctx.lineWidth=4.5;ctx.lineCap='round';
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(f.x-camX,f.y-camY);ctx.stroke();
        ctx.lineWidth=1.8;ctx.strokeStyle='#ffffff';
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(f.x-camX,f.y-camY);ctx.stroke();ctx.globalAlpha=1;}
      const cores=['#f0abfc','#7dd3fc','#a7f3d0','#fde047'];
      cores.forEach((cor,i)=>{
        ctx.strokeStyle=cor;ctx.globalAlpha=0.85-i*0.16;ctx.lineWidth=4.6-i*0.7;
        ctx.beginPath();ctx.ellipse(x,y,(74-i*13)*(1+0.16*(ef.nivel-1)),(30-i*5)*(1+0.16*(ef.nivel-1)),Math.sin(tempo*2.4+i)*0.14,
          ef.angulo*(i%2? -1:1),ef.angulo*(i%2? -1:1)+4.6);ctx.stroke();});
      ctx.globalAlpha=1;
      ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.ellipse(x,y,26,10,0,0,7);ctx.fill();
    }
    if(ef.id!=='chuva'&&ef.id!=='nevasca'){
      ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2.6;ctx.lineCap='round';
      ctx.beginPath();ctx.arc(x,y-64,11,-Math.PI/2,-Math.PI/2+fracao*Math.PI*2);ctx.stroke();
    }
  }
}
let ecosPendentes=[],rouboJanela=0,rouboCurado=0;
function multiplicadorDuracao(){return 1+0.35*(typeof nivelMutacao==='function'?nivelMutacao('duracao'):0);}
function aplicarSuportes(f,e,danoFinal){
  const dur=nivelMutacao('duracao');
  if(dur){const m=multiplicadorDuracao();
    if(f.tipo==='fogo')e.queimando=Math.max(e.queimando||0,3*m);
    if(f.tipo==='gelo')e.lento=Math.max(e.lento||0,1.45*m);
    if(f.tipo==='veneno')e.veneno=Math.max(e.veneno||0,4*m);
    if(f.tipo==='luz'&&e.marcadoLuz>0)e.marcadoLuz=Math.max(e.marcadoLuz,3.5*m);
    if(f.tipo==='sombra')e.medo=Math.max(e.medo||0,(e.chefe?0.8:2.2)*m);}
  const exec=nivelMutacao('execucao');
  if(exec&&e.vida>0&&e.vidaMax>0){
    const limiar=(0.10+0.05*exec)*(e.chefe?0.5:1);
    if(e.vida<=e.vidaMax*limiar){e.vida=0;e.executado=true;
      aneis.push({x:e.x,y:e.y,raio:8,max:64,cor:'rgba(248,113,113,',vida:0.4});
      if(textos.length<10)textos.push({x:e.x,y:e.y-38,texto:'⚔️ EXECUÇÃO!',cor:'#f87171',vida:0.8,critico:true});
      nota(392,0.16,0.05,'sawtooth');}}
  const roubo=nivelMutacao('roubo');
  if(roubo&&jogador.vida>0&&jogador.vida<jogador.vidaMax){
    const teto=6+3*roubo;
    const cura=Math.min(danoFinal*0.012*roubo,Math.max(0,teto-rouboCurado),
      jogador.vidaMax-jogador.vida);
    if(cura>0){jogador.vida+=cura;rouboCurado+=cura;
      if(qualidade>0.6&&Math.random()<0.18)
        particulas.push({x:jogador.x+(Math.random()-0.5)*26,y:jogador.y+8,
          vx:0,vy:-46,vida:0.5,cor:'#f87171',tamanho:2.6});}}
  const eco=nivelMutacao('eco');
  if(eco&&!f.eco&&!f.filho&&ecosPendentes.length<4 /* v18.0 teto de ecos menor */&&Math.random()<0.12+0.08*eco)
    ecosPendentes.push({tempo:0.28,angulo:Math.atan2(f.vy,f.vx),
      dano:f.dano*0.6,tipo:f.tipo,nivel:f.nivel});
}
function atualizarSuportes(dt){
  rouboJanela-=dt;if(rouboJanela<=0){rouboJanela=1;rouboCurado=0;}
  for(const eco of ecosPendentes)eco.tempo-=dt;
  const prontos=ecosPendentes.filter(e=>e.tempo<=0);
  ecosPendentes=ecosPendentes.filter(e=>e.tempo>0);
  for(const eco of prontos)
    criarProjetil(jogador.x,jogador.y,eco.angulo,620,eco.dano,eco.tipo,eco.nivel,
      {eco:true,forma:'eco',fonte:'extra:eco-mutacao',vida:1,tamanho:0.82,raio:4.6});
}
function concederMutacao(id,nivel){mutacoes[id]=nivel;}
function ferirHeroiTeste(dano){jogador.vida=Math.max(1,jogador.vida-dano);}
function resumoSuportes(){return{ecos:ecosPendentes.length,rouboCurado,
  vida:jogador.vida,vidaMax:jogador.vidaMax,multDuracao:multiplicadorDuracao()};}

function desenharFantasma(){
  ctx.fillStyle='rgba(237,233,254,.92)';ctx.strokeStyle='#a78bfa';ctx.lineWidth=1.8;
  ctx.beginPath();ctx.arc(2,0,10,Math.PI*0.5,Math.PI*1.5);
  ctx.quadraticCurveTo(14,-9,13,-2);ctx.quadraticCurveTo(9,1,13,4);
  ctx.quadraticCurveTo(9,7,12,10);ctx.quadraticCurveTo(4,12,-2,10);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#4c1d95';ctx.beginPath();ctx.arc(4,-3,1.9,0,7);ctx.arc(4,3,1.9,0,7);ctx.fill();
}
function resumoItens(){return{total:itens.length,vida:itens.filter(i=>i.tipo==='vida').length,ouro:itens.filter(i=>i.tipo==='ouro').length};}

let estruturasE4=[],auraTimerE4=0,bencaoTimerE4=6,minaTimerE4=2,muralhaTimerE4=5,totemTimerE4=8;
function reiniciarE4(){estruturasE4=[];auraTimerE4=0;bencaoTimerE4=6;minaTimerE4=2;muralhaTimerE4=5;totemTimerE4=8;ecosPendentes=[];rouboJanela=1;rouboCurado=0;}
function corAuraE4(){const cores={fogo:'#fb923c',gelo:'#7dd3fc',raio:'#facc15',veneno:'#4ade80',vento:'#a7f3d0',luz:'#fde68a',sombra:'#c084fc',certeira:'#fde68a'};
  let melhor='certeira',nivel=0;for(const t in cores)if((jogador.armas[t]||0)>nivel){nivel=jogador.armas[t];melhor=t;}return cores[melhor];}
function aplicarE4(f,e){
  if(!ataqueExtraPermitido())return; // v18.3
  const marca=nivelMutacao('marca');
  if(marca&&e.vida>0){e.marcaE4=(e.marcaE4||0)+1;
    if(e.marcaE4>=3){e.marcaE4=0;const raio=86+marca*22+nivelMutacao('area')*18;
      explosaoVisual(e.x,e.y,'#f0abfc',16,260);
      aneis.push({x:e.x,y:e.y,raio:10,max:raio,cor:'rgba(240,171,252,',vida:0.45});
      e.vida-=danoAtual()*(0.9+marca*0.35);e.pisca=0.12;
      for(const o of inimigos)if(o!==e&&o.vida>0&&Math.hypot(o.x-e.x,o.y-e.y)<raio+o.raio){o.vida-=danoAtual()*(0.9+marca*0.35);o.pisca=0.12;
        if(o!==e&&nivelMutacao('marca')>1)o.marcaE4=Math.min(2,(o.marcaE4||0)+1);}
      if(textos.length<8)textos.push({x:e.x,y:e.y-40,texto:'🎯 MARCA!',cor:'#f0abfc',vida:0.8,critico:true});}}
  const praga=nivelMutacao('praga');
  if(praga&&e.vida>0&&Math.random()<0.16+0.10*praga){e.pragaE4=Math.max(e.pragaE4||0,4+praga);e.pragaSpreadE4=1.1;}
}
function plantarMinaE4(x,y){const minas=estruturasE4.filter(s=>s.tipo==='mina');
  if(minas.length>=8)estruturasE4.splice(estruturasE4.indexOf(minas[0]),1);
  estruturasE4.push({tipo:'mina',x,y,vida:16,fase:Math.random()*6.28});}
function erguerMuralhaE4(){const alvo=alvoMaisProximo();
  const base=alvo?Math.atan2(alvo.y-jogador.y,alvo.x-jogador.x):Math.atan2(jogador.dirY||0,jogador.dirX||1);
  const cx=jogador.x+Math.cos(base)*104,cy=jogador.y+Math.sin(base)*104;
  estruturasE4=estruturasE4.filter(s=>s.tipo!=='muralha');
  for(let i=-2;i<=2;i++)estruturasE4.push({tipo:'muralha',x:cx+Math.cos(base+Math.PI/2)*i*38,
    y:cy+Math.sin(base+Math.PI/2)*i*38,vida:6+ nivelMutacao('muralha')*1.5,angulo:base,fase:i});}
function erguerTotemE4(){const totens=estruturasE4.filter(s=>s.tipo==='totem');
  if(totens.length>=2)estruturasE4.splice(estruturasE4.indexOf(totens[0]),1);
  const a=Math.random()*6.28;
  estruturasE4.push({tipo:'totem',x:jogador.x+Math.cos(a)*86,y:jogador.y+Math.sin(a)*86,
    vida:11+nivelMutacao('totem')*2,tiro:0.4,fase:Math.random()*6.28});
  aneis.push({x:jogador.x+Math.cos(a)*86,y:jogador.y+Math.sin(a)*86,raio:8,max:58,cor:'rgba(253,224,71,',vida:0.5});}
function atualizarAuraBencaoE4(dt){
  const aura=nivelMutacao('aura');
  if(aura&&ataqueExtraPermitido()){auraTimerE4-=dt; // v18.3
    if(auraTimerE4<=0){auraTimerE4=0.5;const raio=96+aura*16;
      for(const e of inimigos)if(e.vida>0&&Math.hypot(e.x-jogador.x,e.y-jogador.y)<raio+e.raio){
        e.vida-=danoAtual()*(0.16+aura*0.10);e.pisca=Math.max(e.pisca||0,0.06);
        if(nivelMutacao('praga')&&Math.random()<0.2)e.pragaE4=Math.max(e.pragaE4||0,4);}}}
  const bencao=nivelMutacao('bencao');
  if(bencao){bencaoTimerE4-=dt;
    if(bencaoTimerE4<=0){bencaoTimerE4=Math.max(6,11-bencao*1.4);
      const cura=Math.min(4+bencao*3,jogador.vidaMax-jogador.vida);
      jogador.vida+=cura;jogador.teia=0;
      if(nivelMutacao('escudo'))escudo=Math.min(nivelMutacao('escudo')*28,escudo+6+bencao*4);
      aneis.push({x:jogador.x,y:jogador.y,raio:12,max:74,cor:'rgba(253,224,71,',vida:0.55});
      if(cura>0&&textos.length<8)textos.push({x:jogador.x,y:jogador.y-44,texto:'🌅 +'+Math.round(cura),cor:'#fde68a',vida:0.9});
      nota(1319,0.28,0.035,'sine');}}
}
function atualizarEstruturasE4(dt){
  if(nivelMutacao('mina')&&ataqueExtraPermitido()){minaTimerE4-=dt; // v18.3
    if(minaTimerE4<=0){minaTimerE4=Math.max(2.2,4.6-nivelMutacao('mina')*0.7);
      plantarMinaE4(jogador.x-(jogador.dirX||0)*30,jogador.y-(jogador.dirY||0)*30+18);}}
  if(nivelMutacao('muralha')){muralhaTimerE4-=dt;
    if(muralhaTimerE4<=0){muralhaTimerE4=Math.max(10,17-nivelMutacao('muralha')*2);erguerMuralhaE4();}}
  if(nivelMutacao('totem')){totemTimerE4-=dt;
    if(totemTimerE4<=0){totemTimerE4=Math.max(13,20-nivelMutacao('totem')*2.5);erguerTotemE4();}}
  for(const s of estruturasE4){s.vida-=dt;
    if(s.tipo==='mina'&&ataqueExtraPermitido()){for(const e of inimigos)if(e.vida>0&&Math.hypot(e.x-s.x,e.y-s.y)<48+e.raio){
      s.vida=0;const raio=92+nivelMutacao('mina')*20+nivelMutacao('area')*16;
      explosaoVisual(s.x,s.y,'#fbbf24',18,300);
      for(const o of inimigos)if(o.vida>0&&Math.hypot(o.x-s.x,o.y-s.y)<raio+o.raio){o.vida-=danoAtual()*(1.1+nivelMutacao('mina')*0.4);o.pisca=0.14;}
      nota(147,0.24,0.06,'sawtooth');break;}}
    if(s.tipo==='muralha')for(const e of inimigos)if(e.vida>0&&!e.chefe){
      const dx=e.x-s.x,dy=e.y-s.y,d=Math.hypot(dx,dy);
      if(d>0&&d<30+e.raio){e.x=s.x+dx/d*(30+e.raio);e.y=s.y+dy/d*(30+e.raio);}}
    if(s.tipo==='totem'){s.tiro-=dt;
      if(s.tiro<=0){s.tiro=Math.max(0.55,1.05-nivelMutacao('totem')*0.14);
        let alvo=null,md=520;for(const e of inimigos){const d=Math.hypot(e.x-s.x,e.y-s.y);if(e.vida>0&&d<md){md=d;alvo=e;}}
        if(alvo)criarProjetil(s.x,s.y-34,Math.atan2(alvo.y-(s.y-34),alvo.x-s.x),560,
          danoAtual()*(0.7+nivelMutacao('totem')*0.25),'luz',2,{vida:1,tamanho:0.85,fonte:'extra:totem'});}}}
  estruturasE4=estruturasE4.filter(s=>s.vida>0);
}
function atualizarPragaE4(dt){
  if(!nivelMutacao('praga')||!ataqueExtraPermitido())return; // v18.3
  for(const e of inimigos){if(!(e.pragaE4>0))continue;e.pragaE4-=dt;
    e.vida-=danoAtual()*0.22*dt*(1+nivelMutacao('praga')*0.3);
    e.pragaSpreadE4=(e.pragaSpreadE4||1.1)-dt;
    if(e.pragaSpreadE4<=0){e.pragaSpreadE4=1.4;let perto=null,md=130;
      for(const o of inimigos)if(o!==e&&o.vida>0&&!(o.pragaE4>0)){const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<md){md=d;perto=o;}}
      if(perto){perto.pragaE4=4+nivelMutacao('praga');perto.pragaSpreadE4=1.4;}}}
}
function atualizarE4(dt){if(!jogador||jogador.vida<=0)return;
  atualizarAuraBencaoE4(dt);atualizarEstruturasE4(dt);atualizarPragaE4(dt);}
function resumoE4(){return{estruturas:estruturasE4.length,
  minas:estruturasE4.filter(s=>s.tipo==='mina').length,
  muralha:estruturasE4.filter(s=>s.tipo==='muralha').length,
  totens:estruturasE4.filter(s=>s.tipo==='totem').length};}
function desenharE4(camX,camY){
  const aura=nivelMutacao('aura');
  if(aura){const x=jogador.x-camX,y=jogador.y-camY,raio=96+aura*16;
    ctx.strokeStyle=corAuraE4();ctx.globalAlpha=0.20+0.07*Math.sin(tempo*4);ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(x,y,raio,0,7);ctx.stroke();ctx.globalAlpha=1;
    ctx.fillStyle=corAuraE4();
    for(let i=0;i<6;i++){const a=tempo*1.6+i*Math.PI/3;
      ctx.beginPath();ctx.arc(x+Math.cos(a)*raio,y+Math.sin(a)*raio,2.6,0,7);ctx.fill();}}
  const wz=W/(zoom||1),hz=H/(zoom||1);
  for(const s of estruturasE4){const x=s.x-camX,y=s.y-camY;
    if(x<-70||x>wz+70||y<-90||y>hz+70)continue;
    if(s.tipo==='mina'){ctx.fillStyle='rgba(0,0,0,.4)';ctx.beginPath();ctx.ellipse(x,y+6,15,5,0,0,7);ctx.fill();
      ctx.strokeStyle='#fbbf24';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,11+Math.sin(tempo*6+s.fase)*1.6,0,7);ctx.stroke();
      ctx.fillStyle='#fde68a';ctx.beginPath();ctx.moveTo(x,y-6);ctx.lineTo(x+2,y-2);ctx.lineTo(x+6,y);ctx.lineTo(x+2,y+2);ctx.lineTo(x,y+6);ctx.lineTo(x-2,y+2);ctx.lineTo(x-6,y);ctx.lineTo(x-2,y-2);ctx.closePath();ctx.fill();}
    if(s.tipo==='muralha')desenharMuralhaCampo(s,x,y);
    if(s.tipo==='totem')desenharTotemCampo(s,x,y);}
  for(const e of inimigos){if(e.x-camX<-60||e.x-camX>wz+60||e.y-camY<-60||e.y-camY>hz+60)continue;
    if(e.marcaE4>0){ctx.fillStyle='#f0abfc';ctx.font='11px serif';
      ctx.fillText('◆'.repeat(e.marcaE4),e.x-camX,e.y-camY-e.raio-20);}
    if(e.pragaE4>0){const px2=e.x-camX+e.raio+8,py2=e.y-camY-e.raio-6;ctx.fillStyle='#a3e635';
      ctx.beginPath();ctx.moveTo(px2,py2-6);ctx.lineTo(px2+5,py2);ctx.lineTo(px2,py2+6);
      ctx.lineTo(px2-5,py2);ctx.closePath();ctx.fill();}}
}
// v18.1 modularizado do index (catraca de tamanho): area, explosao visual e desbloqueio da noite.
function danoEmArea(x,y,raio,mult,extra,comPoder){raio=raioAreaSkill(raio);
  const poder=comPoder&&typeof poderCombinacaoEspecial==='number'?poderCombinacaoEspecial:1; // v18.1 continuo tambem sente o conjunto
  for(const e of inimigos){
    const d=Math.hypot(e.x-x,e.y-y);
    if(d<raio+e.raio){
      const raw=danoAtual()*mult*poder;
      const fin=(e.chefe&&typeof aplicarDefesaChefeBalanceada==='function')?aplicarDefesaChefeBalanceada(e,raw,typeof tempo==='number'?tempo:0):raw;
      e.vida-=fin;e.pisca=0.14;if(extra)extra(e,d);
    }
  }
  if(typeof danificarMurosNoRaio==='function')danificarMurosNoRaio(x,y,raio,danoAtual()*mult*poder*0.9);
}
function explosaoVisual(x,y,cor,qtd,vel){
  if(typeof danificarMurosNoRaio==='function'&&typeof danoAtual==='function')danificarMurosNoRaio(x,y,95,Math.max(18,danoAtual()*0.85));
  const n=Math.round(qtd*qualidade);
  for(let i=0;i<n;i++){const a=Math.random()*7,v=vel*(0.3+Math.random());
    particulas.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,vida:0.5+Math.random()*0.6,cor,tamanho:2+Math.random()*4});}
  const rgb=cor&&cor[0]==='#'?[1,3,5].map(i=>parseInt(cor.slice(i,i+2),16)).join(','):null;
  aneis.push({x,y,raio:12,max:110,cor:rgb?'rgba('+rgb+',':cor,vida:0.55});
}
function desbloquearEspeciaisDaNoite(){
  const tetoMao=typeof TAMANHO_MAO_SKILLS==='number'?TAMANHO_MAO_SKILLS:12;
  // v25.3 aleatoriedade viva desde o segundo 0: comeca com 3 skills aleatorias da mao de 12 (1 ligada, 2 p/ escolher)
  // e libera +1 a cada 2 niveis ou 35s, chegando as 12 por volta de 5 min!
  const mao=typeof maoAtualDaNoite==='function'?maoAtualDaNoite():especiaisColetados;
  const porNivel=3+Math.floor(Math.max(0,(jogador?jogador.nivel:1)-1)/2);
  const porTempo=3+Math.floor(Math.max(0,(typeof tempo==='number'?tempo:0))/35);
  const cota=Math.min(tetoMao,mao.length,Math.max(porNivel,porTempo));
  let mudou=false;
      const primeiraLeva=especiaisAtivos.length===0;
  for(let i=0;i<Math.min(cota,mao.length)&&especiaisAtivos.length<tetoMao;i++){
    const id=mao[i];
    if(!especiaisAtivos.includes(id)){
      especiaisAtivos.push(id);mudou=true;
      if(!especiaisColetados.includes(id))especiaisColetados.push(id);
      if(typeof registrarSkillDescoberta==='function')registrarSkillDescoberta(id);
      // v25.5: nenhuma skill ligada por padrao — jogador comeca no Arco Basico e ativa quando quiser!
      if(!primeiraLeva&&ESPECIAIS[id]){
        const slot=especiaisAtivos.indexOf(id);
        const tecla=(typeof TECLAS_SKILLS!=='undefined'&&TECLAS_SKILLS[slot])?' ['+TECLAS_SKILLS[slot]+']':'';
        anunciar('Nova skill: '+ESPECIAIS[id].nome+tecla,ESPECIAIS[id].cor);
      }
    }
  }
  if(mudou)atualizarBotoesEspeciais();
}
