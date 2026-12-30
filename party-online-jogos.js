// party-online-jogos.js — v27.0: 5 novos jogos 100% online + motor de segredos e votação real
// Substituem jogos que dependiam de papel/tela única/contato físico presencial:
// - desenha  -> charadas (105 charadas e enigmas com resposta oculta)
// - telefone -> dilema (105 dilemas A vs B com votação secreta em cada celular)
// - olhares  -> topcinco (105 perguntas de chute/estimativa com resposta oculta)
// - espelho  -> veredicto (105 casos absurdos com votação CULPADO vs INOCENTE)
// - pose     -> melhorresposta (105 frases incompletas com votação ao vivo nos amigos)
'use strict';

const ITENS_CHARADAS = [
  'O que é, o que é: quanto mais se tira, maior fica? — Um buraco',
  'O que é, o que é: tem dentes, mas não come? — Um pente',
  'O que é, o que é: corre o mundo inteiro e nunca sai do canto? — Um selo postal',
  'O que é, o que é: cai em pé e corre deitado? — A chuva',
  'O que é, o que é: tem cabeça, tem dente, tem barba, mas não é bicho nem gente? — O alho',
  'O que é, o que é: passa na água e não se molha? — A sombra',
  'O que é, o que é: quanto mais seco, mais molhado fica? — A toalha',
  'O que é, o que é: tem olhos, mas não vê? — A agulha (ou o coco)',
  'O que é, o que é: nasceu grande e morre pequeno? — A vela (ou o lápis)',
  'O que é, o que é: tem asa, mas não voa; tem bico, mas não bica? — O bule',
  'O que é, o que é: anda com os pés na cabeça? — O piolho',
  'O que é, o que é: quanto mais você apaga, menos fica no papel? — O grafite',
  'O que é, o que é: tem pescoço, mas não tem cabeça? — A garrafa',
  'O que é, o que é: enche a casa, mas não enche a mão? — Um botão',
  'O que é, o que é: tem quatro pernas, mas não anda? — A mesa',
  'O que é, o que é: está sempre chegando, mas nunca chega? — O amanhã',
  'O que é, o que é: quanto mais liso, mais perigoso? — O gelo',
  'O que é, o que é: não tem boca, mas fala; não tem ouvido, mas escuta? — O telefone',
  'O que é, o que é: quebra só de falar o nome? — O silêncio',
  'O que é, o que é: tem chaves, mas não abre portas? — O piano',
  'O que é, o que é: todo mundo tem, mas ninguém pode perder? — A sombra',
  'O que é, o que é: é feito para andar, mas não anda? — A rua',
  'O que é, o que é: quanto mais escuro, mais você vê? — As estrelas',
  'O que é, o que é: tem capa, mas não é herói; tem folhas, mas não é árvore? — O livro',
  'O que é, o que é: sobe quando a chuva desce? — O guarda-chuva',
  'O que é, o que é: tem cama, mas nunca dorme? — O rio',
  'O que é, o que é: entra na água, mas nunca se afoga? — O gelo',
  'O que é, o que é: tem boca enorme, mas não fala nada? — O forno',
  'O que é, o que é: tem braços e pernas, mas não tem cérebro? — A cadeira de braço',
  'O que é, o que é: vive na praia e vira de costas pro sol? — O caranguejo',
  'O que é, o que é: quanto mais quente, mais fresco? — O pão',
  'O que é, o que é: tem casca, mas não é fruta; tem clara, mas não é dia? — O ovo',
  'O que é, o que é: vai e volta sem sair do lugar? — A porta',
  'O que é, o que é: tem ponteiros, mas não costura? — O relógio',
  'O que é, o que é: quanto mais você corta, mais comprida fica? — A estrada',
  'O que é, o que é: só anda para frente se você empurrar? — O carrinho de compras',
  'O que é, o que é: tem rabo de porco, mas não é porco? — A tomada (ou o parafuso)',
  'O que é, o que é: dá muitas voltas, mas nunca sai do lugar? — A chave na fechadura',
  'O que é, o que é: é seu, mas os outros usam mais que você? — O seu nome',
  'O que é, o que é: tem rabo, mas não abana; tem língua, mas não lambe? — O sapato',
  'O que é, o que é: pula e se veste de noiva? — A pipoca',
  'O que é, o que é: quanto maior o peso, mais leve o bolso? — A conta',
  'O que é, o que é: tem coroa e escamas, mas não é rei nem peixe? — O abacaxi',
  'O que é, o que é: tem mil agulhas, mas não costura? — O porco-espinho',
  'O que é, o que é: vira de cabeça para baixo para ficar cheio? — O chapéu',
  'O que é, o que é: mora no céu, mas aparece na poça? — A lua',
  'O que é, o que é: quanto mais você tira dela, mais vazia fica? — A geladeira',
  'O que é, o que é: entra na sala sem bater? — O vento',
  'O que é, o que é: tem dedo, mas não tem osso nem unha? — A luva',
  'O que é, o que é: tem orelha, mas não escuta? — A xícara',
  'O que é, o que é: tem rosto, mas não tem expressão? — A moeda',
  'O que é, o que é: dorme em pé e acorda deitado? — A árvore derrubada',
  'O que é, o que é: quanto mais se lava, mais suja fica? — A água',
  'O que é, o que é: tem pena, mas não é pássaro? — O travesseiro',
  'O que é, o que é: tem vidro, mas não é janela; tem imagem, mas não é quadro? — O espelho',
  'O que é, o que é: faz barulho quando nasce e fica muda quando cresce? — A bolha',
  'O que é, o que é: quanto mais longe está, mais perto parece? — O horizonte',
  'O que é, o que é: é invisível, mas balança as árvores? — O vento',
  'O que é, o que é: nunca pergunta, mas é sempre respondido? — O telefone',
  'O que é, o que é: tem duas asas, mas só voa quando alguém empurra? — O avião de papel',
  'O que é, o que é: vive no fundo do mar e ilumina a mesa? — A lâmpada de sal',
  'O que é, o que é: tem quatro rodas e uma barriga de ferro? — O carro',
  'O que é, o que é: quanto mais frio fica, mais gente gosta dele no copo? — O gelo',
  'O que é, o que é: nasce no mar e morre na panela? — O sal',
  'O que é, o que é: tem um olho só e não enxerga nada? — A fechadura',
  'O que é, o que é: abre quando está de dia e fecha quando chove? — O teto solar',
  'O que é, o que é: fala todas as línguas sem nunca estudar? — O eco',
  'O que é, o que é: anda sem pernas e chora sem olhos? — A nuvem',
  'O que é, o que é: come tudo o que vê, menos água? — O fogo',
  'O que é, o que é: tem cidade, mas não tem casa; tem rio, mas não tem água? — O mapa',
  'O que é, o que é: tem cinco dedos, mas não é mão? — O pé',
  'O que é, o que é: quanto mais você divide, mais você tem? — O sorriso',
  'O que é, o que é: só funciona quando é quebrado? — O recorde',
  'O que é, o que é: não tem pernas, mas pula no sofá? — A mola',
  'O que é, o que é: fica no meio do começo e no fim do tempo? — A letra O',
  'O que é, o que é: está no meio da rua? — A letra U',
  'O que é, o que é: passa a vida inteira rodando sem ficar tonto? — O pneu',
  'O que é, o que é: tem nariz, mas não cheira; tem asas, mas não bate? — O avião',
  'O que é, o que é: chora sem ter tristeza quando você corta? — A cebola',
  'O que é, o que é: é branco no campo, preto na mesa e vermelho no prato? — O café com leite',
  'O que é, o que é: quanto mais cheia, mais leve? — A bexiga com hélio',
  'O que é, o que é: tem barba, mas não faz a barba? — O milho',
  'O que é, o que é: tem pé, mas não tem sapato? — A alface',
  'O que é, o que é: nunca volta, mas sempre se perde? — O tempo',
  'O que é, o que é: guarda comida fria, mas aquece a cozinha por trás? — A geladeira',
  'O que é, o que é: tem janela, mas não tem vista? — O envelope com visor',
  'O que é, o que é: anda em cima da mesa com dentes de aço? — O garfo',
  'O que é, o que é: é pequeno como uma moeda, mas carrega um filme inteiro? — O pendrive',
  'O que é, o que é: acende sem fósforo e brilha sem sol? — A lanterna',
  'O que é, o que é: quanto mais você anda com ele, mais gasto fica? — O tênis',
  'O que é, o que é: tem bico fino e bebe tinta? — A caneta',
  'O que é, o que é: gira sem parar e só serve quando faz vento? — O ventilador',
  'O que é, o que é: tem botões, mas não é camisa? — O controle remoto',
  'O que é, o que é: parece neve, mas é doce e derrete na boca? — O algodão-doce',
  'O que é, o que é: toca sem ter mãos e canta sem ter boca? — O rádio',
  'O que é, o que é: tem uma perna só e protege da chuva? — O cogumelo',
  'O que é, o que é: mora dentro do bolso e mostra o mundo? — O celular',
  'O que é, o que é: quanto mais você usa, mais cega fica? — A tesoura',
  'O que é, o que é: vive na parede e nunca cai no chão? — O relógio de parede',
  'O que é, o que é: faz careta igualzinho a você? — O reflexo',
  'O que é, o que é: dá luz ao dia e some à noite? — O sol',
  'O que é, o que é: tem folha, mas não dá sombra? — O caderno',
  'O que é, o que é: entra seco no forno e sai crocante? — O biscoito',
  'O que é, o que é: tem rabo de rato, mas liga na parede? — O mouse com fio',
  'O que é, o que é: começa com E, termina com E e tem só uma carta dentro? — O envelope'
];

