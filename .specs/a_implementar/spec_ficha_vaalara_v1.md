# Ficha de personagem de Vaalara

Redesign solicitado para a ficha existente no protótipo e no Unity. A ficha torna visíveis os atributos do personagem, os equipamentos atuais e os efeitos de uma troca antes de aplicá-la. Reutiliza os dados reais de cada versão e os nomes e ícones da mochila. Os valores e as unidades devem corresponder às mecânicas de cada implementação.

## Critério de aceite

Abrir a ficha pela rota de jogo, conferir atributos e equipamento, selecionar uma peça compatível e ler o valor atual e o valor previsto das estatísticas afetadas. Voltar preserva o equipamento. Confirmar a troca produz o resultado anunciado. A mesma interação deve ser legível em português e inglês, com navegação em tela estreita no protótipo e na Game View do Unity. As funções existentes de progressão, preparo e equipamento continuam acessíveis.

A identidade segue a mochila e o manifesto da fazenda, com superfícies verdes, texto marfim, realces âmbar e ícones de Vaalara. Sinais e valores expressam ganhos e perdas junto às cores.

### Equipamentos ao redor do personagem

Ao abrir a ficha, o corpo do personagem e as peças equipadas formam uma única área interativa. Clicar em uma peça ao redor do corpo fixa a referência e revela as alternativas compatíveis naquele espaço. Passar o ponteiro sobre uma candidata mostra o nome das duas peças e as mudanças relevantes, inclusive perdas e custos que diminuem. O personagem e a referência continuam visíveis durante a comparação. Oferecer a mesma leitura com foco e toque. Confirmar usa o equipamento atual e a instância escolhida da mochila. Preservar o acesso aos atributos e os estados de espaço vazio e de ausência de alternativas.

## Comparação na ficha e na loja

### Oferta da loja e equipamento em uso

Selecionar uma oferta apresenta imediatamente a peça equipada no espaço compatível e as diferenças previstas. A área de comparação identifica a referência e a oferta, distingue ganhos e perdas e considera quando gastar menos vigor ou esperar menos entre ataques favorece o jogador. Mostrar estado apropriado para peça igual, espaço livre e mercadoria sem atributos de equipamento. A compra permanece uma ação explícita com preço e estoque reais. Reutilizar a identidade dos comerciantes de Vaalara, ícones, idioma e projeção de equipamento em cada versão. Validar com a loja aberta, observando o saldo, o estoque e o equipamento antes e depois de comparar e comprar.

O jogador fixa uma peça com um clique. O hover, o foco de teclado ou um segundo toque sobre outra peça compara itens que desempenham a mesma função e disputam o mesmo espaço. Mostrar o item de referência e o candidato. Examinar, mudar o foco ou cancelar preserva equipamento, estoque e moedas. Equipar e comprar continuam ações explícitas. Quando a referência for uma peça da mochila ou da loja, diferenciar a comparação entre peças do resultado de substituir o equipamento em uso.

A ficha também apresenta os status de combate disponíveis em cada runtime. Exibir dano e cadência por arma, defesa, movimento, propriedades mágicas e as resistências existentes, usando as fórmulas e unidades do jogo.

A revisão visual pedida a partir da captura do Unity prioriza o ataque na primeira dobra. Na cena, o personagem aparece com arte de Cindar's Hope, as três reservas têm barras com números e cada arma traz o ícone, o nome e as medidas do golpe. As resistências ocupam um grupo secundário. Em retrato, a imagem e as barras compartilham a primeira faixa, deixando espaço para a arma logo abaixo.

## Evidências do protótipo

A suíte Node passou em 419 testes. Os percursos no Chromium exercitaram a ficha nas larguras de 320, 412 e 1280 pixels, os dois idiomas, a compra com saldo e estoque reais e a diferença entre fixar uma oferta, passar o ponteiro, tocar e confirmar. A troca de anel reduziu o custo de esquiva de 6 para 5,4. A comparação de munição mostrou o bônus de dano mudar de 2 para 4. Os cenários estão em `prototipo/testes/ficha-vaalara.cjs` e `prototipo/testes/loja-comparar.cjs`; as capturas estão em `prototipo/evidencia/`.

Na validação da cidade no Unity, os preços-base de quatro mercadorias estavam zerados no checkout, impedindo que várias lojas abrissem. Apenas esse campo foi reposto com os valores do catálogo canônico e dos assets versionados: pão 20, poção pequena de vida 40, minério de ferro 15 e madeira 3.

