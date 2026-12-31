# Mundo Candango

Jogo infantil de faz-de-conta ambientado em **Brasília**. A criança cria personagens,
visita lugares da cidade pelo mapa do Plano Piloto e inventa histórias arrastando
personagens e objetos pelos cenários.

É inspirado no **gênero** dos jogos de "mundo de bonecos" (como os que as crianças
jogam no celular), mas tem nome, personagens, arte e cenários **próprios**. Nenhum
recurso de outro jogo é usado.

## Jogar

- **Online:** https://geraugu.github.io/mundo-candango/
- **No computador:** o jogo é HTML/JS puro, sem instalação nem build. Ele só precisa de um servidor local, porque usa módulos ES:

```bash
python3 -m http.server 5173
```

Depois, abra http://localhost:5173. No tablet ou celular da mesma rede Wi-Fi, use `http://<ip-do-computador>:5173`.

## Estrutura

```
index.html          mapa do Plano Piloto (tela inicial); lugares prontos abrem a cena, os outros têm cadeado
jogo/               o jogo em PixiJS (WebGL)
  index.html        tela da cena (?cena=superquadra | esplanada | catedral | lago | parque | agua-mineral | aeroporto …)
  js/engine.js      motor: câmera, toque/arrastar, personagens, itens, bicicleta, caiaque, piscina, dia/noite
  js/scenes/*.js    uma cena por arquivo
  js/mapa.js        o mapa (lista PLACES: tire `locked` quando a cena ficar pronta)
  js/rig.js         personagens montados por partes (paper-doll)
  js/animal.js      bichos animados quadro a quadro
  assets/           arte (SVGs gerados + PNGs exportados do Figma)
  vendor/           PixiJS 8 (offline)
tools/              gerador da arte em SVG e limpador de fundo dos PNGs do Figma
v0.1/               primeiro protótipo, em SVG puro (com criador de personagem)
```

### Decoração de época

O jogo troca de decoração sozinho, pela data do aparelho (`js/epoca.js`): **Natal** de 1º a 27 de dezembro
(`js/natal.js`, arte `nt_`) e **Ano Novo** de 28 de dezembro a 10 de janeiro (`js/anonovo.js`, arte `an_`).
Para ver fora da data: `?epoca=natal`, `?epoca=anonovo` ou `?epoca=nenhuma` no endereço da cena.

### Viagem a Alto Paraíso

A placa verde na BR-020, no alto do mapa, leva a turma de carro para a Chapada dos Veadeiros:
dá para **dirigir até lá** (minijogo `?cena=estrada`; `&volta=1` faz o caminho de volta) ou **chegar direto**.
Antes de dirigir a criança escolhe o carro (lista `MODELOS` em `js/scenes/estrada.js`, um deles elétrico) e a cor.
O segundo mapa abre com `?mapa=alto-paraiso` (`js/mapa-alto-paraiso.js`) e tem cinco lugares:
`cachoeira`, `naves` (aeroporto de naves alienígenas), `sao-jorge`, `parque-nacional`
(achar os seis bichos nas moitas, escorregar na corredeira e ver o salto de 120 m) e `vale-da-lua`
(nadar no poço verde, cavar poços girando a água com o dedo, a chuva que faz o rio subir e a noite na Lua, com pulos altos e um ET). As partes que eles dividem
(serra, rede, balões de fala, cristais) ficam em `js/scenes/chapada.js`.

Para gerar de novo a arte em SVG, rode `node tools/gen-poc-assets.mjs`.

## Versão 0.1 (pasta `v0.1/`)

- **Mapa do Plano Piloto** em formato de avião: Asa Norte, Asa Sul, Eixo Monumental e Lago Paranoá.
- **6 cenários**: Superquadra (prédio sobre pilotis, parquinho e ipê), Congresso Nacional,
  Catedral (com sinos que tocam), Torre de TV com a feirinha, Lago Paranoá com a Ponte JK
  e Parque da Cidade (roda-gigante, carrossel e carrinho de pipoca).
- **Criador de personagem**: idade, tom de pele, cabelo, cor do cabelo, olhos, boca,
  10 roupas (camisa do Brasil, uniforme, vestido de chita, macacão de candango…) e acessórios.
