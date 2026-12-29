// Atributos do arqueiro e estilos de upgrade automático.
// Carregado antes do script principal; usa o estado global do jogo em tempo de execução.
const ATRIBUTOS={
  forca:{icone:'💪',nome:'Força',cor:'#f87171'},
  vitalidade:{icone:'❤️',nome:'Vitalidade',cor:'#4ade80'},
  agilidade:{icone:'💨',nome:'Agilidade',cor:'#7dd3fc'},
  precisao:{icone:'🎯',nome:'Precisão',cor:'#fde047'},
  arcano:{icone:'🔮',nome:'Arcano',cor:'#c084fc'},
  sorte:{icone:'🍀',nome:'Sorte',cor:'#a3e635'}
};
const ESTILOS_UPGRADE=[
  {id:'equilibrado',icone:'⚖️',nome:'Equilibrado',desc:'tudo um pouco',
   pesos:{forca:2,vitalidade:2,agilidade:2,precisao:2,arcano:2,sorte:2}},
  {id:'agressivo',icone:'⚔️',nome:'Agressivo',desc:'força e precisão',
   pesos:{forca:6,vitalidade:1,agilidade:2,precisao:5,arcano:2,sorte:1}},
  {id:'defensivo',icone:'🛡️',nome:'Defensivo',desc:'vida, escudo e fuga',
   pesos:{forca:1,vitalidade:6,agilidade:3,precisao:1,arcano:4,sorte:1}},
  {id:'arcano',icone:'🔮',nome:'Arcano',desc:'orbes e magias',
   pesos:{forca:1,vitalidade:2,agilidade:2,precisao:2,arcano:7,sorte:2}},
  {id:'veloz',icone:'💨',nome:'Veloz',desc:'velocidade e rolamento',
   pesos:{forca:2,vitalidade:2,agilidade:7,precisao:3,arcano:1,sorte:2}},
  {id:'sortudo',icone:'🍀',nome:'Sortudo',desc:'ouro, itens e críticos',
   pesos:{forca:2,vitalidade:2,agilidade:2,precisao:3,arcano:2,sorte:7}}
];
function estiloAtual(){
  return ESTILOS_UPGRADE.find(e=>e.id===perfil.estiloUpgrade)||ESTILOS_UPGRADE[0];
}
function atualizarBotaoEstilo(){
  const estilo=estiloAtual();
  rotuloBotao('estiloBtn','scales','Upgrade: '+estilo.nome+' ('+estilo.desc+')');
}
document.getElementById('estiloBtn').onclick=()=>{
  const atual=ESTILOS_UPGRADE.findIndex(e=>e.id===perfil.estiloUpgrade);
  perfil.estiloUpgrade=ESTILOS_UPGRADE[(atual+1)%ESTILOS_UPGRADE.length].id;
  salvarPerfil();atualizarBotaoEstilo();
};
function ganharAtributo(){
  const pesos=estiloAtual().pesos;
  let sorteio=Math.random()*Object.values(pesos).reduce((a,b)=>a+b,0);
  let id='forca';
  for(const chave of Object.keys(pesos)){sorteio-=pesos[chave];if(sorteio<=0){id=chave;break;}}
  atributos[id]++;
  if(id==='forca')jogador.dano*=1.045;
  if(id==='vitalidade'){jogador.vidaMax+=7;jogador.vida=Math.min(jogador.vidaMax,jogador.vida+7);}
  if(id==='agilidade'){jogador.velocidade*=1.022;jogador.tempoRecargaRolar*=0.975;}
  if(id==='precisao')critBonus+=0.016;
  if(id==='arcano'){orbeDano*=1.07;escudo=Math.max(escudo,nivelMutacao('escudo')*28);}
  if(id==='sorte'){ouroExtra+=3;critBonus+=0.004;}
  const atributo=ATRIBUTOS[id];
  textos.push({x:jogador.x,y:jogador.y-66,texto:atributo.icone+' '+atributo.nome+' '+atributos[id],
    cor:atributo.cor,vida:1.25,grande:true});
  return id;
}
function resumoAtributosPainel(){ // v12.5 U3: mesmo resumo, com icones desenhados
  if(typeof iconePainel!=='function')return resumoAtributos();
  return Object.keys(ATRIBUTOS).map(id=>iconePainel(ATRIBUTOS[id].icone)+atributos[id]).join(' ');
}
function resumoAtributos(){
  return Object.keys(ATRIBUTOS).map(id=>ATRIBUTOS[id].icone+atributos[id]).join(' ');
}


