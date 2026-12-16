# Fazenda no navegador

A campanha foi jogada no Chromium pelo menu de mapa, com preparo da terra, plantio de trigo, rega, caminhada até a cama, descanso e retorno à mesma parcela. No save, o trigo avançou para as idades 1, 2 e 3 nos dias 2, 3 e 4. Colher acrescentou três trigos à mochila e liberou a parcela.

O segundo percurso usou o renderer do mundo com um estado de teste controlado. Atravessou a porta da casa, leu a carta, alcançou baú e cama, voltou pelo vão e acompanhou o fechamento da porta. Na estufa, o clique no terceiro dos quatro canteiros internos selecionou a parcela 13. O personagem regressou ao caminho da fazenda.

[Comparação do campo, pasto e construções](fazenda-antes-depois.webp) · [Comparação da casa e da estufa](fazenda-interiores.webp)

## Verificação dos achados de Fable

| Achado | Resultado |
| --- | --- |
| Espécie e maturação | A fonte Aseprite tem 12 linhas de espécies, cinco quadros por linha. O último exige a mesma idade mínima que a ação Colher. O trigo chega a ele com três dias de crescimento, a cenoura com quatro. |
| Circulação pelo campo | As plantas são atores ordenados pela base. O canal do bloco inferior impede atravessar a água, e a ponte mantém a travessia. O jogador pode entrar na terra para trabalhar e passar por trás da folhagem. |
| Local de interação | Clique, toque e E selecionam a célula física. Cantos claros identificam a parcela selecionada. Os dez canteiros iniciais conservam a posição quando o terreno é ampliado ou a estufa é construída. |
| Obras e animais | As portas do galinheiro e do celeiro encaminham à obra planejada ou ao manejo, conforme a construção. Cavaletes distinguem obras indisponíveis no exterior ilustrado. Os animais soltos correspondem ao rebanho salvo. A obra já concluída deixa de ser oferecida. |
| Adubo perto da colheita | O menu canônico de Unity oferece adubação apenas em PlantedDry e PlantedWet. A campanha web passou a seguir esse intervalo. O teste cobre consumo do adubo, recusa na maturidade e limpeza do efeito ao colher. Também cobre regar a terra preparada antes do plantio. |

A casa e a estufa usam o recorte do telhado dentro do próprio mapa. Na primeira versão do vale, o processamento e o manejo eram atendidos pela fachada. A revisão das seis construções, descrita abaixo, passou esses postos para dentro dos anexos no navegador. O texto da carta preserva a indicação de procurar Corvus no templo e a flag letter_read.

## Cobertura e escopo

Foram executados 19 testes de fazenda, mundo e habitantes, incluindo rotas a todos os marcos externos, bases de construções, porteira, ponte, sequência das doze culturas, ordem das duas obras, duplicação do rebanho e transações de adubação. As imagens comparam capturas do canvas antes e depois sob situações identificadas. O vídeo de rega anterior continua separado desta revisão.

No checkout, os assets de sementes materializados em Assets/_Game/Data/Seeds definem trigo e cenoura e deixam GrowthStageSprites vazio. Os dez demais IDs usam o prazo comum de seis dias da campanha web. O comparativo demonstra a representação de cada espécie no protótipo. A autoria de SeedDataSO e a aprovação do balanceamento das especiais seguem para a futura integração com Unity.

A validação desta entrega foi do navegador em desktop. O teste de seleção da estufa enviou um evento de ponteiro ao canvas. A ergonomia em aparelho físico continua sem medição específica.

## Revisão do vale com o roteiro da cidade

| Frente | O que foi exercitado |
|---|---|
| Percurso e persistência | Uma cópia de campanha saiu da casa, guardou um item, preparou e plantou na parcela selecionada, encheu o regador no píer, voltou para regar, visitou o pasto e atravessou a estufa antes de regressar à cama. A recarga conservou o conteúdo do baú, a semente, a umidade e as quatro cargas restantes. [Teste do percurso](../testes/circuito-fazenda.cjs) |
| Piso e profundidade | A passarela liga a margem oeste ao píer. O teclado para na borda da plataforma e no guarda-corpo da ponte leste. A caminhada pelo pomar passa pelo vão da cerca e troca a ordem de desenho do personagem ao contornar o tronco. O auditor percorre as combinações ordenadas entre 26 destinos e amostra o piso ao longo de cada trecho. [Contato pelo teclado](../testes/piso-fazenda.cjs) · [Auditor de rotas](../testes/auditar-vias-fazenda.cjs) |
| Trabalho no campo | Com o painel aberto no canteiro, escolher o próximo conduz o personagem àquela parcela. A travessia campo–estufa foi exercitada nos dois sentidos. O ponto de remessas fica no chão diante das caixas. [Teste das interações](../testes/alvos-fazenda.cjs) · [Remessas antes e depois](fazenda/estacao-de-remessas.webp) |
| Edição da paisagem | Retirar, mover e restaurar uma macieira pelo mapa altera seu apoio físico. A recarga recupera a edição. A comparação usa o mesmo enquadramento. [Pomar editável](fazenda-pomar-editavel.webp) |
| Casa e estufa | Na entrada, a câmera aproxima o mobiliário e as parcelas. O zoom manual continua disponível. A saída recupera o enquadramento externo. [Comparação dos dois interiores](fazenda-interiores-escala.webp) |
| Vida da fazenda | As 12 espécies têm movimento de folhagem no campo, com raízes fixas. No pasto, quatro animais dividem o espaço. Pelo teclado, o jogador cruzou a porteira nos dois sentidos com uma cabra junto ao vão. A aproximação de Renko acompanha a posição do morador. [Culturas ao vento](fazenda/culturas-ao-vento.webp) · [Rebanho](fazenda/rebanho-no-pasto.webp) · [Teste de convivência](../testes/convivio-fazenda.cjs) |

