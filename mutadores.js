// mutadores.js — v20.0: Aleatoriedade viva por partida (Mutadores da Noite,
// Afixos de Chefes, agenda sorteada, 4 novos inimigos e Grimório das 100 Skills).
'use strict';

const MUTADORES_NOITE=[
 {id:'hordaElites',nome:'Horda de Elites',cor:'#facc15',desc:'Elites surgem 2x mais rápido e derrubam mais baús'},
 {id:'tempestadeElemental',nome:'Tempestade Elemental',cor:'#c084fc',desc:'Dano de skills +25% e reações elementais turbinadas'},
 {id:'noiteFrenetica',nome:'Noite Frenética',cor:'#fb923c',desc:'Tudo 15% mais rápido e +30% de XP'},
 {id:'luaDourada',nome:'Lua Dourada',cor:'#fde047',desc:'+45% de ouro ganho na partida'},
 {id:'furiaCritica',nome:'Fúria dos Críticos',cor:'#f87171',desc:'+12% de chance crítica para o arqueiro'},
 {id:'eclipseArcano',nome:'Eclipse Arcano',cor:'#a855f7',desc:'Horda mais densa, mas skills recarregam e pulsam mais rápido'},
 {id:'mareMagnetica',nome:'Maré Magnética',cor:'#67e8f9',desc:'Orbes de XP e itens são puxados de muito longe'},
 {id:'chuvaReliquias',nome:'Chuva de Relíquias',cor:'#f0abfc',desc:'Começa a noite já com 1 relíquia aleatória'},
 {id:'cacaChefe',nome:'Caçada aos Chefes',cor:'#fca5a5',desc:'Chefes têm +20% vida mas derrubam o dobro de evoluções'},
 {id:'sangueVampirico',nome:'Noite Vampírica',cor:'#fb7185',desc:'Abates curam 1 de vida e inimigos batem +12% forte'}
];

const AFIXOS_CHEFE=[
 {id:'escudado',nome:'Escudado',cor:'#7dd3fc',desc:'ergue escudo periódico'},
 {id:'veloz',nome:'Veloz',cor:'#6ee7b7',desc:'+25% velocidade'},
 {id:'invocador',nome:'Invocador',cor:'#c084fc',desc:'chama reforços na batalha'},
 {id:'explosivo',nome:'Explosivo',cor:'#fb923c',desc:'solta ondas flamejantes'},
 {id:'vampirico',nome:'Vampírico',cor:'#fb7185',desc:'drena vida ao acertar'},
 {id:'teletransportador',nome:'Fantasmagórico',cor:'#e2e8f0',desc:'teleporta para perto'}
];

let mutadoresAtuaisNoite=[];
function sortearMutadoresNoite(semente,noite){
  const rng=typeof rngSemente==='function'?rngSemente((semente>>>0)^0xA55A3C3C):Math.random;
  const qtd=noite>=3?2:1;
  const copia=MUTADORES_NOITE.slice();
  const escolhidos=[];
  while(escolhidos.length<qtd&&copia.length){
    const idx=Math.floor(rng()*copia.length);
    escolhidos.push(copia.splice(idx,1)[0]);
  }
  mutadoresAtuaisNoite=escolhidos;
  return escolhidos;
}
function temMutador(id){return mutadoresAtuaisNoite.some(m=>m.id===id);}
function resumoMutadoresTexto(){
  return mutadoresAtuaisNoite.map(m=>m.nome+' ('+m.desc+')').join(' · ');
}

function agendaChefesDaNoite(semente,cap){
  const rng=typeof rngSemente==='function'?rngSemente((semente>>>0)^0xB0551234):Math.random;
  const pool=['gorg','bruxa','cavaleiro'];
  const chefeCap=cap===3?'cavaleiro':cap===2?'bruxa':'gorg';
  const sorteados=[chefeCap];
  for(let i=0;i<4;i++)sorteados.push(pool[Math.floor(rng()*pool.length)]);
  return [[120,sorteados[0],0.42],[240,sorteados[1],0.65],[360,sorteados[2],0.90],[480,sorteados[3],1.15],[600,sorteados[4],1.38]];
}