// W1 (v9.8): seletor de armas de mão — troca durante a noite pelo botão
// quadrado sobre o frasco ou pela tecla T. Cada arma muda cadência, dano,
// velocidade, formato do projétil principal e som; os elementos e mutações
// da build continuam valendo por cima dela.
let armaMao=0;
const ARMAS_MAO=[ // v10.9: armas cada vez mais fortes, desbloqueadas por nivel
  {id:'arco',icone:'🏹',nome:'Arco',desc:'equilibrado',cadencia:1,dano:1,vel:1,cor:'#fde68a',nivelMin:1},
  {id:'besta',icone:'🎯',nome:'Besta',desc:'lenta, forte e perfurante',cadencia:1.9,dano:2.1,vel:1.25,perfura:2,tamanho:1.15,cor:'#fdba74',nivelMin:3},
  {id:'cajado',icone:'🔱',nome:'Cajado',desc:'orbe que explode em área',cadencia:1.45,dano:1.5,vel:0.82,splash:82,tamanho:1.5,cor:'#c084fc',nivelMin:7},
  {id:'varinha',icone:'🪄',nome:'Varinha',desc:'rápida e teleguiada, dano leve',cadencia:0.55,dano:0.55,vel:1.1,teleguiado:1,tamanho:0.8,cor:'#f0abfc',nivelMin:5},
  {id:'canhao',icone:'💣',nome:'Canhão Arcano',desc:'rajada elemental pesada, sem empurrar o herói',cadencia:2.6,dano:2.8,vel:0.95,rajada:2,splash:56,tamanho:1.7,cor:'#fb923c',nivelMin:10},
  {id:'metralhadora',icone:'🔫',nome:'Metralhadora',desc:'rajada frenética de traçantes',cadencia:0.24,dano:0.42,vel:1.4,dispersao:0.055,tamanho:0.7,cor:'#fbbf24',nivelMin:13}
];
function nivelHeroiAtual(){try{return (jogador&&jogador.nivel)||1;}catch(e){return 1;}} // jogador nasce no index, depois deste modulo
function armasDesbloqueadas(){const n=nivelHeroiAtual();return ARMAS_MAO.filter(a=>n>=(a.nivelMin||1));}
function limitarArmaAoNivel(){ // retomar save antigo nunca equipa arma bloqueada
  if(nivelHeroiAtual()>=(armaAtualInfo().nivelMin||1))return;
  let melhor=0;ARMAS_MAO.forEach((a,i)=>{if(nivelHeroiAtual()>=(a.nivelMin||1))melhor=i;});
  armaMao=melhor;atualizarBotaoArma();
}
// v10.9 progressao visual gradual: comeca descalco e sem camisa e ganha
// pecas visiveis conforme sobe de nivel (sem crescer de tamanho).
const PECAS_HEROI=[
  {id:'sandalia',nivel:2,icone:'🩴',nome:'Sandálias de couro'},
  {id:'camisa',nivel:3,icone:'👕',nome:'Camisa de caçador'},
  {id:'botas',nivel:4,icone:'🥾',nome:'Botas reforçadas'},
  {id:'capa',nivel:5,icone:'🧥',nome:'Capa e capuz'},
  {id:'peitoral',nivel:7,icone:'🛡️',nome:'Peitoral de metal'},
  {id:'ombreiras',nivel:9,icone:'⚔️',nome:'Ombreiras do reino'},
  {id:'elmo',nivel:12,icone:'⛑️',nome:'Elmo com gema'},
  {id:'coroa',nivel:15,icone:'👑',nome:'Coroa do Amanhecer'}
];
function pecasHeroi(nivel){
  const n=nivel||nivelHeroiAtual(),p={};
  for(const peca of PECAS_HEROI)p[peca.id]=n>=peca.nivel;
  return p;
}
function verificarProgressaoHeroi(nivelAntes){ // v25.4: foca no Arco; so anuncia pecas visuais da armadura
  const n=nivelHeroiAtual();
  if(typeof anunciar!=='function')return;
  for(const peca of PECAS_HEROI)
    if(nivelAntes<peca.nivel&&n>=peca.nivel)anunciar(peca.icone+' Nova peça: '+peca.nome+'!','#fde68a');
}
function armaAtualInfo(){return ARMAS_MAO[0];} // v25.4: sempre Arco (sem troca confusa de armas)
function atualizarBotaoArma(){
  const b=document.getElementById('armaBtn');
  if(!b)return;
  b.innerHTML=iconeUI('bow','icoGrande')+'<small>Arco</small>';
}
function trocarArma(){return false;}
atualizarBotaoArma();
function somArma(id){
  if(id==='arco'||Math.random()<0.4)return; // arco já tem o som da corda
  if(id==='besta'){nota(165,0.12,0.06,'square',null,82);ruidoVarredura(0.08,0.05,1800,500,'bandpass');}
  else if(id==='cajado')nota(880,0.22,0.035,'sine',null,1318);
  else if(id==='varinha')nota(1568,0.1,0.025,'sine',null,2093);
  else if(id==='canhao'){ruidoVarredura(0.35,0.09,900,120,'lowpass');nota(73,0.35,0.09,'sine',null,41);}
  else if(id==='metralhadora'){ruidoVarredura(0.05,0.05,3200,900,'bandpass');nota(196,0.05,0.04,'square',null,98);}
}
// Identidade da arma sobre o projétil (ctx já transladado/rotacionado).
function desenharFormaArma(f){
  if(!f.armaMao||f.armaMao==='arco')return;
  const cor=f.corMao||'#fde68a';
  if(f.armaMao==='metralhadora'){ // tracante fino e brilhante (sem shadowBlur para 60 FPS no mobile)
    ctx.strokeStyle=cor;ctx.globalAlpha=0.35;ctx.lineWidth=6;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(-16,0);ctx.lineTo(12,0);ctx.stroke();
    ctx.globalAlpha=1;ctx.lineWidth=2.5;
    ctx.beginPath();ctx.moveTo(-15,0);ctx.lineTo(11,0);ctx.stroke();
    ctx.fillStyle='#fff7cc';ctx.beginPath();ctx.arc(12,0,2.4,0,7);ctx.fill();
  }else
  if(f.armaMao==='besta'){
    ctx.strokeStyle='#e7e5e4';ctx.lineWidth=4;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(13,0);ctx.stroke();
    ctx.fillStyle=cor;ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(11,-5);ctx.lineTo(11,5);ctx.closePath();ctx.fill();
  }else if(f.armaMao==='cajado'||f.armaMao==='canhao'){
    const r=f.armaMao==='canhao'?13:11;
    ctx.fillStyle=cor;ctx.globalAlpha=0.28;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
    ctx.globalAlpha=0.85;ctx.beginPath();ctx.arc(0,0,r*0.64,0,7);ctx.fill();
    ctx.globalAlpha=1;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(1.5,-1.5,r*0.32,0,7);ctx.fill();
    ctx.strokeStyle=cor;ctx.lineWidth=1.6;
    ctx.beginPath();ctx.arc(0,0,r*0.76+Math.sin(tempo*16+(f.fase||0))*1.6,0,7);ctx.stroke();
  }else if(f.armaMao==='varinha'){
    ctx.strokeStyle=cor;ctx.lineWidth=2.4;ctx.lineCap='round';
    const giro=tempo*14+(f.fase||0);
    for(let i=0;i<4;i++){const a=giro+i*Math.PI/2;
      ctx.beginPath();ctx.moveTo(Math.cos(a)*3,Math.sin(a)*3);
      ctx.lineTo(Math.cos(a)*10,Math.sin(a)*10);ctx.stroke();}
    ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(0,0,3,0,7);ctx.fill();
  }
}
// P4 ataques: trilha desenhada por elemento (sem entidades novas; substitui
// as particulas de rastro). ctx ja transladado/rotacionado/escalado.
const COR_IMPACTO_P4={fogo:'rgba(251,146,60,',gelo:'rgba(125,211,252,',raio:'rgba(250,204,21,',
  veneno:'rgba(74,222,128,',vento:'rgba(226,232,240,',luz:'rgba(254,240,138,',
  sombra:'rgba(192,132,252,',fantasma:'rgba(196,181,253,',certeira:'rgba(253,230,138,'};
