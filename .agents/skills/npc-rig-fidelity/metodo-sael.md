# Método do Sael para manequins articulados

A referência técnica é SaelCamadas em prototipo/elenco-articulado.js. Leia views, layer, arms, attach, fit, tail e net e a chamada em draw. Confira a versão real em jogo. Uma função existente que apenas o catálogo invoca ainda é um estudo.

## 1. Verifique a base antes de copiá-la

Abra o PNG sem o renderizador, a arte de identidade aprovada e a última montagem aceita. Separe uma grade de cinco linhas por cinco colunas, com margem e fundo claro e escuro. Amplie por múltiplos inteiros sem suavização. Revise todas as células, incluindo o último contato de volta ao primeiro. Identifique na própria fonte riscos de corte na borda e defeitos internos. Procure membro ausente ou duplicado, máscara reta na barba, queixo repetido na gola, salto de altura, inversão de mão ou lado de uma alça, crista torta e volume perdido nas costas.

Marque cada peça por vista como íntegra, ocluída de propósito, defeituosa ou sem referência. Em caso de dúvida, confira a célula anterior, a seguinte e o outro lado. Um braço escondido atrás do peito precisa reaparecer quando avança. Uma linha horizontal que atravessa cabelo sem oclusor reprova a base. Se o defeito existe no PNG, use uma célula íntegra do mesmo personagem e do mesmo lado. Reconstrua o trecho coberto e confira luz, contorno e material antes de animar. Registre a célula doadora e a divergência deliberada. Se não houver fonte válida, assinale a peça para redesenho. Não transfira o defeito ao manequim nem use a média da folha como aprovação estética.

## 2. Prepare referências comparáveis

