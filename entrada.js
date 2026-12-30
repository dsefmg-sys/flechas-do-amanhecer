// entrada.js v13.2 — entrada em carrossel lateral em loop, arte em tela
// cheia (Flechas <-> Party Games, setas + arrastar + pontinhos) e login
// discreto embaixo: so escrever o proprio nome (salvo no aparelho,
// partyNome, o mesmo do Party Games) ou jogar como convidado.
// Login com Google ADORMECIDO (decisao do Darlan 2026-12-26): o codigo
// fica guardado abaixo, sem botao na tela. Para religar um dia: colar o
// ID do cliente OAuth em GOOGLE_CLIENT_ID e trocar MOSTRAR_GOOGLE p/ true.
var GOOGLE_CLIENT_ID = '';
var MOSTRAR_GOOGLE = false;
var EMAIL_DONO_ARQUEIRO = 'dsefmg@gmail.com';
function ehDonoArqueiro() {
  try {
    if (typeof location !== 'undefined' && location.search) {
      var q = new URLSearchParams(location.search);
      var dQ = (q.get('dono') || '').trim().toLowerCase();
      if (dQ === EMAIL_DONO_ARQUEIRO) {
        localStorage.setItem('partyEmail', EMAIL_DONO_ARQUEIRO);
        if (typeof history !== 'undefined' && history.replaceState) history.replaceState(null, '', location.pathname);
      }
    }
    return (localStorage.getItem('partyEmail') || '').trim().toLowerCase() === EMAIL_DONO_ARQUEIRO;
  } catch (e) { return false; }
}
var entradaEl = null;
var entradaTrilha = null;
var entradaInput = null;
var entradaSaudacao = null;
var entradaAvatar = null;
var entradaAviso = null;
var entradaSair = null;
var entradaEntrar = null;
var entradaConvidadoBtn = null;
var entradaLoginEl = null;
var entradaAjustesEl = null;
var entradaAjustesInput = null;
var entradaAjustesAviso = null;
var entradaEntrarRotulo = null;
var entradaAjustesRotulos = {};
var entradaPontos = [];
var entradaConvidado = false;
var entradaNomeMemoria = ''; // reserva se o localStorage falhar no aparelho
var entradaSlide = 0; // 0 = Flechas, 1 = Party (logico)
var entradaPos = 1;   // posicao visual na trilha (0 e 3 sao clones p/ loop)