function desenharTrilhaP4(f,cor){
  const detalhe=(typeof qualidade==='undefined'||qualidade>0.45);
  const fase=(f.fase||0),onda=Math.sin(tempo*18+fase);
  ctx.lineCap='round';
  // fita afunilada em 3 trechos (1 trecho no modo economia/qualidade baixa)
  const trechos=detalhe?3:1;
  for(let i=0;i<trechos;i++){
    ctx.globalAlpha=0.34-i*0.11;ctx.strokeStyle=cor;ctx.lineWidth=6.5-i*2;
    ctx.beginPath();ctx.moveTo(-6-i*11,onda*i*1.4);ctx.lineTo(-17-i*11,onda*(i+1)*1.4);ctx.stroke();
  }
  ctx.globalAlpha=0.9;
  if(!detalhe){ctx.globalAlpha=1;return;}
  if(f.tipo==='fogo'){ // linguas de chama tremulando atras
    ctx.fillStyle='#fb923c';
    for(const lado of[-1,1]){ctx.beginPath();ctx.moveTo(-10,lado*3);
      ctx.lineTo(-24-Math.abs(onda)*7,lado*(7+onda*2));ctx.lineTo(-12,lado*7);ctx.closePath();ctx.fill();}
    ctx.fillStyle='#fde68a';ctx.beginPath();ctx.arc(-9,0,3.4,0,7);ctx.fill();
  }else if(f.tipo==='gelo'){ // estilhacos de gelo girando devagar
    ctx.fillStyle='rgba(186,230,253,.9)';
    for(let i=0;i<3;i++){const x=-13-i*10,y=Math.sin(tempo*9+fase+i*2.1)*5;
      ctx.beginPath();ctx.moveTo(x+5,y);ctx.lineTo(x,y-3);ctx.lineTo(x-5,y);ctx.lineTo(x,y+3);ctx.closePath();ctx.fill();}
  }else if(f.tipo==='raio'){ // zigzag eletrico atras do raio
    ctx.strokeStyle='#fde047';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(-8,0);
    ctx.lineTo(-15,-6+onda*2);ctx.lineTo(-21,4);ctx.lineTo(-30,-4-onda*2);ctx.stroke();
  }else if(f.tipo==='veneno'){ // bolhas subindo na trilha
    ctx.fillStyle='rgba(134,239,172,.75)';
    for(let i=0;i<3;i++){ctx.beginPath();
      ctx.arc(-12-i*10,Math.sin(tempo*7+fase+i*2.4)*5,3.6-i*0.8,0,7);ctx.fill();}
  }else if(f.tipo==='vento'){ // arcos de vento varrendo
    ctx.strokeStyle='rgba(248,250,252,.8)';ctx.lineWidth=2.2;
    for(let i=0;i<2;i++){ctx.beginPath();ctx.arc(-12-i*11,0,7+i*2,-1.2+onda*0.25,1.2+onda*0.25);ctx.stroke();}
  }else if(f.tipo==='luz'){ // raios curtos de aurora
    ctx.strokeStyle='#fef08a';ctx.lineWidth=2.2;
    for(const a of[-0.7,0,0.7]){ctx.beginPath();ctx.moveTo(-8,Math.sin(a)*4);
      ctx.lineTo(-24,Math.sin(a)*13+onda*1.5);ctx.stroke();}
  }else if(f.tipo==='sombra'||f.tipo==='fantasma'){ // fumaca roxa serpenteando
    ctx.strokeStyle='rgba(168,85,247,.65)';ctx.lineWidth=4.5;ctx.beginPath();ctx.moveTo(-7,0);
    ctx.quadraticCurveTo(-18,onda*8,-30,-onda*6);ctx.stroke();
    ctx.strokeStyle='rgba(216,180,254,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-7,2);
    ctx.quadraticCurveTo(-16,-onda*7,-27,onda*5);ctx.stroke();
  }else{ // certeira: filetes dourados paralelos
    ctx.strokeStyle='rgba(253,230,138,.85)';ctx.lineWidth=1.8;
    for(const lado of[-1,1]){ctx.beginPath();ctx.moveTo(-12,lado*4);ctx.lineTo(-30,lado*6);ctx.stroke();}
  }
  ctx.globalAlpha=1;
}
// P4 impacto: anel curto na cor do elemento + faiscas com teto (critico maior).
function impactoP4(x,y,tipo,critico){
  if(typeof aneis!=='undefined'&&aneis.length<10)
    aneis.push({x:x,y:y,raio:6,max:critico?56:34,cor:COR_IMPACTO_P4[tipo]||COR_IMPACTO_P4.certeira,vida:critico?0.42:0.3});
  if(typeof qualidade!=='undefined'&&qualidade<=0.6)return;
  if(typeof particulas==='undefined'||particulas.length>150)return;
  const cor=(typeof ARMAS!=='undefined'&&ARMAS[tipo]&&ARMAS[tipo].cor)||'#fde68a';
  const n=critico?6:3;
  for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=90+Math.random()*170;
    particulas.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,vida:0.32,cor:cor,tamanho:2.2});}
}
// Arma desenhada na mão do herói, apontando para a mira.
function desenharArmaNaMao(anguloMira,mx,my){
  const a=armaAtualInfo();
  ctx.save();ctx.translate(6+mx*19,-8+my*19);ctx.rotate(anguloMira);
  ctx.lineCap='round';
  if(a.id==='arco'){
    const tArco=(typeof equipamentos!=='undefined'&&equipamentos)?Math.max(0,Math.min(4,equipamentos.arco||0)):0;
    const corArco=['#92400e','#a16207','#38bdf8','#facc15','#fef08a'][tArco];
    const corPonta=['#fde047','#e2e8f0','#7dd3fc','#f59e0b','#c084fc'][tArco];
    const corCorda=tArco>=4?'#fde047':tArco>=2?'#bae6fd':'rgba(255,251,235,.9)';
    const rArco=19+tArco*1.2;
    if(tArco>=3){ctx.strokeStyle=tArco===4?'rgba(250,204,21,.45)':'rgba(192,132,252,.28)';ctx.lineWidth=8;ctx.beginPath();ctx.arc(0,0,rArco,-1.28,1.28);ctx.stroke();}
    ctx.strokeStyle=corArco;ctx.lineWidth=3.4+tArco*0.45;
    ctx.beginPath();ctx.arc(0,0,rArco,-1.25,1.25);ctx.stroke();
    if(tArco>=1){ctx.fillStyle=corPonta;ctx.beginPath();ctx.arc(Math.cos(-1.25)*rArco,Math.sin(-1.25)*rArco,2.4+tArco*0.4,0,7);ctx.arc(Math.cos(1.25)*rArco,Math.sin(1.25)*rArco,2.4+tArco*0.4,0,7);ctx.fill();}
    if(tArco>=2){ctx.fillStyle=corPonta;ctx.beginPath();ctx.arc(rArco,0,2.8,0,7);ctx.fill();}
    ctx.strokeStyle=corCorda;ctx.lineWidth=tArco>=2?1.8:1.3;
    ctx.beginPath();ctx.moveTo(Math.cos(-1.25)*rArco,Math.sin(-1.25)*rArco);
    ctx.lineTo(-4,0);ctx.lineTo(Math.cos(1.25)*rArco,Math.sin(1.25)*rArco);ctx.stroke();
    ctx.strokeStyle=tArco>=3?'#fef9c3':'#e7e5e4';ctx.lineWidth=2.2+tArco*0.18;
    ctx.beginPath();ctx.moveTo(-4,0);ctx.lineTo(17+tArco,0);ctx.stroke();
    ctx.fillStyle=tArco>=4?'#38bdf8':'#facc15';ctx.beginPath();ctx.moveTo(22+tArco,0);ctx.lineTo(15+tArco,-3.6);ctx.lineTo(15+tArco,3.6);ctx.fill();
  }else if(a.id==='besta'){
    ctx.fillStyle='#78350f';ctx.fillRect(-15,-3,31,6);
    ctx.strokeStyle='#92400e';ctx.lineWidth=3.4;
    ctx.beginPath();ctx.arc(6,0,17,-1.2,1.2);ctx.stroke();
    ctx.strokeStyle='rgba(255,251,235,.9)';ctx.lineWidth=1.3;
    ctx.beginPath();ctx.moveTo(6+Math.cos(-1.2)*17,Math.sin(-1.2)*17);
    ctx.lineTo(-8,0);ctx.lineTo(6+Math.cos(1.2)*17,Math.sin(1.2)*17);ctx.stroke();
    ctx.strokeStyle='#e7e5e4';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(19,0);ctx.stroke();
    ctx.fillStyle=a.cor;ctx.beginPath();ctx.moveTo(25,0);ctx.lineTo(17,-4);ctx.lineTo(17,4);ctx.fill();
  }else if(a.id==='cajado'){
    ctx.strokeStyle='#6d28d9';ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(-17,7);ctx.lineTo(14,-5);ctx.stroke();
    ctx.fillStyle=a.cor;ctx.globalAlpha=0.3;ctx.beginPath();ctx.arc(18,-6,11,0,7);ctx.fill();ctx.globalAlpha=1;
    ctx.fillStyle=a.cor;ctx.beginPath();ctx.arc(18,-6,7,0,7);ctx.fill();
    ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(16.5,-7.5,2.6,0,7);ctx.fill();
  }else if(a.id==='varinha'){
    ctx.strokeStyle='#a21caf';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(-9,5);ctx.lineTo(12,-3);ctx.stroke();
    ctx.strokeStyle=a.cor;ctx.lineWidth=2.2;
    for(let i=0;i<4;i++){const ang=tempo*6+i*Math.PI/2;
      ctx.beginPath();ctx.moveTo(15+Math.cos(ang)*2,-4+Math.sin(ang)*2);
      ctx.lineTo(15+Math.cos(ang)*8,-4+Math.sin(ang)*8);ctx.stroke();}
    ctx.fillStyle='#ffffff';
    ctx.beginPath();ctx.arc(15,-4,3,0,7);ctx.fill();
  }else if(a.id==='metralhadora'){ // v10.9 corpo, cano, carregador e chama do cano
    ctx.fillStyle='#292524';ctx.fillRect(-16,-4.5,27,9);
    ctx.fillStyle='#44403c';ctx.fillRect(-16,-4.5,8,9);
    ctx.fillStyle='#1c1917';ctx.fillRect(11,-2,13,4);
    ctx.fillRect(-3,4,5,10);ctx.fillRect(-13,4,4.5,8);
    ctx.fillStyle='#57534e';ctx.fillRect(-2,-8,9,3.5);
    ctx.strokeStyle='#a8a29e';ctx.lineWidth=1.6;
    for(const x of [14,18,22]){ctx.beginPath();ctx.moveTo(x,-2.6);ctx.lineTo(x,2.6);ctx.stroke();}
    if(Math.sin(tempo*47)>0.25){ctx.fillStyle='#fde047';
      ctx.beginPath();ctx.moveTo(24,0);ctx.lineTo(33,-4);ctx.lineTo(30,0);ctx.lineTo(33,4);ctx.closePath();ctx.fill();}
  }else{ // canhão arcano
    ctx.fillStyle='#44403c';ctx.fillRect(-13,-6.5,31,13);
    ctx.fillStyle='#292524';ctx.fillRect(-13,-6.5,7,13);
    ctx.strokeStyle='#a8a29e';ctx.lineWidth=2;
    for(const x of [-2,7,15]){ctx.beginPath();ctx.moveTo(x,-6.5);ctx.lineTo(x,6.5);ctx.stroke();}
    ctx.fillStyle=a.cor;
    ctx.beginPath();ctx.ellipse(19,0,3.6,5.6,0,0,7);ctx.fill();
    ctx.fillStyle='#fff7cc';ctx.beginPath();ctx.ellipse(19.5,0,1.8,3,0,0,7);ctx.fill();
  }
  ctx.restore();
}

