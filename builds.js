// E7: coleção de builds, semente da noite e desafio com modificador.
// A semente ja gera bioma/modificadores/assinatura (mundo.js); aqui ela vira
// codigo legivel, elemento inicial da noite e meta com recompensa. No fim,
// a build entra no recorde pessoal (top 5) e na tela de Colecao.
const DESAFIOS_SEMENTE={
  fogo:{nome:'Noite das Brasas',meta:300,premio:100,bonus:'dano',desc:'sobreviva 5:00'},
  gelo:{nome:'Noite da Geada',meta:300,premio:100,bonus:'vida',desc:'sobreviva 5:00'},
  raio:{nome:'Noite da Tempestade',meta:240,premio:90,bonus:'velocidade',desc:'sobreviva 4:00'},
  veneno:{nome:'Noite da Peçonha',meta:300,premio:100,bonus:'ima',desc:'sobreviva 5:00'},
  vento:{nome:'Noite do Vendaval',meta:240,premio:90,bonus:'velocidade',desc:'sobreviva 4:00'},
  luz:{nome:'Noite da Aurora',meta:360,premio:130,bonus:'vida',desc:'sobreviva 6:00'},
  sombra:{nome:'Noite Faminta',meta:360,premio:130,bonus:'dano',desc:'sobreviva 6:00'}
};
let desafioSementeAtual=null;
function codigoDaSemente(semente){
  return 'NOITE-'+((semente>>>0).toString(36).toUpperCase().padStart(6,'0'));
}
function desafioDaSemente(){
  if(!mundo||!mundo.assinatura)return null;
  const elemento=mundo.assinatura.elemento;
  const base=DESAFIOS_SEMENTE[elemento]||DESAFIOS_SEMENTE.fogo;
  return {elemento:elemento,nome:base.nome,meta:base.meta,premio:base.premio,
    bonus:base.bonus,desc:base.desc,codigo:codigoDaSemente(mundo.semente)};
}
function aplicarSementeNoite(retomando){
  // E8: o Diretor fixa o ajuste da noite no comeco (nunca muda no meio);
  // Desafio Diario fica igual para todos, sem ajuste pessoal.
  diretorFatorAtual=(typeof modoDiario!=='undefined'&&modoDiario)?1:calcularFatorDiretor();
  desafioSementeAtual=desafioDaSemente();
  if(!desafioSementeAtual||!jogador)return null;
  const d=desafioSementeAtual;
  // Comeca a noite ja com o elemento da semente (ou +1 nível se o arqueiro ja o tem):
  // cada semente monta uma abertura de build diferente, sem menu de escolha.
  jogador.armas[d.elemento]=Math.min(5,(jogador.armas[d.elemento]||0)+1);
  if(d.bonus==='dano')jogador.dano*=1.08;
  else if(d.bonus==='vida'){jogador.vidaMax+=12;jogador.vida=jogador.vidaMax;}
  else if(d.bonus==='velocidade')jogador.velocidade*=1.06;
  else if(d.bonus==='ima')jogador.ima+=30;
  if(!retomando){const fnSem=()=>anunciar(d.codigo+' · '+d.nome+': comece com '+
    ARMAS[d.elemento].nome+' — '+d.desc+' e ganhe +'+d.premio+' de ouro','#fde047');
    if(typeof agendarNoite==='function')agendarNoite(fnSem,1500);else setTimeout(fnSem,1500);}
  return d;
}
function nomeCombinacao(id){
  const c=(typeof COMBINACOES!=='undefined'?COMBINACOES:[]).find(x=>x.id===id);
  return c?c.nome:id;
}
function registrarBuild(vitoria){
  if(!jogador)return null;
  const d=desafioSementeAtual||desafioDaSemente();
  const armas=Object.entries(jogador.armas||{}).sort((a,b)=>b[1]-a[1])
    .map(([tipo,n])=>(ARMAS[tipo]?ARMAS[tipo].nome.replace('Flecha ',''):tipo)+' '+n);
  const muts=Object.entries(typeof mutacoes!=='undefined'?mutacoes:{})
    .sort((a,b)=>b[1]-a[1]).slice(0,4)
    .map(([id,n])=>((typeof MUTACOES!=='undefined'&&MUTACOES[id])?MUTACOES[id].nome:id)+' '+n);
  const pontos=Math.floor(tempo)*10+abates+maiorCombo*5+(jogador.nivel||1)*40+
    combinacoesAtivas.length*120+(vitoria?3000:0);
  const entrada={pontos:pontos,tempo:Math.floor(tempo),abates:abates,nivel:jogador.nivel||1,
    combo:maiorCombo,vitoria:!!vitoria,armas:armas,mutacoes:muts,
    combinacoes:combinacoesAtivas.slice(),
    forma:(typeof formaLendaria!=='undefined'&&formaLendaria&&typeof FORMAS_LENDARIAS!=='undefined'&&FORMAS_LENDARIAS[formaLendaria])?FORMAS_LENDARIAS[formaLendaria].nome:'',
    estilo:(typeof estiloAtual==='function')?estiloAtual().nome:'',
    bioma:(mundo&&mundo.bioma)?mundo.bioma.nome:'',
    codigo:d?d.codigo:codigoDaSemente(mundo?mundo.semente:0),
    desafio:d?d.nome:'',data:new Date().toISOString().slice(0,10)};
  if(!Array.isArray(perfil.buildsRecorde))perfil.buildsRecorde=[];
  perfil.buildsRecorde.push(entrada);
  perfil.buildsRecorde.sort((a,b)=>b.pontos-a.pontos);
  perfil.buildsRecorde=perfil.buildsRecorde.slice(0,5);
  const posicao=perfil.buildsRecorde.indexOf(entrada)+1;
  // Combinação mais mortal: a que mais aparece nas suas builds finais.
  if(!perfil.combinacaoMortal||typeof perfil.combinacaoMortal!=='object')perfil.combinacaoMortal={};
  for(const id of combinacoesAtivas)perfil.combinacaoMortal[id]=(perfil.combinacaoMortal[id]||0)+1;
  let premio=0;
  if(d&&tempo>=d.meta){premio=d.premio;perfil.ouro+=premio;}
  registrarPartidaDiretor({tempo:Math.floor(tempo),abates:abates,
    nivel:jogador.nivel||1,combo:maiorCombo,vitoria:!!vitoria});
  const fim=document.getElementById('fimTexto');
  if(fim)fim.innerHTML+='<br><span style="font-size:14px">'+entrada.codigo+
    (d?' · '+d.nome+' ('+d.desc+')':'')+
    (premio?' — desafio cumprido: <b>+'+premio+' de ouro</b>':'')+
    (posicao?' · build #'+posicao+' das suas melhores':'')+'</span>'+
    '<br><span style="font-size:14px">'+textoDiretor()+'</span>';
  return entrada;
}
function combinacaoMaisMortal(){
  const contagem=perfil.combinacaoMortal||{};
  let melhor=null;
  for(const id of Object.keys(contagem))
    if(!melhor||contagem[id]>contagem[melhor])melhor=id;
  return melhor?{id:melhor,nome:nomeCombinacao(melhor),vezes:contagem[melhor]}:null;
}
function resumoBuilds(){
  const lista=Array.isArray(perfil.buildsRecorde)?perfil.buildsRecorde:[];
  return {total:lista.length,melhor:lista[0]||null,
    desafio:desafioSementeAtual||desafioDaSemente(),
    mortal:combinacaoMaisMortal()};
}
function mostrarBuildsColecao(){
  const caixa=document.getElementById('colecaoItens');
  if(!caixa)return;
  const lista=Array.isArray(perfil.buildsRecorde)?perfil.buildsRecorde:[];
  const mortal=combinacaoMaisMortal();
  let html='<div style="background:rgba(253,224,71,.08);border:1px solid rgba(253,224,71,.45);'+
    'border-radius:12px;padding:9px 12px"><b>Suas melhores builds</b><br>'+
    '<span style="font-size:13px;color:#b7d8c2">'+
    (mortal?'Combinação mais mortal: <b>'+mortal.nome+'</b> ('+mortal.vezes+'x)<br>':'')+
    textoDiretor()+'<br>'+
    (lista.length?'':'Nenhuma noite registrada ainda — termine uma noite para guardar a build.')+
    '</span></div>';
  html+=lista.map((b,i)=>'<div style="background:rgba(255,255,255,.06);border:1px solid '+
    'rgba(255,255,255,.15);border-radius:12px;padding:9px 12px"><b>#'+(i+1)+' · '+
    b.pontos+' pontos'+(b.vitoria?' · vitória':'')+'</b><br>'+
    '<span style="font-size:13px;color:#b7d8c2">'+b.codigo+' · '+b.bioma+' · '+
    formatarTempo(b.tempo)+' · '+b.abates+' abates · nível '+b.nivel+' · combo x'+b.combo+
    '<br>Armas: '+(b.armas.join(' · ')||'—')+
    (b.mutacoes.length?'<br>Mutações: '+b.mutacoes.join(' · '):'')+
    (b.combinacoes.length?'<br>Combinações: '+b.combinacoes.map(nomeCombinacao).join(' · '):'')+
    (b.forma?'<br>Forma: '+b.forma:'')+' · '+b.data+'</span></div>').join('');
  caixa.innerHTML+=html;
}
// A Colecao passa a mostrar combinacoes + builds recordes, sem mexer no index.
if(typeof mostrarColecao==='function'){
  const mostrarColecaoOriginal=mostrarColecao;
  mostrarColecao=function(){mostrarColecaoOriginal();mostrarBuildsColecao();};
}

