// campo.js — desenho das coisas do campo (v17.4, anti-monolito):
// lugares especiais do mapa, itens de recompensa e estruturas E4.
// So desenha; estado e regras ficam em mundo.js/combinacoes.js/index.

function desenharPoi(poi,camX,camY){
  const x=poi.x-camX,y=poi.y-camY,perto=Math.hypot(jogador.x-poi.x,jogador.y-poi.y)<340;
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x,y+14,34,10,0,0,7);ctx.fill();
  if(poi.tipo.id==='fonte'){ // poco de agua luminosa entre pedras
    ctx.fillStyle='rgba(56,189,248,.5)';ctx.beginPath();ctx.ellipse(x,y+6,30,13,0,0,7);ctx.fill();
    ctx.fillStyle='rgba(186,230,253,.85)';ctx.beginPath();ctx.ellipse(x-6,y+3,15,6,0,0,7);ctx.fill();
    ctx.fillStyle='#78716c';for(const dx of[-32,-14,16,32]){ctx.beginPath();ctx.arc(x+dx,y+12,7,0,7);ctx.fill();}
  }else if(poi.tipo.id==='bau'){ // bau de madeira com ferragens douradas
    ctx.fillStyle='#7c4a21';ctx.fillRect(x-22,y-8,44,24);
    ctx.fillStyle='#96602c';ctx.beginPath();ctx.arc(x,y-8,22,Math.PI,0);ctx.fill();
    ctx.fillStyle='#facc15';ctx.fillRect(x-3,y-24,6,40);ctx.fillRect(x-22,y-10,44,4);
    ctx.beginPath();ctx.arc(x,y-2,5,0,7);ctx.fill();
  }else if(poi.tipo.id==='ruina'){ // arco de pedra quebrado com hera
    ctx.fillStyle='#a8a29e';ctx.fillRect(x-30,y-34,12,50);ctx.fillRect(x+18,y-22,12,38);
    ctx.fillStyle='#d6d3d1';ctx.fillRect(x-34,y-42,44,10);
    ctx.strokeStyle='rgba(74,222,128,.8)';ctx.lineWidth=2.5;ctx.beginPath();
    ctx.moveTo(x-24,y-40);ctx.quadraticCurveTo(x-16,y-14,x-26,y+8);ctx.stroke();
  }else if(poi.tipo.id==='fenda'){ // rasgo vertical roxo pulsante, sem emoji
    const pulso=0.7+0.3*Math.sin(tempo*4);
    ctx.fillStyle='rgba(88,28,135,'+(0.55*pulso)+')';ctx.beginPath();
    ctx.ellipse(x,y-16,26*pulso,44,0,0,7);ctx.fill();
    ctx.fillStyle='rgba(216,180,254,.95)';ctx.beginPath();
    ctx.moveTo(x,y-52);ctx.lineTo(x+7,y-16);ctx.lineTo(x-3,y+2);ctx.lineTo(x+5,y+22);
    ctx.lineTo(x-6,y+2);ctx.lineTo(x+2,y-18);ctx.lineTo(x-7,y-34);ctx.closePath();ctx.fill();
    ctx.strokeStyle='rgba(192,132,252,.8)';ctx.lineWidth=2;ctx.beginPath();
    ctx.ellipse(x,y+16,34,10,0,0,7);ctx.stroke();
  }else if(poi.tipo.id==='bauForte'){ // bau maior com correntes e runa
    ctx.fillStyle='#5b3413';ctx.fillRect(x-28,y-10,56,30);
    ctx.fillStyle='#7c4a21';ctx.beginPath();ctx.arc(x,y-10,28,Math.PI,0);ctx.fill();
    ctx.strokeStyle='#d6d3d1';ctx.lineWidth=3;ctx.beginPath();
    ctx.moveTo(x-28,y-26);ctx.lineTo(x+28,y+16);ctx.moveTo(x+28,y-26);ctx.lineTo(x-28,y+16);ctx.stroke();
    ctx.fillStyle='#facc15';ctx.fillRect(x-4,y-34,8,54);
    ctx.beginPath();ctx.arc(x,y-4,7,0,7);ctx.fill();
    ctx.fillStyle='#451a03';ctx.beginPath();ctx.arc(x,y-4,3,0,7);ctx.fill();
  }else if(poi.tipo.id==='santuarioTemp'){ // pedras em pe irregulares + cristal flutuando (v17.4 sem cara de painel)
    const b=bencaoDoSantuario(poi),pulso=0.75+0.25*Math.sin(tempo*3.2),flutua=Math.sin(tempo*2.2)*3;
    for(const [dx,alt,larg,incl] of [[-26,34,11,-0.12],[26,28,10,0.1],[-13,20,8,0.06],[14,17,7,-0.08]]){
      ctx.save();ctx.translate(x+dx,y+14);ctx.rotate(incl);
      ctx.fillStyle='#57534e';ctx.beginPath();
      ctx.moveTo(-larg/2,0);ctx.lineTo(-larg/2+2,-alt+6);ctx.lineTo(0,-alt);ctx.lineTo(larg/2-1,-alt+9);ctx.lineTo(larg/2,0);ctx.closePath();ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(-larg/2+1,-alt+8,3,alt-12);
      ctx.restore();}
    ctx.strokeStyle='rgba(74,222,128,.65)';ctx.lineWidth=2;ctx.beginPath();
    ctx.moveTo(x-26,y-8);ctx.quadraticCurveTo(x-18,y+4,x-27,y+13);ctx.stroke(); // hera
    ctx.globalAlpha=pulso;ctx.fillStyle=b.cor;ctx.beginPath();
    ctx.moveTo(x,y-46+flutua);ctx.lineTo(x+10,y-26+flutua);ctx.lineTo(x,y-12+flutua);ctx.lineTo(x-10,y-26+flutua);ctx.closePath();ctx.fill();
    ctx.globalAlpha=1;ctx.strokeStyle=b.cor;ctx.lineWidth=2;ctx.beginPath();
    ctx.ellipse(x,y+18,36,10,0,0,7);ctx.stroke();
  }else if(poi.tipo.id==='orbeMoeda'){ // orbe dourado flutuando sobre pedestal
    const flutua=Math.sin(tempo*2.6)*4;
    ctx.fillStyle='#57534e';ctx.fillRect(x-14,y+6,28,12);ctx.fillRect(x-5,y-6,10,14);
    ctx.fillStyle='#facc15';ctx.beginPath();ctx.arc(x,y-20+flutua,15,0,7);ctx.fill();
    ctx.fillStyle='#fef08a';ctx.beginPath();ctx.arc(x-5,y-26+flutua,5,0,7);ctx.fill();
    ctx.strokeStyle='rgba(250,204,21,.85)';ctx.lineWidth=2.5;ctx.beginPath();
    ctx.ellipse(x,y-20+flutua,23,8,tempo*1.4,0,7);ctx.stroke();
  }else{ // santuario: circulo de pedras com cristal de luz no centro
    ctx.fillStyle='#78716c';
    for(let i=0;i<7;i++){const a=i/7*Math.PI*2;ctx.beginPath();
      ctx.ellipse(x+Math.cos(a)*30,y+10+Math.sin(a)*11,6,9,0,0,7);ctx.fill();}
    const pulso=0.75+0.25*Math.sin(tempo*3);
    ctx.fillStyle='rgba(253,224,71,'+(0.85*pulso)+')';
    ctx.beginPath();ctx.moveTo(x,y-34);ctx.lineTo(x+9,y-2);ctx.lineTo(x,y+8);ctx.lineTo(x-9,y-2);ctx.fill();
  }
  if(perto){ctx.font='bold 12px system-ui';ctx.strokeStyle='rgba(0,0,0,.7)';ctx.lineWidth=3; // P10 nome do lugar legivel em qualquer fundo
    ctx.strokeText(poi.tipo.nome,x,y+38);ctx.fillStyle='#fde68a';ctx.fillText(poi.tipo.nome,x,y+38);}
}