// Desenho do heroi (movido do index na v10.9 pra respeitar a catraca de tamanho).
function desenharArqueiro3D(x,y,escala,tempoAnim,anguloMira,morto){
  const pecas=typeof pecasHeroi==='function'?pecasHeroi():{sandalia:1,camisa:1,botas:1,capa:1,peitoral:1,ombreiras:1,elmo:0,coroa:0};
  const eq=(typeof equipamentos!=='undefined'&&equipamentos)?equipamentos:{arco:0,elmo:0,armadura:0,capa:0,botas:0,amuleto:0};
  const tBotas=eq.botas||0,tCapa=eq.capa||0,tArm=eq.armadura||0,tElmo=eq.elmo||0,tAmu=eq.amuleto||0,tArco=eq.arco||0;
  const escNivel=1+Math.min(0.10,((typeof jogador!=='undefined'&&jogador?jogador.nivel:1)-1)*0.004);
  const escFinal=escala*escNivel;
  const movendo=(typeof teclas!=='undefined'&&Object.values(teclas).some(Boolean))||(typeof joystick!=='undefined'&&!!joystick)||(typeof jogador!=='undefined'&&jogador&&jogador.rolando>0);
  const bob=(movendo?Math.sin(tempoAnim*12)*2.4:Math.sin(tempoAnim*3.2)*0.9)*escFinal;
  const passo=movendo?Math.sin(tempoAnim*13)*6.5*escFinal:0;
  ctx.save();ctx.translate(x,y+bob);ctx.scale(escFinal,escFinal);
  ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(0,30-bob/escFinal,24,8.5,0,0,7);ctx.fill();ctx.fillStyle='rgba(0,0,0,.42)';ctx.beginPath();ctx.ellipse(0,30-bob/escFinal,16,5.8,0,0,7);ctx.fill();
  // Pernas e botas evoluem com eq.botas (0..4)
  ctx.strokeStyle='#2b2118';ctx.lineWidth=6.5;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-4,8);ctx.lineTo(-5.5+passo,25);ctx.stroke();
  ctx.beginPath();ctx.moveTo(4.5,8);ctx.lineTo(6-passo,25);ctx.stroke();
  const corBotaBase=['#4a321c','#5c381e','#475569','#d97706','#0ea5e9'][tBotas];
  const corGreva=['#78492a','#854d0e','#94a3b8','#facc15','#e0f2fe'][tBotas];
  for(const [idxPe,pxPe] of [[-5.5+passo],[6-passo]].map((v,i)=>[i,v[0]])){
    ctx.fillStyle=corBotaBase;
    ctx.beginPath();ctx.ellipse(pxPe,27.5,6.2,3.5,0,0,7);ctx.fill();
    ctx.fillStyle=corGreva;ctx.fillRect(pxPe-3.3,18.5,6.6,7);
    if(tBotas>=3){const lado=idxPe===0?-1:1;ctx.fillStyle=tBotas===4?'#fef08a':'#e0f2fe';ctx.beginPath();ctx.moveTo(pxPe+lado*3,22);ctx.lineTo(pxPe+lado*9.5,17);ctx.lineTo(pxPe+lado*5,24);ctx.closePath();ctx.fill();}
  }
  // Cores evoluem ao vivo pelos equipamentos encontrados + skin base no tier 0
  const corSkin=SKINS[skin]||SKINS[0];
  const arm=armadura>0?ARMADURAS[armadura]:null;
  const capaPal=[corSkin.capa,['#166534','#22c55e'],['#1e3a8a','#38bdf8'],['#7f1d1d','#f87171'],['#312e81','#facc15']][tCapa];
  const armPal=[['#143d26','#1f5c3a','#2e7d50'],['#451a03','#713f12','#a16207'],['#1e293b','#475569','#94a3b8'],['#713f12','#a16207','#facc15'],['#0f172a','#1e293b','#facc15']][tArm];
  const capuzPal=[corSkin.capuz,['#451a03','#92400e'],['#334155','#94a3b8'],['#78350f','#facc15'],['#1e1b4b','#facc15']][tElmo];
  const visual={
    capa:capaPal,
    capuz:capuzPal,
    cor:tArm>0?armPal:(arm&&armadura>=2?arm.cor:['#143d26','#1f5c3a','#2e7d50']),
    metal:tArm>=4?'#facc15':tArm>=3?'#fde047':tArm>=2?'#cbd5e1':tArm>=1?'#b45309':(arm?arm.metal:'#d4a234')
  };
  // Capa esvoacante evolui com eq.capa (mais longa, mais larga, borda dourada/estelar!)
  const balanco=Math.sin(tempoAnim*(movendo?9:3.5))*(2.2+tCapa*0.9);
  ctx.fillStyle=visual.capa[0];
  const compCapa=18+tCapa*3.6+(pecas.capa?2:0);
  const largCapa=12+tCapa*1.6;
  ctx.beginPath();ctx.moveTo(-11,-15);ctx.quadraticCurveTo(-largCapa-4,6,-largCapa+balanco,compCapa);
  ctx.quadraticCurveTo(0,compCapa+5+tCapa,largCapa+balanco*0.6,compCapa);ctx.quadraticCurveTo(largCapa+4,6,11,-15);
  ctx.quadraticCurveTo(0,-20,-11,-15);ctx.fill();
  ctx.fillStyle=visual.capa[1];ctx.globalAlpha=0.55;
  ctx.beginPath();ctx.moveTo(-6,-14);ctx.quadraticCurveTo(0,compCapa+2,6,-14);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
  ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=1.5;ctx.stroke();
  if(tCapa>=2||pecas.capa){ctx.strokeStyle=tCapa>=3?'#fde047':'rgba(243,210,122,.65)';ctx.lineWidth=tCapa>=3?2.1:1.4;ctx.beginPath();ctx.moveTo(-largCapa+balanco,compCapa);ctx.quadraticCurveTo(0,compCapa+5+tCapa,largCapa+balanco*0.6,compCapa);ctx.stroke();}
  if(tCapa>=4){ctx.fillStyle='#fef08a';ctx.beginPath();ctx.arc(-4+balanco*0.3,compCapa-4,1.5,0,7);ctx.arc(5+balanco*0.3,compCapa-6,1.3,0,7);ctx.fill();}
  // Aljava de flechas nas costas
  ctx.save();ctx.rotate(0.42);ctx.fillStyle='#6b3a17';ctx.fillRect(-15,-19,6.5,20);
  ctx.strokeStyle='#e7e5e4';ctx.lineWidth=1.8;
  for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-13.8+i*2.3,-19);ctx.lineTo(-14.6+i*2.3,-27);ctx.stroke();
    ctx.fillStyle=tArco>=3?'#fde047':'#f87171';ctx.beginPath();ctx.moveTo(-14.6+i*2.3,-27);ctx.lineTo(-16.8+i*2.3,-22.8);ctx.lineTo(-12.4+i*2.3,-22.8);ctx.fill();}
  ctx.restore();
  // Tunica / Peitoral evolui com eq.armadura
  ctx.fillStyle=visual.cor[1];
  ctx.beginPath();ctx.ellipse(0,-4,10.5+tArm*0.5,14.5,0,0,7);ctx.fill();
  ctx.fillStyle=visual.cor[2];ctx.globalAlpha=0.5;
  ctx.beginPath();ctx.ellipse(-2,-6,5,10,0,0,7);ctx.fill();ctx.globalAlpha=1;
  ctx.strokeStyle=tArm>=3?'#facc15':'rgba(0,0,0,.45)';ctx.lineWidth=tArm>=3?1.8:1.4;ctx.beginPath();ctx.ellipse(0,-4,10.5+tArm*0.5,14.5,0,0,7);ctx.stroke();
  // Cinto de couro com fivela
  ctx.fillStyle=tArm>=3?'#78350f':'#5c2d0e';ctx.fillRect(-10,4.5,20,4.8);
  ctx.fillStyle=visual.metal;ctx.fillRect(-3.4,4.8,6.8,4.2);
  if(tArm>=1||pecas.peitoral){
    ctx.strokeStyle=visual.metal;ctx.lineWidth=tArm>=2?2.4:1.8;
    ctx.beginPath();ctx.ellipse(0,-6,9.2,11.5,0,0.25,Math.PI-0.25);ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(0,6);ctx.stroke();
  }
  if(tArm>=2||pecas.ombreiras){
    ctx.fillStyle=visual.metal;ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=1.2;
    const rwO=5.8+(tArm>=3?2:0);
    ctx.beginPath();ctx.ellipse(-11.5,-13,rwO,4.6,-0.38,0,7);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.ellipse(11.5,-13,rwO,4.6,0.38,0,7);ctx.fill();ctx.stroke();
    if(tArm>=4){ctx.fillStyle='#facc15';ctx.beginPath();ctx.moveTo(-14,-16);ctx.lineTo(-19,-22);ctx.lineTo(-10,-15);ctx.fill();ctx.beginPath();ctx.moveTo(14,-16);ctx.lineTo(19,-22);ctx.lineTo(10,-15);ctx.fill();}
  }
  // Amuleto no peito evolui com eq.amuleto (0..4)
  if(tAmu>=1){
    const corAmu=['','#d97706','#34d399','#c084fc','#fde047'][tAmu];
    ctx.fillStyle=corAmu;ctx.strokeStyle='#0f172a';ctx.lineWidth=1.1;
    ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(3.8+tAmu*0.4,-7.5);ctx.lineTo(0,-3);ctx.lineTo(-3.8-tAmu*0.4,-7.5);ctx.closePath();ctx.fill();ctx.stroke();
    if(tAmu>=4){ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(0,-7.5,1.8,0,7);ctx.fill();}
  }
  // Braco e arma na mao
  const mx=Math.cos(anguloMira),my=Math.sin(anguloMira);
  ctx.strokeStyle=visual.cor[1];ctx.lineWidth=5.4;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(5,-9);ctx.lineTo(5+mx*15,-7+my*15);ctx.stroke();
  if(typeof desenharArmaNaMao==="function")desenharArmaNaMao(anguloMira,mx,my);
  // Cabeca + capuz/elmo evoluindo com eq.elmo (0..4)
  ctx.fillStyle='#dba576';ctx.beginPath();ctx.arc(0,-21.5,9.6,0,7);ctx.fill();
  ctx.fillStyle='#f7d9b3';ctx.beginPath();ctx.arc(-2,-23.5,5.5,0,7);ctx.fill();
  ctx.fillStyle=visual.capuz[0];
  ctx.beginPath();ctx.arc(0,-23.5,11.6,Math.PI*0.9,Math.PI*2.1);ctx.quadraticCurveTo(0,-17.5,-11.2,-23.5);ctx.fill();
  ctx.fillStyle=visual.capuz[1];
  ctx.beginPath();ctx.moveTo(0,-36.5);ctx.quadraticCurveTo(10,-30,11.2,-22.5);ctx.quadraticCurveTo(0,-26.5,-11.2,-22.5);ctx.quadraticCurveTo(-8,-31,0,-36.5);ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=1.3;ctx.stroke();
  if(tElmo===1){ // pena verde/clara de explorador
    ctx.fillStyle='#86efac';ctx.beginPath();ctx.moveTo(6,-31);ctx.quadraticCurveTo(16,-39,14,-28);ctx.closePath();ctx.fill();
  }
  if(tElmo>=2||pecas.elmo){ // viseira/aro metalico + pluma azul/dourada
    ctx.strokeStyle=tElmo>=3?'#fde047':'#cbd5e1';ctx.lineWidth=3.0;
    ctx.beginPath();ctx.arc(0,-23,11.8,Math.PI*1.08,Math.PI*1.92);ctx.stroke();
    ctx.fillStyle=tElmo>=4?'#facc15':tElmo===3?'#c084fc':'#38bdf8';
    ctx.beginPath();ctx.moveTo(0,-34);ctx.quadraticCurveTo(6,-43,12,-38);ctx.quadraticCurveTo(5,-33,0,-33);ctx.fill();
  }
  if(tElmo>=4||pecas.coroa){ // coroa/elmo draconico lendario!
    ctx.fillStyle='#facc15';ctx.strokeStyle='#78350f';ctx.lineWidth=1.1;
    ctx.beginPath();ctx.moveTo(-9,-32);ctx.lineTo(-13,-42);ctx.lineTo(-5,-35);ctx.lineTo(0,-42);ctx.lineTo(5,-35);ctx.lineTo(13,-42);ctx.lineTo(9,-32);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#38bdf8';ctx.beginPath();ctx.arc(0,-35.6,2.4,0,7);ctx.fill();
  }
  // Olhos focados sob o capuz
  ctx.fillStyle='#1c1917';
  if(morto){ctx.font='bold 9px system-ui';ctx.fillText('× ×',0,-19.5);}
  else{ctx.beginPath();ctx.arc(-3.2,-20.2,1.5,0,7);ctx.arc(3.2,-20.2,1.5,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-3.6,-20.7,.5,0,7);ctx.arc(2.8,-20.7,.5,0,7);ctx.fill();}
  ctx.restore();
}