const ITENS_DILEMA = [
  'Nunca mais comer pizza | Nunca mais comer chocolate',
  'Ficar invisível por 1h por dia | Ler mentes por 10 min por dia',
  'Só falar cantando por 1 mês | Só andar pulando por 1 mês',
  'Acordar sempre às 5h da manhã | Só conseguir dormir às 4h da manhã',
  'Viver sem internet por 1 ano | Viver sem música por 1 ano',
  'Ter um dragão pequeno de estimação | Ter um robô faxineiro',
  'Voltar 10 anos no passado com a memória | Avançar 10 anos no futuro e espiar',
  'Nunca mais sentir frio | Nunca mais sentir calor',
  'Falar todos os idiomas do mundo | Falar com todos os animais',
  'Sempre chegar 30 min adiantado | Sempre chegar 10 min atrasado',
  'Comer arroz com feijão todo dia pra sempre | Só poder repetir a mesma comida 1x por mês',
  'Ter memória fotográfica | Esquecer todo spoiler quando quiser',
  'Morar na praia sem ar-condicionado | Morar na montanha sempre nevando',
  'Ganhar R$ 100 todo dia sem trabalhar | Ganhar R$ 1 milhão hoje e nunca mais ter salário',
  'Só ouvir áudio de 5 min no WhatsApp | Nunca mais poder mandar figurinhas',
  'Trocar de nome todo ano | Trocar de casa todo mês',
  'Ser famoso no Brasil inteiro sem paz | Ser rico totalmente anônimo',
  'Ter bateria infinita no celular | Ter Wi-Fi perfeito em qualquer lugar',
  'Viajar de avião de graça pra sempre | Comer em qualquer restaurante de graça pra sempre',
  'Falar sempre a verdade sem filtro | Nunca mais poder dizer "não"',
  'Ter um botão de pausar a vida | Ter um botão de desfazer os últimos 10 segundos',
  'Dormir 4 horas perfeitamente descansado | Comer qualquer coisa sem engordar',
  'Só assistir filmes de comédia | Só assistir filmes de suspense',
  'Ter voz de locutor de futebol | Ter voz de personagem de desenho',
  'Perder o celular por 1 semana | Perder a carteira sem dinheiro por 1 semana',
  'Viver dentro de um videogame | Viver dentro de um desenho animado',
  'Tomar banho gelado por 1 mês | Dormir sem travesseiro por 1 mês',
  'Ser ótimo em cozinhar | Ser ótimo em consertar qualquer coisa',
  'Sempre ter que dar tchau pro espelho | Sempre ter que bater palma ao entrar no banheiro',
  'Comer sorvete de alho | Beber suco de cebola',
  'Correr uma maratona amanhã | Fazer uma prova surpresa de matemática hoje',
  'Ter medo de borboletas | Ter medo de patos',
  'Trabalhar só 4 dias mas 10h por dia | Trabalhar 6 dias mas 4h por dia',
  'Sempre esquecer onde pôs a chave | Sempre esquecer o nome das pessoas',
  'Não poder usar elevador nunca | Não poder usar escada rolante nunca',
  'Ter um cachorro que fala fofocas | Ter um gato que dá conselhos financeiros',
  'Viajar pro espaço por 1 dia | Mergulhar no fundo do mar por 1 dia',
  'Usar meias molhadas por 1 hora | Usar sapato apertado por 1 hora',
  'Só usar roupas amarelas | Só usar roupas roxas',
  'Cantar mal no karaokê lotado | Dançar sem música na praça',
  'Escrever só com a mão não dominante | Ler livros só de trás pra frente',
  'Ter sempre cabelo perfeito | Ter sempre tênis limpinho',
  'Nunca mais pegar trânsito | Nunca mais pegar fila',
  'Rir alto em toda reunião séria | Soluçar sem parar em todo primeiro encontro',
  'Viver sem café pra sempre | Viver sem refrigerante pra sempre',
  'Ser campeão mundial de sinuca | Ser campeão mundial de Mario Kart',
  'Ter um jatinho mas sem piloto | Ter um barco mas morar no interior',
  'Fazer aniversário todo mês sem presentes | Fazer aniversário a cada 4 anos com festa gigante',
  'Só usar emoji de joia | Só responder em caixa alta',
  'Passar férias no deserto | Passar férias no Polo Norte',
  'Comer a sobremesa antes do almoço | Jantar café da manhã todo dia',
  'Descobrir a data do seu casamento | Descobrir quanto dinheiro você vai ter aos 60',
  'Ter o superpoder de voar a 10 km/h | Ter o superpoder de correr a 100 km/h',
  'Nunca mais precisar lavar louça | Nunca mais precisar dobrar roupa',
  'Ficar preso num elevador com seu chefe | Ficar preso no trânsito com seu ex',
  'Assistir sempre o mesmo filme 1x/semana | Nunca mais poder rever um filme favorito',
  'Falar em público para 10 mil pessoas | Falar ao vivo na TV por 1 minuto',
  'Ter visão noturna | Respirar debaixo d’água',
  'Perder o sabor do doce | Perder o sabor do salgado',
  'Esquecer a letra do parabéns | Errar o nome do aniversariante',
  'Viver num castelo antigo sem Wi-Fi | Viver num estúdio moderno de 18 m²',
  'Mandar print pro grupo errado | Dar curtida numa foto de 5 anos atrás',
  'Ter alergia a queijo | Ter alergia a pão',
  'Ouvir sua própria risada gravada por 1 hora | Ouvir despertador de celular por 1 hora',
  'Ganhar 1 milhão mas doar metade | Ganhar 400 mil só pra você',
  'Sempre errar o lado do fone | Sempre errar a senha na primeira tentativa',
  'Ser o mais engraçado da sala | Ser o mais inteligente da sala',
  'Comer sushi de banana | Comer pizza de feijoada',
  'Fazer trilha de 10 km sob sol | Ficar 6 horas em espera no aeroporto',
  'Só beber água gelada | Só beber água natural',
  'Ter 3 braços | Ter 4 olhos',
  'Acabar a série sem final | Tomar spoiler do final antes do ep 1',
  'Viver em 1990 sem smartphone | Viver em 2090 sem conhecer ninguém',
  'Ser ótimo em futebol | Ser ótimo em tocar violão',
  'Falar baixo demais sempre | Falar alto demais sempre',
  'Ter só 1 par de tênis incrível | Ter 20 pares de chinelo',
  'Nunca mais comer lanche de madrugada | Nunca mais dormir até tarde no domingo',
  'Achar R$ 50 na rua toda sexta | Nunca mais perder uma aposta pequena',
  'Desligar o despertador sem querer 1x/mês | Acordar 1h antes achando que atrasou',
  'Ser personagem principal de novela | Ser vilão estiloso de desenho',
  'Ter nariz de palhaço invisível que buzina | Ter soluço que sai como miado',
  'Morar perto de um parque de diversões | Morar perto de uma biblioteca gigante',
  'Comer tudo frio | Comer tudo sem sal',
  'Ser juiz de concurso de bolo | Ser juiz de concurso de piada ruim',
  'Jogar só jogos cooperativos | Jogar só jogos competitivos',
  'Esquecer a toalha no banho | Esquecer o celular fora de casa',
  'Só assistir série dublada | Só assistir série sem legenda',
  'Passar o Natal na praia | Passar o Carnaval na neve',
  'Ter um alarme que elogia | Ter um espelho que dá bom dia',
  'Ganhar medalha de prata olímpica | Ganhar um Oscar de melhor filme',
  'Mudar de país amanhã | Nunca mais sair do seu estado',
  'Falar rima em toda discussão | Terminar toda frase com "tipo assim"',
  'Comer pastel sem caldo de cana | Comer coxinha sem ketchup',
  'Ter sempre o melhor meme na ponta da língua | Ter sempre a melhor desculpa pronta',
  'Descobrir um planeta novo | Descobrir uma ilha deserta',
  'Viver 200 anos como pessoa normal | Viver 80 anos como gênio milionário',
  'Só usar computador sem mouse | Só usar celular com 1 mão',
  'Cozinhar pra 20 pessoas sozinho | Limpar a casa depois da festa sozinho',
  'Nunca mais precisar cortar o cabelo | Nunca mais precisar cortar as unhas',
  'Ter o carro mais rápido | Ter a casa mais bonita',
  'Ir a um show no meio da multidão | Ver o show inteiro em casa em 4K',
  'Ganhar desconto de 50% em livros | Ganhar desconto de 50% em viagens',
  'Fazer 1 viagem épica por ano | Fazer 10 viagens curtas por ano',
  'Acordar cantando toda segunda | Dormir rindo toda sexta',
  'Só jogar RPG com amigos | Só jogar Party Games com amigos'
];

