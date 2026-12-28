// v17.7 Motor do pool de skills (pedidos do Darlan 07:54): catalogo unico
// das skills liga/desliga estilo gemas, rumo a ~100 com qualidade em todas.
// v18.5 lote 2 (uma por familia): pool honesto 21/100. v17.9 lote 1: 15/100.
// Antes, 9/100: os 9 especiais existentes convertidos
// em fichas completas (familia, etiquetas, icone, som, custo, sinergias).
// A mao da partida (10-12 quando o pool crescer; hoje min(12,pool)=9) e
// sorteada sem reposicao pela semente da noite: mesma semente, mesma mao,
// retomar/reiniciar a mesma noite reconstrói a mesma ordem de ganho.
// Sem contagem e sem recarga na ficha: ligada e efeito continuo, desligada
// some. Ate 4 ligadas por vez, a quinta desliga a primeira (FIFO, em
// atributos.js). Ids sao estaveis para sempre: save antigo continua valido.
const META_POOL_SKILLS=100;
const TAMANHO_MAO_SKILLS=12;
const MAXIMO_SKILLS_LIGADAS=4;
const FAMILIAS_SKILLS=['campo','trajetoria','elemental','suporte','defesa','orbe'];
// Orcamento das 4 ligadas somadas (custo declarado por ficha abaixo).
// Projeteis aqui sao so os das skills; o teto global do jogo segue 90.
const ORCAMENTO_SKILLS_LIGADAS={entidades:36,particulasFrame:40,vozes:8,projeteis:30};
// Sinergia por etiqueta: +4% de poder por etiqueta compartilhada entre
// 2+ ligadas, com teto de +16% (previsivel, sem esmagar as outras builds).
const BONUS_ETIQUETA_SKILL=0.04;
const TETO_BONUS_ETIQUETAS=0.16;
const POOL_SKILLS=[
 {id:'chuva',nome:'Chuva de Flechas',familia:'campo',etiquetas:['ceu','flecha','area'],
  descricao:'Enquanto ligada, flechas caem sem parar ao redor do arqueiro.',
  icone:'esp-chuva',som:'somEspecial:chuva',cor:'#bae6fd',
  visualCampo:'flechas celestes caindo em volta do heroi, sem parar',
  integracao:'efeito continuo de duracao (combinacoes.js)',
  custo:{entidades:0,particulasFrame:6,vozes:1,projeteis:10},sinergias:['ceu','area','flecha']},
 {id:'meteoro',nome:'Meteoro',familia:'elemental',etiquetas:['fogo','ceu','area','impacto'],
  descricao:'Enquanto ligado, meteoros caem no maior grupo e deixam tudo queimando.',
  icone:'esp-meteoro',som:'somEspecial:meteoro',cor:'#fb923c',
  visualCampo:'meteoro laranja despencando com explosao e brasas no grupo',
  integracao:'pulso interno em usarEspecialId (index.html)',
  custo:{entidades:0,particulasFrame:8,vozes:2,projeteis:0},sinergias:['fogo','ceu','impacto']},
 {id:'tornado',nome:'Tornado de Flechas',familia:'campo',etiquetas:['vento','area','controle'],
  descricao:'Enquanto ligado, um tornado vivo caça a horda, puxa e corta.',
  icone:'esp-tornado',som:'somEspecial:tornado',cor:'#a7f3d0',
  visualCampo:'funil verde-menta girando pelo campo com flechas na borda',
  integracao:'efeito continuo de duracao (combinacoes.js)',
  custo:{entidades:1,particulasFrame:6,vozes:1,projeteis:0},sinergias:['vento','controle','area']},
 {id:'raio',nome:'Raio Divino',familia:'elemental',etiquetas:['raio','ceu','impacto'],
  descricao:'Enquanto ligado, raios caem nos inimigos mais fortes da tela.',
  icone:'esp-raio',som:'somEspecial:raio',cor:'#fde047',
  visualCampo:'raios amarelos estalando sobre os inimigos mais fortes',
  integracao:'pulso interno em usarEspecialId (index.html)',
  custo:{entidades:0,particulasFrame:5,vozes:2,projeteis:0},sinergias:['raio','ceu','impacto']},
 {id:'fantasmas',nome:'Flechas Fantasmas',familia:'trajetoria',etiquetas:['fantasma','projetil','perseguicao'],
  descricao:'Enquanto ligadas, flechas fantasmas perseguem a horda atravessando tudo.',
  icone:'esp-fantasmas',som:'somEspecial:fantasmas',cor:'#c4b5fd',
  visualCampo:'flechas violetas translucidas curvando atras dos inimigos',
  integracao:'pulso interno via criarProjetil perfurante (index.html)',
  custo:{entidades:0,particulasFrame:4,vozes:1,projeteis:11},sinergias:['fantasma','projetil','perseguicao']},
 {id:'solar',nome:'Explosão Solar',familia:'defesa',etiquetas:['luz','area','controle'],
  descricao:'Enquanto ligada, ondas de luz empurram a horda para longe do arqueiro.',
  icone:'esp-solar',som:'somEspecial:solar',cor:'#facc15',
  visualCampo:'onda dourada expandindo do heroi e empurrando a horda',
  integracao:'pulso interno em usarEspecialId (index.html)',
  custo:{entidades:0,particulasFrame:8,vozes:2,projeteis:0},sinergias:['luz','controle','area']},
 {id:'nevasca',nome:'Nevasca',familia:'campo',etiquetas:['gelo','area','controle'],
  descricao:'Enquanto ligada, uma nevasca ao redor do arqueiro congela sem parar.',
  icone:'esp-nevasca',som:'somEspecial:nevasca',cor:'#7dd3fc',
  visualCampo:'redemoinho de neve azul ao redor do heroi congelando quem entra',
  integracao:'efeito continuo de duracao (combinacoes.js)',
  custo:{entidades:1,particulasFrame:6,vozes:1,projeteis:0},sinergias:['gelo','controle','area']},
 {id:'enxame',nome:'Enxame Venenoso',familia:'orbe',etiquetas:['veneno','invocacao','perseguicao'],
  descricao:'Enquanto ligado, abelhas visíveis caçam a horda e ferroam com veneno.',
  icone:'esp-enxame',som:'somEspecial:enxame',cor:'#a3e635',
  visualCampo:'abelhas desenhadas voando e ferroando inimigo a inimigo',
  integracao:'efeito continuo de duracao (combinacoes.js)',
  custo:{entidades:13,particulasFrame:4,vozes:2,projeteis:0},sinergias:['veneno','invocacao','perseguicao']},
 {id:'aurora',nome:'Portal da Aurora',familia:'orbe',etiquetas:['luz','invocacao','projetil'],
  descricao:'Enquanto ligado, o portal da aurora dispara feixes de luz na horda.',
  icone:'esp-aurora',som:'somEspecial:aurora',cor:'#f0abfc',
  visualCampo:'portal rosa-violeta flutuando e disparando feixes da aurora',
  integracao:'efeito continuo de duracao (combinacoes.js)',
  custo:{entidades:1,particulasFrame:5,vozes:2,projeteis:6},sinergias:['luz','invocacao','projetil']} ,
 {id:'ricochete',nome:'Ricochete Ancestral',familia:'trajetoria',etiquetas:['projetil','flecha','cadeia'],
  descricao:'Enquanto ligado, toda flecha ricocheteia duas vezes para o inimigo mais perto.',
  icone:'esp-ricochete',som:'somEspecial:ricochete',cor:'#38bdf8',
  visualCampo:'flecha azul-celeste quicando de inimigo em inimigo com rastro curto',
  integracao:'colisao de projetil (index.html), ate 2 ricochetes por flecha',
  custo:{entidades:0,particulasFrame:3,vozes:1,projeteis:0},sinergias:['projetil','cadeia','flecha']},
 {id:'serpente',nome:'Flechas Serpente',familia:'trajetoria',etiquetas:['projetil','vento','controle'],
  descricao:'Enquanto ligadas, as flechas voam ondulando como serpentes e batem mais forte.',
  icone:'esp-serpente',som:'somEspecial:serpente',cor:'#2dd4bf',
  visualCampo:'flechas turquesa ondulando no ar com trilha em S',
  integracao:'prepararProjetilSkill + atualizarProjeteis (index.html)',
  custo:{entidades:0,particulasFrame:4,vozes:1,projeteis:0},sinergias:['projetil','vento','controle']},
 {id:'eco',nome:'Eco da Aurora',familia:'suporte',etiquetas:['luz','projetil','eco'],
  descricao:'Enquanto ligado, a cada tres tiros uma flecha eco repete o disparo.',
  icone:'esp-eco',som:'somEspecial:eco',cor:'#f9a8d4',
  visualCampo:'flecha rosa translucida repetindo o tiro logo atras da original',
  integracao:'dispararEcoSkill em atirarTipo (index.html), dentro do teto de 90',
  custo:{entidades:0,particulasFrame:3,vozes:1,projeteis:3},sinergias:['luz','eco','projetil']},
 {id:'amplifica',nome:'Amplificar Área',familia:'suporte',etiquetas:['area','impacto','amplifica'],
  descricao:'Enquanto ligado, toda area das outras skills fica um terco maior.',
  icone:'esp-amplifica',som:'somEspecial:amplifica',cor:'#c084fc',
  visualCampo:'anel violeta expandindo do heroi e areas visivelmente maiores',
  integracao:'raioAreaSkill em danoEmArea (index.html)',
  custo:{entidades:0,particulasFrame:4,vozes:1,projeteis:0},sinergias:['area','amplifica','impacto']},
 {id:'raizes',nome:'Raízes Ancestrais',familia:'defesa',etiquetas:['terra','controle','area'],
  descricao:'Enquanto ligadas, raizes prendem e ferem quem chega perto do arqueiro.',
  icone:'esp-raizes',som:'somEspecial:raizes',cor:'#4ade80',
  visualCampo:'raizes verdes brotando do chao e segurando a horda perto',
  integracao:'atualizarSkillsPassivas (skills.js), pulso interno sem contagem',
  custo:{entidades:0,particulasFrame:5,vozes:1,projeteis:0},sinergias:['terra','controle','area']},
 {id:'escudo-amanhecer',nome:'Escudo do Amanhecer',familia:'defesa',etiquetas:['luz','escudo','defesa'],
  descricao:'Enquanto ligado, um escudo dourado se refaz sozinho ao redor do arqueiro.',
  icone:'esp-escudo-amanhecer',som:'somEspecial:escudo-amanhecer',cor:'#fbbf24',
  visualCampo:'anel dourado pulsando ao redor do heroi conforme o escudo volta',
  integracao:'atualizarSkillsPassivas (skills.js), regenera ate o teto declarado',
  custo:{entidades:0,particulasFrame:3,vozes:1,projeteis:0},sinergias:['luz','escudo','defesa']} ,
 {id:'lanca-aurora',nome:'Lança da Aurora',familia:'trajetoria',etiquetas:['luz','projetil','perfuracao'],
  descricao:'Enquanto ligada, toda flecha vira lança de luz e atravessa dois inimigos a mais.',
  icone:'esp-lanca-aurora',som:'somEspecial:lanca-aurora',cor:'#fde68a',
  visualCampo:'flecha dourada alongada atravessando a fileira da horda sem parar',
  integracao:'prepararProjetilSkill (skills.js), +2 perfuraRestante por projetil',
  custo:{entidades:0,particulasFrame:3,vozes:1,projeteis:0},sinergias:['luz','perfuracao','projetil']},
 {id:'geada',nome:'Toque de Geada',familia:'elemental',etiquetas:['gelo','controle','projetil'],
  descricao:'Enquanto ligado, todo impacto congela o alvo e o deixa lento por um tempo.',
  icone:'esp-geada',som:'somEspecial:geada',cor:'#a5f3fc',
  visualCampo:'cristais de gelo azuis brotando no inimigo atingido, que anda arrastado',
  integracao:'aplicarGeadaSkill no impacto (index.html)',
  custo:{entidades:0,particulasFrame:4,vozes:1,projeteis:0},sinergias:['gelo','controle','projetil']},
 {id:'olho-falcao',nome:'Olho do Falcão',familia:'suporte',etiquetas:['critico','flecha','luz'],
  descricao:'Enquanto ligado, o arqueiro enxerga o ponto fraco: muito mais acertos criticos.',
  icone:'esp-olho-falcao',som:'somEspecial:olho-falcao',cor:'#f59e0b',
  visualCampo:'criticos dourados estourando com frequencia visivel na horda',
  integracao:'chanceCriticoSkill no impacto (index.html)',
  custo:{entidades:0,particulasFrame:2,vozes:1,projeteis:0},sinergias:['critico','flecha','luz']},
 {id:'passo-vento',nome:'Passo do Vento',familia:'defesa',etiquetas:['vento','movimento','defesa'],
  descricao:'Enquanto ligado, o arqueiro corre com o vento e deixa rastro de folhas.',
  icone:'esp-passo-vento',som:'somEspecial:passo-vento',cor:'#6ee7b7',
  visualCampo:'rastro verde-menta de folhas atras do heroi em movimento',
  integracao:'multiplicadorVelocidadeSkill no movimento (index.html)',
  custo:{entidades:0,particulasFrame:4,vozes:1,projeteis:0},sinergias:['vento','movimento','defesa']},
 {id:'brasa-viva',nome:'Brasa Viva',familia:'campo',etiquetas:['fogo','area','campo'],
  descricao:'Enquanto ligada, um anel de brasas ao redor do arqueiro queima quem encosta.',
  icone:'esp-brasa-viva',som:'somEspecial:brasa-viva',cor:'#f97316',
  visualCampo:'anel laranja de brasas girando ao redor do heroi, inimigo pegando fogo',
  integracao:'atualizarSkillsPassivas (skills.js), pulso interno sem contagem',
  custo:{entidades:0,particulasFrame:5,vozes:1,projeteis:0},sinergias:['fogo','area','campo']},
 {id:'sentinela',nome:'Orbe Sentinela',familia:'orbe',etiquetas:['luz','invocacao','projetil'],
  descricao:'Enquanto ligado, um orbe sentinela orbita o arqueiro e atira no mais perto.',
  icone:'esp-sentinela',som:'somEspecial:sentinela',cor:'#e879f9',
  visualCampo:'orbe magenta orbitando o heroi e disparando feixes curtos na horda',
  integracao:'atualizarSkillsPassivas (skills.js), fonte sentinela no teto global',
  custo:{entidades:1,particulasFrame:4,vozes:1,projeteis:2},sinergias:['luz','invocacao','projetil']}
];
function fichaSkill(id){return POOL_SKILLS.find(s=>s.id===id)||null;}
function idsPoolSkills(){return POOL_SKILLS.map(s=>s.id);}
// RNG proprio da mao (mesmo algoritmo de rngSemente em mundo.js, com sal
// proprio para a mao nao andar colada no clima/bioma da mesma semente).
function rngMaoSkills(semente){
  let estado=((semente>>>0)^0x5EED5A17)>>>0||1;
  return function(){
    estado=(estado+0x6D2B79F5)>>>0;
    let t=estado;
    t=Math.imul(t^(t>>>15),t|1);
    t^=t+Math.imul(t^(t>>>7),t|61);
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}
// Mao da partida: embaralha o pool sem reposicao pela semente da noite e
// devolve a ordem de ganho (10-12 quando o pool crescer; hoje o pool
// inteiro, 9). Deterministica: mesma semente, mesma mao, sempre.
function maoDaNoite(semente,tamanho){
  const rng=rngMaoSkills(semente||0);
  const baralho=idsPoolSkills();
  for(let i=baralho.length-1;i>0;i--){
    const j=Math.floor(rng()*(i+1));
    const troca=baralho[i];baralho[i]=baralho[j];baralho[j]=troca;
  }
  const quantas=Math.min(tamanho||TAMANHO_MAO_SKILLS,baralho.length);
  return baralho.slice(0,quantas);
}
let cacheMaoSkills={semente:null,mao:null};
function maoAtualDaNoite(){
  const semente=(typeof mundo!=='undefined'&&mundo&&mundo.semente)||0;
  if(cacheMaoSkills.semente!==semente||!cacheMaoSkills.mao)
    cacheMaoSkills={semente:semente,mao:maoDaNoite(semente)};
  return [...cacheMaoSkills.mao];
}
// Ordem de desbloqueio da noite: a mao sorteada manda; skill coletada fora
// da mao (save antigo, pool futuro maior que a mao) entra depois, na ordem
// de coleta, para ninguem perder o que ja tem.
function ordemDesbloqueioSkills(coletados){
  const lista=Array.isArray(coletados)?coletados:[];
  const mao=maoAtualDaNoite();
  const naMao=mao.filter(id=>lista.includes(id));
  const foraDaMao=lista.filter(id=>!mao.includes(id));
  return naMao.concat(foraDaMao);
}
// Proxima skill que um bau/presente entrega: a primeira da mao ainda nao
// coletada (a mao e a ordem de ganho); fora da mao so quando ela acaba.
function proximaSkillDaMao(coletados){
  const lista=Array.isArray(coletados)?coletados:[];
  const daMao=maoAtualDaNoite().find(id=>!lista.includes(id));
  if(daMao)return daMao;
  return idsPoolSkills().find(id=>!lista.includes(id))||null;
}
function etiquetasCompartilhadas(ligados){
  const contagem={};
  for(const id of (ligados||[])){
    const ficha=fichaSkill(id);
    if(!ficha)continue;
    for(const etiqueta of ficha.etiquetas)contagem[etiqueta]=(contagem[etiqueta]||0)+1;
  }
  return Object.keys(contagem).filter(e=>contagem[e]>=2).sort();
}
function bonusSinergiaEtiquetas(ligados){
  const etiquetas=etiquetasCompartilhadas(ligados);
  return {etiquetas:etiquetas,
    bonus:Math.min(TETO_BONUS_ETIQUETAS,etiquetas.length*BONUS_ETIQUETA_SKILL)};
}
function custoSkillsLigadas(ligados){
  const total={entidades:0,particulasFrame:0,vozes:0,projeteis:0};
  for(const id of (ligados||[])){
    const ficha=fichaSkill(id);
    if(!ficha)continue;
    for(const chave of Object.keys(total))total[chave]+=ficha.custo[chave]||0;
  }
  const dentroDoTeto=Object.keys(total).every(chave=>total[chave]<=ORCAMENTO_SKILLS_LIGADAS[chave]);
  return {total:total,teto:{...ORCAMENTO_SKILLS_LIGADAS},dentroDoTeto:dentroDoTeto};
}
function resumoPoolSkills(){
  const familias={};
  for(const familia of FAMILIAS_SKILLS)familias[familia]=0;
  for(const ficha of POOL_SKILLS)familias[ficha.familia]++;
  return {pool:POOL_SKILLS.length,meta:META_POOL_SKILLS,familias:familias,
    mao:maoAtualDaNoite(),tamanhoMao:Math.min(TAMANHO_MAO_SKILLS,POOL_SKILLS.length),
    maximoLigadas:MAXIMO_SKILLS_LIGADAS};
}

// v17.9 lote 1: skills passivas de suporte/trajetoria/defesa. Ligada muda o
// comportamento das flechas e do campo; desligada some no mesmo frame, sem
// residuo e sem contagem no botao. Custo declarado nas fichas acima.
const SKILLS_PASSIVAS=['ricochete','serpente','eco','amplifica','raizes','escudo-amanhecer','lanca-aurora','geada','olho-falcao','passo-vento','brasa-viva','sentinela'];
function skillLigada(id){return typeof especiaisLigados!=='undefined'&&especiaisLigados.includes(id);}
// v18.3 relato do Darlan 10:52: "ainda tem ataques que nao tem skill ativada
// acontecendo". Regra unica: sem nenhuma skill ligada, o unico ataque do
// campo e o tiro basico. Toda fonte extra (evolucao automatica, orbes,
// totem, torre, anel, chuva passiva, laminas, aura, mina, forma lendaria,
// companheiro, combinacao...) so ataca com pelo menos uma skill ativa;
// fonte de skill so ataca com aquela skill ligada. Desligar a ultima
// skill limpa projeteis extras, zonas e ecos em voo no mesmo toque.
const FONTES_ATAQUE_EXTRA=['orbes','totem','torre','anel','chuva-passiva','orbital','aura','mina','praga','forma-lendaria','companheiro','divide','eco-mutacao','nova','marca','elemental-completo','bumerangue-espiral','zona','cadeia','splash','combinacao'];
function algumaSkillLigada(){return typeof especiaisLigados!=='undefined'&&especiaisLigados.length>0;}
function ataqueExtraPermitido(){return algumaSkillLigada();}
function fonteAtaqueAutorizada(fonte){
  if(!fonte||fonte==='basico')return true;
  if(fonte.startsWith('extra:'))return ataqueExtraPermitido();
  return skillLigada(fonte);}
function tipoArmaBasica(){ // v18.3 uma arma atira; as outras viram dano concentrado
  let melhor=null,nivel=-1;
  for(const t of Object.keys(jogador.armas))if(jogador.armas[t]>nivel){nivel=jogador.armas[t];melhor=t;}
  return melhor;}
function resumoFontesAtaque(){return{extraPermitido:ataqueExtraPermitido(),fontes:[...FONTES_ATAQUE_EXTRA],
  ligadas:(typeof especiaisLigados!=='undefined')?[...especiaisLigados]:[]};}
function corSkillDominante(){ // v18.1 cor da ultima skill ligada: o tiro basico mostra o conjunto ativo
  const ligadas=(typeof especiaisLigados!=='undefined')?especiaisLigados:[];
  const ficha=ligadas.length?fichaSkill(ligadas[ligadas.length-1]):null;
  return ficha?ficha.cor:null;}
function nvSkill(id){return typeof nivelEspecial==='function'?nivelEspecial(id):1;}
function prepararProjetilSkill(projetil){
  // v18.1 todo projetil nasce carimbado com as skills ativas daquele instante
  projetil.skillsAtivas=(typeof especiaisLigados!=='undefined')?[...especiaisLigados]:[];
  const cor=corSkillDominante();
  if(cor&&projetil.tipo!=='fantasma'&&!projetil.ecoSkill)projetil.corMao=cor;
  if(skillLigada('lanca-aurora')&&projetil.tipo!=='fantasma'&&!projetil.ecoSkill&&!projetil.lancaAurora){
    const nv=nvSkill('lanca-aurora'),extraPerf=1+nv;
    projetil.lancaAurora=true;projetil.lancaBonus=extraPerf;
    projetil.perfuraRestante=(projetil.perfuraRestante||0)+extraPerf;
    projetil.tamanho=(projetil.tamanho||1)*(1.14+0.04*nv);}
  if(skillLigada('serpente')&&projetil.tipo!=='fantasma'&&!projetil.ecoSkill){
    const mult=1.15+0.10*nvSkill('serpente');
    projetil.serpente=true;projetil.serpenteMult=mult;projetil.dano*=mult;projetil.corMao='#2dd4bf';}
  return projetil;}
// v18.1 relato do Darlan 10:22 (ataques nao sincronizados com as skills
// ativas): ligar/desligar vale NA HORA tambem para o que ja esta em voo.
// Serpente desligada para de ondular e perde o bonus; ligada passa a
// ondular; eco e fantasmas somem ao desligar; a cor do tiro acompanha a
// ultima skill ligada. Sem resíduo de skill desligada no campo.
function sincronizarProjeteisSkills(){
  if(typeof flechas==='undefined')return {removidos:0};
  const serpente=skillLigada('serpente'),cor=corSkillDominante();
  let removidos=0;
  flechas=flechas.filter(f=>{
    if(f.ecoSkill&&!skillLigada('eco')){removidos++;return false;}
    if(f.tipo==='fantasma'&&!skillLigada('fantasmas')){removidos++;return false;}
    if(f.fonte==='sentinela'&&!skillLigada('sentinela')){removidos++;return false;} // v18.5
    if(f.fonte&&!fonteAtaqueAutorizada(f.fonte)){removidos++;return false;} // v18.3 extra em voo some sem skill ativa
    return true;});
  if(!algumaSkillLigada()){ // v18.3 desligou a ultima: campo volta ao tiro basico
    if(typeof zonas!=='undefined')zonas.length=0;
    if(typeof ecosPendentes!=='undefined')ecosPendentes.length=0;}
  for(const f of flechas){
    if(f.tipo!=='fantasma'&&!f.ecoSkill){
      if(serpente&&!f.serpente){const m=1.15+0.10*nvSkill('serpente');f.serpente=true;f.serpenteMult=m;f.dano*=m;}
      if(!serpente&&f.serpente){f.serpente=false;f.dano/=(f.serpenteMult||1.25);f.serpenteMult=1;}
      if(skillLigada('lanca-aurora')&&!f.lancaAurora){const ex=1+nvSkill('lanca-aurora');f.lancaAurora=true;f.lancaBonus=ex;f.perfuraRestante=(f.perfuraRestante||0)+ex;}
      if(!skillLigada('lanca-aurora')&&f.lancaAurora){f.lancaAurora=false;f.perfuraRestante=Math.max(0,(f.perfuraRestante||0)-(f.lancaBonus||2));f.lancaBonus=0;}
      f.corMao=f.serpente?'#2dd4bf':(cor||undefined);
      f.skillsAtivas=(typeof especiaisLigados!=='undefined')?[...especiaisLigados]:[];}}
  if(!skillLigada('eco'))tirosEcoSkill=0;
  return {removidos:removidos,corDominante:cor,
    ligadas:(typeof especiaisLigados!=='undefined')?[...especiaisLigados]:[]};}
let tirosEcoSkill=0;
function dispararEcoSkill(tipo,nivelArma,danoBase,angulo){
  if(!skillLigada('eco'))return false;
  const nv=nvSkill('eco'),cada=nv>=2?2:3;
  tirosEcoSkill++;
  if(tirosEcoSkill%cada!==0)return false;
  criarProjetil(jogador.x,jogador.y,angulo,640,danoBase*(0.45+0.15*nv),tipo,nivelArma,
    {forma:'eco',ecoSkill:true,fonte:'eco',vida:1.15,tamanho:0.9+0.05*(nv-1),perfuraRestante:nv>=3?1:0,corMao:'#f9a8d4'});
  return true;}
function raioAreaSkill(raio){return skillLigada('amplifica')?raio*(1.20+0.15*nvSkill('amplifica')):raio;}
let timerRaizesSkill=0,timerAnelEscudoSkill=0;
function atualizarSkillsPassivas(dt){atualizarLote2Skills(dt);
  if(skillLigada('escudo-amanhecer')&&typeof escudo!=='undefined'){
    const nv=nvSkill('escudo-amanhecer'),teto=60+(nv-1)*30;
    if(escudo<teto)escudo=Math.min(teto,escudo+(4+(nv-1)*2.5)*dt);
    timerAnelEscudoSkill-=dt;
    if(timerAnelEscudoSkill<=0){timerAnelEscudoSkill=1.6;
      if(typeof aneis!=='undefined')aneis.push({x:jogador.x,y:jogador.y,raio:26,max:64+(nv-1)*10,cor:'rgba(251,191,36,',vida:0.7});}}
  if(skillLigada('raizes')){
    const nv=nvSkill('raizes');
    timerRaizesSkill-=dt;
    if(timerRaizesSkill<=0){timerRaizesSkill=Math.max(1.5,2.2-(nv-1)*0.25);
      const raio=raioAreaSkill(250+(nv-1)*45);
      let presos=0;
      for(const e of inimigos){
        if(e.vida>0&&Math.hypot(e.x-jogador.x,e.y-jogador.y)<raio){presos++;
          e.lento=Math.max(e.lento||0,1.6+(nv-1)*0.5);e.vida-=danoAtual()*(0.55+(nv-1)*0.28);e.pisca=0.14;
          if(typeof particulas!=='undefined'&&particulas.length<400)
            particulas.push({x:e.x,y:e.y+e.raio,vx:0,vy:-90,vida:0.5,cor:'#4ade80',tamanho:3.4});}}
      if(presos&&typeof aneis!=='undefined')
        aneis.push({x:jogador.x,y:jogador.y,raio:40,max:raio,cor:'rgba(74,222,128,',vida:0.6});}}}

// v18.5 lote 2 + v19.0 escala Nv1/Nv2/Nv3: ligada muda o campo na hora; desligada some sem residuo.
function chanceCriticoSkill(){return skillLigada('olho-falcao')?(0.15+(nvSkill('olho-falcao')-1)*0.07):0;}
function multiplicadorVelocidadeSkill(){return skillLigada('passo-vento')?(1.18+(nvSkill('passo-vento')-1)*0.07):1;}
function aplicarGeadaSkill(e){if(!skillLigada('geada')||!e)return false;
  const nv=nvSkill('geada');
  e.lento=Math.max(e.lento||0,2.2+(nv-1)*0.8);e.pisca=Math.max(e.pisca||0,0.12);
  if(nv>=2&&typeof danoAtual==='function')e.vida-=danoAtual()*0.14*(nv-1);
  if(typeof particulas!=='undefined'&&particulas.length<400)
    particulas.push({x:e.x,y:e.y-e.raio,vx:0,vy:-60,vida:0.45,cor:'#a5f3fc',tamanho:3.2});
  return true;}
let timerBrasaSkill=0,timerSentinelaSkill=0,anguloSentinelaSkill=0,timerPassoVentoSkill=0;
function posicaoSentinelaSkill(){return {x:jogador.x+Math.cos(anguloSentinelaSkill)*74,y:jogador.y+Math.sin(anguloSentinelaSkill)*74};}
function atualizarLote2Skills(dt){
  if(skillLigada('passo-vento')){timerPassoVentoSkill-=dt;
    if(timerPassoVentoSkill<=0){timerPassoVentoSkill=0.14;
      if(typeof particulas!=='undefined'&&particulas.length<400)
        particulas.push({x:jogador.x,y:jogador.y+14,vx:-jogador.dirX*40,vy:26,vida:0.5,cor:'#6ee7b7',tamanho:3});}}
  if(skillLigada('brasa-viva')){const nv=nvSkill('brasa-viva');timerBrasaSkill-=dt;
    if(timerBrasaSkill<=0){timerBrasaSkill=Math.max(1.2,1.8-(nv-1)*0.2);let queimou=0;
      const raio=raioAreaSkill(190+(nv-1)*35);
      for(const e of inimigos)if(e.vida>0&&Math.hypot(e.x-jogador.x,e.y-jogador.y)<raio){queimou++;
        e.vida-=danoAtual()*(0.7+(nv-1)*0.3);e.queimando=Math.max(e.queimando||0,2.4+(nv-1)*0.8);e.pisca=0.14;
        if(typeof particulas!=='undefined'&&particulas.length<400)
          particulas.push({x:e.x,y:e.y,vx:0,vy:-110,vida:0.5,cor:'#f97316',tamanho:3.6});}
      if(queimou&&typeof aneis!=='undefined')
        aneis.push({x:jogador.x,y:jogador.y,raio:36,max:raio,cor:'rgba(249,115,22,',vida:0.55});}}
  if(skillLigada('sentinela')){const nv=nvSkill('sentinela');anguloSentinelaSkill+=dt*(2.6+(nv-1)*0.4);
    const pos=posicaoSentinelaSkill();
    if(typeof particulas!=='undefined'&&particulas.length<400&&Math.random()<0.7)
      particulas.push({x:pos.x,y:pos.y,vx:0,vy:10,vida:0.32,cor:'#e879f9',tamanho:4.2});
    timerSentinelaSkill-=dt;
    if(timerSentinelaSkill<=0){timerSentinelaSkill=Math.max(0.75,1.35-(nv-1)*0.25);
      const alvos=inimigos.filter(e=>e.vida>0&&Math.hypot(e.x-pos.x,e.y-pos.y)<560)
        .sort((a,b)=>Math.hypot(a.x-pos.x,a.y-pos.y)-Math.hypot(b.x-pos.x,b.y-pos.y)).slice(0,nv>=3?2:1);
      for(const alvo of alvos)if(typeof criarProjetil==='function')
        criarProjetil(pos.x,pos.y,Math.atan2(alvo.y-pos.y,alvo.x-pos.x),620,danoAtual()*(0.85+(nv-1)*0.3),'luz',2,
          {fonte:'sentinela',vida:0.95,tamanho:0.85+0.08*(nv-1),corMao:'#e879f9'});}}}
function resumoSkillsPassivas(){return {passivas:[...SKILLS_PASSIVAS],ligadas:SKILLS_PASSIVAS.filter(skillLigada),escudo:typeof escudo!=='undefined'?escudo:0,tirosEco:tirosEcoSkill};}

function podeRicochetearSkill(f){return skillLigada('ricochete')&&(f.ricochetesSkill||0)<(1+nvSkill('ricochete'));}
function atualizarSerpenteSkill(f,dt){
  const vel=Math.hypot(f.vx,f.vy)||1;
  const curva=Math.sin(f.idade*14+(f.fase||0))*2.4*dt,ang=Math.atan2(f.vy,f.vx)+curva;
  f.vx=Math.cos(ang)*vel;f.vy=Math.sin(ang)*vel;
  if(typeof qualidade!=='undefined'&&qualidade>0.45&&Math.random()<0.6&&particulas.length<400)
    particulas.push({x:f.x,y:f.y,vx:0,vy:16,vida:0.3,cor:'#2dd4bf',tamanho:2.6});}

// v19.0: como v18.3 dispara 1 tiro basico limpo, elementos secundarios da build
// imbuem seus status no acerto (sem spawnar flechas extras), destravando todas
// as combinacoes elementais (Choque Termico, Combustao Toxica, Eclipse, etc.).
function aplicarElementosSecundarios(f,e,danoFinal){
  if(!jogador||!jogador.armas||f.tipo==='fantasma')return;
  const a=jogador.armas;
  if(a.fogo&&f.tipo!=='fogo')e.queimando=Math.max(e.queimando||0,2.5+a.fogo*0.3);
  if(a.gelo&&f.tipo!=='gelo')e.lento=Math.max(e.lento||0,1.1+a.gelo*0.2);
  if(a.veneno&&f.tipo!=='veneno'){e.veneno=Math.max(e.veneno||0,3.5);e.venenoDano=Math.max(e.venenoDano||0,4+a.veneno*3);}
  if(a.luz&&f.tipo!=='luz'&&typeof aplicarElementoE2==='function')aplicarElementoE2({tipo:'luz',dano:f.dano*0.7},e,danoFinal);
  if(a.sombra&&f.tipo!=='sombra'&&typeof aplicarElementoE2==='function')aplicarElementoE2({tipo:'sombra',dano:f.dano*0.7},e,danoFinal);
  if(a.vento&&f.tipo!=='vento'&&typeof temCombinacao==='function'){
    if(temCombinacao('tempestadeFogo')&&e.queimando>0&&ataqueExtraPermitido()){
      e.vida-=f.dano*0.35;
      if(typeof explodir==='function')explodir(e.x,e.y,90+nivelMutacao('area')*20,f.dano*0.35,e);}
    if(temCombinacao('fagulhaVentania')&&e.queimando>0){
      for(const o of inimigos)if(o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<180)o.queimando=Math.max(o.queimando||0,2.4);}}
}
