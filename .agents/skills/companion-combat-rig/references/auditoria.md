# Auditoria reproduzível e gravação

Use Node, Chrome ou Edge local e FFmpeg. Confira `CHROME_PATH` e a localização do executável em `prototipo/testes/dupla/montar.cjs`. Execute na raiz. Preserve uma cópia dos vídeos, JSON e fontes anteriores em uma pasta exclusiva de trabalho antes de repetir o mesmo modo. O capturador sobrescreve a saída. Use a mesma semente, câmera, ordem de personagens e relógio nas duas versões.

## Começar pelos simuladores

```powershell
node prototipo/testes/auditar-articulados.cjs
node prototipo/testes/simular-movimentos-dupla.cjs
node prototipo/testes/simular-habilidades-dupla.cjs
node prototipo/testes/piloto-empunhadura.cjs
```

Confira os atores abrangidos pela skill principal. Para o estudo do herói e do Gurd, execute a seguir o cenário no próprio navegador antes e depois da alteração. Para outro NPC, adapte os atores antes da primeira medição.

```powershell
node prototipo/testes/estilos-gurd/capturar.cjs guarda todos --dupla --catalogo
node prototipo/testes/dupla/validar-catalogo.cjs
```

- Confira `Library/EstilosGurd/dupla-guarda/catalogo-todos.json` e `prototipo/evidencia/dupla/auditoria.csv`. O argumento `todos` aceita também arma, armadura, escudo, itens ou habilidade para investigar. Um filtro gera outro JSON. O validador lê exclusivamente o arquivo completo. Confira a data e o código de saída.
- Em `catalogo.js`, liste modelos de `Mostruario.slots` e cruze com `AventuraDados.items` e `ForjaJogo.model`. Registre os aliases. Verifique qual desenho o renderer resolve. Broquel e pipa compartilham a arte redonda nesta versão. A pá usa gesto próprio. Teste cada arma em repouso, marcha, saque, ataques e guarda ou mira e disparo, depois ao guardar. Teste escudos com espada compatível e cada armadura em repouso, marcha e golpe leve. Registre combinações adicionais de risco. O cenário básico não cobre o produto cartesiano.
- Em `habilidades.js`, cruze Grimorio, habilidades e feitiços antigos e o kit individual. Confira arma permitida, nível, grau e duração até o sampler voltar ao repouso. Use o gesto real nas oito vistas. Separe passivas, gestos repetidos, efeitos e ações efetivamente escolhidas pela IA.
- Ao ampliar o elenco, ajuste `banco`, `b.views`, `load`, o gerador de habilidades, `mostra.js` e os atores e contagens esperados em `validar-catalogo.cjs`. Derive a expectativa do inventário e do kit antes de ver o resultado. Preserve as verificações de regressão da dupla. Confira IDs, ausência de duplicatas, oito direções distintas por ação, quadros finitos e a peça visível. Para NPC sem kit, registre a ausência sem inventar golpes.

## Interpretar as medições

`arm` mede erro de comprimento dos segmentos locais. `gap` mede a diferença entre distância dos punhos e empunhadura compartilhada. Ambos devem ficar abaixo de 0,001 neste rig. Verifique o quadro 10 de espada leve para sudoeste e os giros C05, C10, C13 e P1 do Gurd. Confira também o espaço projetado, especialmente o encaixe dos dedos e o recorte do cotovelo.

`touch` e `core` contam quadros com sobreposição das máscaras de arma e cabeça antes da oclusão, usando alfa ≥ 128 e raio central de 8. `shield` mede o escudo separadamente. `max` é a maior área de interseção e `peak` indica o quadro. `visible` compara pixels totalmente opacos do rosto isolado com a composição final na grade nativa. `empty` acusa recorte de cabeça vazio. Investigue qualquer alteração visível. Mesmo com `visible` zero, reveja picos, pontas saindo pelo outro lado, bordas translúcidas e saltos entre quadros. Uma arma atrás do corpo pode ter interseção legítima.