const ITENS_TOPCINCO = [
  'Quantos estados tem o Brasil? (contando ou não o DF) — 26 estados + DF',
  'Em que ano o Brasil ganhou o pentacampeonato? — 2002',
  'Quantos ossos tem o corpo humano adulto? — 206',
  'Quantos minutos tem um dia inteiro? — 1440',
  'Quantas letras tem o alfabeto português oficial? — 26',
  'Qual a temperatura de ebulição da água em °C? — 100°C',
  'Quantos planetas existem no Sistema Solar? — 8',
  'Em que ano chegou a internet comercial ao Brasil? — 1995',
  'Quantos dentes permanentes tem um adulto normal? — 32',
  'Quantos quilômetros tem aproximadamente uma maratona? — 42 km',
  'Em que ano foi inaugurado o Cristo Redentor? — 1931',
  'Quantos segundos tem uma hora? — 3600',
  'Quantas cordas tem um violão clássico? — 6',
  'Quantos jogadores ficam em campo por time no futebol? — 11',
  'Quantos dias tem um ano bissexto? — 366',
  'Qual a altitude aproximada do Monte Everest? — 8848 metros',
  'Quantas teclas brancas e pretas tem um piano padrão? — 88',
  'Em que ano o homem pisou na Lua? — 1969',
  'Quantos fusos horários existem no Brasil? — 4',
  'Quantas cartas tem um baralho comum (sem coringas)? — 52',
  'Quantos corações tem um polvo? — 3',
  'Qual o comprimento aproximado da Muralha da China? — 21.000 km',
  'Em que ano foi lançada a primeira Copa do Mundo? — 1930',
  'Quantos minutos dura um tempo de futebol? — 45',
  'Quantas faces tem um cubo? — 6',
  'Quantas patas tem uma aranha? — 8',
  'Quantos litros de sangue tem um adulto em média? — 5 litros',
  'Em que ano o WhatsApp foi criado? — 2009',
  'Quantas cores tem oficialmente o arco-íris? — 7',
  'Quantos metros tem uma piscina olímpica? — 50 metros',
  'Qual a velocidade aproximada da luz em km/s? — 300.000 km/s',
  'Quantas casas tem um tabuleiro de xadrez? — 64',
  'Em que ano o Brasil foi descoberto pelos portugueses? — 1500',
  'Quantos signos tem o zodíaco tradicional? — 12',
  'Quantos episódios tinha aproximadamente a série Friends? — 236',
  'Qual o país com mais ilhas no mundo? — Suécia (mais de 260 mil)',
  'Quantos lados tem um octógono? — 8',
  'Quantos graus tem um círculo completo? — 360°',
  'Em que ano foi fundado o Google? — 1998',
  'Quantas vértebras tem uma girafa no pescoço? — 7 (igual aos humanos)',
  'Quantos anos tem um século? — 100',
  'Qual o DDD da cidade de São Paulo? — 11',
  'Quantos centímetros tem um metro? — 100',
  'Quantas peças tem um jogo de xadrez no início? — 32',
  'Em que ano foi lançado o primeiro iPhone? — 2007',
  'Quantos quilos pesa em média um elefante africano? — 6.000 kg',
  'Quantos pontos vale um arremesso do meio da quadra no basquete? — 3',
  'Quantos anos dura um mandato presidencial no Brasil? — 4',
  'Quantos zeros tem um bilhão? — 9',
  'Quantos estados têm os Estados Unidos? — 50',
  'Em que ano caiu o Muro de Berlim? — 1989',
  'Quantas horas dura a rotação completa da Terra? — 24 horas',
  'Quantos meses têm exatamente 30 dias? — 4 meses',
  'Qual o número atômico do oxigênio? — 8',
  'Quantas medalhas de ouro o Brasil já superou na história olímpica? — Mais de 40',
  'Quantos graus marca o congelamento da água em °C? — 0°C',
  'Quantos minutos dura uma partida oficial de futsal? — 40 minutos',
  'Quantas estrelas tem a bandeira do Brasil? — 27',
  'Em que ano o Pix começou a funcionar no Brasil? — 2020',
  'Quantos quilogramas tem uma tonelada? — 1000',
  'Quantas patas tem um inseto? — 6',
  'Quantas semanas tem aproximadamente um ano? — 52',
  'Quantos países existem aproximadamente no mundo? — 195',
  'Quantos jogadores jogam por time no vôlei em quadra? — 6',
  'Quantos dias a Lua leva pra dar uma volta completa na Terra? — Cerca de 27 dias',
  'Quantos caracteres cabiam no primeiro Twitter? — 140',
  'Qual a população aproximada do Brasil? — 210 milhões',
  'Quantos litros cabem em um metro cúbico? — 1000',
  'Quantos centímetros tem uma polegada? — 2,54 cm',
  'Em que ano começou o Plano Real? — 1994',
  'Quantos anéis tem o símbolo olímpico? — 5',
  'Quantos dados vem num banco imobiliário clássico? — 2',
  'Quantas cordas tem um baixo elétrico comum? — 4',
  'Quantos dentes tem um bebê na primeira dentição? — 20',
  'Quantos anos tem um milênio? — 1000',
  'Quantas peças tem um dominó tradicional? — 28',
  'Em que ano estreou o filme Toy Story? — 1995',
  'Quantos lados tem um pentágono? — 5',
  'Quantos jogadores tem um time de basquete em quadra? — 5',
  'Quantas cores primárias tradicionais existem na pintura? — 3',
  'Quantos metros mede um quilômetro? — 1000',
  'Quantos minutos dura um filme longo clássico em média? — 120 minutos',
  'Quantas voltas aproximadamente tem o circuito de Interlagos numa corrida de F1? — 71 voltas',
  'Em que ano nasceu o Facebook? — 2004',
  'Quantos continentes costuma-se ensinar no Brasil? — 6',
  'Quantos jogadores tem no banco mais campo no futsal (limite máximo)? — 14',
  'Quantos centímetros tem um palmo adulto médio? — 20 a 22 cm',
  'Quantos números tem numa roleta europeia (incluindo o zero)? — 37',
  'Quantos metros tem o Cristo Redentor (com pedestal)? — 38 metros',
  'Quantos anos tem uma década? — 10',
  'Quantos estados compõem a região Nordeste do Brasil? — 9',
  'Quantos minutos dura um episódio de sitcom clássica? — 22 minutos',
  'Quantas letras tem a palavra "paralelepípedo"? — 14',
  'Quantas horas dura aproximadamente um voo São Paulo → Lisboa? — 10 horas',
  'Em que ano foi criado o YouTube? — 2005',
  'Quantos jogadores começam em quadra no handebol por time? — 7',
  'Quantos lados tem um hexágono? — 6',
  'Quantos miligramas tem um grama? — 1000',
  'Quantas cordas tem uma harpa de concerto? — 47',
  'Quantos municípios tem aproximadamente o Brasil? — 5570',
  'Quantas horas tem uma semana inteira? — 168',
  'Quantos graus tem a soma dos ângulos de um triângulo? — 180°',
  'Quantos dias tem fevereiro num ano comum? — 28',
  'Em que ano foi lançado o Minecraft? — 2011',
  'Quantas casas tem o tabuleiro de damas? — 64'
];