// E8: Diretor da Noite — balanceamento com telemetria local.
// Aprende com as ultimas 12 noites (tempo, vitoria) e ajusta a proxima em
// ate +-12% (vida/dano/ritmo dos monstros), fixo durante a noite inteira.
// Morreu cedo varias vezes: a floresta pega leve. Sobrevive facil: aperta.
// Sem servidor e sem punir: o ajuste e pequeno, gradual e mostrado ao jogador.
let diretorFatorAtual=1;
function historicoDiretor(){
  if(!perfil.telemetria||typeof perfil.telemetria!=='object')
    perfil.telemetria={partidas:0,mortesPorMinuto:{}};
  if(!Array.isArray(perfil.telemetria.historico))perfil.telemetria.historico=[];
  return perfil.telemetria.historico;
}
function registrarPartidaDiretor(entrada){
  const h=historicoDiretor();
  h.push({tempo:Math.max(0,Math.floor(entrada.tempo||0)),
    abates:Math.max(0,Math.floor(entrada.abates||0)),
    nivel:Math.max(1,Math.floor(entrada.nivel||1)),
    combo:Math.max(0,Math.floor(entrada.combo||0)),
    vitoria:!!entrada.vitoria});
  perfil.telemetria.historico=h.slice(-12);
  return resumoDiretor();
}
function calcularFatorDiretor(historico){
  const h=(historico||historicoDiretor()).slice(-8);
  if(h.length<3)return 1; // ainda aprendendo o ritmo do jogador
  // Media ponderada: noites recentes pesam mais que as antigas.
  let soma=0,pesos=0,vitorias=0;
  h.forEach((p,i)=>{const w=i+1;soma+=Math.min(DURACAO_NOITE,p.tempo||0)*w;pesos+=w;
    if(p.vitoria)vitorias++;});
  const media=soma/pesos;
  // Alvo: noites de ~7:00 em ciclos de 12 min. Abaixo disso ajuda, acima aperta, teto +-12%.
  let fator=1+(media-420)/1800+vitorias*0.015;
  return Math.max(0.88,Math.min(1.12,Math.round(fator*100)/100));
}
function resumoDiretor(){
  const h=historicoDiretor().slice(-8);
  const media=h.length?Math.round(h.reduce((a,p)=>a+Math.min(DURACAO_NOITE,p.tempo||0),0)/h.length):0;
  const mortes=(perfil.telemetria&&perfil.telemetria.mortesPorMinuto)||{};
  let minutoPico=null;
  for(const m of Object.keys(mortes))
    if(minutoPico===null||mortes[m]>mortes[minutoPico])minutoPico=m;
  return {partidas:(perfil.telemetria&&perfil.telemetria.partidas)||0,
    historico:h.length,media:media,fator:calcularFatorDiretor(),
    fatorAtual:diretorFatorAtual,minutoPico:minutoPico};
}
function textoDiretor(){
  const r=resumoDiretor();
  if(r.historico<3)
    return 'Diretor da Noite aprendendo seu ritmo ('+r.historico+'/3 noites).';
  const pct=Math.round(Math.abs(r.fator-1)*100);
  const ajuste=pct===0?'no ponto para o seu ritmo':
    (r.fator<1?pct+'% mais leve para você respirar':pct+'% mais pesada, porque você está dominando');
  return 'Diretor da Noite: próxima noite <b>'+ajuste+'</b> (média de '+
    formatarTempo(r.media)+' nas últimas '+r.historico+' noites'+
    (r.minutoPico!==null&&r.minutoPico!==undefined?', mortes mais no minuto '+r.minutoPico:'')+').';
}

