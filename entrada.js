// entrada.js v11.7 — tela inicial partida ao meio (Flechas x Party Games)
// com login primeiro: o nome salvo e o mesmo do Party Games (partyNome),
// entao entrar aqui ja deixa a sala do Party com o nome preenchido.
// Sem servidor: e o perfil local do aparelho, sem senha.
var entradaEl = null;
var entradaInput = null;
var entradaSaudacao = null;
var entradaConvidado = false;

function nomeJogadorEntrada() {
  try { return (localStorage.getItem('partyNome') || '').trim(); } catch (e) { return ''; }
}
function entradaLiberada() { return entradaConvidado || !!nomeJogadorEntrada(); }
function estadoEntrada() {
  return { montada: !!entradaEl, nome: nomeJogadorEntrada(), liberada: entradaLiberada(),
           visivel: !!entradaEl && entradaEl.style.display !== 'none' };
}
function atualizarEntrada() {
  if (!entradaEl) return;
  var nome = nomeJogadorEntrada();
  entradaEl.classList.toggle('entradaBloqueada', !entradaLiberada());
  if (entradaSaudacao) entradaSaudacao.textContent = nome ? ('Olá, ' + nome + '!') : 'Quem vai jogar?';
  if (entradaInput && nome && !entradaInput.value) entradaInput.value = nome;
}
function salvarNomeEntrada(nome) {
  nome = String(nome || '').trim().slice(0, 18);
  if (!nome) { if (entradaInput && entradaInput.focus) entradaInput.focus(); return false; }
  try { localStorage.setItem('partyNome', nome); } catch (e) {}
  entradaConvidado = false;
  atualizarEntrada();
  return true;
}
function entrarComoConvidado() { entradaConvidado = true; atualizarEntrada(); return true; }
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
  entradaSaudacao = elementoEntrada('div', 'entradaSaudacao', 'Quem vai jogar?');
  login.appendChild(entradaSaudacao);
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
  var convidado = elementoEntrada('button', 'entradaConvidado', 'Jogar como convidado');
  convidado.setAttribute('type', 'button');
  convidado.onclick = function () { entrarComoConvidado(); };
  login.appendChild(convidado);
  entradaEl.appendChild(login);

  document.body.appendChild(entradaEl);
  atualizarEntrada();
}
try { montarEntrada(); } catch (e) {}