## Gravar e revisar

```powershell
foreach ($acao in 'andar','trabalho','luta','equipar','machado','guarda') {
  node prototipo/testes/estilos-gurd/capturar.cjs $acao --dupla
}
node prototipo/testes/dupla/montar.cjs andar trabalho luta equipar machado guarda
node prototipo/testes/estilos-gurd/capturar.cjs luta --dupla --auditar
node prototipo/testes/dupla/validar-gurd.cjs
node prototipo/testes/dupla/validar-silhuetas.cjs
node prototipo/testes/estilos-gurd/capturar.cjs guarda todos --dupla --mostra
```

O ensaio estrito a 3× exige zero interseções para espada do herói, martelo e machado do Gurd e picareta dos dois. Confira os logs de todos os modos na mesma revisão. Use o cenário de mina 713, piso 20, ou a fazenda para caminhar. Assista na escala jogável e repita o contato em ampliação inteira. Em `luta.mp4` a ordem é herói padrão, herói em estudo, Gurd em estudo e Gurd padrão. Para comparar duas revisões, recorte a MESMA coluna de cada vídeo sincronizado. São 24 quadros leves e 44 pesados por vista a 30 fps, na ordem S, SE, L, NE, N, NO, O, SO.

`--mostra` produz armas, protecao e habilidades em `prototipo/evidencia/dupla`. Os vídeos alternam direções por grupo para facilitar a revisão. A auditoria percorre todas. Para focar uma vista, fixe a direção em uma cópia de trabalho da sequência de `mostra.js`. A câmera usa o canvas do mundo com poses controladas. Mostre separadamente combate real, IA, dano e VFX se forem parte da entrega.

Registre versão, cenário, entradas, esperado, observado, limitações e links. Informe os casos restantes por ator, ação, direção e quadro. Não estenda resultados para outros NPCs, Unity ou escolhas da IA sem simulação correspondente.

## Amplitude, braços e identidade

Preserve a revisão anterior antes de gravar. Compare o mesmo kit, fase e vista com o original e com a revisão anterior. No teste de mina 713, piso 20, gere luta e machado da dupla, depois luta de Sael e Brumdar com --estilo. Rode na raiz

~~~powershell
node prototipo/testes/estilos-gurd/capturar.cjs luta --dupla --estilo --arco
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --estilo --fidelidade
node prototipo/testes/dupla/validar-amplitude.cjs
node prototipo/testes/dupla/validar-gurd.cjs
node prototipo/testes/dupla/validar-silhuetas.cjs
~~~

- Meça o maior deslocamento entre duas posições da ponta projetada por arma, direção e golpe. Em amplitude.csv, Original é o personagem da campanha na mesma tomada controlada. No vídeo individual do Gurd a esquerda é a revisão articulada anterior. Confira separadamente preparação, contato, retorno e maior salto entre quadros. Revise o norte e as duas diagonais mesmo que a média passe.
- Para o Sael, pinte o quadro completo e repita omitindo um braço de cada vez. Em arco.csv, bow e string contam pixels alterados na composição 160 × 144. Os limites locais de 75 e 10 pixels valem para o arco de aço desta captura. Confira também se a manga liga o ombro ao cotovelo, se a mão alcança a corda e se a arma permanece legível atrás do rosto. Inspecione as oito vistas com o vídeo pausado e em velocidade normal.
- Exija igualdade dos retratos alinhados em camadas.csv. Preserve paleta, chifres, cabelo, tranças e proporções. Compare também o personagem composto, pois a ponta da barba do Brumdar é desenhada no passe costas e não aparece no teste isolado de rosto. Inspecione NE e NO nos quadros 218, 247 e 354. Separe diferença de pixels de aprovação artística.

## Regressões de arco, barba e direção de impacto

No cenário de luta na mina, antes de aprovar uma versão rode também

~~~powershell
node prototipo/testes/estilos-gurd/capturar.cjs luta --dupla --estilo --impactos
node prototipo/testes/estilos-gurd/capturar.cjs luta --dupla --estilo --arco
node prototipo/testes/dupla/validar-amplitude.cjs
~~~

