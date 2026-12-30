// party-modulos.js — v20.0: Módulos interativos ricos para o Party Games
// Bandeiras SVG reais (105 países), Adivinhe o Número interativo, Filme em Pistas
// com resposta oculta, Ritmo com percussão WebAudio real, Verdade ou Desafio com
// escolha prévia, Telefone Sem Fio passa-e-joga, Artista Falso com tela de desenho,
// Contagem Coletiva interativa, Quem Sou Eu modo testa e Desenha com palavra oculta.
'use strict';

// ===== 1. BANDEIRAS SVG REAIS (105 PAÍSES) =====
// [tipo, cores[], continente, detalhe?]
const BANDEIRAS_DB={
 'Brasil':['br',['#009c3b','#ffdf00','#002776'],'América do Sul'],
 'Japão':['disc',['#ffffff','#bc002d'],'Ásia'],
 'Canadá':['v',['#d80621','#ffffff','#d80621'],'América do Norte','maple'],
 'Itália':['v',['#009246','#ffffff','#ce2b37'],'Europa'],
 'Argentina':['h',['#74acdf','#ffffff','#74acdf'],'América do Sul','sun'],
 'França':['v',['#002395','#ffffff','#ed2939'],'Europa'],
 'Alemanha':['h',['#000000','#dd0000','#ffce00'],'Europa'],
 'Portugal':['v2',['#006600','#ff0000'],'Europa','shield'],
 'Espanha':['h3',['#aa151b','#f1bf00','#aa151b'],'Europa','shield'],
 'México':['v',['#006847','#ffffff','#ce1126'],'América do Norte','eagle'],
 'Coreia do Sul':['disc',['#ffffff','#cd2e3a','#0047a0'],'Ásia','taegeuk'],
 'África do Sul':['tri',['#de3831','#ffffff','#002395','#007a4d','#000000'],'África'],
 'Austrália':['uk',['#00008b','#ffffff','#ff0000'],'Oceania','stars'],
 'Suécia':['nordic',['#006aa7','#fecc00'],'Europa'],
 'Turquia':['solid',['#e30a17','#ffffff'],'Europa/Ásia','crescent'],
 'Egito':['h',['#ce1126','#ffffff','#000000'],'África','eagle'],
 'Estados Unidos':['canton',['#b22234','#ffffff','#3c3b6e','#ffffff'],'América do Norte','stars'],
 'Reino Unido':['uk',['#012169','#ffffff','#c8102e'],'Europa'],
 'China':['solid',['#de2910','#ffde00'],'Ásia','china'],
 'Índia':['h',['#ff9933','#ffffff','#138808'],'Ásia','wheel'],
 'Rússia':['h',['#ffffff','#0039a6','#d52b1e'],'Europa/Ásia'],
 'Coreia do Norte':['h',['#024fa2','#ed1c27','#024fa2'],'Ásia','starW'],
 'Vietnã':['solid',['#da251d','#ffff00'],'Ásia','star'],
 'Tailândia':['h5',['#a51931','#f4f5f8','#2d2a4a','#f4f5f8','#a51931'],'Ásia'],
 'Indonésia':['h',['#ce1126','#ffffff'],'Ásia'],
 'Filipinas':['tri',['#0038a8','#ce1126','#ffffff','#fcd116'],'Ásia'],
 'Malásia':['canton',['#cc0001','#ffffff','#010066','#ffcc00'],'Ásia','crescent'],
 'Singapura':['h',['#ef3340','#ffffff'],'Ásia','crescentTL'],
 'Nova Zelândia':['uk',['#00247d','#ffffff','#cc142b'],'Oceania','starsR'],
 'Irlanda':['v',['#169b62','#ffffff','#ff883e'],'Europa'],
 'Holanda':['h',['#ae1c28','#ffffff','#21468b'],'Europa'],
 'Bélgica':['v',['#000000','#fae042','#ed2939'],'Europa'],
 'Suíça':['cross',['#d52b1e','#ffffff'],'Europa'],
 'Áustria':['h',['#ed2939','#ffffff','#ed2939'],'Europa'],
 'Polônia':['h',['#ffffff','#dc143c'],'Europa'],
 'Grécia':['canton',['#0d5eaf','#ffffff','#0d5eaf','#ffffff'],'Europa','cross'],
 'Noruega':['nordic',['#ba0c2f','#ffffff','#00205b'],'Europa'],
 'Dinamarca':['nordic',['#c60c30','#ffffff'],'Europa'],
 'Finlândia':['nordic',['#ffffff','#003580'],'Europa'],
 'Islândia':['nordic',['#02529c','#ffffff','#dc1e35'],'Europa'],
 'República Tcheca':['tri',['#ffffff','#d7141a','#11457e'],'Europa'],
 'Hungria':['h',['#cd2a3e','#ffffff','#436f4d'],'Europa'],
 'Romênia':['v',['#002b7f','#fcd116','#ce1126'],'Europa'],
 'Bulgária':['h',['#ffffff','#00966e','#d62612'],'Europa'],
 'Croácia':['h',['#ff0000','#ffffff','#171796'],'Europa','shield'],
 'Sérvia':['h',['#c6363c','#0c4076','#ffffff'],'Europa','shield'],
 'Ucrânia':['h',['#0057b7','#ffd700'],'Europa'],
 'Chile':['canton2',['#ffffff','#d52b1e','#0039a6','#ffffff'],'América do Sul'],
 'Peru':['v',['#d91023','#ffffff','#d91023'],'América do Sul'],
 'Colômbia':['h3',['#fcd116','#003893','#ce1126'],'América do Sul'],
 'Venezuela':['h',['#cf142b','#00247d','#ffcc00'],'América do Sul','arc'],
 'Uruguai':['canton',['#ffffff','#0038a8','#ffffff','#fcd116'],'América do Sul','sun'],
 'Paraguai':['h',['#d52b1e','#ffffff','#0038a8'],'América do Sul','shield'],
 'Bolívia':['h',['#d52b1e','#f9e300','#007934'],'América do Sul'],
 'Equador':['h3',['#ffdd00','#034ea2','#ed1c24'],'América do Sul','shield'],
 'Cuba':['tri',['#002a8f','#ffffff','#cf142b','#ffffff'],'América Central'],
 'Jamaica':['saltire',['#009b3a','#000000','#fed100'],'América Central'],
 'Panamá':['pan',['#ffffff','#d21034','#005293','#ffffff'],'América Central'],
 'Costa Rica':['h5',['#002b7f','#ffffff','#ce1126','#ffffff','#002b7f'],'América Central'],
 'Guatemala':['v',['#4997d0','#ffffff','#4997d0'],'América Central','shield'],
 'Honduras':['h',['#0073cf','#ffffff','#0073cf'],'América Central','starsB'],
 'Nicarágua':['h',['#0067c6','#ffffff','#0067c6'],'América Central','shield'],
 'El Salvador':['h',['#0f47af','#ffffff','#0f47af'],'América Central','shield'],
 'República Dominicana':['pan',['#002d62','#ce1126','#ce1126','#002d62'],'América Central','crossW'],
 'Haiti':['h',['#00209f','#d21034'],'América Central','shield'],
 'Bahamas':['tri',['#00778b','#ffc72c','#000000'],'América Central'],
 'Trinidad e Tobago':['diag',['#da1a35','#ffffff','#000000'],'América Central'],
 'Marrocos':['solid',['#c1272d','#006233'],'África','star'],
 'Argélia':['v2',['#006233','#ffffff'],'África','crescentR'],
 'Tunísia':['solid',['#e70013','#ffffff'],'África','crescentDisc'],
 'Nigéria':['v',['#008751','#ffffff','#008751'],'África'],
 'Gana':['h',['#ce1126','#fcd116','#006b3f'],'África','starK'],
 'Quênia':['h',['#000000','#bb0000','#006600'],'África','shield'],
 'Etiópia':['h',['#078930','#fcdd09','#da121a'],'África','starB'],
 'Angola':['h',['#cc092f','#000000'],'África','starY'],
 'Moçambique':['tri',['#007168','#000000','#fce100','#d21034'],'África'],
 'Madagascar':['vL',['#ffffff','#fc3d32','#007e3a'],'África'],
 'Camarões':['v',['#007a5e','#ce1126','#fcd116'],'África','starY'],
 'Senegal':['v',['#00853f','#fdef42','#e31b23'],'África','starG'],
 'Costa do Marfim':['v',['#f77f00','#ffffff','#009e60'],'África'],
 'Zâmbia':['solid',['#198a00','#de2010','#000000','#ef7d00'],'África','zambia'],
 'Zimbábue':['tri',['#006400','#ffd200','#d40000','#ffffff'],'África'],
 'Tanzânia':['diag',['#1eb53a','#fcd116','#000000','#00a3dd'],'África'],
 'Uganda':['h6',['#000000','#fcdc04','#d90000','#000000','#fcdc04','#d90000'],'África','discW'],
 'Mali':['v',['#14b53a','#fcd116','#ce1126'],'África'],
 'Israel':['h',['#ffffff','#0038b8','#ffffff'],'Ásia','israel'],
 'Arábia Saudita':['solid',['#006c35','#ffffff'],'Ásia','sword'],
 'Emirados Árabes Unidos':['vL',['#ff0000','#00732f','#ffffff','#000000'],'Ásia'],
 'Catar':['v2',['#ffffff','#8d1b3d'],'Ásia'],
 'Kuwait':['tri',['#007a3d','#ffffff','#ce1126','#000000'],'Ásia'],
 'Iraque':['h',['#ce1126','#ffffff','#000000'],'Ásia','starsG'],
 'Irã':['h',['#239f40','#ffffff','#da0000'],'Ásia','shield'],
 'Paquistão':['v2',['#ffffff','#01411c'],'Ásia','crescentW'],
 'Bangladesh':['disc',['#006a4e','#f42a41'],'Ásia'],
 'Sri Lanka':['solid',['#ffbe29','#8d153a'],'Ásia','srilanka'],
 'Nepal':['nepal',['#dc143c','#003893','#ffffff'],'Ásia'],
 'Mongólia':['v',['#c4272f','#015197','#c4272f'],'Ásia','starY'],
 'Cazaquistão':['solid',['#00afca','#fec50c'],'Ásia','sun'],
 'Uzbequistão':['h',['#1eb53a','#ffffff','#0099b5'],'Ásia'],
 'Turcomenistão':['solid',['#00843d','#d22630'],'Ásia','crescent'],
 'Geórgia':['cross',['#ffffff','#ff0000'],'Europa/Ásia'],
 'Armênia':['h',['#d90012','#0033a0','#f2a800'],'Europa/Ásia'],
 'Azerbaijão':['h',['#00b5e2','#ef3340','#509e2f'],'Europa/Ásia','crescent'],
 'Letônia':['h3',['#9e3039','#ffffff','#9e3039'],'Europa'],
 'Lituânia':['h',['#fdb913','#006a44','#c1272d'],'Europa']
};