// v19.0 partidas infinitas de 12 minutos (720s): cada partida fortalece o
// jogador (Maestria permanente + Vila sem teto) e cada amanhecer aperta a
// campanha infinitamente (vida, dano, chefes, modificadores e ouro sem teto).
const DURACAO_NOITE=720;
const FASES_DIA=[
  {inicio:0,id:'crepusculo',nome:'Crepúsculo',ceu:[52,38,64],anuncio:'Crepúsculo: acenda a fogueira, a horda vem aí'},
  {inicio:90,id:'noite',nome:'Noite fechada',ceu:[7,19,32],anuncio:'Noite fechada: segure a clareira'},
  {inicio:360,id:'madrugada',nome:'Madrugada',ceu:[10,16,44],anuncio:'Madrugada: metade da noite de 12 min já foi'},
  {inicio:570,id:'luaSangue',nome:'Lua de Sangue',ceu:[58,16,24],anuncio:null},
  {inicio:645,id:'amanhecer',nome:'Fim da Noite',ceu:[22,28,54],anuncio:'Reta final: Vharok desperta em breve'}
];
function faseDoDia(t){
  const ciclo=((Number(t)||0)%DURACAO_NOITE+DURACAO_NOITE)%DURACAO_NOITE;
  let fase=FASES_DIA[0];
  for(const f of FASES_DIA)if(ciclo>=f.inicio)fase=f;
  return fase;
}
function corCeuCampanha(t,cap){
  const fase=faseDoDia(t),prox=FASES_DIA[(FASES_DIA.indexOf(fase)+1)%FASES_DIA.length];
  const ciclo=((Number(t)||0)%DURACAO_NOITE+DURACAO_NOITE)%DURACAO_NOITE;
  const fim=prox.inicio===0?DURACAO_NOITE:prox.inicio;
  const mistura=Math.min(1,Math.max(0,(ciclo-fase.inicio)/Math.max(1,fim-fase.inicio)));
  const cor=fase.ceu.map((v,i)=>Math.round(v+(prox.ceu[i]-v)*mistura*0.55));
  if(cap===4){cor[0]=Math.min(120,cor[0]+26);cor[1]=Math.max(8,cor[1]-6);}
  return cor;
}
function diaCampanha(){
  const d=typeof perfil!=='undefined'&&perfil?Number(perfil.diasCampanha):1;
  return Number.isFinite(d)&&d>=1?Math.floor(d):1;
}
function objetivoCampanha(){
  if(typeof perfil==='undefined'||!perfil)return 'Sobreviva 12 min até o amanhecer';
  if(perfil.melhorTempo<300)return 'Sobreviva 5 min e abra o Capítulo 2';
  if(perfil.melhorTempo<450)return 'Sobreviva 7:30 e abra o Capítulo 3';
  if(!perfil.vitorias)return 'Vença Vharok aos 12:00 e veja o amanhecer';
  if(capitulo<4)return 'Avance ao Capítulo '+(capitulo+1)+' ou suba para a Noite '+(diaCampanha()+1);
  return 'Vença a Noite '+diaCampanha()+' (12 min) e enfrente a Noite '+(diaCampanha()+1);
}
function anunciarFaseCampanha(){
  const fase=faseDoDia(tempo);
  anunciarAmeacaNoite();
  const chave='fase'+Math.floor(Math.max(0,tempo)/DURACAO_NOITE)+fase.id;
  if(eventosFeitos[chave])return fase;
  eventosFeitos[chave]=true;
  if(fase.anuncio)anunciar('Noite '+diaCampanha()+' · '+fase.anuncio,fase.id==='amanhecer'?'#fde68a':'#bae6fd');
  return fase;
}
// v19.0 escalada infinita sem teto: toda Noite vencida sobe o patamar da
// proxima partida de 12 minutos (vida/dano/chefe/ouro crescem sem limite;
// velocidade/intervalo/enxame apertam mantendo 60 FPS e jogabilidade justa).
function nivelNoiteCampanha(){return diaCampanha();}
function multiplicadoresCampanha(dia){
  const n=Math.max(1,Math.floor(Number(dia)||diaCampanha())),e=n-1;
  const bc=(typeof BALANCEAMENTO!=='undefined'&&BALANCEAMENTO.campanha)?BALANCEAMENTO.campanha:{vidaBase:1.22,danoLinear:0.18,danoPow:0.04,danoExpo:1.32,chefeBase:1.24,ouroBase:1.22};
  return {
    noite:n,
    vida:Math.pow(bc.vidaBase,e),
    dano:1+e*bc.danoLinear+Math.pow(e,bc.danoExpo)*bc.danoPow,
    velocidade:1+0.58*(1-Math.exp(-e/13)),
    intervalo:0.40+0.60*Math.exp(-e/11),
    enxame:Math.min(18,e),
    chefe:Math.pow(bc.chefeBase,e),
    ouro:Math.pow(bc.ouroBase,e),
    chanceMod:Math.min(0.78,0.20+e*0.04),
    ritmoChefe:Math.max(0.60,1-e*0.028)
  };
}
const MARCOS_AMEACA=[
  {t:0,nivel:1,romano:'I',vida:1,dano:1,ouro:1},
  {t:120,nivel:2,romano:'II',vida:1.14,dano:1.08,ouro:1.12},
  {t:240,nivel:3,romano:'III',vida:1.30,dano:1.18,ouro:1.25},
  {t:360,nivel:4,romano:'IV',vida:1.48,dano:1.28,ouro:1.40},
  {t:480,nivel:5,romano:'V',vida:1.70,dano:1.40,ouro:1.58},
  {t:600,nivel:6,romano:'VI',vida:1.95,dano:1.54,ouro:1.78}
];
function ameacaDaNoite(t){
  const seg=Math.max(0,Number(t!==undefined?t:(typeof tempo==='number'?tempo:0))||0);
  let m=MARCOS_AMEACA[0];
  for(const x of MARCOS_AMEACA)if(seg>=x.t)m=x;
  return m;
}
function anunciarAmeacaNoite(){
  const a=ameacaDaNoite();
  if(a.nivel<=1)return a;
  const ch='ameaca'+a.nivel;
  if(typeof eventosFeitos!=='undefined'&&!eventosFeitos[ch]){
    eventosFeitos[ch]=true;
    if(typeof anunciar==='function')anunciar('Ameaça '+a.romano+': monstros '+Math.round((a.vida-1)*100)+'% mais resistentes · +'+Math.round((a.ouro-1)*100)+'% ouro','#fca5a5');
  }
  return a;
}
// v25.3 Maestria Permanente do Guardiao: toda partida (mesmo perdendo) fortalece o jogador
// com XP permanente, dano, vida, critico, ouro, velocidade (a cada 3 nv) e escudo inicial (a cada 4 nv).
function nivelMaestria(){
  const n=typeof perfil!=='undefined'&&perfil?Number(perfil.maestriaNivel):1;
  return Number.isFinite(n)&&n>=1?Math.floor(n):1;
}
function xpProximoMaestria(nv){return 90+Math.max(0,(nv||nivelMaestria())-1)*40;}
function bonusMaestria(nv){
  const e=Math.max(0,(nv||nivelMaestria())-1);
  return {
    nivel:e+1,
    dano:1+e*0.05,
    vida:e*12,
    critico:e*0.01,
    ouro:1+e*0.05,
    velocidade:1+Math.min(0.18,Math.floor(e/3)*0.02),
    escudoInicial:Math.floor((e+1)/4)*12
  };
}
function ganharMaestria(tempoSeg,abatesRun,vitoria,chefesMortos){
  if(typeof perfil==='undefined'||!perfil)return {xpGanho:0,subiu:0,nivel:1,nivelAntes:1,xp:0,proximo:90};
  const nivelAntes=nivelMaestria();
  const bonusAntes=bonusMaestria(nivelAntes);
  const xpGanho=Math.max(18,Math.floor((tempoSeg||0)/2.6)+Math.floor((abatesRun||0)/2.2)+(chefesMortos||0)*45+(vitoria?220:0));
  perfil.maestriaNivel=nivelAntes;
  perfil.maestriaXp=(Number.isFinite(perfil.maestriaXp)?perfil.maestriaXp:0)+xpGanho;
  let subiu=0;
  while(perfil.maestriaXp>=xpProximoMaestria(perfil.maestriaNivel)){
    perfil.maestriaXp-=xpProximoMaestria(perfil.maestriaNivel);
    perfil.maestriaNivel++;subiu++;
  }
  const bonusDepois=bonusMaestria(perfil.maestriaNivel);
  return {xpGanho,subiu,nivelAntes,nivel:perfil.maestriaNivel,xp:perfil.maestriaXp,proximo:xpProximoMaestria(perfil.maestriaNivel),bonusAntes,bonusDepois};
}
function rotuloCampanha(){
  const m=multiplicadoresCampanha(),bm=bonusMaestria();
  return 'Noite '+m.noite+' (12 min) · Maestria Nv '+bm.nivel+(m.noite>1
    ?' · monstros '+m.vida.toFixed(2)+'x vida, '+m.dano.toFixed(2)+'x dano, ouro '+m.ouro.toFixed(2)+'x'
    :' · dificuldade base');
}
function salvarJogoCampanha(){
  if(typeof salvarPartida==='function')salvarPartida();
  if(typeof perfil!=='undefined'&&perfil){perfil.campanhaSalvaEm=Date.now();
    if(typeof salvarPerfil==='function')salvarPerfil();}
  return {salvo:true,noite:nivelNoiteCampanha()};
}
let confirmarZeroCampanha=false;
function comecarCampanhaDoZero(confirmado){
  if(!confirmado&&!confirmarZeroCampanha){confirmarZeroCampanha=true;return {confirmar:true,noite:nivelNoiteCampanha()};}
  confirmarZeroCampanha=false;
  if(typeof perfil!=='undefined'&&perfil){perfil.diasCampanha=1;perfil.campanhaSalvaEm=null;
    if(typeof salvarPerfil==='function')salvarPerfil();}
  try{localStorage.removeItem('flechasPartidaSalva');}catch(e){}
  if(typeof atualizarMenu==='function')atualizarMenu();
  return {zerou:true,noite:1};
}
function campanhaEscaladaTeste(dia){return multiplicadoresCampanha(dia);}
function campanhaTeste(t){
  if(t!==undefined){tempo=t;eventosFeitos={};filaAnuncios=[];anunciarFaseCampanha();
    const n=filaAnuncios.length;anunciarFaseCampanha();
    return {fase:faseDoDia(tempo).id,anuncios:n,depois:filaAnuncios.length,dia:diaCampanha(),objetivo:objetivoCampanha()};}
  return {fase:faseDoDia(tempo).id,dia:diaCampanha(),objetivo:objetivoCampanha()};
}