function desenharPoiVisitado(poi,camX,camY){ // v17.4 lugar ja coletado vira marco apagado, nao some
  const x=poi.x-camX,y=poi.y-camY;
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x,y+12,30,9,0,0,7);ctx.fill();
  ctx.fillStyle='#57534e';
  for(let i=0;i<7;i++){const a=i/7*Math.PI*2;ctx.beginPath();
    ctx.ellipse(x+Math.cos(a)*26,y+8+Math.sin(a)*9,5,7,0,0,7);ctx.fill();}
  ctx.fillStyle='rgba(214,211,209,.35)';ctx.beginPath();
  ctx.moveTo(x,y-16);ctx.lineTo(x+6,y+2);ctx.lineTo(x,y+8);ctx.lineTo(x-6,y+2);ctx.closePath();ctx.fill();
  if(Math.hypot(jogador.x-poi.x,jogador.y-poi.y)<300){
    ctx.font='bold 11px system-ui';ctx.strokeStyle='rgba(0,0,0,.7)';ctx.lineWidth=3;
    ctx.strokeText(poi.tipo.nome+' · visitado',x,y+34);
    ctx.fillStyle='rgba(214,211,209,.8)';ctx.fillText(poi.tipo.nome+' · visitado',x,y+34);}
}

// v25.4 itens 100% literais: cada icone mostra exatamente o efeito
function desenharSimboloItem(tipo,x,y,cor){
  ctx.save();ctx.translate(x,y);ctx.lineJoin='round';ctx.lineCap='round';
  if(tipo==='vida'){ // Coracao vermelho com sinal + branco (Cura)
    ctx.fillStyle='#ef4444';ctx.strokeStyle='#7f1d1d';ctx.lineWidth=2.2;
    ctx.beginPath();ctx.moveTo(0,12);
    ctx.bezierCurveTo(-16,-1,-12,-14,-5,-14);ctx.bezierCurveTo(-1.5,-14,0,-10.5,0,-8.5);
    ctx.bezierCurveTo(0,-10.5,1.5,-14,5,-14);ctx.bezierCurveTo(12,-14,16,-1,0,12);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffffff';
    ctx.fillRect(-2.2,-6.5,4.4,11.5);ctx.fillRect(-5.8,-2.9,11.6,4.4);
  }else if(tipo==='ouro'){ // Moeda dourada brilhante com estrela (+Ouro)
    ctx.fillStyle='#b45309';ctx.beginPath();ctx.arc(2,2,12.5,0,7);ctx.fill();
    ctx.fillStyle='#facc15';ctx.strokeStyle='#92400e';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(0,0,12.5,0,7);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#b45309';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,9,0,7);ctx.stroke();
    ctx.fillStyle='#fef9c3';ctx.font='900 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='#78350f';ctx.fillText('$',0,0.8);
  }else if(tipo==='velocidade'){ // Bota azul alada (Velocidade)
    ctx.fillStyle='#0284c7';ctx.strokeStyle='#082f49';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(-7,-12);ctx.lineTo(3,-12);ctx.lineTo(3,2);
    ctx.quadraticCurveTo(13,3,13,8);ctx.lineTo(13,11);ctx.lineTo(-7,11);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#bae6fd';ctx.fillRect(-8,-14,12,4);
    ctx.fillStyle='#f0f9ff';
    for(const [dy,comp] of [[-8,15],[-3,12],[2,9]]){
      ctx.beginPath();ctx.moveTo(-6,dy);ctx.quadraticCurveTo(-6-comp,dy-4,-8-comp,dy+2);
      ctx.quadraticCurveTo(-8-comp/2,dy+3,-6,dy+3);ctx.closePath();ctx.fill();}
  }else if(tipo==='furia'){ // Espada flamejante vermelha-dourada (Dano +50%)
    const trem=Math.sin(tempo*10+x)*1.2;
    ctx.fillStyle='rgba(249,115,22,.4)';ctx.beginPath();ctx.arc(0,-1,15+trem*0.5,0,7);ctx.fill();
    ctx.save();ctx.rotate(0.55);
    ctx.fillStyle='#fed7aa';ctx.strokeStyle='#c2410c';ctx.lineWidth=1.8;
    ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(4.2,-6);ctx.lineTo(3.2,6);ctx.lineTo(-3.2,6);ctx.lineTo(-4.2,-6);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#f59e0b';ctx.fillRect(-8,5.5,16,3.4);
    ctx.fillStyle='#78350f';ctx.fillRect(-2.2,8.8,4.4,7);
    ctx.restore();
  }else if(tipo==='ima'){ // Ima em ferradura vermelho e prata classico (Puxa XP)
    ctx.lineWidth=6.5;ctx.lineCap='butt';
    ctx.strokeStyle='#dc2626';
    ctx.beginPath();ctx.arc(0,-2,9,Math.PI,0,false);ctx.stroke();
    ctx.beginPath();ctx.moveTo(-9,-2);ctx.lineTo(-9,6);ctx.moveTo(9,-2);ctx.lineTo(9,6);ctx.stroke();
    ctx.strokeStyle='#f8fafc';
    ctx.beginPath();ctx.moveTo(-9,4);ctx.lineTo(-9,10);ctx.moveTo(9,4);ctx.lineTo(9,10);ctx.stroke();
    ctx.strokeStyle='#450a0a';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.arc(0,-2,12.2,Math.PI,0,false);ctx.stroke();
  }else if(tipo==='escudo'){ // Escudo azul-turquesa brilhante (Invencivel)
    ctx.fillStyle='#0ea5e9';ctx.strokeStyle='#e0f2fe';ctx.lineWidth=2.2;
    ctx.beginPath();ctx.moveTo(0,-14);ctx.quadraticCurveTo(10,-11,13,-9);
    ctx.quadraticCurveTo(12,5,0,14);ctx.quadraticCurveTo(-12,5,-13,-9);
    ctx.quadraticCurveTo(-10,-11,0,-14);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#0284c7';ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(7,-7);ctx.quadraticCurveTo(6,3,0,9);ctx.closePath();ctx.fill();
    ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(-3.5,-4,2.4,0,7);ctx.fill();
  }else{ // Escudo com raio dourado (Furia + Escudo)
    ctx.fillStyle='#0e7490';ctx.strokeStyle='#fde047';ctx.lineWidth=2.2;
    ctx.beginPath();ctx.moveTo(0,-14);ctx.quadraticCurveTo(10,-11,13,-9);
    ctx.quadraticCurveTo(12,5,0,14);ctx.quadraticCurveTo(-12,5,-13,-9);
    ctx.quadraticCurveTo(-10,-11,0,-14);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#fde047';ctx.beginPath();
    ctx.moveTo(2.5,-9);ctx.lineTo(-4.2,0.5);ctx.lineTo(0.2,0.5);ctx.lineTo(-2.5,9);ctx.lineTo(4.8,-1);ctx.lineTo(0.4,-1);ctx.closePath();ctx.fill();
  }
  ctx.restore();
}
function desenharItens(camX,camY){
  const wz=W/(zoom||1),hz=H/(zoom||1);
  for(const item of itens){
    if(item.vida<3&&Math.floor(tempo*8)%2===0)continue;
    const info=ITENS[item.tipo];
    const ix=item.x-camX,iy=item.y-camY+Math.sin(tempo*4+item.fase)*3;
    if(ix<-80||ix>wz+80||iy<-90||iy>hz+80)continue;
    const pulso=0.6+0.4*Math.sin(tempo*5+item.fase);
    ctx.fillStyle='rgba(0,0,0,.46)';
    ctx.beginPath();ctx.ellipse(ix,iy+22,20,6.5,0,0,7);ctx.fill();
    if(item.doMundo){
      ctx.fillStyle='rgba(253,224,71,'+(0.11+0.05*pulso)+')';
      ctx.beginPath();ctx.moveTo(ix-8,iy-4);ctx.lineTo(ix+8,iy-4);
      ctx.lineTo(ix+18,iy-92);ctx.lineTo(ix-18,iy-92);ctx.closePath();ctx.fill();}
    ctx.strokeStyle=info.cor;ctx.globalAlpha=0.45+0.3*pulso;ctx.lineWidth=2.2;
    ctx.beginPath();ctx.ellipse(ix,iy+21,24,8,0,0,7);ctx.stroke();ctx.globalAlpha=1;
    ctx.fillStyle=info.cor;ctx.globalAlpha=0.18+0.12*pulso;
    ctx.beginPath();ctx.arc(ix,iy,22,0,7);ctx.fill();ctx.globalAlpha=1;
    desenharSimboloItem(item.tipo,ix,iy,info.cor);
    // Etiqueta curta, direta e legivel: bate o olho e sabe o que faz
    const rotulo=info.curto||info.desc;
    ctx.font='800 11px "Plus Jakarta Sans",system-ui,sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';
    const larg=ctx.measureText(rotulo).width+16;
    ctx.fillStyle='rgba(6,14,10,.88)';ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(ix-larg/2,iy+26,larg,19,9);else ctx.rect(ix-larg/2,iy+26,larg,19);
    ctx.fill();ctx.strokeStyle=info.cor;ctx.lineWidth=1.4;ctx.stroke();
    ctx.fillStyle='#ffffff';ctx.fillText(rotulo,ix,iy+35.5);
  }
}