- Abra os comparativos do [Sael NE](http://127.0.0.1:8785/testes/catalogo-npcs.html?comparar=1&estudo=1#npc_sael/walk/7) e [Sael anterior](http://127.0.0.1:8785/testes/catalogo-npcs.html?comparar=1&estudo=0#npc_sael/walk/7). Pause e iguale fase, câmera, escala e linha de apoio. O parâmetro estudo só alterna Sael. Para outro ID guarde a saída anterior antes de editar.
- No atlas de 96 px, marque chão y=93, centros de apoio, bacia, cinto, gola, extremidades da mandíbula, pupilas, topo e largura da cabeça, costuras, cotovelos, punhos, objeto e barra. Registre a largura separada de alças, capas e caudas. Compare também com o protagonista no mesmo chão.
- Use HabitantesAnimados.gait para os oito rumos e 20 fases. Leia a direção pela anatomia, nunca pelo índice isolado. A ordem das linhas neutras é frente, diagonal frontal, perfil, costas e diagonal traseira. Confirme as exceções de espelhamento em leftProfile e rightRear. Qualquer rotação que troque a mão dominante exige revisão.

## 3. Monte peças por vista

Faça cinco desenhos de encaixe, depois confira as oito projeções. Registre o centro e o topo de cada recorte, a âncora no osso e uma máscara que siga o contorno. Sael usa faixas [y, esquerda inclusiva, direita exclusiva]. Trace a borda esquerda em ordem e a direita de volta. Recorte dentro da célula. Amplie a peça sozinha e depois sobre o corpo. Confira o contorno real, pois um retângulo de leitura correto ainda pode conter uma máscara que corta a barba.

| Peça | Como montar e como reprovar |
| --- | --- |
| Cabeça | Conserve cabeça, orelhas, nariz, chifres e cabelo curto em escala uniforme. Separe as mechas que passam atrás do pescoço. Preserve a linha dos olhos. Reprove pescoço com fresta, tampa reta e rosto esticado. |
| Peito e gola | Prolongue a gola sob a nuca e o peito sob cada manga. Desligue a cabeça e procure olhos, queixo ou pele impressos no casaco. Desligue as mangas e confira se a base continua até as alças. |
| Casaco | Frente com painéis separados. Perfil e costas com tecido contínuo retirado de uma área limpa. A gola segue o esterno e o cinto acompanha a bacia. Apenas a barra arrasta no sentido contrário ao avanço. Reprove mão, bandeja ou rede impressa no tecido. |
| Braços | Guarde por vista e braço os deslocamentos da costura e do punho em relação ao peito. Dê espessura ao ombro sob a manga. Sobreponha manga, cotovelo e antebraço. Gire a manga pela costura. Confira luva e dedos em volta da pega. |
| Pernas | Preserve as duas trajetórias de apoio, inclusive diagonais. Recorte a barra sobre a canela e tire botas antigas da textura. Confira sola, sombra, largura da passada e pé traseiro nos dois contatos. |
| Objetos | Prenda a rede ao punho e a cauda à bacia. Refaça a ordem da cauda diante e atrás do tecido segundo a vista. Teste sem adereço para revelar duplicatas. Bandeja bilateral precisa das duas mãos no mesmo referencial. |

## 4. Reproduza a cinemática aprovada

Sael avança o peito a partir da bacia em até duas unidades do rig no perfil e uma na diagonal. A cabeça acompanha o peito, com um pequeno avanço do olhar. Zere a inclinação ao parar e durante o ofício. Ajuste esses valores ao porte observado. Não aplique o avanço duas vezes quando existir postura compartilhada.

No Sael o ângulo da passada é fase × π / 10. O braço livre usa amplitude 4 e o da rede −1,5. Some a oscilação horizontal à projeção de repouso. Calcule a queda vertical como √max(0, raio² − distânciaHorizontal²), com o raio medido entre costura e punho. Se a raiz saturar repetidamente, corrija o alcance. Posicione o cotovelo entre ombro e mão com desvio para o lado anatômico. No trabalho, preserve o punho resolvido pelo gesto. Teste o último quadro voltando ao primeiro. Confira se o mesmo braço aparece na frente e atrás segundo a profundidade.

A cabeça e o casaco do Sael usam a mesma conversão local 75/(96×0,85). O ajuste final uniforme de 0,93 e o apoio de 1,5 são exclusivos desse traje. O original mede em média 41,91 px na cidade. O estudo inicial chegava a 45,08 px e o calibrado a 41,83 px. Nunca transplante esses números para outro personagem. Use uma escala fixa por corpo e figurino. Se a vista frontal está menor e as costas maiores que a folha, investigue a variação da própria fonte e a posição das juntas antes de redimensionar.

## 5. Prove cada rota

Revise primeiro a caminhada isolada, com o catálogo sem o parâmetro comparar. Em Library/postura-npcs, <id>.png deve conter exclusivamente a saída do manequim e <id>-fonte.png exclusivamente a folha de referência. Examine as oito vistas de cada arquivo separadamente. Use a comparação lado a lado depois para localizar diferenças. Nunca aprove o articulado pela qualidade do original.

É proibido substituir a caminhada por células inteiras, ou animar um corpo pronto movendo apenas faixas recortadas. A folha fornece textura para peças presas às juntas. Confira articulacoes.json após o teste de postura. Desloque uma junta de cada vez dos dois lados, mantendo fase e direção e invalidando o cache. Exija mudança visível na peça esperada. Quando o rig calcular as juntas intermediárias, teste os alvos e confira visualmente a cadeia. Uma diferença de pixels só prova resposta ao movimento. Verifique também partilha de peso, oclusão, apoios, aderência das mangas e se o movimento se limita às peças conectadas.

Execute na raiz, com o protótipo servido na porta 8785, em PowerShell.

~~~powershell
node --test prototipo/testes/elenco.test.cjs prototipo/testes/habitantes.test.cjs prototipo/engine/manequim.test.cjs prototipo/testes/personagem.test.cjs
$env:PROTO_POSTURA='1'
$env:PROTO_LOCAL_HTTP='1'
node prototipo/testes/navegador.cjs
~~~

Abra Library/postura-npcs/porte.json, alturas.json, revisar.json e as pranchas por ID. A diferença de porte médio e a variação entre médias do topo devem ficar até 1,5 px cada. Investigue vistas com desvio absoluto de altura acima de 3 px ou de apoio acima de 2 px. A prancha mostra quatro contatos. Reproduza também os 20 quadros, a transição ao repouso, as curvas e os gestos em velocidade normal e lenta. Exija evidência da pose final desenhada, inclusive quando o pintor especializado substitui Piloto.pose. Avalie as duas mãos e a silhueta. Os números não verificam esses detalhes.

Compare civil, ofício, sono, aceno, companheiro e armadura quando disponíveis. No herói inclua ferramentas, escudo, golpes, arco, magia, montaria, posições de impacto e efeitos. Confira em jogo sem flags, com e sem roupa, se a troca muda subitamente a estatura ou deixa uma peça antiga. Teste cache ao alternar ID, pose, lado e figurino. Registre quais modos foram realmente reproduzidos.

## 6. Casos que reprovam o acabamento

- Brumdar NO e NE. Contorno da máscara passa por dentro da barba ou elimina a segunda trança.
- Gurd S, SE e perfil. O deltoide cobre o suspensório, o cotovelo se funde ao cinto, o punho desaparece durante todo o avanço ou os dois pés parecem uma perna.
- Mella O e costas. Tábua atravessa o braço, manga perde a cor, laço some ou sobra uma bota dentro da barra.
- Savra NE. Linha horizontal separa a nuca do tronco, ramo invade o rosto ou raiz da cauda sobe até as costelas.
- Sael SO e NE. Manga desliza com a mão, casaco encurta sobre as botas ou a rede reaparece no tecido.
- Eiran SE e SO. Uma segunda mandíbula aparece sob o queixo. Zrix NO e NE. A junção da capa corta a cabeça ou a cauda aponta para o lado errado.

## Ficha de entrega por ID

Guarde referência e revisão, células doadoras e defeitos de origem, rumos e fases, medidas antes e depois, encaixes e camadas efetivamente alterados, captura no catálogo e no jogo, testes executados, revisão visual independente e pendências. Registre separadamente base, montagem e animação. Se uma fase permanecer sem prova, escreva “pendente” e indique a vista. Aplicar apenas a escala ou o encaixe compartilhado não conclui o método.
