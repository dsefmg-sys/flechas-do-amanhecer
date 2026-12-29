// segredos-party.js — resposta escondida no Party (v18.17)
// Defeitos da tabela-semente: Filme em Pistas mostrava o filme na carta,
// Desenha e Adivinha mostrava a palavra pra roda inteira, Telefone Sem Fio
// expunha a frase (e abria canvas indevido), Adivinhe o Numero nao gerava
// numero secreto nenhum e a lista do Jogo da Memoria nao crescia no app.
// Aqui fica a logica pura (testavel); a tela mora em party.html.
function pistasFilme(item){ /* 'Leao + coroa — Rei Leao' -> pistas sem o filme */
  const partes=String(item).split(' — ');
  if(partes.length<2)return{pistas:String(item),filme:''};
  const filme=partes[partes.length-1];
  /* v18.19 titulo nao vaza na pista ('Tubarao + praia' vira '??? + praia') */
  const pistas=partes.slice(0,-1).join(' — ').split(filme).join('???');
  return{pistas,filme};
}
function faixaNumero(item){ /* 'Numero de 1 a 100 em ate 7 perguntas...' */
  const m=String(item).match(/de\s+(\d+)\s+a\s+(\d+)(?:\s+em até\s+(\d+))?/);
  if(!m)return{min:1,max:100,limite:7};
  /* v18.19 sem limite na carta, limite justo pela faixa (busca binaria + folga) */
  const faixa=+m[2]-+m[1]+1;
  return{min:+m[1],max:+m[2],limite:m[3]?+m[3]:Math.max(3,Math.ceil(Math.log2(faixa))+2)};
}
function sortearNumeroSecreto(item,aleatorio){
  const f=faixaNumero(item),r=typeof aleatorio==='function'?aleatorio():Math.random();
  const secreto=f.min+Math.min(f.max-f.min,Math.floor(r*(f.max-f.min+1)));
  return{secreto,min:f.min,max:f.max,limite:f.limite};
}
function responderNumero(secreto,chute){ /* o que o app responde ao chute */
  if(chute===secreto)return'acertou';
  return secreto>chute?'maior':'menor';
}
function aberturaMemoria(item){ /* 'Fui a feira e comprei maca' -> abertura + 1o item */
  const palavras=String(item).trim().split(/\s+/);
  if(palavras.length<2)return{abertura:String(item),primeiro:''};
  return{abertura:palavras.slice(0,-1).join(' '),primeiro:palavras[palavras.length-1]};
}
function chaveItemMemoria(t){return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();}
function adicionarNaLista(lista,novo){ /* lista cresce; vazio/repetido nao entra */
  const limpo=String(novo||'').trim().replace(/\s+/g,' ');
  if(!limpo)return{lista,entrou:false,motivo:'vazio'};
  if(lista.some(x=>chaveItemMemoria(x)===chaveItemMemoria(limpo)))
    return{lista,entrou:false,motivo:'repetido'};
  return{lista:[...lista,limpo],entrou:true,motivo:''};
}
function fraseLista(abertura,lista){
  return abertura+(lista.length?' '+lista.join(', '):'...');
}