- **Brincar**:
  - arrastar personagens e itens;
  - soltar um item em cima de um personagem para ele segurar (o item vai junto quando o personagem anda);
  - tocar no item segurado para largar;
  - tocar no personagem para ele pular, ou tocar duas vezes para editar;
  - jogar itens na lixeira;
  - usar o baú com 25 itens.
- **Cenário vivo**: botão de dia/noite (janelas e postes acendem), ipê que muda de cor
  (amarelo, rosa, branco, roxo), barco que navega, balanço, sinos e bandeira.
- **Tudo é salvo** no navegador (localStorage).
- Sons sintetizados, sem arquivos de áudio.

### Estrutura da v0.1

```
index.html
css/style.css     visual, animações, layout responsivo
js/main.js        telas (mapa, cenário, personagens, criador), arrastar e soltar
js/avatar.js      personagens em SVG, montados a partir de partes
js/scenes.js      cenários de Brasília e catálogo de itens
js/map.js         mapa do Plano Piloto
js/art.js         peças de arte reutilizáveis (céu, nuvens, árvores, ipê, postes)
js/state.js       estado do jogo e salvamento
js/sound.js       efeitos sonoros (Web Audio)
```

### Como adicionar um cenário

1. Em `js/scenes.js`, crie uma função que devolve o SVG (1600×900) com estas camadas:
   `skyBack()` + `<g class="land">…</g>` + `celestial()` + `<g class="glow">…</g>`.
   Tudo que acende à noite vai na camada `glow`.
2. Coloque o cenário no array `SCENES`, com `map: [x, y]` para a posição no mapa.
3. Um elemento com `data-tap="boing"` (ou `bell`, `ipe`, `boat`…) fica interativo ao toque.

## O jogo em PixiJS (`jogo/`)

Esta é a próxima geração do motor do jogo, testada só na **Superquadra**. Abra em
http://localhost:5173/jogo/ (com o mesmo servidor de antes).

- **PixiJS 8 (WebGL)** fica em `jogo/vendor/`, sem CDN, então funciona offline.
- **Personagem articulado** ("boneco de papel"): pernas, tronco, braços, cabeça, olhos, boca, cabelo de
  trás e da frente, e acessório são **arquivos separados**, cada um com seu pivô. A animação é por rotação:
  - respirar e piscar;
  - andar com balanço dos braços;
  - espernear quando pego;
  - cair com "squash";
  - pular e acenar;
  - sentar.
- **Cores por tint**: pele, cabelo e as flores do ipê são desenhados em tons de cinza e coloridos em tempo
  real. Uma única arte serve para todas as cores.
- **Cena**: câmera que arrasta para o lado, fundo com paralaxe, profundidade (quem está mais embaixo fica
  na frente), banco e balanço onde dá para sentar, itens que caem e quicam, pétalas do ipê e dia/noite
  com filtro de cor e luzes somadas.
- **Brincar**:
  - tocar no personagem e depois no chão para ele andar;
  - arrastar para pegar;
  - soltar no banco ou no balanço;
  - soltar um item em cima de alguém para a pessoa segurar.

### Cesta de basquete

Ao lado da placa da quadra há uma cesta (`hoop_back` atrás e `hoop_front` na frente; a bola passa entre as duas).
Há três jeitos de fazer cesta:
- **tocar** numa criança que está segurando a bola: ela arremessa sozinha e acerta cerca de 3 em 4;
- **arrastar a bola e soltar com um "peteleco"** na direção da cesta: o jogo ajuda na mira (`aimAssist` em
  `js/main.js`), mas arremessos fracos, rasantes, fortes demais ou para o lado errado ainda erram;
- **enterrar**: soltar a bola logo acima do aro.

Cada cesta soma no placar 🏀 do topo, mostra "CESTA!" com confete, faz a rede balançar e todo mundo comemora,
inclusive o tamanduá. A bola bate no aro, quica e rola no chão.

### Ateliê de roupas

O 🧵 **Ateliê** (`js/atelie.js`) abre pelo mapa (`?cena=atelie`) ou pela aba 👕 Roupa do editor. A criança escolhe o
modelo, as cores e o tecido, desenha a estampa com o dedo (ou usa carimbos, nome e número) e veste na turma.
As roupas ficam em `localStorage` e valem em todas as cenas (`look.top = 'minha:<id>'`). Não há arquivo de arte:
`js/roupas.js` pinta cada peça em canvas. Para criar modelos, tecidos ou carimbos, acrescente em `MODELOS`,
`TECIDOS` ou `CARIMBOS`.