- Compare a arma sólida a 3× com o retrato isolado, antes da oclusão. As faíscas ficam no filme e no catálogo geral. Em impactos.csv a máscara da arma usa nível zero para excluir partículas. Reprove interseção mesmo quando a cabeça for desenhada por último. No kit de Brumdar o martelo bromeciano tem lâmina brilhante. Teste também o machado de aço.
- Para norte verifique a profundidade em relação ao peito, avanço projetado e o quadro anterior e posterior ao contato visual. Nos dois personagens a arma deve passar acima da cabeça e depois descer em direção ao alvo. Revise a subida, os ápices 278 e 310, os contatos 284–286 e 324–326 e o retorno até 339. Não inferir acerto ou dano da animação.
- No arco em NO verifique a linha ombro, cotovelo, punho e a ordem das camadas. Em 340, 366 e 381 a mão da corda não pode cruzar o dorso. Confira a soltura e o retorno em 397–407. Diferencie uma mão parcialmente encoberta de uma manga sem articulação. A medição de pixels em arco.csv complementa a revisão visual.
- O vídeo contato.mp4 usa as colunas direitas dos filmes congelados em Library/Contato e das capturas novas. Preserve novo-sael-luta.mp4, novo-brumdar-luta.mp4 e gurd-maos.mp4 antes de filmar. Monte com node prototipo/testes/dupla/montar-contato.cjs.

## Guarda e sentido do golpe

Na mina 713, piso 20, registre a posição inicial, preparação, aproximação, contato e retorno. Compare em especial o sudeste nos quadros 68 a 135. O quadro 68 de Brumdar voltado para a direita com a arma esticada atrás dele é uma regressão, mesmo que o diâmetro da trajetória seja grande.

Após --impactos rode node prototipo/testes/dupla/validar-trajetorias.cjs e depois de gravar os vídeos rode node prototipo/testes/dupla/validar-amplitude.cjs. Confira trajetorias.csv nos 64 ciclos de Brumdar e Gurd. As coordenadas são relativas ao peito. Lado mede o afastamento lateral mínimo no lado escolhido, avanço é a projeção horizontal e em profundidade na direção do alvo. Curso mede a diferença vertical da preparação até o contato. Em N a ponta desce na tela enquanto avança em profundidade. Reprove uma pancada que parte do chão e termina no alto do ombro. Os limites do cenário são específicos desses kits. Para outro golpe, identifique o plano e a direção da varredura antes de definir as verificações.

A amplitude do original continua no relatório. A comparação de diâmetro isolada premiava uma arma começando do lado oposto. Confira também direção, continuidade, pega, alcance da articulação, máscara da cabeça e os frames do filme. Para repetir a comparação entre revisões, congele as colunas do estudo em Library/Golpe antes de regravar e execute node prototipo/testes/dupla/montar-golpe.cjs. A comparação com a campanha permanece nos vídeos principais.

### Verificação de movimento, martelo e machado