function estrelaSvg(cx,cy,r,cor){
  let pts='';
  for(let i=0;i<10;i++){
    const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*0.42:r;
    pts+=(cx+Math.cos(a)*rr).toFixed(1)+','+(cy+Math.sin(a)*rr).toFixed(1)+' ';
  }
  return '<polygon points="'+pts.trim()+'" fill="'+cor+'"/>';
}

function desenharBandeiraSvg(pais){
  const cfg=BANDEIRAS_DB[pais]||['h',['#2563eb','#ffffff','#ef4444'],'Mundo'];
  const [tipo,c,cont,det]=cfg;
  if(typeof BANDEIRAS_OFICIAIS_SVG!=='undefined'&&BANDEIRAS_OFICIAIS_SVG[pais]){
    return {continente:cont,svg:BANDEIRAS_OFICIAIS_SVG[pais]};
  }
  let body='';
  if(tipo==='h'||tipo==='h5'||tipo==='h6'){
    const h=120/c.length;
    c.forEach((cor,i)=>body+='<rect x="0" y="'+(i*h)+'" width="180" height="'+(h+0.5)+'" fill="'+cor+'"/>');
  }else if(tipo==='h3'){
    body='<rect width="180" height="40" fill="'+c[0]+'"/><rect y="40" width="180" height="40" fill="'+c[1]+'"/><rect y="80" width="180" height="40" fill="'+c[2]+'"/>';
    if(pais==='Colômbia'||pais==='Equador')body='<rect width="180" height="60" fill="'+c[0]+'"/><rect y="60" width="180" height="30" fill="'+c[1]+'"/><rect y="90" width="180" height="30" fill="'+c[2]+'"/>';
    if(pais==='Espanha')body='<rect width="180" height="30" fill="'+c[0]+'"/><rect y="30" width="180" height="60" fill="'+c[1]+'"/><rect y="90" width="180" height="30" fill="'+c[2]+'"/>';
    if(pais==='Letônia')body='<rect width="180" height="48" fill="'+c[0]+'"/><rect y="48" width="180" height="24" fill="'+c[1]+'"/><rect y="72" width="180" height="48" fill="'+c[2]+'"/>';
  }else if(tipo==='v'){
    const w=180/c.length;
    c.forEach((cor,i)=>body+='<rect x="'+(i*w)+'" y="0" width="'+(w+0.5)+'" height="120" fill="'+cor+'"/>');
  }else if(tipo==='v2'){
    const split=pais==='Portugal'?72:pais==='Paquistão'?48:pais==='Catar'?60:90;
    body='<rect width="'+split+'" height="120" fill="'+c[0]+'"/><rect x="'+split+'" width="'+(180-split)+'" height="120" fill="'+c[1]+'"/>';
  }else if(tipo==='vL'){
    body='<rect width="54" height="120" fill="'+c[0]+'"/>';
    const resto=c.slice(1),h=120/resto.length;
    resto.forEach((cor,i)=>body+='<rect x="54" y="'+(i*h)+'" width="126" height="'+(h+0.5)+'" fill="'+cor+'"/>');
  }else if(tipo==='br'){
    body='<rect width="180" height="120" fill="'+c[0]+'"/>'
      +'<polygon points="90,14 166,60 90,106 14,60" fill="'+c[1]+'"/>'
      +'<circle cx="90" cy="60" r="26" fill="'+c[2]+'"/>'
      +'<path d="M65,56 Q90,46 115,64" stroke="#ffffff" stroke-width="4.5" fill="none"/>';
  }else if(tipo==='disc'){
    body='<rect width="180" height="120" fill="'+c[0]+'"/>';
    if(det==='taegeuk'){
      body+='<circle cx="90" cy="60" r="24" fill="'+c[1]+'"/><path d="M66,60 A24,24 0 0,0 114,60 A12,12 0 0,0 90,60 A12,12 0 0,1 66,60Z" fill="'+c[2]+'"/>';
    }else body+='<circle cx="'+(pais==='Bangladesh'?82:90)+'" cy="60" r="30" fill="'+c[1]+'"/>';
  }else if(tipo==='nordic'){
    body='<rect width="180" height="120" fill="'+c[0]+'"/>'
      +'<rect x="48" width="24" height="120" fill="'+c[1]+'"/><rect y="48" width="180" height="24" fill="'+c[1]+'"/>';
    if(c[2])body+='<rect x="54" width="12" height="120" fill="'+c[2]+'"/><rect y="54" width="180" height="12" fill="'+c[2]+'"/>';
  }else if(tipo==='cross'){
    body='<rect width="180" height="120" fill="'+c[0]+'"/>'
      +'<rect x="76" y="18" width="28" height="84" fill="'+c[1]+'"/><rect x="48" y="46" width="84" height="28" fill="'+c[1]+'"/>';
  }else if(tipo==='canton'||tipo==='canton2'){
    if(tipo==='canton2'){
      body='<rect width="180" height="60" fill="'+c[0]+'"/><rect y="60" width="180" height="60" fill="'+c[1]+'"/>'
        +'<rect width="60" height="60" fill="'+c[2]+'"/>'+estrelaSvg(30,30,15,c[3]);
    }else{
      for(let i=0;i<9;i++)body+='<rect y="'+(i*120/9)+'" width="180" height="'+(120/9+0.5)+'" fill="'+(i%2?c[1]:c[0])+'"/>';
      body+='<rect width="74" height="64" fill="'+c[2]+'"/>';
      if(det==='cross')body+='<rect x="30" width="14" height="64" fill="'+c[3]+'"/><rect y="25" width="74" height="14" fill="'+c[3]+'"/>';
      else if(det==='sun')body+='<circle cx="37" cy="32" r="16" fill="'+c[3]+'"/>';
      else if(det==='crescent')body+='<circle cx="32" cy="32" r="14" fill="'+c[3]+'"/><circle cx="38" cy="32" r="11" fill="'+c[2]+'"/>'+estrelaSvg(48,32,7,c[3]);
      else for(let r=0;r<3;r++)for(let col=0;col<4;col++)body+='<circle cx="'+(14+col*15)+'" cy="'+(14+r*18)+'" r="3" fill="'+c[3]+'"/>';
    }
  }else if(tipo==='uk'){
    body='<rect width="180" height="120" fill="'+c[0]+'"/>';
    const w=pais==='Reino Unido'?180:90,h=pais==='Reino Unido'?120:60;
    body+='<path d="M0,0 L'+w+','+h+' M'+w+',0 L0,'+h+'" stroke="'+c[1]+'" stroke-width="'+(w/10)+'"/>'
      +'<path d="M0,0 L'+w+','+h+' M'+w+',0 L0,'+h+'" stroke="'+c[2]+'" stroke-width="'+(w/22)+'"/>'
      +'<rect x="'+(w/2-w/10)+'" width="'+(w/5)+'" height="'+h+'" fill="'+c[1]+'"/>'
      +'<rect y="'+(h/2-h/6)+'" width="'+w+'" height="'+(h/3)+'" fill="'+c[1]+'"/>'
      +'<rect x="'+(w/2-w/18)+'" width="'+(w/9)+'" height="'+h+'" fill="'+c[2]+'"/>'
      +'<rect y="'+(h/2-h/10)+'" width="'+w+'" height="'+(h/5)+'" fill="'+c[2]+'"/>';
    if(det==='stars'||det==='starsR'){
      const sc=det==='starsR'?'#ff2233':'#ffffff';
      body+=estrelaSvg(138,34,7,sc)+estrelaSvg(156,56,6,sc)+estrelaSvg(136,84,8,sc)+estrelaSvg(120,62,6,sc);
    }
  }else if(tipo==='tri'){
    const h=120/Math.max(2,c.length-1);
    c.slice(0,-1).forEach((cor,i)=>body+='<rect y="'+(i*h)+'" width="180" height="'+(h+0.5)+'" fill="'+cor+'"/>');
    body+='<polygon points="0,0 76,60 0,120" fill="'+c[c.length-1]+'"/>';
  }else if(tipo==='saltire'){
    body='<rect width="180" height="120" fill="'+c[0]+'"/>'
      +'<polygon points="0,0 78,60 0,120" fill="'+c[1]+'"/><polygon points="180,0 102,60 180,120" fill="'+c[1]+'"/>'
      +'<path d="M0,0 L180,120 M180,0 L0,120" stroke="'+c[2]+'" stroke-width="18"/>';
  }else if(tipo==='diag'){
    body='<rect width="180" height="120" fill="'+c[0]+'"/>'
      +(c[3]?'<polygon points="0,120 180,0 180,120" fill="'+c[3]+'"/>':'')
      +'<path d="M0,120 L180,0" stroke="'+c[1]+'" stroke-width="34"/>'
      +'<path d="M0,120 L180,0" stroke="'+c[2]+'" stroke-width="22"/>';
  }else if(tipo==='pan'){
    body='<rect width="90" height="60" fill="'+c[0]+'"/><rect x="90" width="90" height="60" fill="'+c[1]+'"/>'
      +'<rect y="60" width="90" height="60" fill="'+c[2]+'"/><rect x="90" y="60" width="90" height="60" fill="'+c[3]+'"/>';
    if(det==='crossW')body+='<rect x="80" width="20" height="120" fill="#ffffff"/><rect y="50" width="180" height="20" fill="#ffffff"/>';
    else body+=estrelaSvg(45,30,13,'#005293')+estrelaSvg(135,90,13,'#d21034');
  }else if(tipo==='nepal'){
    body='<rect width="180" height="120" fill="#1e1b4b"/>'
      +'<polygon points="36,10 132,58 68,58 140,110 36,110" fill="'+c[0]+'" stroke="'+c[1]+'" stroke-width="6" stroke-linejoin="round"/>'
      +'<circle cx="66" cy="86" r="10" fill="'+c[2]+'"/><circle cx="62" cy="40" r="8" fill="'+c[2]+'"/>';
  }else{
    body='<rect width="180" height="120" fill="'+c[0]+'"/>';
  }

  // Emblemas / detalhes extras
  if(det==='maple')body+=estrelaSvg(90,60,22,'#d80621');
  else if(det==='sun')body+='<circle cx="90" cy="60" r="15" fill="#facc15"/>';
  else if(det==='wheel')body+='<circle cx="90" cy="60" r="14" fill="none" stroke="#000080" stroke-width="3.5"/>';
  else if(det==='shield'||det==='eagle')body+='<circle cx="90" cy="60" r="12" fill="#facc15" stroke="#78350f" stroke-width="2.5"/>';
  else if(det==='star')body+=estrelaSvg(90,60,22,c[1]||'#ffde00');
  else if(det==='starY')body+=estrelaSvg(90,60,16,'#facc15');
  else if(det==='starK')body+=estrelaSvg(90,60,16,'#000000');
  else if(det==='starG')body+=estrelaSvg(90,60,16,'#00853f');
  else if(det==='starB')body+='<circle cx="90" cy="60" r="18" fill="#0f47af"/>'+estrelaSvg(90,60,12,'#fcdd09');
  else if(det==='starW')body+='<circle cx="64" cy="60" r="16" fill="#ffffff"/>'+estrelaSvg(64,60,12,'#ed1c27');
  else if(det==='china')body+=estrelaSvg(34,34,15,'#ffde00')+estrelaSvg(58,18,5,'#ffde00')+estrelaSvg(66,30,5,'#ffde00')+estrelaSvg(64,44,5,'#ffde00')+estrelaSvg(54,54,5,'#ffde00');
  else if(det==='crescent'||det==='crescentW'||det==='crescentR'){
    const fc=det==='crescentR'?'#d21034':'#ffffff',bg=det==='crescentW'?c[1]:det==='crescentR'?c[0]:c[0];
    const cx=det==='crescentW'?110:86;
    body+='<circle cx="'+cx+'" cy="60" r="22" fill="'+fc+'"/><circle cx="'+(cx+8)+'" cy="60" r="18" fill="'+bg+'"/>'+estrelaSvg(cx+22,60,8,fc);
  }else if(det==='crescentDisc'){
    body+='<circle cx="90" cy="60" r="26" fill="#ffffff"/><circle cx="92" cy="60" r="17" fill="#e70013"/><circle cx="97" cy="60" r="13" fill="#ffffff"/>'+estrelaSvg(102,60,6,'#e70013');
  }else if(det==='crescentTL'){
    body+='<circle cx="42" cy="30" r="16" fill="#ffffff"/><circle cx="49" cy="30" r="13" fill="#ef3340"/>'+estrelaSvg(62,30,6,'#ffffff');
  }else if(det==='israel'){
    body='<rect width="180" height="120" fill="#ffffff"/><rect y="14" width="180" height="14" fill="#0038b8"/><rect y="92" width="180" height="14" fill="#0038b8"/>'
      +'<polygon points="90,36 108,70 72,70" fill="none" stroke="#0038b8" stroke-width="3.5"/>'
      +'<polygon points="90,84 108,50 72,50" fill="none" stroke="#0038b8" stroke-width="3.5"/>';
  }else if(det==='sword')body+='<line x1="48" y1="82" x2="132" y2="82" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/><rect x="52" y="42" width="76" height="14" rx="5" fill="#ffffff"/>';
  else if(det==='arc')for(let i=-3;i<=3;i++)body+=estrelaSvg(90+i*12,62-Math.abs(i)*3,4,'#ffffff');
  else if(det==='starsB')for(let i=-2;i<=2;i++)body+=estrelaSvg(90+i*16,60+(i%2?8:-8),5,'#0073cf');
  else if(det==='starsG')for(let i=-1;i<=1;i++)body+=estrelaSvg(90+i*24,60,8,'#007a3d');
  else if(det==='discW')body+='<circle cx="90" cy="60" r="18" fill="#ffffff"/>';
  else if(det==='srilanka')body+='<rect x="10" y="10" width="160" height="100" fill="none" stroke="#ffbe29" stroke-width="8"/><rect x="58" y="16" width="106" height="88" fill="#8d153a"/>';
  else if(det==='zambia')body+='<rect x="122" y="54" width="19" height="66" fill="#de2010"/><rect x="141" y="54" width="19" height="66" fill="#000000"/><rect x="160" y="54" width="20" height="66" fill="#ef7d00"/>';

  return {
    continente:cont,
    svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 120" style="width:min(240px,80%);border-radius:12px;border:2px solid rgba(255,255,255,.35);box-shadow:0 10px 26px rgba(0,0,0,.45)">'+body+'</svg>'
  };
}

