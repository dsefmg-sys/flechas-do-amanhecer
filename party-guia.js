// party-guia.js — v27.1: Guias passo a passo auto-explicativos e ajudantes no celular para os 48 jogos
// Objetivo: zero duvida de regras, zero papel/caneta, maxima diversao online ou local.
'use strict';

const GUIA_PARTY = {
  naopode: {
    passos: ['Quem dá dicas vê a carta', 'Descreva sem palavras proibidas', 'Time acerta antes do zero'],
    dicaHost: 'Toque em Acertaram! a cada acerto ou em Falou proibida! se vazar.',
    dicaGuest: 'Aguarde sua vez no cartão dourado. Se não for você, ouça e grite o palpite!',
    exemplo: 'Carta: PRAIA (proibidas: mar, areia, sol) → Diga: "Lugar de férias onde você usa protetor e pega onda!"'
  },
  fluxo: {
    passos: ['Leia o início da história', 'Continue sem travar em 5s', 'Hesitou? Perde 1 vida'],
    dicaHost: 'Toque em Falei! Próximo a cada jogador ou em Travei se hesitar.',
    dicaGuest: 'Fique pronto! Quando aparecer SUA VEZ, continue a frase na hora.',
    exemplo: 'Tema: "O gato aprendeu a falar..." → "...e pediu pizza..." → "...de quatro queijos..."'
  },
  ito: {
    passos: ['Espie seu nº (1–100)', 'Dê 1 dica dentro do tema', 'Ordenem do menor ao maior'],
    dicaHost: 'Nunca falem os números! Ao final, toque em Ordenamos sem inversão ou Teve inversão.',
    dicaGuest: 'Seu número secreto aparece no cartão dourado acima. Não mostre nem diga o número!',
    exemplo: 'Tema: Coisas frias → nº 8: "Sopa morna" · nº 92: "Antártida no inverno".'
  },
  quem: {
    passos: ['Amigos veem o personagem', 'Você pergunta SIM ou NÃO', 'Descubra quem você é'],
    dicaHost: 'Adivinhador não vê a própria carta. Quando acertar, passe a vez e troque a carta!',
    dicaGuest: 'Veja seu papel no cartão dourado: se vir o nome, responda só SIM ou NÃO!',
    exemplo: '"Sou humano?" → "Não." · "Sou verde?" → "Sim!" · "Sou o Shrek?" → "ACERTOU!"'
  },
  mimica: {
    passos: ['Ator vê a ação secreta', 'Imite sem som nem fala', 'Grupo grita o palpite'],
    dicaHost: 'Só o jogador da vez recebe a ação. Acertaram? Some ponto e mude a vez.',
    dicaGuest: 'Se a carta aparecer para você, atue sem falar! Senão, tente adivinhar.',
    exemplo: 'Fazer movimentos de puxar linha e jogar vara → "Pescar!"'
  },
  provavel: {
    passos: ['Leia a pergunta em voz alta', 'Abram o voto no celular', 'Mais votado conta a história'],
    dicaHost: 'Toque em Abrir votação ao vivo para todos votarem em segredo no celular!',
    dicaGuest: 'Quando a votação aparecer acima, toque no nome de quem combina mais.',
    exemplo: '"Quem dormiria numa festa?" → Todos votam → revela a barra de % ao vivo!'
  },
  artista: {
    passos: ['Espie sua palavra secreta', 'Dê 1 pista curta na vez', 'Votem em quem está blefando'],
    dicaHost: 'Um amigo NÃO recebeu a palavra. Após 1 ou 2 voltas de pistas, abram a votação!',
    dicaGuest: 'Se você for o BLEFADOR, finja que sabe! Dê uma pista genérica e sobreviva.',
    exemplo: 'Palavra: CASTELO → Pistas: "Pedra", "Rei", "Torre"... Blefador: "Grande!"'
  },
  insider: {
    passos: ['1 amigo já sabe a palavra', 'Perguntas de SIM ou NÃO', 'Acertou? Votem no Insider'],
    dicaHost: 'Se o tempo acabar sem acertar a palavra, TODOS perdem! Acertou? Abram a votação.',
    dicaGuest: 'O Insider tenta ajudar sem parecer óbvio. Fique atento a quem acertou o caminho rápido demais!',
    exemplo: '"Dá pra comer?" → "Sim." · "É doce?" → "Sim." → "Chocolate!"'
  },
  impostor: {
    passos: ['Espie sua palavra secreta', 'Dê 1 pista sem entregar', 'Votem em quem tem outra'],
    dicaHost: 'Quase todos têm a mesma palavra; 1 impostor tem uma parecida. Abram a votação após 2 voltas!',
    dicaGuest: 'Atenção às pistas! Se uma pista soar estranha demais, você achou o impostor.',
    exemplo: 'Grupo: PRAIA · Impostor: PISCINA → Pista do grupo: "Areia" · Impostor: "Cloro"!'
  },
  rimas: {
    passos: ['Veja a terminação destacada', 'Diga 1 palavra que rime', 'Sem repetir e sem travar'],
    dicaHost: 'Use a lista abaixo para marcar as rimas já faladas e evitar repetição!',
    dicaGuest: 'Fique ligado na vez — rimou, passa! Repetiu ou travou 5s, paga ponto.',
    exemplo: 'Coração (-ÃO) → "Balão", "Avião", "Limão", "Feijão"!'
  },
  umapalavra: {
    passos: ['Leia o início da história', 'Cada um digita 1 palavra', 'Copiem o absurdo final'],
    dicaHost: 'A história vai crescendo na tela conforme cada um contribui com 1 palavra!',
    dicaGuest: 'Diga (ou monte) UMA palavra por vez para continuar fazendo sentido.',
    exemplo: 'Um · dragão · pediu · pizza · voadora · sem · cebola!'
  },
  descreva: {
    passos: ['Ator vê a carta secreta', 'Só gestos e efeitos sonoros', 'Proibido falar palavras'],
    dicaHost: 'Só o ator recebe a carta. Vale fazer barulho, mas zero palavras!',
    dicaGuest: 'Assista aos gestos e ouça os sons para gritar o palpite primeiro.',
    exemplo: 'Carta: Liquidificador → gire a mão e faça "VRRRRRRR!"'
  },
  soletrando: {
    passos: ['Conferente lê a palavra', 'Jogador soletra AO CONTRÁRIO', 'Sem olhar a tela'],
    dicaHost: 'O botão abaixo mostra a palavra JÁ INVERTIDA para você conferir sem esforço!',
    dicaGuest: 'Se você for o conferente, leia a palavra e confira letra por letra ao contrário.',
    exemplo: 'CASA → "A - S - A - C"!'
  },
  categoria: {
    passos: ['Veja o tema da rodada', 'Fale 1 item sem repetir', 'Travou em 5s? Sai da roda'],
    dicaHost: 'Toque em Falou! para passar a vez ou em Travou!/Repetiu! para eliminar.',
    dicaGuest: 'Pense rápido em 2 ou 3 opções antes de chegar a sua vez!',
    exemplo: 'Tema: Frutas → "Manga!", "Caju!", "Uva!", "Kiwi!"...'
  },
  verdades: {
    passos: ['Conte 2 verdades e 1 mentira', 'Trave a mentira em segredo', 'Grupo vota e revela'],
    dicaHost: 'Use a votação ao vivo para os amigos escolherem Frase 1, 2 ou 3 no celular!',
    dicaGuest: 'Escute os detalhes de cada frase e vote na que parece falsa.',
    exemplo: '1. Tenho 3 gatos · 2. Já pulei de paraquedas · 3. Odeio chocolate.'
  },
  eununca: {
    passos: ['Leia a frase em voz alta', 'Quem já fez abaixa 1 dedo', 'Último com dedos vence'],
    dicaHost: 'Cada amigo pode controlar os próprios 5 dedos no próprio celular!',
    dicaGuest: 'Se você já fez isso, toque em "Eu já fiz! (-1 dedo)" — e conte a história!',
    exemplo: '"Eu nunca mandei áudio e apaguei correndo" → metade da sala abaixa o dedo!'
  },
  verdade: {
    passos: ['Escolha Verdade ou Desafio', 'Responda ou cumpra leve', 'Toque em Próxima rodada'],
    dicaHost: 'Na sua vez, o jogador escolhe antes de ver a carta!',
    dicaGuest: 'Vale rir bastante, sem vergonha nem desafio perigoso.',
    exemplo: 'Desafio: "Fale como locutor de futebol por 20 segundos!"'
  },
  mestremandou: {
    passos: ['Leia o comando em voz alta', 'Só obedeça "Mestre mandou"', 'Sem a frase? Não faça!'],
    dicaHost: 'Cerca de 1 em cada 3 cartas é armadilha sem "Mestre mandou"!',
    dicaGuest: 'Atenção máxima às primeiras palavras antes de se mexer!',
    exemplo: '"Girar uma volta" → PEGADINHA! Quem girou, saiu!'
  },
  estatua: {
    passos: ['Toque em Tocar música', 'Todos dançam no ritmo', 'Parou sozinho? CONGELE!'],
    dicaHost: 'A música para de surpresa entre 4s e 9s — confira a pose da carta!',
    dicaGuest: 'Você pode dar play no seu celular também e congelar quando parar!',
    exemplo: 'PAROU! Congele como uma garça num pé só!'
  },
  som: {
    passos: ['Toque em Ouvir o som', 'Todos tentam adivinhar', 'Dica opcional → Revelar'],
    dicaHost: 'Ouçam juntos! Só revele a resposta depois dos palpites do grupo.',
    dicaGuest: 'Pode repetir o som no seu celular e pedir dica de categoria!',
    exemplo: 'Som agudo metálico → "Campainha!" ou "Sino!"'
  },
  musica: {
    passos: ['Toque em Tocar melodia', 'Adivinhe o nome da música', 'Quem cantar primeiro pontua'],
    dicaHost: 'Se ninguém lembrar, toque em Pedir dica para revelar o estilo musical.',
    dicaGuest: 'Ouça a melodia no seu celular — pode repetir quantas vezes quiser!',
    exemplo: 'Dó-Dó-Ré-Dó-Fá-Mi → "Parabéns pra você!"'
  },
  charadas: {
    passos: ['Todos leem a charada', 'Debatam os palpites', 'Anfitrião revela a resposta'],
    dicaHost: 'Não deixe vazar! Toque em Revelar resposta quando o grupo já tiver chutado.',
    dicaGuest: 'Leia com atenção — muitas respostas são jogos de palavras!',
    exemplo: '"O que quanto mais se tira, maior fica?" → Um buraco!'
  },
  dilema: {
    passos: ['Leiam as opções A e B', 'Votem em segredo ao vivo', 'Vejam quem é minoria'],
    dicaHost: 'Toque em Abrir votação A vs B ao vivo para todos votarem juntos!',
    dicaGuest: 'Quando a votação abrir acima, escolha A ou B sem contar antes.',
    exemplo: 'A: Bateria infinita · B: Wi-Fi perfeito em qualquer lugar!'
  },
  topcinco: {
    passos: ['Todos dão 1 palpite numérico', 'Proibido pesquisar!', 'Mais perto do real vence'],
    dicaHost: 'Anote ou ouça o chute de cada um e toque em Revelar número exato.',
    dicaGuest: 'Arrisque um número antes de revelarem — quem chegar mais perto leva o ponto!',
    exemplo: '"Quantos corações tem um polvo?" → Resposta: 3!'
  },
  veredicto: {
    passos: ['Leiam o "crime" absurdo', 'Defesa e acusação em 20s', 'Votem CULPADO ou INOCENTE'],
    dicaHost: 'Toque em Abrir votação: Culpado ou Inocente para o tribunal decidir ao vivo!',
    dicaGuest: 'Ouça os argumentos e vote no seu celular se merece condenação!',
    exemplo: '"Guardou a embalagem vazia de sorvete no freezer" → CULPADO!'
  },
  melhorresposta: {
    passos: ['Leiam a frase incompleta', 'Cada um inventa 1 final', 'Votem na mais engraçada'],
    dicaHost: 'Depois que todos falarem suas respostas, abra o voto ao vivo nos amigos!',
    dicaGuest: 'Seja criativo e direto! A resposta mais hilária ganha os votos da sala.',
    exemplo: '"O pior lugar pra ouvir ops, errei é ____" → "Numa cirurgia" / "No altar"!'
  },
  quemdise: {
    passos: ['Leiam a frase famosa', 'Escolham 1 entre 4 autores', 'Acertou? Ponto pro grupo'],
    dicaHost: 'Todos podem escolher sua opção no próprio celular!',
    dicaGuest: 'Toque em um dos 4 autores abaixo para testar seu palpite agora.',
    exemplo: '"Penso, logo existo" → René Descartes.'
  },
  mimidupla: {
    passos: ['Escolha 2 amigos pra atuar', 'Façam a cena sem falar', 'Grupo adivinha a dupla'],
    dicaHost: 'Uma cena só vale quando os dois entram juntos no personagem!',
    dicaGuest: 'Observem os dois atores e gritem a cena completa!',
    exemplo: 'Cena: "Empurrando um carro" → os dois fazem força juntos!'
  },
  relampago: {
    passos: ['Veja a ÚLTIMA letra', 'Fale palavra que comece nela', 'Encadeiem em 5s sem travar'],
    dicaHost: 'Use o verificador abaixo: digite a palavra e o app já destaca a próxima letra!',
    dicaGuest: 'Fique pronto com uma palavra começando pela letra dourada em destaque!',
    exemplo: 'CAS[A] → [A]VIÃ[O] → [O]V[O] → [O]ND[A]!'
  },
  adedanha: {
    passos: ['Veja a letra sorteada', 'Preencha todas as categorias', 'Grite STOP e confira'],
    dicaHost: 'Cada amigo preenche o formulário no próprio celular! Resposta repetida vale 5 pts.',
    dicaGuest: 'Preencha rápido com a letra indicada e toque em STOP! Conferir pontos.',
    exemplo: 'Letra B: Nome "Bia" · Animal "Baleia" · Comida "Bolo"...'
  },
  contagem: {
    passos: ['Contem sem combinar ordem', '1 número por vez', 'Dois falaram juntos? Zera!'],
    dicaHost: 'Toque em Falar próximo a cada acerto ou em Atropelou! Zerar se dois falarem juntos.',
    dicaGuest: 'Sinta o silêncio da sala — se hesitar demais ou atropelar alguém, recomeça!',
    exemplo: '1... 2... 3... (dois gritam "4!" juntos) → ZERA TUDO!'
  },
  forca: {
    passos: ['Chute uma letra por vez', 'Cada erro completa o boneco', 'Salvem a palavra antes de 6'],
    dicaHost: 'Você também pode digitar pelo teclado físico no PC!',
    dicaGuest: 'Você tem um tabuleiro no celular para testar letras enquanto o grupo joga.',
    exemplo: '_ _ _ _ (4 letras) → "A", "E", "C", "S"...'
  },
  quiz: {
    passos: ['Leiam a pergunta rápida', 'Quem souber aperta Eu sei!', 'Acertou? Ponto + sequência'],
    dicaHost: 'Use o buzzer na tela para travar quem respondeu primeiro; revele depois!',
    dicaGuest: 'Sabe a resposta? Toque em "Eu sei!" para sinalizar ao vivo pro anfitrião!',
    exemplo: '"Quantos lados tem um hexágono?" → 6!'
  },
  bandeira: {
    passos: ['Observem a bandeira oficial', 'Chutem o país em voz alta', 'Dica opcional → Revelar'],
    dicaHost: 'Só você vê o botão Revelar país — convidados só podem pedir dica do continente!',
    dicaGuest: 'Repare nas cores, listras e símbolos. Pode pedir dica do continente!',
    exemplo: 'Verde, amarelo e círculo azul → Brasil!'
  },
  emoji: {
    passos: ['Leiam a combinação de pistas', 'Descubram o filme famoso', 'Anfitrião revela o título'],
    dicaHost: 'Dê alguns segundos para o grupo ligar as pistas antes de revelar.',
    dicaGuest: 'Pense em filmes clássicos, animações e blockbusters!',
    exemplo: '"Leão + coroa" → Rei Leão!'
  },
  palavraoculta: {
    passos: ['1 amigo recebe a palavra', 'Conversem sobre o tema', 'Acusem quem encaixou'],
    dicaHost: 'Se alguém desconfiar, pare a conversa e abram a votação ao vivo!',
    dicaGuest: 'Se for você o escondedor, solte a palavra de forma natural sem olhar pro celular!',
    exemplo: 'Palavra: ABACAXI → "...fui numa festa tropical e até o suco de abacaxi acabou!"'
  },
  simnao: {
    passos: ['Grupo faz perguntas rápidas', 'PROIBIDO: SIM, NÃO e TALVEZ', 'Escapou? Perde a rodada'],
    dicaHost: 'Pressione com perguntas fáceis tipo "Você gosta de pizza?" para fazer o amigo cair!',
    dicaGuest: 'Responda sempre com frases completas: "Eu adoro!", "De jeito nenhum!", "Com certeza!".',
    exemplo: '"Você já viajou de avião?" → NÃO diga "Sim"! Diga: "Já voei duas vezes!"'
  },
  memoria: {
    passos: ['Repita a lista inteira', 'Adicione 1 item novo', 'Errou a ordem? Recomeça'],
    dicaHost: 'Use o campo abaixo para registrar cada novo item e conferir quem acertou!',
    dicaGuest: 'Foque nos últimos itens adicionados e visualize a cena na cabeça.',
    exemplo: '1º: "maçã" · 2º: "maçã, queijo" · 3º: "maçã, queijo, violão"!'
  },
  ritmo: {
    passos: ['Toque em Ouvir ritmo', 'Repitam a sequência juntos', 'Acertou? Próximo compasso'],
    dicaHost: 'O app toca palmas, joelho, peito, pé e estalos de verdade!',
    dicaGuest: 'Ouça no seu celular e repita o ritmo batendo palmas com o grupo.',
    exemplo: 'Palma · Palma · Peito · Pausa!'
  },
  sombra: {
    passos: ['1 amigo é o líder secreto', 'Todos copiam em tempo real', 'Votem em quem comanda'],
    dicaHost: 'O líder troca de movimento quando quiser. Após 1 minuto, abram a votação!',
    dicaGuest: 'Espie seu cartão acima. Se for seguidor, repare em quem muda primeiro!',
    exemplo: 'Líder começa imitando robô, depois troca discretamente para aplauso lento.'
  },
  trava: {
    passos: ['Leia 1x devagar', 'Repita em ritmo normal', 'Desafio: 3x turbo sem errar'],
    dicaHost: 'Use o marcador 1× / 2× / 3× abaixo para acompanhar o desafio de cada amigo!',
    dicaGuest: 'Respire fundo antes do nível TURBO — tropeçou na sílaba, ri e passa!',
    exemplo: '"Três pratos de trigo para três tigres tristes" — sem enrolar!'
  },
  sinomimo: {
    passos: ['Veja a palavra em destaque', 'Fale 1 palavra PARECIDA', 'Rápido em 5 segundos'],
    dicaHost: 'Não vale repetir palavra já usada nem derivar da mesma raiz (ex.: feliz/felizmente).',
    dicaGuest: 'Fale rápido uma palavra com o mesmo sentido!',
    exemplo: 'FELIZ → "Alegre", "Contente", "Radiante"!'
  },
  antonimo: {
    passos: ['Veja a palavra em destaque', 'Fale o OPOSTO exato', 'Rápido em 5 segundos'],
    dicaHost: 'Não vale simplesmente colocar "não" ou "des-" antes da palavra!',
    dicaGuest: 'Pense rápido no contrário absoluto!',
    exemplo: 'ALTO → "Baixo" · QUENTE → "Frio"!'
  },
  numero: {
    passos: ['O app pensou num número', 'Chute um valor na faixa', 'Siga dica MAIOR ↑ ou MENOR ↓'],
    dicaHost: 'Qualquer amigo pode testar palpites no próprio celular!',
    dicaGuest: 'Comece sempre pela metade da faixa para acertar em poucos chutes.',
    exemplo: '1 a 100 → chute 50 → "MENOR ↓" → chute 25!'
  },
  animal: {
    passos: ['Ator espia o animal secreto', 'Imite com som e gesto', 'Sem som nenhum = 2 pts!'],
    dicaHost: 'Só o ator recebe o animal no cartão dourado acima.',
    dicaGuest: 'Repare no andar, som e jeito de comer para acertar rápido!',
    exemplo: 'Elefante → braço de tromba + som grave!'
  },
  profissao: {
    passos: ['Ator espia a profissão', 'Siga o modo: SÓ MÃOS ou SÓ SOM', 'Grupo adivinha o ofício'],
    dicaHost: 'Se vier SÓ MÃOS, proibido emitir som; se vier SÓ SOM, mãos paradas!',
    dicaGuest: 'Escute ou observe as ferramentas que o ator usa no trabalho.',
    exemplo: 'Dentista → gesto de broca e espelhinho!'
  },
  lugar: {
    passos: ['Descritor espia o lugar', 'Proibido falar palavras do nome', 'Dica vaga = 3 · óbvia = 1'],
    dicaHost: 'Quanto mais misteriosa a dica, mais pontos o grupo faz ao acertar!',
    dicaGuest: 'Faça perguntas de ambiente: faz frio? tem fila? paga pra entrar?',
    exemplo: 'Cinema → "Sala escura com cheiro de manteiga e poltronas que reclinam."'
  },
  objeto: {
    passos: ['Descritor espia o objeto', 'Dê pistas: forma, material, cor', 'Grupo chuta o objeto'],
    dicaHost: 'Use os 4 botões de guia na tela para dar dicas sem entregar o nome!',
    dicaGuest: 'Junte forma + material + tamanho na cabeça para adivinhar!',
    exemplo: 'Guarda-chuva → "Tecido e metal, comprido, cabe na mochila e abre quando chove."'
  }
};