// v18.18 voto e dedos de verdade: Duas Verdades votava de mentira (botao
// "Votar" so passava a carta), Eu Nunca tinha um contador de dedos unico
// pro aparelho e o teclado da Forca continuava vivo depois do fim.
function criarVotacaoVerdades(){return{mentira:0,votos:[0,0,0],revelado:false};}
function travarMentira(estado,n){ /* narrador trava a mentira antes de contar; nao troca depois */
  if(estado.mentira||estado.revelado||![1,2,3].includes(n))return{estado,travou:false};
  return{estado:{...estado,mentira:n},travou:true};
}
function votarVerdades(estado,n){ /* voto secreto: conta sem mostrar parcial */
  if(!estado.mentira||estado.revelado||![1,2,3].includes(n))return{estado,votou:false};
  const votos=estado.votos.slice();votos[n-1]++;
  return{estado:{...estado,votos},votou:true};
}
function revelarVerdades(estado){
  if(!estado.mentira)return null;
  const total=estado.votos.reduce((a,b)=>a+b,0),acertaram=estado.votos[estado.mentira-1];
  return{mentira:estado.mentira,votos:estado.votos.slice(),total,acertaram,enganou:total-acertaram};
}
function criarDedosEuNunca(jogadores){ /* 5 dedos por pessoa, nao um contador so */
  const n=Math.max(2,Math.min(10,jogadores|0||4));
  return Array.from({length:n},()=>5);
}
function baixarDedoEuNunca(dedos,i){
  if(i<0||i>=dedos.length||dedos[i]<=0)return{dedos,baixou:false,saiu:false};
  const novo=dedos.slice();novo[i]--;
  return{dedos:novo,baixou:true,saiu:novo[i]===0};
}
function vivosEuNunca(dedos){return dedos.map((d,i)=>d>0?i:-1).filter(i=>i>=0);}
function vencedorEuNunca(dedos){const v=vivosEuNunca(dedos);return v.length===1?v[0]:-1;}
function semAcentoForca(t){return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();}
function estadoForca(palavra,usadas,erros){ /* fim trava o teclado: venceu ou boneco completo */
  const set=new Set(usadas);
  const venceu=[...String(palavra)].every(l=>l===' '||l==='-'||set.has(semAcentoForca(l)));
  const perdeu=!venceu&&erros>=6;
  return{venceu,perdeu,acabou:venceu||perdeu};
}
function dicaForca(palavra,usadas){ /* letra escondida que a dica revela (custa 1 erro na tela) */
  const set=new Set(usadas);
  for(const l of String(palavra)){const k=semAcentoForca(l);
    if(l!==' '&&l!=='-'&&!set.has(k))return k;}
  return '';
}

// v18.20 escolha e turno de verdade: Soletrando mostrava a palavra pra quem
// soletra, Categoria nao tinha turno nem eliminacao e Verdade ou Desafio
// era a carta que decidia (o jogador nao escolhia antes de revelar).
function letrasSoletrando(palavra){return [...String(palavra)].filter(c=>/[A-Za-z\u00C0-\u00FF]/.test(c)).length;}
function pontosSoletrando(palavra){ /* palavra maior vale mais (escada) */
  const n=letrasSoletrando(palavra);return n>=14?3:n>=10?2:1;
}
function criarRodaCategoria(jogadores){ /* turno nomeado + vivos na roda */
  const n=Math.max(2,Math.min(10,jogadores|0||4));
  return{vivos:Array.from({length:n},()=>true),vez:0,eliminados:[]};
}
function vivosCategoria(estado){return estado.vivos.map((v,i)=>v?i:-1).filter(i=>i>=0);}
function vencedorCategoria(estado){const v=vivosCategoria(estado);return v.length===1?v[0]:-1;}
function proximoVivoCategoria(estado,de){
  for(let k=1;k<=estado.vivos.length;k++){const i=(de+k)%estado.vivos.length;if(estado.vivos[i])return i;}
  return de;
}
function avancarCategoria(estado){ /* falou: a vez passa pro proximo vivo */
  if(vencedorCategoria(estado)>=0)return estado;
  return{...estado,vez:proximoVivoCategoria(estado,estado.vez)};
}
function eliminarCategoria(estado,motivo){ /* travou/repetiu/tempo: sai da roda */
  if(vencedorCategoria(estado)>=0)return{estado,eliminou:false,eliminado:-1,vencedor:vencedorCategoria(estado)};
  const vivos=estado.vivos.slice();vivos[estado.vez]=false;
  const novo={vivos,vez:estado.vez,eliminados:[...estado.eliminados,{jogador:estado.vez,motivo:motivo||'travou'}]};
  const venc=vencedorCategoria(novo);
  novo.vez=venc>=0?venc:proximoVivoCategoria(novo,estado.vez);
  return{estado:novo,eliminou:true,eliminado:estado.vez,vencedor:venc};
}
function tipoVerdadeDesafio(item){return /^Desafio:/.test(String(item))?'desafio':'verdade';}
function textoVerdadeDesafio(item){return String(item).replace(/^(Verdade|Desafio):\s*/,'');}
function escolherVerdadeDesafio(itens,atual,escolha){ /* escolha antes de revelar: acha carta do tipo escolhido */
  for(let k=0;k<itens.length;k++){const i=(atual+k)%itens.length;
    if(tipoVerdadeDesafio(itens[i])===escolha)return i;}
  return atual;
}