function aplicarAfixosChefe(chefe){
  if(!chefe)return;
  const noite=typeof nivelNoiteCampanha==='function'?nivelNoiteCampanha():1;
  if(noite<2&&!modoInfinito)return;
  const qtd=noite>=5||modoInfinito?2:1;
  const copia=AFIXOS_CHEFE.slice();
  chefe.afixos=[];
  for(let i=0;i<qtd&&copia.length;i++){
    const af=copia.splice(Math.floor(Math.random()*copia.length),1)[0];
    chefe.afixos.push(af.id);
    if(af.id==='veloz')chefe.velocidade*=1.25;
    if(af.id==='escudado'){chefe.vida*=1.2;chefe.vidaMax*=1.2;}
  }
  if(chefe.afixos.length){
    chefe.afixoTimer=6;
    const nomes=chefe.afixos.map(id=>(AFIXOS_CHEFE.find(a=>a.id===id)||{}).nome||id);
    chefe.nome+=' ['+nomes.join(' + ')+']';
  }
}

function atualizarAfixosChefe(e,dt){
  if(!e||!e.chefe||!Array.isArray(e.afixos)||!e.afixos.length)return;
  e.afixoTimer=(e.afixoTimer||6)-dt;
  if(e.afixoTimer>0)return;
  e.afixoTimer=6.5;
  if(e.afixos.includes('escudado')&&e.vida<e.vidaMax){
    e.vida=Math.min(e.vidaMax,e.vida+e.vidaMax*0.045);
    if(typeof aneis!=='undefined')aneis.push({x:e.x,y:e.y,raio:24,max:110,cor:'rgba(125,211,252,',vida:0.55});
  }
  if(e.afixos.includes('invocador')){for(let i=0;i<3&&inimigos.length<110;i++)nascerInimigo();}
  if(e.afixos.includes('explosivo')){
    if(typeof registrarTelegrafo==='function')registrarTelegrafo(e.x,e.y,95,0.55,'#fb923c');
    for(let i=0;i<6;i++){const a=i*Math.PI/3;magias.push({x:e.x,y:e.y,vx:Math.cos(a)*260,vy:Math.sin(a)*260,vida:1.9,dano:18,icone:'🔥'});}
  }
  if(e.afixos.includes('teletransportador')&&typeof jogador!=='undefined'&&jogador){
    const a=Math.random()*Math.PI*2;
    e.x=jogador.x+Math.cos(a)*260;e.y=jogador.y+Math.sin(a)*260;
    if(typeof registrarTelegrafo==='function')registrarTelegrafo(e.x,e.y,62,0.45,'#e2e8f0');
    if(typeof aneis!=='undefined')aneis.push({x:e.x,y:e.y,raio:16,max:120,cor:'rgba(226,232,240,',vida:0.6});
  }
}

// ===== 4 novos inimigos (v20.0): esqueleto, golem (divide em 2 miniGolem), assassino e necromante =====
function atualizarNovoInimigo(e,dx,dy,m,dt,vx,vy){
  if(e.tipo==='esqueleto'){
    e.magiaTimer-=dt;
    if(m<280){vx*=-0.5;vy*=-0.5;}
    if(e.magiaTimer<=0&&m<480){e.magiaTimer=2.5;
      magias.push({x:e.x,y:e.y,vx:dx/m*310,vy:dy/m*310,vida:2.0,dano:14});}
  }else if(e.tipo==='assassino'){
    e.dashTimer=(e.dashTimer||2.4)-dt;
    if(e.dashTimer<=0&&m<360){e.dashTimer=2.8;e.dashAtivo=0.35;e.dashX=dx/m;e.dashY=dy/m;
      if(typeof registrarTelegrafo==='function')registrarTelegrafo(e.x+e.dashX*95,e.y+e.dashY*95,32,0.35,'#e879f9');}
    if(e.dashAtivo>0){e.dashAtivo-=dt;vx=e.dashX*420;vy=e.dashY*420;}
  }else if(e.tipo==='necromante'){
    e.magiaTimer-=dt;
    if(m<320){vx*=-0.55;vy*=-0.55;}
    if(e.magiaTimer<=0&&inimigos.length<105){e.magiaTimer=5.2;
      nascerInimigo({tipo:'esqueleto',angulo:Math.random()*Math.PI*2,extra:-140});
      if(typeof aneis!=='undefined')aneis.push({x:e.x,y:e.y,raio:10,max:90,cor:'rgba(168,85,247,',vida:0.5});}
  }
  return [vx,vy];
}
function aoMorrerNovoInimigo(e){
  if(e.tipo==='golem'&&inimigos.length<106){
    for(const lado of [-24,24]){
      inimigos.push({x:e.x+lado,y:e.y,tipo:'miniGolem',raio:15,vida:e.vidaMax*0.32,vidaMax:e.vidaMax*0.32,
        velocidade:88,dano:e.dano*0.65,ataqueTimer:0.4,pisca:0.2,fase:Math.random()*6,lento:0,queimando:0,veneno:0,venenoDano:0,magiaTimer:3});
    }
  }
}