let bandeirasOficiaisPromessa=null;
function carregarBandeirasOficiaisSobDemanda(){
  if(typeof BANDEIRAS_OFICIAIS_SVG!=='undefined')return Promise.resolve(true);
  if(typeof document==='undefined'||typeof document.createElement!=='function')return Promise.resolve(false);
  if(bandeirasOficiaisPromessa)return bandeirasOficiaisPromessa;
  bandeirasOficiaisPromessa=new Promise(resolve=>{
    const s=document.createElement('script');
    s.src='bandeiras-oficiais.js?v=272';
    s.async=true;
    s.onload=()=>resolve(typeof BANDEIRAS_OFICIAIS_SVG!=='undefined');
    s.onerror=()=>{bandeirasOficiaisPromessa=null;resolve(false);};
    (document.head||document.body||document.documentElement).appendChild(s);
  });
  return bandeirasOficiaisPromessa;
}

function montarBandeira(item){
  const b=desenharBandeiraSvg(item);
  $('genPalavra').textContent='Qual é este país?';
  const caixa=document.createElement('div');caixa.className='segredoCaixa';
  const img=document.createElement('div');img.innerHTML=b.svg;
  if(typeof BANDEIRAS_OFICIAIS_SVG==='undefined'){
    carregarBandeirasOficiaisSobDemanda().then(ok=>{
      if(ok&&img.isConnected&&typeof BANDEIRAS_OFICIAIS_SVG!=='undefined'&&BANDEIRAS_OFICIAIS_SVG[item]){
        img.innerHTML=BANDEIRAS_OFICIAIS_SVG[item];
      }
    });
  }
  const info=document.createElement('p');info.className='aviso';info.textContent='Olhem a bandeira e tentem acertar o país!';
  const botoes=document.createElement('p');
  const dica=document.createElement('button');dica.className='sec';dica.innerHTML=icoParty('lampada')+'Pedir dica';
  dica.onclick=()=>{info.textContent='Dica: fica na região '+b.continente+'.';dica.disabled=true;bip(660);};
  const rev=document.createElement('button');rev.className='principal';rev.innerHTML=icoParty('eye')+'Revelar país';
  rev.onclick=()=>{$('genPalavra').textContent=item;info.textContent='País: '+item+' ('+b.continente+')';rev.disabled=true;if(typeof publicarEstadoOnline==='function')publicarEstadoOnline({revelado:item+' ('+b.continente+')'});bip(880);};
  botoes.append(dica,rev);caixa.append(img,info,botoes);$('genModulo').appendChild(caixa);
  modEstado={tipo:'bandeira',pais:item};
}