// v14.7 construcoes e defesa da Arvore-Mae: a clareira inicial (origem do
// mapa) ganha a Arvore-Mae desenhada e, conforme os abates da noite sobem,
// construcoes erguem-se sozinhas ao redor dela (sem menu, sem botao novo):
// Fogueira cura quem defende perto, Torre de Luz atira, Raizes seguram a
// horda e Cristal da Aurora puxa orbes. So agem com o heroi por perto
// (defesa e lugar, nao aura global) e derivam dos abates: salvar/retomar
// reconstroi igual, sem estado novo no save.
const CONSTRUCOES_ARVORE=[
  {id:'fogueira',nome:'Fogueira da Clareira',abates:80,x:-150,y:96,cor:'#fb923c',desc:'cura quem defende perto da Árvore'},
  {id:'torre',nome:'Torre de Luz',abates:250,x:158,y:-72,cor:'#fde047',desc:'atira flechas de luz sozinha'},
  {id:'raizes',nome:'Raízes Guardiãs',abates:500,x:-132,y:-104,cor:'#4ade80',desc:'seguram a horda ao redor da Árvore'},
  {id:'cristal',nome:'Cristal da Aurora',abates:850,x:142,y:104,cor:'#7dd3fc',desc:'puxa os orbes de XP para você'}
];
let construcoesErguidas={},torreTimer=0,defesaTimer=0,ultimoTempoDefesa=-1;
function construcoesAtivas(){
  return CONSTRUCOES_ARVORE.filter(c=>(typeof abates!=='undefined'?abates:0)>=c.abates);
}
function atualizarConstrucoes(dt){
  if(typeof jogador==='undefined'||!jogador)return;
  if(tempo<ultimoTempoDefesa){construcoesErguidas={};torreTimer=0;} // noite nova
  ultimoTempoDefesa=tempo;
  for(const c of construcoesAtivas()){
    if(!construcoesErguidas[c.id]){construcoesErguidas[c.id]=true;
      anunciar(c.nome+' erguida junto à Árvore-Mãe: '+c.desc,c.cor);}
  }
  const perto=Math.hypot(jogador.x,jogador.y)<920;
  if(!perto)return; // longe da clareira, defesa dorme (custo zero)
  const ativas=construcoesErguidas;
  if(ativas.fogueira&&Math.hypot(jogador.x+150,jogador.y-96)<185&&jogador.vida<jogador.vidaMax)
    jogador.vida=Math.min(jogador.vidaMax,jogador.vida+1.6*dt);
  if(ativas.torre){
    torreTimer-=dt;
    if(torreTimer<=0){torreTimer=1.8;
      let alvo=null,menor=540;
      for(const e of inimigos){const d=Math.hypot(e.x-158,e.y+72);if(d<menor){menor=d;alvo=e;}}
      if(alvo&&typeof criarProjetil==='function')
        criarProjetil(158,-96,Math.atan2(alvo.y+96,alvo.x-158),620,
          (typeof danoAtual==='function'?danoAtual():12)*0.9,'luz',2,{fonte:'extra:torre'}); // v18.3 torre so atira com skill ativa
    }
  }
  defesaTimer-=dt;
  if(defesaTimer>0)return;
  defesaTimer=0.5;
  if(ativas.raizes)for(const e of inimigos)
    if(Math.hypot(e.x,e.y)<255)e.lento=Math.max(e.lento||0,0.55);
  if(ativas.cristal)for(const s of sementes){
    if(Math.hypot(s.x-142,s.y-104)>520)continue;
    const dx=jogador.x-s.x,dy=jogador.y-s.y,m=Math.hypot(dx,dy);
    if(m>24){s.x+=dx/m*46;s.y+=dy/m*46;}
  }
}
function desenharArvoreMae(camX,camY){
  const wz=W/(zoom||1),hz=H/(zoom||1);
  const x=-camX,y=-camY;
  if(x<-340||x>wz+340||y<-380||y>hz+300)return;
  const pulso=0.5+0.5*Math.sin(tempo*2.2);
  // Clareira sagrada suave em perspectiva 3/4
  ctx.fillStyle='rgba(250,204,21,'+(0.04+0.025*pulso)+')';
  ctx.beginPath();ctx.ellipse(x,y+24,240,86,0,0,7);ctx.fill();
  ctx.strokeStyle='rgba(134,239,172,.28)';ctx.lineWidth=1.8;
  ctx.beginPath();ctx.ellipse(x,y+24,240,86,0,0,7);ctx.stroke();
  // Sombra projetada da copa no chão
  ctx.fillStyle='rgba(0,0,0,.32)';
  ctx.beginPath();ctx.ellipse(x+14,y+24,84,28,0,0,7);ctx.fill();
  // Raízes orgânicas e tronco sombreado
  ctx.strokeStyle='#3d2312';ctx.lineCap='round';
  for(const [dx,dy,cx,cy] of [[-78,34,-44,24],[80,34,46,24],[-46,44,-22,30],[48,44,24,30]]){
    ctx.lineWidth=7.5;ctx.beginPath();ctx.moveTo(x+cx*0.2,y+18);ctx.quadraticCurveTo(x+cx,y+cy,x+dx,y+dy);ctx.stroke();
  }
  ctx.fillStyle='#4a2c17';ctx.beginPath();
  ctx.moveTo(x-20,y+26);ctx.quadraticCurveTo(x-12,y-54,x-6,y-106);
  ctx.lineTo(x+8,y-106);ctx.quadraticCurveTo(x+13,y-52,x+21,y+26);ctx.closePath();ctx.fill();
  ctx.fillStyle='#6b4223';ctx.beginPath();
  ctx.moveTo(x-13,y+22);ctx.quadraticCurveTo(x-7,y-52,x-3,y-102);
  ctx.lineTo(x+2,y-102);ctx.quadraticCurveTo(x+1,y-52,x-2,y+22);ctx.closePath();ctx.fill();
  // Veia rúnica dourada no tronco
  ctx.strokeStyle='rgba(253,224,71,'+(0.4+0.35*pulso)+')';ctx.lineWidth=2.2;ctx.beginPath();
  ctx.moveTo(x-2,y+16);ctx.quadraticCurveTo(x+3,y-36,x,y-92);ctx.stroke();
  // Copa em camadas sombreadas com contorno suave e luz lunar
  const copas=[
    [0,-142,76,'#0f3d21'],[-58,-116,52,'#114a27'],[58,-118,54,'#0d361d'],
    [-34,-162,50,'#166534'],[34,-164,48,'#15803d'],[0,-134,48,'#166534'],
    [-16,-176,34,'#22c55e'],[20,-174,30,'#4ade80']
  ];
  for(const c of copas){
    ctx.fillStyle=c[3];ctx.beginPath();ctx.arc(x+c[0],y+c[1],c[2],0,7);ctx.fill();
  }
  // Brilho dourado nos brotos da Árvore-Mãe
  ctx.fillStyle='rgba(254,240,138,'+(0.5+0.4*pulso)+')';
  for(let i=0;i<9;i++){const a=i*2.4+tempo*0.22;
    ctx.beginPath();ctx.arc(x+Math.cos(a)*(32+i*5),y-142+Math.sin(a*1.3)*30,2.4,0,7);ctx.fill();}
  const pertoRotulo=jogador&&Math.hypot(jogador.x,jogador.y)<430;
  if(pertoRotulo){ctx.font='700 13px "Cinzel",Georgia,serif';ctx.strokeStyle='rgba(0,0,0,.78)';ctx.lineWidth=3.5;
    ctx.strokeText('Árvore-Mãe',x,y-228);ctx.fillStyle='#fef3c7';ctx.fillText('Árvore-Mãe',x,y-228);}
  for(const c of construcoesAtivas()){
    const cx=c.x-camX,cy=c.y-camY;
    ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(cx,cy+14,30,9,0,0,7);ctx.fill();
    if(c.id==='fogueira'){
      ctx.strokeStyle='#78350f';ctx.lineWidth=6;
      ctx.beginPath();ctx.moveTo(cx-16,cy+12);ctx.lineTo(cx+16,cy+4);
      ctx.moveTo(cx+16,cy+12);ctx.lineTo(cx-16,cy+4);ctx.stroke();
      const chEsc=0.85+Math.sin(tempo*9)*0.1;
      if(!(typeof desenharSpriteCC0==='function'&&desenharSpriteCC0('chama',cx,cy+12,48*chEsc,56*chEsc,0.85))){
        const chama=16+Math.sin(tempo*9)*3;
        ctx.fillStyle='#f97316';ctx.beginPath();ctx.moveTo(cx-11,cy+8);
        ctx.quadraticCurveTo(cx,cy-chama-14,cx+11,cy+8);ctx.closePath();ctx.fill();
        ctx.fillStyle='#fde047';ctx.beginPath();ctx.moveTo(cx-5,cy+8);
        ctx.quadraticCurveTo(cx,cy-chama,cx+5,cy+8);ctx.closePath();ctx.fill();
      }
    }else if(c.id==='torre'){
      ctx.fillStyle='#57534e';ctx.fillRect(cx-13,cy-34,26,48);
      ctx.fillStyle='#78716c';ctx.fillRect(cx-17,cy-44,34,12);
      ctx.fillStyle='#fde047';ctx.beginPath();ctx.arc(cx,cy-52,7+pulso*2,0,7);ctx.fill();
      ctx.strokeStyle='rgba(253,224,71,.6)';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(cx,cy-52,13+pulso*4,0,7);ctx.stroke();
    }else if(c.id==='raizes'){
      ctx.strokeStyle='#166534';ctx.lineWidth=7;
      for(const lado of[-1,0,1]){ctx.beginPath();ctx.moveTo(cx+lado*16,cy+14);
        ctx.quadraticCurveTo(cx+lado*26,cy-12,cx+lado*12,cy-30-Math.abs(lado)*6);ctx.stroke();}
      ctx.fillStyle='#4ade80';ctx.beginPath();ctx.arc(cx,cy-34,6,0,7);ctx.fill();
    }else{
      ctx.fillStyle='#38bdf8';ctx.beginPath();ctx.moveTo(cx,cy-42);
      ctx.lineTo(cx+14,cy-6);ctx.lineTo(cx,cy+14);ctx.lineTo(cx-14,cy-6);ctx.closePath();ctx.fill();
      ctx.fillStyle='#e0f2fe';ctx.beginPath();ctx.moveTo(cx,cy-42);
      ctx.lineTo(cx+6,cy-8);ctx.lineTo(cx,cy+6);ctx.lineTo(cx-6,cy-8);ctx.closePath();ctx.fill();
    }
    if(pertoRotulo){ctx.font='bold 11px system-ui';ctx.strokeStyle='rgba(0,0,0,.7)';ctx.lineWidth=3;
      const nomeConstrucao=semEmoji(c.nome);ctx.strokeText(nomeConstrucao,cx,cy+30);ctx.fillStyle=c.cor;ctx.fillText(nomeConstrucao,cx,cy+30);}
  }
}
function construcoesTeste(){
  const antes=abates;abates=900;construcoesErguidas={};filaAnuncios=[];
  atualizarConstrucoes(0.1);
  const erguidas=Object.keys(construcoesErguidas).length,anuncios=filaAnuncios.length;
  jogador.x=0;jogador.y=0;jogador.vida=Math.max(1,jogador.vidaMax-10);
  const vidaAntes=jogador.vida;atualizarConstrucoes(1);
  const curou=jogador.vida>vidaAntes;
  inimigos.push({x:120,y:0,vida:999,vidaMax:999,raio:16,lento:0});
  defesaTimer=0;atualizarConstrucoes(0.1);
  const segurou=inimigos[inimigos.length-1].lento>0;
  inimigos.pop();abates=antes;
  return {erguidas:erguidas,anuncios:anuncios,curou:curou,segurou:segurou,
    total:CONSTRUCOES_ARVORE.length};
}