const ITENS_VEREDICTO = [
  'Comeu a última fatia de pizza sem perguntar e disse que "estava estragando".',
  'Leu a mensagem no grupo, riu sozinho e não respondeu por 4 dias.',
  'Atrasou 40 minutos e disse "já estou descendo" ainda de toalha.',
  'Pediu um pedaço da batata frita e pegou metade do prato.',
  'Deixou a louça "de molho" na pia por três dias úteis.',
  'Mandou um áudio de 7 minutos começando com "rapidinho, só pra resumir".',
  'Guardou a embalagem vazia de sorvete dentro do freezer.',
  'Deu spoiler da série e respondeu "ué, já faz 2 semanas que saiu".',
  'Entrou na chamada de vídeo de pijama com filtro de fundo de praia.',
  'Colocou despertador às 6h, 6h05, 6h10, 6h15 e não acordou em nenhum.',
  'Abriu o refrigerante, deixou sem gás e fechou mal a tampa.',
  'Prometeu ir à academia na segunda e virou membro fantasma por 6 meses.',
  'Disse "não quero sobremesa" e depois comeu metade da sobremesa do amigo.',
  'Deixou o carrinho no meio do estacionamento mesmo a 5 metros do local.',
  'Fingiu que não viu o conhecido na rua mexendo no aplicativo da calculadora.',
  'Usou o cartão no débito achando que tinha saldo e culpou o sistema do banco.',
  'Ligou por voz em vez de mandar mensagem para uma pergunta de 3 palavras.',
  'Levou marmita do churrasco antes mesmo dos convidados jantarem.',
  'Comeu o chocolate que tinha nome escrito na geladeira.',
  'Disse "a gente marca!" sabendo perfeitamente que não vai marcar.',
  'Colocou ketchup na pizza italiana na frente de todo mundo.',
  'Pausou o filme a cada 4 minutos para explicar o enredo errado.',
  'Chegou no churrasco trazendo só um refrigerante quente de 2 litros.',
  'Assistiu ao próximo episódio da série que combinou de ver em casal.',
  'Escreveu "ok." com ponto final sem necessidade.',
  'Atendeu o telefone de viva-voz dentro do ônibus lotado.',
  'Comprou uma fritadeira cara e só usa para esquentar pão de alho.',
  'Deixou só um dedinho de café na garrafa para não precisar fazer outro.',
  'Abriu o pacote de biscoito de cabeça para baixo e disse que não faz diferença.',
  'Tirou 40 fotos do prato de comida enquanto a mesa inteira morria de fome.',
  'Reclamou de calor e ligou o ar em 16°C debaixo de edredom.',
  'Riu da própria piada por 2 minutos antes de conseguir terminar de contar.',
  'Trocou a senha do Wi-Fi e colocou 22 caracteres aleatórios.',
  'Guardou sacolinha plástica dentro de outra sacolinha há 5 anos.',
  'Respondeu "bom dia" às 14h35 sem se desculpar.',
  'Deixou a toalha molhada em cima da cama arrumada.',
  'Disse "conheço um atalho" e dobrou o tempo da viagem.',
  'Mudou a música no carro bem no refrão que todos estavam cantando.',
  'Comeu pipoca com barulho máximo durante a cena de silêncio no cinema.',
  'Mandou figurinha rindo em vez de responder a pergunta importante.',
  'Deixou o papel higiênico acabar e não avisou quem entrou depois.',
  'Pediu delivery do restaurante que fica a 2 quarteirões de casa.',
  'Usou o celular com brilho no máximo no cinema escuro.',
  'Cantou a música inteira em inglês inventado com total confiança.',
  'Jogou a roupa limpa na cadeira por 8 dias seguidos.',
  'Esqueceu o aniversário do melhor amigo e culpou a falta de notificação.',
  'Deixou 49 abas abertas no navegador dizendo que vai ler depois.',
  'Bebeu direto da garrafa de suco olhando pro nada.',
  'Prometeu dormir cedo e às 3h estava vendo vídeo de como fazer pão medieval.',
  'Tirou a casca do pão de forma e deixou as pontas secando no pacote.',
  'Falou "só uma partidinha" e desligou às 4 da manhã.',
  'Colocou o celular no silencioso e perdeu 12 ligações urgentes.',
  'Usou o último rolo de papel-toalha sem colocar no lixo.',
  'Trouxe o jogo de tabuleiro mas esqueceu as regras e os dados.',
  'Mudou o time no meio do campeonato só porque o outro estava ganhando.',
  'Perguntou "já chegou?" 2 minutos depois de você dizer que saiu de casa.',
  'Deixou o microfone aberto mastigando salgadinho na reunião.',
  'Fingiu saber o filme inteiro e trocou o nome do protagonista três vezes.',
  'Comeu coxinha começando pela base sem molho.',
  'Fechou a geladeira, esperou 3 segundos e abriu de novo esperando comida nova.',
  'Disse "estou focado na dieta" e pediu hambúrguer duplo com batata.',
  'Trocou a capa do grupo por um meme sem pedir permissão.',
  'Anotou um lembrete importante em um papelzinho e perdeu o papel.',
  'Deixou o sapato exatamente na frente da porta de entrada.',
  'Disse "vou dar só uma olhadinha" na loja e voltou com 4 sacolas.',
  'Acordou com o despertador do vizinho e reclamou no grupo do prédio.',
  'Usou a escova de dente errada e só percebeu no enxágue.',
  'Contou uma história de infância exagerando 300% os detalhes.',
  'Esqueceu de tirar o plástico do micro-ondas antes de ligar.',
  'Fez uma playlist colaborativa e colocou só música dele.',
  'Jogou o dado fora da mesa e pediu para valer porque deu 6.',
  'Disse "não estou bravo" com a voz mais seca da história.',
  'Entrou no elevador e apertou o botão do andar que já estava indo.',
  'Colocou o leite antes do cereal com convicção inabalável.',
  'Ficou 20 minutos escolhendo filme e dormiu nos primeiros 5.',
  'Deixou a janela aberta na chuva porque queria ouvir o barulho.',
  'Usou o carregador do amigo e nunca devolveu.',
  'Deu nota 10 pro prato que ele mesmo queimou por baixo.',
  'Passou meia hora explicando um meme que ninguém entendeu.',
  'Mandou "oi, tudo bem?" e sumiu por 3 horas antes de dizer o que queria.',
  'Fez bolo de aniversário e escreveu o nome errado na cobertura.',
  'Pediu pizza metade doce metade atum no pedido coletivo.',
  'Desistiu da corrida no segundo quarteirão e voltou andando com sorvete.',
  'Aprendeu uma palavra difícil nova e usou 14 vezes no mesmo dia.',
  'Colocou a música mais triste da galáxia no meio da festa animada.',
  'Falou que sabe estacionar bem e bateu no cone vazio.',
  'Esqueceu de desligar a lanterna do celular e gastou 30% da bateria.',
  'Pediu silêncio para pensar e depois falou uma bobagem gigante.',
  'Deixou a comida esfriar escolhendo o episódio certo pra assistir.',
  'Mandou áudio rindo de uma coisa que ninguém da conversa presenciou.',
  'Escondeu os melhores brigadeiros atrás das verduras na geladeira.',
  'Respondeu uma pergunta séria com um trocadilho péssimo.',
  'Disse "é fácil de montar" e sobraram 7 parafusos na caixa.',
  'Clicou em "Li e concordo" no contrato em 0,2 segundos sem ler uma linha.',
  'Dormiu na sala com a TV ligada e acordou com o comercial de madrugada.',
  'Acendeu todas as luzes da casa e saiu deixando tudo ligado.',
  'Usou o botão de emergência do grupo para mandar foto de um gato.',
  'Fingiu que estava em reunião só para pular a visita chata.',
  'Comprou uma planta artificial e tentou regar na primeira semana.',
  'Prometeu mandar as fotos da viagem e já faz 11 meses.',
  'Anotou "fazer dieta" no caderno enquanto comia pastel.',
  'Mudou as regras do jogo de cartas na hora que ia perder.',
  'Mandou "estou indo" ainda procurando a meia perdida.',
  'Declarou que odeia fofoca e perguntou "mas o que aconteceu mesmo?".',
  'Culpou o lag do Wi-Fi toda vez que perdeu uma partida justa.'
];

