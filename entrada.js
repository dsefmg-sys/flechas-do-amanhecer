// entrada.js v12.0 — tela inicial partida ao meio (Flechas x Party Games)
// com login primeiro numa folha de vidro embaixo (sem cobrir as artes).
// O nome salvo e o mesmo do Party Games (partyNome).
// Login com Google: usa o Google Identity Services de verdade. Falta so o
// ID do cliente OAuth do dono do jogo (criado no Google Cloud com a origem
// https://dsefmg-sys.github.io autorizada); colar aqui liga o botao.
// Sem o ID, o botao explica isso em vez de fingir que logou.
var GOOGLE_CLIENT_ID = '';
var entradaEl = null;
var entradaInput = null;
var entradaSaudacao = null;
var entradaAvatar = null;
var entradaAviso = null;
var entradaSair = null;
var entradaConvidado = false;

function nomeJogadorEntrada() {
  try { return (localStorage.getItem('partyNome') || '').trim(); } catch (e) { return ''; }
}
function entradaLiberada() { return entradaConvidado || !!nomeJogadorEntrada(); }
function emailJogadorEntrada() {
  try { return (localStorage.getItem('partyEmail') || '').trim(); } catch (e) { return ''; }
}
function estadoEntrada() {
  return { montada: !!entradaEl, nome: nomeJogadorEntrada(), email: emailJogadorEntrada(),
           liberada: entradaLiberada(), googlePronto: !!GOOGLE_CLIENT_ID,
           visivel: !!entradaEl && entradaEl.style.display !== 'none' };
}
function avisoEntrada(texto) { if (entradaAviso) entradaAviso.textContent = texto || ''; }
function atualizarEntrada() {
  if (!entradaEl) return;
  var nome = nomeJogadorEntrada();
  entradaEl.classList.toggle('entradaBloqueada', !entradaLiberada());
  if (entradaSaudacao) entradaSaudacao.textContent = nome ? ('Olá, ' + nome + '!') : 'Quem vai jogar?';
  if (entradaInput && nome && !entradaInput.value) entradaInput.value = nome;
  if (entradaAvatar) {
    var foto = '';
    try { foto = localStorage.getItem('partyFoto') || ''; } catch (e) {}
    entradaAvatar.textContent = nome ? nome.charAt(0).toUpperCase() : '?';
    entradaAvatar.style.backgroundImage = foto ? ('url(' + foto + ')') : '';
    entradaAvatar.classList.toggle('comFoto', !!foto);
  }
  if (entradaSair) entradaSair.style.display = nome ? '' : 'none';
}
function salvarNomeEntrada(nome) {
  nome = String(nome || '').trim().slice(0, 18);
  if (!nome) { if (entradaInput && entradaInput.focus) entradaInput.focus(); return false; }
  try { localStorage.setItem('partyNome', nome); } catch (e) {}
  entradaConvidado = false;
  atualizarEntrada();
  return true;
}
function entrarComoConvidado() { entradaConvidado = true; avisoEntrada(''); atualizarEntrada(); return true; }
function sairDaConta() {
  try { localStorage.removeItem('partyNome'); localStorage.removeItem('partyEmail'); localStorage.removeItem('partyFoto'); } catch (e) {}
  entradaConvidado = false;
  if (entradaInput) entradaInput.value = '';
  avisoEntrada('');
  atualizarEntrada();
  return true;
}
// Recebe a credencial (JWT) do Google, le nome/email/foto e salva o perfil.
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
function fecharEntradaFlechas() {
  if (!entradaLiberada()) { atualizarEntrada(); if (entradaInput && entradaInput.focus) entradaInput.focus(); return false; }
  if (entradaEl) entradaEl.style.display = 'none';
  return true;
}
function abrirEntrada() {
  if (entradaEl) entradaEl.style.display = '';
  atualizarEntrada();
}
function elementoEntrada(tag, classe, texto) {
  var el = document.createElement(tag);
  el.className = classe;
  if (texto) el.textContent = texto;
  return el;
}
function metadeEntrada(classe, titulo, sub, acao) {
  var metade = elementoEntrada('button', 'entradaMetade ' + classe);
  metade.setAttribute('type', 'button');
  metade.appendChild(elementoEntrada('span', 'entradaTitulo', titulo));
  metade.appendChild(elementoEntrada('span', 'entradaSub', sub));
  metade.appendChild(elementoEntrada('span', 'entradaAcao', acao));
  return metade;
}
function montarEntrada() {
  if (entradaEl || typeof document === 'undefined' || !document.body) return;
  entradaEl = elementoEntrada('div', 'entradaPartida');
  entradaEl.id = 'entrada';

  var flechas = metadeEntrada('entradaFlechas', 'Flechas do Amanhecer',
    'Sobreviva à noite: arqueiro, orbes e evoluções no campo', 'Jogar');
  flechas.onclick = function () { fecharEntradaFlechas(); };
  entradaEl.appendChild(flechas);

  var party = metadeEntrada('entradaParty', 'Party Games',
    'Jogos sociais com a turma: crie a sala e chame por QR', 'Criar sala');
  party.onclick = function () {
    if (!entradaLiberada()) { fecharEntradaFlechas(); return; }
    if (typeof location !== 'undefined') location.href = 'party.html';
  };
  entradaEl.appendChild(party);

  var login = elementoEntrada('div', 'entradaLogin');
  var topo = elementoEntrada('div', 'entradaTopo');
  entradaAvatar = elementoEntrada('div', 'entradaAvatar', '?');
  topo.appendChild(entradaAvatar);
  entradaSaudacao = elementoEntrada('div', 'entradaSaudacao', 'Quem vai jogar?');
  topo.appendChild(entradaSaudacao);
  entradaSair = elementoEntrada('button', 'entradaSair', 'Sair');
  entradaSair.setAttribute('type', 'button');
  entradaSair.onclick = function () { sairDaConta(); };
  topo.appendChild(entradaSair);
  login.appendChild(topo);
  var googleBtn = elementoEntrada('button', 'entradaGoogle');
  googleBtn.setAttribute('type', 'button');
  googleBtn.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg><span>Continuar com Google</span>';
  googleBtn.onclick = function () { entrarComGoogle(); };
  /* Google adormecido (decisao do Darlan 2026-12-26 22:25): codigo fica, botao escondido; entrada e o nome salvo no aparelho. Para religar, trocar para true. */
  var MOSTRAR_GOOGLE = false;
  if (MOSTRAR_GOOGLE) { login.appendChild(googleBtn); login.appendChild(elementoEntrada('div', 'entradaOu', 'ou entre com seu nome')); }
  var linha = elementoEntrada('div', 'entradaLinha');
  entradaInput = elementoEntrada('input', 'entradaNome');
  entradaInput.id = 'entradaNome';
  entradaInput.setAttribute('placeholder', 'Seu nome');
  entradaInput.setAttribute('maxlength', '18');
  entradaInput.setAttribute('autocomplete', 'nickname');
  entradaInput.onkeydown = function (e) { if (e && e.key === 'Enter') salvarNomeEntrada(entradaInput.value); };
  linha.appendChild(entradaInput);
  var entrar = elementoEntrada('button', 'principal entradaEntrar', 'Entrar');
  entrar.setAttribute('type', 'button');
  entrar.onclick = function () { salvarNomeEntrada(entradaInput.value); };
  linha.appendChild(entrar);
  login.appendChild(linha);
  entradaAviso = elementoEntrada('div', 'entradaAviso');
  entradaAviso.setAttribute('aria-live', 'polite');
  login.appendChild(entradaAviso);
  var convidado = elementoEntrada('button', 'entradaConvidado', 'Jogar como convidado');
  convidado.setAttribute('type', 'button');
  convidado.onclick = function () { entrarComoConvidado(); };
  login.appendChild(convidado);
  entradaEl.appendChild(login);

  document.body.appendChild(entradaEl);
  atualizarEntrada();
}
try { montarEntrada(); } catch (e) {}