function desenharMuralhaCampo(s,x,y){ // barricada de troncos e raizes (v17.4)
ctx.save();ctx.translate(x,y);ctx.rotate((s.angulo||0)+Math.PI/2);
      ctx.globalAlpha=Math.min(1,s.vida);
      ctx.fillStyle='rgba(0,0,0,.4)';ctx.beginPath();ctx.ellipse(0,13,23,6,0,0,7);ctx.fill();
      for(const [dy,comp,cor] of [[-9,40,'#5b3a1e'],[-1,44,'#6d4525'],[7,38,'#54331a']]){ // troncos empilhados
        ctx.fillStyle=cor;ctx.beginPath();
        if(ctx.roundRect)ctx.roundRect(-comp/2,dy-4.5,comp,9,4.5);else ctx.rect(-comp/2,dy-4.5,comp,9);
        ctx.fill();
        ctx.fillStyle='#c8a165';ctx.beginPath();ctx.ellipse(-comp/2+1,dy,3.2,4.2,0,0,7);ctx.fill(); // anel do tronco
        ctx.strokeStyle='rgba(60,36,16,.8)';ctx.lineWidth=1.2;ctx.beginPath();
        ctx.moveTo(-comp/2+6,dy+1.5);ctx.quadraticCurveTo(0,dy-1.5,comp/2-5,dy+1);ctx.stroke();}
      ctx.fillStyle='#3f6212'; // estacas e folhas por cima
      for(const dx of [-15,-5,6,16]){ctx.beginPath();
        ctx.moveTo(dx-3,-11);ctx.lineTo(dx,-21);ctx.lineTo(dx+3,-11);ctx.closePath();ctx.fill();}
      ctx.fillStyle='#65a30d';
      for(const [dx,dy] of [[-12,-6],[3,-10],[13,-3],[-4,4]]){
        ctx.beginPath();ctx.ellipse(dx,dy,4.6,2.4,0.6,0,7);ctx.fill();}
      ctx.restore();ctx.globalAlpha=1;
}