const ITENS_MELHORRESPOSTA = [
  'O pior lugar possível para ouvir "ops, errei!" é ____',
  'Se minha geladeira falasse, a primeira frase dela seria ____',
  'A desculpa mais esfarrapada para chegar atrasado hoje é ____',
  'O título perfeito para o filme da minha vida seria ____',
  'O superpoder mais inútil da galáxia seria ____',
  'A única coisa pior do que pisar em peça de brinquedo é ____',
  'Se eu ganhasse na loteria, meu primeiro gasto bobo seria ____',
  'A frase que todo brasileiro fala pelo menos uma vez na vida é ____',
  'A pior ideia para um primeiro encontro é ____',
  'O motivo real pelo qual os dinossauros sumiram foi ____',
  'A regra número 1 do grupo dos amigos deveria ser ____',
  'O sabor de pizza que deveria ser proibido por lei é ____',
  'Quando o GPS fala "recalculando", na verdade ele pensa ____',
  'A coisa mais estranha de encontrar no bolso de uma calça antiga é ____',
  'Meu talento secreto que ninguém pediu para ver é ____',
  'O nome perfeito para uma banda formada por essa sala seria ____',
  'Se um alienígena pousasse aqui agora, ele diria ____',
  'O pior presente de amigo secreto da história é ____',
  'A verdade por trás da mensagem "estou quase chegando" é ____',
  'Na minha biografia, o capítulo mais engraçado se chamaria ____',
  'Se eu fosse prefeito por 1 dia, decretaria imediatamente ____',
  'A coisa mais perigosa para se fazer com fome é ____',
  'O verdadeiro motivo do meu celular viver sem bateria é ____',
  'A frase que jamais deveria aparecer num bolo de aniversário é ____',
  'O único alimento que eu defenderia num tribunal é ____',
  'A pior coisa para escrever no cartão de casamento é ____',
  'Se meu cachorro tivesse Instagram, ele postaria ____',
  'A mentira mais usada depois dos 20 anos é ____',
  'O sabor de sorvete que ninguém teria coragem de provar é ____',
  'Quando digo "vou só descansar os olhos", na verdade vou ____',
  'O melhor uso alternativo para um guarda-chuva quebrado é ____',
  'A pior música possível para tocar numa cirurgia seria ____',
  'Se a segunda-feira fosse uma comida, ela seria ____',
  'A profissão dos meus sonhos quando eu tinha 6 anos era ____',
  'A coisa mais adulta que já me deixou feliz demais foi ____',
  'O segredo para nunca perder numa discussão é ____',
  'A única desculpa válida para não responder mensagem é ____',
  'Se minha vida fosse um jogo, o chefe final seria ____',
  'A pior coisa para dizer para o dentista com a boca aberta é ____',
  'O nome ideal para o nosso restaurante de madrugada é ____',
  'O que realmente acontece com as meias que somem na máquina? ____',
  'A mensagem mais assustadora de receber às 3 da manhã é ____',
  'O esporte olímpico em que este grupo ganharia ouro é ____',
  'A pior coisa para gritar num cinema silencioso é ____',
  'O melhor conselho que uma avó já deu é ____',
  'A coisa que eu faria em 5 minutos se ficasse invisível é ____',
  'Se um gato governasse o mundo, a primeira lei seria ____',
  'A frase que estraga qualquer clima romântico na hora é ____',
  'A desculpa perfeita para cancelar um rolê de última hora é ____',
  'O motivo mais bobo pelo qual eu já fiquei com raiva foi ____',
  'Se eu tivesse um robô idêntico a mim, mandaria ele ____',
  'O pior lugar para o celular ficar sem sinal é ____',
  'O nome mais dramático possível para um simples espirro é ____',
  'A primeira coisa que eu compraria se tudo custasse R$ 1 seria ____',
  'O título de um livro que eu escreveria em uma tarde é ____',
  'A pior coisa para descobrir 10 minutos antes da festa é ____',
  'Se o Wi-Fi caísse no mundo por 1 semana, nós íamos ____',
  'O erro mais clássico de quem tenta cozinhar sem receita é ____',
  'A pior senha possível para uma conta bancária é ____',
  'A frase favorita de quem está claramente mentindo é ____',
  'O apelido mais carinhoso e ridículo para um carro velho é ____',
  'O maior inimigo da minha produtividade hoje é ____',
  'Se eu pudesse trocar o som do meu alarme por uma frase, seria ____',
  'A coisa mais vergonhosa que dá pra fazer em câmera lenta é ____',
  'O motivo oficial pelo qual a dieta sempre começa na segunda é ____',
  'O pior tema para uma festa surpresa de aniversário é ____',
  'A primeira regra para sobreviver a um filme de terror é ____',
  'Se eu voltasse pra escola hoje, eu seria expulso por ____',
  'A coisa mais engraçada que um papagaio poderia repetir é ____',
  'O único motivo que me faria acordar às 5h da manhã é ____',
  'A pior frase para ouvir do piloto durante o voo é ____',
  'O ingrediente secreto que melhora qualquer coisa (menos bolo) é ____',
  'O melhor disfarce para escapar de alguém na rua é ____',
  'Se eu fosse um móvel da casa, claramente eu seria ____',
  'A frase que resume meu humor depois das 22h é ____',
  'O maior mistério da cozinha brasileira é ____',
  'A pior coisa para responder quando alguém diz "preciso te contar uma coisa" é ____',
  'O troféu que eu merecia ganhar este ano é o de ____',
  'Se o tempo parasse por 1 hora, eu finalmente ia ____',
  'A única coisa que me faz correr mais rápido que um atleta é ____',
  'O pior conselho de viagem que alguém pode dar é ____',
  'Se eu tivesse que viver só de comida de festa junina, escolheria ____',
  'A coisa mais estranha para pedir no drive-thru é ____',
  'O nome do episódio de hoje da nossa série de amigos seria ____',
  'A pior coisa para esquecer na casa de um amigo é ____',
  'Se meu despertador tivesse personalidade, ele me chamaria de ____',
  'O melhor lugar do mundo para tirar uma soneca é ____',
  'A frase que aparece no meu pensamento toda sexta às 18h é ____',
  'O jeito mais elegante de admitir que você não entendeu nada é ____',
  'A pior coisa para levar numa ilha deserta é ____',
  'Se eu pudesse inventar um feriado novo, ele celebraria ____',
  'A desculpa mais criativa para ter comido o doce escondido é ____',
  'O pior nome possível para um salão de beleza é ____',
  'O som mais satisfatório que existe no planeta é ____',
  'A frase que todo mundo diz olhando pra geladeira vazia é ____',
  'O maior golpe da vida adulta é descobrir que ____',
  'Se meu espelho pudesse dar nota do meu visual hoje, diria ____',
  'A pior hora possível para o computador reiniciar é ____',
  'O único animal que eu teria coragem de desafiar numa corrida é ____',
  'A coisa mais aleatória que eu já pesquisei de madrugada foi ____',
  'O melhor final possível para uma conversa sem graça é ____',
  'Se os emojis falassem, o que mais reclama seria ____',
  'A pior ideia para uma tatuagem de última hora é ____',
  'O que a gente deveria fazer assim que acabar essa rodada é ____',
  'O prêmio de pessoa mais divertida desta sala vai para ____'
];