### Trocar a arte provisória pela de um ilustrador

A arte em `jogo/assets/` é **provisória**, gerada por `node tools/gen-poc-assets.mjs`. Para usar arte
de verdade:

1. O ilustrador entrega cada parte como SVG (ou PNG, ajustando a extensão em `js/assets.js`). Cada arquivo
   mantém **o mesmo nome, o mesmo tamanho e o mesmo pivô** (veja as constantes `HEAD`, `TORSO`, `ARM` e
   `LEG` em `js/rig.js`).
2. Partes tingíveis (pele, cabelo) vêm em **tons de cinza claros**: o jogo multiplica pela cor escolhida.
3. Atualize `assets/manifest.json` (largura, altura e resolução de cada arquivo) e não rode mais o
   gerador, para não sobrescrever a arte nova.

### Bichos com animação quadro a quadro

O **tamanduá-bandeira** (feito no Figma, `tamandua_andar.zip`) usa outra técnica: em vez de partes articuladas,
são 6 quadros de caminhada em PNG, tocados em sequência (`js/animal.js`). Os quadros ficam em
`jogo/assets/tamandua/`, em 620×480, exportados do Figma
(arquivo `hz7GOjBmSgqirT16J605PN`) com a camada "sombra" oculta e sem o fundo cinza do frame. A sombra é
desenhada pelo jogo e some quando ele é levantado. Para adicionar outro bicho, exporte os quadros
**olhando para a direita**, com o pé sempre na mesma altura, e crie um `new Animal({...})` em `js/main.js`.

Para animações mais ricas (expressões, mãos, roupas que balançam), o passo seguinte é trocar a animação
em código por **Spine** ou **Rive**, mantendo esta mesma estrutura de cena.

## Próximos passos sugeridos

- [ ] **Interiores**: apartamento da superquadra (quarto, cozinha, banheiro) com móveis que se usam (sentar, deitar, abrir a geladeira).
- [ ] Mais lugares: Rodoviária do Plano Piloto, Pontão do Lago Sul, Zoológico, Memorial JK, Palácio da Alvorada, Jardim Botânico, escola e hospital.
- [ ] Bichos do cerrado com arte própria (lobo-guará, seriema, capivara, tucano, arara) no lugar dos emojis.
- [ ] Personagens sentarem e deitarem em pontos do cenário (banco, balanço, cabine da roda-gigante).
- [ ] Mais roupas e cabelos, além de expressões.
- [ ] Trilha sonora e falas curtas.
- [ ] Virar app instalável (PWA) e funcionar offline, para usar no tablet sem internet.
- [ ] Empacotar para Android/iOS (Capacitor) se quiser publicar na loja.

## Cenas no motor PixiJS (`jogo/`)

O motor fica em `jogo/js/engine.js` e cada cena é um módulo em `jogo/js/scenes/`. A cena é escolhida pela URL:

- `jogo/?cena=superquadra`: parquinho, balanço, cesta de basquete e tamanduá.
- `jogo/?cena=esplanada`: Esplanada dos Ministérios, Congresso, Praça dos Três Poderes com bandeira, Candangos, Pombal e pombos.
- `jogo/?cena=catedral`: Catedral de Brasília, com campanário musical, Evangelistas, ipê e arara-canindé.
- `jogo/?cena=lago`: Lago Paranoá, com prainha, Ponte JK ao fundo, caiaques, lago para nadar, pata com patinhos e capivara.
- `jogo/?cena=agua-mineral`: Parque Nacional (Água Mineral), com trilha de bicicleta, piscina, macaco-prego e capivara.
- `jogo/?cena=arvense`: Colégio Arvense (Asa Norte). A porta leva para `jogo/?cena=arvense-sala`.
- `jogo/?cena=planetario`: Planetário de Brasília. A porta leva para `jogo/?cena=planetario-cupula`.
- `jogo/?cena=torre`: Torre de TV e a Feira da Torre. A pastelaria tem porta e leva para `jogo/?cena=pastelaria` (por dentro).
- `jogo/?cena=torre-digital`: Torre de TV Digital (a "Flor do Cerrado", no Colorado). A asa-delta da rampa abre o minijogo `jogo/?cena=asadelta`.

