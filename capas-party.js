// v18.2 Capas de caixa originais do Party (pedido do Darlan 10:13-10:17):
// arte 100% nossa, uma cena por jogo, para identificar so de olhar na
// prateleira. Nenhuma capa real e copiada ou baixada.
// Cada capa: cor forte propria + cena da mecanica + lema curto.
// O titulo, jogadores e tempo vem do catalogo/ficha (party.html).
'use strict';
function cpPessoa(x,y,s,cor,pose){
  const bracos={baixo:'M0 18 L-20 42 M0 18 L20 42',cima:'M0 18 L-24 -12 M0 18 L24 -12',
    aponta:'M0 18 L-16 38 M0 18 L30 6',acena:'M0 18 L-16 38 M0 18 L22 -14',
    cruza:'M-16 26 L16 40 M16 26 L-16 40',palma:'M0 18 L-8 34 M0 18 L10 30'}[pose||'baixo'];
  return '<g transform="translate('+x+' '+y+') scale('+s+')">'
    +'<circle cx="0" cy="-16" r="15" fill="#fff3e0" stroke="'+cor+'" stroke-width="5"/>'
    +'<circle cx="-5" cy="-19" r="2.6" fill="'+cor+'"/><circle cx="5" cy="-19" r="2.6" fill="'+cor+'"/>'
    +'<path d="M-6 -9 Q0 -4 6 -9" stroke="'+cor+'" stroke-width="3.4" fill="none" stroke-linecap="round"/>'
    +'<path d="M0 0 L0 44 M0 44 L-17 76 M0 44 L17 76 '+bracos+'" stroke="'+cor+'" stroke-width="9" stroke-linecap="round" fill="none"/></g>';
}
function cpBalao(x,y,w,h,cor,inner){
  return '<g><path d="M'+x+' '+y+' h'+w+' a12 12 0 0 1 12 12 v'+(h-24)+' a12 12 0 0 1 -12 12 h-'+Math.round(w*0.45)
    +' l-24 26 v-26 h-'+Math.round(w*0.55)+' a12 12 0 0 1 -12 -12 v-'+(h-24)+' a12 12 0 0 1 12 -12z" fill="#fff8ec" stroke="'+cor+'" stroke-width="5" stroke-linejoin="round"/>'+(inner||'')+'</g>';
}
function cpLinha(x,y,w,cor){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="13" rx="6.5" fill="'+cor+'"/>';}
function cpTexto(x,y,t,tam,cor,fonte){return '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="'+(fonte||'Georgia,serif')+'" font-size="'+tam+'" font-weight="bold" fill="'+cor+'">'+t+'</text>';}
function cpEstrela(x,y,s,cor){return '<polygon transform="translate('+x+' '+y+') scale('+s+')" points="0,-26 7,-8 26,-8 11,4 16,24 0,12 -16,24 -11,4 -26,-8 -7,-8" fill="'+cor+'" stroke="rgba(0,0,0,.35)" stroke-width="3" stroke-linejoin="round"/>';}
function cpNota(x,y,s,cor){return '<g transform="translate('+x+' '+y+') scale('+s+')" fill="'+cor+'"><ellipse cx="0" cy="26" rx="13" ry="9" transform="rotate(-18 0 26)"/><rect x="10" y="-30" width="5" height="56"/><path d="M10 -30 q24 4 20 26 q-2 -14 -20 -16z"/></g>';}
function cpRaio(x,y,s,cor){return '<polygon transform="translate('+x+' '+y+') scale('+s+')" points="12,-42 -20,10 -2,10 -14,44 26,-12 6,-12" fill="'+(cor||'#ffe45e')+'" stroke="#8a4b00" stroke-width="4" stroke-linejoin="round"/>';}
function cpOlho(x,y,s,cor){return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-46 0 Q0 -38 46 0 Q0 38 -46 0z" fill="#fff" stroke="'+cor+'" stroke-width="5"/><circle r="17" fill="'+cor+'"/><circle r="7" fill="#101820"/><circle cx="6" cy="-6" r="4" fill="#fff"/></g>';}
function cpCarta(x,y,rot,cor,inner){return '<g transform="translate('+x+' '+y+') rotate('+rot+')"><rect x="-34" y="-48" width="68" height="96" rx="9" fill="#fff8ec" stroke="'+cor+'" stroke-width="5"/>'+(inner||'')+'</g>';}
function cpMascara(x,y,s,cor,boca){return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-34 -30 q34 -30 68 0 q-4 58 -34 74 q-30 -16 -34 -74z" fill="'+cor+'" stroke="rgba(0,0,0,.45)" stroke-width="4"/><ellipse cx="-14" cy="-8" rx="7" ry="11" fill="#101820"/><ellipse cx="14" cy="-8" rx="7" ry="11" fill="#101820"/><path d="'+(boca||'M-13 24 q13 9 26 0')+'" stroke="#101820" stroke-width="5" fill="none" stroke-linecap="round"/></g>';}
function cpProibido(x,y,r){return '<g><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="rgba(255,255,255,.92)" stroke="#d92323" stroke-width="'+Math.round(r/3.4)+'"/><line x1="'+(x-r*0.7)+'" y1="'+(y+r*0.7)+'" x2="'+(x+r*0.7)+'" y2="'+(y-r*0.7)+'" stroke="#d92323" stroke-width="'+Math.round(r/3.4)+'" stroke-linecap="round"/></g>';}

const CAPAS_PARTY={
naopode:['#eb5757','#8e1f2f','Palavras proibidas',
  cpBalao(30,22,140,86,'#4d0d18',cpLinha(48,44,84,'#2d9cdb')+cpLinha(48,68,112,'#f2c94c')+'<line x1="46" y1="92" x2="164" y2="58" stroke="#eb5757" stroke-width="10" stroke-linecap="round"/>')
  +cpProibido(158,132,27)],
fluxo:['#2d9cdb','#123a6e','Não trave a história',
  '<path d="M-6 118 Q40 84 76 112 T156 104 T214 78" stroke="#aee3ff" stroke-width="17" fill="none" stroke-linecap="round"/>'
  +'<path d="M-6 146 Q46 116 88 140 T214 116" stroke="#5ec2f2" stroke-width="13" fill="none" stroke-linecap="round"/>'
  +cpPessoa(58,38,.82,'#0b2a4d','acena')+cpPessoa(138,30,.82,'#0b2a4d','aponta')+cpEstrela(178,34,.8,'#ffe45e')],
ito:['#f2994a','#9a3d12','Ordene sem revelar',
  cpCarta(48,86,-10,'#7a2d0c',cpTexto(0,16,'?',52,'#9a3d12'))
  +cpCarta(102,76,0,'#7a2d0c',cpTexto(0,18,'7',56,'#d94f30'))
  +cpCarta(154,88,10,'#7a2d0c',cpTexto(0,16,'?',52,'#9a3d12'))
  +'<path d="M34 150 h132 M150 138 l18 12 -18 12" stroke="#fff3e0" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'],
quem:['#bb6bd9','#4a1d6e','Pergunte sim ou não',
  cpPessoa(100,66,1.05,'#2c0f45','baixo')
  +'<rect x="58" y="6" width="84" height="34" rx="8" fill="#fff8ec" stroke="#2c0f45" stroke-width="5"/>'
  +cpTexto(100,32,'?',26,'#7b2d8b')+cpBalao(126,108,58,40,'#2c0f45',cpTexto(156,136,'SIM',17,'#4a1d6e','system-ui,sans-serif'))],
mimica:['#f2994a','#d94f30','Sem falar nada',
  cpPessoa(72,58,1.05,'#5b2a12','cima')+cpRaio(150,72,1.25)+cpProibido(38,140,20)],
provavel:['#f2c94c','#b7791f','Aponte ao mesmo tempo',
  cpPessoa(100,70,1,'#6b4200','baixo')
  +'<path d="M8 34 L66 66 M192 34 L134 66 M26 138 L68 104 M174 138 L132 104" stroke="#fff3b0" stroke-width="11" stroke-linecap="round"/>'
  +'<circle cx="10" cy="32" r="11" fill="#fff3e0" stroke="#6b4200" stroke-width="4"/><circle cx="190" cy="32" r="11" fill="#fff3e0" stroke="#6b4200" stroke-width="4"/>'
  +cpTexto(100,28,'3 2 1',30,'#6b4200')],
impostor:['#34495e','#101820','Um deles mente',
  cpMascara(44,72,.92,'#dfe6ee')+cpMascara(156,72,.92,'#dfe6ee')+cpMascara(100,96,1.08,'#eb5757','M-13 30 q13 -11 26 0')],
artista:['#9b51e0','#3d2a7a','Quem nao sabe?',
  '<path d="M100 16 a74 64 0 1 0 46 116 a21 19 0 0 1 8-29 a27 23 0 0 0 20-31 a74 64 0 0 0-74-56z" fill="#f7e8c9" stroke="#2a1650" stroke-width="5"/>'
  +'<circle cx="60" cy="54" r="15" fill="#eb5757"/><circle cx="104" cy="38" r="15" fill="#f2c94c"/><circle cx="142" cy="64" r="15" fill="#2d9cdb"/><circle cx="50" cy="100" r="15" fill="#27ae60"/>'
  +cpOlho(100,122,.82,'#3d2a7a')],
insider:['#56ccf2','#14506e','Um guia em segredo',
  cpOlho(84,72,1.25,'#0d3a52')
  +'<circle cx="146" cy="112" r="34" fill="rgba(255,255,255,.25)" stroke="#0d3a52" stroke-width="9"/>'
  +'<line x1="170" y1="136" x2="196" y2="162" stroke="#0d3a52" stroke-width="13" stroke-linecap="round"/>'],
rimas:['#eb5757','#6e1423','Rime ou saia da roda',
  '<rect x="82" y="18" width="36" height="66" rx="18" fill="#2b2b3a" stroke="#ffd166" stroke-width="5"/>'
  +'<path d="M82 40 h36 M82 58 h36" stroke="#ffd166" stroke-width="4"/>'
  +'<path d="M64 66 a36 36 0 0 0 72 0 M100 104 v34 M72 152 h56" stroke="#fff3e0" stroke-width="8" fill="none" stroke-linecap="round"/>'
  +cpNota(38,52,.9,'#ffe45e')+cpNota(164,44,.75,'#aee3ff')+cpTexto(100,166,'AO AO AO',19,'#ffe45e')],
umapalavra:['#27ae60','#0f5132','Uma palavra por vez',
  '<path d="M100 34 C78 18 44 16 24 26 v112 c20-10 54-8 76 8 c22-16 56-18 76-8 V26 c-20-10-54-8-76 8z" fill="#fff8ec" stroke="#0c3319" stroke-width="5" stroke-linejoin="round"/>'
  +'<path d="M100 34 v112" stroke="#0c3319" stroke-width="4"/>'
  +cpLinha(38,58,46,'#27ae60')+cpLinha(38,82,38,'#f2c94c')+cpLinha(116,58,46,'#2d9cdb')+cpLinha(116,82,34,'#eb5757')
  +cpEstrela(100,20,.7,'#ffe45e')],
descreva:['#2d9cdb','#1b3a6b','Gestos e sons, sem falar',
  cpPessoa(64,62,1,'#0e2440','cima')+cpProibido(150,52,30)
  +'<path d="M118 118 q14-16 30 0 q16 16 32 0 M118 140 q14-16 30 0 q16 16 32 0" stroke="#aee3ff" stroke-width="7" fill="none" stroke-linecap="round"/>'],
soletrando:['#f2994a','#8a4b00','Letra por letra',
  ['C','A','S','A'].map(function(l,i){return '<g transform="translate('+(38+i*42)+' '+(62+(i%2)*34)+') rotate('+(-7+i*5)+')"><rect x="-19" y="-19" width="38" height="38" rx="7" fill="#fff8ec" stroke="#6b4200" stroke-width="4"/>'+cpTexto(0,10,l,26,'#b7791f')+'</g>';}).join('')
  +cpTexto(100,152,'C-A-S-A',24,'#fff3e0')],
categoria:['#56ccf2','#1d4e6e','Não trave na categoria',
  '<rect x="26" y="34" width="66" height="96" rx="9" fill="#fff8ec" stroke="#0e2f45" stroke-width="5"/>'
  +'<rect x="108" y="34" width="66" height="96" rx="9" fill="#ffe9a8" stroke="#0e2f45" stroke-width="5"/>'
  +cpTexto(59,76,'FRUTA',16,'#1d4e6e','system-ui,sans-serif')+cpTexto(141,76,'ANIMAL',16,'#8a4b00','system-ui,sans-serif')
  +'<circle cx="59" cy="104" r="14" fill="#eb5757"/><path d="M59 90 q4-12 16-14" stroke="#27ae60" stroke-width="5" fill="none" stroke-linecap="round"/>'
  +'<circle cx="141" cy="102" r="14" fill="#f2994a"/><path d="M130 92 l-6-14 M152 92 l6-14" stroke="#f2994a" stroke-width="7" stroke-linecap="round"/>'
  +cpRaio(100,150,.55)],
verdades:['#9b51e0','#33185e','Duas verdades, uma mentira',
  cpCarta(50,84,-11,'#241040',cpTexto(0,14,'V',46,'#27ae60'))
  +cpCarta(100,72,0,'#241040',cpTexto(0,16,'?',50,'#9b51e0'))
  +cpCarta(150,84,11,'#241040',cpTexto(0,14,'V',46,'#27ae60'))],
eununca:['#eb5757','#7a1f3d','Baixe um dedo',
  '<path d="M52 158 V84 a11 11 0 0 1 22 0 V62 a11 11 0 0 1 22 0 V54 a11 11 0 0 1 22 0 v26 a11 11 0 0 1 22 0 v30 q26-14 34 4 q7 17-16 34 l-22 14 z" fill="#fff3e0" stroke="#4d0d18" stroke-width="5" stroke-linejoin="round"/>'
  +'<path d="M74 84 v40 M96 62 v62 M118 60 v64 M140 82 v42" stroke="#e8b48c" stroke-width="4"/>'
  +cpProibido(164,36,22)],
verdade:['#f2c94c','#8a5a00','Escolha antes de revelar',
  '<rect x="42" y="42" width="116" height="116" rx="20" fill="#fff8ec" stroke="#6b4200" stroke-width="6" transform="rotate(-8 100 100)"/>'
  +[[72,74],[128,74],[100,100],[72,126],[128,126]].map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="13" fill="#d94f30"/>';}).join('')
  +cpTexto(100,30,'VERDADE OU DESAFIO',15,'#6b4200','system-ui,sans-serif')],
mestremandou:['#f2c94c','#9a6a00','Só obedeça o mestre',
  '<path d="M42 92 L30 38 L70 66 L100 26 L130 66 L170 38 L158 92z" fill="#ffe45e" stroke="#8a5a00" stroke-width="5" stroke-linejoin="round"/>'
  +'<rect x="42" y="92" width="116" height="24" rx="8" fill="#d94f30" stroke="#8a5a00" stroke-width="5"/>'
  +'<circle cx="70" cy="104" r="7" fill="#fff"/><circle cx="100" cy="104" r="7" fill="#aee3ff"/><circle cx="130" cy="104" r="7" fill="#fff"/>'
  +cpPessoa(100,126,.62,'#6b4200','cima')],
estatua:['#bb6bd9','#4a1d6e','A música parou, congele',
  cpPessoa(66,58,1,'#2c0f45','cima')+cpPessoa(140,62,.95,'#2c0f45','palma')
  +cpNota(34,34,.85,'#ffe45e')+cpNota(172,30,.7,'#aee3ff')
  +cpProibido(172,128,21)],
telefone:['#27ae60','#0f5132','O sussurro muda tudo',
  cpPessoa(48,66,.95,'#0c3319','palma')+cpPessoa(152,66,.95,'#0c3319','baixo')
  +'<path d="M78 62 q22-18 44 0 M78 84 q22 14 44 0" stroke="#ffe45e" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="2 12"/>'
  +cpTexto(100,42,'?',38,'#fff3e0')],
som:['#2d9cdb','#123a6e','Ouça e adivinhe',
  '<path d="M34 70 v34 h24 l44 36 V34 L58 70z" fill="#fff8ec" stroke="#0b2a4d" stroke-width="5" stroke-linejoin="round"/>'
  +'<path d="M122 58 q24 28 0 58 M142 42 q38 44 0 90" stroke="#ffe45e" stroke-width="9" fill="none" stroke-linecap="round"/>'
  +cpTexto(168,160,'?',34,'#fff3e0')],
musica:['#eb5757','#6e1423','Quantas notas bastam?',
  cpNota(62,86,1.5,'#fff3e0')+cpNota(122,66,1.15,'#ffe45e')+cpNota(164,104,.9,'#aee3ff')
  +'<path d="M16 142 q28-16 56 0 t56 0 t56 0" stroke="#ffb3b3" stroke-width="6" fill="none" stroke-linecap="round"/>'],
desenha:['#2d9cdb','#1b3a6b','Rabisco que vale ponto',
  '<rect x="24" y="20" width="132" height="118" rx="8" fill="#fff8ec" stroke="#0e2440" stroke-width="5"/>'
  +'<path d="M48 92 L90 54 L132 92 M58 86 v38 h64 v-38 M82 124 v-26 h18 v26" stroke="#1b3a6b" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>'
  +'<circle cx="132" cy="42" r="11" fill="none" stroke="#f2994a" stroke-width="5"/>'
  +'<path d="M128 128 l44-52 16 14 -44 52 -20 6z" fill="#f2c94c" stroke="#0e2440" stroke-width="5" stroke-linejoin="round"/>'
  +'<path d="M172 76 l16-14 -6 22z" fill="#eb5757" stroke="#0e2440" stroke-width="4" stroke-linejoin="round"/>'],
pose:['#f2994a','#9a3d12','Pose pra foto',
  '<rect x="26" y="48" width="148" height="104" rx="16" fill="#2b2b3a" stroke="#fff3e0" stroke-width="5"/>'
  +'<rect x="74" y="30" width="52" height="24" rx="8" fill="#2b2b3a" stroke="#fff3e0" stroke-width="5"/>'
  +'<circle cx="100" cy="100" r="34" fill="#aee3ff" stroke="#fff3e0" stroke-width="6"/><circle cx="100" cy="100" r="17" fill="#1b3a6b"/><circle cx="108" cy="92" r="6" fill="#fff"/>'
  +'<circle cx="152" cy="68" r="8" fill="#eb5757"/>'+cpEstrela(42,34,.7,'#ffe45e')],
olhares:['#34495e','#0d1620','Quem rir primeiro perde',
  cpOlho(56,72,.95,'#101820')+cpOlho(146,72,.95,'#101820')
  +'<path d="M22 30 l42 16 M180 30 l-42 16" stroke="#eb5757" stroke-width="9" stroke-linecap="round"/>'
  +cpRaio(101,128,.7)],
quemdise:['#9b51e0','#33185e','Quem falou isso?',
  cpBalao(26,24,148,82,'#241040',cpTexto(100,82,'“...”',52,'#9b51e0'))
  +cpPessoa(100,124,.72,'#241040','baixo')+cpTexto(162,150,'?',36,'#ffe45e')],
mimidupla:['#27ae60','#0f5132','Dois atores, uma cena',
  cpPessoa(62,60,1,'#0c3319','cima')+cpPessoa(140,60,1,'#0c3319','acena')
  +'<path d="M62 140 q38-22 76 0" stroke="#ffe45e" stroke-width="7" fill="none" stroke-linecap="round"/>'],
relampago:['#f2c94c','#b7791f','Cinco segundos por vez',
  cpRaio(100,80,1.7)+cpBalao(104,102,74,46,'#6b4200',cpLinha(122,122,42,'#d94f30'))],
adedanha:['#27ae60','#14532d','Preencha e grite STOP',
  '<rect x="26" y="16" width="148" height="128" rx="10" fill="#fff8ec" stroke="#0c3319" stroke-width="5"/>'
  +'<rect x="26" y="16" width="148" height="36" rx="10" fill="#f2c94c"/>'
  +cpTexto(100,42,'LETRA B',25,'#14532d')
  +'<g stroke="#9db8a4" stroke-width="4"><line x1="76" y1="52" x2="76" y2="144"/><line x1="126" y1="52" x2="126" y2="144"/><line x1="26" y1="84" x2="174" y2="84"/><line x1="26" y1="114" x2="174" y2="114"/></g>'
  +cpTexto(51,78,'B',23,'#14532d')+cpTexto(101,109,'B',23,'#14532d')+cpTexto(150,140,'B',23,'#14532d')
  +'<circle cx="166" cy="140" r="26" fill="#eb5757" stroke="#4d0d18" stroke-width="5"/>'+cpTexto(166,147,'STOP',14,'#fff','system-ui,sans-serif')],
contagem:['#56ccf2','#14506e','Contem sem atropelar',
  [1,2,3].map(function(n,i){return '<g transform="translate('+(46+i*54)+' '+(96-i*26)+')"><circle r="27" fill="#fff8ec" stroke="#0d3a52" stroke-width="5"/>'+cpTexto(0,11,String(n),34,'#14506e')+'</g>';}).join('')
  +'<path d="M30 148 q70-26 140 0" stroke="#ffe45e" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="2 13"/>'],
forca:['#56ccf2','#1d4e6e','Adivinhe a palavra',
  '<path d="M42 156 V22 h92 M42 52 l34-30 M134 22 v34" stroke="#3a2410" stroke-width="11" stroke-linecap="round" fill="none"/>'
  +'<circle cx="134" cy="76" r="20" fill="none" stroke="#f7e8c9" stroke-width="7"/>'
  +'<path d="M134 96 v34 M134 108 l-24 16 M134 108 l24 16 M134 130 l-18 26 M134 130 l18 26" stroke="#f7e8c9" stroke-width="8" stroke-linecap="round" fill="none"/>'
  +cpTexto(26,150,'F',30,'#ffe45e')
  +'<g stroke="#fff" stroke-width="5" stroke-linecap="round"><line x1="52" y1="150" x2="76" y2="150"/><line x1="86" y1="150" x2="110" y2="150"/><line x1="120" y1="150" x2="144" y2="150"/><line x1="154" y1="150" x2="178" y2="150"/></g>'],
quiz:['#f2c94c','#b7791f','Quem sabe, aperta',
  '<circle cx="100" cy="64" r="50" fill="#fff8ec" stroke="#6b4200" stroke-width="5"/>'
  +cpTexto(100,90,'?',72,'#b7791f')
  +'<ellipse cx="100" cy="148" rx="58" ry="14" fill="#6b4200"/><path d="M52 142 a48 22 0 0 1 96 0z" fill="#eb5757" stroke="#6b4200" stroke-width="5"/>'
  +cpRaio(172,36,.8,'#fff3b0')+cpRaio(28,36,.65,'#fff3b0')],
bandeira:['#27ae60','#0f5132','Descreva a bandeira',
  '<path d="M46 162 V18" stroke="#3a2410" stroke-width="9" stroke-linecap="round"/>'
  +'<path d="M46 24 q42-16 84 0 q28 11 52 2 v58 q-24 9-52-2 q-42-16-84 0z" fill="#2d9cdb" stroke="#0c3319" stroke-width="5" stroke-linejoin="round"/>'
  +'<path d="M46 52 q42-16 84 0 q28 11 52 2 v16 q-24 9-52-2 q-42-16-84 0z" fill="#ffe45e"/>'
  +'<circle cx="112" cy="54" r="15" fill="#fff8ec" stroke="#0c3319" stroke-width="4"/>'],
emoji:['#34495e','#101820','Pistas até o filme',
  '<rect x="18" y="42" width="164" height="88" rx="10" fill="#1c2733" stroke="#ffe45e" stroke-width="5"/>'
  +[38,74,110,146].map(function(x){return '<rect x="'+x+'" y="52" width="18" height="14" rx="3" fill="#ffe45e"/><rect x="'+x+'" y="106" width="18" height="14" rx="3" fill="#ffe45e"/>';}).join('')
  +cpEstrela(62,86,.85,'#ffe45e')+cpTexto(118,100,'?',48,'#fff3e0')
  +'<path d="M30 152 h140" stroke="#eb5757" stroke-width="8" stroke-linecap="round"/>'],
palavraoculta:['#9b51e0','#241040','Converse sem entregar',
  cpBalao(24,26,118,72,'#180a2e',cpLinha(42,50,76,'#9b51e0')+cpLinha(42,72,52,'#f2c94c'))
  +'<rect x="118" y="96" width="58" height="44" rx="8" fill="#f2c94c" stroke="#180a2e" stroke-width="5" transform="rotate(-8 147 118)"/>'
  +cpTexto(147,128,'???',24,'#241040')],
simnao:['#eb5757','#6e1423','Não diga sim nem não',
  '<circle cx="62" cy="78" r="46" fill="#27ae60" stroke="#0c3319" stroke-width="6"/>'+cpTexto(62,90,'SIM',28,'#fff','system-ui,sans-serif')
  +'<circle cx="142" cy="78" r="46" fill="#d92323" stroke="#4d0d18" stroke-width="6"/>'+cpTexto(142,90,'NÃO',28,'#fff','system-ui,sans-serif')
  +cpProibido(102,140,22)],
memoria:['#2d9cdb','#123a6e','A lista so cresce',
  [0,1,2].map(function(i){return cpCarta(56+i*44,88-i*10,-9+i*9,'#0b2a4d',cpTexto(0,14,['A','B','C'][i],40,['#d94f30','#27ae60','#9b51e0'][i]));}).join('')
  +'<path d="M36 156 h128 M146 144 l18 12 -18 12" stroke="#ffe45e" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'],
ritmo:['#f2994a','#9a3d12','Palma no compasso',
  '<ellipse cx="100" cy="104" rx="66" ry="24" fill="#fff3e0" stroke="#5b2a12" stroke-width="5"/>'
  +'<path d="M34 104 v34 q66 26 132 0 v-34 M34 104 l33 30 33-30 33 30 33-30" stroke="#5b2a12" stroke-width="5" fill="#d94f30"/>'
  +'<path d="M52 30 l34 52 M148 30 l-34 52" stroke="#ffe45e" stroke-width="9" stroke-linecap="round"/>'
  +'<circle cx="50" cy="28" r="11" fill="#ffe45e"/><circle cx="150" cy="28" r="11" fill="#ffe45e"/>'],
espelho:['#56ccf2','#14506e','Copie sem atrasar',
  '<rect x="88" y="14" width="24" height="142" rx="10" fill="#aee3ff" stroke="#0d3a52" stroke-width="5"/>'
  +cpPessoa(48,62,.95,'#0d3a52','acena')+cpPessoa(154,62,.95,'#7a2d0c','acena')],
sombra:['#34495e','#0d1620','Siga quem comanda',
  cpPessoa(64,58,1,'#ffe45e','cima')
  +'<g transform="translate(142 66) scale(1.02)" opacity=".82"><circle cx="0" cy="-16" r="15" fill="#101820"/><path d="M0 0 L0 44 M0 44 L-17 76 M0 44 L17 76 M0 18 L-24 -12 M0 18 L24 -12" stroke="#101820" stroke-width="10" stroke-linecap="round" fill="none"/></g>'],
trava:['#eb5757','#7a1f3d','Fale rápido sem tropeçar',
  '<path d="M100 26 q44 0 44 44 q0 58-44 84 q-44-26-44-84 q0-44 44-44z" fill="#f78fb3" stroke="#4d0d18" stroke-width="5"/>'
  +'<path d="M100 52 v76" stroke="#d94f7a" stroke-width="7" stroke-linecap="round"/>'
  +cpRaio(38,44,.7)+cpRaio(164,44,.7)],
sinomimo:['#27ae60','#0f5132','Outra palavra, mesmo sentido',
  cpBalao(14,30,86,56,'#0c3319',cpTexto(57,68,'FELIZ',21,'#0f5132','system-ui,sans-serif'))
  +cpBalao(102,88,86,56,'#0c3319',cpTexto(145,126,'ALEGRE',19,'#0f5132','system-ui,sans-serif'))
  +'<path d="M76 96 h44 M108 84 l14 12 -14 12" stroke="#ffe45e" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'],
antonimo:['#34495e','#0d1620','O contrário, rápido',
  '<circle cx="58" cy="76" r="42" fill="#ffe45e" stroke="#8a5a00" stroke-width="5"/>'
  +'<path d="M58 14 v-8 M58 146 v-8 M16 76 h-8 M108 76 h-8 M28 36 l-7-7 M88 36 l7-7" stroke="#ffe45e" stroke-width="7" stroke-linecap="round"/>'
  +'<path d="M150 34 a44 44 0 1 0 20 62 a36 36 0 1 1-20-62z" fill="#dfe6ee" stroke="#101820" stroke-width="4"/>'
  +'<path d="M78 140 h44 M92 128 l-14 12 14 12" stroke="#fff3e0" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'],
numero:['#f2994a','#8a4b00','Maior ou menor?',
  '<circle cx="100" cy="86" r="62" fill="#fff8ec" stroke="#6b4200" stroke-width="6"/>'
  +'<circle cx="100" cy="86" r="42" fill="#eb5757"/><circle cx="100" cy="86" r="22" fill="#fff8ec"/><circle cx="100" cy="86" r="8" fill="#d92323"/>'
  +cpTexto(100,32,'?',34,'#fff3e0')],
animal:['#27ae60','#0f5132','Que bicho é esse?',
  '<circle cx="100" cy="92" r="52" fill="#f2994a" stroke="#5b2a12" stroke-width="5"/>'
  +'<path d="M58 58 l-14-34 38 18 M142 58 l14-34 -38 18" fill="#f2994a" stroke="#5b2a12" stroke-width="5" stroke-linejoin="round"/>'
  +'<circle cx="80" cy="86" r="7" fill="#101820"/><circle cx="120" cy="86" r="7" fill="#101820"/>'
  +'<path d="M92 108 h16 l-8 10z M100 118 v8 M84 132 q16 10 32 0" stroke="#5b2a12" stroke-width="5" fill="#eb5757" stroke-linejoin="round"/>'
  +'<path d="M30 104 h34 M36 122 l30-6 M170 104 h-34 M164 122 l-30-6" stroke="#fff3e0" stroke-width="4" stroke-linecap="round"/>'],
profissao:['#f2c94c','#8a5a00','Só pelo gesto do ofício',
  '<path d="M34 96 a66 52 0 0 1 132 0z" fill="#ffe45e" stroke="#6b4200" stroke-width="5"/>'
  +'<rect x="20" y="94" width="160" height="20" rx="10" fill="#f2994a" stroke="#6b4200" stroke-width="5"/>'
  +'<rect x="82" y="34" width="36" height="62" rx="8" fill="#fff3b0" stroke="#6b4200" stroke-width="4"/>'
  +cpPessoa(100,128,.6,'#6b4200','cima')],
lugar:['#eb5757','#7a1f3d','Onde você está?',
  '<path d="M100 160 C58 112 38 84 38 56 a62 52 0 1 1 124 0 c0 28-20 56-62 104z" fill="#eb5757" stroke="#4d0d18" stroke-width="5" stroke-linejoin="round"/>'
  +'<circle cx="100" cy="62" r="30" fill="#fff8ec"/>'
  +'<path d="M78 76 L100 48 L122 76 M86 68 v14 h28 v-14" stroke="#7a1f3d" stroke-width="5" fill="none" stroke-linejoin="round"/>'],
objeto:['#9b51e0','#33185e','Forma, cor e material',
  '<rect x="44" y="76" width="112" height="84" rx="10" fill="#bb6bd9" stroke="#241040" stroke-width="5"/>'
  +'<rect x="34" y="54" width="132" height="30" rx="10" fill="#9b51e0" stroke="#241040" stroke-width="5"/>'
  +'<rect x="90" y="54" width="20" height="106" fill="#ffe45e"/>'
  +'<path d="M100 54 C70 18 34 34 46 52 C56 66 88 58 100 54 C112 58 144 66 154 52 C166 34 130 18 100 54z" fill="#ffe45e" stroke="#8a5a00" stroke-width="4" stroke-linejoin="round"/>']
};

function capaPartyHTML(id,nome,faixa,favHTML){
  const c=CAPAS_PARTY[id]||['#7c3aed','#2a1650','Party Games',cpEstrela(100,84,1.6,'#ffe45e')];
  const esc=function(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;');};
  return '<span class="capaFundo" style="background:linear-gradient(165deg,'+c[0]+','+c[1]+' 74%)"></span>'
    +'<span class="capaArte"><svg viewBox="0 0 200 170" aria-hidden="true">'+c[3]+'</svg></span>'
    +'<span class="capaTitulo">'+esc(nome)+'</span>'
    +'<span class="capaLema">'+esc(c[2])+'</span>'
    +'<span class="capaFaixa">'+esc(faixa)+'</span>'
    +(favHTML?'<span class="capaFav">'+favHTML+'</span>':'');
}
if(typeof module!=='undefined'&&module.exports)module.exports={CAPAS_PARTY:CAPAS_PARTY,capaPartyHTML:capaPartyHTML};