// ===== 2. FILME EM PISTAS (RESPOSTA OCULTA!) =====
function montarPistaFilme(item){
  const partes=String(item).split('—').map(s=>s.trim());
  let pistas=partes[0]||item;const resposta=partes[1]||'';
  if(resposta){const esc=resposta.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');pistas=pistas.replace(new RegExp(esc,'gi'),'???');} /* v26.3 pista nao vaza o titulo */
  $('genPalavra').textContent=pistas;
  if(!resposta)return;
  const b=document.createElement('button');b.className='sec';b.innerHTML=icoParty('eye')+'Revelar filme';
  b.onclick=()=>{b.innerHTML=icoParty('check')+escapar(resposta);b.disabled=true;if(typeof publicarEstadoOnline==='function')publicarEstadoOnline({revelado:resposta});bip(880);};
  $('genModulo').appendChild(b);
  modEstado={tipo:'filme',pistas,resposta};
}

// ===== 3. ADIVINHE O NÚMERO INTERATIVO =====
function ehPrimoNumero(n){
  if(n<2)return false;
  for(let d=2;d*d<=n;d++)if(n%d===0)return false;
  return true;
}
function sortearNumeroDaCarta(item){
  const txt=String(item||'');
  const m=txt.match(/(-?\d+)\s*(?:a|até|e|-)\s*(-?\d+)/i);
  const min=m?Math.min(parseInt(m[1],10),parseInt(m[2],10)):1;
  const max=m?Math.max(parseInt(m[1],10),parseInt(m[2],10)):100;
  const low=typeof semAcento==='function'?semAcento(txt):txt.toUpperCase();
  const multMatch=low.match(/MULTIPLO DE\s+(\d+)/);
  const termMatch=low.match(/TERMINA EM\s+(\d)/);
  const candidatos=[];
  for(let v=min;v<=max&&candidatos.length<5000;v++){
    if(low.includes('IMPAR')&&Math.abs(v)%2!==1)continue;
    if(/\bPAR\b/.test(low)&&Math.abs(v)%2!==0)continue;
    if(multMatch&&v%parseInt(multMatch[1],10)!==0)continue;
    if(low.includes('PRIMO')&&!ehPrimoNumero(v))continue;
    if(low.includes('QUADRADO PERFEITO')&&(v<0||Math.round(Math.sqrt(v))**2!==v))continue;
    if(termMatch&&Math.abs(v)%10!==parseInt(termMatch[1],10))continue;
    candidatos.push(v);
  }
  const secreto=candidatos.length?candidatos[Math.floor(Math.random()*candidatos.length)]:(min+Math.floor(Math.random()*(max-min+1)));
  return {min,max,secreto};
}
function montarNumero(item){
  const {min,max,secreto}=sortearNumeroDaCarta(item);
  let tentativas=0;
  const caixa=document.createElement('div');caixa.className='segredoCaixa';
  const status=document.createElement('p');status.style.fontWeight='800';status.textContent='Pensei num número entre '+min+' e '+max+'. Chute abaixo!';
  const linha=document.createElement('div');linha.className='linhaCodigo';
  const inp=document.createElement('input');inp.type='number';inp.min=min;inp.max=max;inp.placeholder=min+'..'+max;inp.inputMode=min<0?'text':'numeric';
  const btn=document.createElement('button');btn.className='principal';btn.innerHTML=icoParty('alvo')+'Chutar';
  const chutar=()=>{
    const v=parseInt(inp.value,10);
    if(!Number.isFinite(v)||v<min||v>max){status.textContent='Digite um número entre '+min+' e '+max+'.';bip(220);return;}
    tentativas++;
    if(v===secreto){
      status.innerHTML=icoParty('trophy')+'ACERTOU! Era <b>'+secreto+'</b> em '+tentativas+' tentativa(s)!';
      btn.disabled=true;inp.disabled=true;if(typeof animarCartaParty==='function')animarCartaParty('generico','acerto');confete();bip(990);
    }else if(v<secreto){
      status.textContent=v+' é MENOR — tente um número MAIOR ↑ (tentativa '+tentativas+')';if(typeof animarCartaParty==='function')animarCartaParty('generico','erro');bip(520);
    }else{
      status.textContent=v+' é MAIOR — tente um número MENOR ↓ (tentativa '+tentativas+')';if(typeof animarCartaParty==='function')animarCartaParty('generico','erro');bip(420);
    }
    inp.value='';inp.focus();
  };
  btn.onclick=chutar;inp.onkeydown=e=>{if(e.key==='Enter')chutar();};
  linha.append(inp,btn);caixa.append(status,linha);$('genModulo').appendChild(caixa);
  modEstado={tipo:'numero',min,max,secreto};
}

// ===== 4. VERDADE OU DESAFIO COM ESCOLHA PRÉVIA =====
function montarVerdade(item){
  const todos=(typeof GENERICOS!=='undefined'&&GENERICOS.verdade)?GENERICOS.verdade.itens:[item];
  const verdades=todos.filter(x=>/^Verdade/i.test(x));
  const desafios=todos.filter(x=>/^Desafio/i.test(x));
  $('genPalavra').textContent='Escolha: Verdade ou Desafio?';
  const caixa=document.createElement('div');caixa.className='segredoCaixa';
  const bV=document.createElement('button');bV.className='principal';bV.innerHTML=icoParty('eye')+'Verdade';
  const bD=document.createElement('button');bD.className='sec';bD.innerHTML=icoParty('fire')+'Desafio';
  const escolher=(lista)=>{
    const esc=lista[Math.floor(Math.random()*lista.length)]||item;
    $('genPalavra').textContent=esc;caixa.innerHTML='<p class="aviso">Cumpra e toque em Próximo!</p>';bip(880);
  };
  bV.onclick=()=>escolher(verdades.length?verdades:todos);
  bD.onclick=()=>escolher(desafios.length?desafios:todos);
  caixa.append(bV,bD);$('genModulo').appendChild(caixa);
  modEstado={tipo:'verdade'};
}

// ===== 5. JOGO DO RITMO COM PERCUSSÃO WEBAUDIO REAL =====
function montarRitmo(item){
  const passos=String(item).split('·').map(s=>s.trim()).filter(Boolean);
  const caixa=document.createElement('div');caixa.className='segredoCaixa';
  const eq=document.createElement('div');eq.className='eqBarras';eq.innerHTML='<i></i><i></i><i></i><i></i><i></i>';
  const barra=document.createElement('p');barra.style.fontSize='18px';barra.style.fontWeight='900';
  const spans=passos.map(p=>{const s=document.createElement('span');s.textContent=p;s.style.cssText='display:inline-block;padding:4px 8px;margin:3px;border-radius:8px;background:rgba(255,255,255,.12)';barra.appendChild(s);return s;});
  const btn=document.createElement('button');btn.className='principal';btn.innerHTML=icoParty('sound')+'Ouvir ritmo';
  let timers=[];
  const parar=()=>{eq.classList.remove('tocando');timers.forEach(clearTimeout);timers=[];spans.forEach(s=>s.style.background='rgba(255,255,255,.12)');};
  btn.onclick=()=>{
    parar();eq.classList.add('tocando');
    passos.forEach((p,i)=>{
      const t=setTimeout(()=>{
        spans.forEach((s,j)=>s.style.background=j===i?'#d99a26':'rgba(255,255,255,.12)');
        const low=semAcento(p);
        if(low.includes('PAUSA'))return;
        if(low.includes('QUATRO PALMAS'))tocarSequenciaParty([[1400,0,'ruido',.05],[0,.05],[1400,0,'ruido',.05],[0,.05],[1400,0,'ruido',.05],[0,.05],[1400,0,'ruido',.05]]);
        else if(low.includes('JOELHO'))tocarSequenciaParty([[145,.11,'triangle',72]]);
        else if(low.includes('PE')&&!low.includes('PEITO'))tocarSequenciaParty([[110,.16,'sine',55]]);
        else if(low.includes('PEITO'))tocarSequenciaParty([[180,.14,'triangle',90]]);
        else if(low.includes('ESTALO'))tocarSequenciaParty([[1900,.06,'square',900]]);
        else tocarSequenciaParty([[1400,0,'ruido',.11]]);
      },i*460);
      timers.push(t);
    });
    timers.push(setTimeout(()=>{eq.classList.remove('tocando');spans.forEach(s=>s.style.background='rgba(255,255,255,.12)');},passos.length*460+300));
  };
  caixa.append(eq,barra,btn);$('genModulo').appendChild(caixa);
  modEstado={tipo:'ritmo',pararSom:parar};
}

// ===== 6. TELEFONE SEM FIO PASSA-E-JOGA =====
function montarTelefone(item){
  const frase=item;
  $('genPalavra').textContent='Telefone Sem Fio';
  const caixa=document.createElement('div');caixa.className='segredoCaixa';
  const txt=document.createElement('p');txt.style.fontSize='20px';txt.style.fontWeight='800';txt.textContent='Frase secreta: "'+frase+'"';
  const btnEsconder=document.createElement('button');btnEsconder.className='principal';btnEsconder.innerHTML=icoParty('naovejo')+'Memorizei! Esconder e começar';
  btnEsconder.onclick=()=>{
    txt.textContent='Frase escondida! Sussurrem ou desenhem no quadro abaixo e passem o celular.';
    btnEsconder.style.display='none';
    montarDesenho();
    const rev=document.createElement('button');rev.className='sec';rev.innerHTML=icoParty('eye')+'Revelar frase original';
    rev.onclick=()=>{txt.innerHTML=icoParty('trophy')+'Frase original: <b>"'+escapar(frase)+'"</b>';rev.disabled=true;bip(880);};
    caixa.appendChild(rev);
  };
  caixa.append(txt,btnEsconder);$('genModulo').appendChild(caixa);
  modEstado={tipo:'telefone',frase};
}

// ===== 7. CONTAGEM COLETIVA INTERATIVA =====
function analisarContagem(item){
  const txt=String(item||'');
  const low=typeof semAcento==='function'?semAcento(txt):txt.toUpperCase();
  let inicio=1,fim=20,passo=1;
  const mDoAo=txt.match(/do\s+(\d+)\s+ao\s+(\d+)/i);
  const mComece=txt.match(/comecem\s+no\s+(\d+)\s+e\s+contem\s+at[ée]\s+(\d+)/i);
  const mDeEmDe=txt.match(/de\s+(\d+)\s+em\s+(\d+)\s+at[ée]\s+(\d+)/i);
  const mSomando=txt.match(/somando\s+(\d+)\s+a\s+partir\s+do\s+(\d+)\s+at[ée].*?(\d+)/i);
  const mDimin=txt.match(/diminuindo\s+(\d+)\s+a\s+partir\s+do\s+(\d+)/i);
  const mTab=txt.match(/tabuada\s+do\s+(\d+).*?do\s+(\d+)\s+at[ée]\s+o?\s*(\d+)/i);
  const mAte=txt.match(/at[ée]\s+o?\s*(\d+)/i);
  if(mTab){passo=+mTab[1];inicio=+mTab[2];fim=+mTab[3];}
  else if(mDeEmDe){passo=+mDeEmDe[1];inicio=passo;fim=+mDeEmDe[3];}
  else if(mSomando){passo=+mSomando[1];inicio=+mSomando[2];fim=+mSomando[3];}
  else if(mDimin){passo=-parseInt(mDimin[1],10);inicio=+mDimin[2];fim=0;}
  else if(mComece){inicio=+mComece[1];fim=+mComece[2];}
  else if(mDoAo){inicio=+mDoAo[1];fim=+mDoAo[2];passo=inicio>fim?-1:1;}
  else if(mAte){
    fim=+mAte[1];
    if(low.includes('IMPAR')){inicio=1;passo=2;}
    else if(low.includes('PAR')&&!low.includes('TROCANDO')){inicio=2;passo=2;}
    else if(low.includes('TERMINADOS EM ZERO')){inicio=10;passo=10;}
    else{inicio=1;passo=1;}
  }
  const seq=[];
  if(passo>0)for(let v=inicio;v<=fim&&seq.length<200;v+=passo)seq.push(v);
  else if(passo<0)for(let v=inicio;v>=fim&&seq.length<200;v+=passo)seq.push(v);
  return seq.length?seq:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20];
}
function montarContagem(item){
  const seq=analisarContagem(item);
  const meta=seq[seq.length-1];
  let idx=-1,falhas=0;
  const caixa=document.createElement('div');caixa.className='segredoCaixa';
  const num=document.createElement('div');num.className='tempo';num.textContent='— / '+meta;
  const info=document.createElement('p');info.className='aviso';info.textContent='Próximo número esperado: '+seq[0]+' ('+seq.length+' passos até '+meta+')';
  const bMais=document.createElement('button');bMais.className='principal';bMais.innerHTML=icoParty('plus')+'Falar '+seq[0];
  const bErro=document.createElement('button');bErro.className='sec';bErro.innerHTML=icoParty('proibido')+'Atropelou! Zerar';
  bMais.onclick=()=>{
    idx++;
    const val=seq[idx];
    num.textContent=val+' / '+meta;bip(500+Math.min(20,idx+1)*26);
    if(idx>=seq.length-1){
      info.innerHTML=icoParty('trophy')+'CONSEGUIRAM! Chegaram em '+meta+' ('+falhas+' atropelos)!';
      confete();bMais.disabled=true;
    }else{
      const prox=seq[idx+1];
      info.textContent='Faltam '+(seq.length-1-idx)+' · próximo: '+prox;
      bMais.innerHTML=icoParty('plus')+'Falar '+prox;
    }
  };
  bErro.onclick=()=>{idx=-1;falhas++;num.textContent='— / '+meta;info.textContent='Atropelou! Recomeça em '+seq[0]+' (tentativa '+(falhas+1)+').';bMais.innerHTML=icoParty('plus')+'Falar '+seq[0];bip(200);bMais.disabled=false;};
  caixa.append(num,info,bMais,bErro);$('genModulo').appendChild(caixa);
  modEstado={tipo:'contagem',meta,passos:seq.length,seq};
}

