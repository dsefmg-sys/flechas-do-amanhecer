// sons-party.js — bancos sonoros gerados do Party (v18.7)
// Estátua Musical: 15 ritmos de verdade (andamento, escala, padrão e timbre
// próprios, gerados no aparelho com WebAudio, sem arquivo) × 7 poses de
// congelar = 105 cartas únicas. A carta muda a música que toca E a pose que
// o grupo tem que segurar quando ela para sem avisar — não é enchimento.
const RITMOS_ESTATUA=[
 {nome:'Forró pé-de-serra',bpm:150,raiz:392,timbre:'triangle',padrao:[0,null,4,7, 9,7,4,null, 0,null,4,7, 12,9,7,4]},
 {nome:'Samba de roda',bpm:132,raiz:440,timbre:'square',padrao:[0,4,null,7, 4,null,9,7, 0,4,null,7, 12,null,9,7]},
 {nome:'Frevo rasgado',bpm:168,raiz:466,timbre:'sawtooth',padrao:[0,4,7,12, 11,7,4,7, 0,4,7,12, 14,12,11,7]},
 {nome:'Marchinha de carnaval',bpm:120,raiz:523,timbre:'triangle',padrao:[0,0,7,7, 9,9,7,null, 5,5,4,4, 2,2,0,null]},
 {nome:'Baião do sertão',bpm:108,raiz:349,timbre:'triangle',padrao:[0,null,null,10, null,7,null,5, 0,null,null,10, 7,5,3,null]},
 {nome:'Xote agarradinho',bpm:96,raiz:330,timbre:'sine',padrao:[0,null,4,null, 7,null,4,null, 5,null,9,null, 7,null,4,null]},
 {nome:'Batida de festa',bpm:128,raiz:294,timbre:'square',padrao:[-12,null,0,null, -12,null,3,null, -10,null,0,null, -12,null,5,3]},
 {nome:'Rock de garagem',bpm:140,raiz:262,timbre:'sawtooth',padrao:[0,0,null,0, 3,3,null,5, 0,0,null,0, 10,7,5,3]},
 {nome:'Valsa maluca',bpm:90,raiz:392,timbre:'sine',padrao:[0,null,null,4,null,null, 7,null,null,4,null,null, 5,null,null,4,null,null]},
 {nome:'Reggae tranquilo',bpm:84,raiz:311,timbre:'triangle',padrao:[null,null,7,null, null,null,4,null, null,null,9,null, null,null,7,4]},
 {nome:'Sertanejo de viola',bpm:116,raiz:370,timbre:'triangle',padrao:[0,7,4,7, 9,7,4,2, 0,7,4,7, 12,9,7,4]},
 {nome:'Axé de trio elétrico',bpm:144,raiz:415,timbre:'square',padrao:[0,null,7,0, null,9,7,null, 0,null,7,0, 12,null,9,7]},
 {nome:'Pagode de mesa',bpm:104,raiz:349,timbre:'triangle',padrao:[0,4,null,4, 7,null,4,null, 5,9,null,9, 7,null,4,2]},
 {nome:'Ciranda da praia',bpm:92,raiz:440,timbre:'sine',padrao:[0,2,4,5, 4,2,0,null, 0,2,4,7, 5,4,2,null]},
 {nome:'Disco espelhada',bpm:118,raiz:330,timbre:'square',padrao:[-12,null,12,null, -12,null,10,null, -12,null,12,null, 15,null,12,10]}
];
const POSES_ESTATUA=[
 'uma garça num pé só','um robô sem bateria','uma estátua de museu',
 'um flamingo tomando sol','um super-herói pousando',
 'uma árvore balançando no vento','um pinguim enfileirado'
];
const BANCO_ESTATUA=[];
for(const r of RITMOS_ESTATUA)for(const p of POSES_ESTATUA)
  BANCO_ESTATUA.push(r.nome+' · congele como '+p);
