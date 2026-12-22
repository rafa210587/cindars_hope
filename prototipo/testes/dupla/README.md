# Dupla articulada

Estudo optativo do protótipo. A referência é ../evidencia/estilos-gurd/estudo-dupla.png a partir da raiz de testes. Os cinco atlas transparentes em teste são carregados pelo cenário --dupla. Não há alteração do save, inventário, Unity ou visual padrão.

O cenário compartilha o controlador de câmera, a projeção de profundidade de Piloto, a ordem de desenho de Oficina e os equipamentos de HeroiEquipado e GrupoCampanha. A cabeça e o tronco usam cinco vistas e três reflexos. O braço próximo cobre o peito conforme a pose. O acabamento do cotovelo em caminhada aproxima a dobra da linha entre o ombro e a mão. Na caminhada, a mão permanece no ponto original. No ataque do novo Gurd, o ajuste lateral acontece antes da solução de empunhadura. A cabeça desenhada segue o peito. A armadura de aço usa a arte de equipamento existente e mantém a nova cabeça.

Na raiz, com os mesmos requisitos de testes/estilos-gurd, execute

```powershell
node prototipo/testes/auditar-articulados.cjs
node prototipo/testes/piloto-empunhadura.cjs
node --test prototipo/testes/arsenal-visual.test.cjs
foreach ($acao in 'andar','trabalho','luta','equipar','machado','guarda') {
  node prototipo/testes/estilos-gurd/capturar.cjs $acao --dupla
}
node prototipo/testes/dupla/montar.cjs andar trabalho luta equipar machado guarda
node prototipo/testes/estilos-gurd/capturar.cjs luta --dupla --auditar
node prototipo/testes/dupla/validar-gurd.cjs
node prototipo/testes/dupla/validar-silhuetas.cjs
```

A montagem verificou 160 quadros de caminhada na fazenda, 144 da picareta, 544 por arma de ataque leve e pesado na mina (mundo 713, piso 20) e 160 de caminhada com troca de equipamento. Conferiu a direção da caminhada, os quadros de pose, a igualdade dos pivôs de pés e ombros e o contato das mãos com o cabo nas novas poses e os IDs esperados na troca. São oito direções por vídeo. Os testes do arsenal e da empunhadura cobrem o sistema compartilhado.

Só há um controlador de deslocamento. A captura posiciona quatro versões em paralelo e usa pintura direta na mina para acomodar a largura extra. O herói usa a espada de ferro e Gurd usa o martelo ou o machado de aço. Mineração e ataques são gestos visuais sem coleta, inimigos ou dano. A rocha ao norte fica deslocada para aparecer atrás da cabeça. A ferramenta fica parcialmente oculta nessa vista. A troca visual programada usa armadura pesada e machado de aço entre os quadros 20 e 139. Outros conjuntos, inventário e oclusão no jogo normal permanecem fora deste ensaio.


A revisão do Gurd usa gurd.png para o tronco e o contorno do braço. O torso de costas vem de corpos.png para manter a anatomia dorsal. A checagem das 1.088 poses mede a distância do centro da cabeça ao segmento projetado do cabo e ao centro da parte metálica. Verifica o comprimento dos dois segmentos dos braços e a separação dos punhos no espaço local. É uma aproximação geométrica complementada por inspeção visual. O ensaio de silhuetas complementa essa medição com as máscaras reais de desenho. Os rostos vêm de rostos.png e as mangas e a camisa do protagonista de heroi.png.


## Sael e Brumdar com arte própria

Abra prototipo/personagens.html e selecione o personagem. O botão Novo desenho mostra o atlas sael-brumdar.png de 30 peças, montado por estilo-npcs.js com os pivôs da mesma simulação. Revisão anterior conserva as peças nativas com ajustes de pose. Em ambos os casos a coluna esquerda é o modelo de controle de GrupoCampanha.equipped. A visualização é uma bancada na câmera do protótipo e preserva a aparência padrão da campanha.

Para reproduzir na raiz, depois de rodar os simuladores do projeto, use os comandos abaixo.

~~~powershell
foreach ($modo in 'andar','trabalho','luta','guarda') {
  node prototipo/testes/estilos-gurd/capturar.cjs $modo --dupla --estilo
}
node prototipo/testes/dupla/montar-npcs.cjs --estilo andar trabalho luta guarda
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --estilo --quadros
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --estilo --fidelidade
node prototipo/testes/estilos-gurd/capturar.cjs guarda todos --dupla --estilo --catalogo
node prototipo/testes/dupla/validar-npcs.cjs --estilo
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria
~~~

