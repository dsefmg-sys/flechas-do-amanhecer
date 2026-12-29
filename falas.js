// v14.8 falas contextuais com humor: barks curtos pt-BR disparados pelo que
// esta acontecendo (combo, vida baixa, chefe, evolucao, regiao nova,
// amanhecer), com Rowan ironico, narrador debochado e inimigos se achando.
// Anti-tagarelice: cooldown global, cooldown por evento, sem repetir a
// ultima, e so entra se a fila de anuncios estiver livre (prioridade alta
// fura com fila curta). Legenda na fila existente: zero entidade nova,
// zero custo por frame alem de dois relogios. Desligavel em Mais opcoes.
const FALAS_HUMOR={
  inicio:[
    'Rowan: Outra noite. O sol que me desculpe, mas ele atrasa.',
    'Narrador: Rowan entrou na floresta. A floresta fingiu que nao viu.',
    'Rowan: Se eu sobreviver, exijo um cafe. Sem acucar, sou heroi.'],
  combo:[
    'Rowan: Isso ja conta como coreografia?',
    'Narrador: Os monstros pediram uma pausa. Negado.',
    'Rowan: Eu nem estou mirando mais. Nao contem pra ninguem.',
    'Goblin: Ele esta contando! Ele esta contando os abates!'],
  vidaBaixa:[
    'Rowan: Estou otimo. Isso aqui e so... molho de tomate heroico.',
    'Narrador: Rowan esta a um espirro da aposentadoria.',
    'Rowan: Se eu cair, digam que foi com estilo. E tragam um coracao.'],
  evolucao:[
    'Rowan: Novo truque. Os monstros vao adorar. Nao vao, nao.',
    'Narrador: A build ganhou mais uma peca. O manual, mais uma pagina.',
    'Rowan: Eu nem sei como fiz isso, mas vou fingir que sabia.'],
  regiao:[
    'Rowan: Lugar novo, monstros novos. A floresta tem franquia.',
    'Narrador: Rowan explorou. O mapa cobrou 12 de ouro pela curiosidade.',
    'Rowan: Bonito aqui. Pena o comite de boas-vindas.'],
  amanhecer:[
    'Rowan: Primeira luz! Segura mais um pouco, perna.',
    'Narrador: O sol finalmente lembrou que tinha compromisso.',
    'Rowan: Quase la. Ninguem morre no trailer do amanhecer.'],
  chefe:[
    'Rowan: Ah, otimo. Trouxeram o gerente.',
    'Narrador: Entrou o chefe. A horda fez fila pra assistir.',
    'Rowan: Voce e grande, mas eu tenho flechas e teimosia.'],
  gorg:['Gorg: GORG ESMAGA! Rowan: E eu desvio. Cada um com seu talento.'],
  bruxa:['Morwen: A nevoa te conhece, arqueiro. Rowan: Ela me deve dinheiro.'],
  cavaleiro:['Rowan: Sem cabeca e ainda assim veio me encarar. Respeito.'],
  vharok:['Vharok: O amanhecer nao vira. Rowan: Ja ouvi isso de voce ontem.']
};
let falaCooldownGlobal=0,falaUltima='',falaPorEvento={},falaVidaArmada=true,falaFaseAnterior='';
function reiniciarFalasNoite(){falaCooldownGlobal=0;falaUltima='';falaPorEvento={};falaVidaArmada=true;falaFaseAnterior='';besteirolTimer=95;besteirolUltimo='';}
function falasLigadas(){return typeof perfil==='undefined'||perfil.falasHumor!==false;}
function falar(evento,prioridade){
  if(!falasLigadas()||falaCooldownGlobal>0)return false;
  const banco=FALAS_HUMOR[evento];if(!banco||!banco.length)return false;
  if((falaPorEvento[evento]||0)>0)return false;
  // Nao polui: fala comum so com a fila livre; urgente aceita fila curta.
  if(typeof filaAnuncios!=='undefined'&&filaAnuncios.length>((prioridade||0)>=2?1:0))return false;
  let texto=banco[Math.floor(Math.random()*banco.length)];
  if(texto===falaUltima&&banco.length>1)texto=banco[(banco.indexOf(texto)+1)%banco.length];
  falaUltima=texto;falaCooldownGlobal=10;falaPorEvento[evento]=50;
  anunciar(texto,'#fde68a');
  return true;
}
function atualizarFalas(dt){
  atualizarBesteirol(dt); // v14.9 besteirol raro no campo
  if(falaCooldownGlobal>0)falaCooldownGlobal-=dt;
  for(const e in falaPorEvento)if(falaPorEvento[e]>0)falaPorEvento[e]-=dt;
  if(!jogador||jogador.vida<=0)return;
  const fracao=jogador.vidaMax?jogador.vida/jogador.vidaMax:1;
  if(fracao<0.3&&falaVidaArmada){if(falar('vidaBaixa',2))falaVidaArmada=false;}
  else if(fracao>0.55)falaVidaArmada=true;
  if(typeof faseDoDia==='function'&&typeof tempo!=='undefined'){
    const fase=faseDoDia(tempo).id;
    if(fase!==falaFaseAnterior){
      const primeira=!falaFaseAnterior;falaFaseAnterior=fase;
      if(!primeira&&fase==='amanhecer')falar('amanhecer',1);
    }
  }
}
function falasTeste(){
  const filaAntes=(typeof filaAnuncios!=='undefined')?filaAnuncios.slice():[];
  const humorAntes=perfil.falasHumor;
  perfil.falasHumor=true;filaAnuncios=[];falaCooldownGlobal=0;falaPorEvento={};falaUltima='';
  const primeira=falar('combo');
  const naFila=filaAnuncios.length;
  const tagarela=falar('evolucao'); // cooldown global barra a segunda seguida
  falaCooldownGlobal=0;
  const filaCheia=falar('regiao'); // fila ocupada barra fala comum
  const urgente=falar('chefe',2); // prioridade alta fura fila curta
  perfil.falasHumor=false;falaCooldownGlobal=0;filaAnuncios=[];
  const desligada=falar('combo');
  perfil.falasHumor=humorAntes;filaAnuncios=filaAntes;
  falaCooldownGlobal=0;falaPorEvento={};
  const eventos=Object.keys(FALAS_HUMOR).length;
  const total=Object.values(FALAS_HUMOR).reduce((s,b)=>s+b.length,0);
  return {primeira:primeira,naFila:naFila,tagarela:tagarela,filaCheia:filaCheia,
    urgente:urgente,desligada:desligada,eventos:eventos,total:total};
}