// v18.22 climax e juiz de verdade: Mestre Mandou nao eliminava ninguem nem
// rodava o mestre, a buzina do Nao Pode era do proprio time (-1 generico) e
// o Artista Falso pego nao tinha o chute final que rouba a vitoria.
function comandoDoMestre(item){return /^Mestre mandou\b/i.test(String(item));}
function criarRodaMestre(jogadores,mestre){ /* vivos + quem manda agora */
  const n=Math.max(3,Math.min(10,jogadores|0||4));
  return{vivos:Array.from({length:n},()=>true),mestre:Math.max(0,Math.min(n-1,mestre|0)),eliminados:[]};
}
function vivosMestre(estado){return estado.vivos.map((v,i)=>v?i:-1).filter(i=>i>=0);}
function vencedorMestre(estado){const v=vivosMestre(estado);return v.length===1?v[0]:-1;}
function eliminarMestre(estado,i){ /* obedeceu sem o mestre mandar (ou nao obedeceu): sai */
  if(vencedorMestre(estado)>=0||i===estado.mestre||!estado.vivos[i])
    return{estado,eliminou:false,eliminado:-1,vencedor:vencedorMestre(estado)};
  const vivos=estado.vivos.slice();vivos[i]=false;
  const novo={vivos,mestre:estado.mestre,eliminados:[...estado.eliminados,i]};
  return{estado:novo,eliminou:true,eliminado:i,vencedor:vencedorMestre(novo)};
}
function proximaRodadaMestre(estado){ /* vencedor vira o mestre da proxima */
  const venc=vencedorMestre(estado);
  return criarRodaMestre(estado.vivos.length,venc>=0?venc:estado.mestre);
}
function buzinarNaoPode(placar,timeDaVez){ /* buzina mora no rival: proibida = ponto do outro time, carta queimada */
  const rival=timeDaVez==='azul'?'vermelho':'azul';
  return{placar:{...placar,[rival]:(placar[rival]|0)+1},rival};
}
function chuteFinalArtista(chute,palavra){ /* pego pelo grupo, o falso ainda rouba se acertar a palavra */
  const limpa=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
  return limpa(chute).length>1&&limpa(chute)===limpa(palavra);
}

// v18.24 blefe e buzzer de verdade: Insider nao tinha derrota coletiva
// (tempo acabava e a partida so encerrava), Impostor contava pro impostor
// quem ele era e nao tinha roubo chutando, Quiz nao tinha juiz de quem
// gritou primeiro (revelar livre, ponto honorario).
function criarInsider(jogadores,especial){ /* perguntas -> voto; sem palavra = derrota de todos */
  const n=Math.max(3,Math.min(10,jogadores|0||4));
  return{jogadores:n,especial:Math.max(0,Math.min(n-1,especial|0)),perguntas:0,fase:'perguntas'};
}
function registrarPerguntaInsider(estado){
  if(estado.fase!=='perguntas')return{estado,contou:false};
  return{estado:{...estado,perguntas:estado.perguntas+1},contou:true};
}
function resolverPalavraInsider(estado,acertou){ /* acertou a palavra abre o voto; nao acertou, todos perdem */
  if(estado.fase!=='perguntas')return{estado,resultado:''};
  if(!acertou)return{estado:{...estado,fase:'fim'},resultado:'derrota-coletiva'};
  return{estado:{...estado,fase:'voto'},resultado:'votar'};
}
function votarInsider(estado,i){ /* so vota depois da palavra; errar o insider entrega pra ele */
  if(estado.fase!=='voto'||i<0||i>=estado.jogadores)return{estado,resultado:''};
  return{estado:{...estado,fase:'fim'},resultado:i===estado.especial?'grupo-vence':'insider-vence'};
}
function papelImpostor(item,i,especial,ninguemSabe){ /* ninguem-sabe: ninguem recebe o rotulo */
  const partes=String(item).split('/').map(x=>x.trim());
  const palavra=i===especial?(partes[1]||partes[0]):partes[0];
  if(ninguemSabe)return{palavra,sabe:false,
    texto:'Sua palavra é: '+palavra+'. Ninguém sabe se é o impostor! Dê uma pista de UMA palavra, sem entregar a sua.'};
  return{palavra,sabe:true,texto:i===especial
    ?'Você é o IMPOSTOR! Sua palavra é: '+palavra+'. Blefe com pista de uma palavra, sem se entregar!'
    :'Sua palavra é: '+palavra+'. Um de vocês tem outra palavra... pista de uma palavra por vez!'};
}
function roubarImpostor(chute,palavraDoGrupo){ /* pego no voto, rouba se chutar a palavra do grupo */
  return chuteFinalArtista(chute,palavraDoGrupo);
}
function criarBuzzerQuiz(jogadores){ /* juiz: o primeiro a apertar trava os outros */
  const n=Math.max(2,Math.min(10,jogadores|0||4));
  return{jogadores:n,travadoPor:-1,fora:[],resolvido:false};
}
function apertarBuzzer(estado,i){
  if(estado.resolvido||estado.travadoPor>=0||i<0||i>=estado.jogadores||estado.fora.includes(i))
    return{estado,travou:false};
  return{estado:{...estado,travadoPor:i},travou:true};
}
function resolverBuzzer(estado,pontos,sequencias,acertou){ /* acertou pontua e emenda; errou sai da carta e reabre */
  const quem=estado.travadoPor;
  if(quem<0||estado.resolvido)return{estado,pontos,sequencias,quem:-1};
  const pts=pontos.slice(),seq=sequencias.slice();
  while(pts.length<estado.jogadores){pts.push(0);seq.push(0);}
  if(acertou){pts[quem]++;seq[quem]++;
    return{estado:{...estado,resolvido:true},pontos:pts,sequencias:seq,quem};}
  seq[quem]=0;
  const fora=[...estado.fora,quem];
  return{estado:{...estado,travadoPor:-1,fora,resolvido:fora.length>=estado.jogadores},
    pontos:pts,sequencias:seq,quem};
}