- Use o controle do próprio estudo anterior e o mesmo ângulo da câmera. Reproduza a 30 fps e em meia velocidade. Para cada uma das duas armas e dos dois personagens acompanhe a sequência completa de frente e de costas, incluindo a ligação entre leve e pesado. Peça revisão independente da evolução do gesto. Registre se foram vistos somente quadros, sequências, vídeo ou partida.
- Em N compare a ponta com o topo da máscara real de cabelo no ápice e com a posição de contato à frente. Confira a descida contínua, sem inversão, e o afastamento do cabo. Um único quadro de contato não prova a elevação. O teste usa alturas relativas ao peito e a profundidade local da arma. Inspecione também os recortes finais para detectar corte no topo.
- Em S e N o teste remove um braço por vez, incluindo o passe da ombreira, e mede a mudança no quadro composto. Os 85 pixels de cada lado na composição de 160 × 144 são um alarme de oclusão destes kits. Verifique também braço, cotovelo, antebraço e mão no cabo. Uma ombreira visível sozinha não basta. Repita em guarda, preparação, descida e retorno. Registre os resultados de imagem separadamente da simulação de dano.
- Em S, no ápice e nos dois quadros de cada lado, confira se o antebraço atravessa o peito até a mão. Em `validar-trajetorias.cjs` o teste exige que o braço direito altere pelo menos 16 das 18 colunas centrais da faixa de cruzamento nesses cinco quadros. O alarme complementa a inspeção visual. Confira se a barba não encobre o antebraço, se os olhos ficam livres e se a segunda mão envolve o cabo.
- Para repetir o comparativo, antes de regravar copie `novo-brumdar-luta.mp4` e `gurd-maos.mp4` da galeria para `Library/Alto/`. Após a montagem dos dois filmes novos, rode `node prototipo/testes/dupla/montar-contato.cjs --alto` e `node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria`. O teste de reprodução não substitui o parecer visual.

### Leve e pesado

- Compare os dois golpes lado a lado em segundos reais. Use `Piloto.duration` e preserve o instante de contato da ação. O leve volta à guarda enquanto o pesado termina de carregar. Confira o arranque, o contato e a recuperação. Não force um arco de martelo em uma estocada, conjuração ou disparo.
- Para o martelo e o machado de Brumdar e Gurd, mantenha a preparação acima da cabeça no norte. No sul confira também se o cabo se projeta para fora das botas. O curso vertical da preparação ao contato do pesado precisa superar o leve em pelo menos 10% no mesmo kit e direção. Esse limite se aplica ao estudo desses dois golpes.
- Rode `node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --tempos` para medir as armas do herói e do Gurd. O CSV usa a maior distância entre dois pontos projetados em relação ao peito, sem o avanço do corpo. Isso não inclui o alcance do passo da lança, a corrente livre do mangual ou os efeitos mágicos.
- Gere a comparação com `node prototipo/testes/estilos-gurd/capturar.cjs guarda pesos --dupla --estilo --mostra`. O filme usa um modelo por família e personagem, oito vistas de cada uma das dez famílias com leve e pesado. Arco e besta usam mira e disparo.
- Nas oito famílias restantes execute `node prototipo/testes/estilos-gurd/capturar.cjs guarda golpes --dupla --catalogo`, depois `node prototipo/testes/dupla/validar-golpes.cjs` com tempos.csv da mesma revisão. O teste compara o curso da ponta projetada por modelo, ator e direção. Verifica comprimentos dos braços, distância entre as mãos, pixels opacos do rosto preservados e ausência de interseção das máscaras isoladas para espada e espadão. Nas outras armas, examine as sobreposições registradas no CSV por fase, inclusive a mão secundária e a corrente.
- Veja com atenção o braço que cruza o peito na preparação frontal, o rumo da lâmina no norte e as margens da investida da lança. A pegada medida no esqueleto não garante a leitura na composição. Confira também o filme a 20 fps e os oito botões de direção na galeria.

### Orientação da superfície de ataque

- Use `node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --estilo --fio` e `node prototipo/testes/dupla/validar-fio.cjs`. Confira os 64 ciclos de machado e espadão no arquivo fio.csv. O teste lê os pontos desenhados em pixels, incluindo o arredondamento.
- No machado, o vetor do dorso para a borda curva precisa acompanhar a descida do fio nos quatro quadros anteriores ao contato. No espadão, a ponta deve avançar no rumo projetado a partir da guarda no contato e nos quadros vizinhos. A orientação na tela não comprova colisão com inimigos. Verifique o arco, as duas mãos e a aproximação em câmera lenta.
- Para comparar versões, preserve pesos-axe.mp4 e pesos-great.mp4 da galeria em Library/Alto como antes-fio-axe.mp4 e antes-fio-great.mp4 antes da captura nova. Depois rode `node prototipo/testes/dupla/montar-fio.cjs`.