// movido do index (catraca 160KB, v18.6)
const HISTORIAS={
  1:'Capítulo 1 — Clareira: a Árvore-Mãe adoeceu e a noite ficou longa demais. Rowan acende a última fogueira e espera a horda.',
  2:'Capítulo 2 — Floresta Sussurrante: Morwen, a Bruxa da Névoa, roubou os nomes das árvores. Sem nomes, a floresta não sabe quem proteger.',
  3:'Capítulo 3 — Ruínas do Reino: sob as pedras dorme o Cavaleiro Sem Cabeça, guardião do arco Aurora. Ele só entrega a quem sobreviver.',
  4:'Capítulo 4 — Pico das Cinzas: Vharok fez ninho no coração da montanha. Se o sol nascer aqui, nasce para sempre.'
};


// movido do index (catraca 160KB, v18.6)
const MALDICOES=[
  {nome:'nenhuma',ouro:1},
  {nome:'💨 Horda Veloz (monstros +30% rápidos, ouro +50%)',ouro:1.5},
  {nome:'🫧 Corpo de Vidro (-40% de vida, ouro +75%)',ouro:1.75},
  {nome:'🚫 Sem Rolamento (ouro em dobro)',ouro:2}
];


// movido do index (catraca 160KB, v18.6)
const COMPANHEIROS=[
  {icone:'🔮',nome:'Arcano',desc:'orbes atiram magia ao redor'},
  {icone:'🧿',nome:'Mira',desc:'+80 de ímã e puxa itens'},
  {icone:'🔥',nome:'Brasa',desc:'orbes de fogo queimam ao redor'},
  {icone:'🛡️',nome:'Pedra',desc:'regenera vida e fortalece o escudo'}
];