function desenharTotemCampo(s,x,y){ // tronco esculpido com mascara (v17.4)
ctx.fillStyle='rgba(0,0,0,.42)';ctx.beginPath();ctx.ellipse(x,y+9,22,6,0,0,7);ctx.fill();
      for(const lado of [-1,1]){ // asas de penas esculpidas
        for(let i=0;i<3;i++){ctx.fillStyle=i%2?'#92400e':'#b45309';ctx.beginPath();
          ctx.moveTo(x+lado*9,y-30+i*7);
          ctx.quadraticCurveTo(x+lado*(26-i*3),y-36+i*8,x+lado*(24-i*4),y-20+i*8);
          ctx.quadraticCurveTo(x+lado*14,y-22+i*7,x+lado*9,y-23+i*7);ctx.closePath();ctx.fill();}}
      ctx.fillStyle='#6d4525';ctx.strokeStyle='#3c2410';ctx.lineWidth=2; // tronco afunilado
      ctx.beginPath();ctx.moveTo(x-10,y+9);ctx.lineTo(x-8,y-38);ctx.quadraticCurveTo(x,y-45,x+8,y-38);
      ctx.lineTo(x+10,y+9);ctx.quadraticCurveTo(x,y+13,x-10,y+9);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.strokeStyle='rgba(60,36,16,.7)';ctx.lineWidth=1.3;ctx.beginPath();
      ctx.moveTo(x-6,y-6);ctx.lineTo(x+6,y-6);ctx.moveTo(x-7,y+3);ctx.lineTo(x+7,y+3);ctx.stroke();
      ctx.fillStyle='#365314'; // cocar de folhas
      for(const dx of [-7,0,7]){ctx.beginPath();ctx.ellipse(x+dx,y-42-Math.abs(7-Math.abs(dx))*0.5,3.4,7,dx*0.06,0,7);ctx.fill();}
      ctx.fillStyle='#facc15';ctx.beginPath(); // sobrancelha da mascara
      ctx.moveTo(x-8,y-32);ctx.quadraticCurveTo(x,y-37,x+8,y-32);ctx.lineTo(x+8,y-29);
      ctx.quadraticCurveTo(x,y-33,x-8,y-29);ctx.closePath();ctx.fill();
      ctx.fillStyle='#fef08a'; // olhos em fenda acesos (nao circulos empilhados)
      for(const lado of [-1,1]){ctx.beginPath();
        ctx.ellipse(x+lado*4.4,y-26,3.1,1.5,lado*0.35,0,7);ctx.fill();}
      ctx.fillStyle='#d97706';ctx.beginPath(); // bico/nariz triangular
      ctx.moveTo(x,y-24);ctx.lineTo(x+3.4,y-17);ctx.lineTo(x-3.4,y-17);ctx.closePath();ctx.fill();
      ctx.strokeStyle='#fde68a';ctx.lineWidth=1.8;ctx.beginPath(); // boca entalhada
      ctx.moveTo(x-5,y-13);ctx.quadraticCurveTo(x,y-10.5,x+5,y-13);ctx.stroke();
      const pulsoTotem=0.75+0.25*Math.sin(tempo*5+s.fase); // runa unica no peito
      ctx.globalAlpha=pulsoTotem;ctx.fillStyle='#fde68a';ctx.beginPath();
      ctx.moveTo(x,y-6);ctx.lineTo(x+3.6,y-1);ctx.lineTo(x,y+4);ctx.lineTo(x-3.6,y-1);ctx.closePath();ctx.fill();
      ctx.globalAlpha=1;
}

