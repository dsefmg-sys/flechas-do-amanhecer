# AGENTS.md — Flechas do Amanhecer & Party Games

Fonte única de instruções para IA neste repo. `CLAUDE.md` e `GEMINI.md` só apontam para cá.

## O produto

- Plataforma de jogos 100% HTML5/JS puro, sem build e sem framework, jogável no
  navegador (PC e celular) e offline após a primeira visita (PWA + Service Worker).
- `index.html` — Flechas do Amanhecer: defesa da Árvore-Mãe em noites de 12 min,
  solo ou coop local de 2 arqueiros, 100 skills, mutadores, chefes e Vila.
- `party.html` — Party Games: 48 jogos sociais para grupo no celular ou em roda,
  com salas por código/QR e modo online ao vivo.
- `jogos.html` — Hub/vitrine para alternar entre os dois jogos.
- Repo público: tudo que entra aqui fica visível para qualquer pessoa.

## Estrutura (raiz, sem pastas de código)

- Lógica do Flechas em arquivos `.js` soltos na raiz (`skills.js`, `mundo.js`,
  `campo.js`, `efeitos.js`, `builds.js`, `combinacoes.js`, `mutadores.js` etc.).
- Party: `party.html` + `party-online.js` (cliente da sala ao vivo),
  `party-online-jogos.js`, `party-modulos.js`, `party-guia.js`, `capas-party.js`.
- `estilo.css` / `ui.css`, `icones-ui.svg`, `manifest.json`, `manifest-party.json`,
  `sw.js` (precache offline), `assets/`, créditos em `CREDITOS-*.md`.
- Arquivos grandes (`index.html`, `party.html`, `bandeiras-oficiais.js`): edite
  cirúrgico, nunca reescreva o arquivo inteiro.

## Como rodar e testar

- Rodar: abrir `index.html`, `party.html` ou `jogos.html` num servidor estático
  qualquer (ex.: `npx serve .`) ou direto no navegador.
- Testar (obrigatório antes de entregar): `node testes.js`
  - Suíte automatizada na raiz; cobre sintaxe, ícones, Service Worker e regras.
  - Não existe pasta `testes/` versionada hoje — não invente comandos dela.
- Mudou arquivo servido? Confira se `sw.js` precacheia e se a versão do cache
  precisa subir, senão o jogador fica com a versão velha offline.

## Contrato party ↔ flechas (não quebrar)

- O cliente Party deste repo (`party-online.js`, `party.html`) consome o backend
  do repo `party-salas`: Cloudflare Worker + Durable Object (SQLite), via
  WebSocket em `/sala/CODIGO/ws` e HTTP em `/novo-codigo` e `/sala/CODIGO/info`.
- Mudança de protocolo (mensagem, campo, limite, código de sala, segredo, voto,
  relógio, placar) exige atualizar os DOIS lados — cliente aqui e servidor no
  `party-salas` — e testar a sala ao vivo com 2 jogadores antes de entregar.
- Segredo de um jogador nunca pode aparecer para outro; voto só abre no fim.
- Constantes espelhadas (alfabeto/tamanho do código, cortes de nome) mudam juntas.

## Regras da casa

- Escopo explícito antes de editar: confirme o que vai mudar e não amplie sozinho.
- Branch + PR sempre; nunca commitar direto na `main`. Merge só com OK do dono.
- Deploy/publicação só com OK do dono. Nada de publicar "para testar".
- Zero emoji em botão de interface (use `icones-ui.svg`).
- Nunca commitar segredo, token, chave nem e-mail pessoal — repo é público.
- Orçamento de GitHub Actions: US$ 0. Não crie workflow que gere custo.
- pt-BR direto em commits, PRs, comentários e textos do jogo.
- Commits mantêm o versionamento da casa: `vX.Y: descrição curta em pt-BR`
  (ex.: `v27.3: ...`). Ao subir versão, atualize README e versão exibida no menu.
- Arquivo novo de instrução para IA: não. Regra nova entra neste `AGENTS.md`.

## Checklist antes de terminar

- [ ] `node testes.js` verde (colar o resultado no PR).
- [ ] Diff conferido inteiro, sem arquivo estranho ao escopo.
- [ ] Se tocou protocolo Party: lado `party-salas` atualizado e sala testada.
- [ ] Se tocou arquivo servido: `sw.js`/cache conferidos.
- [ ] PR preenchido com o template (o que mudou / por quê / como testei / risco).