**Para criar uma cena nova:**

1. Copie `scenes/agua-mineral.js`.
2. Mude `id`, `name`, `worldW` e `walk`.
3. Monte o cenário em `build(ctx)` usando `ctx.place`, `addChar`, `addBike`, `addPool`, `addHoop`, `addAnimal` e `updaters`.
4. Registre a cena em `js/main.js`.

**Na Água Mineral:**

- **Bicicleta:** solte uma criança na bicicleta, toque nela e depois toque na trilha. Ela pedala até lá e a câmera acompanha.
- **Piscina:** criança ou bola soltas na água nadam ou boiam. Tocar no chão faz a criança sair da água.
- **Macaco-prego:** rouba o picolé de quem estiver com um, foge para a árvore e come. Tocar nele faz largar o picolé.
- **Capivara:** passeia e às vezes entra na piscina.

**Bichos no Figma:** a página "Água Mineral" do arquivo `hz7GOjBmSgqirT16J605PN` tem 6 quadros de caminhada de cada bicho, em camadas (cauda, pernas, corpo, cabeça). Para atualizar:

1. Edite os quadros no Figma.
2. Exporte em PNG 620×480 para `jogo/assets/<bicho>/andar_0N.png`.
3. Rode `python3 tools/limpa-fundo.py jogo/assets/<bicho>/*.png` para tirar o fundo cinza.

**Na Esplanada:**

- **Congresso:** tocar na cúpula ou no prato faz eles balançarem e tocarem uma nota.
- **Bandeira:** tocar faz ventar forte e solta confete verde e amarelo.
- **Pipoqueiro:** tocar no carrinho faz cair um saquinho de pipoca.
- **Pipoca:** criança com pipoca na mão atrai os pombos. Tocar nela joga milho no chão.
- **Câmera:** tocar na criança que segura a câmera tira uma foto (flash).
- **Pombos:** voam quando alguém passa perto ou quando são tocados. Tocar no Pombal faz o bando subir ou descer.

**No Lago Paranoá:**

- **Caiaque:** solte uma criança no caiaque, toque nela e depois toque na água. Ela rema até lá; o caiaque não sai da água.
- **Lago:** quem entra na água nada. Tocar na areia faz a criança sair.
- **Pata e patinhos:** a pata passeia com os filhotes em fila e desvia quando um caiaque chega perto. Tocar nela faz ela grasnar e nadar depressa.
- **Pipoca:** tocar na criança com pipoca joga pipoca na água, e a família de patos vem comer.
- **Capivara:** passeia pela margem e entra na água.
- **À noite**, os arcos da Ponte JK acendem.

O caiaque é criado com `ctx.addBoat(x, y, cor, área)` e funciona como a bicicleta (`ctx.addBike`), só que dentro da água.

**Na Catedral:**

- **Sinos:** os 4 sinos do campanário tocam dó, mi, sol e dó, então dá para tocar musiquinhas.
- **Catedral:** tocar nela solta um brilho no vitral e toca os sinos em sequência.
- **Arara-canindé:** voa entre o campanário, a cruz, o ipê e os postes. Quando uma criança segura a flor 💐, a arara pousa na cabeça dela e vai junto quando ela anda. Tocar na arara faz ela gritar e voar.
- **Também tem:** os Evangelistas balançam quando tocados, o ipê muda de cor e há um banco para sentar.

**Arte do Figma:** fica na página "Catedral" do arquivo `hz7GOjBmSgqirT16J605PN`.

- A Catedral foi **gerada com a IA do Figma** (ilustração vetorial editável) e exportada para `assets/catedral/catedral.png`.
- A arara foi desenhada em camadas, com 4 quadros de voo e 1 pousada, em `assets/arara/`.
- Depois de exportar, rode `tools/limpa-fundo.py` para tirar o fundo cinza.

**No Parque da Cidade:**

- **Roda-gigante:** gira sem parar. Solte uma criança numa cabine e ela dá a volta lá no alto. Tocar na roda dá um empurrão e ela gira mais rápido.
- **Carrossel:** 4 cavalinhos que sobem e descem com uma musiquinha. Toque no carrossel ou ponha uma criança num cavalinho para ele começar a girar.
- **Piscina com Ondas:** aperte o botão vermelho da sirene e vêm ondas por 12 segundos. Quem está nadando sobe e desce com elas.
- **Quero-queros:** um casal (desenhado no Figma, página "Parque da Cidade") cuida do ninho no gramado. Se alguém chega perto, eles abrem as asas, gritam "quero-quero!" e correm para espantar.
- **Também tem:** ciclovia vermelha com bicicleta e pipoqueiro.