O [passeio pelo vale](fazenda/passeio-do-vale.mp4) mostra a caminhada contínua do bosque ao baú, passando pelos canteiros e pelo píer. Os testes de movimento exercitam o protótipo de navegador. A revisão de toque usa dimensões de celular em Chromium.

O catálogo externo contém 28 peças editáveis, incluindo as [árvores da ponte e rochas da margem e do curral](fazenda/bordas-editaveis.webp). As montanhas, trechos densos de floresta e partes das construções permanecem na ilustração. Nesta rodada passaram 196 testes do protótipo e 688 trajetos da fazenda, com 372.306 amostras de piso. Dos 688, 650 ligam os 26 destinos iniciais; os outros 38 cobrem móveis da casa e parcelas nas duas ordens de construção da estufa e da expansão.

## Revisão das seis construções

A moradia reúne quarto, cozinha, mesa com a carta e depósito. A estufa preserva os índices das parcelas e dá acesso às quatro pela borda do canteiro. [Moradia](fazenda/moradia-ampliada.webp) · [Estufa](fazenda/estufa-ampliada.webp)

O galinheiro tem ninhos e comedouro. O celeiro tem baias, cocho e posto de ordenha. Cada abrigo abre após a conclusão da obra. Das 18h às 6h, os animais adotados repousam no abrigo construído. A queijaria e a vinícola usam as receitas e os prazos da campanha. O jogador chega à cuba ou ao lagar, inicia o trabalho e pode regressar ao posto para recolher o produto. [Galinheiro](fazenda/interior-coop.webp) · [Celeiro](fazenda/interior-barn.webp) · [Queijaria](fazenda/interior-cheese.webp) · [Vinícola](fazenda/interior-wine.webp)

O [teste de navegador](../testes/anexos-fazenda.cjs) percorre os quatro anexos em uma partida com as obras concluídas. Abre os serviços nos móveis, inicia as duas produções, recarrega dentro do galinheiro e retorna às quatro soleiras. Depois de dormir duas noites em casa, volta aos dois postos e verifica o queijo e o vinho na mochila. O [teste das plantas](../testes/plantas-anexos.test.cjs) confere bloqueio dos móveis e passagem da porta até cada posto e de volta.

O mapa conserva os limites de 1500 × 1000 da ilustração. O terreiro ganhou fachadas maiores, três passagens entre os prédios e entrada pelo portão do galinheiro. Na revisão integrada, passaram 205 testes do protótipo e 688 percursos da fazenda. [Vale completo](fazenda/mapa-do-vale-ampliado.webp) · [Comparação do terreiro](fazenda/terreiro-proporcoes.webp) · [Galeria das seis construções](fazenda/seis-construcoes.webp)

## Ampliação da área jogável

A fazenda e seus seis interiores usam escala física 2× nos dois eixos. A ilustração e as coordenadas normalizadas dos saves conservam a posição relativa de portas, obras, animais e canteiros. Uma mesma distância entre marcos passa a exigir o dobro de passos. A área jogável correspondente fica quatro vezes maior. O protagonista conserva seus 42 pixels de altura em unidades de jogo.

No Chromium, o [teste da escala](../testes/escala-vale.cjs) mede o deslocamento pelo teclado nos dois eixos, a transformação da câmera e a altura de desenho do personagem. Os testes do circuito e dos anexos exercitam as portas, os serviços e o retorno depois de recarregar.

## Apoios e materiais do vale em escala dupla

Os quatro pedestais da Fonte de Anya, a cerca a nordeste do poço e os dois postes da placa de saída passaram a deter os pés na base desenhada. O ponto de viagem fica no chão diante da placa. Na casa e na estufa, o piso junto à parede de fundo permanece dentro da sala até a sola encontrar a parede. Os testes verificam tanto a tentativa de atravessar o apoio quanto o piso livre ao lado. [Marcos externos](../testes/apoios-marcos-fazenda.test.cjs) · [Limites internos](../testes/contato-interiores-vale.test.cjs)

A terra em repouso e os sulcos usam a textura `ground_soil` do projeto Unity. Cada parcela mantém a mesma forma ao ser regada e escurece com a umidade. A comparação mostra as mesmas parcelas secas e molhadas, na mesma câmera. Os cavaletes de obra usam a madeira e a ferragem da placa `sign_post` do jogo. [Comparação da horta](fazenda/horta-material-comparado.webp)

O galinheiro, o celeiro, a queijaria e a vinícola receberam 14 peças de mobiliário com materiais derivados da arte do projeto. A posição dos pés do protagonista serve de referência nas seis comparações de enquadramento. [Mobiliário antes e depois](fazenda/materiais-dos-anexos.webp) · [Contato e contorno da placa de saída](fazenda/contorno-da-placa-leste.webp)