function ligarBotoesCampanha(){
$('salvarCampanhaBtn').onclick=()=>{const r=salvarJogoCampanha();rotuloBotao('salvarCampanhaBtn','check','Jogo salvo · Noite '+r.noite);atualizarMenu();};
$('zeroCampanhaBtn').onclick=()=>{const r=comecarCampanhaDoZero();
  if(r.confirmar)rotuloBotao('zeroCampanhaBtn','lock','Toque de novo: zerar a campanha (mantém ouro e Vila)');
  else{rotuloBotao('zeroCampanhaBtn','sunrise','Começar do zero');rotuloBotao('salvarCampanhaBtn','save','Salvar jogo');}};
$('pausaSalvar').onclick=()=>{const r=salvarJogoCampanha();$('pausaResumo').textContent='Jogo salvo no aparelho · Noite '+r.noite+' da campanha';};
}

// v26.3 mescla P0 (nosso v18.38): rede de seguranca de armazenamento +
// sanitizacao de save/perfil, estendida aos campos novos do Git v26.2
// (maestria, equipamentos, frascoCargas, noiteCampanha, especiais...).
// Armazenamento cheio/bloqueado nunca trava; save hostil e corrigido.
function lerTextoLocal(chave){try{return localStorage.getItem(chave);}catch(e){return null;}}
function gravarTextoLocal(chave,valor){try{localStorage.setItem(chave,String(valor));return true;}catch(e){return false;}}
function apagarTextoLocal(chave){try{localStorage.removeItem(chave);}catch(e){}}
function objetoSeguro(v){return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}
function numeroSeguro(v,padrao,min,max){v=Number(v);return Number.isFinite(v)?Math.min(max,Math.max(min,v)):padrao;}
function limparPerfil(p){
  p=Object.assign({ouro:0,arqueiro:'rowan',vitorias:0,noitesJogadas:0,abatesTotais:0,melhorTempo:0,diasCampanha:1,maestriaNivel:1,maestriaXp:0,sequenciaDias:0},objetoSeguro(p));
  p.melhorias=Object.assign({dano:0,vida:0,velocidade:0,ima:0,reviver:0,critico:0,xp:0},objetoSeguro(p.melhorias));
  p.diarioRecorde=objetoSeguro(p.diarioRecorde);p.conquistas=objetoSeguro(p.conquistas);
  for(const k of['ouro','vitorias','noitesJogadas','abatesTotais','melhorTempo','diasCampanha','maestriaNivel','maestriaXp','sequenciaDias'])
    p[k]=numeroSeguro(p[k],(k==='diasCampanha'||k==='maestriaNivel')?1:0,(k==='diasCampanha'||k==='maestriaNivel')?1:0,1e9);
  for(const k of Object.keys(p.melhorias))p.melhorias[k]=numeroSeguro(p.melhorias[k],0,0,9999);
  if(typeof p.arqueiro!=='string'||!p.arqueiro)p.arqueiro='rowan';
  if(typeof p.ultimoDia!=='string')delete p.ultimoDia;
  if(Array.isArray(p.especiaisColetados))p.especiaisColetados=p.especiaisColetados.filter(id=>typeof id==='string');
  if(Array.isArray(p.especiaisEquipados))p.especiaisEquipados=p.especiaisEquipados.filter(id=>typeof id==='string');
  return p;
}
function limparSavePartida(d){
  d=objetoSeguro(d);
  if(!d.jogador||typeof d.jogador!=='object'||Array.isArray(d.jogador))return null;
  const j={};
  for(const k of['x','y','vida','vidaMax','nivel','xp','xpProximo','dano','cadencia','velocidade','ima','flechasExtra','tamanho','tempoRecargaRolar'])
    if(Number.isFinite(Number(d.jogador[k])))j[k]=Number(d.jogador[k]);
  j.nivel=numeroSeguro(j.nivel,1,1,999);j.vidaMax=numeroSeguro(j.vidaMax,100,1,1e9);
  j.vida=numeroSeguro(j.vida,j.vidaMax,0,j.vidaMax);j.xp=numeroSeguro(j.xp,0,0,1e9);
  j.xpProximo=numeroSeguro(j.xpProximo,10,1,1e9);j.reviver=!!d.jogador.reviver;
  if(d.jogador.armas&&typeof d.jogador.armas==='object'&&!Array.isArray(d.jogador.armas)){
    j.armas={};
    for(const k of Object.keys(d.jogador.armas))
      if(/^[a-zA-Z][\w-]*$/.test(k))j.armas[k]=numeroSeguro(d.jogador.armas[k],0,0,999);
  }
  const atributos=Object.assign({forca:0,vitalidade:0,agilidade:0,precisao:0,arcano:0,sorte:0},objetoSeguro(d.atributos));
  for(const k of Object.keys(atributos))atributos[k]=numeroSeguro(atributos[k],0,0,9999);
  return {tempo:numeroSeguro(d.tempo,0,0,86400),abates:numeroSeguro(d.abates,0,0,1e9),
    capitulo:numeroSeguro(d.capitulo,1,1,4),noiteCampanha:numeroSeguro(d.noiteCampanha,1,1,1e6),
    modoDiario:!!d.modoDiario,modoInfinito:!!d.modoInfinito,
    proximoChefeInfinito:Number.isFinite(Number(d.proximoChefeInfinito))?Number(d.proximoChefeInfinito):undefined,
    cicloInfinito:Number.isFinite(Number(d.cicloInfinito))?Number(d.cicloInfinito):undefined,
    melhorLoot:Number.isFinite(Number(d.melhorLoot))?Number(d.melhorLoot):undefined,
    frascoCargas:Number.isFinite(Number(d.frascoCargas))?numeroSeguro(d.frascoCargas,0,0,99):undefined,
    equipamentos:(d.equipamentos&&typeof d.equipamentos==='object'&&!Array.isArray(d.equipamentos))?d.equipamentos:null,
    sementeNoite:Number.isFinite(Number(d.sementeNoite))?Number(d.sementeNoite):0,
    especiaisAtivos:Array.isArray(d.especiaisAtivos)?d.especiaisAtivos.filter(id=>typeof id==='string').slice(0,12):[],
    especiaisLigados:Array.isArray(d.especiaisLigados)?d.especiaisLigados.filter(id=>typeof id==='string').slice(0,4):[],
    maldicao:numeroSeguro(d.maldicao,0,0,99),companheiro:numeroSeguro(d.companheiro,0,0,99),
    arco:numeroSeguro(d.arco,0,0,99),armaMao:d.armaMao,ouroExtra:numeroSeguro(d.ouroExtra,0,0,1e9),
    reliquias:Array.isArray(d.reliquias)?d.reliquias.filter(id=>typeof id==='string'):[],
    critBonus:numeroSeguro(d.critBonus,0,0,10),maiorCombo:numeroSeguro(d.maiorCombo,0,0,1e9),
    pactoXp:numeroSeguro(d.pactoXp,1,0.1,10),pactoCura:numeroSeguro(d.pactoCura,1,0.1,10),
    mutacoes:objetoSeguro(d.mutacoes),
    combinacoesAtivas:Array.isArray(d.combinacoesAtivas)?d.combinacoesAtivas.filter(id=>typeof id==='string'):[],
    formaLendaria:typeof d.formaLendaria==='string'?d.formaLendaria:null,
    orbeDano:numeroSeguro(d.orbeDano,1,0,1e9),armadura:numeroSeguro(d.armadura,0,0,5),
    atributos,sementeMundo:d.sementeMundo,regioes:d.regioes,pois:d.pois,
    jogador:j,eventosFeitos:objetoSeguro(d.eventosFeitos)};
}
