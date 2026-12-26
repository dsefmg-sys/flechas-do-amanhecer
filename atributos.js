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
  document.getElementById('estiloBtn').textContent=estilo.icone+' Upgrade: '+estilo.nome+' ('+estilo.desc+')';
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
function resumoAtributos(){
  return Object.keys(ATRIBUTOS).map(id=>ATRIBUTOS[id].icone+atributos[id]).join(' ');
}


// W1 (v9.8): seletor de armas de mão — troca durante a noite pelo botão
// quadrado sobre o frasco ou pela tecla T. Cada arma muda cadência, dano,
// velocidade, formato do projétil principal e som; os elementos e mutações
// da build continuam valendo por cima dela.
let armaMao=0;
const ARMAS_MAO=[
  {id:'arco',icone:'🏹',nome:'Arco',desc:'equilibrado',cadencia:1,dano:1,vel:1,cor:'#fde68a'},
  {id:'besta',icone:'🎯',nome:'Besta',desc:'lenta, forte e perfurante',cadencia:1.9,dano:2.1,vel:1.25,perfura:2,tamanho:1.15,cor:'#fdba74'},
  {id:'cajado',icone:'🔱',nome:'Cajado',desc:'orbe que explode em área',cadencia:1.45,dano:1.5,vel:0.82,splash:82,tamanho:1.5,cor:'#c084fc'},
  {id:'varinha',icone:'🪄',nome:'Varinha',desc:'rápida e teleguiada, dano leve',cadencia:0.55,dano:0.55,vel:1.1,teleguiado:1,tamanho:0.8,cor:'#f0abfc'},
  {id:'canhao',icone:'💣',nome:'Canhão Arcano',desc:'rajada elemental com recuo',cadencia:2.6,dano:2.8,vel:0.95,rajada:2,splash:56,recuo:24,tamanho:1.7,cor:'#fb923c'}
];
function armaAtualInfo(){return ARMAS_MAO[armaMao]||ARMAS_MAO[0];}
function atualizarBotaoArma(){
  const a=armaAtualInfo(),b=document.getElementById('armaBtn');
  if(!b)return;
  b.innerHTML=a.icone+'<small>'+a.nome.split(' ')[0]+'</small>';
  b.title=a.nome+': '+a.desc+' (toque ou T para trocar)';
  b.style.borderColor=a.cor;
}
function trocarArma(){
  armaMao=(armaMao+1)%ARMAS_MAO.length;
  atualizarBotaoArma();
  const a=armaAtualInfo();
  if(typeof jogador!=='undefined'&&jogador&&typeof anunciar==='function')
    anunciar(a.icone+' '+a.nome+' — '+a.desc,a.cor);
  if(typeof beep==='function')beep(660+armaMao*110,0.09,0.045);
  if(typeof navigator!=='undefined'&&navigator.vibrate)navigator.vibrate(15);
}
document.getElementById('armaBtn').onclick=()=>trocarArma();
atualizarBotaoArma();
function somArma(id){
  if(id==='arco'||Math.random()<0.4)return; // arco já tem o som da corda
  if(id==='besta'){nota(165,0.12,0.06,'square',null,82);ruidoVarredura(0.08,0.05,1800,500,'bandpass');}
  else if(id==='cajado')nota(880,0.22,0.035,'sine',null,1318);
  else if(id==='varinha')nota(1568,0.1,0.025,'sine',null,2093);
  else if(id==='canhao'){ruidoVarredura(0.35,0.09,900,120,'lowpass');nota(73,0.35,0.09,'sine',null,41);}
}
// Identidade da arma sobre o projétil (ctx já transladado/rotacionado).
function desenharFormaArma(f){
  if(!f.armaMao||f.armaMao==='arco')return;
  const cor=f.corMao||'#fde68a';
  if(f.armaMao==='besta'){
    ctx.strokeStyle='#e7e5e4';ctx.lineWidth=4;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(13,0);ctx.stroke();
    ctx.fillStyle=cor;ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(11,-5);ctx.lineTo(11,5);ctx.closePath();ctx.fill();
  }else if(f.armaMao==='cajado'||f.armaMao==='canhao'){
    const r=f.armaMao==='canhao'?13:11;
    const grad=ctx.createRadialGradient(2,-2,1,0,0,r);
    grad.addColorStop(0,'#ffffff');grad.addColorStop(0.45,cor);grad.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=grad;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
    ctx.strokeStyle=cor;ctx.lineWidth=1.6;
    ctx.beginPath();ctx.arc(0,0,r*0.72+Math.sin(tempo*16+(f.fase||0))*1.6,0,7);ctx.stroke();
  }else if(f.armaMao==='varinha'){
    ctx.strokeStyle=cor;ctx.lineWidth=2.4;ctx.lineCap='round';
    const giro=tempo*14+(f.fase||0);
    for(let i=0;i<4;i++){const a=giro+i*Math.PI/2;
      ctx.beginPath();ctx.moveTo(Math.cos(a)*3,Math.sin(a)*3);
      ctx.lineTo(Math.cos(a)*10,Math.sin(a)*10);ctx.stroke();}
    ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(0,0,3,0,7);ctx.fill();
  }
}
// Arma desenhada na mão do herói, apontando para a mira.
function desenharArmaNaMao(anguloMira,mx,my){
  const a=armaAtualInfo();
  ctx.save();ctx.translate(6+mx*19,-8+my*19);ctx.rotate(anguloMira);
  ctx.lineCap='round';
  if(a.id==='arco'){
    ctx.strokeStyle='#92400e';ctx.lineWidth=3.4;ctx.shadowColor='rgba(250,204,21,.65)';ctx.shadowBlur=6;
    ctx.beginPath();ctx.arc(0,0,19,-1.25,1.25);ctx.stroke();ctx.shadowBlur=0;
    ctx.fillStyle='#fde047';
    ctx.beginPath();ctx.arc(Math.cos(-1.25)*19,Math.sin(-1.25)*19,2.2,0,7);
    ctx.arc(Math.cos(1.25)*19,Math.sin(1.25)*19,2.2,0,7);ctx.fill();
    ctx.fillStyle='#67e8f9';ctx.beginPath();ctx.arc(19,0,2.4,0,7);ctx.fill();
    ctx.strokeStyle='rgba(255,251,235,.9)';ctx.lineWidth=1.3;
    ctx.beginPath();ctx.moveTo(Math.cos(-1.25)*19,Math.sin(-1.25)*19);
    ctx.lineTo(-4,0);ctx.lineTo(Math.cos(1.25)*19,Math.sin(1.25)*19);ctx.stroke();
    ctx.strokeStyle='#e7e5e4';ctx.lineWidth=2.2;
    ctx.beginPath();ctx.moveTo(-4,0);ctx.lineTo(17,0);ctx.stroke();
    ctx.fillStyle='#facc15';ctx.beginPath();ctx.moveTo(22,0);ctx.lineTo(15,-3.4);ctx.lineTo(15,3.4);ctx.fill();
  }else if(a.id==='besta'){
    ctx.fillStyle='#78350f';ctx.fillRect(-15,-3,31,6);
    ctx.strokeStyle='#92400e';ctx.lineWidth=3.4;ctx.shadowColor='rgba(253,186,116,.6)';ctx.shadowBlur=5;
    ctx.beginPath();ctx.arc(6,0,17,-1.2,1.2);ctx.stroke();ctx.shadowBlur=0;
    ctx.strokeStyle='rgba(255,251,235,.9)';ctx.lineWidth=1.3;
    ctx.beginPath();ctx.moveTo(6+Math.cos(-1.2)*17,Math.sin(-1.2)*17);
    ctx.lineTo(-8,0);ctx.lineTo(6+Math.cos(1.2)*17,Math.sin(1.2)*17);ctx.stroke();
    ctx.strokeStyle='#e7e5e4';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(19,0);ctx.stroke();
    ctx.fillStyle=a.cor;ctx.beginPath();ctx.moveTo(25,0);ctx.lineTo(17,-4);ctx.lineTo(17,4);ctx.fill();
  }else if(a.id==='cajado'){
    ctx.strokeStyle='#6d28d9';ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(-17,7);ctx.lineTo(14,-5);ctx.stroke();
    ctx.shadowColor=a.cor;ctx.shadowBlur=10;
    const grad=ctx.createRadialGradient(17,-8,1,18,-6,8);
    grad.addColorStop(0,'#ffffff');grad.addColorStop(0.5,a.cor);grad.addColorStop(1,'#7e22ce');
    ctx.fillStyle=grad;ctx.beginPath();ctx.arc(18,-6,7.5,0,7);ctx.fill();ctx.shadowBlur=0;
  }else if(a.id==='varinha'){
    ctx.strokeStyle='#a21caf';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(-9,5);ctx.lineTo(12,-3);ctx.stroke();
    ctx.strokeStyle=a.cor;ctx.lineWidth=2.2;ctx.shadowColor=a.cor;ctx.shadowBlur=7;
    for(let i=0;i<4;i++){const ang=tempo*6+i*Math.PI/2;
      ctx.beginPath();ctx.moveTo(15+Math.cos(ang)*2,-4+Math.sin(ang)*2);
      ctx.lineTo(15+Math.cos(ang)*8,-4+Math.sin(ang)*8);ctx.stroke();}
    ctx.shadowBlur=0;ctx.fillStyle='#ffffff';
    ctx.beginPath();ctx.arc(15,-4,3,0,7);ctx.fill();
  }else{ // canhão arcano
    ctx.fillStyle='#44403c';ctx.fillRect(-13,-6.5,31,13);
    ctx.fillStyle='#292524';ctx.fillRect(-13,-6.5,7,13);
    ctx.strokeStyle='#a8a29e';ctx.lineWidth=2;
    for(const x of [-2,7,15]){ctx.beginPath();ctx.moveTo(x,-6.5);ctx.lineTo(x,6.5);ctx.stroke();}
    ctx.shadowColor=a.cor;ctx.shadowBlur=9;ctx.fillStyle=a.cor;
    ctx.beginPath();ctx.ellipse(19,0,3.6,5.6,0,0,7);ctx.fill();ctx.shadowBlur=0;
    ctx.fillStyle='#fff7cc';ctx.beginPath();ctx.ellipse(19.5,0,1.8,3,0,0,7);ctx.fill();
  }
  ctx.restore();
}