Em camadas.csv, changed mede quantos quadros têm pixels diferentes após alinhar os recortes. Em --estilo, rosto exige igualdade com a folha original. Roupa e pernas devem usar as novas peças. Na versão --npcs, fidelidade.csv exige igualdade das peças nativas. Em ambos, a revisão da qualidade e da anatomia exige inspeção das capturas. O catálogo usa a caixa de 50 × 50 do rosto original. Equipamentos alternativos preservam as peças da armadura equipada. Na revisão visual confira os casacos nas duas diagonais de frente, o punho de Sael em NE nos quadros de luta 218 e 258 e o martelo de Brumdar na preparação do reparo em 72, 104 e 136.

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

### Contato no combate jogável

Execute na raiz, com Chrome local e FFmpeg no diretório usado pelos outros montadores.

```powershell
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --duelo-fio --filmar --livre
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --duelo-fio --filmar
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --duelo-fio --filmar --livre --gurd
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --duelo-fio --filmar --livre --brumdar
node prototipo/testes/dupla/montar-duelo.cjs
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria
```

O herói enfrenta um kobold isolado na caverna, a dois pixels do limite interno de alcance. Cada rodada cobre duas armas, dois pesos e oito rumos. Na livre, o abate conserva a silhueta durante a pausa de contato. No controle, ele se aproxima com 200 PV e contra-ataque adiado. Gurd e Brumdar usam o equipamento e a IA de GrupoCampanha a 29 px do alvo. O herói fica parado, as técnicas ficam em recarga e o próximo ataque é adiado para isolar a perda de vida. O simulador seleciona o pesado após a IA iniciar um básico, mantendo a potência básica do aliado. A IA não escolhe pesado sozinha. O simulador abre a partida com `index.html?articulados=1` e zoom de 1,48×. O parâmetro carrega Dupla, RigNpcs e estiloNpcs da galeria. Sem ele, a aparência padrão continua disponível. A fase do dano corresponde ao quadro 13 ou 29 do ciclo original. Na aproximação e no retorno, o ângulo da lâmina e o braço de apoio acompanham o alvo. A captura compara tronco, cabeça e punho dominante com a pose sem correção e registra as folhas efetivamente desenhadas. O montador recusa as folhas antigas e gera `duelo-rig-*.mp4`.

A perda de PV deve ocorrer no primeiro passo de 10 ms que atinge o tempo programado. O montador verifica essa regra, o rumo, a ausência de dano repetido, o contato no passo da perda de PV e no primeiro quadro gravado com essa perda. Confira também duelos.csv para a sobreposição da superfície ativa com a silhueta opaca do inimigo, com tolerância de um pixel. A amostragem é de 10 ms perto do dano e de 40 ms no restante do vídeo. Sobreposição em projeção pode ocorrer antes do golpe. Contato indisponível significa ausência de evidência. A faixa amarela marca o primeiro quadro a partir do dano a 25 fps.

Na rodada inicial, os 64 ataques respeitaram o relógio. No controle houve contato no dano em 20 de 32 casos e dentro de 40 ms em 29. Verifique especialmente o espadão ao sul nos dois pesos e a sudeste no pesado.

### Elenco equipado

Abra `personagens.html` para escolher um dos 30 companheiros de Grimorio.kits. O botão Experimentar equipamento abre a ficha do mesmo NPC em `companheiros.html?articulados=1&npc=npc_sael` (exemplo). A prévia da campanha usa `index.html?articulados=1`. Sem o parâmetro a apresentação original é mantida.

O Sael usa RigNpcs e a paleta da própria folha, com os encaixes de arco da galeria. Os demais companheiros sem atlas exclusivo conservam o retrato, as peças e o porte de ElencoArticulado. Compartilham as curvas de movimento compatíveis do herói. Os trajes alternativos respeitam os slots do catálogo. No acesso por arquivo local, quando o navegador bloqueia a leitura dos pixels, o atlas de Sael e Brumdar aparece sem a correção de paleta. As capturas são feitas com HTTP local.

Execute na raiz, na ordem abaixo. Para uma prévia individual, acrescente `--npc=npc_sael` ao primeiro comando. O lote completo precisa dos 30 personagens.

