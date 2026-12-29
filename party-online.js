// party-online.js — cliente da sala Party ao vivo (v15.5).
// Fica adormecido enquanto SERVIDOR_PARTY estiver vazio: o Party segue no
// modo semente (cartas iguais pelo código, sem servidor). Quando o Worker
// de servidor-salas/ for publicado, basta colar a URL aqui (ou abrir o
// Party com ?servidor=https://... uma vez — fica salva no aparelho).
// Presença, pronto, anfitrião e início de jogo passam a ser ao vivo;
// se a conexão cair, reconecta sozinho com a mesma cadeira (id+token).
(function () {
  'use strict';
  var SERVIDOR_PARTY = 'https://party-salas.dsefmg.workers.dev'; // v26.3 mescla: sala ao vivo ligada (Worker no ar)

  function urlValidaServidor(raw) {
    if (!raw) return '';
    try {
      var u = new URL(raw);
      if (u.protocol === 'https:' && /(^|\.)workers\.dev$/.test(u.hostname)) return u.origin; // trava v26.3: token so para o nosso Worker
      if (u.protocol === 'http:' && (u.hostname === 'localhost' || u.hostname === '127.0.0.1')) return u.origin + u.pathname.replace(/\/+$/, '');
    } catch (e) {}
    return '';
  }
  function urlServidor() {
    try {
      var q = new URLSearchParams(location.search).get('servidor');
      if (q === 'off' || q === 'limpar') { localStorage.removeItem('partyServidorUrl'); return SERVIDOR_PARTY; }
      var qOk = urlValidaServidor(q);
      if (qOk) localStorage.setItem('partyServidorUrl', qOk);
      return (qOk || urlValidaServidor(localStorage.getItem('partyServidorUrl')) || SERVIDOR_PARTY || '').trim();
    } catch (e) { return SERVIDOR_PARTY; }
  }
  function urlWs(base, codigo) {
    var u;
    try { u = new URL(base); } catch (e) { return null; }
    if (u.protocol === 'https:') u.protocol = 'wss:';
    else if (u.protocol === 'http:') u.protocol = 'ws:';
    if (u.protocol !== 'wss:' && u.protocol !== 'ws:') return null;
    u.pathname = u.pathname.replace(/\/+$/, '') + '/sala/' + codigo + '/ws';
    u.search = ''; u.hash = '';
    return u.toString();
  }
  function aleatorio(n) {
    var bytes = new Uint8Array(n);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(bytes);
    else for (var i = 0; i < n; i++) bytes[i] = Math.floor(Math.random() * 256);
    return Array.from(bytes, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }
  function identidade() {
    try {
      var id = localStorage.getItem('partyJogadorId');
      var token = localStorage.getItem('partyJogadorToken');
      if (!id || !token || token.length < 16) {
        id = 'j-' + aleatorio(8); token = aleatorio(24);
        localStorage.setItem('partyJogadorId', id);
        localStorage.setItem('partyJogadorToken', token);
      }
      return { playerId: id, token: token };
    } catch (e) { return { playerId: 'j-' + aleatorio(8), token: aleatorio(24) }; }
  }

  var ws = null, codigoAtual = '', opcoes = {}, tentativa = 0;
  var timerReconectar = null, timerPing = null, fechamentoPedido = false;
  var estado = 'desligado'; // desligado|conectando|online|reconectando
  var ultimoSnapshot = null;

  function avisarStatus() { if (opcoes.onStatus) opcoes.onStatus(estado, ultimoSnapshot); }
  function pararTimers() {
    if (timerReconectar) clearTimeout(timerReconectar);
    if (timerPing) clearInterval(timerPing);
    timerReconectar = timerPing = null;
  }
  function enviar(obj) {
    if (ws && ws.readyState === 1) { ws.send(JSON.stringify(obj)); return true; }
    return false;
  }
  function conectar(codigo, opts) {
    opcoes = opts || {};
    var destino = urlWs(urlServidor(), codigo);
    if (!destino || typeof WebSocket === 'undefined') {
      estado = 'desligado'; ultimoSnapshot = null; avisarStatus();
      return false; // sem servidor: modo semente continua valendo
    }
    if (codigoAtual === codigo && ws && ws.readyState <= 1) return true;
    desconectar(false);
    codigoAtual = codigo; fechamentoPedido = false; tentativa = 0;
    abrir(destino);
    return true;
  }
  function abrir(destino) {
    estado = tentativa ? 'reconectando' : 'conectando'; avisarStatus();
    var eu = identidade();
    try { ws = new WebSocket(destino); } catch (e) { agendarReconectar(destino); return; }
    ws.onopen = function () {
      enviar({ tipo: 'entrar', playerId: eu.playerId, token: eu.token,
        nome: opcoes.nome || 'Jogador', avatar: opcoes.avatar || 'party' });
      if (timerPing) clearInterval(timerPing);
      timerPing = setInterval(function () { if (ws && ws.readyState === 1) ws.send('ping'); }, 25000);
    };
    ws.onmessage = function (ev) {
      if (ev.data === 'pong') return;
      var msg; try { msg = JSON.parse(ev.data); } catch (e) { return; }
      if (msg.tipo === 'bem_vindo') {
        estado = 'online'; tentativa = 0; avisarStatus();
        enviar({ tipo: 'sincronizar' });
        if (opcoes.pronto) enviar({ tipo: 'pronto', pronto: true });
      } else if (msg.tipo === 'snapshot') {
        ultimoSnapshot = msg; estado = 'online'; avisarStatus();
        if (opcoes.onSnapshot) opcoes.onSnapshot(msg);
      } else if (msg.tipo === 'evento') {
        if (opcoes.onEvento) opcoes.onEvento(msg);
        enviar({ tipo: 'sincronizar' }); // snapshot traz o estado completo
      } else if (msg.tipo === 'erro' && opcoes.onErro) opcoes.onErro(msg);
    };
    ws.onclose = function () {
      if (timerPing) clearInterval(timerPing);
      if (!fechamentoPedido && codigoAtual) agendarReconectar(destino);
    };
    ws.onerror = function () { try { ws.close(); } catch (e) {} };
  }
  function agendarReconectar(destino) {
    tentativa++;
    if (tentativa > 6) {
      estado = 'offline'; avisarStatus();
      if (opcoes.onErro) opcoes.onErro({ mensagem: 'Servidor da sala indisponível — continuando no modo local por código.' });
      return;
    }
    estado = 'reconectando'; avisarStatus();
    var espera = Math.min(15000, 1000 * Math.pow(2, tentativa - 1));
    timerReconectar = setTimeout(function () { if (!fechamentoPedido) abrir(destino); }, espera);
  }
  function desconectar(definitivo) {
    fechamentoPedido = true; pararTimers();
    if (ws) {
      if (definitivo) enviar({ tipo: 'sair' });
      try { ws.close(); } catch (e) {}
      ws = null;
    }
    codigoAtual = ''; ultimoSnapshot = null; estado = 'desligado';
  }

  window.PartyOnline = {
    conectar: conectar,
    desconectar: desconectar,
    enviar: enviar,
    definirPronto: function (pronto) { return enviar({ tipo: 'pronto', pronto: !!pronto }); },
    iniciarJogo: function (jogoId) { return enviar({ tipo: 'iniciar_jogo', jogoId: jogoId }); },
    abrirVotacao: function (pergunta, opcoes, prazoSeg) { return enviar({ tipo: 'abrir_votacao', pergunta: pergunta, opcoes: opcoes, prazoSeg: prazoSeg || 60 }); },
    votar: function (votacaoId, opcaoId) { return enviar({ tipo: 'votar', votacaoId: votacaoId, opcaoId: opcaoId }); },
    fecharVotacao: function () { return enviar({ tipo: 'fechar_votacao' }); },
    revelarSegredos: function () { return enviar({ tipo: 'revelar_segredos' }); },
    pontuar: function (jogadorId, delta, motivo) { return enviar({ tipo: 'pontuar', jogadorId: jogadorId, delta: delta, motivo: motivo || '' }); },
    pontuarTime: function (time, delta, motivo) { return enviar({ tipo: 'pontuar', time: time, delta: delta, motivo: motivo || '' }); },
    definirTurno: function (jogadorId) { return enviar({ tipo: 'definir_turno', jogadorId: jogadorId }); },
    avancarTurno: function () { return enviar({ tipo: 'avancar_turno' }); },
    estado: function () { return estado; },
    snapshot: function () { return ultimoSnapshot; },
    temServidor: function () { return !!urlWs(urlServidor(), 'ABCDE'); },
    limparServidor: function () { try { localStorage.removeItem('partyServidorUrl'); } catch (e) {} desconectar(false); }
  };
})();