**Na Torre de TV:**

- **Pastelaria com porta:** toque em "🚪 Entrar" e as crianças vão para dentro da loja. Lá dentro, "🚪 Sair" volta para a frente da pastelaria.
- **Elevador:** solte uma criança no elevador amarelo e ela sobe até o mirante. A câmera sobe junto.
- **Fonte Luminosa:** os jatos dançam. Tocar muda a cor e o jeito dos jatos, e dá para nadar na bacia.
- **Barracas da feira:** a de artesanato solta sempre-vivas 💐 e a de caldo de cana solta um copo de caldo 🥤.

**Na Torre Digital:**

- **A torre:** o fuste branco com as duas cúpulas de vidro. Tocar nas cúpulas faz a torre brilhar e soltar estrelinhas.
- **Voo de asa-delta (toque em "🪂 Voar"):** a criança sai da rampa e voa uns 15 km até a Esplanada, passando pelo cerrado, pelo Lago Norte e pelo Lago Paranoá. A asa desce devagarinho o tempo todo; os **bolsões de ar quente** (colunas laranja com bolhinhas e uma nuvem em cima) fazem subir. Dedo **acima** da asa = planar (desce mais devagar), dedo **abaixo** = mergulhar (desce rápido e acelera). Urubus, passarinhos, drones, pipas e nuvens de chuva atrapalham: batida faz a asa rodopiar e perder altura, e embaixo da chuva o vento puxa para baixo. Pousar no gramado da Esplanada ganha estrelas (menos sustos, mais estrelas; tem um alvo 🎯 em frente ao Congresso). Cair antes, ou no lago, é só tentar de novo.

**Dentro da Pastelaria:**

- **Fritadeira:** chia e solta um pastel.
- **Moenda:** os rolos giram e sai um copo de caldo de cana.
- **Freezer:** abre a tampa e sai um picolé.
- **Balcão:** tem caixa registradora (a gaveta abre com moedinhas) e sininho. Quem fica atrás do balcão é o pasteleiro.
- **Também tem:** banquetas e mesinha para sentar, ventilador de teto e luminárias que balançam.

- **Cozinha (botão 👩‍🍳):** toque nos potes (ou arraste) para rechear a massa, toque na massa para fechar, toque no pastel cru para fritar e ponha na bandeja para entregar a quem pediu. Queijo com tomate vira pastel de pizza.
- **Pedidos:** um freguês pede um sabor (o sininho também chama). O pedido aparece na comanda da cozinha.
- **Salão:** máquina de suco (caju, uva e manga), ketchup, mostarda e pratos que sujam e se lavam na pia.

**Portas (para fazer outras lojas):** use `ctx.addDoor({ x, y, w, h, to, arriveX, label })`. `to` é a cena de destino e `arriveX` é onde as crianças aparecem lá. Cenas de "dentro" levam `hidden: true` para não aparecer nos botões do topo. O visual de cada criança fica salvo no navegador e vale em todas as cenas.

**Basquete:** quando a bola entra na cesta, ela volta sozinha para a mão de quem jogou.

**Na Escola Arvense:**

- **Fachada:** prédio de tijolinho com o letreiro "arvense" (o "a" lilás), como na foto do site da escola.
- **Lixo Zero:** três lixeiras (reciclável, orgânico e rejeito). Arraste um item para dentro: comida vai no orgânico e o balão no rejeito. Acertando, todo mundo comemora.
- **Na sala (porta "Entrar"):** rampa e plataforma de madeira (Pikler) para sentar, arco que balança, balanço ninho, biblioteca (toque e cai um livro 📖), teatrinho de fantoches com musiquinha, mesa amarela de desenho e mural.

**No Planetário:**

- **Lá fora:** a cúpula branca, a Torre de TV ao fundo e um telescópio que muda de direção.
- **Na cúpula (porta "Entrar"):** céu estrelado com o Cruzeiro do Sul. O projetor faz o céu girar e liga as linhas da constelação. Os 8 planetas giram em volta do Sol; tocar num planeta mostra o nome dele. Há poltronas para sentar.