// v14.9 besteirol em eventos: a cada ~2,5-3,5 min (primeiro depois de
// 95s) um absurdo raro acontece DE VERDADE no campo, nao so na legenda:
// greve dos goblins (fogem), galinha lendaria (espanta a horda), bau da
// meia (item util), chefe escorrega, orc confiante (furia pro heroi).
// Reaproveita inimigos/itens existentes com teto: zero entidade nova,
// zero custo por frame alem de um relogio. Desliga junto das falas.
let besteirolTimer=95,besteirolUltimo='';
const BESTEIROL=[
 {id:'greve',texto:'Greve dos goblins! Eles largaram as armas e fugiram. Rowan: Justo. Eu tambem queria folga.',
  aplicar(){let n=0;for(const e of inimigos)if(!e.chefe&&(e.tipo==='goblin'||e.tipo==='morcego')){e.medo=Math.max(e.medo||0,4);n++;}return n;}},
 {id:'galinha',texto:'Uma galinha lendaria atravessou o campo. A horda inteira fingiu que nao viu. +15 de ouro de respeito.',
  aplicar(){let n=0;for(const e of inimigos)if(!e.chefe&&Math.hypot(e.x-jogador.x,e.y-jogador.y)<520){e.medo=Math.max(e.medo||0,3);n++;}ouroExtra+=15;return n;}},
 {id:'meia',texto:'Bau da meia! Dentro: uma meia, um coracao e troco. Rowan: Melhor presente da noite.',
  aplicar(){if(typeof soltarItem==='function'){soltarItem(jogador.x+44,jogador.y,'vida');soltarItem(jogador.x-44,jogador.y,'ouro');}ouroExtra+=20;return 1;}},
 {id:'escorrega',texto:'O chefe escorregou numa casca de banana ancestral. A horda aplaudiu sem querer.',
  aplicar(){const c=(typeof chefeAtual!=='undefined'&&chefeAtual)?chefeAtual:inimigos.find(e=>e.tipo==='elite'||e.tipo==='orc');
    if(c){c.lento=Math.max(c.lento||0,3.5);if(c.habilidadeTimer!==undefined)c.habilidadeTimer+=3;return 1;}
    for(const e of inimigos)if(!e.chefe)e.lento=Math.max(e.lento||0,2);return 0;}},
 {id:'confiante',texto:'Um orc gritou "EU SOU INVENCIVEL" e tropecou. Rowan entrou em furia de vergonha alheia.',
  aplicar(){if(typeof efeitosItem!=='undefined')efeitosItem.furia=Math.max(efeitosItem.furia||0,6);
    for(const e of inimigos)if(e.tipo==='orc'||e.tipo==='elite')e.medo=Math.max(e.medo||0,2.5);return 1;}}
];
function dispararBesteirol(idForcado){
  if(!falasLigadas()||!jogador||jogador.vida<=0)return null;
  let ev=idForcado?BESTEIROL.find(b=>b.id===idForcado):null;
  if(!ev){const opcoes=BESTEIROL.filter(b=>b.id!==besteirolUltimo);
    ev=opcoes[Math.floor(Math.random()*opcoes.length)];}
  if(!ev)return null;
  const afetados=ev.aplicar();besteirolUltimo=ev.id;
  besteirolTimer=150+Math.random()*60;
  anunciar(ev.texto,'#fde68a');
  return {id:ev.id,afetados:afetados};
}
function atualizarBesteirol(dt){
  if(typeof tempo!=='undefined'&&tempo<2)besteirolTimer=Math.max(besteirolTimer,95);
  if(!falasLigadas())return;
  besteirolTimer-=dt;
  if(besteirolTimer>0)return;
  // Nao atropela anuncio importante: espera a fila esvaziar.
  if(typeof filaAnuncios!=='undefined'&&filaAnuncios.length){besteirolTimer=6;return;}
  dispararBesteirol();
}
function besteirolTeste(){
  const humorAntes=perfil.falasHumor,filaAntes=filaAnuncios.slice();
  perfil.falasHumor=true;filaAnuncios=[];
  const fakes=[{x:jogador.x+60,y:jogador.y,tipo:'goblin',chefe:false,medo:0,lento:0},
               {x:jogador.x-60,y:jogador.y,tipo:'goblin',chefe:false,medo:0,lento:0}];
  for(const f of fakes)inimigos.push(f);
  const greve=dispararBesteirol('greve');
  const fugiram=fakes.every(f=>f.medo>0);
  const timerReset=besteirolTimer>100;
  perfil.falasHumor=false;
  const desligado=dispararBesteirol('galinha');
  perfil.falasHumor=humorAntes;filaAnuncios=filaAntes;
  for(const f of fakes){const i=inimigos.indexOf(f);if(i>=0)inimigos.splice(i,1);}
  return {greve:greve,fugiram:fugiram,timerReset:timerReset,desligado:desligado,eventos:BESTEIROL.length};
}