```powershell
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig
node prototipo/testes/dupla/montar-elenco.cjs
node prototipo/testes/piloto-protagonista.cjs --companhia --elenco-rig
node prototipo/testes/piloto-protagonista.cjs --companhia --elenco-rig --local
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria --companhia
```

O cenário verifica a geometria em quatro instantes de 1.024 casos por personagem. Percorre separadamente os modelos de armas com leve e pesado ou mira e disparo, trajes em repouso e marcha, escudos em guarda e ataque, e capas em marcha. Não é um produto cartesiano de todos os equipamentos. Os vídeos registram cinco conjuntos por NPC usando GrupoCampanha.equip, members e draw, na transformação da câmera da caverna com zoom de 1,48×. Cada quadro compara oito direções no mesmo ponto do chão. O teste confere o rig, o equipamento, os braços e a presença da função de retrato durante a pintura. As trocas e os ataques são dirigidos pelo simulador. Estes vídeos não medem dano, trajetória de projétil ou decisões de IA. Use o cenário de contato para esses duelos.

## Combate individual dos 30 companheiros

Na raiz, com os atlas e o FFmpeg local do montador de equipamento disponíveis, execute

```powershell
node prototipo/testes/auditar-articulados.cjs
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig
node prototipo/testes/dupla/montar-elenco.cjs
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --combate-elenco
node prototipo/testes/dupla/montar-combate-elenco.cjs
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria --companhia
```

Os dois cenários aceitam `--npc=npc_brumdar,npc_gurd` para repetir um subconjunto. O montador completo requer os registros dos 30 e reaproveita vídeos atuais. A página é `prototipo/personagens.html`. A luta e o mostruário têm controles próprios.

Caverna de semente 713 com piso livre, câmera do jogo em 1,48×, batedor kobold com 26 PV e IA ativa. O herói parado atrai o inimigo. Um aliado por vez usa a arma inicial do grimório e inicia o ataque pelo fluxo da campanha. Distância inicial de 29 no corpo a corpo e 76 à distância. As técnicas ficam em recarga. São oito reinícios independentes na ordem L, NE, N, NO, O, SO, S e SE. O vídeo amplia o recorte da câmera por vizinho mais próximo e adiciona legendas. Cada trecho tem 32 quadros a 25 fps. A simulação mede a primeira perda de PV em passos de 10 ms. O primeiro quadro de vídeo com dano pode vir até 30 ms depois.

Resultado observado em 21/12/2026 — 240 ataques básicos com a redução única de PV esperada na janela de impacto, arma e direção verificadas. Nos 72 golpes de martelo ou espada, a pose 13 coincidiu com o dano e houve amostra da cabeça do martelo ou lâmina sobre a máscara opaca do inimigo, com tolerância de um pixel. Tovin e Nimble falharam em N e NO antes da correção do cabo. A máscara não prova visibilidade depois da sobreposição de cabelo, corpo, efeitos e interface. Nos outros 168 ataques a medição é temporal, sem validação geométrica de projétil.

As pranchas individuais em Library/Revisao30 comparam o atlas civil, passo, ataque e troca. Os subdiretórios guardam as oito sequências, log.json e impacto.png. As notas de revisão por personagem ficam em prototipo/evidencia/combate-elenco/revisao.js. Inspeção de quadros selecionados, sem aprovação humana do lote. Esta simulação cobre o protótipo com articulados=1. Não cobre Unity, todas as técnicas, pesados dirigidos, obstáculos ou todas as combinações de equipamento.

## Pesado e técnica em 30 kits

Em 21/12/2026, na raiz, com as entradas e o FFmpeg do mostruário, rodei os seguintes cenários. A captura foi dividida em subconjuntos por --npc e repetida depois das correções.

```powershell
node prototipo/testes/simular-habilidades-dupla.cjs
node prototipo/testes/simular-tecnicas-caverna.cjs
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --tecnicas-elenco
node prototipo/testes/dupla/montar-tecnicas.cjs
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria --companhia
```