**Comer e beber:** quem segura comida leva à boca e come em 3 mordidas (pipoca, picolé, pastel). Bebida (caldo de cana) é em 3 goles. Tocar na criança dá uma mordida na hora.

**Editar o personagem:** toque na criança e depois no ✏️. Abre uma tela só de edição, com a criança grande à esquerda mostrando ao vivo como vai ficar, e as opções separadas em abas:

- **Rosto:** pele, olhos (redondos, grandes, feliz, estrela) e boca (sorriso, dentes, língua, surpresa).
- **Cabelo:** penteado e cor.
- **Roupa:** Brasil, camiseta, basquete, vôlei, vestido ou macacão, com a cor da camisa ou do vestido. Também tem a parte de baixo (short, calça ou saia) e a cor dela.
- **Casaco:** jaqueta ou moletom, com cor.
- **Calçados:** tênis, bota, sandália ou galocha, com cor.
- **Acessórios:** na cabeça (laço, boné, tiara, chapéu, coroa), óculos (redondo, de sol, coração) e bolsa (pochete, bolsa, mochila).

O botão 🎲 Sortear monta um visual surpresa. As peças tingíveis são desenhadas em cinza no `tools/gen-poc-assets.mjs` (seção GUARDA-ROUPA) e o jogo pinta com a cor escolhida.

**Superquadra:** toque no escorregador (ou solte uma criança lá em cima) e ela escorrega. O balanço agora fica mais baixo. A porta da portaria do bloco leva ao **apartamento 302**.

**Apartamento** (`?cena=apartamento`): tem **sala, cozinha e quarto**, cada um com sua cor de parede e piso. Os botões com o nome dos cômodos levam a câmera (e as crianças) até lá. Use o botão 🛋️ **Móveis** para pôr sofá, poltrona, cama, beliche, mesa, cadeira, TV, estante, geladeira, fogão, aquário, baú de brinquedos, planta, abajur, tapete, quadro e relógio. Para decorar:

- arraste os móveis para mudar de lugar;
- solte um móvel na 🗑️ para tirar;
- o botão 🎨 **Cores** troca a cor da parede e do piso;
- as crianças sentam no sofá, na poltrona, na cama, na beliche e na cadeira.

Alguns móveis fazem coisas quando tocados: a TV liga, a geladeira abre e dá ingredientes, o toca-discos faz a turma dançar, o baú solta brinquedos, o abajur acende e os peixes do aquário nadam rápido. A decoração fica salva no aparelho.

**Objetos de usar no apartamento** (`cozinha.js` e `casa.js`): solte ingredientes na panela, na frigideira ou no liquidificador e toque para fazer pipoca, sopa, brigadeiro, ovo frito, tapioca e vitamina. A comida vai no prato, quem segura come, e o prato sujo se lava na pia. O telefone, o violão, o controle da TV, o despertador, o ursinho, o travesseiro, a vassoura e a escova de dentes funcionam ao tocar em quem está segurando. O que está em cima de um móvel vai junto quando ele é arrastado.

## Instalar como app (tela cheia)

O jogo é um PWA: dá para instalar na tela de início, e aí ele abre em tela cheia, sem a barra do navegador, e funciona sem internet.

- **iPad e iPhone:** abra o site no **Safari**, toque em **Compartilhar** (⬆️) e depois em **Adicionar à Tela de Início**. A partir daí, abra pelo ícone 🧒 "Candango".
- **Android:** abra no Chrome e toque em **Instalar** (aparece no mapa ou no menu ⋮ → Instalar app).

O `sw.js` (service worker) guarda todos os arquivos no aparelho e o jogo abre sempre dessa cópia (rápido mesmo em tablet antigo ou com internet ruim). **A cada publicação, rode `node tools/gen-sw.mjs`**: ele gera um `sw.js` novo, o aparelho percebe, baixa a versão nova em segundo plano e ela vale na próxima vez que o jogo for aberto. (No `localhost` o service worker fica desligado, para não atrapalhar o desenvolvimento.)

**Aparelho fraco:** cada cena só carrega a própria arte (campo `art` da cena, com os prefixos como `tv_`, `pa_`). Em tablet com até 4 núcleos ou pouca memória (ou com `&leve` na URL), o jogo usa menos nitidez e desliga o antialias.
