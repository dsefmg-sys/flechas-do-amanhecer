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
if(typeof SKILLS_EXTRAS_100!=='undefined'&&Array.isArray(SKILLS_EXTRAS_100)){
  for(const ex of SKILLS_EXTRAS_100){
    POOL_SKILLS.push(Object.assign({som:'somEspecial:'+ex.id,sinergias:ex.etiquetas},ex));
  }
}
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
// v20.0 Mao da partida: sorteia 12 skills do pool completo de 100 (garantindo
// 1 de cada uma das 6 familias + 6 livres embaralhadas pela semente da noite).
// Deterministica: mesma semente, mesma mao — mas toda partida e unica!
function maoDaNoite(semente,tamanho){
  const rng=rngMaoSkills(semente||0);
  const quantas=Math.min(tamanho||TAMANHO_MAO_SKILLS,POOL_SKILLS.length);
  const escolhidas=[];
  for(const fam of FAMILIAS_SKILLS){
    const daFam=POOL_SKILLS.filter(s=>s.familia===fam).map(s=>s.id);
    if(daFam.length)escolhidas.push(daFam[Math.floor(rng()*daFam.length)]);
  }
  const resto=idsPoolSkills().filter(id=>!escolhidas.includes(id));
  for(let i=resto.length-1;i>0;i--){
    const j=Math.floor(rng()*(i+1));
    const troca=resto[i];resto[i]=resto[j];resto[j]=troca;
  }
  const mao=escolhidas.concat(resto.slice(0,Math.max(0,quantas-escolhidas.length)));
  for(let i=mao.length-1;i>0;i--){
    const j=Math.floor(rng()*(i+1));
    const troca=mao[i];mao[i]=mao[j];mao[j]=troca;
  }
  return mao.slice(0,quantas);
}
let cacheMaoSkills={semente:null,mao:null};
function resetarCacheMaoSkills(){cacheMaoSkills={semente:null,mao:null};}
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
const SKILLS_PASSIVAS=['ricochete','serpente','eco','amplifica','raizes','escudo-amanhecer','lanca-aurora','geada','olho-falcao','passo-vento','brasa-viva','sentinela'].concat(
  typeof SKILLS_EXTRAS_100!=='undefined'?SKILLS_EXTRAS_100.map(s=>s.id):[]
);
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
function ataqueBasicoPermitido(){return !algumaSkillLigada();} // v25.5 basico desliga quando outras skills estao ativas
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
    if(typeof ecosPendentes!=='undefined')ecosPendentes.length=0;
    motor100Rastros.length=0;}
  for(const f of flechas){
    if(f.tipo!=='fantasma'&&!f.ecoSkill){
      if(serpente&&!f.serpente){const m=1.15+0.10*nvSkill('serpente');f.serpente=true;f.serpenteMult=m;f.dano*=m;}
      if(!serpente&&f.serpente&&!f.serpenteNativa){f.serpente=false;f.dano/=(f.serpenteMult||1.25);f.serpenteMult=1;}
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
function atualizarSkillsPassivas(dt){atualizarLote2Skills(dt);atualizarMotor100Skills(dt);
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

function podeRicochetearSkill(f){
  if(f&&f.ricochetesForcado&&(f.ricochetesSkill||0)<f.ricochetesForcado)return true;
  return skillLigada('ricochete')&&(f.ricochetesSkill||0)<(1+nvSkill('ricochete'));
}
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

// ===== v20.0 MOTOR RUNTIME DAS 100 SKILLS PERSONALIZADAS =====
let motor100Timers={},motor100Feixes=[],motor100Invoc={},motor100Rastros=[],ultimoPassoRastro={x:0,y:0};
function reiniciarMotor100Skills(){motor100Timers={};motor100Feixes=[];motor100Invoc={};motor100Rastros=[];ultimoPassoRastro={x:0,y:0};tirosEcoSkill=0;timerRaizesSkill=0;timerAnelEscudoSkill=0;}
function aplicarStatusSkill100(e,status,danoBase,nv){
  if(!e||!status)return;
  const mult=1+(nv-1)*0.25;
  if(status==='fogo')e.queimando=Math.max(e.queimando||0,2.8*mult);
  else if(status==='gelo')e.lento=Math.max(e.lento||0,1.8*mult);
  else if(status==='veneno'){e.veneno=Math.max(e.veneno||0,4*mult);e.venenoDano=Math.max(e.venenoDano||0,danoBase*0.35);}
  else if(status==='sombra')e.medo=Math.max(e.medo||0,e.chefe?0.7:1.8*mult);
  else if(status==='luz'||status==='critico')e.marcadoLuz=Math.max(e.marcadoLuz||0,3.5*mult);
  else if(status==='raio'){
    let prox=null,md=190;
    for(const o of inimigos)if(o!==e&&o.vida>0){const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<md){md=d;prox=o;}}
    if(prox){prox.vida-=danoBase*0.35*mult;prox.pisca=0.1;motor100Feixes.push({x1:e.x,y1:e.y,x2:prox.x,y2:prox.y,cor:'#fde047',larg:2.2,vida:0.18,zigue:true});}
  }
  else if(status==='vento'){
    const a=Math.atan2(e.y-jogador.y,e.x-jogador.x);
    if(!e.chefe){e.x+=Math.cos(a)*28;e.y+=Math.sin(a)*28;}
    e.lento=Math.max(e.lento||0,0.9*mult);
  }
  else if(status==='termico'){e.queimando=Math.max(e.queimando||0,2.5*mult);e.lento=Math.max(e.lento||0,1.6*mult);}
  else if(status==='plasma'){e.queimando=Math.max(e.queimando||0,2.6*mult);e.vida-=danoBase*0.25;}
  else if(status==='empurra'){const a=Math.atan2(e.y-jogador.y,e.x-jogador.x);if(!e.chefe){e.x+=Math.cos(a)*42;e.y+=Math.sin(a)*42;}}
  else if(status==='puxa'){const a=Math.atan2(jogador.y-e.y,jogador.x-e.x);if(!e.chefe&&Math.hypot(jogador.x-e.x,jogador.y-e.y)>95){e.x+=Math.cos(a)*38;e.y+=Math.sin(a)*38;}}
}
function maiorGrupoInimigos(alcance){
  let alvo=null,melhor=-1;
  const maxD=alcance||620;
  const passo=Math.max(1,Math.floor(inimigos.length/28));
  for(let i=0;i<inimigos.length;i+=passo){
    const e=inimigos[i];
    if(e.vida<=0||Math.hypot(e.x-jogador.x,e.y-jogador.y)>maxD)continue;
    let c=0;for(let j=0;j<inimigos.length;j+=passo){const o=inimigos[j];if(o.vida>0&&Math.hypot(o.x-e.x,o.y-e.y)<170)c++;}
    if(c>melhor){melhor=c;alvo=e;}
  }
  return alvo;
}
function atualizarMotor100Skills(dt){
  if(typeof jogador==='undefined'||!jogador||jogador.vida<=0)return;
  const balSk=(typeof BALANCEAMENTO!=='undefined'&&BALANCEAMENTO.skills)?BALANCEAMENTO.skills:{danoSemBasicoMult:1.38,cdSemBasicoMult:0.80};
  const multTemp=(typeof temMutador==='function'&&temMutador('tempestadeElemental'))?1.25:1;
  const multEcl=((typeof temMutador==='function'&&temMutador('eclipseArcano'))?0.82:1)*balSk.cdSemBasicoMult;
  const poder=(typeof poderCombinacaoEspecial==='number'?poderCombinacaoEspecial:1)*multTemp*multiplicadorDano100Skills()*balSk.danoSemBasicoMult;
  for(const id of Object.keys(motor100Invoc))if(!skillLigada(id))delete motor100Invoc[id];
  for(const f of motor100Feixes)f.vida-=dt;
  motor100Feixes=motor100Feixes.filter(f=>f.vida>0);
  for(const r of motor100Rastros){
    r.vida-=dt;r.tick-=dt;
    if(r.tick<=0){r.tick=0.45;
      for(const e of inimigos)if(e.vida>0&&Math.hypot(e.x-r.x,e.y-r.y)<r.raio+e.raio){
        e.vida-=r.dano;e.pisca=0.1;aplicarStatusSkill100(e,r.status,r.dano,r.nv);}}
  }
  motor100Rastros=motor100Rastros.filter(r=>r.vida>0);

  const ligadas=(typeof especiaisLigados!=='undefined')?especiaisLigados:[];
  for(const id of ligadas){
    const ficha=fichaSkill(id);
    if(!ficha||!ficha.arq)continue;
    const c=ficha.cfg||{},nv=nvSkill(id),multNv=1+(nv-1)*0.32,dBase=danoAtual()*poder*multNv;

    if(ficha.arq==='projetil_especial'||ficha.arq==='anel_projeteis'){
      motor100Timers[id]=(motor100Timers[id]||0)-dt;
      if(motor100Timers[id]<=0){
        motor100Timers[id]=Math.max(0.5,(c.cd||2.2)*(1-(nv-1)*0.12)*multEcl);
        let alvo=typeof alvoMaisProximo==='function'?alvoMaisProximo():null;
        if(id==='flecha-sombra'){
          let maiorV=-1;
          for(const e of inimigos)if(e.vida>maiorV&&Math.hypot(e.x-jogador.x,e.y-jogador.y)<640){maiorV=e.vida;alvo=e;}
        }
        const baseAng=alvo?Math.atan2(alvo.y-jogador.y,alvo.x-jogador.x):Math.atan2(jogador.dirY||0,jogador.dirX||1);
        const qtd=(c.qtd||1)+(nv>=3&&ficha.arq==='projetil_especial'?1:0)+(ficha.arq==='anel_projeteis'?(nv-1)*3:0);
        const tipoElem=['fogo','gelo','raio','veneno','vento','luz','sombra'].includes(c.status)?c.status:'certeira';
        const ehRicochete=(id==='ricochete-raio'||id==='tiro-estelar');
        for(let i=0;i<qtd;i++){
          const ang=ficha.arq==='anel_projeteis'
            ?(i/qtd*Math.PI*2+tempo*1.5)
            :(baseAng+(qtd>1?(i-(qtd-1)/2)*(c.leque||0.28):0));
          criarProjetil(jogador.x,jogador.y,ang,c.vel||620,dBase*(c.dano||1),tipoElem,nv+1,{
            fonte:id,formaVisual:c.forma||'adaga',corMao:ficha.cor,
            perfuraRestante:ehRicochete?0:((c.perf||0)+(nv-1)),
            ricochetesForcado:ehRicochete?((c.perf||2)+(nv-1)):0,
            critExtra:c.crit||0,rouboVida:c.roubo||0,puxaAlvo:c.status==='puxa',
            voltando:false,voltaSkill:!!c.volta,
            teleguiado:c.teleguiado?1:0,splash:c.splash?raioAreaSkill(c.splash):0,
            serpente:!!c.curva,serpenteNativa:!!c.curva,tamanho:(c.tam||1.05)+(nv-1)*0.08,vida:c.vida||1.25
          });
        }
      }
    }else if(ficha.arq==='raio_cadeia'){
      motor100Timers[id]=(motor100Timers[id]||0)-dt;
      if(motor100Timers[id]<=0){
        motor100Timers[id]=Math.max(1.1,(c.cd||2.5)*(1-(nv-1)*0.12)*multEcl);
        let atual=typeof alvoMaisProximo==='function'?alvoMaisProximo():null;
        const ating=new Set();let prevX=jogador.x,prevY=jogador.y;
        const maxSaltos=(c.saltos||5)+(nv-1)*2;
        for(let s=0;s<maxSaltos&&atual;s++){
          ating.add(atual);atual.vida-=dBase*(c.dano||1.2);atual.pisca=0.14;
          motor100Feixes.push({x1:prevX,y1:prevY,x2:atual.x,y2:atual.y,cor:ficha.cor,larg:3.2,vida:0.24,zigue:true});
          prevX=atual.x;prevY=atual.y;
          let prox=null,md=c.alcance||260;
          for(const o of inimigos)if(o.vida>0&&!ating.has(o)){const d=Math.hypot(o.x-prevX,o.y-prevY);if(d<md){md=d;prox=o;}}
          atual=prox;
        }
      }
    }else if(ficha.arq==='pulso_alvo'||ficha.arq==='chuva_alvo'){
      motor100Timers[id]=(motor100Timers[id]||0)-dt;
      if(motor100Timers[id]<=0){
        motor100Timers[id]=Math.max(1.2,(c.cd||2.8)*(1-(nv-1)*0.12)*multEcl);
        const raioBase=(c.raio||140)+(nv-1)*22;
        const raioVis=raioAreaSkill(raioBase);
        const vezes=ficha.arq==='chuva_alvo'?((c.qtd||3)+(nv-1)):1;
        for(let k=0;k<vezes;k++){
          const alvo=k===0?maiorGrupoInimigos(620):inimigos[Math.floor(Math.random()*inimigos.length)];
          const x=alvo?alvo.x:jogador.x+(Math.random()-0.5)*340;
          const y=alvo?alvo.y:jogador.y+(Math.random()-0.5)*340;
          if(typeof danoEmArea==='function')danoEmArea(x,y,raioBase,(c.dano||1.4)*multNv*multTemp,e=>{
            aplicarStatusSkill100(e,c.status,dBase,nv);
            if(c.puxa&&!e.chefe){const a=Math.atan2(y-e.y,x-e.x);e.x+=Math.cos(a)*48;e.y+=Math.sin(a)*48;}
          },true);
          if(typeof aneis!=='undefined'&&aneis.length<10)aneis.push({x,y,raio:14,max:raioVis,cor:'rgba(253,224,71,',vida:0.5});
          motor100Feixes.push({x1:x,y1:y-130,x2:x,y2:y,cor:ficha.cor,larg:ficha.arq==='chuva_alvo'?5:8,vida:0.32,circ:raioVis});
        }
      }
    }else if(ficha.arq==='feixe_laser'){
      motor100Timers[id]=(motor100Timers[id]||0)-dt;
      if(motor100Timers[id]<=0){
        motor100Timers[id]=Math.max(1.2,(c.cd||2.6)*(1-(nv-1)*0.12)*multEcl);
        const alvo=maiorGrupoInimigos(640)||(typeof alvoMaisProximo==='function'?alvoMaisProximo():null);
        const ang=alvo?Math.atan2(alvo.y-jogador.y,alvo.x-jogador.x):Math.atan2(jogador.dirY||0,jogador.dirX||1);
        const comp=(c.comp||460)+(nv-1)*65,larg=raioAreaSkill((c.larg||38)+(nv-1)*8);
        const ex=jogador.x+Math.cos(ang)*comp,ey=jogador.y+Math.sin(ang)*comp;
        motor100Feixes.push({x1:jogador.x,y1:jogador.y,x2:ex,y2:ey,cor:ficha.cor,larg:larg*0.42,vida:0.32});
        const ux=Math.cos(ang),uy=Math.sin(ang);
        for(const e of inimigos){
          if(e.vida<=0)continue;
          const px=e.x-jogador.x,py=e.y-jogador.y,proj=px*ux+py*uy;
          if(proj<0||proj>comp)continue;
          if(Math.abs(px*(-uy)+py*ux)<larg*0.55+e.raio){
            e.vida-=dBase*(c.dano||1.6);e.pisca=0.14;aplicarStatusSkill100(e,c.status,dBase,nv);
            if(c.empurra&&!e.chefe){e.x+=ux*55;e.y+=uy*55;}
          }
        }
      }
    }else if(ficha.arq==='linha_estacas'){
      motor100Timers[id]=(motor100Timers[id]||0)-dt;
      if(motor100Timers[id]<=0){
        motor100Timers[id]=Math.max(1.3,(c.cd||2.7)*(1-(nv-1)*0.12)*multEcl);
        const alvo=typeof alvoMaisProximo==='function'?alvoMaisProximo():null;
        const ang=alvo?Math.atan2(alvo.y-jogador.y,alvo.x-jogador.x):Math.atan2(jogador.dirY||0,jogador.dirX||1);
        const passos=(c.passos||5)+(nv-1),raioBase=c.raio||65;
        for(let p=1;p<=passos;p++){
          const x=jogador.x+Math.cos(ang)*p*72,y=jogador.y+Math.sin(ang)*p*72;
          if(typeof danoEmArea==='function')danoEmArea(x,y,raioBase,(c.dano||1.35)*multNv*multTemp,e=>aplicarStatusSkill100(e,c.status,dBase,nv),true);
          motor100Feixes.push({x1:x,y1:y+14,x2:x,y2:y-34,cor:ficha.cor,larg:9,vida:0.35});
        }
      }
    }else if(ficha.arq==='zona_campo'){
      motor100Timers[id]=(motor100Timers[id]||0)-dt;
      const raio=raioAreaSkill((c.raio||190)+(nv-1)*24);
      if(c.puxa){
        // Puxa para um ponto de gravidade seguro (a >=150px do heroi), nunca arrasta horda para cima do jogador!
        const centroAlvo=maiorGrupoInimigos(420);
        const gx=centroAlvo?centroAlvo.x:jogador.x+(jogador.dirX||1)*190;
        const gy=centroAlvo?centroAlvo.y:jogador.y+(jogador.dirY||0)*190;
        const dgHeroi=Math.hypot(gx-jogador.x,gy-jogador.y)||1;
        const pxGrav=dgHeroi<155?jogador.x+(gx-jogador.x)/dgHeroi*155:gx;
        const pyGrav=dgHeroi<155?jogador.y+(gy-jogador.y)/dgHeroi*155:gy;
        for(const e of inimigos){
          if(e.vida<=0)continue;const dx=pxGrav-e.x,dy=pyGrav-e.y,d=Math.hypot(dx,dy);
          if(d<raio&&d>22){const f=(e.chefe?0.2:1)*c.puxa*dt;e.x+=dx/d*f;e.y+=dy/d*f;}
        }
      }
      if(motor100Timers[id]<=0){
        motor100Timers[id]=Math.max(0.28,(c.tick||0.48)*(1-(nv-1)*0.08)*multEcl);
        if(c.cura&&jogador.vida<jogador.vidaMax)jogador.vida=Math.min(jogador.vidaMax,jogador.vida+c.cura*(1+(nv-1)*0.3));
        for(const e of inimigos){
          if(e.vida<=0||Math.hypot(e.x-jogador.x,e.y-jogador.y)>raio+e.raio)continue;
          e.vida-=dBase*(c.dano||0.58);e.pisca=0.1;aplicarStatusSkill100(e,c.status,dBase,nv);
          if(c.lento)e.lento=Math.max(e.lento||0,c.lento);
          const empZ=c.empurraForca||(ligadas.length===1?16:0);
          if(empZ&&!e.chefe){const a=Math.atan2(e.y-jogador.y,e.x-jogador.x);e.x+=Math.cos(a)*empZ;e.y+=Math.sin(a)*empZ;}
        }
      }
    }else if(ficha.arq==='invocacao_caca'){
      const qtd=(c.qtd||2)+(nv>=3?1:0);
      if(!motor100Invoc[id]||motor100Invoc[id].length!==qtd){
        motor100Invoc[id]=Array.from({length:qtd},(_,i)=>({x:jogador.x+Math.cos(i*2)*65,y:jogador.y+Math.sin(i*2)*65,ang:0,cd:0,alvo:null,visual:c.visual||'fenix',cor:ficha.cor}));
      }
      motor100Invoc[id].forEach((u,idx)=>{
        u.cd=Math.max(0,u.cd-dt);
        if(!u.alvo||u.alvo.vida<=0||Math.hypot(u.alvo.x-jogador.x,u.alvo.y-jogador.y)>660){
          let melhor=null,menorD=660;
          for(let k=0;k<inimigos.length;k++){
            const cand=inimigos[(k+idx*3)%inimigos.length];
            if(!cand||cand.vida<=0)continue;
            const dc=Math.hypot(cand.x-u.x,cand.y-u.y);
            if(dc<menorD&&Math.hypot(cand.x-jogador.x,cand.y-jogador.y)<660){menorD=dc;melhor=cand;}
          }
          u.alvo=melhor;
        }
        const alvo=u.alvo;
        const perto=alvo&&alvo.vida>0;
        const tx=perto?alvo.x:jogador.x+Math.cos(tempo*2.5+idx*2.1)*86;
        const ty=perto?alvo.y:jogador.y+Math.sin(tempo*2.5+idx*2.1)*64;
        const dx=tx-u.x,dy=ty-u.y,d=Math.hypot(dx,dy)||1;
        const vel=(c.vel||380)*(1+(nv-1)*0.12);
        u.x+=dx/d*Math.min(d,vel*dt);u.y+=dy/d*Math.min(d,vel*dt);u.ang=Math.atan2(dy,dx);
        if(perto&&d<alvo.raio+22&&u.cd<=0){
          u.cd=Math.max(0.28,(c.cd||0.55)*(1-(nv-1)*0.12));
          alvo.vida-=dBase*(c.dano||0.95);alvo.pisca=0.14;aplicarStatusSkill100(alvo,c.status,dBase,nv);
        }
      });
    }else if(ficha.arq==='orbe_atirador'){
      const qtd=(c.qtd||1)+(nv>=3?1:0),raioOrb=c.raioOrb||82;
      motor100Timers[id]=(motor100Timers[id]||0)-dt;
      if(motor100Timers[id]<=0){
        motor100Timers[id]=Math.max(0.5,(c.cd||1.05)*(1-(nv-1)*0.14)*multEcl);
        if(c.cura&&jogador.vida<jogador.vidaMax)jogador.vida=Math.min(jogador.vidaMax,jogador.vida+c.cura);
        const alvo=typeof alvoMaisProximo==='function'?alvoMaisProximo():null;
        if(alvo)for(let i=0;i<qtd;i++){
          const a=tempo*2.4+i*Math.PI*2/qtd,ox=jogador.x+Math.cos(a)*raioOrb,oy=jogador.y+Math.sin(a)*raioOrb;
          criarProjetil(ox,oy,Math.atan2(alvo.y-oy,alvo.x-ox),c.vel||660,dBase*(c.dano||1),c.tipo||'luz',nv+1,{
            fonte:id,corMao:ficha.cor,splash:c.splash||0,vida:1.05,tamanho:0.9+(nv-1)*0.08
          });
        }
      }
    }else if(ficha.arq==='orbe_contato'){
      const qtd=(c.qtd||2)+(nv>=3?1:0),raioOrb=c.raioOrb||88,velAng=(c.velAng||2.8)*(1+(nv-1)*0.15);
      for(let i=0;i<qtd;i++){
        const a=tempo*velAng+i*Math.PI*2/qtd,ox=jogador.x+Math.cos(a)*raioOrb,oy=jogador.y+Math.sin(a)*raioOrb;
        for(const e of inimigos){
          if(e.vida>0&&Math.hypot(e.x-ox,e.y-oy)<e.raio+24&&(!e['orb_'+id]||e['orb_'+id]<=0)){
            e['orb_'+id]=0.45;e.vida-=dBase*(c.dano||1.1);e.pisca=0.12;aplicarStatusSkill100(e,c.status,dBase,nv);
            if(id==='orbe-fogo'&&typeof danoEmArea==='function')danoEmArea(e.x,e.y,72,(c.dano||1.1)*0.55,o=>aplicarStatusSkill100(o,'fogo',dBase,nv),false);
          }
        }
      }
      for(const e of inimigos)if(e['orb_'+id]>0)e['orb_'+id]-=dt;
    }else if(ficha.arq==='rastro_passo'){
      motor100Timers[id]=(motor100Timers[id]||0)-dt;
      const distPasso=Math.hypot(jogador.x-ultimoPassoRastro.x,jogador.y-ultimoPassoRastro.y);
      if(motor100Timers[id]<=0&&distPasso>=26&&motor100Rastros.length<18){
        motor100Timers[id]=c.cd||0.4;
        ultimoPassoRastro={x:jogador.x,y:jogador.y};
        motor100Rastros.push({x:jogador.x,y:jogador.y+12,raio:raioAreaSkill((c.raio||60)+(nv-1)*12),
          dano:dBase*(c.dano||0.75),status:c.status,cor:ficha.cor,vida:2.8+(nv-1)*0.6,tick:0,nv});
      }
    }else if(ficha.arq==='pulso_defesa'){
      motor100Timers[id]=(motor100Timers[id]||0)-dt;
      if(motor100Timers[id]<=0){
        motor100Timers[id]=Math.max(1.6,(c.cd||3.2)*(1-(nv-1)*0.12)*multEcl);
        const raioBase=(c.raio||200)+(nv-1)*25,raioVis=raioAreaSkill(raioBase);
        if(c.cura&&jogador.vida<jogador.vidaMax)jogador.vida=Math.min(jogador.vidaMax,jogador.vida+c.cura*(1+(nv-1)*0.3));
        if(typeof danoEmArea==='function')danoEmArea(jogador.x,jogador.y,raioBase,(c.dano||1.1)*multNv*multTemp,e=>{
          aplicarStatusSkill100(e,c.status,dBase,nv);
          if(c.empurra&&!e.chefe){const a=Math.atan2(e.y-jogador.y,e.x-jogador.x);e.x+=Math.cos(a)*c.empurra;e.y+=Math.sin(a)*c.empurra;}
        },true);
        if(typeof aneis!=='undefined')aneis.push({x:jogador.x,y:jogador.y,raio:22,max:raioVis,cor:'rgba(74,222,128,',vida:0.55});
      }
    }else if(ficha.arq==='contra_ataque'&&c.escudoRegen&&typeof escudo!=='undefined'){
      const teto=45+(nv-1)*25;
      if(escudo<teto)escudo=Math.min(teto,escudo+c.escudoRegen*(1+(nv-1)*0.25)*dt);
    }
  }
}

function dispararContraAtaque100Skills(){
  for(const id of (typeof especiaisLigados!=='undefined'?especiaisLigados:[])){
    const ficha=fichaSkill(id);if(!ficha||ficha.arq!=='contra_ataque')continue;
    const c=ficha.cfg||{},nv=nvSkill(id),raioBase=(c.raio||220)+(nv-1)*30,raioVis=raioAreaSkill(raioBase);
    if(typeof danoEmArea==='function')danoEmArea(jogador.x,jogador.y,raioBase,(c.dano||2)*(1+(nv-1)*0.35),e=>aplicarStatusSkill100(e,c.status,danoAtual(),nv),true);
    if(typeof aneis!=='undefined')aneis.push({x:jogador.x,y:jogador.y,raio:20,max:raioVis,cor:'rgba(250,204,21,',vida:0.6});
  }
}
function dispararAoRolar100Skills(){
  for(const id of (typeof especiaisLigados!=='undefined'?especiaisLigados:[])){
    const ficha=fichaSkill(id);if(!ficha||ficha.arq!=='ao_rolar')continue;
    const c=ficha.cfg||{},nv=nvSkill(id),raioBase=(c.raio||200)+(nv-1)*28,raioVis=raioAreaSkill(raioBase);
    if(c.recargaMult&&jogador)jogador.rolarRecarga*=c.recargaMult;
    if(id==='impulso-relampago'&&typeof efeitosItem!=='undefined')efeitosItem.velocidade=Math.max(efeitosItem.velocidade||0,2.2+nv*0.5);
    if(typeof danoEmArea==='function')danoEmArea(jogador.x,jogador.y,raioBase,(c.dano||1.7)*(1+(nv-1)*0.35),e=>aplicarStatusSkill100(e,c.status,danoAtual(),nv),true);
    const rgb=ficha.cor&&ficha.cor[0]==='#'?[1,3,5].map(i=>parseInt(ficha.cor.slice(i,i+2),16)).join(','):'251,146,60';
    if(typeof aneis!=='undefined')aneis.push({x:jogador.x,y:jogador.y,raio:18,max:raioVis,cor:'rgba('+rgb+',',vida:0.55});
  }
}
function multiplicadorCadencia100Skills(){
  let m=1;
  for(const id of (typeof especiaisLigados!=='undefined'?especiaisLigados:[])){
    const f=fichaSkill(id);if(f&&f.arq==='mod_tiro'&&f.cfg&&f.cfg.cadenciaMult)m*=Math.pow(f.cfg.cadenciaMult,1+(nvSkill(id)-1)*0.25);
  }
  return Math.max(0.45,m);
}
function multiplicadorDano100Skills(){
  let b=1;
  for(const id of (typeof especiaisLigados!=='undefined'?especiaisLigados:[])){
    const f=fichaSkill(id);if(!f||f.arq!=='mod_tiro'||!f.cfg)continue;
    const nv=nvSkill(id);
    if(f.cfg.danoBonus)b+=f.cfg.danoBonus*(1+(nv-1)*0.35);
    if(id==='sede-sangue'&&typeof jogador!=='undefined'&&jogador&&jogador.vidaMax>0){
      const faltando=Math.max(0,1-jogador.vida/jogador.vidaMax);
      b+=faltando*0.42*(1+(nv-1)*0.3);
    }
    if(f.cfg.porCombo&&typeof comboAbates==='number')b+=Math.min(0.6,comboAbates*0.008*nv);
  }
  return b;
}
function chanceCritico100Skills(){
  let c=chanceCriticoSkill();
  for(const id of (typeof especiaisLigados!=='undefined'?especiaisLigados:[])){
    const f=fichaSkill(id);if(f&&f.arq==='mod_tiro'&&f.cfg&&f.cfg.critBonus)c+=f.cfg.critBonus*(1+(nvSkill(id)-1)*0.35);
  }
  return c;
}
function bonusImaXp100Skills(){
  let ima=0,xp=1;
  for(const id of (typeof especiaisLigados!=='undefined'?especiaisLigados:[])){
    const f=fichaSkill(id);if(!f||f.arq!=='mod_tiro'||!f.cfg)continue;
    const nv=nvSkill(id);
    if(f.cfg.imaExtra)ima+=f.cfg.imaExtra*(1+(nv-1)*0.3);
    if(f.cfg.xpBonus)xp+=f.cfg.xpBonus*(1+(nv-1)*0.35);
  }
  return {ima,xp};
}
function aplicarModTiro100Skills(f,e,danoFinal,critico){
  for(const id of (typeof especiaisLigados!=='undefined'?especiaisLigados:[])){
    const fi=fichaSkill(id);if(!fi||fi.arq!=='mod_tiro'||!fi.cfg)continue;
    const c=fi.cfg,nv=nvSkill(id),m=1+(nv-1)*0.35;
    if(c.aplicaFogo)e.queimando=Math.max(e.queimando||0,3*m);
    if(c.bonusQueimando&&e.queimando>0)e.vida-=danoFinal*c.bonusQueimando*m;
    if(c.aplicaVeneno){e.veneno=Math.max(e.veneno||0,4*m);e.venenoDano=Math.max(e.venenoDano||0,danoAtual()*0.45*m);}
    if(c.rouboPct&&jogador.vida<jogador.vidaMax)jogador.vida=Math.min(jogador.vidaMax,jogador.vida+Math.min(5,danoFinal*c.rouboPct*m));
    if(c.marcaDano){e.marca100=(e.marca100||0)+1;if(e.marca100>=3){e.marca100=0;if(typeof danoEmArea==='function')danoEmArea(e.x,e.y,95,(c.marcaDano||0.8)*m,null,false);if(typeof aneis!=='undefined')aneis.push({x:e.x,y:e.y,raio:10,max:95,cor:'rgba(250,204,21,',vida:0.4});}else e.vida-=danoFinal*c.marcaDano*0.25*m;}
    if(c.bonusMultiStatus){const st=(e.queimando>0?1:0)+(e.lento>0?1:0)+(e.veneno>0?1:0)+(e.medo>0?1:0)+(e.marcadoLuz>0?1:0);if(st>=2)e.vida-=danoFinal*c.bonusMultiStatus*m;}
    if(c.executaLimiar&&!e.chefe&&e.vida>0&&e.vida<=e.vidaMax*Math.min(0.35,c.executaLimiar*m)){e.vida=0;if(typeof danoEmArea==='function')danoEmArea(e.x,e.y,90,1.1*m,null,false);if(typeof aneis!=='undefined')aneis.push({x:e.x,y:e.y,raio:8,max:90,cor:'rgba(250,204,21,',vida:0.45});}
    if(c.splashPct&&typeof explodir==='function')explodir(e.x,e.y,raioAreaSkill(c.splashRaio||85),danoFinal*c.splashPct*m,e);
    if(c.critRaio&&critico){
      let p=null,md=260;for(const o of inimigos)if(o!==e&&o.vida>0){const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<md){md=d;p=o;}}
      if(p){p.vida-=danoFinal*0.75*m;p.pisca=0.14;motor100Feixes.push({x1:e.x,y1:e.y,x2:p.x,y2:p.y,cor:'#fde047',larg:2.8,vida:0.22,zigue:true});}
    }
    if(c.ouroPorAbate&&e.vida<=0)ouroExtra+=c.ouroPorAbate*m;
  }
}
function desenharMotor100Skills(camX,camY){
  if(typeof ctx==='undefined'||!jogador)return;
  for(const r of motor100Rastros){
    const x=r.x-camX,y=r.y-camY;
    ctx.globalAlpha=Math.min(0.42,r.vida*0.2);ctx.fillStyle=r.cor;
    ctx.beginPath();ctx.ellipse(x,y,r.raio,r.raio*0.5,0,0,7);ctx.fill();ctx.globalAlpha=1;
  }
  for(const id of (typeof especiaisLigados!=='undefined'?especiaisLigados:[])){
    const f=fichaSkill(id);if(!f||!f.arq)continue;
    const c=f.cfg||{},nv=nvSkill(id);
    if(f.arq==='zona_campo'){
      const x=jogador.x-camX,y=jogador.y-camY,raio=raioAreaSkill((c.raio||190)+(nv-1)*24);
      ctx.strokeStyle=f.cor;ctx.globalAlpha=0.32+0.12*Math.sin(tempo*5);ctx.lineWidth=2.5;
      ctx.beginPath();ctx.ellipse(x,y+12,raio,raio*0.58,0,0,7);ctx.stroke();
      ctx.globalAlpha=0.08;ctx.fillStyle=f.cor;ctx.fill();ctx.globalAlpha=1;
      for(let i=0;i<6;i++){const a=tempo*1.8+i*Math.PI/3;ctx.fillStyle=f.cor;ctx.beginPath();
        ctx.arc(x+Math.cos(a)*raio*0.78,y+12+Math.sin(a)*raio*0.44,3,0,7);ctx.fill();}
    }else if(f.arq==='orbe_atirador'||f.arq==='orbe_contato'){
      const qtd=(c.qtd||1)+(nv>=3?1:0),raioOrb=c.raioOrb||82,vel=c.velAng||2.4;
      for(let i=0;i<qtd;i++){
        const a=tempo*vel+i*Math.PI*2/qtd,x=jogador.x+Math.cos(a)*raioOrb-camX,y=jogador.y+Math.sin(a)*raioOrb-camY;
        ctx.fillStyle=f.cor;ctx.globalAlpha=0.32;ctx.beginPath();ctx.arc(x,y,14,0,7);ctx.fill();ctx.globalAlpha=1;
        ctx.beginPath();ctx.arc(x,y,8.5,0,7);ctx.fill();
        ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(x-2.5,y-2.5,3,0,7);ctx.fill();
      }
    }
  }
  for(const lista of Object.values(motor100Invoc)){
    for(const u of lista){
      const x=u.x-camX,y=u.y-camY;
      ctx.save();ctx.translate(x,y);ctx.rotate(u.ang);
      ctx.fillStyle=u.cor;ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=1.5;
      if(u.visual==='espada'){
        ctx.beginPath();ctx.moveTo(18,0);ctx.lineTo(-10,-5);ctx.lineTo(-14,0);ctx.lineTo(-10,5);ctx.closePath();ctx.fill();ctx.stroke();
      }else if(u.visual==='fenix'||u.visual==='corvo'){
        const asa=Math.sin(tempo*18)*8;
        ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-8,-14+asa);ctx.lineTo(-4,0);ctx.lineTo(-8,14-asa);ctx.closePath();ctx.fill();ctx.stroke();
      }else{
        ctx.beginPath();ctx.ellipse(0,0,12,7,0,0,7);ctx.fill();ctx.stroke();
        ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(6,-2,2,0,7);ctx.fill();
      }
      ctx.restore();
    }
  }
  for(const fx of motor100Feixes){
    ctx.save();ctx.strokeStyle=fx.cor;ctx.globalAlpha=Math.min(1,fx.vida*3.5);ctx.lineWidth=fx.larg||3;ctx.lineCap='round';
    const x1=fx.x1-camX,y1=fx.y1-camY,x2=fx.x2-camX,y2=fx.y2-camY;
    ctx.beginPath();ctx.moveTo(x1,y1);
    if(fx.zigue){const mx=(x1+x2)/2+(Math.random()-0.5)*28,my=(y1+y2)/2+(Math.random()-0.5)*28;ctx.lineTo(mx,my);}
    ctx.lineTo(x2,y2);ctx.stroke();
    if(fx.circ){ctx.lineWidth=2;ctx.beginPath();ctx.arc(x2,y2,fx.circ*0.55,0,7);ctx.stroke();}
    ctx.restore();
  }
}
function desenharFormaSkillExtra(f){
  if(!f||!f.formaVisual)return false;
  const cor=f.corMao||'#fde047';
  if(f.formaVisual==='chakram'||f.formaVisual==='serra'){
    ctx.rotate(tempo*18);ctx.strokeStyle=cor;ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(0,0,12,0,7);ctx.stroke();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,4,0,7);ctx.fill();return true;
  }
  if(f.formaVisual==='estrela'){
    ctx.rotate(tempo*10);ctx.fillStyle=cor;ctx.beginPath();
    for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?5:12;i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);}
    ctx.closePath();ctx.fill();return true;
  }
  if(f.formaVisual==='bumerangue'){
    ctx.rotate(tempo*15);ctx.strokeStyle=cor;ctx.lineWidth=4.5;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(-11,-7);ctx.quadraticCurveTo(4,0,-11,7);ctx.stroke();return true;
  }
  return false;
}