function ritmoEstatua(item){
  const nome=String(item||'').split(' · ')[0];
  return RITMOS_ESTATUA.find(r=>r.nome===nome)||RITMOS_ESTATUA[0];
}
function poseEstatua(item){
  const m=String(item||'').match(/congele como (.+)$/);
  return m?m[1]:POSES_ESTATUA[0];
}
// Sequência tocável por tocarSequenciaParty: [frequência, duração, timbre].
// O padrão repete até passar da parada surpresa (4–9s); quem para é o timer.
function sequenciaEstatua(item){
  const r=ritmoEstatua(item),passo=30/r.bpm,notas=[];
  for(let volta=0;volta<6;volta++)
    for(const semi of r.padrao)
      notas.push(semi===null?[0,passo]:[Math.round(r.raiz*Math.pow(2,semi/12)),passo,r.timbre]);
  return notas;
}
// Adivinhe o Som (v18.8): 105 sons distintos gerados no aparelho, 7 categorias
// x 15. Cada carta tem receita própria [nome,categoria,tipo,freqA,freqB,vezes,
// duração,timbre]; o tipo é o gesto sonoro (latido pulsa, sirene alterna, chuva
// é ruído filtrado...). A categoria vira a dica opcional do jogo — sem dica, só
// o ouvido decide. Nada de variação de tom contando como carta nova.
const SONS_ADIVINHE=[
 // Animais
 ['Gato miando','Animais','gliss',700,980,2,.5,'sawtooth'],['Cachorro latindo','Animais','pulso',220,0,3,.16,'square'],
 ['Galo cantando','Animais','sobe',520,0,5,.22,'sawtooth'],['Pato grasnando','Animais','alterna',300,220,4,.18,'square'],
 ['Vaca mugindo','Animais','gliss',150,95,2,.9,'sawtooth'],['Cavalo galopando','Animais','galope',180,140,4,.09,'square'],
 ['Sapo coaxando','Animais','pulso',175,0,4,.22,'square'],['Grilo cantando','Animais','pulso',4200,0,14,.07,'sine'],
 ['Abelha zumbindo','Animais','alterna',215,235,10,.16,'sawtooth'],['Leão rugindo','Animais','gliss',75,55,2,1.1,'sawtooth'],
 ['Macaco guinchando','Animais','vaivem',900,1500,4,.2,'square'],['Coruja piando','Animais','pulso',395,0,3,.4,'sine'],
 ['Passarinho assobiando','Animais','sobe',2400,0,6,.14,'sine'],['Porco grunhindo','Animais','pulso',125,0,4,.18,'square'],
 ['Cobra chiando','Animais','ruido',5200,0,3,.7,''],
 // Natureza
 ['Chuva caindo','Natureza','ruido',750,0,1,2.4,''],['Ondas do mar','Natureza','ruido',420,0,3,1.1,''],
 ['Trovão longe','Natureza','ruido',130,0,1,2.2,''],['Vento forte','Natureza','ruido',320,0,2,1.4,''],
 ['Rio correndo','Natureza','ruido',950,0,1,2.2,''],['Cachoeira','Natureza','ruido',1500,0,1,2.4,''],
 ['Fogo crepitando','Natureza','ruido',2300,0,9,.16,''],['Gelo rachando','Natureza','estouro',2800,0,5,.06,'square'],
 ['Pedra caindo na água','Natureza','gliss',880,290,2,.45,'sine'],['Folhas farfalhando','Natureza','ruido',2600,0,5,.4,''],
 ['Gota pingando','Natureza','pulso',1250,0,4,.12,'sine'],['Terremoto tremendo','Natureza','gliss',48,38,2,1.3,'sawtooth'],
 ['Vulcão em erupção','Natureza','ruido',170,0,2,1.5,''],['Relâmpago estalando','Natureza','estouro',3400,0,3,.05,'square'],
 ['Brisa nas árvores','Natureza','ruido',620,0,4,.7,''],
 // Casa e cozinha
 ['Telefone tocando','Casa e cozinha','alterna',1046,1046,6,.13,'square'],['Despertador tocando','Casa e cozinha','pulso',1560,0,10,.09,'square'],
 ['Micro-ondas apitando','Casa e cozinha','pulso',1010,0,3,.28,'sine'],['Chaleira apitando','Casa e cozinha','gliss',1750,2350,2,.8,'sine'],
 ['Torneira pingando','Casa e cozinha','pulso',980,0,5,.1,'sine'],['Porta rangendo','Casa e cozinha','gliss',320,175,2,.8,'sawtooth'],
 ['Batida na porta','Casa e cozinha','batida',92,0,3,.14,'sine'],['Campainha ding-dong','Casa e cozinha','alterna',880,659,2,.55,'sine'],
 ['Liquidificador ligado','Casa e cozinha','gliss',125,190,2,1.1,'sawtooth'],['Aspirador de pó','Casa e cozinha','ruido',540,0,1,2.2,''],
 ['Máquina de lavar','Casa e cozinha','alterna',88,118,6,.35,'sawtooth'],['Panela de pressão chiando','Casa e cozinha','ruido',3200,0,1,2.2,''],
 ['Pipoca estourando','Casa e cozinha','estouro',1050,0,9,.05,'square'],['Copo quebrando','Casa e cozinha','ruido',3800,0,4,.22,''],
 ['Relógio cuco','Casa e cozinha','alterna',740,587,3,.32,'triangle'],
 // Transporte
 ['Motor de carro','Transporte','gliss',70,165,2,1.2,'sawtooth'],['Buzina de carro','Transporte','pulso',372,0,2,.55,'square'],
 ['Sirene de ambulância','Transporte','alterna',700,950,6,.32,'triangle'],['Apito de trem','Transporte','gliss',620,780,2,.9,'triangle'],
 ['Trem nos trilhos','Transporte','galope',130,105,6,.1,'square'],['Avião decolando','Transporte','gliss',240,720,1,2.2,'sawtooth'],
 ['Helicóptero voando','Transporte','pulso',92,0,16,.09,'square'],['Moto acelerando','Transporte','gliss',95,310,3,.7,'sawtooth'],
 ['Sininho de bicicleta','Transporte','sino',2093,0,3,.5,'sine'],['Ônibus freando','Transporte','gliss',1450,880,2,.9,'sine'],
 ['Apito de navio','Transporte','pulso',112,0,2,1.1,'sine'],['Foguete lançando','Transporte','ruido',210,0,1,2.6,''],
 ['Carro de corrida passando','Transporte','vaivem',180,520,2,.8,'sawtooth'],['Trator trabalhando','Transporte','pulso',58,0,10,.18,'square'],
 ['Skate rolando','Transporte','ruido',850,0,5,.45,''],
 // Instrumentos
 ['Piano tocando','Instrumentos','sobe',262,0,7,.3,'triangle'],['Violão dedilhado','Instrumentos','sobe',196,0,6,.34,'triangle'],
 ['Bateria tocando','Instrumentos','galope',95,240,6,.12,'sine'],['Trompete tocando','Instrumentos','pulso',466,0,4,.36,'sawtooth'],
 ['Flauta tocando','Instrumentos','gliss',1318,1760,3,.5,'sine'],['Violino tocando','Instrumentos','gliss',660,880,3,.65,'sawtooth'],
 ['Saxofone tocando','Instrumentos','alterna',392,523,5,.38,'sawtooth'],['Gaita tocando','Instrumentos','alterna',523,659,6,.26,'square'],
 ['Tamborim tocando','Instrumentos','pulso',720,0,12,.07,'square'],['Pandeiro tocando','Instrumentos','ruido',3100,0,8,.14,''],
 ['Triângulo tocando','Instrumentos','sino',3150,0,4,.6,'sine'],['Xilofone tocando','Instrumentos','desce',1568,0,6,.28,'sine'],
 ['Harpa tocando','Instrumentos','sobe',523,0,9,.24,'sine'],['Sanfona tocando','Instrumentos','alterna',392,494,6,.3,'sawtooth'],
 ['Berimbau tocando','Instrumentos','gliss',185,247,5,.34,'triangle'],
 // Cidade e alertas
 ['Sino da igreja','Cidade e alertas','sino',659,0,3,.95,'sine'],['Sirene de polícia','Cidade e alertas','alterna',620,1240,8,.22,'square'],
 ['Sirene de bombeiros','Cidade e alertas','gliss',650,1100,3,.65,'triangle'],['Alarme de carro','Cidade e alertas','alterna',820,1220,8,.2,'square'],
 ['Apito do guarda','Cidade e alertas','pulso',2210,0,3,.3,'square'],['Semáforo de pedestre','Cidade e alertas','pulso',1240,0,8,.11,'sine'],
 ['Caixa registradora','Cidade e alertas','sino',1568,0,2,.45,'sine'],['Elevador chegando','Cidade e alertas','pulso',987,0,2,.5,'sine'],
 ['Metrô chegando','Cidade e alertas','ruido',480,0,2,1.2,''],['Britadeira de obra','Cidade e alertas','pulso',105,0,18,.07,'square'],
 ['Martelo batendo prego','Cidade e alertas','batida',210,0,5,.1,'square'],['Serra elétrica','Cidade e alertas','gliss',205,285,2,1.1,'sawtooth'],
 ['Furadeira furando','Cidade e alertas','gliss',305,430,2,1.0,'sawtooth'],['Fogos de artifício','Cidade e alertas','estouro',1500,0,6,.09,'square'],
 ['Anúncio de aeroporto','Cidade e alertas','sobe',784,0,3,.38,'sine'],
 // Corpo e festa
 ['Palmas batendo','Corpo e festa','ruido',1650,0,6,.13,''],['Assobio de pessoa','Corpo e festa','gliss',1900,2600,2,.55,'sine'],
 ['Espirro','Corpo e festa','ruido',1900,0,2,.32,''],['Tosse','Corpo e festa','ruido',900,0,3,.2,''],
 ['Bocejo','Corpo e festa','gliss',520,260,2,.85,'triangle'],['Gargalhada','Corpo e festa','desce',740,0,6,.16,'square'],
 ['Choro de bebê','Corpo e festa','vaivem',620,880,4,.42,'sawtooth'],['Beijo estalado','Corpo e festa','pulso',1750,0,3,.09,'sine'],
 ['Coração batendo','Corpo e festa','galope',62,52,5,.14,'sine'],['Ronco dormindo','Corpo e festa','gliss',82,60,3,.75,'sawtooth'],
 ['Soluço','Corpo e festa','gliss',480,920,4,.16,'square'],['Torcida gritando','Corpo e festa','ruido',1050,0,2,1.2,''],
 ['Balão estourando','Corpo e festa','ruido',2400,0,1,.28,''],['Vuvuzela tocando','Corpo e festa','pulso',233,0,2,1.0,'sawtooth'],
 ['Sino de Natal','Corpo e festa','sino',2637,0,5,.42,'sine']
];
const BANCO_SOM=SONS_ADIVINHE.map(s=>s[0]);
function receitaSom(item){return SONS_ADIVINHE.find(s=>s[0]===item)||SONS_ADIVINHE[0];}
function dicaSom(item){return receitaSom(item)[1];}
function sequenciaSom(item){
  const [, ,tipo,a,b,n,d,timbre]=receitaSom(item),notas=[];
  for(let i=0;i<n;i++){
    if(tipo==='pulso')notas.push([a,d,timbre],[0,Math.max(.05,d*.55)]);
    else if(tipo==='batida')notas.push([a,d,timbre],[0,.22]);
    else if(tipo==='sino')notas.push([a,d,timbre],[0,.12]);
    else if(tipo==='gliss')notas.push([a,d,timbre,b],[0,.18]);
    else if(tipo==='vaivem')notas.push([a,d,timbre,b],[b,d,timbre,a],[0,.12]);
    else if(tipo==='alterna')notas.push([i%2?b:a,d,timbre]);
    else if(tipo==='sobe')notas.push([Math.round(a*Math.pow(2,[0,2,4,7,9,12,14,16,19][i%9]/12)),d,timbre]);
    else if(tipo==='desce')notas.push([Math.round(a*Math.pow(2,-[0,2,4,7,9,12][i%6]/12)),d,timbre]);
    else if(tipo==='galope')notas.push([a,d,timbre],[b,d,timbre],[0,.24]);
    else if(tipo==='estouro')notas.push([Math.round(a*(1+((i*37)%5)*.22)),d,timbre],[0,.09+((i*53)%4)*.07]);
    else if(tipo==='ruido')notas.push([a,0,'ruido',d],[0,n>1?.14:0]);
  }
  return notas;
}
if(typeof globalThis!=='undefined'){
  globalThis.RITMOS_ESTATUA=RITMOS_ESTATUA;
  globalThis.POSES_ESTATUA=POSES_ESTATUA;
  globalThis.BANCO_ESTATUA=BANCO_ESTATUA;
  globalThis.ritmoEstatua=ritmoEstatua;
  globalThis.poseEstatua=poseEstatua;
  globalThis.sequenciaEstatua=sequenciaEstatua;
  globalThis.SONS_ADIVINHE=SONS_ADIVINHE;
  globalThis.BANCO_SOM=BANCO_SOM;
  globalThis.dicaSom=dicaSom;
  globalThis.sequenciaSom=sequenciaSom;
}
if(typeof module!=='undefined'&&module.exports)
  module.exports={RITMOS_ESTATUA,POSES_ESTATUA,BANCO_ESTATUA,ritmoEstatua,poseEstatua,sequenciaEstatua,SONS_ADIVINHE,BANCO_SOM,dicaSom,sequenciaSom};