- Em efeitos.csv, 30 kits por 12 técnicas ativas por oito rumos. Foram 2.880 verificações do efeito esperado no cenário isolado e 720 exclusões de passivas da fila de técnicas. As 90 entradas passivas também passaram pela verificação de maestria.
- Em caverna.csv, o simulador usa o terreno da semente 713, no primeiro piso, e o batedor kobold gerado pelo jogo. Cada uma das 2.880 ativações passou por Aventura.tick com passos de 50 ms. O batedor isolado fica a 29 unidades, com 200 PV e a próxima ação adiada por 10 s. O herói começa ferido e com arma avariada. As outras técnicas ficam em recarga. N1 prepara o eco das técnicas N2 e N4. São 1.512 alvos inimigos, 1.296 ativações no próprio companheiro e 72 no herói. Confere escolha, alvo, direção e conclusão dos pulsos.
- Em videos.csv e nos MP4, a câmera do protótipo usa articulados=1, terreno livre e inimigo ativo, em simulações independentes com passos de 10 ms. A esquerda mostra a carga dirigida de espada ou martelo, o dano básico real e o kobold com 26 PV. Os 21 usuários de arma à distância equipam espada para esse exercício. Os 240 golpes tiveram sobreposição com tolerância de um pixel no instante de perda de PV, na pose 29. Os seis desvios de Pip, Renko e Tibbet em N e NO foram corrigidos e repetidos. A direita mostra uma técnica selecionada por kit em oito rumos, com a arma própria e o batedor com 200 PV. A ativação da técnica pode anteceder o dano. Em habilidades de suporte o ataque básico pode causar dano no mesmo turno. O clipe de 1,92 s não garante exibição de todos os pulsos. As 30 gravações contêm 7.680 quadros. A cobertura das demais técnicas está nos dois simuladores.
- A inspeção visual usou quadros selecionados de tensão, recuperação e contato. Em Renko e Mara o recorte da roupa civil incluía parte de uma mão e um livro. A segunda revisão confirmou a correção em N e L, respectivamente. A pega de Alaric e Savra foi também conferida sem interface no mostruário, porque a barra do inimigo sobrepõe o punho em algumas poses. A revisão não equivale a aprovação humana ou validação em Unity.

## IA da campanha com arma própria

A seleção atual passa por GrupoCampanha.advance e Grimorio.allyIntent. O modo Decisão da IA da galeria é a referência para a campanha. O ensaio dirigido anterior permanece para comparar animações e não descreve a capacidade atual da IA. Não há mudança de save ou Unity.

A IA prioriza socorro urgente, finalização de um inimigo com pouca vida e a janela de recuperação. Se houver tempo para carregar, o pesado leva de 0,78 a 1,05 s até o impacto previsto. Caso contrário a IA prefere um leve. Sem abertura, avalia as técnicas disponíveis e pode continuar um leve conectado no mesmo alvo durante dois segundos. Não inicia essa continuação com o herói abaixo de 35% dos PV ou diante de um aviso de ataque próximo. Um atirador distante pode carregar contra um inimigo que está mirando longe dele. O pesado aplica 1,5 vez a potência básica antes das defesas e amplia a espera entre golpes em 0,45 s. Estes valores são escolhas de balanceamento para playtest.

```powershell
node prototipo/testes/simular-tecnicas-caverna.cjs
node prototipo/testes/simular-habilidades-dupla.cjs
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco
node prototipo/testes/dupla/montar-ia.cjs
node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria --companhia
```

Semente 713, piso 1. Foram 1.312 decisões controladas, 2.880 ativações isoladas e 480 encontros livres de até 15 s com um batedor kobold ou goblin coletor de 200 PV. As sequências em livre.csv registram intenções iniciadas. O leve e a técnica apareceram em todos os encontros e o pesado em 472. Maelor manteve distância curta no início para obter o eco e dispensou a carga nos oito encontros livres com o kobold. Os 30 escolheram os três tipos em cada rumo considerando ambos os inimigos.

Em ia-elenco/videos.csv há 720 encontros independentes com o batedor de 200 PV e o kit liberado, na câmera de jogo. A recuperação inicial foi configurada em 0,50 s, 1,42 s ou ausente. O capturador não escreve o golpe ou a técnica. Foram 240 leves, 240 pesados e 240 escolhas de habilidade. O arco usa shot com sustentação extra na carga. Renko e Yael usaram a adaga secundária do próprio kit para a técnica. Cada trecho exibe 24 quadros de 60 ms. A marca temporal indica a primeira perda de PV para ataques e a ativação para habilidades, inclusive suporte. Contato geométrico conferido nos 144 leves e pesados de espada ou martelo. Para disparos e magia o registro temporal não comprova contato de cada pixel.