// v18.26 acusacao, escolha e descritor: Palavra Oculta votava direto sem
// conversa nem acusacao ao vivo, Quem Disse revelava o autor de graca sem
// chute e a Bandeira mostrava o pais pra roda inteira (sem descritor).
const TEMAS_OCULTA=['festa de aniversario','viagem de ferias','comida de domingo','filme que todo mundo viu','trabalho dos sonhos','bicho de estimacao','esporte favorito','musica da infancia','lugar pra morar','superpoder bobo'];
function criarPalavraOculta(jogadores,especial,tema){ /* conversa com acusacao a qualquer momento */
  const n=Math.max(3,Math.min(10,jogadores|0||4));
  return{jogadores:n,especial:Math.max(0,Math.min(n-1,especial|0)),
    tema:TEMAS_OCULTA[Math.abs(tema|0)%TEMAS_OCULTA.length],
    acusacoesErradas:[],semAcusar:[],fase:'conversa'};
}
function acusarPalavraOculta(estado,acusador,acusado){ /* errar custa: acusador perde o direito de acusar */
  if(estado.fase!=='conversa'||acusador===acusado||acusador<0||acusado<0||
     acusador>=estado.jogadores||acusado>=estado.jogadores||
     estado.semAcusar.includes(acusador))
    return{estado,resultado:''};
  if(acusado===estado.especial)
    return{estado:{...estado,fase:'fim'},resultado:'grupo-vence'};
  const novo={...estado,acusacoesErradas:[...estado.acusacoesErradas,{acusador,acusado}],
    semAcusar:[...estado.semAcusar,acusador]};
  /* todo mundo que podia acusar ja errou: o escondedor escapa */
  const podem=Array.from({length:estado.jogadores},(_,i)=>i)
    .filter(i=>i!==estado.especial&&!novo.semAcusar.includes(i));
  if(!podem.length)return{estado:{...novo,fase:'fim'},resultado:'escondedor-vence'};
  return{estado:novo,resultado:'errou'};
}
function encerrarPalavraOculta(estado){ /* tempo acabou sem acusacao certa: ninguem percebeu */
  if(estado.fase!=='conversa')return{estado,resultado:''};
  return{estado:{...estado,fase:'fim'},resultado:'escondedor-vence'};
}
function fraseAutorQuemDisse(item){ /* 'Frase famosa (Autor)' -> frase + autor escondido */
  const m=String(item).match(/^(.*)\s*\(([^)]+)\)\s*$/);
  return m?{frase:m[1],autor:m[2]}:{frase:String(item),autor:''};
}
function opcoesQuemDisse(itens,indice){ /* multipla escolha deterministica: autor + 3 distintos do banco */
  const certo=fraseAutorQuemDisse(itens[indice]).autor;
  const opcoes=[certo];let passo=7;
  while(opcoes.length<4&&passo<itens.length*2){
    const cand=fraseAutorQuemDisse(itens[(indice+passo)%itens.length]).autor;
    if(cand&&!opcoes.includes(cand))opcoes.push(cand);
    passo+=13;
  }
  /* embaralha pela posicao da carta (mesma carta, mesma ordem em todo aparelho) */
  const giro=indice%opcoes.length;
  return{opcoes:[...opcoes.slice(giro),...opcoes.slice(0,giro)],certo};
}
function conferirBandeira(chute,pais){ /* chute do grupo, sem acento/caixa */
  return chuteFinalArtista(chute,pais);
}