function nomeJogadorEntrada() {
  try { return (localStorage.getItem('partyNome') || '').trim() || entradaNomeMemoria; }
  catch (e) { return entradaNomeMemoria; }
}
function entradaLiberada() { return entradaConvidado || !!nomeJogadorEntrada(); }
function emailJogadorEntrada() {
  try { return (localStorage.getItem('partyEmail') || '').trim(); } catch (e) { return ''; }
}
function estadoEntrada() {
  return { montada: !!entradaEl, nome: nomeJogadorEntrada(), email: emailJogadorEntrada(),
           dono: ehDonoArqueiro(),
           liberada: entradaLiberada(), convidado: entradaConvidado,
           slide: ehDonoArqueiro() ? (entradaSlide === 1 ? 'party' : 'flechas') : 'party',
           googlePronto: !!GOOGLE_CLIENT_ID, googleVisivel: MOSTRAR_GOOGLE,
           folhaNomeVisivel: !nomeJogadorEntrada(),
           ajustesAberto: !!entradaAjustesEl && entradaAjustesEl.style.display !== 'none',
           visivel: !!entradaEl && entradaEl.style.display !== 'none' };
}
function avisoEntrada(texto) { if (entradaAviso) entradaAviso.textContent = texto || ''; }
function atualizarEntrada() {
  if (!entradaEl) return;
  var nome = nomeJogadorEntrada();
  entradaEl.classList.toggle('entradaBloqueada', !entradaLiberada());
  // v17.3: nome ja salvo -> entrada limpa, sem folha de escrever nome;
  // o nome mora na tela de Ajustes (engrenagem no canto).
  entradaEl.classList.toggle('entradaComNome', !!nome);
  if (entradaSaudacao) {
    entradaSaudacao.textContent = nome ? ('Olá, ' + nome + '!')
      : (entradaConvidado ? 'Jogando como convidado' : 'Quem vai jogar?');
  }
  // v17.3 correcao: nunca sobrescrever o campo enquanto a pessoa digita
  // (era isso que impedia editar o nome: cada tecla voltava pro salvo).
  var digitando = typeof document !== 'undefined' && document.activeElement === entradaInput;
  if (entradaInput && nome && !digitando && entradaInput.value !== nome) entradaInput.value = nome;
  var digitandoAjustes = typeof document !== 'undefined' && document.activeElement === entradaAjustesInput;
  if (entradaAjustesInput && nome && !digitandoAjustes && entradaAjustesInput.value !== nome) entradaAjustesInput.value = nome;
  if (entradaAvatar) {
    var foto = '';
    try { foto = localStorage.getItem('partyFoto') || ''; } catch (e) {}
    var fotoSegura = /^(https:\/\/|data:image\/)/i.test(foto) ? foto.replace(/["'()\\]/g, '') : '';
    entradaAvatar.textContent = nome ? nome.charAt(0).toUpperCase() : '?';
    entradaAvatar.style.backgroundImage = fotoSegura ? ('url("' + fotoSegura + '")') : '';
    entradaAvatar.classList.toggle('comFoto', !!fotoSegura);
  }
  if (entradaSair) entradaSair.style.display = (nome || entradaConvidado) ? '' : 'none';
  if (entradaEntrar) {
    var digitado = entradaInput ? String(entradaInput.value || '').trim() : '';
    var rotuloEntrar = (nome && digitado && digitado !== nome) ? 'Salvar e entrar' : 'Entrar';
    if (entradaEntrarRotulo) entradaEntrarRotulo.textContent = rotuloEntrar;
    else entradaEntrar.textContent = rotuloEntrar;
  }
  if (entradaConvidadoBtn) entradaConvidadoBtn.style.display = entradaLiberada() ? 'none' : '';
}
function salvarNomeEntrada(nome) {
  nome = String(nome || '').trim().slice(0, 18);
  if (!nome) {
    avisoEntrada('Escreva seu nome para entrar — ou jogue como convidado.');
    if (entradaInput && entradaInput.focus) entradaInput.focus();
    return false;
  }
  entradaNomeMemoria = nome;
  try { localStorage.setItem('partyNome', nome); } catch (e) {}
  entradaConvidado = false;
  avisoEntrada('');
  atualizarEntrada();
  return entradaLiberada();
}
// v13.0: "Entrar" entra de verdade no jogo do slide atual (antes so
// salvava o nome e a pessoa ficava parada na tela de login).
function entrarNoJogoAtual() {
  if (!entradaLiberada()) return pedirNomeEntrada();
  if (entradaInput && entradaInput.blur) entradaInput.blur(); // fecha teclado e a folha some
  if (entradaSlide === 1 || !ehDonoArqueiro()) {
    if (typeof location !== 'undefined') location.href = 'party.html';
    return true;
  }
  return fecharEntradaFlechas();
}
function confirmarNomeEntrada() {
  var nome = entradaInput ? entradaInput.value : nomeJogadorEntrada();
  if (!salvarNomeEntrada(nome)) return false;
  return entrarNoJogoAtual();
}
function entrarComoConvidado() { entradaConvidado = true; avisoEntrada(''); atualizarEntrada(); return entrarNoJogoAtual(); }
function sairDaConta() {
  try { localStorage.removeItem('partyNome'); localStorage.removeItem('partyEmail'); localStorage.removeItem('partyFoto'); } catch (e) {}
  entradaConvidado = false;
  entradaNomeMemoria = '';
  if (entradaInput) entradaInput.value = '';
  if (entradaAjustesInput) entradaAjustesInput.value = '';
  fecharAjustesEntrada();
  avisoEntrada('');
  atualizarEntrada();
  return true;
}
// --- carrossel em loop: [clone Party][Flechas][Party][clone Flechas] ---
function mostrarSlideEntrada(pos, animar) {
  entradaPos = pos;
  if (entradaTrilha) {
    entradaTrilha.style.transition = animar ? '' : 'none';
    entradaTrilha.style.transform = 'translateX(' + (-pos * 100) + '%)';
  }
  for (var i = 0; i < entradaPontos.length; i++) {
    entradaPontos[i].classList.toggle('ativo', i === entradaSlide);
  }
}
function avancarEntrada(dir) {
  if (entradaPos === 0) mostrarSlideEntrada(2, false);
  if (entradaPos === 3) mostrarSlideEntrada(1, false);
  entradaSlide = 1 - entradaSlide; // 2 slides: qualquer seta troca de jogo
  var destino = entradaPos + (dir < 0 ? -1 : 1);
  mostrarSlideEntrada(destino, true);
  if (destino === 0 || destino === 3) {
    // caiu num clone: depois da animacao, salta sem animar pro slide real
    var real = destino === 0 ? 2 : 1;
    setTimeout(function () { mostrarSlideEntrada(real, false); }, 460);
  }
  return estadoEntrada().slide;
}
function irParaSlideEntrada(indice) {
  if (indice === entradaSlide) return estadoEntrada().slide;
  return avancarEntrada(indice > entradaSlide ? 1 : -1);
}
// Recebe a credencial (JWT) do Google, le nome/email/foto e salva o perfil.
// (adormecido: so roda se MOSTRAR_GOOGLE voltar a true um dia)
function tratarCredencialGoogle(resposta) {
  try {
    var partes = String(resposta && resposta.credential || '').split('.');
    if (partes.length < 2) throw new Error('sem credencial');
    var b64 = partes[1].replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    var dados = JSON.parse(decodeURIComponent(escape(atob(b64))));
    var nome = String(dados.given_name || dados.name || '').trim().slice(0, 18);
    if (!nome) throw new Error('sem nome');
    try {
      localStorage.setItem('partyNome', nome);
      if (dados.email) localStorage.setItem('partyEmail', dados.email);
      if (dados.picture) localStorage.setItem('partyFoto', dados.picture);
    } catch (e) {}
    entradaConvidado = false;
    avisoEntrada('');
    atualizarEntrada();
    return true;
  } catch (e) {
    avisoEntrada('Não deu para entrar com o Google agora. Tente de novo ou entre com seu nome.');
    return false;
  }
}
function entrarComGoogle() {
  if (!GOOGLE_CLIENT_ID) {
    avisoEntrada('Login com Google quase pronto: falta conectar a conta do jogo (um passo do dono). Por enquanto, entre com seu nome — fica salvo neste aparelho.');
    return false;
  }
  var abrir = function () {
    try {
      google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: tratarCredencialGoogle });
      google.accounts.id.prompt();
    } catch (e) { avisoEntrada('Não deu para abrir o login do Google. Entre com seu nome.'); }
  };
  if (typeof google !== 'undefined' && google.accounts) { abrir(); return true; }
  var script = document.createElement('script');
  script.src = 'https://accounts.google.com/gsi/client';
  script.async = true;
  script.onload = abrir;
  script.onerror = function () { avisoEntrada('Sem conexão com o Google agora. Entre com seu nome.'); };
  document.body.appendChild(script);
  return true;
}
function pedirNomeEntrada() {
  atualizarEntrada();
  avisoEntrada('Escreva seu nome para entrar — ou jogue como convidado.');
  if (entradaInput && entradaInput.focus) entradaInput.focus();
  return false;
}
function fecharEntradaFlechas() {
  if (!entradaLiberada()) return pedirNomeEntrada();
  if (entradaEl) entradaEl.style.display = 'none';
  return true;
}
function abrirEntrada() {
  if (entradaEl) entradaEl.style.display = '';
  atualizarEntrada();
}
// v13.2: entrada VERTICAL de verdade. No app instalado (tela cheia) pede
// retrato ao sistema; no navegador comum a trava nao existe e falha calada.
function tentarEntradaVertical() {
  try {
    if (typeof screen !== 'undefined' && screen.orientation && screen.orientation.lock) {
      var p = screen.orientation.lock('portrait');
      if (p && p.catch) p.catch(function () {});
    }
  } catch (e) {}
}
function elementoEntrada(tag, classe, texto) {
  var el = document.createElement(tag);
  el.className = classe;
  if (texto) el.textContent = texto;
  return el;
}
function slideEntrada(classe, titulo, sub, acao, aoClicar, rotulo, icone) {
  var slide = elementoEntrada('section', 'entradaSlide ' + classe);
  // v17.1: a arte da capa do Flechas ja traz o titulo desenhado; titulo/sub
  // vazios nao viram texto sobre a arte (o Party mantem, arte sem palavras).
  slide.setAttribute('aria-label', rotulo || titulo);
  if (titulo) slide.appendChild(elementoEntrada('span', 'entradaTitulo', titulo));
  if (sub) slide.appendChild(elementoEntrada('span', 'entradaSub', sub));
  var botao = elementoEntrada('button', 'entradaAcao');
  botao.setAttribute('type', 'button');
  botao.innerHTML = iconeEntrada(icone || 'play') + '<span>' + acao + '</span>';
  botao.onclick = aoClicar;
  slide.appendChild(botao);
  return slide;
}