const NOVOS_GENERICOS_ONLINE = {
  charadas: {
    icone: 'lampada',
    nome: 'Charadas & Enigmas',
    desc: 'A charada aparece em todos os celulares ao mesmo tempo. Quem descobrir primeiro ganha o ponto antes do anfitrião revelar!',
    acao: 'Próxima charada',
    conta: 'Acertos',
    itens: ITENS_CHARADAS
  },
  dilema: {
    icone: 'scales',
    nome: 'Você Prefere?',
    desc: 'Dois absurdos, uma escolha! Cada amigo vota em segredo no próprio celular e o placar revela quem é minoria.',
    acao: 'Próximo dilema',
    conta: 'Dilemas',
    itens: ITENS_DILEMA
  },
  topcinco: {
    icone: 'alvo',
    nome: 'Chute Certo!',
    desc: 'Todos dão um palpite numérico antes do tempo acabar. O anfitrião revela o valor real — quem chegar mais perto pontua!',
    acao: 'Próxima pergunta',
    conta: 'Rodadas',
    itens: ITENS_TOPCINCO
  },
  veredicto: {
    icone: 'shield',
    nome: 'Tribunal do Caos',
    desc: 'Um crime cotidiano absurdo vai a julgamento! Debatam e votem CULPADO ou INOCENTE no próprio celular.',
    acao: 'Próximo caso',
    conta: 'Casos',
    itens: ITENS_VEREDICTO
  },
  melhorresposta: {
    icone: 'balao',
    nome: 'Frase Perfeita',
    desc: 'Complete a frase com a resposta mais engraçada! Depois o anfitrião abre a votação ao vivo e o grupo elege a melhor.',
    acao: 'Próxima frase',
    conta: 'Rodadas',
    itens: ITENS_MELHORRESPOSTA
  }
};

// Injeta as 5 capas SVG originais em CAPAS_PARTY
function registrarCapasNovosJogos() {
  if (typeof CAPAS_PARTY === 'undefined') return;
  CAPAS_PARTY.charadas = ['#f59e0b', '#78350f', 'Pense rápido e revele',
    '<circle cx="100" cy="70" r="46" fill="#fef08a" stroke="#78350f" stroke-width="6"/>'
    + '<rect x="82" y="114" width="36" height="22" rx="6" fill="#cbd5e1" stroke="#475569" stroke-width="4"/>'
    + '<path d="M84 142 h32" stroke="#475569" stroke-width="6" stroke-linecap="round"/>'
    + (typeof cpTexto === 'function' ? cpTexto(100, 86, '?', 54, '#92400e') : '')];
  CAPAS_PARTY.dilema = ['#ec4899', '#581c87', 'Vote A ou B ao vivo',
    '<rect x="18" y="34" width="76" height="96" rx="12" fill="#2563eb" stroke="#fff" stroke-width="4"/>'
    + '<rect x="106" y="34" width="76" height="96" rx="12" fill="#db2777" stroke="#fff" stroke-width="4"/>'
    + (typeof cpTexto === 'function' ? cpTexto(56, 94, 'A', 46, '#fff') + cpTexto(144, 94, 'B', 46, '#fff') + cpTexto(100, 158, 'OU?', 24, '#fef08a') : '')];
  CAPAS_PARTY.topcinco = ['#0ea5e9', '#1e3a8a', 'Quem chega mais perto?',
    '<circle cx="100" cy="84" r="56" fill="#fff8ec" stroke="#0c4a6e" stroke-width="6"/>'
    + '<circle cx="100" cy="84" r="36" fill="#ef4444"/><circle cx="100" cy="84" r="16" fill="#facc15"/>'
    + (typeof cpTexto === 'function' ? cpTexto(100, 160, '100%', 20, '#bae6fd') : '')];
  CAPAS_PARTY.veredicto = ['#ef4444', '#450a0a', 'Culpado ou inocente?',
    '<path d="M40 120 h120 M100 32 v88" stroke="#fef3c7" stroke-width="9" stroke-linecap="round"/>'
    + '<path d="M48 64 h104" stroke="#f4c85a" stroke-width="8" stroke-linecap="round"/>'
    + '<circle cx="52" cy="96" r="18" fill="#dc2626" stroke="#fff" stroke-width="3"/>'
    + '<circle cx="148" cy="96" r="18" fill="#16a34a" stroke="#fff" stroke-width="3"/>'];
  CAPAS_PARTY.melhorresposta = ['#8b5cf6', '#1e1b4b', 'Complete e vote no melhor',
    (typeof cpBalao === 'function' ? cpBalao(24, 24, 152, 84, '#1e1b4b', '<rect x="44" y="64" width="112" height="12" rx="6" fill="#f4c85a"/>') : '')
    + (typeof cpEstrela === 'function' ? cpEstrela(156, 134, 0.9, '#fde047') : '')
    + (typeof cpTexto === 'function' ? cpTexto(82, 146, 'HAHA!', 26, '#ddd6fe') : '')];
}

// ===== MOTOR ONLINE: SEGREDOS ISOLADOS E VOTAÇÃO REAL PARA TODOS OS JOGOS =====
const JOGOS_SEGREDO_ONLINE = new Set(['impostor', 'artista', 'insider', 'palavraoculta', 'sombra', 'ito', 'quem', 'soletrando', 'animal', 'profissao', 'lugar', 'objeto', 'mimica', 'descreva', 'naopode']);