// ===== 8. QUEM SOU EU? (MODO TESTA) =====
function montarQuem(item){
  let oculto=true;
  $('genPalavra').textContent='Coloque na testa e toque para mostrar';
  const b=document.createElement('button');b.className='principal';b.innerHTML=icoParty('eye')+'Mostrar na testa';
  b.onclick=()=>{
    oculto=!oculto;
    $('genPalavra').textContent=oculto?'Escondido (toque para mostrar)':item;
    b.innerHTML=oculto?(icoParty('eye')+'Mostrar na testa'):(icoParty('naovejo')+'Esconder');
    bip(760);
  };
  $('genModulo').appendChild(b);
  modEstado={tipo:'quem',item};
}

// ===== 9. DESENHA E ADIVINHA (COMEÇA OCULTA PRO GRUPO NÃO VER + QUADRO) =====
function montarDesenhaOculto(item){
  let oculta=true;
  $('genPalavra').textContent='Palavra escondida — só quem desenha espia!';
  const b=document.createElement('button');b.className='sec';b.innerHTML=icoParty('eye')+'Espiar palavra secreta';
  b.onclick=()=>{
    oculta=!oculta;
    $('genPalavra').textContent=oculta?'Palavra escondida — desenhe!':item;
    b.innerHTML=oculta?(icoParty('eye')+'Espiar palavra secreta'):(icoParty('naovejo')+'Esconder palavra');
    bip(660);
  };
  $('genModulo').appendChild(b);
  montarDesenho();
}

// ===== 10. EU NUNCA (BOTÃO NUNCA FIZ + FIM LIMPO) =====
function montarEuNunca(){
  const b=document.createElement('button');b.className='sec';b.innerHTML=icoParty('check')+'Nunca fiz (próxima)';
  b.onclick=()=>proximoGenerico(false);
  $('genModulo').appendChild(b);
}

if(typeof globalThis!=='undefined'){
  globalThis.BANDEIRAS_DB=BANDEIRAS_DB;
  globalThis.desenharBandeiraSvg=desenharBandeiraSvg;
  globalThis.montarBandeira=montarBandeira;
  globalThis.montarPistaFilme=montarPistaFilme;
  globalThis.montarNumero=montarNumero;
  globalThis.montarVerdade=montarVerdade;
  globalThis.montarRitmo=montarRitmo;
  globalThis.montarTelefone=montarTelefone;
  globalThis.montarContagem=montarContagem;
  globalThis.montarQuem=montarQuem;
  globalThis.montarDesenhaOculto=montarDesenhaOculto;
  globalThis.montarEuNunca=montarEuNunca;
}
if(typeof module!=='undefined'&&module.exports){
  module.exports={BANDEIRAS_DB,desenharBandeiraSvg};
}
