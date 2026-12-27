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
if(typeof globalThis!=='undefined'){
  globalThis.RITMOS_ESTATUA=RITMOS_ESTATUA;
  globalThis.POSES_ESTATUA=POSES_ESTATUA;
  globalThis.BANCO_ESTATUA=BANCO_ESTATUA;
  globalThis.ritmoEstatua=ritmoEstatua;
  globalThis.poseEstatua=poseEstatua;
  globalThis.sequenciaEstatua=sequenciaEstatua;
}
if(typeof module!=='undefined'&&module.exports)
  module.exports={RITMOS_ESTATUA,POSES_ESTATUA,BANCO_ESTATUA,ritmoEstatua,poseEstatua,sequenciaEstatua};