// E5 (v11.8): especiais sobem de nível usando e mudam de forma (Nv2/Nv3).
// Progresso fica no perfil; bau repetido evolui o especial mais fraco.
const FORMAS_ESPECIAL={chuva:['Tempestade de Flechas','Dilúvio Celeste'],
 meteoro:['Chuva de Meteoros','Queda do Céu'],tornado:['Fúria Giratoria','Fúria do Ceu'],
 raio:['Julgamento','Tempestade Divina'],fantasmas:['Legião Fantasma','Exército do Além'],
 solar:['Sol Nascente','Supernova'],nevasca:['Inverno Vivo','Era Glacial'],
 enxame:['Enxame Real','Abelha Rainha'],aurora:['Aurora Viva','Portal Celestial'],
 ricochete:['Ricochete Vivo','Danca das Flechas'],serpente:['Serpentes do Rio','Hidra de Flechas'],
 eco:['Eco Duplo','Coro da Aurora'],amplifica:['Area Viva','Horizonte Roxo'],
 raizes:['Floresta que Prende','Mae das Raizes'],'escudo-amanhecer':['Sol no Peito','Muralha da Manha'],
 'lanca-aurora':['Lanca do Meio-Dia','Lanca do Juizo'],geada:['Geada Profunda','Coracao de Inverno'],
 'olho-falcao':['Olho da Aguia','Olho do Destino'],'passo-vento':['Passo da Tempestade','Pisada Invisivel'],
 'brasa-viva':['Anel de Brasas','Coracao da Forja'],sentinela:['Sentinela Dupla','Guarda da Aurora']};
