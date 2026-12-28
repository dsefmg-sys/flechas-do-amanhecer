# Flechas do Amanhecer & Party Games

Plataforma leve de jogos 100% em HTML5/JS, jogável direto no navegador (PC ou celular) e **offline** após a primeira visita (PWA com Service Worker).

**Versão atual: v19.0** — Noites infinitas de 12 minutos com progressão permanente, 48 Party Games com 105 cartas cada e QR Code offline.

## Jogos incluídos

### 1. Flechas do Amanhecer (`index.html`)
Sobreviva a noites de **12 minutos** defendendo a Árvore-Mãe, sozinho ou em Coop local de 2 arqueiros:
- **Partidas infinitas de 12 minutos:** cada vitória avança o nível da Noite da campanha sem teto (vida, dano, chefes, modificadores procedurais e ouro crescem continuamente); cada jogada (mesmo perdendo) acumula **Maestria permanente** e ouro para evoluir a **Vila sem teto** (7 melhorias permanentes).
- **4 Capítulos + Noites Eternas + Desafio Diário + Coop 2 Arqueiros.**
- **21 skills liga/desliga** (mão de até 12 por noite, até 4 ligadas ao mesmo tempo, sinergias por par/etiqueta e evolução até Nv 3).
- **8 elementos, 31 mutações, 52 combinações, 6 armas de mão, relíquias, biomas procedurais, construções da Árvore-Mãe e lobo Fang.**
- **Controles:**
  - **PC:** `WASD`/setas para mover, `Espaço` para rolar, segurar clique para tiro carregado, `Q`/`E`/`R` para skills, `T` para trocar arma de mão, `F` para frasco.
  - **Celular:** arraste o dedo para mover (joystick invisível), botões de **Rolar** e **Trocar Arma** no canto inferior esquerdo, barra de skills em 2 linhas no retrato e 2 colunas na paisagem.

### 2. Party Games (`party.html`)
**48 jogos sociais** para jogar em grupo no celular ou em roda, **todos com 105 cartas/temas/sons/melodias**:
- Salas com código e **QR Code gerado 100% offline** (SVG local, sem API externa).
- Ritmo global da sala (`Rápido`, `Normal`, `Longo`, `Sem pressa`) respeitando o tempo natural de cada jogo.
- Módulos interativos integrados: passa-e-joga secreto, Forca com teclado, Adedanha com correção, quadro de desenho, Quiz com resposta oculta e gerador WebAudio para **Estátua Musical (105 ritmos×poses)**, **Adivinhe o Som (105 sons + dica)** e **Qual é a Música? (105 melodias + dica)**.

### 3. Hub (`jogos.html`)
Vitrine única em modo retrato para alternar entre **Flechas do Amanhecer** e **Party Games**.

## Como rodar e testar localmente

1. Abra `index.html`, `party.html` ou `jogos.html` em qualquer servidor estático ou direto no navegador.
2. Para rodar a suíte de verificação automatizada:
   ```powershell
   node testes.js
   ```

## Créditos
- Ícones de UI: [game-icons.net](https://game-icons.net) (CC BY 3.0) — detalhes em [`CREDITOS-ICONES.md`](CREDITOS-ICONES.md).