// v18.28 quarteto esconde-e-passa: Animal/Profissao/Lugar/Objeto mostravam
// a carta pra roda inteira (sem modulo, genPalavra era a resposta). Agora so
// o ator ve pelo botao de olho, com a peculiaridade de cada ficha.
function conferirQuarteto(chute,palavra){ /* chute do grupo, sem acento/caixa */
  return chuteFinalArtista(chute,palavra);
}
function pontosAnimal(mudo){return mudo?2:1;} /* animal mudo, sem som, vale dobrado */
function modoProfissao(indice){ /* diferencia da Mimica: so maos ou so som do trabalho */
  return Math.abs(indice|0)%2===0?'maos':'som';
}
function textoModoProfissao(modo){
  return modo==='som'?'Modo da carta: SÓ SOM do trabalho — mãos paradas, nada de mímica!'
    :'Modo da carta: SÓ MÃOS — sem som nenhum, nada de mímica completa!';
}
function pontosLugar(dicaObvia){return dicaObvia?1:3;} /* escada: dica vaga 3, obvia 1 */
function proibidasLugar(item){ /* palavras do nome que o ator nao pode dizer */
  return String(item).split(/\s+/).filter(w=>w.replace(/[^A-Za-z\u00C0-\u00FF]/g,'').length>2);
}
function guiaObjeto(){return['Forma: redondo, quadrado, comprido...','Material: madeira, metal, tecido...','Cor: a cor mais comum dele','Tamanho: cabe na mao ou e maior que voce?'];}
function criarQuarteto(jogo){ /* estado da carta: escondida, valor e trava do revelar */
  return{jogo,chutou:false,acertou:false,pontosCarta:jogo==='lugar'?3:1};
}

// v18.30 sombra com lider secreto: o jogo mostrava o movimento pra roda
// inteira e nao tinha lider nem votacao (ultimo defeito da tabela-semente).
// Agora o lider e secreto (passe-e-jogue um a um), troca em segredo no meio
// da rodada e no fim a roda vota em quem comandava; empate = lider escapa.
function criarSombra(jogadores,lider){
  const n=Math.max(3,Math.min(10,jogadores|0||4));
  return{jogadores:n,lider:Math.max(0,Math.min(n-1,lider|0)),fase:'revelando',
    atual:0,trocas:0,votos:[],eleitor:0};
}
function papelSombra(estado,i,item){ /* so o lider ve o movimento da carta */
  return i===estado.lider
    ?{lider:true,texto:'Você é o LÍDER SECRETO! Comece assim: '+item+'. Depois invente e troque os movimentos — a roda copia você sem saber. Pisca pra passar o comando quando o app pedir troca.'}
    :{lider:false,texto:'Você copia a roda. Um de vocês comanda em segredo — descubra quem é sem parar de copiar!'};
}
function avancarSombra(estado){ /* passou por todo mundo: comeca a copiar */
  if(estado.fase!=='revelando')return estado;
  if(estado.atual+1>=estado.jogadores)return{...estado,atual:0,fase:'copiando'};
  return{...estado,atual:estado.atual+1};
}
function trocarLiderSombra(estado,novo){ /* troca secreta: novo lider, revelacao de novo */
  if(estado.fase!=='copiando'||novo===estado.lider||novo<0||novo>=estado.jogadores)return{estado,trocou:false};
  return{estado:{...estado,lider:novo,fase:'revelando',atual:0,trocas:estado.trocas+1,votos:[],eleitor:0},trocou:true};
}
function abrirVotoSombra(estado){
  if(estado.fase!=='copiando')return estado;
  return{...estado,fase:'voto',eleitor:0,votos:[]};
}
function votarSombra(estado,alvo){ /* voto secreto um a um; ninguem vota em si */
  if(estado.fase!=='voto'||alvo<0||alvo>=estado.jogadores||alvo===estado.eleitor)
    return{estado,votou:false};
  const votos=[...estado.votos,{eleitor:estado.eleitor,alvo}];
  const eleitor=estado.eleitor+1;
  return{estado:{...estado,votos,eleitor,fase:eleitor>=estado.jogadores?'fim':'voto'},votou:true};
}
function apurarSombra(estado,pontos){ /* mais votado unico = lider pego; empate escapa */
  const pts=(pontos||[]).slice();
  while(pts.length<estado.jogadores)pts.push(0);
  const contagem=Array.from({length:estado.jogadores},()=>0);
  estado.votos.forEach(v=>contagem[v.alvo]++);
  const maior=Math.max(...contagem,0);
  const lideres=contagem.map((c,i)=>c===maior&&maior>0?i:-1).filter(i=>i>=0);
  const grupoVenceu=lideres.length===1&&lideres[0]===estado.lider;
  const acertaram=estado.votos.filter(v=>v.alvo===estado.lider).map(v=>v.eleitor);
  if(grupoVenceu)acertaram.forEach(i=>pts[i]++);
  else pts[estado.lider]+=2; /* escapou: lider pontua dobrado */
  return{lider:estado.lider,contagem,grupoVenceu,acertaram,pontos:pts};
}