if(typeof SKILLS_EXTRAS_100!=='undefined')for(const sk of SKILLS_EXTRAS_100)if(sk.formas)FORMAS_ESPECIAL[sk.id]=sk.formas;
function nivelEspecial(id){const n=perfil&&perfil.niveisEspeciais?perfil.niveisEspeciais[id]:1;
 return Math.min(3,Math.max(1,Number.isFinite(n)?n:1));}
function nomeFormaEspecial(id){const nv=nivelEspecial(id);
 return nv>1&&FORMAS_ESPECIAL[id]?FORMAS_ESPECIAL[id][nv-2]:ESPECIAIS[id].nome;}
function subirNivelEspecial(id){
 if(nivelEspecial(id)>=3)return false;
 perfil.niveisEspeciais=perfil.niveisEspeciais||{};
 perfil.niveisEspeciais[id]=nivelEspecial(id)+1;
 anunciar('ESPECIAL EVOLUIU: '+nomeFormaEspecial(id)+' (Nv '+nivelEspecial(id)+')',ESPECIAIS[id].cor);
 explosaoDeRecompensa(jogador.x,jogador.y,ESPECIAIS[id].cor,42);
 nota(784,0.35,0.055,'triangle');nota(1175,0.45,0.05,'sine');
 salvarPerfil();atualizarBotoesEspeciais();return true;}
let ultimoUsoEspecialMs={};
function registrarUsoEspecial(id){
 const agora=Date.now();
 if(agora-(ultimoUsoEspecialMs[id]||0)<12000)return; // evita exploit de spammar Q/E/R
 ultimoUsoEspecialMs[id]=agora;
 perfil.usosEspeciais=perfil.usosEspeciais||{};
 perfil.usosEspeciais[id]=(perfil.usosEspeciais[id]||0)+1;
 const usos=perfil.usosEspeciais[id];
 if((usos>=3&&nivelEspecial(id)<2)||(usos>=8&&nivelEspecial(id)<3))subirNivelEspecial(id);
 else salvarPerfil();}
function evoluirEspecialRepetido(){
 const poolPrioritario=(typeof especiaisAtivos!=='undefined'&&especiaisAtivos.length)?especiaisAtivos:especiaisColetados;
 let candidatos=poolPrioritario.filter(id=>ESPECIAIS[id]&&nivelEspecial(id)<3).sort((a,b)=>nivelEspecial(a)-nivelEspecial(b));
 if(!candidatos.length)candidatos=especiaisColetados.filter(id=>ESPECIAIS[id]&&nivelEspecial(id)<3).sort((a,b)=>nivelEspecial(a)-nivelEspecial(b));
 if(!candidatos.length)return false;
 perfil.usosEspeciais=perfil.usosEspeciais||{};
 const id=candidatos[0];
 perfil.usosEspeciais[id]=Math.max(perfil.usosEspeciais[id]||0,nivelEspecial(id)===1?3:8);
 return subirNivelEspecial(id);}
function resumoEspeciaisNivel(){const r={};
 for(const id of Object.keys(ESPECIAIS))r[id]=nivelEspecial(id);return r;}
// v17.2 especiais continuos (pedido 07:48): ligado = efeito permanente enquanto
// ligado, sem recarga nem contagem no botao; desligado = some. O desenho e o
// CONJUNTO ligado (ate 4, FIFO): pares nomeados geram sinergia (+8% de poder
// cada) e a semente da noite escolhe 2 pares em ressonancia (+8% extra), entao
// cada noite pede uma combinacao diferente: rejogabilidade pelo conjunto.
const ESPECIAIS_CONTINUOS=['chuva','tornado','nevasca','enxame','aurora'];
const RITMO_ESPECIAL={meteoro:6.5,raio:5,fantasmas:7,solar:8}; // cadencia interna do pulso, nao e contagem exibida
const SINERGIAS_ESPECIAL=[
 {par:['chuva','raio'],nome:'Tempestade Eletrica',cor:'#fde047'},
 {par:['chuva','nevasca'],nome:'Granizo do Amanhecer',cor:'#bae6fd'},
 {par:['meteoro','solar'],nome:'Juizo do Sol',cor:'#fb923c'},
 {par:['meteoro','tornado'],nome:'Furacao de Brasas',cor:'#fdba74'},
 {par:['tornado','enxame'],nome:'Vendaval de Ferroes',cor:'#a3e635'},
 {par:['enxame','nevasca'],nome:'Abelhas de Gelo',cor:'#7dd3fc'},
 {par:['fantasmas','aurora'],nome:'Legiao da Aurora',cor:'#f0abfc'},
 {par:['fantasmas','nevasca'],nome:'Cortejo do Inverno',cor:'#c4b5fd'},
 {par:['solar','aurora'],nome:'Amanhecer Eterno',cor:'#facc15'},
 {par:['raio','aurora'],nome:'Ceu Rasgado',cor:'#fde68a'},
 {par:['chuva','enxame'],nome:'Chuva de Ferroes',cor:'#bef264'},
 {par:['tornado','nevasca'],nome:'Ciclone Polar',cor:'#a7f3d0'},
 {par:['ricochete','fantasmas'],nome:'Quique do Alem',cor:'#38bdf8'},
 {par:['serpente','tornado'],nome:'Serpente do Vendaval',cor:'#2dd4bf'},
 {par:['eco','aurora'],nome:'Coro do Portal',cor:'#f9a8d4'},
 {par:['amplifica','meteoro'],nome:'Cratera Roxa',cor:'#c084fc'},
 {par:['raizes','nevasca'],nome:'Floresta Congelada',cor:'#4ade80'},
 {par:['escudo-amanhecer','solar'],nome:'Manha Blindada',cor:'#fbbf24'},
 {par:['lanca-aurora','ricochete'],nome:'Lanca que Quica',cor:'#fde68a'},
 {par:['geada','nevasca'],nome:'Inverno Profundo',cor:'#a5f3fc'},
 {par:['olho-falcao','eco'],nome:'Eco Certeiro',cor:'#f59e0b'},
 {par:['passo-vento','tornado'],nome:'Corre com o Vendaval',cor:'#6ee7b7'},
 {par:['brasa-viva','meteoro'],nome:'Anel de Cratera',cor:'#f97316'},
 {par:['sentinela','aurora'],nome:'Guarda do Portal',cor:'#e879f9'}];
