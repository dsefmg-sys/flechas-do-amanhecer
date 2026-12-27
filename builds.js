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
  if(!retomando)setTimeout(()=>anunciar(d.codigo+' · '+d.nome+': comece com '+
    ARMAS[d.elemento].nome+' — '+d.desc+' e ganhe +'+d.premio+' de ouro','#fde047'),1500);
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
  h.forEach((p,i)=>{const w=i+1;soma+=Math.min(600,p.tempo||0)*w;pesos+=w;
    if(p.vitoria)vitorias++;});
  const media=soma/pesos;
  // Alvo: noites de ~6:00. Abaixo disso ajuda, acima aperta, teto +-12%.
  let fator=1+(media-360)/1500+vitorias*0.015;
  return Math.max(0.88,Math.min(1.12,Math.round(fator*100)/100));
}
function resumoDiretor(){
  const h=historicoDiretor().slice(-8);
  const media=h.length?Math.round(h.reduce((a,p)=>a+Math.min(600,p.tempo||0),0)/h.length):0;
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