// v17.3: icones desenhados do sprite nos botoes da entrada (zero botao
// so-texto na primeira tela) e tela de Ajustes caprichada.
function iconeEntrada(nome) {
  return '<svg class="ico" aria-hidden="true"><use href="icones-ui.svg#' + nome + '"/></svg>';
}
function botaoIconeEntrada(classe, icone, texto) {
  var b = elementoEntrada('button', classe);
  b.setAttribute('type', 'button');
  b.innerHTML = iconeEntrada(icone) + '<span>' + texto + '</span>';
  return b;
}
function perfilAjustesEntrada() {
  try { return JSON.parse(localStorage.getItem('flechasPerfil')) || {}; } catch (e) { return {}; }
}
function atualizarAjustesEntrada() {
  var p = perfilAjustesEntrada();
  var r = entradaAjustesRotulos;
  if (r.falas) r.falas.textContent = 'Falas com humor: ' + (p.falasHumor === false ? 'desligadas' : 'ligadas');
  if (r.economia) r.economia.textContent = 'Economia de bateria: ' + (p.economia ? 'ligada' : 'desligada');
  if (r.conforto) r.conforto.textContent = 'Conforto: ' + ['normal', 'sem tremida', 'sem flashes', 'botões grandes'][p.conforto || 0];
  if (r.volMusica && p.volMusica !== undefined) r.volMusica.value = p.volMusica;
  if (r.volEfeitos && p.volEfeitos !== undefined) r.volEfeitos.value = p.volEfeitos;
}
function alternarAjusteEntrada(botaoMenu, campo, valorPadrao) {
  // clica no botao do menu quando existe (mantem o estado do jogo junto);
  // sem menu (teste), grava direto no perfil salvo.
  var b = typeof document !== 'undefined' && document.getElementById ? document.getElementById(botaoMenu) : null;
  if (b && b.onclick) { b.click(); }
  else {
    var p = perfilAjustesEntrada();
    p[campo] = p[campo] === undefined ? !valorPadrao : !p[campo];
    try { localStorage.setItem('flechasPerfil', JSON.stringify(p)); } catch (e) {}
  }
  atualizarAjustesEntrada();
}
function abrirAjustesEntrada() {
  if (!entradaAjustesEl) return false;
  entradaAjustesEl.style.display = '';
  if (entradaAjustesInput) entradaAjustesInput.value = nomeJogadorEntrada();
  if (entradaAjustesAviso) entradaAjustesAviso.textContent = '';
  atualizarAjustesEntrada();
  return true;
}
function fecharAjustesEntrada() {
  if (entradaAjustesEl) entradaAjustesEl.style.display = 'none';
  return true;
}
function salvarNomeAjustes() {
  var nome = entradaAjustesInput ? entradaAjustesInput.value : '';
  if (!String(nome || '').trim()) {
    if (entradaAjustesAviso) entradaAjustesAviso.textContent = 'Escreva um nome para salvar.';
    return false;
  }
  if (!salvarNomeEntrada(nome)) return false;
  if (entradaAjustesAviso) entradaAjustesAviso.textContent = 'Nome salvo: ' + nomeJogadorEntrada() + '. Vale no Flechas e no Party.';
  atualizarEntrada();
  return true;
}
function montarAjustesEntrada() {
  var fundo = elementoEntrada('div', 'entradaAjustesFundo');
  fundo.style.display = 'none';
  var caixa = elementoEntrada('div', 'entradaAjustes');
  caixa.setAttribute('role', 'dialog');
  caixa.setAttribute('aria-label', 'Ajustes');
  var titulo = elementoEntrada('div', 'entradaAjustesTitulo');
  titulo.innerHTML = iconeEntrada('gear') + '<span>Ajustes</span>';
  caixa.appendChild(titulo);
  caixa.appendChild(elementoEntrada('label', 'entradaRotulo', 'Seu nome'));
  entradaAjustesInput = elementoEntrada('input', 'entradaNome');
  entradaAjustesInput.id = 'ajustesNome';
  entradaAjustesInput.setAttribute('placeholder', 'Digite seu nome aqui');
  entradaAjustesInput.setAttribute('aria-label', 'Seu nome');
  entradaAjustesInput.setAttribute('maxlength', '18');
  entradaAjustesInput.setAttribute('type', 'text');
  entradaAjustesInput.setAttribute('autocomplete', 'name');
  entradaAjustesInput.setAttribute('autocapitalize', 'words');
  entradaAjustesInput.setAttribute('enterkeyhint', 'done');
  entradaAjustesInput.onkeydown = function (ev) { if (ev && ev.key === 'Enter') { ev.preventDefault(); salvarNomeAjustes(); } };
  caixa.appendChild(entradaAjustesInput);
  var salvar = botaoIconeEntrada('principal entradaEntrar', 'check', 'Salvar nome');
  salvar.onclick = function () { salvarNomeAjustes(); };
  caixa.appendChild(salvar);
  entradaAjustesAviso = elementoEntrada('div', 'entradaAviso');
  entradaAjustesAviso.setAttribute('aria-live', 'polite');
  caixa.appendChild(entradaAjustesAviso);
  var grade = elementoEntrada('div', 'entradaAjustesGrade');
  var falas = botaoIconeEntrada('sec', 'sound', '');
  entradaAjustesRotulos.falas = falas.children[1];
  falas.onclick = function () { alternarAjusteEntrada('falasBtn', 'falasHumor', true); };
  grade.appendChild(falas);
  var economia = botaoIconeEntrada('sec', 'battery', '');
  entradaAjustesRotulos.economia = economia.children[1];
  economia.onclick = function () { alternarAjusteEntrada('bateriaBtn', 'economia', false); };
  grade.appendChild(economia);
  var conforto = botaoIconeEntrada('sec', 'access', '');
  entradaAjustesRotulos.conforto = conforto.children[1];
  conforto.onclick = function () {
    var b = typeof document !== 'undefined' && document.getElementById ? document.getElementById('acessBtn') : null;
    if (b && b.onclick) b.click();
    atualizarAjustesEntrada();
  };
  grade.appendChild(conforto);
  var telaCheia = botaoIconeEntrada('sec', 'expand', 'Tela cheia');
  telaCheia.onclick = function () {
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (document.documentElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
    } catch (e) {}
  };
  grade.appendChild(telaCheia);
  caixa.appendChild(grade);
  [['volMusica', 'music', 'Música', 50], ['volEfeitos', 'sound', 'Efeitos', 90]].forEach(function (cfg) {
    var linha = elementoEntrada('label', 'entradaAjustesVolume');
    linha.innerHTML = iconeEntrada(cfg[1]) + '<span>' + cfg[2] + '</span>';
    var faixa = elementoEntrada('input', 'entradaAjustesFaixa');
    faixa.setAttribute('type', 'range');
    faixa.setAttribute('min', '0');
    faixa.setAttribute('max', '100');
    faixa.value = cfg[3];
    faixa.oninput = function () {
      var menu = typeof document !== 'undefined' && document.getElementById ? document.getElementById(cfg[0]) : null;
      if (menu) { menu.value = faixa.value; if (menu.oninput) menu.oninput({ target: menu }); }
      else {
        var p = perfilAjustesEntrada(); p[cfg[0]] = +faixa.value;
        try { localStorage.setItem('flechasPerfil', JSON.stringify(p)); } catch (e) {}
      }
    };
    entradaAjustesRotulos[cfg[0]] = faixa;
    linha.appendChild(faixa);
    caixa.appendChild(linha);
  });
  caixa.appendChild(elementoEntrada('p', 'entradaAjustesNota',
    'Retrato é o padrão. Paisagem só se você girar durante a partida do arqueiro (ou nos Party de desenho e tabela).'));
  caixa.appendChild(elementoEntrada('p', 'entradaAjustesNota',
    'Ícones: game-icons.net (CC BY 3.0). Nome salvo só neste aparelho.'));
  var sair = botaoIconeEntrada('sec entradaAjustesSair', 'back', 'Sair / trocar de nome');
  sair.onclick = function () { sairDaConta(); };
  caixa.appendChild(sair);
  var donoBtn = botaoIconeEntrada('sec entradaAjustesSair', 'lock', ehDonoArqueiro() ? 'Sair do modo dono' : 'Acesso privado');
  donoBtn.onclick = function () {
    if (ehDonoArqueiro()) {
      try { localStorage.removeItem('partyEmail'); } catch (e) {}
      if (typeof location !== 'undefined') location.reload();
      return;
    }
    var em = (typeof prompt === 'function' ? prompt('Digite seu e-mail:') || '' : '').trim().toLowerCase();
    if (em === EMAIL_DONO_ARQUEIRO) {
      try { localStorage.setItem('partyEmail', EMAIL_DONO_ARQUEIRO); } catch (e) {}
      if (typeof location !== 'undefined') location.reload();
    } else if (entradaAjustesAviso) {
      entradaAjustesAviso.textContent = 'Acesso exclusivo do proprietário.';
    }
  };
  caixa.appendChild(donoBtn);
  var fechar = botaoIconeEntrada('principal entradaEntrar', 'check', 'Pronto');
  fechar.onclick = function () { fecharAjustesEntrada(); };
  caixa.appendChild(fechar);
  fundo.appendChild(caixa);
  fundo.addEventListener('touchstart', function (ev) { ev.stopPropagation(); }, { passive: true });
  return fundo;
}