let especiaisLigados=[],poderCombinacaoEspecial=1,timerDesbloqueioEspecial=0,ultimoToqueEspecial={},ritmoEspecial={},sinergiasAnunciadas='';
function sinergiasAtivas(){
  const base=SINERGIAS_ESPECIAL.filter(s=>s.par.every(id=>especiaisLigados.includes(id)));
  const res=ressonanciasDaNoite();
  for(const r of res)if(r.par.every(id=>especiaisLigados.includes(id))&&!base.some(b=>b.nome===r.nome))base.push(r);
  return base;
}
function ressonanciasDaNoite(){
  const sem=(typeof mundo!=='undefined'&&mundo&&mundo.semente)||0;
  const mao=(typeof maoAtualDaNoite==='function'?maoAtualDaNoite():especiaisAtivos)||[];
  const possiveis=SINERGIAS_ESPECIAL.filter(s=>s.par.every(id=>mao.includes(id)));
  if(possiveis.length>=2)return possiveis.slice(0,2);
  // v25.0 gera ressonancias reais a partir das 12 skills sorteadas na noite (100% alcancaveis!)
  const out=possiveis.slice();
  if(mao.length>=4){
    const s1=mao[Math.abs(sem)%mao.length],s2=mao[(Math.abs(sem)+3)%mao.length];
    const s3=mao[(Math.abs(sem>>3)+1)%mao.length],s4=mao[(Math.abs(sem>>3)+5)%mao.length];
    const montar=(a,b)=>{
      if(a===b||!ESPECIAIS[a]||!ESPECIAIS[b])return null;
      return {par:[a,b],nome:ESPECIAIS[a].nome.split(' ')[0]+' + '+ESPECIAIS[b].nome.split(' ')[0],cor:ESPECIAIS[a].cor||'#f0abfc'};
    };
    const p1=montar(s1,s2),p2=montar(s3,s4);
    if(p1&&out.length<2)out.push(p1);
    if(p2&&out.length<2&&(!p1||p2.nome!==p1.nome))out.push(p2);
  }
  if(!out.length){const i=Math.abs(sem)%SINERGIAS_ESPECIAL.length;out.push(SINERGIAS_ESPECIAL[i]);}
  return out;
}
function temSinergia(a,b){return especiaisLigados.includes(a)&&especiaisLigados.includes(b);}
function recalcularPoderCombinacao(){
  const sin=sinergiasAtivas(),res=ressonanciasDaNoite();
  const porEtiqueta=typeof bonusSinergiaEtiquetas==='function'?bonusSinergiaEtiquetas(especiaisLigados).bonus:0; // v17.7 sinergia por etiqueta
  poderCombinacaoEspecial=1+0.10*Math.max(0,Math.min(4,especiaisLigados.length)-1)
    +0.08*sin.length+0.08*sin.filter(s=>res.includes(s)).length+porEtiqueta;
  const chave=sin.map(s=>s.nome).join('|');
  if(chave&&chave!==sinergiasAnunciadas&&typeof anunciar==='function'&&jogando){
    const nova=sin[sin.length-1];
    anunciar('SINERGIA: '+nova.nome+(res.includes(nova)?' (ressonancia da noite!)':''),nova.cor);}
  sinergiasAnunciadas=chave;
  return poderCombinacaoEspecial;}
function ligarEspecial(id,disparar){
  if(!especiaisAtivos.includes(id)||especiaisLigados.includes(id))return false;
  especiaisLigados.push(id);
  while(especiaisLigados.length>4){const saiu=especiaisLigados.shift(); // FIFO: quinta desliga a primeira
    ritmoEspecial[saiu]=0;
    if(typeof removerEspecialDuracao==='function')removerEspecialDuracao(saiu);}
  recalcularPoderCombinacao();
  if(ESPECIAIS_CONTINUOS.includes(id)&&typeof garantirEspecialContinuo==='function')
    garantirEspecialContinuo(id,nivelEspecial(id)); // v18.1 continuo aparece no mesmo toque
  if(typeof sincronizarProjeteisSkills==='function')sincronizarProjeteisSkills(); // v18.1 ataque acompanha na hora
  atualizarBotoesEspeciais();
  if(disparar){ritmoEspecial[id]=RITMO_ESPECIAL[id]||0;
    if(typeof registrarUsoEspecial==='function')registrarUsoEspecial(id);
    if(typeof usarEspecialId==='function')usarEspecialId(id);}
  return true;}
function alternarEspecial(id){
  if(!especiaisAtivos.includes(id))return false;
  const i=especiaisLigados.indexOf(id);
  if(i>=0){especiaisLigados.splice(i,1);ritmoEspecial[id]=0;
    if(typeof removerEspecialDuracao==='function')removerEspecialDuracao(id);
    recalcularPoderCombinacao();
    if(typeof sincronizarProjeteisSkills==='function')sincronizarProjeteisSkills(); // v18.1 sem residuo em voo
    atualizarBotoesEspeciais();return false;}
  return ligarEspecial(id,true);}
function reiniciarEspeciaisLigados(){especiaisLigados=[];ritmoEspecial={};sinergiasAnunciadas='';recalcularPoderCombinacao();}
function atualizarEspeciaisLigados(dt){
  timerDesbloqueioEspecial-=dt;
  if(timerDesbloqueioEspecial<=0){timerDesbloqueioEspecial=1;
    if(typeof desbloquearEspeciaisDaNoite==='function')desbloquearEspeciaisDaNoite();}
  if(!jogando||pausado||escolhendo)return;
  if(typeof atualizarSkillsPassivas==='function')atualizarSkillsPassivas(dt); // v17.9 passivas continuas
  for(const id of [...especiaisLigados]){
    if(ESPECIAIS_CONTINUOS.includes(id)){ // efeito vivo enquanto ligado, sem prazo
      if(typeof garantirEspecialContinuo==='function')garantirEspecialContinuo(id,nivelEspecial(id));
    }else if(typeof SKILLS_PASSIVAS!=='undefined'&&SKILLS_PASSIVAS.includes(id)){/* passiva: efeito no comportamento, sem pulso */
    }else{ritmoEspecial[id]=(ritmoEspecial[id]||0)-dt;
      if(ritmoEspecial[id]<=0){ritmoEspecial[id]=RITMO_ESPECIAL[id]||6;usarEspecialId(id);}}}}
function garantirEspecialContinuo(id,nivel){let ef=efeitosDuracao.find(e=>e.id===id);
  if(!ef)ef=iniciarEspecialDuracao(id,nivel);
  ef.continuo=true;ef.nivel=nivel||ef.nivel;ef.vida=Math.max(ef.vida,ef.total);return ef;}
function removerEspecialDuracao(id){efeitosDuracao=efeitosDuracao.filter(e=>e.id!==id);}
function resumoEspeciaisLigados(){const et=typeof bonusSinergiaEtiquetas==='function'?bonusSinergiaEtiquetas(especiaisLigados):{etiquetas:[],bonus:0};
  return{ligados:[...especiaisLigados],poder:poderCombinacaoEspecial,maximo:4,
  sinergias:sinergiasAtivas().map(s=>s.nome),ressonancias:ressonanciasDaNoite().map(s=>s.nome),
  etiquetasSinergia:et.etiquetas,bonusEtiquetas:et.bonus,
  custo:typeof custoSkillsLigadas==='function'?custoSkillsLigadas(especiaisLigados):null,
  mao:typeof maoAtualDaNoite==='function'?maoAtualDaNoite():[],
  pool:typeof resumoPoolSkills==='function'?resumoPoolSkills():null};}