function renderizarGuiaHtml(id, ehOnline, ehHost) {
  const g = GUIA_PARTY[id];
  if (!g) return '';
  const passos = g.passos.map((p, i) =>
    '<span class="guiaPasso"><b>' + (i + 1) + '</b>' + escaparHtmlGuia(p) + '</span>'
  ).join('<span class="guiaSeta">›</span>');
  const dica = ehOnline ? (ehHost ? g.dicaHost : g.dicaGuest) : g.dicaHost;
  return '<div class="guiaPassosStrip">' + passos + '</div>'
    + '<p class="guiaDicaLinha">' + escaparHtmlGuia(dica) + '</p>';
}

function escaparHtmlGuia(t) {
  return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function atualizarGuiaNoJogo(id) {
  const ehOnline = typeof modoSalaOnlineAtivo === 'function' && modoSalaOnlineAtivo();
  const ehHost = typeof souHost !== 'undefined' ? !!souHost : true;
  const html = renderizarGuiaHtml(id, ehOnline, ehHost);
  for (const boxId of ['guiaGenerico', 'guiaJogo', 'guiaFluxo', 'guiaIto']) {
    const el = typeof document !== 'undefined' ? document.getElementById(boxId) : null;
    if (el) el.innerHTML = html;
  }
}

function abrirModalRegrasParty(id) {
  if (typeof document === 'undefined') return;
  const modal = document.getElementById('modalRegrasParty');
  if (!modal) return;
  const cat = (typeof CATALOGO !== 'undefined' && CATALOGO[id]) || { nome: 'Party Games', desc: '' };
  const g = GUIA_PARTY[id];
  const f = (typeof FICHAS_PARTY !== 'undefined' && FICHAS_PARTY[id]) || null;
  document.getElementById('regrasTitulo').textContent = cat.nome;
  document.getElementById('regrasMeta').textContent = f
    ? ('Jogadores: ' + f[0] + ' · Tempo: ' + f[1] + ' · Idade: ' + f[2] + ' · ' + f[3])
    : (typeof rotuloTempo === 'function' ? 'Tempo: ' + rotuloTempo(id) : '');
  document.getElementById('regrasDesc').textContent = cat.desc || '';
  document.getElementById('regrasPassos').innerHTML = g
    ? g.passos.map((p, i) => '<div class="regraLinha"><b>' + (i + 1) + '</b><span>' + escaparHtmlGuia(p) + '</span></div>').join('')
    : '';
  document.getElementById('regrasExemplo').innerHTML = g && g.exemplo
    ? ('<b>Exemplo rápido:</b> ' + escaparHtmlGuia(g.exemplo))
    : '';
  document.getElementById('regrasOnline').innerHTML = g
    ? ('<b>No seu celular:</b> ' + escaparHtmlGuia((typeof souHost !== 'undefined' && souHost) ? g.dicaHost : g.dicaGuest))
    : '';
  modal.classList.remove('oculto');
}

// ===== AJUDANTES INTERATIVOS EXTRAS (PC & CELULAR) =====
function inverterPalavraSoletrando(p) {
  return [...String(p || '')].filter(c => c.trim()).reverse().join(' - ').toUpperCase();
}

function montarRelampago(item) {
  const palavraIni = String(item || '').replace(/^Comece com:\s*/i, '').trim().toUpperCase();
  const norm = s => (typeof semAcento === 'function' ? semAcento(s) : s.toUpperCase()).replace(/[^A-Z]/g, '');
  let atual = palavraIni || 'CASA';
  let letra = norm(atual).slice(-1) || 'A';
  const usadas = new Set([norm(atual)]);
  const caixa = document.createElement('div'); caixa.className = 'segredoCaixa';
  const destaque = document.createElement('div'); destaque.className = 'helperBadgeGrande';
  const lista = document.createElement('p'); lista.className = 'helperLista';
  const linha = document.createElement('div'); linha.className = 'linhaCodigo';
  const inp = document.createElement('input'); inp.placeholder = 'Palavra com ' + letra + '…'; inp.autocomplete = 'off';
  const btn = document.createElement('button'); btn.className = 'principal btnMini'; btn.textContent = 'Enviar';
  const msg = document.createElement('p'); msg.className = 'aviso';
  const atualizar = () => {
    $('genPalavra').textContent = atual;
    destaque.innerHTML = 'Próxima começa com: <b>' + letra + '</b>';
    inp.placeholder = 'Palavra com ' + letra + '…';
    lista.textContent = 'Cadeia (' + usadas.size + '): ' + [...usadas].slice(-6).join(' → ');
  };
  const enviar = () => {
    const v = norm(inp.value);
    if (v.length < 2) { msg.textContent = 'Digite uma palavra válida!'; bip(220); return; }
    if (!v.startsWith(letra)) { msg.textContent = 'Precisa começar com a letra "' + letra + '"!'; bip(220); return; }
    if (usadas.has(v)) { msg.textContent = '"' + v + '" já foi usada! Pensa outra.'; bip(220); return; }
    usadas.add(v); atual = inp.value.trim().toUpperCase(); letra = v.slice(-1);
    inp.value = ''; msg.textContent = 'Boa! Agora começa com "' + letra + '"!';
    atualizar(); bip(880);
    if (typeof iniciarRelogioGenerico === 'function') iniciarRelogioGenerico();
  };
  btn.onclick = enviar; inp.onkeydown = e => { if (e.key === 'Enter') enviar(); };
  linha.append(inp, btn); caixa.append(destaque, linha, msg, lista);
  $('genModulo').appendChild(caixa);
  atualizar();
  modEstado = { tipo: 'relampago', letra };
}

function montarRimas(item) {
  const w = String(item || '').trim();
  const norm = s => (typeof semAcento === 'function' ? semAcento(s) : s.toUpperCase()).trim();
  const term = w.slice(-Math.min(3, Math.max(2, w.length))).toUpperCase();
  const faladas = [];
  const caixa = document.createElement('div'); caixa.className = 'segredoCaixa';
  const badge = document.createElement('div'); badge.className = 'helperBadgeGrande';
  badge.innerHTML = 'Rime com: <b>-' + escaparHtmlGuia(term) + '</b>';
  const linha = document.createElement('div'); linha.className = 'linhaCodigo';
  const inp = document.createElement('input'); inp.placeholder = 'Anotar rima falada…'; inp.autocomplete = 'off';
  const btn = document.createElement('button'); btn.className = 'sec btnMini'; btn.textContent = 'Marcar';
  const info = document.createElement('p'); info.className = 'helperLista'; info.textContent = 'Use para evitar rimas repetidas!';
  const add = () => {
    const t = inp.value.trim(); if (!t) return;
    const k = norm(t);
    if (faladas.some(x => norm(x) === k)) { info.textContent = 'REPETIDA! "' + t + '" já foi falada!'; bip(220); return; }
    faladas.push(t); inp.value = '';
    info.textContent = 'Rimas (' + faladas.length + '): ' + faladas.join(' · ');
    bip(880);
  };
  btn.onclick = add; inp.onkeydown = e => { if (e.key === 'Enter') add(); };
  linha.append(inp, btn); caixa.append(badge, linha, info);
  $('genModulo').appendChild(caixa);
  modEstado = { tipo: 'rimas', term };
}

function montarSinAnt(tipo, item) {
  const caixa = document.createElement('div'); caixa.className = 'segredoCaixa';
  const ehSin = tipo === 'sinomimo';
  caixa.innerHTML = '<div class="helperBadgeGrande" style="border-color:' + (ehSin ? '#60a5fa' : '#f472b6') + '">'
    + (ehSin ? 'Diga um <b style="color:#93c5fd">SINÔNIMO</b> (mesmo sentido)' : 'Diga um <b style="color:#f472b6">ANTÔNIMO</b> (oposto)')
    + '</div><p class="aviso" style="margin:6px 0 0">' + (ehSin ? 'Sem repetir a mesma raiz!' : 'Sem usar "não" ou "des-"!') + '</p>';
  $('genModulo').appendChild(caixa);
  modEstado = { tipo, item };
}

function montarTrava() {
  let nivel = 0;
  const rotulos = ['1ª vez · Devagar', '2ª vez · Normal', '3ª vez · TURBO!'];
  const caixa = document.createElement('div'); caixa.className = 'segredoCaixa';
  const chips = document.createElement('div'); chips.className = 'travaChips';
  const info = document.createElement('p'); info.className = 'aviso';
  const pintar = () => {
    chips.innerHTML = '';
    rotulos.forEach((r, i) => {
      const b = document.createElement('button');
      b.className = (i < nivel ? 'principal' : 'sec') + ' btnMini';
      b.textContent = (i < nivel ? 'OK · ' : '') + r;
      b.onclick = () => {
        nivel = i + 1; bip(660 + i * 160);
        if (nivel >= 3 && typeof confete === 'function') confete();
        pintar();
      };
      chips.appendChild(b);
    });
    info.textContent = nivel >= 3 ? 'Lendário! Passou no modo TURBO sem enrolar a língua!' : 'Toque conforme completar cada velocidade.';
  };
  caixa.append(chips, info); $('genModulo').appendChild(caixa);
  pintar();
  modEstado = { tipo: 'trava' };
}

function montarSimNao() {
  let quedas = 0;
  const caixa = document.createElement('div'); caixa.className = 'segredoCaixa';
  const aviso = document.createElement('div'); aviso.className = 'helperBadgeGrande';
  aviso.style.borderColor = '#f87171';
  aviso.innerHTML = 'PROIBIDO: <b style="color:#fca5a5">SIM · NÃO · TALVEZ</b>';
  const cont = document.createElement('p'); cont.className = 'aviso';
  const b = document.createElement('button'); b.className = 'sec btnMini';
  b.innerHTML = icoParty('proibido') + 'Escapou! (+1 queda)';
  b.onclick = () => { quedas++; cont.textContent = 'Quedas nesta rodada: ' + quedas + ' — troque quem responde!'; bip(220); };
  cont.textContent = 'Quedas nesta rodada: 0';
  caixa.append(aviso, b, cont); $('genModulo').appendChild(caixa);
  modEstado = { tipo: 'simnao', quedas };
}

function montarUmaPalavra(item) {
  const palavras = [String(item || '').trim()];
  const caixa = document.createElement('div'); caixa.className = 'segredoCaixa';
  const historia = document.createElement('p'); historia.className = 'historiaBox';
  const linha = document.createElement('div'); linha.className = 'linhaCodigo';
  const inp = document.createElement('input'); inp.placeholder = '1 palavra…'; inp.autocomplete = 'off';
  const bAdd = document.createElement('button'); bAdd.className = 'principal btnMini'; bAdd.textContent = '+1 palavra';
  const botoes = document.createElement('p');
  const bUndo = document.createElement('button'); bUndo.className = 'sec btnMini'; bUndo.textContent = 'Desfazer';
  const bCopy = document.createElement('button'); bCopy.className = 'sec btnMini'; bCopy.textContent = 'Copiar história';
  const info = document.createElement('p'); info.className = 'aviso';
  const pintar = () => { historia.textContent = palavras.join(' '); };
  const add = () => {
    const raw = inp.value.trim().split(/\s+/)[0] || '';
    if (!raw) { info.textContent = 'Digite UMA palavra!'; bip(220); return; }
    palavras.push(raw); inp.value = ''; info.textContent = 'Total: ' + (palavras.length - 1) + ' palavra(s) adicionada(s)!';
    pintar(); bip(820);
  };
  bAdd.onclick = add; inp.onkeydown = e => { if (e.key === 'Enter') add(); };
  bUndo.onclick = () => { if (palavras.length > 1) { palavras.pop(); pintar(); bip(440); } };
  bCopy.onclick = async () => {
    try { await navigator.clipboard.writeText(palavras.join(' ')); info.textContent = 'História copiada! Cola no grupo!'; bip(990); }
    catch (_) { info.textContent = 'Selecione e copie o texto acima.'; }
  };
  linha.append(inp, bAdd); botoes.append(bUndo, bCopy);
  caixa.append(historia, linha, botoes, info); $('genModulo').appendChild(caixa);
  pintar();
  modEstado = { tipo: 'umapalavra' };
}

function montarMimiDupla(item) {
  const caixa = document.createElement('div'); caixa.className = 'segredoCaixa';
  caixa.innerHTML = '<div class="helperBadgeGrande">2 atores em cena!</div>'
    + '<p class="aviso" style="margin:6px 0 0">Escolham a dupla agora. Façam a cena <b>"' + escaparHtmlGuia(item) + '"</b> juntos, sem falar!</p>';
  $('genModulo').appendChild(caixa);
  modEstado = { tipo: 'mimidupla', item };
}

function montarConvidadoInterativo(jogoId, item, g) {
  const wrap = $('genModulo');
  wrap.innerHTML = '';
  const ep = (typeof snapshotOnline !== 'undefined' && snapshotOnline && snapshotOnline.estadoPublico) || {};

  if (ep.revelado) {
    wrap.innerHTML = '<div class="segredoCaixa"><p class="aviso" style="font-size:17px">' + icoParty('trophy') + 'Resposta revelada: <b>' + escaparHtmlGuia(ep.revelado) + '</b></p></div>';
    return;
  }
  if (jogoId === 'bandeira') {
    const b = typeof desenharBandeiraSvg === 'function' ? desenharBandeiraSvg(item) : null;
    if (!b) return;
    $('genPalavra').textContent = 'Qual é este país?';
    const caixa = document.createElement('div'); caixa.className = 'segredoCaixa';
    const img = document.createElement('div'); img.innerHTML = b.svg;
    const info = document.createElement('p'); info.className = 'aviso'; info.textContent = 'Chute o país em voz alta! O anfitrião revela quando pronto.';
    const dica = document.createElement('button'); dica.className = 'sec btnMini'; dica.innerHTML = icoParty('lampada') + 'Ver continente';
    dica.onclick = () => { info.textContent = 'Dica: fica na região ' + b.continente + '.'; dica.disabled = true; bip(660); };
    caixa.append(img, info, dica); wrap.appendChild(caixa);
    if (typeof BANDEIRAS_OFICIAIS_SVG === 'undefined' && typeof carregarBandeirasOficiaisSobDemanda === 'function') {
      carregarBandeirasOficiaisSobDemanda().then(ok => {
        if (ok && img.isConnected && typeof BANDEIRAS_OFICIAIS_SVG !== 'undefined' && BANDEIRAS_OFICIAIS_SVG[item]) img.innerHTML = BANDEIRAS_OFICIAIS_SVG[item];
      });
    }
    return;
  }
  if (jogoId === 'som' || jogoId === 'musica' || jogoId === 'estatua') {
    if (typeof montarSons === 'function') montarSons(jogoId, item);
    // Remove o botao de revelar no convidado para evitar spoiler acidental
    wrap.querySelectorAll('button').forEach(b => { if (/Revelar resposta/i.test(b.textContent)) b.remove(); });
    return;
  }
  if (jogoId === 'ritmo' && typeof montarRitmo === 'function') { montarRitmo(item); return; }
  if (jogoId === 'adedanha' && typeof montarAdedanha === 'function') {
    montarAdedanha(item);
    return;
  }
  if (jogoId === 'quemdise' && typeof montarQuemDisse === 'function') { montarQuemDisse(item); return; }
  if (jogoId === 'eununca' && typeof montarEuNunca === 'function') { montarEuNunca(); return; }
  if (jogoId === 'numero' && typeof montarNumero === 'function') { montarNumero(item); return; }
  if (jogoId === 'forca' && typeof montarForca === 'function') { montarForca(item); return; }
  if (jogoId === 'relampago') { montarRelampago(item); return; }
  if (jogoId === 'rimas') { montarRimas(item); return; }
  if (jogoId === 'sinomimo' || jogoId === 'antonimo') { montarSinAnt(jogoId, item); return; }
  if (jogoId === 'trava') { montarTrava(); return; }
  if (jogoId === 'simnao') { montarSimNao(); return; }
  if (jogoId === 'umapalavra') { montarUmaPalavra(item); return; }
  if (jogoId === 'quiz') {
    const m = String(item || '').match(/^(.*)\s*\(([^)]+)\)\s*$/);
    $('genPalavra').textContent = m ? m[1] : item;
    const caixa = document.createElement('div'); caixa.className = 'segredoCaixa';
    const b = document.createElement('button'); b.className = 'principal';
    b.innerHTML = icoParty('mao') + 'Eu sei! (avisar anfitrião)';
    b.onclick = () => {
      if (window.PartyOnline) PartyOnline.definirPronto(true);
      b.innerHTML = icoParty('check') + 'Sinal enviado!';
      b.disabled = true; bip(990);
    };
    const info = document.createElement('p'); info.className = 'aviso'; info.textContent = 'Toque se souber a resposta — aparece pronto pro anfitrião!';
    caixa.append(b, info); wrap.appendChild(caixa);
    return;
  }
  if (jogoId === 'dilema') {
    const ps = String(item || '').split('|').map(s => s.trim());
    $('genPalavra').textContent = 'Você prefere…';
    wrap.innerHTML = '<div class="segredoCaixa"><p style="font-size:17px;font-weight:800;margin:4px 0"><span style="color:#93c5fd">A:</span> ' + escaparHtmlGuia(ps[0] || '') + '<br><span style="color:#f472b6">B:</span> ' + escaparHtmlGuia(ps[1] || '') + '</p><p class="aviso">Vote em segredo no cartão roxo acima assim que abrir!</p></div>';
    return;
  }
  if (jogoId === 'veredicto') {
    $('genPalavra').textContent = 'Tribunal do Caos';
    wrap.innerHTML = '<div class="segredoCaixa"><p style="font-size:17px;font-weight:800;margin:4px 0">“' + escaparHtmlGuia(item) + '”</p><p class="aviso">Debatam e votem CULPADO ou INOCENTE no cartão acima!</p></div>';
    return;
  }
  if (jogoId === 'provavel' || jogoId === 'melhorresposta' || jogoId === 'verdades') {
    wrap.innerHTML = '<p class="badgeConvidado">' + icoParty('mao') + 'Acompanhe a pergunta e vote no cartão acima quando abrir!</p>';
    return;
  }
  if (jogoId === 'charadas' || jogoId === 'emoji' || jogoId === 'topcinco') {
    const ps = String(item || '').split('—').map(s => s.trim());
    $('genPalavra').textContent = ps[0] || item;
    wrap.innerHTML = '<p class="badgeConvidado">' + icoParty('clock') + 'Fale seu palpite! Aguardando o anfitrião revelar…</p>';
    return;
  }
  if (typeof JOGOS_SEGREDO_ONLINE !== 'undefined' && JOGOS_SEGREDO_ONLINE.has(jogoId)) {
    $('genPalavra').textContent = g.nome;
    wrap.innerHTML = '<p class="badgeConvidado">' + icoParty('mask') + 'Confira seu papel privado no cartão dourado acima!</p>';
    return;
  }
  wrap.innerHTML = '<p class="badgeConvidado">' + icoParty('coop') + 'Sincronizado com o anfitrião — aproveite a rodada!</p>';
}

if (typeof globalThis !== 'undefined') {
  globalThis.GUIA_PARTY = GUIA_PARTY;
  globalThis.renderizarGuiaHtml = renderizarGuiaHtml;
  globalThis.atualizarGuiaNoJogo = atualizarGuiaNoJogo;
  globalThis.abrirModalRegrasParty = abrirModalRegrasParty;
  globalThis.inverterPalavraSoletrando = inverterPalavraSoletrando;
  globalThis.montarRelampago = montarRelampago;
  globalThis.montarRimas = montarRimas;
  globalThis.montarSinAnt = montarSinAnt;
  globalThis.montarTrava = montarTrava;
  globalThis.montarSimNao = montarSimNao;
  globalThis.montarUmaPalavra = montarUmaPalavra;
  globalThis.montarMimiDupla = montarMimiDupla;
  globalThis.montarConvidadoInterativo = montarConvidadoInterativo;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { GUIA_PARTY, inverterPalavraSoletrando, renderizarGuiaHtml };
}