## Evidências do Unity

O inicializador de itens do Editor agora aguarda a importação, preserva os arquivos de itens já existentes e consulta o preço canônico ao criar itens padrão. Um novo carregamento da cidade registrou as lojas, incluindo Brumdar e Zrix, com os preços restaurados.

Os sete testes de projeção em EditMode passaram. Cobrem o desgaste da instância exata, o bônus da outra mão ao remover o escudo, a compatibilidade dos anéis, o dano e o estoque da munição e a comparação entre peças da mochila antes de confirmar a troca. Resultado em `docs/validation/spec_ficha_vaalara_v1/editmode-comparacao.xml`.

Os dois percursos da fazenda em PlayMode passaram com a apresentação revisada, incluindo o evento MouseMove, o cancelamento, a seleção obsoleta, a troca e a remoção. As capturas da Game View em 1366 × 768 e 412 × 820 estão em `docs/validation/spec_ficha_vaalara_v1/combate-pt.png` e `combate-pt-retrato.png`. A captura `comparar-hover-pt.png` mostra os valores do machado de ferro e da espada de aço antes de equipar. Resultado em `playmode.xml` na mesma pasta.

O percurso de compra em PlayMode passou na cidade, com a oferta de Brumdar comparada à arma equipada e duas ofertas de teste comparadas entre si. O clique em Comprar debitou ouro e moveu uma unidade do estoque à mochila. Evidências na mesma pasta em `playmode-loja.xml` e `loja-equipado.png`. A execução cobre os fluxos descritos e a revisão visual pela equipe. A aprovação estética do jogador permanece em aberto.

## Verificação da ficha com equipamentos ao redor do corpo

No protótipo, o percurso em Chromium selecionou a espada equipada, comparou o machado e confirmou a troca. Também verificou um anel para o segundo espaço vazio, a ausência de escudos disponíveis e a invalidação de uma confirmação antiga. A suíte de domínio passou em 419 testes. Capturas em `prototipo/evidencia/ficha-corpo-hover-desktop.webp` e `prototipo/evidencia/ficha-corpo-retrato.webp`.

Na FarmScene do Unity, as duas verificações PlayMode passaram após o redesign. A comparação entre o machado de ferro e a espada de aço mostra três ganhos e uma perda, com resultados equivalentes após confirmar. O fluxo verificou o cancelamento, a confirmação, a retirada e a rejeição de uma seleção desatualizada. A Game View mantém o corpo e os valores visíveis nas capturas `docs/validation/spec_ficha_vaalara_v1/comparar-hover-pt.png` (1366 × 768) e `docs/validation/spec_ficha_vaalara_v1/comparar-hover-pt-retrato.png` (412 × 820). Resultado em `playmode.xml` na mesma pasta.

## Redesign da loja de Vaalara

Ao selecionar uma oferta, a vitrine mostra o equipamento em uso, a peça à venda e o efeito da troca. O catálogo usa retratos dos comerciantes quando disponíveis. A identificação de ganho ou perda segue o significado do atributo: reduzir o custo de vigor melhora a peça. A opção de fixar uma referência permite comparar duas ofertas. A transação real continua a cargo da loja.

Os nove testes de projeção do Unity passaram em `docs/validation/spec_loja_vaalara_v1/editmode.xml`. A prévia de flechas considera a unidade que seria adquirida, mesmo que ainda não exista na mochila. Uma arma nova da loja usa a durabilidade inicial, inclusive ao comparar com uma cópia legada quebrada do mesmo item. A suíte Node do protótipo passou em 462 testes.

No Chromium, os percursos PT/EN cobriram a ferraria de Brumdar, a banca pública, mercadorias comuns na loja de sementes de Eiran e uma oferta controlada para verificar os dois espaços de anel. Capturas em `prototipo/evidencia/loja-brumdar-oferta-desktop.webp` e `loja-brumdar-oferta-retrato.webp`. Na TownScene do Unity, o teste PlayMode passou ao selecionar a oferta da ferraria, consultar as diferenças, alternar referências e conferir que tentar comprar uma segunda oferta abre sua cotação. A confirmação debitou 30 de ouro e transferiu duas unidades no cenário controlado. XML e capturas em `docs/validation/spec_loja_vaalara_v1/`.