function montarEntrada() {
  if (entradaEl || typeof document === 'undefined' || !document.body) return;
  entradaEl = elementoEntrada('div', 'entradaPartida entradaCarrossel');
  entradaEl.id = 'entrada';

  var irFlechas = function () { fecharEntradaFlechas(); };
  var irParty = function () {
    if (!entradaLiberada()) { pedirNomeEntrada(); return; }
    if (typeof location !== 'undefined') location.href = 'party.html';
  };
  var fazerFlechas = function () {
    return slideEntrada('entradaFlechas', '', '', 'Jogar', irFlechas,
      'Flechas do Amanhecer', 'play');
  };
  var fazerParty = function () {
    return slideEntrada('entradaParty', 'Party Games',
      'Jogos sociais com a turma: crie a sala e chame por QR', 'Criar sala', irParty, 'Party Games', 'plus');
  };
  var ehDono = ehDonoArqueiro();
  entradaSlide = ehDono ? 0 : 1;
  if (!ehDono) {
    entradaTrilha = elementoEntrada('div', 'entradaTrilha');
    entradaTrilha.appendChild(fazerParty());
    entradaEl.appendChild(entradaTrilha);
    entradaPontos = [];
  } else {
    entradaTrilha = elementoEntrada('div', 'entradaTrilha');
    entradaTrilha.appendChild(fazerParty());   // clone p/ loop
    entradaTrilha.appendChild(fazerFlechas());
    entradaTrilha.appendChild(fazerParty());
    entradaTrilha.appendChild(fazerFlechas()); // clone p/ loop
    entradaEl.appendChild(entradaTrilha);

    var setaEsq = elementoEntrada('button', 'entradaSeta entradaSetaEsq');
    setaEsq.innerHTML = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    setaEsq.setAttribute('type', 'button');
    setaEsq.setAttribute('aria-label', 'Jogo anterior');
    setaEsq.title = 'Jogo anterior';
    setaEsq.onclick = function () { avancarEntrada(-1); };
    entradaEl.appendChild(setaEsq);
    var setaDir = elementoEntrada('button', 'entradaSeta entradaSetaDir');
    setaDir.innerHTML = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    setaDir.setAttribute('type', 'button');
    setaDir.setAttribute('aria-label', 'Próximo jogo');
    setaDir.title = 'Próximo jogo';
    setaDir.onclick = function () { avancarEntrada(1); };
    entradaEl.appendChild(setaDir);

    var pontos = elementoEntrada('div', 'entradaPontos');
    entradaPontos = [0, 1].map(function (i) {
      var ponto = elementoEntrada('button', 'entradaPonto');
      ponto.setAttribute('type', 'button');
      ponto.setAttribute('aria-label', i === 0 ? 'Flechas do Amanhecer' : 'Party Games');
      ponto.onclick = function () { irParaSlideEntrada(i); };
      pontos.appendChild(ponto);
      return ponto;
    });
    entradaEl.appendChild(pontos);

    // arrastar pro lado troca de jogo (sem brigar com o toque nos botoes)
    var toqueX = null;
    entradaEl.addEventListener('touchstart', function (e) {
      var alvo = e && e.target;
      if (alvo && alvo.closest && alvo.closest('.entradaLogin,button,input')) { toqueX = null; return; }
      toqueX = e && e.touches && e.touches[0] ? e.touches[0].clientX : null;
    }, { passive: true });
    entradaEl.addEventListener('touchend', function (e) {
      if (toqueX === null || !e || !e.changedTouches || !e.changedTouches[0]) return;
      var dx = e.changedTouches[0].clientX - toqueX;
      toqueX = null;
      if (Math.abs(dx) > 48) avancarEntrada(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  var login = elementoEntrada('div', 'entradaLogin');
  entradaLoginEl = login;
  var topo = elementoEntrada('div', 'entradaTopo');
  entradaAvatar = elementoEntrada('div', 'entradaAvatar', '?');
  topo.appendChild(entradaAvatar);
  entradaSaudacao = elementoEntrada('div', 'entradaSaudacao', 'Quem vai jogar?');
  topo.appendChild(entradaSaudacao);
  entradaSair = botaoIconeEntrada('entradaSair', 'back', 'Sair');
  entradaSair.onclick = function () { sairDaConta(); };
  topo.appendChild(entradaSair);
  login.appendChild(topo);
  if (MOSTRAR_GOOGLE) {
    var googleBtn = elementoEntrada('button', 'entradaGoogle');
    googleBtn.setAttribute('type', 'button');
    googleBtn.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg><span>Continuar com Google</span>';
    googleBtn.onclick = function () { entrarComGoogle(); };
    login.appendChild(googleBtn);
    login.appendChild(elementoEntrada('div', 'entradaOu', 'ou entre com seu nome'));
  }
  var rotulo = elementoEntrada('label', 'entradaRotulo', 'Seu nome');
  rotulo.setAttribute('for', 'entradaNome');
  login.appendChild(rotulo);
  var linha = elementoEntrada('div', 'entradaLinha');
  entradaInput = elementoEntrada('input', 'entradaNome');
  entradaInput.id = 'entradaNome';
  entradaInput.setAttribute('placeholder', 'Digite seu nome aqui');
  entradaInput.setAttribute('aria-label', 'Seu nome');
  entradaInput.setAttribute('maxlength', '18');
  entradaInput.setAttribute('type', 'text');
  entradaInput.setAttribute('autocomplete', 'name');
  entradaInput.setAttribute('autocapitalize', 'words');
  entradaInput.setAttribute('enterkeyhint', 'go');
  entradaInput.onkeydown = function (e) { if (e && e.key === 'Enter') { e.preventDefault(); confirmarNomeEntrada(); } };
  entradaInput.oninput = function () { avisoEntrada(''); atualizarEntrada(); };
  entradaInput.onfocus = function () { entradaEl.classList.add('entradaTeclado'); };
  entradaInput.onblur = function () { entradaEl.classList.remove('entradaTeclado'); };
  linha.appendChild(entradaInput);
  entradaEntrar = botaoIconeEntrada('principal entradaEntrar', 'play', 'Entrar');
  entradaEntrarRotulo = entradaEntrar.children[1];
  entradaEntrar.onclick = function () { confirmarNomeEntrada(); };
  linha.appendChild(entradaEntrar);
  login.appendChild(linha);
  entradaAviso = elementoEntrada('div', 'entradaAviso');
  entradaAviso.setAttribute('aria-live', 'polite');
  login.appendChild(entradaAviso);
  entradaConvidadoBtn = botaoIconeEntrada('entradaConvidado', 'mask', 'Jogar como convidado');
  entradaConvidadoBtn.onclick = function () { entrarComoConvidado(); };
  login.appendChild(entradaConvidadoBtn);
  entradaEl.appendChild(login);
  var engrenagem = elementoEntrada('button', 'entradaEngrenagem');
  engrenagem.setAttribute('type', 'button');
  engrenagem.setAttribute('aria-label', 'Ajustes');
  engrenagem.innerHTML = iconeEntrada('gear');
  engrenagem.onclick = function () { abrirAjustesEntrada(); };
  entradaEl.appendChild(engrenagem);
  entradaAjustesEl = montarAjustesEntrada();
  entradaEl.appendChild(entradaAjustesEl);

  document.body.appendChild(entradaEl);
  tentarEntradaVertical();
  mostrarSlideEntrada(ehDono ? 1 : 0, false);
  atualizarEntrada();
}
try { montarEntrada(); } catch (e) {}