function sortearSegredosOnline(jogoId, item, jogadores, opts) {
  const ativos = (jogadores || []).filter(j => j.conectado !== false);
  if (!ativos.length) return {};
  const o = opts || {};
  const segredos = {};
  const espIdx = typeof o.especialIdx === 'number'
    ? ((o.especialIdx % ativos.length) + ativos.length) % ativos.length
    : Math.floor(Math.random() * ativos.length);
  const esp = ativos[espIdx];
  const turnoId = o.turnoId && ativos.some(j => j.id === o.turnoId) ? o.turnoId : ativos[0].id;
  const textoItem = String(item || '');

  if (jogoId === 'ito') {
    const pool = Array.from({ length: 100 }, (_, i) => i + 1);
    for (let i = pool.length - 1; i > 0; i--) {
      const k = Math.floor(Math.random() * (i + 1));
      const tmp = pool[i]; pool[i] = pool[k]; pool[k] = tmp;
    }
    ativos.forEach((j, idx) => {
      if (o.desafio) {
        const a = pool[idx * 2 % 100], b = pool[(idx * 2 + 1) % 100];
        segredos[j.id] = { papel: 'ito', titulo: 'Seus números secretos', texto: a + ' e ' + b + ' (1 = menor · 100 = maior)', numeros: [a, b] };
      } else {
        const n = pool[idx % 100];
        segredos[j.id] = { papel: 'ito', titulo: 'Seu número secreto', texto: String(n) + ' (1 = menor · 100 = maior)', numero: n };
      }
    });
    return segredos;
  }

  if (jogoId === 'impostor') {
    const partes = textoItem.split('/').map(s => s.trim());
    const pGrupo = partes[0], pImpostor = partes[1] || partes[0];
    ativos.forEach(j => {
      const ehImp = j.id === esp.id;
      const palavra = ehImp ? pImpostor : pGrupo;
      segredos[j.id] = {
        papel: ehImp ? 'impostor' : 'grupo',
        titulo: o.ninguemSabe ? 'Sua palavra secreta' : (ehImp ? 'Você é o IMPOSTOR!' : 'Sua palavra secreta'),
        palavra,
        texto: o.ninguemSabe
          ? 'Sua palavra é: "' + palavra + '". Ninguém sabe se é o impostor! Dê 1 pista de uma palavra.'
          : (ehImp ? 'Você é o IMPOSTOR! Sua palavra é: "' + palavra + '". Blefe sem se entregar!' : 'Sua palavra é: "' + palavra + '". Dê 1 pista de uma palavra e ache o impostor!')
      };
    });
    return segredos;
  }

  if (jogoId === 'artista') {
    ativos.forEach(j => {
      const ehFalso = j.id === esp.id;
      segredos[j.id] = {
        papel: ehFalso ? 'falso' : 'artista',
        titulo: ehFalso ? 'Você é o BLEFADOR!' : 'Palavra secreta',
        palavra: ehFalso ? '' : textoItem,
        texto: ehFalso
          ? 'Você NÃO sabe a palavra! Dê uma pista curta de 1 palavra na sua vez e tente não ser descoberto.'
          : 'A palavra é: "' + textoItem + '". Dê uma pista curta sem entregar demais!'
      };
    });
    return segredos;
  }

  if (jogoId === 'insider') {
    ativos.forEach(j => {
      const ehIns = j.id === esp.id;
      segredos[j.id] = {
        papel: ehIns ? 'insider' : 'grupo',
        titulo: ehIns ? 'Você é o INSIDER!' : 'Descubram a palavra',
        palavra: ehIns ? textoItem : '',
        texto: ehIns
          ? 'Você sabe a resposta: "' + textoItem + '". Guie as perguntas do grupo sem se entregar!'
          : 'Façam perguntas de sim/não para descobrir a palavra secreta. Depois descubram quem era o Insider!'
      };
    });
    return segredos;
  }

  if (jogoId === 'palavraoculta') {
    ativos.forEach(j => {
      const ehEsc = j.id === esp.id;
      segredos[j.id] = {
        papel: ehEsc ? 'escondedor' : 'grupo',
        titulo: ehEsc ? 'Missão secreta!' : 'Olho vivo na conversa',
        palavra: ehEsc ? textoItem : '',
        texto: ehEsc
          ? 'Encaixe a palavra "' + textoItem + '" naturalmente na conversa sem ninguém perceber!'
          : 'Conversem sobre o tema! Um de vocês está tentando encaixar uma palavra secreta.'
      };
    });
    return segredos;
  }

  if (jogoId === 'sombra') {
    ativos.forEach(j => {
      const ehLider = j.id === esp.id;
      segredos[j.id] = {
        papel: ehLider ? 'lider' : 'seguidor',
        titulo: ehLider ? 'LÍDER SECRETO' : 'Copie a roda',
        texto: ehLider
          ? 'Você comanda em segredo! Comece assim: "' + textoItem + '". Troque quando quiser sem se entregar!'
          : 'Um de vocês comanda em segredo! Descubram quem está liderando a roda.'
      };
    });
    return segredos;
  }

  if (jogoId === 'quem') {
    // Modo online genial: TODO mundo vê o personagem, MENOS quem vai adivinhar!
    ativos.forEach(j => {
      const ehAdivinhador = j.id === turnoId;
      segredos[j.id] = ehAdivinhador
        ? { papel: 'adivinhador', titulo: 'SUA VEZ DE ADIVINHAR!', texto: 'Todos os seus amigos estão vendo quem você é! Faça perguntas de SIM ou NÃO.' }
        : { papel: 'dica', titulo: 'Personagem secreto', palavra: textoItem, texto: 'O personagem de quem adivinha é: "' + textoItem + '". Responda só SIM ou NÃO!' };
    });
    return segredos;
  }

  // Jogos de ator/dica único: só quem está na vez (turnoId) recebe a carta secreta no próprio celular!
  const nomesPapel = {
    soletrando: ['Conferente', 'Você lê a palavra para o grupo soletrar de trás pra frente:'],
    animal: ['Ator do animal', 'Imite este animal (sem som vale 2 pontos!):'],
    profissao: ['Ator do ofício', 'Represente esta profissão sem falar o nome:'],
    lugar: ['Descritor', 'Descreva este lugar sem dizer nenhuma palavra do nome:'],
    objeto: ['Descritor', 'Descreva este objeto (forma, material, cor, tamanho):'],
    mimica: ['Mímica da vez', 'Imite sem falar nem fazer som:'],
    descreva: ['Ator da vez', 'Descreva só com gestos e sons:'],
    naopode: ['Dicas da vez', 'Faça seu time acertar sem falar as palavras proibidas:']
  };
  const info = nomesPapel[jogoId] || ['Sua carta secreta', 'Carta da vez:'];
  ativos.forEach(j => {
    const ehAtor = j.id === turnoId;
    segredos[j.id] = ehAtor
      ? { papel: 'ator', titulo: info[0], palavra: textoItem, texto: info[1] + ' "' + textoItem + '"' }
      : { papel: 'plateia', titulo: 'Ouça e adivinhe!', texto: 'A carta secreta está só no celular de quem está dando a dica/imitação agora.' };
  });
  return segredos;
}

function opcoesVotoParaJogo(jogoId, item, jogadores) {
  const conectados = (jogadores || []).filter(j => j.conectado !== false);
  if (jogoId === 'dilema') {
    const partes = String(item || '').split('|').map(s => s.trim());
    return {
      pergunta: 'Qual você prefere?',
      opcoes: [
        { id: 'A', rotulo: partes[0] || 'Opção A' },
        { id: 'B', rotulo: partes[1] || 'Opção B' }
      ]
    };
  }
  if (jogoId === 'veredicto') {
    return {
      pergunta: String(item || 'Veredicto final:'),
      opcoes: [
        { id: 'culpado', rotulo: 'CULPADO!' },
        { id: 'inocente', rotulo: 'INOCENTE!' }
      ]
    };
  }
  if (jogoId === 'verdades') {
    return {
      pergunta: 'Qual frase é a mentira?',
      opcoes: [
        { id: '1', rotulo: 'Frase 1' },
        { id: '2', rotulo: 'Frase 2' },
        { id: '3', rotulo: 'Frase 3' }
      ]
    };
  }
  const porPessoa = {
    impostor: 'Quem é o impostor?',
    artista: 'Quem é o blefador (Pista Falsa)?',
    insider: 'Quem era o Insider?',
    palavraoculta: 'Quem estava escondendo a palavra?',
    sombra: 'Quem é o líder secreto?',
    provavel: String(item || 'Quem é mais provável?'),
    melhorresposta: 'Quem deu a melhor resposta?'
  };
  return {
    pergunta: porPessoa[jogoId] || 'Vote no destaque da rodada:',
    opcoes: conectados.map(j => ({ id: j.id, rotulo: j.nome }))
  };
}

