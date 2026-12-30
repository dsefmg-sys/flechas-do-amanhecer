// party-online.js — cliente completo da sala Party ao vivo (v27.0).
// Conecta ao Worker https://party-salas.dsefmg.workers.dev (Cloudflare Durable Objects).
// Recursos ativos ao vivo:
// - presença, pronto, anfitrião, reconexão com cadeira fixa (playerId+token)
// - times (azul/vermelho) e placar individual/de times
// - estadoPublico sincronizado em tempo real (definir_estado patch)
// - segredos isolados por jogador no servidor (definir_segredos / revelar_segredos)
// - votação secreta real com apuração (abrir_votacao / votar / fechar_votacao)
// - relógio sincronizado com offset do servidor (relogio iniciar/pausar/parar)
// - turnos (definir_turno / avancar_turno) e ciclo (iniciar_jogo / encerrar_jogo / voltar_lobby)
(function () {
  'use strict';
  var SERVIDOR_PARTY = 'https://party-salas.dsefmg.workers.dev';

  function urlValidaServidor(raw) {
    if (!raw) return '';
    try {
      var u = new URL(raw);
      if (u.protocol === 'https:' && /(^|\.)workers\.dev$/.test(u.hostname)) return u.origin;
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
  var estado = 'desligado'; // desligado|conectando|online|reconectando|offline
  var ultimoSnapshot = null, offsetServidorMs = 0, meuId = '';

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
      return false;
    }
    if (codigoAtual === codigo && ws && ws.readyState <= 1) return true;
    desconectar(false);
    codigoAtual = codigo; fechamentoPedido = false; tentativa = 0;
    abrir(destino);
    return true;
  }
  function atualizarOffset(servidorAgora) {
    if (typeof servidorAgora === 'number' && Number.isFinite(servidorAgora)) {
      offsetServidorMs = servidorAgora - Date.now();
    }
  }
  function abrir(destino) {
    estado = tentativa ? 'reconectando' : 'conectando'; avisarStatus();
    var eu = identidade(); meuId = eu.playerId;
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
      if (msg.servidorAgora) atualizarOffset(msg.servidorAgora);
      if (msg.tipo === 'bem_vindo') {
        meuId = msg.meuId || meuId;
        estado = 'online'; tentativa = 0; avisarStatus();
        enviar({ tipo: 'sincronizar' });
        if (opcoes.pronto) enviar({ tipo: 'pronto', pronto: true });
      } else if (msg.tipo === 'snapshot') {
        ultimoSnapshot = msg; estado = 'online'; avisarStatus();
        if (opcoes.onSnapshot) opcoes.onSnapshot(msg);
      } else if (msg.tipo === 'evento') {
        if (opcoes.onEvento) opcoes.onEvento(msg);
        enviar({ tipo: 'sincronizar' });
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
  function restanteRelogioSeg(rel) {
    if (!rel) return null;
    if (rel.pausado) return Math.max(0, Math.ceil((rel.restanteMs || 0) / 1000));
    if (typeof rel.terminaEm === 'number') {
      return Math.max(0, Math.ceil((rel.terminaEm - (Date.now() + offsetServidorMs)) / 1000));
    }
    return null;
  }

  window.PartyOnline = {
    conectar: conectar,
    desconectar: desconectar,
    enviar: enviar,
    sincronizar: function () { return enviar({ tipo: 'sincronizar' }); },
    definirPronto: function (pronto) { return enviar({ tipo: 'pronto', pronto: !!pronto }); },
    definirTime: function (time) { return enviar({ tipo: 'definir_time', time: time === 'vermelho' ? 'vermelho' : 'azul' }); },
    iniciarJogo: function (jogoId) { return enviar({ tipo: 'iniciar_jogo', jogoId: jogoId }); },
    encerrarJogo: function () { return enviar({ tipo: 'encerrar_jogo' }); },
    voltarLobby: function () { return enviar({ tipo: 'voltar_lobby' }); },
    definirEstado: function (patch) { return enviar({ tipo: 'definir_estado', patch: patch || {} }); },
    definirSegredos: function (segredos) { return enviar({ tipo: 'definir_segredos', segredos: segredos || {} }); },
    revelarSegredos: function () { return enviar({ tipo: 'revelar_segredos' }); },
    iniciarRelogio: function (segundos, rotulo) {
      var s = Math.max(1, Math.min(3600, Math.round(Number(segundos) || 30)));
      return enviar({ tipo: 'relogio', acao: 'iniciar', segundos: s, rotulo: String(rotulo || '') });
    },
    pausarRelogio: function () { return enviar({ tipo: 'relogio', acao: 'pausar' }); },
    pararRelogio: function () { return enviar({ tipo: 'relogio', acao: 'parar' }); },
    abrirVotacao: function (pergunta, opcoesVoto, prazoSeg) {
      return enviar({ tipo: 'abrir_votacao', pergunta: String(pergunta || ''), opcoes: opcoesVoto || [], prazoSeg: prazoSeg || 60 });
    },
    votar: function (votacaoId, opcaoId) { return enviar({ tipo: 'votar', votacaoId: votacaoId, opcaoId: opcaoId }); },
    fecharVotacao: function () { return enviar({ tipo: 'fechar_votacao' }); },
    pontuar: function (jogadorId, delta, motivo) { return enviar({ tipo: 'pontuar', jogadorId: jogadorId, delta: Number(delta) || 0, motivo: motivo || '' }); },
    pontuarTime: function (time, delta, motivo) { return enviar({ tipo: 'pontuar', time: time, delta: Number(delta) || 0, motivo: motivo || '' }); },
    definirTurno: function (jogadorId) { return enviar({ tipo: 'definir_turno', jogadorId: jogadorId }); },
    avancarTurno: function () { return enviar({ tipo: 'avancar_turno' }); },
    agoraServidor: function () { return Date.now() + offsetServidorMs; },
    restanteRelogioSeg: restanteRelogioSeg,
    meuId: function () { return meuId || identidade().playerId; },
    estado: function () { return estado; },
    snapshot: function () { return ultimoSnapshot; },
    onlineAtivo: function () { return estado === 'online' && !!ultimoSnapshot; },
    temServidor: function () { return !!urlWs(urlServidor(), 'ABCDE'); },
    limparServidor: function () { try { localStorage.removeItem('partyServidorUrl'); } catch (e) {} desconectar(false); }
  };
})();