if(typeof globalThis!=='undefined'){
  globalThis.pistasFilme=pistasFilme;
  globalThis.faixaNumero=faixaNumero;
  globalThis.sortearNumeroSecreto=sortearNumeroSecreto;
  globalThis.responderNumero=responderNumero;
  globalThis.aberturaMemoria=aberturaMemoria;
  globalThis.adicionarNaLista=adicionarNaLista;
  globalThis.fraseLista=fraseLista;
  globalThis.criarVotacaoVerdades=criarVotacaoVerdades;
  globalThis.travarMentira=travarMentira;
  globalThis.votarVerdades=votarVerdades;
  globalThis.revelarVerdades=revelarVerdades;
  globalThis.criarDedosEuNunca=criarDedosEuNunca;
  globalThis.baixarDedoEuNunca=baixarDedoEuNunca;
  globalThis.vivosEuNunca=vivosEuNunca;
  globalThis.vencedorEuNunca=vencedorEuNunca;
  globalThis.estadoForca=estadoForca;
  globalThis.dicaForca=dicaForca;
  globalThis.letrasSoletrando=letrasSoletrando;
  globalThis.pontosSoletrando=pontosSoletrando;
  globalThis.criarRodaCategoria=criarRodaCategoria;
  globalThis.vivosCategoria=vivosCategoria;
  globalThis.vencedorCategoria=vencedorCategoria;
  globalThis.avancarCategoria=avancarCategoria;
  globalThis.eliminarCategoria=eliminarCategoria;
  globalThis.tipoVerdadeDesafio=tipoVerdadeDesafio;
  globalThis.textoVerdadeDesafio=textoVerdadeDesafio;
  globalThis.escolherVerdadeDesafio=escolherVerdadeDesafio;
  globalThis.comandoDoMestre=comandoDoMestre;
  globalThis.criarRodaMestre=criarRodaMestre;
  globalThis.vivosMestre=vivosMestre;
  globalThis.vencedorMestre=vencedorMestre;
  globalThis.eliminarMestre=eliminarMestre;
  globalThis.proximaRodadaMestre=proximaRodadaMestre;
  globalThis.buzinarNaoPode=buzinarNaoPode;
  globalThis.chuteFinalArtista=chuteFinalArtista;
  globalThis.criarInsider=criarInsider;
  globalThis.registrarPerguntaInsider=registrarPerguntaInsider;
  globalThis.resolverPalavraInsider=resolverPalavraInsider;
  globalThis.votarInsider=votarInsider;
  globalThis.papelImpostor=papelImpostor;
  globalThis.roubarImpostor=roubarImpostor;
  globalThis.criarBuzzerQuiz=criarBuzzerQuiz;
  globalThis.apertarBuzzer=apertarBuzzer;
  globalThis.resolverBuzzer=resolverBuzzer;
  globalThis.criarPalavraOculta=criarPalavraOculta;
  globalThis.acusarPalavraOculta=acusarPalavraOculta;
  globalThis.encerrarPalavraOculta=encerrarPalavraOculta;
  globalThis.fraseAutorQuemDisse=fraseAutorQuemDisse;
  globalThis.opcoesQuemDisse=opcoesQuemDisse;
  globalThis.conferirBandeira=conferirBandeira;
  globalThis.conferirQuarteto=conferirQuarteto;
  globalThis.pontosAnimal=pontosAnimal;
  globalThis.modoProfissao=modoProfissao;
  globalThis.textoModoProfissao=textoModoProfissao;
  globalThis.pontosLugar=pontosLugar;
  globalThis.proibidasLugar=proibidasLugar;
  globalThis.guiaObjeto=guiaObjeto;
  globalThis.criarQuarteto=criarQuarteto;
  globalThis.criarSombra=criarSombra;
  globalThis.papelSombra=papelSombra;
  globalThis.avancarSombra=avancarSombra;
  globalThis.trocarLiderSombra=trocarLiderSombra;
  globalThis.abrirVotoSombra=abrirVotoSombra;
  globalThis.votarSombra=votarSombra;
  globalThis.apurarSombra=apurarSombra;
  globalThis.criarIto=criarIto;
  globalThis.resolverIto=resolverIto;
}