// pedra do cenario (movida do index na v17.4, anti-monolito)
function desenharPedra(x,y,escala,chaveMundo){
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x,y+8*escala,24*escala,8*escala,0,0,7);ctx.fill();
  if(typeof desenharSpriteCC0==='function'){
    const h=Math.abs(Math.floor(Number.isFinite(chaveMundo)?chaveMundo:1));
    const chave=typeof capitulo==='number'&&capitulo===4?'rochaCinzas':(h%5===0?'pedraOuro':(h%2===0?'pedra2':'pedra1'));
    if(desenharSpriteCC0(chave,x,y+6*escala,68*escala,68*escala,0.72))return;
  }
  ctx.fillStyle='#6b7280'; // P10 pedra em tom chapado + brilho
  ctx.beginPath();
  ctx.moveTo(x-24*escala,y+8*escala);ctx.lineTo(x-14*escala,y-14*escala);ctx.lineTo(x+2*escala,y-24*escala);
  ctx.lineTo(x+20*escala,y-8*escala);ctx.lineTo(x+24*escala,y+8*escala);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.28)';ctx.beginPath();
  ctx.moveTo(x-14*escala,y-14*escala);ctx.lineTo(x+2*escala,y-24*escala);ctx.lineTo(x+8*escala,y-6*escala);ctx.lineTo(x-6*escala,y-4*escala);ctx.closePath();ctx.fill();
}