// ===== MÓDULOS INTERATIVOS DOS 5 NOVOS JOGOS =====
function montarCharada(item) {
  const partes = String(item || '').split('—').map(s => s.trim());
  const perg = partes[0] || item, resp = partes[1] || '';
  $('genPalavra').textContent = perg;
  if (!resp) return;
  const caixa = document.createElement('div'); caixa.className = 'segredoCaixa';
  const info = document.createElement('p'); info.className = 'aviso';
  info.textContent = 'Todos veem a charada! Primeiro a acertar em voz alta leva o ponto.';
  const b = document.createElement('button'); b.className = 'principal';
  b.innerHTML = icoParty('eye') + 'Revelar resposta';
  b.onclick = () => {
    info.innerHTML = icoParty('trophy') + 'Resposta: <b>' + escapar(resp) + '</b>';
    b.disabled = true; bip(880); confete();
    if (typeof publicarEstadoOnline === 'function') publicarEstadoOnline({ revelado: resp });
  };
  caixa.append(info, b); $('genModulo').appendChild(caixa);
  modEstado = { tipo: 'charada', resposta: resp };
}

function montarDilema(item) {
  const partes = String(item || '').split('|').map(s => s.trim());
  const opA = partes[0] || 'Opção A', opB = partes[1] || 'Opção B';
  $('genPalavra').textContent = 'Você prefere…';
  const caixa = document.createElement('div'); caixa.className = 'segredoCaixa';
  const t = document.createElement('p'); t.style.fontWeight = '800'; t.style.fontSize = '17px';
  t.innerHTML = '<span style="color:#93c5fd">A:</span> ' + escapar(opA) + '<br><span style="color:#f472b6">B:</span> ' + escapar(opB);
  const info = document.createElement('p'); info.className = 'aviso';
  const online = typeof PartyOnline !== 'undefined' && PartyOnline.onlineAtivo && PartyOnline.onlineAtivo() && (PartyOnline.snapshot()?.jogadores?.filter(j => j.conectado).length >= 2);
  info.textContent = online ? 'O anfitrião pode abrir a votação secreta em todos os celulares!' : 'Cada um escolhe A ou B e defende sua escolha!';
  caixa.append(t, info);
  if (typeof souHost !== 'undefined' && souHost && online) {
    const bv = document.createElement('button'); bv.className = 'principal';
    bv.innerHTML = icoParty('mao') + 'Abrir votação A vs B ao vivo';
    bv.onclick = () => { PartyOnline.abrirVotacao('Qual você prefere?', [{ id: 'A', rotulo: opA }, { id: 'B', rotulo: opB }], 45); bv.disabled = true; bip(990); };
    caixa.appendChild(bv);
  }
  $('genModulo').appendChild(caixa);
  modEstado = { tipo: 'dilema', opA, opB };
}

function montarTopCinco(item) {
  const partes = String(item || '').split('—').map(s => s.trim());
  const perg = partes[0] || item, resp = partes[1] || '';
  $('genPalavra').textContent = perg;
  const caixa = document.createElement('div'); caixa.className = 'segredoCaixa';
  const info = document.createElement('p'); info.className = 'aviso';
  info.textContent = 'Todos falam seu palpite numérico antes de revelar. Mais perto vence!';
  const b = document.createElement('button'); b.className = 'principal';
  b.innerHTML = icoParty('eye') + 'Revelar número exato';
  b.onclick = () => {
    info.innerHTML = icoParty('trophy') + 'Resposta real: <b>' + escapar(resp) + '</b>';
    b.disabled = true; bip(880); confete();
    if (typeof publicarEstadoOnline === 'function') publicarEstadoOnline({ revelado: resp });
  };
  caixa.append(info, b); $('genModulo').appendChild(caixa);
  modEstado = { tipo: 'topcinco', resposta: resp };
}

function montarVeredicto(item) {
  $('genPalavra').textContent = 'Caso em julgamento';
  const caixa = document.createElement('div'); caixa.className = 'segredoCaixa';
  const caso = document.createElement('p'); caso.style.fontWeight = '800'; caso.style.fontSize = '18px';
  caso.textContent = '“' + item + '”';
  const info = document.createElement('p'); info.className = 'aviso';
  const online = typeof PartyOnline !== 'undefined' && PartyOnline.onlineAtivo && PartyOnline.onlineAtivo() && (PartyOnline.snapshot()?.jogadores?.filter(j => j.conectado).length >= 2);
  info.textContent = online ? 'Debatam 20s e votem no próprio celular!' : 'Defendam ou acusem em 20s e julguem juntos!';
  caixa.append(caso, info);
  if (typeof souHost !== 'undefined' && souHost && online) {
    const bv = document.createElement('button'); bv.className = 'principal';
    bv.innerHTML = icoParty('shield') + 'Abrir votação: Culpado ou Inocente';
    bv.onclick = () => { PartyOnline.abrirVotacao(item, [{ id: 'culpado', rotulo: 'CULPADO!' }, { id: 'inocente', rotulo: 'INOCENTE!' }], 45); bv.disabled = true; bip(990); };
    caixa.appendChild(bv);
  }
  $('genModulo').appendChild(caixa);
  modEstado = { tipo: 'veredicto', caso: item };
}

function montarMelhorResposta(item) {
  $('genPalavra').textContent = item;
  const caixa = document.createElement('div'); caixa.className = 'segredoCaixa';
  const info = document.createElement('p'); info.className = 'aviso';
  const snap = typeof PartyOnline !== 'undefined' ? PartyOnline.snapshot() : null;
  const conectados = snap && snap.jogadores ? snap.jogadores.filter(j => j.conectado) : [];
  info.textContent = conectados.length >= 2
    ? 'Cada amigo fala sua resposta! Depois abram o voto para eleger a mais engraçada.'
    : 'Cada jogador completa a frase em voz alta — a mais engraçada leva o ponto!';
  caixa.appendChild(info);
  if (typeof souHost !== 'undefined' && souHost && conectados.length >= 2) {
    const bv = document.createElement('button'); bv.className = 'principal';
    bv.innerHTML = icoParty('trophy') + 'Votar na melhor resposta';
    bv.onclick = () => { PartyOnline.abrirVotacao('Quem deu a melhor resposta?', conectados.map(j => ({ id: j.id, rotulo: j.nome })), 45); bv.disabled = true; bip(990); };
    caixa.appendChild(bv);
  }
  $('genModulo').appendChild(caixa);
  modEstado = { tipo: 'melhorresposta', frase: item };
}

registrarCapasNovosJogos();

if (typeof globalThis !== 'undefined') {
  globalThis.NOVOS_GENERICOS_ONLINE = NOVOS_GENERICOS_ONLINE;
  globalThis.JOGOS_SEGREDO_ONLINE = JOGOS_SEGREDO_ONLINE;
  globalThis.registrarCapasNovosJogos = registrarCapasNovosJogos;
  globalThis.sortearSegredosOnline = sortearSegredosOnline;
  globalThis.opcoesVotoParaJogo = opcoesVotoParaJogo;
  globalThis.montarCharada = montarCharada;
  globalThis.montarDilema = montarDilema;
  globalThis.montarTopCinco = montarTopCinco;
  globalThis.montarVeredicto = montarVeredicto;
  globalThis.montarMelhorResposta = montarMelhorResposta;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { NOVOS_GENERICOS_ONLINE, sortearSegredosOnline, opcoesVotoParaJogo };
}
