# Flechas do Amanhecer & Party Games

Plataforma leve de jogos 100% em HTML5/JS, jogável direto no navegador (PC ou celular) e **offline** após a primeira visita (PWA com Service Worker).

**Versão atual: v26.3 (mescla)** — base **v26.2** do Git (lava orgânica, labirinto destrutível, 100 skills com Nv2/Nv3, Grimório, mutadores, equipamentos, bandeiras oficiais, fontes/sprites/SFX CC0) mesclada com o trabalho local paralelo v18.9–v18.40: **Party completo jogo a jogo** (respostas escondidas, voto/dedos/turno/eliminação/buzzer/blefe, quarteto esconde-e-passa, Sombra, Ito com vidas, Não Pode com 5 proibidas), **sala ao vivo ligada** no servidor de salas (com trava de servidor), **sons reais de arco CC0**, **P0 save/boot sanitizado**, **pseudo-isométrico pacote 2** (POIs com volume na fila de profundidade), precache tolerante e cache de lava/muros por célula. Pool de skills duplicado dos lotes locais foi descartado em favor do catálogo do Git.

## Jogos incluídos

### 1. Flechas do Amanhecer (`index.html`)
Sobreviva a noites de **12 minutos** defendendo a Árvore-Mãe, sozinho ou em Coop local de 2 arqueiros:
- **100 skills personalizadas de ataque** (`6` famílias equilibradas: Trajetória, Elemental, Campo, Orbe, Defesa, Suporte) com arquétipos reais no Canvas, síntese de som procedural, sinergias por etiqueta, evolução Nv 1/2/3 e **Grimório das 100 Skills** com filtros no menu.
- **Aleatoriedade viva a cada partida:** mão da noite de até 12 skills sorteada livremente das 100 (equilibrada entre todas as famílias), **10 Mutadores Aleatórios da Noite**, **Ressonâncias**, **agenda aleatória de chefes intermediários**, **6 Afixos Aleatórios de Chefes**, **4 novos inimigos** (Esqueleto arqueiro, Golem que divide em 2 mini-golems, Assassino com dash e Necromante invocador) e baús com descoberta/troca de skills surpresa.
- **Partidas infinitas de 12 minutos:** cada vitória avança o nível da Noite da campanha sem teto (vida, dano, chefes, modificadores procedurais e ouro crescem continuamente); cada jogada (mesmo perdendo) acumula **Maestria permanente** e ouro para evoluir a **Vila sem teto** (7 melhorias permanentes).
- **4 Capítulos + Noites Eternas + Desafio Diário + Coop 2 Arqueiros.**
- **8 elementos, 31 mutações, 52 combinações, relíquias, biomas procedurais e construções da Árvore-Mãe.**
- **Controles:**
  - **PC:** `WASD`/setas para mover, `Espaço` para rolar, segurar clique para tiro carregado, `Q`/`E`/`R`/`V` para skills, `F` para frasco, `Esc`/`P` para pausar.
  - **Celular:** arraste o dedo para mover (joystick invisível), 3 frascos rápidos estilo PoE (Ímã/Ataque/Vida), barra de skills em 2 linhas no retrato e 2 colunas na paisagem.

### 2. Party Games (`party.html`)
**48 jogos sociais** para jogar em grupo no celular ou em roda, **todos com 105 cartas/temas/sons/melodias/bandeiras**:
- Salas com código e **QR Code gerado 100% offline** (SVG local, sem API externa).
- Ritmo global da sala (`Rápido`, `Normal`, `Longo`, `Sem pressa`) respeitando o tempo natural de cada jogo.
- Módulos interativos dedicados: **105 bandeiras reais em SVG** com dica de continente, **Filme em Pistas** com resposta oculta, **Adivinhe o Número** com palpite maior/menor, **Verdade ou Desafio** com escolha prévia, **Jogo do Ritmo** com percussão WebAudio real, **Telefone Sem Fio** passa-e-joga com quadro, **Artista Falso** com quadro de desenho coletivo por turno, **Contagem Coletiva** com contador + atropelo, **Quem Sou Eu?** modo testa, **Desenha e Adivinha** com esconder palavra, **Eu Nunca** com botão *Nunca fiz*, passa-e-joga secreto, Forca com teclado, Adedanha com correção, Quiz com resposta oculta e gerador WebAudio para **Estátua Musical (105)**, **Adivinhe o Som (105)** e **Qual é a Música? (105)**.

### 3. Hub (`jogos.html`)
Vitrine única em modo retrato para alternar entre **Flechas do Amanhecer** e **Party Games**.

## Como rodar e testar localmente

1. Abra `index.html`, `party.html` ou `jogos.html` em qualquer servidor estático ou direto no navegador.
2. Para rodar a suíte de verificação automatizada:
   ```powershell
   node testes.js
   node testes/verificar.js && node testes/teste-party.js
   ```
   (`testes/teste-jogo.js` roda 88 cenários simulados e leva cerca de 1 minuto.)

## Créditos
- Ícones de UI: [game-icons.net](https://game-icons.net) (CC BY 3.0) — detalhes em [`CREDITOS-ICONES.md`](CREDITOS-ICONES.md).
- Sons reais de arco/voo/impacto CC0 — detalhes em [`CREDITOS-SONS.md`](CREDITOS-SONS.md).
- Offline: tudo precacheado exceto trilha musical e bandeiras oficiais, que entram no cache no primeiro uso (com fallback procedural/desenhado).
