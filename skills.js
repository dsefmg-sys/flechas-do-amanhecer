// v17.7 Motor do pool de skills (pedidos do Darlan 07:54): catalogo unico
// das skills liga/desliga estilo gemas, rumo a ~100 com qualidade em todas.
// Nesta rodada o pool honesto e 9/100: os 9 especiais existentes convertidos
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
  custo:{entidades:1,particulasFrame:5,vozes:2,projeteis:6},sinergias:['luz','invocacao','projetil']}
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
