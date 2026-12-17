# Revisão da silhueta articulada

## Preparar um personagem

Identifique folha, ID, lado anatômico do objeto e traje. Preserve a versão anterior e abra o estudo separadamente. Para Sael, use /testes/catalogo-npcs.html?comparar=1&estudo=1#npc_sael/walk/7 com o protótipo servido. Pause. Alterne **Sael por camadas** sem mudar fase ou zoom. A coluna esquerda é a folha original. A direita alterna a montagem anterior e a candidata.

A técnica vem da troca de sprites por osso do [Happy Harvest](https://learn.unity.com/article/how-to-animate-2d-characters) e da separação de figurino e movimento nas [skins do Spine](https://en.esotericsoftware.com/spine-skins). Use o método com a arte própria do personagem.

## Três verificações independentes

1. **Cabeça.** Marque topo, queixo, linha dos olhos, orelhas, chifres e nuca por vista. Substitua o desenho ao virar. Trave a proporção da peça nos dois eixos. Nunca altere a altura do crânio para acertar a altura total. Confira a ligação da gola por baixo da nuca em cada quadro.
2. **Tronco.** Marque os dois ombros, esterno, quadril e cinto. Compare a distância gola–cinto, largura entre ombros e profundidade do perfil. Aplique movimento relativo a essas medidas. Se a cabeça parecer grande, confira primeiro se o tórax encolheu. Preserve a posição das solas no chão.
3. **Roupa.** Registre uma vista da frente, diagonal, lado, costas e diagonal posterior. Separe manga, punho, painel, barra e objetos. Anote onde a barra termina em relação ao joelho. Respeite a continuidade de alças e costuras. Cubra o volume oculto sob os braços. Verifique a ordem de desenho da cauda, da rede e dos dedos em lados opostos. Teste a troca de roupa sem carregar mãos ou acessórios do traje civil.

## Evidência e reprovação

Para cada vista, anote fase, peça, desvio, correção e pendência. Compare contato, passagem, apoio oposto e retorno. Veja os 20 quadros, depois reproduza a caminhada e a ação de ofício. Varie o fundo e confira o tamanho na câmera. Se o original variar entre vistas, registre a diferença. Não compense esticando a peça. Reprove cortes, juntas abertas, roupa que encurta ao virar, acessórios que flutuam ou silhueta irreconhecível mesmo quando todas as medições automáticas passarem.

Caso Sael NE: o cabelo termina sobre a gola, a alça cruza o dorso e a barra cobre a parte alta das pernas. Na pesca a mão solta a rede. As medidas de Sael não são valores padrão para outros corpos.

Na caminhada, marque cada costura em coordenadas relativas à gola. Compare os 20 quadros, inclusive o retorno ao primeiro. Um ombro que desliza durante o balanço da mão reprova a vista. Verifique o arco do punho, a ligação entre manga e antebraço, os dedos na alça e o contato da ferramenta durante o ofício. Para Sael, reproduza a diagonal sudoeste e rode o teste de encaixe em prototipo/testes/elenco.test.cjs.

## Protocolo do Sael aprovado

1. Sobreponha as guias de chão, quadril e gola nas cinco vistas nativas e nas três espelhadas. Confronte frente e NE no mesmo zoom. Para a folha atual do Sael a altura média na cidade é cerca de 42 px. A versão de 45 px parecia boa no perfil e grande demais em NE.
2. Faça um molde por vista com cabelo e chifres inteiros. O início do painel do tórax deve ficar abaixo da mandíbula da fonte. Inspecione o painel sem cabeça. Uma segunda boca, alça, mão ou queixo exige corrigir o recorte.
3. Fixe as duas mangas no referencial do tórax. Avance o peito em relação à bacia na direção do passo e leve a cabeça junto. Preserve o pivô da manga, sobreponha antebraço e punho, e deixe a mão ocupada respeitar o objeto. Verifique manga, dedos, cauda e barra separadamente em cada mudança de profundidade.
4. Se a diferença de porte persistir no ciclo completo, aplique um único fator uniforme por figurino e ajuste a base à parte. Se houver divergências de sinais opostos entre vistas, examine a folha original antes de alterar o fator. Faça transições entre andar, parar, agir e vestir armadura. A troca de roupa não deve trocar a anatomia.