// ===== Grimório das 100 Skills + Descoberta + Troca/Surpresa na Partida =====
function registrarSkillDescoberta(id){
  if(typeof perfil==='undefined'||!perfil||!id)return;
  if(!Array.isArray(perfil.skillsDescobertas))perfil.skillsDescobertas=[];
  if(!perfil.skillsDescobertas.includes(id)){
    perfil.skillsDescobertas.push(id);
    if(typeof salvarPerfil==='function')salvarPerfil();
  }
}
function sortearNovaSkillNaPartida(){
  if(typeof POOL_SKILLS==='undefined'||typeof especiaisAtivos==='undefined')return null;
  const fora=POOL_SKILLS.map(s=>s.id).filter(id=>!especiaisAtivos.includes(id));
  if(!fora.length)return null;
  const nova=fora[Math.floor(Math.random()*fora.length)];
  const teto=typeof TAMANHO_MAO_SKILLS==='number'?TAMANHO_MAO_SKILLS:12;
  if(especiaisAtivos.length<teto){
    especiaisAtivos.push(nova);
  }else{
    // Troca uma skill desligada (nunca substitui skill que o jogador ligou!)
    const desligadas=especiaisAtivos.filter(id=>typeof especiaisLigados==='undefined'||!especiaisLigados.includes(id));
    if(!desligadas.length)return null;
    const sair=desligadas[Math.floor(Math.random()*desligadas.length)];
    especiaisAtivos[especiaisAtivos.indexOf(sair)]=nova;
  }
  if(typeof especiaisColetados!=='undefined'&&!especiaisColetados.includes(nova))especiaisColetados.push(nova);
  registrarSkillDescoberta(nova);
  if(typeof atualizarBotoesEspeciais==='function')atualizarBotoesEspeciais();
  return fichaSkill(nova);
}
function mostrarGrimorio(filtroFam){
  const resumo=document.getElementById('grimorioResumo');
  const lista=document.getElementById('grimorioItens');
  const prog=document.getElementById('grimorioProgresso');
  if(!resumo||!lista||typeof POOL_SKILLS==='undefined')return;
  const famAtiva=filtroFam||'todas';
  const filtros=document.querySelectorAll('#grimorioFiltros [data-fam]');
  filtros.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.fam===famAtiva?'true':'false'));
  const desc=Array.isArray(perfil.skillsDescobertas)?perfil.skillsDescobertas:[];
  const pct=Math.round((desc.length/Math.max(1,POOL_SKILLS.length))*100);
  if(prog)prog.style.width=pct+'%';
  resumo.textContent=desc.length+' de '+POOL_SKILLS.length+' descobertas ('+pct+'%) · 12 sorteadas por noite';
  const famLabel={campo:'Campo',trajetoria:'Trajetória',elemental:'Elemental',suporte:'Suporte',defesa:'Defesa',orbe:'Orbe'};
  const filtradas=famAtiva!=='todas'?POOL_SKILLS.filter(s=>s.familia===famAtiva):POOL_SKILLS;
  lista.innerHTML=filtradas.map(s=>{
    const viu=desc.includes(s.id);
    const nv=typeof nivelEspecial==='function'?nivelEspecial(s.id):1;
    return '<div class="grimCard'+(viu?' vista':'')+'" style="--sc:'+s.cor+'">'+
      '<div class="grimTopo"><b>'+iconeUI(s.icone,'icoHud')+' '+s.nome+'</b><span class="grimTag">'+(famLabel[s.familia]||s.familia)+' · Nv '+nv+'</span></div>'+
      '<div class="grimDesc">'+s.descricao+'</div>'+
      '<div class="grimMeta">'+s.etiquetas.join(' · ')+(viu?'':' · bloqueada até sortear')+'</div></div>';
  }).join('');
}