// v19.0 lobo companheiro Fang (Sylas, o Druida) — desenhado e animado no campo
function desenharFang(f,camX,camY){
  if(!f)return;
  const x=f.x-camX,y=f.y-camY,passo=Math.sin(tempo*15)*4,lado=f.dirX<0?-1:1;
  sombraContato(x,y+16,18,0.36);
  ctx.save();ctx.translate(x,y);ctx.scale(lado,1);
  ctx.fillStyle='#57534e';ctx.beginPath();ctx.ellipse(0,2,16,9,0,0,7);ctx.fill();
  ctx.fillStyle='#a8a29e';ctx.beginPath();ctx.ellipse(2,0,12,6.5,0,0,7);ctx.fill();
  ctx.strokeStyle='#44403c';ctx.lineWidth=4;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-8,8);ctx.lineTo(-10+passo,16);ctx.moveTo(8,8);ctx.lineTo(10-passo,16);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-14,0);ctx.quadraticCurveTo(-24,-8+passo*0.6,-22,-13);ctx.stroke(); // cauda
  ctx.fillStyle='#78716c';ctx.beginPath();ctx.arc(14,-4,7.5,0,7);ctx.fill(); // cabeca
  ctx.beginPath();ctx.moveTo(11,-10);ctx.lineTo(13,-18);ctx.lineTo(17,-10);ctx.closePath();ctx.fill(); // orelha
  ctx.fillStyle='#fde047';ctx.beginPath();ctx.arc(17,-5.5,1.8,0,7);ctx.fill(); // olho brilhante
  ctx.restore();
}