const TECLAS_SKILLS=['Q','E','R','V','Z','X','C','B','G','H','J','K'];
function atualizarBotoesEspeciais(){
  const caixa=$('especiais');if(!caixa)return;
  caixa.innerHTML='';
  (especiaisAtivos.length?especiaisAtivos:especiaisColetados.slice(0,1)).forEach((id,idx)=>{
    const esp=ESPECIAIS[id];if(!esp)return;
    const slot=especiaisAtivos.indexOf(id),nv=nivelEspecial(id);
    const tecla=slot>=0&&slot<TECLAS_SKILLS.length?TECLAS_SKILLS[slot]:(TECLAS_SKILLS[idx]||'');
    const b=document.createElement('button');
    const ligado=especiaisLigados.includes(id);
    // v26.0 cores de evolucao da skill: Nv 1 original, Nv 2 prata, Nv 3 ouro
    const corNivel=nv>=3?'#facc15':nv===2?'#e2e8f0':esp.cor;
    b.className='efeitoBtn nivel'+nv+(ligado?' ligado':' desligado');b.dataset.efeito=id;b.dataset.ligado=ligado?'1':'0';b.dataset.nivel=String(nv);b.style.borderColor=corNivel;b.style.color=corNivel;
    b.setAttribute('aria-pressed',ligado?'true':'false');
    b.title=nomeFormaEspecial(id)+' Nv '+nv+(tecla?' ['+tecla+']':'')+' — '+esp.desc;
    b.setAttribute('aria-label',nomeFormaEspecial(id)+' nível '+nv+(tecla?', tecla '+tecla:''));
    b.innerHTML='<span class="preenche" style="background:'+corNivel+'"></span>'+
      (tecla?'<span class="tecla">'+tecla+'</span>':'')+
      '<span class="iconeEfeito">'+iconeUI(esp.icone,'icoEspecial')+'</span>'+
      '<span class="nivelEspecial">'+'●'.repeat(nv)+'○'.repeat(3-nv)+'</span>'+
      '<span class="dockTip" role="tooltip"><b>'+nomeFormaEspecial(id)+'</b> <em>Nv '+nv+(tecla?' · ['+tecla+']':'')+'</em><small>'+esp.desc+'</small></span>'+
      '<span class="recargaNum"></span>';
    const tocar=e=>{if(e&&e.preventDefault)e.preventDefault();if(e&&e.stopPropagation)e.stopPropagation();
      const agora=Date.now();if(agora-(ultimoToqueEspecial[id]||0)<450)return; // pointerdown+click nao alterna 2x
      ultimoToqueEspecial[id]=agora;alternarEspecial(id);};
    b.addEventListener('pointerdown',tocar);b.onclick=tocar; // multi-touch: funciona com outro dedo andando
    caixa.appendChild(b);
  });
  atualizarProgressoEfeitos();
}
function atualizarProgressoEfeitos(){
  const caixa=$('especiais');if(!caixa)return;
  for(const b of caixa.children){
    const id=b.dataset.efeito;
    const ligado=especiaisLigados.includes(id)?'1':'0';
    if(b.dataset.ligado===ligado)continue; // zero mutacao DOM quando nao mudou (60 FPS limpos)
    b.dataset.ligado=ligado;
    const on=ligado==='1';
    const preenche=b.children[0],numero=b.children[b.children.length-1];
    if(preenche)preenche.style.height=on?'100%':'0%';
    if(numero)numero.textContent='';
    b.setAttribute('aria-pressed',on?'true':'false');
    b.classList.toggle('ligado',on);
    b.classList.toggle('desligado',!on);
  }
}

// E6: chefes e elites alimentam a build — afinidade visivel, fase 2 e recompensa.
function afinidadeElite(elite){
  const elementos=['fogo','gelo','raio','veneno','vento','luz','sombra'];
  elite.afinidade=elementos[Math.floor(Math.random()*elementos.length)];
  elite.resistencia=elite.afinidade;
  elite.fraqueza=OPOSTOS[elite.afinidade];
  return elite;
}
const ASSINATURA_FASE={gorg:'bate no peito e chama a horda',bruxa:'se dissolve em nevoa e volta mais rapida',cavaleiro:'ergue a cabeca e acelera a investida',vharok:'abre as asas e cospe cinzas'};
function ritmoChefe(e){
  const base=e.fase3?0.72:e.fase2?0.85:1;
  const camp=(!modoDiario&&!modoInfinito&&typeof multiplicadoresCampanha==='function')?multiplicadoresCampanha().ritmoChefe:1;
  return base*(camp||1);
} // v19.0 habilidade recarrega mais rapido por fase e por noite da campanha
function verificarFaseChefe(e){ // v14.5 tres fases: 50% enraivece, 25% fase final (rajada atravessa as duas)
  if(!e.chefe)return;
  if(!e.fase2&&e.vida<=e.vidaMax*0.5){
    e.fase2=true;e.faseAtual=2;e.velocidade*=1.25;e.dano*=1.2;
    e.habilidadeTimer=Math.min(e.habilidadeTimer,1);
    const inv=(typeof BALANCEAMENTO!=='undefined'&&BALANCEAMENTO.chefeDefesa)?BALANCEAMENTO.chefeDefesa.transicaoInvulSeg:0.85;
    e.invulFase=(typeof tempo==='number'?tempo:0)+inv;
    if(typeof tremida==='number')tremida=Math.max(tremida,2.6);
    if(typeof danificarMurosNoRaio==='function')danificarMurosNoRaio(e.x,e.y,170,9999);
    anunciar('FASE 2: '+(e.nome||'O chefe')+' '+(ASSINATURA_FASE[e.tipo]||'enraiveceu')+'!','#f87171');
    aneis.push({x:e.x,y:e.y,raio:20,max:190,cor:'rgba(248,113,113,',vida:0.75});
    for(let i=0;i<4&&inimigos.length<140;i++)nascerInimigo();
  }
  if(e.fase2&&!e.fase3&&e.vida<=e.vidaMax*0.25){
    e.fase3=true;e.faseAtual=3;e.velocidade*=1.18;e.dano*=1.15;
    e.habilidadeTimer=Math.min(e.habilidadeTimer,0.6);
    const inv3=(typeof BALANCEAMENTO!=='undefined'&&BALANCEAMENTO.chefeDefesa)?BALANCEAMENTO.chefeDefesa.transicaoInvulSeg*0.75:0.65;
    e.invulFase=(typeof tempo==='number'?tempo:0)+inv3;
    if(typeof tremida==='number')tremida=Math.max(tremida,3.2);
    if(typeof danificarMurosNoRaio==='function')danificarMurosNoRaio(e.x,e.y,220,9999);
    anunciar('FASE FINAL: '+(e.nome||'O chefe')+' enlouqueceu!','#fca5a5');
    aneis.push({x:e.x,y:e.y,raio:20,max:240,cor:'rgba(252,165,165,',vida:0.9});
    for(let i=0;i<6&&inimigos.length<140;i++)nascerInimigo();
  }
}
function pontosBuild(){return Object.values(mutacoes).reduce((s,n)=>s+n,0)+Object.values(jogador.armas).reduce((s,n)=>s+n,0);}
function recompensaBuild(e){
  if(e.tipo==='elite'){evoluirAutomaticamente('elite');return;}
  if(!e.chefe)return;
  evoluirAutomaticamente('chefe');evoluirAutomaticamente('chefe');
  if(typeof evoluirEspecialRepetido==='function')evoluirEspecialRepetido();
}

