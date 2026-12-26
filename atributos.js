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

