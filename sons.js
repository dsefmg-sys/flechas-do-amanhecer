// Flechas do Amanhecer — sons (P7): audio procedural em modulo proprio.
// Tiro/impacto por elemento, especiais em camadas, reacoes e ambiente,
// sempre com teto de vozes pra nao estourar nem pesar no celular.
let audio,mestre,musicaGain,efeitoGain,ruidoBuffer,musicaTimer=null,passoMusica=0,comboOrbe=0;
// v21.0 Banco de SFX reais CC0 (Kenney UI/RPG/Impact, ~92 KB total) com fallback procedural 100% offline
const SFX_ARQUIVOS={click:'assets/sons/click.wav',switch:'assets/sons/switch.wav',carta:'assets/sons/carta.ogg',rolar:'assets/sons/rolar.ogg',corte:'assets/sons/corte.ogg',acerto:'assets/sons/acerto.ogg',critico:'assets/sons/critico.ogg',cristal:'assets/sons/cristal.ogg',escudo:'assets/sons/escudo.ogg',sino:'assets/sons/sino.ogg'};
const sfxBuffers={};let sfxCarregado=false;
function carregarBancoSfx(){
  if(sfxCarregado||!audio||typeof fetch!=='function'||typeof location==='undefined'||!location.protocol.startsWith('http'))return;
  sfxCarregado=true;
  for(const [k,url] of Object.entries(SFX_ARQUIVOS)){
    fetch(url).then(r=>r.ok?r.arrayBuffer():null).then(b=>b?audio.decodeAudioData(b.slice(0)):null)
      .then(buf=>{if(buf)sfxBuffers[k]=buf;}).catch(()=>{});
  }
}
function tocarSfx(nome,vol,jitter,destino){
  if(!som||!iniciarAudio())return false;
  const buf=sfxBuffers[nome];if(!buf)return false;
  try{
    const src=audio.createBufferSource(),g=audio.createGain();
    src.buffer=buf;
    const j=jitter||0.08;
    src.playbackRate.value=Math.max(0.65,1+(Math.random()*2-1)*j);
    g.gain.value=vol||0.38;
    src.connect(g);g.connect(destino||efeitoGain);
    src.start(0);return true;
  }catch(e){return false;}
}
function iniciarAudio(){
  try{if(typeof navigator!=='undefined'&&navigator.audioSession&&navigator.audioSession.type!=='ambient')navigator.audioSession.type='ambient';}catch(_){}
  if(audio&&audio.state==='suspended')audio.resume();
  if(audio){if(audio.state==='suspended')audio.resume();carregarBancoSfx();return true;}
  try{
    audio=new(window.AudioContext||window.webkitAudioContext)();
    const comp=audio.createDynamicsCompressor();
    comp.threshold.value=-18;comp.ratio.value=6;comp.connect(audio.destination);
    mestre=audio.createGain();mestre.gain.value=0.9;mestre.connect(comp);
    const eco=audio.createDelay(1);eco.delayTime.value=0.27;
    const ecoGain=audio.createGain();ecoGain.gain.value=0.22;
    const ecoFiltro=audio.createBiquadFilter();ecoFiltro.type='lowpass';ecoFiltro.frequency.value=2200;
    eco.connect(ecoFiltro);ecoFiltro.connect(ecoGain);ecoGain.connect(eco);ecoGain.connect(mestre);
    musicaGain=audio.createGain();
    const volMus=(typeof perfil!=='undefined'&&perfil&&perfil.volMusica!==undefined)?Number(perfil.volMusica)/100:0.5;
    musicaGain.gain.value=Number.isFinite(volMus)?Math.max(0,Math.min(1,volMus)):0.5;
    musicaGain.connect(mestre);musicaGain.connect(eco);
    efeitoGain=audio.createGain();
    const volEf=(typeof perfil!=='undefined'&&perfil&&perfil.volEfeitos!==undefined)?Number(perfil.volEfeitos)/100:0.9;
    efeitoGain.gain.value=Number.isFinite(volEf)?Math.max(0,Math.min(1,volEf)):0.9;
    efeitoGain.connect(mestre);
    ruidoBuffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
    const dados=ruidoBuffer.getChannelData(0);
    for(let i=0;i<dados.length;i++)dados[i]=Math.random()*2-1;
    carregarBancoSfx();
    return true;
  }catch(e){return false;}
}
function nota(freq,dur,vol,tipo,destino,deslize){
  if(!som||!iniciarAudio())return;
  const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain(),f=audio.createBiquadFilter();
  o.type=tipo||'sine';o.frequency.setValueAtTime(freq,t);
  if(deslize)o.frequency.exponentialRampToValueAtTime(Math.max(30,deslize),t+dur);
  f.type='lowpass';f.frequency.value=Math.min(9000,freq*6+800);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||0.05,t+0.012);
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(f);f.connect(g);g.connect(destino||efeitoGain);o.start(t);o.stop(t+dur+0.05);
}
function ruido(dur,vol,freqFiltro,tipoFiltro){
  if(!som||!iniciarAudio())return;
  const t=audio.currentTime,src=audio.createBufferSource(),g=audio.createGain(),f=audio.createBiquadFilter();
  src.buffer=ruidoBuffer;src.loop=true;
  f.type=tipoFiltro||'lowpass';f.frequency.value=freqFiltro||800;
  g.gain.setValueAtTime(vol||0.05,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  src.connect(f);f.connect(g);g.connect(efeitoGain);src.start(t);src.stop(t+dur+0.05);
}
function beep(freq,dur,vol){nota(freq,dur,vol,'triangle');nota(freq*2,dur*0.6,(vol||0.04)*0.35,'sine');}
const ESCALA=[220,261.63,293.66,329.63,392,440,523.25,587.33,659.25,783.99];
const ACORDES=[[110,164.81,220,261.63],[87.31,130.81,174.61,220],[98,146.83,196,246.94],[110,164.81,220,329.63]];
// v24.0 Trilha sonora loop CC0 100% em WebAudio (AudioBufferSourceNode) + audioSession='ambient':
// NUNCA usa HTMLAudioElement (<audio>), entao NAO pausa YouTube/Spotify tocando em segundo plano!
const trilhasCC0={buf:{noite:null,chefe:null},carregando:{noite:false,chefe:false},falhou:{noite:false,chefe:false},fonte:null,ganho:null,ativa:null};
if(typeof addEventListener==='function')addEventListener('online',()=>{trilhasCC0.falhou.noite=false;trilhasCC0.falhou.chefe=false;});
function carregarTrilhaWebAudio(chave){
  if(trilhasCC0.buf[chave]||trilhasCC0.carregando[chave]||trilhasCC0.falhou[chave]||!audio||typeof fetch!=='function'||typeof location==='undefined'||!location.protocol.startsWith('http'))return;
  trilhasCC0.carregando[chave]=true;
  const url=chave==='chefe'?'assets/musica/chefe.mp3':'assets/musica/noite.mp3';
  fetch(url).then(r=>{
    const ct=(r.headers&&r.headers.get('content-type'))||'';
    if(!r.ok||ct.includes('text/html'))throw new Error('audio indisponivel');
    return r.arrayBuffer();
  }).then(ab=>audio.decodeAudioData(ab.slice(0)))
    .then(buf=>{trilhasCC0.carregando[chave]=false;if(buf){trilhasCC0.buf[chave]=buf;sincronizarTrilhaCC0();}})
    .catch(()=>{trilhasCC0.carregando[chave]=false;trilhasCC0.falhou[chave]=true;});
}
function pararFonteTrilhaCC0(){
  if(trilhasCC0.fonte){try{trilhasCC0.fonte.stop();}catch(_){}try{trilhasCC0.fonte.disconnect();}catch(_){}trilhasCC0.fonte=null;}
  trilhasCC0.ativa=null;
}
function sincronizarTrilhaCC0(){
  const alvo=(!som||!jogando||pausado)?null:(chefeAtual?'chefe':'noite');
  if(!alvo){pararFonteTrilhaCC0();return false;}
  if(!audio||!musicaGain)return false;
  if(!trilhasCC0.ganho){trilhasCC0.ganho=audio.createGain();trilhasCC0.ganho.gain.value=0.45;trilhasCC0.ganho.connect(musicaGain);}
  if(!trilhasCC0.buf[alvo]){carregarTrilhaWebAudio(alvo);if(alvo==='noite')carregarTrilhaWebAudio('chefe');return false;}
  if(trilhasCC0.ativa===alvo&&trilhasCC0.fonte)return true;
  pararFonteTrilhaCC0();
  try{
    const src=audio.createBufferSource();
    src.buffer=trilhasCC0.buf[alvo];src.loop=true;
    src.connect(trilhasCC0.ganho);
    trilhasCC0.ganho.gain.setValueAtTime(0.001,audio.currentTime);
    trilhasCC0.ganho.gain.linearRampToValueAtTime(0.55,audio.currentTime+0.45);
    src.start(0);
    trilhasCC0.fonte=src;trilhasCC0.ativa=alvo;
    return true;
  }catch(_){return false;}
}
function tocarMusica(){
  if(!som||!jogando||pausado){sincronizarTrilhaCC0();return;}
  if(sincronizarTrilhaCC0())return; // trilha CC0 tocando: economiza CPU do sintetizador procedural
  iniciarAudio();if(!audio)return;
  const durNoite=(typeof DURACAO_NOITE==='number'?DURACAO_NOITE:720);
  const tensao=chefeAtual?1:Math.min(1,tempo/durNoite);
  const acorde=ACORDES[Math.floor(passoMusica/8)%ACORDES.length];
  if(passoMusica%8===0)for(const f of acorde)nota(f*2,3.6,0.028,'triangle',musicaGain);
  // Baixo pulsante
  if(passoMusica%2===0)nota(acorde[0],0.9,0.07,'sine',musicaGain);
  if(Math.random()<0.72){
    const idx=Math.floor(Math.random()*ESCALA.length);
    nota(ESCALA[idx]*(chefeAtual?0.5:1),1.1,0.045,'triangle',musicaGain);
    if(Math.random()<0.3)nota(ESCALA[idx]*2,0.7,0.018,'sine',musicaGain);
  }
  if(chefeAtual||(tempo>=570&&tempo<620)){
    if(passoMusica%2===0){nota(65,0.28,0.16,'sine',musicaGain,42);ruido(0.08,0.03,500);}
    if(passoMusica%4===2)ruido(0.12,0.045,1800,'bandpass');
  }else if(tensao>0.45&&passoMusica%4===0){
    nota(73.42,0.4,0.05,'sine',musicaGain,55);
  }
  passoMusica++;
}
function iniciarMusica(){if(musicaTimer)return;iniciarAudio();musicaTimer=setInterval(tocarMusica,chefeAtual?300:340);}
let ultimoColetaSom=0;
function somColeta(){
  const agora=Date.now();
  comboOrbe=Math.min(comboOrbe+1,12);
  if(agora-ultimoColetaSom<55)return;
  ultimoColetaSom=agora;
  tocarSfx('cristal',0.16,0.14);const f=ESCALA[Math.min(comboOrbe,ESCALA.length-1)]*2;nota(f,0.35,0.045,'sine');nota(f*1.5,0.25,0.018,'triangle');
}
function somClique(){if(!tocarSfx('click',0.32,0.05))beep(580,0.04,0.03);}
function somAlternar(){if(!tocarSfx('switch',0.34,0.06))beep(720,0.05,0.03);}
function somRolar(){tocarSfx('rolar',0.38,0.09);ruidoVarredura(0.14,0.04,1600,320,'bandpass');}
function ruidoVarredura(dur,vol,freqInicio,freqFim,tipoFiltro){
  if(!som||!iniciarAudio())return;
  const t=audio.currentTime,src=audio.createBufferSource(),g=audio.createGain(),f=audio.createBiquadFilter();
  src.buffer=ruidoBuffer;src.loop=true;src.playbackRate.value=0.9+Math.random()*0.25;
  f.type=tipoFiltro||'bandpass';f.Q.value=1.1;
  f.frequency.setValueAtTime(freqInicio,t);
  f.frequency.exponentialRampToValueAtTime(Math.max(40,freqFim),t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+dur*0.25);
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  src.connect(f);f.connect(g);g.connect(efeitoGain);src.start(t);src.stop(t+dur+0.05);
}
function cordaArco(forca){
  ruidoVarredura(0.05,0.05*forca,3200,900,'highpass');
  nota(196+Math.random()*24,0.16,0.05*forca,'triangle',null,98);
  nota(392+Math.random()*30,0.09,0.02*forca,'sine',null,220);
}
let ultimoTiroSom=0;
function somTiro(tipo){
  const agora=Date.now();
  if(agora-ultimoTiroSom<85)return; // teto de vozes: tiro legivel, sem estourar
  ultimoTiroSom=agora;
  const tocouReal=typeof tocarAmostraReal==='function'&&tocarAmostraReal('arco',1); /* v26.3 arco real CC0 */
  if(tocouReal)tocarAmostraReal('voo',0.8); else {cordaArco(1);ruidoVarredura(0.22,0.045,700,2600,'bandpass');}
  somElemento(tipo,'tiro');
}
let ultimoImpacto=0;
function destinoPan(x){try{if(!audio||!audio.createStereoPanner||!jogador||x===undefined)return efeitoGain;const pan=audio.createStereoPanner();pan.pan.value=Math.max(-0.8,Math.min(0.8,(x-jogador.x)/420));pan.connect(efeitoGain);return pan;}catch(e){return efeitoGain;}}
function somImpacto(tipo,critico,x){const destino=destinoPan(x);
  const agora=Date.now();
  if(agora-ultimoImpacto<70)return;
  ultimoImpacto=agora;
  const tocouRealImp=typeof tocarAmostraReal==='function'&&tocarAmostraReal('impacto',critico?1.25:0.85,x,critico?0.8:1); /* v26.3 impacto real CC0 em camada */
  tocarSfx(critico?'critico':tipo==='gelo'?'cristal':'acerto',critico?0.42:0.26,0.12,destino);
  if(critico)tocarSfx('corte',0.22,0.1,destino);
  ruidoVarredura(0.09,critico?0.075:0.045,1400,220,'lowpass');
  nota(critico?98:130,0.14,critico?0.08:0.045,'sine',destino,49);
  somElemento(tipo,'impacto',destino);
  if(critico)nota(1318,0.22,0.04,'triangle',null,1760);
}
function somNivel(){tocarSfx('cristal',0.34,0.04);[523.25,659.25,783.99,1046.5].forEach((f,i)=>setTimeout(()=>nota(f,0.7,0.06,'triangle'),i*95));}
function somChefe(){tocarSfx('sino',0.55,0.04);nota(98,1.4,0.14,'sawtooth',null,65);nota(147,1.2,0.08,'square',null,98);ruido(0.8,0.06,400);}

// P7 sons: identidade de cada elemento no tiro e no impacto (tabela unica).
// Cada elemento soa como o que e: fogo ruge grave, gelo tilinta agudo,
// raio estala, veneno borbulha, vento assobia, luz canta, sombra sussurra.
function somElemento(tipo,momento,destino){
  const tiro=momento==='tiro';
  if(tipo==='fogo'){ruidoVarredura(tiro?0.3:0.22,tiro?0.05:0.045,tiro?500:800,160,'lowpass');if(tiro)nota(146,0.25,0.03,'sawtooth',destino,73);}
  else if(tipo==='gelo'){nota(tiro?2093:2637,tiro?0.3:0.18,tiro?0.028:0.02,'sine',destino,tiro?2637:1567);if(tiro)nota(3135,0.2,0.014,'sine',destino,3520);ruidoVarredura(tiro?0.18:0.12,0.02,tiro?6000:8000,tiro?9000:5000,'highpass');}
  else if(tipo==='raio'){ruidoVarredura(tiro?0.14:0.12,tiro?0.07:0.05,tiro?7000:6000,tiro?900:700,'highpass');if(tiro)nota(1567,0.16,0.03,'sawtooth',destino,311);}
  else if(tipo==='veneno'){if(tiro)ruidoVarredura(0.26,0.035,900,300,'bandpass');nota(tiro?261:196,tiro?0.28:0.2,tiro?0.03:0.025,'sine',destino,tiro?130:98);nota(tiro?392:294,0.16,0.014,'sine',destino,tiro?196:147);}
  else if(tipo==='vento'){ruidoVarredura(tiro?0.34:0.2,tiro?0.055:0.04,tiro?500:1900,tiro?1900:600,'bandpass');if(!tiro)nota(880,0.14,0.016,'sine',destino,587);}
  else if(tipo==='luz'){nota(tiro?1568:2093,tiro?0.28:0.2,tiro?0.03:0.024,'sine',destino,tiro?2093:1568);if(tiro)nota(2349,0.2,0.018,'sine',destino,2637);}
  else if(tipo==='sombra'){nota(tiro?311:233,tiro?0.3:0.24,tiro?0.032:0.028,'triangle',destino,tiro?155:116);if(tiro)ruidoVarredura(0.26,0.03,900,240,'bandpass');}
  else if(tipo==='fantasma'){nota(tiro?1047:784,0.22,0.02,'sine',destino,tiro?1568:1047);}
}
// P7: cada especial tem som proprio em camadas (nao e mais um beep generico);
// nivel maior soa maior (mais uma camada aguda).
let ultimoEspecialSom=0;
function somEspecial(id,nv){
  const agora=Date.now();if(agora-ultimoEspecialSom<150)return;ultimoEspecialSom=agora;
  nv=nv||1;
  if(id==='chuva'){ruidoVarredura(0.7,0.05,4000,1200,'bandpass');[880,1175,1568].forEach((f,i)=>setTimeout(()=>nota(f,0.3,0.035,'triangle',null,f*0.75),i*70));}
  else if(id==='meteoro'){ruidoVarredura(0.5,0.06,300,2400,'bandpass');setTimeout(()=>{ruidoVarredura(0.6,0.11,900,90,'lowpass');nota(73,0.6,0.11,'sine',null,41);},180);}
  else if(id==='tornado'){ruidoVarredura(0.9,0.07,400,2100,'bandpass');ruidoVarredura(0.9,0.04,1600,500,'bandpass');}
  else if(id==='raio'){ruidoVarredura(0.25,0.09,8000,600,'highpass');nota(2093,0.3,0.04,'sawtooth',null,262);setTimeout(()=>ruidoVarredura(0.4,0.05,500,120,'lowpass'),90);}
  else if(id==='fantasmas'){[659,784,988,1319].forEach((f,i)=>setTimeout(()=>nota(f,0.45,0.03,'sine',null,f*1.5),i*80));}
  else if(id==='solar'){nota(523,0.7,0.06,'triangle',null,1047);nota(784,0.7,0.045,'sine',null,1568);ruidoVarredura(0.6,0.04,600,3200,'bandpass');}
  else if(id==='nevasca'){ruidoVarredura(0.9,0.05,7000,9000,'highpass');[2637,3135,3520].forEach((f,i)=>setTimeout(()=>nota(f,0.4,0.02,'sine',null,f*0.8),i*110));}
  else if(id==='enxame'){for(let i=0;i<5;i++)setTimeout(()=>nota(196+Math.random()*60,0.18,0.035,'sawtooth',null,147),i*90);}
  else if(id==='aurora'){[523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>nota(f,0.8,0.045,'sine',null,f*1.25),i*95));ruidoVarredura(0.8,0.035,500,2600,'bandpass');}
  else if(id==='ricochete'){[1568,2093,2637].forEach((f,i)=>setTimeout(()=>nota(f,0.16,0.035,'triangle',null,f*1.4),i*65));}
  else if(id==='serpente'){ruidoVarredura(0.6,0.045,600,2400,'bandpass');nota(587,0.5,0.03,'sine',null,880);}
  else if(id==='eco'){[1047,1047,1047].forEach((f,i)=>setTimeout(()=>nota(f,0.35,0.04-i*0.01,'sine',null,f),i*130));}
  else if(id==='amplifica'){nota(392,0.7,0.05,'triangle',null,784);ruidoVarredura(0.6,0.04,300,1800,'bandpass');}
  else if(id==='raizes'){ruidoVarredura(0.5,0.06,500,120,'lowpass');nota(147,0.5,0.05,'triangle',null,98);}
  else if(id==='escudo-amanhecer'){nota(784,0.7,0.045,'sine',null,1175);nota(1175,0.7,0.03,'sine',null,1568);}
  else if(id==='lanca-aurora'){nota(1175,0.4,0.045,'triangle',null,1760);ruidoVarredura(0.35,0.04,3000,6000,'bandpass');}
  else if(id==='geada'){[3520,3135,2637].forEach((f,i)=>setTimeout(()=>nota(f,0.3,0.025,'sine',null,f*0.7),i*70));}
  else if(id==='olho-falcao'){nota(1568,0.25,0.04,'sine',null,2093);setTimeout(()=>nota(2093,0.3,0.035,'sine',null,2637),110);}
  else if(id==='passo-vento'){ruidoVarredura(0.55,0.05,700,2800,'bandpass');}
  else if(id==='brasa-viva'){ruidoVarredura(0.6,0.06,500,140,'lowpass');nota(220,0.5,0.04,'triangle',null,165);}
  else if(id==='sentinela'){[1047,1319,1568].forEach((f,i)=>setTimeout(()=>nota(f,0.35,0.035,'sine',null,f*1.2),i*80));}
  else {
    const fi=typeof fichaSkill==='function'?fichaSkill(id):null;
    const fam=fi?fi.familia:'';
    const baseFreq={trajetoria:880,elemental:523,campo:349,orbe:1047,defesa:440,suporte:1318}[fam]||760;
    const timbre={trajetoria:'triangle',elemental:'sawtooth',campo:'sine',orbe:'sine',defesa:'triangle',suporte:'triangle'}[fam]||'triangle';
    let hash=0;for(let i=0;i<String(id).length;i++)hash=(hash*31+String(id).charCodeAt(i))%7;
    const f0=baseFreq*Math.pow(2,(hash-3)/12);
    nota(f0,0.34,0.045,timbre,null,f0*1.28);
    if(fam==='elemental'||fam==='campo')ruidoVarredura(0.38,0.045,700+hash*250,240,'bandpass');
    else setTimeout(()=>nota(f0*1.5,0.26,0.03,'sine',null,f0*1.75),85);
  }
  if(nv>=2)nota(2093,0.35,0.025,'sine',null,2637);
  if(nv>=3)nota(2637,0.45,0.025,'sine',null,3520);
}
// P7: reacoes de doenca soam como o que sao, com teto proprio.
let ultimaReacaoSom=0;
function somReacao(nome){
  const agora=Date.now();if(agora-ultimaReacaoSom<350)return;ultimaReacaoSom=agora;
  if(nome==='combustao'){ruidoVarredura(0.35,0.07,700,140,'lowpass');nota(165,0.3,0.05,'sawtooth',null,82);}
  else if(nome==='estilhaco'){nota(3135,0.2,0.03,'sine',null,1567);ruidoVarredura(0.15,0.04,9000,5000,'highpass');}
  else if(nome==='peste'){nota(233,0.35,0.035,'triangle',null,116);ruidoVarredura(0.3,0.03,800,260,'bandpass');}
  else if(nome==='plasma'){ruidoVarredura(0.2,0.06,7500,800,'highpass');nota(1567,0.2,0.035,'sawtooth',null,392);}
}