// v18.39 Ito cooperativo de verdade: o Ito nao tinha vidas nem niveis —
// rodada solta atras de rodada, sem fim de partida. Regra oficial: o grupo
// tem 3 vidas e precisa limpar os niveis 1, 2 e 3; cada inversao na ordem
// revelada custa 1 vida, nivel limpo sobe, limpar o 3 vence, zerar as
// vidas perde. (Desafio de 2 numeros continua opcional na tela.)
function criarIto(){return{nivel:1,vidas:3,rodadas:0,fase:'jogando'};}
function resolverIto(estado,inversoes){ /* inversoes: quantos pares fora de ordem ao revelar */
  if(!estado||estado.fase!=='jogando')return{estado:estado,resultado:''};
  const inv=Math.max(0,Math.floor(Number(inversoes)||0));
  const e={...estado,rodadas:estado.rodadas+1};
  if(inv>0){e.vidas=Math.max(0,estado.vidas-inv);
    if(e.vidas===0){e.fase='fim';return{estado:e,resultado:'derrota'};}
    return{estado:e,resultado:'perdeu-vida'};}
  if(estado.nivel>=3){e.fase='fim';return{estado:e,resultado:'vitoria'};}
  e.nivel=estado.nivel+1;return{estado:e,resultado:'subiu-nivel'};
}

if(typeof module!=='undefined'&&module.exports)
  module.exports={pistasFilme,faixaNumero,sortearNumeroSecreto,responderNumero,aberturaMemoria,adicionarNaLista,fraseLista,criarVotacaoVerdades,travarMentira,votarVerdades,revelarVerdades,criarDedosEuNunca,baixarDedoEuNunca,vivosEuNunca,vencedorEuNunca,estadoForca,dicaForca,letrasSoletrando,pontosSoletrando,criarRodaCategoria,vivosCategoria,vencedorCategoria,avancarCategoria,eliminarCategoria,tipoVerdadeDesafio,textoVerdadeDesafio,escolherVerdadeDesafio,comandoDoMestre,criarRodaMestre,vivosMestre,vencedorMestre,eliminarMestre,proximaRodadaMestre,buzinarNaoPode,chuteFinalArtista,criarInsider,registrarPerguntaInsider,resolverPalavraInsider,votarInsider,papelImpostor,roubarImpostor,criarBuzzerQuiz,apertarBuzzer,resolverBuzzer,criarPalavraOculta,acusarPalavraOculta,encerrarPalavraOculta,fraseAutorQuemDisse,opcoesQuemDisse,conferirBandeira,conferirQuarteto,pontosAnimal,modoProfissao,textoModoProfissao,pontosLugar,proibidasLugar,guiaObjeto,criarQuarteto,criarSombra,papelSombra,avancarSombra,trocarLiderSombra,abrirVotoSombra,votarSombra,apurarSombra,criarIto,resolverIto};