// v18.4 pseudo-isometrico pacote 1 (escolha do Darlan 10:04): profundidade
// de palco sem tocar movimento/mira/colisao. Uma fila unica ordenada pela
// base (y) mistura inimigos e obstaculos: quem esta atras e tampado por
// quem esta na frente. Obstaculo na frente do arqueiro e redesenhado
// translucido quando cobre o jogador, pra nunca esconder perigo/leitura.
function sombraContato(x,y,rx,forca){
  ctx.fillStyle='rgba(0,0,0,'+(forca||0.38)+')';
  ctx.beginPath();ctx.ellipse(x,y,rx,rx*0.32,0,0,7);ctx.fill();
}
function ordenarProfundidade(lista){return lista.slice().sort((a,b)=>a.y-b.y);}
function filaProfundidade(camX,camY){
  const fila=inimigos.map(e=>({y:e.y+e.raio*0.75,tipo:'inimigo',ref:e}));
  const wz=W/(zoom||1),hz=H/(zoom||1);
  const cx=typeof camX==='number'?camX+wz/2:jogador.x;
  const cy=typeof camY==='number'?camY+hz/2:jogador.y;
  const rx=Math.ceil((wz/2+200)/340),ry=Math.ceil((hz/2+200)/340);
  for(const o of obstaculosPerto(cx,cy,Math.max(2,rx),Math.max(2,ry)))
    fila.push({y:o.y+24,tipo:'obstaculo',ref:o});
  return ordenarProfundidade(fila);
}
// v25.4 Pocas de perigo ambientais em TODOS os capitulos (lava, acido, brasas)
function pocasPerigoPerto(x,y,rx,ry){
  const lista=[],cel=680,nx=rx||2,ny=ry||2;
  const sem=(typeof mundo!=='undefined'&&mundo&&mundo.semente)||1;
  for(let i=-nx;i<=nx;i++)for(let j=-ny;j<=ny;j++){
    const gx=Math.floor(x/cel)+i,gy=Math.floor(y/cel)+j;
    const h=Math.abs(Math.sin(gx*193.7+gy*317.3+(sem%997)*0.13)*43758.5453)%1;
    if(h>0.52)continue;
    const px=gx*cel+150+h*(cel-300);
    const py=gy*cel+150+((h*13.7)%1)*(cel-300);
    if(Math.hypot(px,py)<280)continue; // origem (0,0) sempre segura!
    const raio=56+((h*7.3)%1)*34;
    const tipo=capitulo===2?'acido':capitulo===3?'brasa':'lava';
    lista.push({chave:gx+','+gy,x:px,y:py,raio,tipo,fase:h*6.28});
  }
  return lista;
}
function desenharPocasPerigo(camX,camY){
  const wz=W/(zoom||1),hz=H/(zoom||1);
  const rx=Math.ceil((wz/2+180)/680)+1,ry=Math.ceil((hz/2+180)/680)+1;
  for(const p of pocasPerigoPerto(camX+wz/2,camY+hz/2,rx,ry)){
    const px=p.x-camX,py=p.y-camY;
    if(px<-p.raio-40||px>wz+p.raio+40||py<-p.raio-40||py>hz+p.raio+40)continue;
    const pulso=0.72+0.28*Math.sin(tempo*3.2+p.fase);
    const ryE=p.raio*0.62;
    const cBorda=p.tipo==='acido'?'#14532d':p.tipo==='brasa'?'#44403c':'#292524';
    const cFundo=p.tipo==='acido'?'#16a34a':p.tipo==='brasa'?'#b45309':'#ea580c';
    const cBrilho=p.tipo==='acido'?'#86efac':p.tipo==='brasa'?'#fde047':'#fde047';
    // Borda de rocha escura irregular
    ctx.fillStyle=cBorda;
    ctx.beginPath();ctx.ellipse(px,py,p.raio+10,ryE+7,0,0,7);ctx.fill();
    // Liquido pulsante
    ctx.fillStyle=cFundo;
    ctx.beginPath();ctx.ellipse(px,py,p.raio,ryE,0,0,7);ctx.fill();
    // Nucleo quente interno
    ctx.globalAlpha=0.55*pulso;ctx.fillStyle=cBrilho;
    ctx.beginPath();ctx.ellipse(px-p.raio*0.08,py-ryE*0.06,p.raio*0.58,ryE*0.54,0,0,7);ctx.fill();
    // Bolhas subindo
    ctx.globalAlpha=0.8;ctx.strokeStyle=cBrilho;ctx.lineWidth=1.6;
    for(let i=0;i<3;i++){
      const bf=(tempo*1.2+p.fase+i*2.1)%1;
      const bx=px+Math.cos(p.fase+i*2.3)*p.raio*0.42;
      const by=py+Math.sin(p.fase+i*1.9)*ryE*0.36;
      ctx.beginPath();ctx.arc(bx,by,2+bf*6,0,7);ctx.stroke();
    }
    ctx.globalAlpha=1;
    // Borda tracejada sutil de aviso
    ctx.strokeStyle=p.tipo==='acido'?'rgba(134,239,172,.55)':'rgba(253,186,116,.55)';
    ctx.lineWidth=1.6;ctx.setLineDash([6,5]);
    ctx.beginPath();ctx.ellipse(px,py,p.raio+4,ryE+3,0,0,7);ctx.stroke();
    ctx.setLineDash([]);
    // Etiqueta discreta quando o heroi esta perto
    if(jogador&&Math.hypot(jogador.x-p.x,jogador.y-p.y)<p.raio+190){
      ctx.font='800 10px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.strokeStyle='rgba(0,0,0,.78)';ctx.lineWidth=3;
      const txt=p.tipo==='acido'?'ÁCIDO -VIDA':p.tipo==='brasa'?'BRASA -VIDA':'LAVA -VIDA';
      ctx.strokeText(txt,px,py+ryE+14);ctx.fillStyle=cBrilho;ctx.fillText(txt,px,py+ryE+14);
    }
  }
}
function desenharObstaculoCampo(o,camX,camY){
  const x=o.x-camX,y=o.y-camY;
  if(capitulo===3){ // pilar com volume: face frontal, lateral escura e topo em losango
    sombraContato(x,y+24,36,0.42);
    ctx.fillStyle='#78716c';ctx.fillRect(x-16,y-52,32,76);
    ctx.fillStyle='#d6d3d1';ctx.fillRect(x-6,y-52,12,76);
    ctx.fillStyle='#57534e'; // face lateral direita (sombra do volume)
    ctx.beginPath();ctx.moveTo(x+16,y-52);ctx.lineTo(x+26,y-60);ctx.lineTo(x+26,y+16);ctx.lineTo(x+16,y+24);ctx.closePath();ctx.fill();
    ctx.fillStyle='#e7e5e4'; // topo em losango pseudo-isometrico
    ctx.beginPath();ctx.moveTo(x-22,y-56);ctx.lineTo(x-12,y-66);ctx.lineTo(x+26,y-60);ctx.lineTo(x+16,y-50);ctx.closePath();ctx.fill();
    ctx.fillStyle='#a8a29e';ctx.fillRect(x-22,y+18,48,11);
    ctx.strokeStyle='rgba(68,64,60,.6)';ctx.lineWidth=2;
    for(const dx of [-8,0,8]){ctx.beginPath();ctx.moveTo(x+dx,y-48);ctx.lineTo(x+dx,y+16);ctx.stroke();}
  }else desenharPinheiro(x,y+18,1.45,'#15803d','#166534',Math.round(o.x*0.03+o.y*0.07));
}
function desenharObstaculosFrente(camX,camY){ // oclusao translucida sobre arqueiro e inimigos atras de arvores
  for(const o of obstaculosPerto(jogador.x,jogador.y)){
    let cobrindo=o.y>jogador.y+6&&Math.hypot(o.x-jogador.x,o.y-jogador.y)<125;
    if(!cobrindo)for(const e of inimigos){
      if(e.vida>0&&o.y>e.y-6&&Math.abs(o.x-e.x)<52&&o.y-e.y<110){cobrindo=true;break;}
    }
    if(!cobrindo)continue;
    ctx.globalAlpha=0.36;desenharObstaculoCampo(o,camX,camY);ctx.globalAlpha=1;
  }
}
