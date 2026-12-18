# Estúdio 53.1 · comparação de 17 de dezembro de 2026

**O objetivo de reconstrução integral do protótipo web segue em aberto.** Esta entrega é isolada. O uso em outras sessões e o projeto Unity permanecem inalterados.

## Provas e critérios

| Critério original | Resultado | Evidência |
|---|---|---|
| 1. Recriar o jogo inteiro a partir do editor vazio | Parcial | Cindar começou em Jogo livre. 670 ações de formulário, 21 tabelas, 247 imagens de elenco, atlas e criaturas, 101 plantas e 101 fundos. A campanha chega aos três finais. A equivalência de todos os sistemas e de todos os conteúdos ainda falha. |
| 2. Publicação independente | Passou | Os dois jogos abrem localmente. Os HTML exportados do editor vazio e os republicados após reabrir cada projeto coincidem byte a byte. A publicação contém apenas módulos da engine e dados. |
| 3. Equivalência visual, mecânica e de gravações | Reprovada | A galeria mostra as diferenças em três locais. A conversão dos dados web v2 é parcial. O relógio, a arena e o combate da mina ainda têm diferenças em relação ao original. |
| 4. Outro RPG com uma regra inédita | Passou | Orla de Cristal usa câmera isométrica, quatro fluxos, 169 operações e nenhum recurso externo. Uma função guarda uma nota numa fila. Três passos disparam um evento que consome a nota e muda o estado da luz. A torre exige esse estado. A batalha opcional aceita Brasa e respeita a recarga. |

## O que foi feito pelo editor

Os casos de prova partem de ModeloRotas nulo. provas51.cjs opera controles e seletores de arquivo do Chrome. A montagem usa artes e dados preparados previamente, sem carregar o JSON de um jogo pronto nem injetar estado no motor. A preparação dos materiais reaproveitou registros de autoria da edição anterior e extração automatizada dos catálogos de arte e das plantas do protótipo. O roteiro Montagem.html é uma ajuda para repetir os passos. Estudio.html abre sem roteiro. A automação dos testes e a criação das ferramentas exigiram programação.

A cópia tem quatro regiões, 27 construções, 31 rotinas, 33 pessoas na tabela social, 374 falas, 793 respostas, 28 lojas, 62 receitas, 178 tipos de inimigos e 45 habilidades. Há 367 registros de itens, incluindo três novos vínculos auxiliares. Todos os sete itens do RPG usam a mochila de Vida. Trigo, sementes de trigo e leite usam os códigos originais. A fazenda do RPG reúne dez lotes e o trigo amadurece após dois dias de rega. As quantidades de registros não são uma medida de fidelidade.

## Novidades verificáveis

As plantas de fazenda, cidade e sul têm 120 × 80, 150 × 100 e 128 × 72 células. A montagem aproveita dados de terreno, colisão e peças da referência. O editor permite ajustar as peças, os pontos de apoio e a escala. A arte dos interiores inclui 24 casas com 102 cômodos. A folha do protagonista tem 25 quadros. A moldura, mochila e relógio usam o estado da partida. O tempo normal avança em intervalos de cinco minutos e aceita espera de uma hora. As estações mudam a cada 28 dias. O conversor inclui a hora arredondada para baixo.

A mina em tela cheia inclui o fundo de cada planta, minimapa e golpes com recarga, vigor, guarda, esquiva e projétil. O protagonista começa com 100 de vida e golpes de 16 e 31. A campanha usa o combate configurado no projeto. A versão anterior usava atributos elevados. Os testes de vitória verificam a reprodução dos comandos na cópia.

## Diferenças que impedem a aprovação

- Mapas e arte. A cópia usa a câmera frontal elevada autorizada, com os demais projetos isométricos por padrão. O atlas incorpora portas, fachadas, vegetação e barreiras. Algumas casas que compartilhavam uma fachada têm lotes separados. Distribuição dos lotes, escala, decoração, esconderijos, planos de colisão e interiores ainda diferem. A prova visual é por captura, sem certificação de cada oclusão ou porta.
- Jogabilidade. Combate em arena e exploração em grade com ataques em tempo real não reproduzem as mesmas batalhas em movimento, fases de chefes, IA, equipamento individual nem todas as consequências das escolhas. Persistem diferenças nas rotinas, profissões, animais, preços, prazos e durabilidade.
- Interface e som. A moldura clássica possui barras dinâmicas de vida e mana, experiência e atalhos. Os menus, controles, música e vozes diferem.
- Gravações. A migração v2 lê região, coordenadas normalizadas, dia, ouro, nível, XP, vida, mana e itens reconhecidos. Seleciona uma célula alcançável próxima e conserva as coordenadas fracionárias até caminhar quando a célula da planta está acessível. A classe inicial limita vida e mana. O conversor agora recupera também dados dos equipamentos, técnicas, relações, tarefas, cultivos, animais, estoques e snapshots da expedição. Não há equivalência integral de hora, narrativa, efeitos de equipamento ou das mecânicas que usam esses campos. O arquivo de origem nunca é alterado. A restauração nativa da engine usa histórico com assinatura e validação.

## Expedição comparada

A coleção usada pelo editor contém 101 arquivos individuais da primeira expedição do mundo 971652028. O teste expedicao52.test.cjs compara as plantas com a saída do gerador do protótipo, incluindo 8.585 criaturas e 15 guardiões. O jogo publicado usa apenas os dados editáveis. A reaplicação dos 101 andares na grade foi verificada para o terreno e a sequência de inimigos, vida e estado de espera. Em uma cópia temporária no Chrome, o teste pintar52 adicionou um quarto guardião pelo pincel e verificou o novo total no seletor. A importação entre as lutas do último andar preserva a contagem individual dos guardiões. A edição manual tem prioridade sobre a planta do mesmo número até a restauração ou nova importação. As plantas fixas reproduzem uma expedição específica. Após uma derrota, a geração própria do editor difere da referência.

A tarefa do Eiran pede cinco líderes Grimfang. Os andares dessa expedição fornecem três. O teste de percurso visita Alaric em dois anos diferentes e combate os três oponentes do torneio em cada edição. Somente vitórias contam. O modo torneio52 do Chrome jogou os três duelos a partir da gravação do dia 56. O teste cobre o encerramento do torneio e a prevenção de vitórias duplicadas. Os duelos ainda usam a resolução por comandos da engine.

## Arquivos e validação

No repositório, veja prototipo/engine/ventos. O guia descreve o uso dos controles. A câmera e a circulação estão em paisagem.js, vista.js, casas30.js e fisica30.js. A autoria usa editor.js, editor.html, planilhas51.js, imagens50.js, atlas50.js e aula51.js. A publicação usa publicar.cjs e distribuir51.cjs. Vida e RPG usam vida50.js, rpg50.js, legadovida52.js e legadorpg52.js. A mina e o torneio usam expedicao52.js, galerias52.js, profundezas50.js, coleta50.js e mapamina52.js. A interface e a gravação usam telas30.js, jogar.js, motor.js e rotas.js.

A suíte do README inclui oficina51.test.cjs, estoque51.test.cjs, atlas50.test.cjs e frente51.test.cjs. Para repetir a campanha no motor, execute a partir da pasta ventos em PowerShell.

```powershell
$env:CINDAR50_JSON = (Resolve-Path provas51/cindar50.json).Path
$env:GRAVACAO50 = Join-Path $env:TEMP ("escolha-" + [guid]::NewGuid() + ".json")
node --test referencia50.test.cjs
```

O navegador.cjs aceita o caminho do HTML local e um modo. cindar51 e orla51 usam o editor vazio. reabrir50 confere a republicação. jogo50 e prova50 cobrem exploração, NPCs, cultivo, combate e caverna. finais50 usa a gravação exportada pelo percurso do motor. liberdade50 joga Orla. atlas51 usa o editor de Cindar. migrar51 importa uma gravação da cidade em um perfil de teste. original50 captura o protótipo em perfil isolado. guiaC e guiaO operam a montagem guiada. galeria50 verifica a galeria. O modo original53 obtém uma segunda série independente de capturas e partidas em perfil isolado.

Unity validation: NOT RUN
Reason: escopo web isolado
Command attempted: nenhum
Residual risk: Unity compile not validated locally

## Resultados da execução

- Suíte Node do README com 399 testes aprovados, zero falhas e zero ignorados. O teste separado de campanha no projeto publicado passou nos três casos. A campanha percorreu 69 tarefas em 357 dias, 101 andares, 15 guardiões, 21 capítulos e 44.744 comandos por final. O replay produziu estados iguais aos da própria engine.
- Chrome confirmou o retorno das regiões, colheita de três unidades de trigo após dois dias, combate, conversas, interior, gravação, reabertura, exploração e os três desfechos por importação da partida avançada. A execução integral foi por comandos do motor. A validação em Chrome cobriu os trajetos selecionados e os finais.
- O Chrome concluiu a montagem guiada em 57 seções para Cindar e 12 para Orla. Os projetos coincidem com as exportações pelos controles. O roteiro contém instruções e materiais já preparados. O teste não comprova a criação de todas as regras do original sem programação.
- O teste Chrome do atlas selecionou, posicionou e excluiu um recorte. A migração parcial retomou a cidade. Nos dados reais de teste da caverna o protótipo tinha um andar visitado. O teste mina52 recuperou o andar visitado com 54 criaturas e seis jazidas. Após um abate e uma extração, descer, subir e recarregar preservou as 53 criaturas e as cinco jazidas restantes. Preserve as gravações originais.
- Os testes de interface usam Chrome. Os lançadores foram compilados com conferência do SHA-256 do HTML embutido. A abertura das janelas dos lançadores Windows não foi testada.

## Comparação direta das capturas

O ensaio galeria50 compara as duas imagens inteiras de cada cena em 1360 × 900. O arquivo Comparacao.json registra diferenças absolutas médias dos canais vermelho, verde e azul, na escala de 0 a 255. Zero indica imagens idênticas. As capturas incluem menus e animações em instantes diferentes. A medida não equivale a um percentual do jogo reproduzido.

| Cena | Erro médio por canal | Observação |
|---|---:|---|
| Fazenda | 5,827 | Terreno e cercas próximos. Faltam movimentos dos pássaros e efeitos da vegetação. |
| Cidade | 17,637 | A posição fracionária do herói foi recuperada. Há diferenças em moradores, guardas, portões e camadas. |
| Mina da campanha | 12,493 | A imagem do terreno acompanha a planta. Interface, iluminação, posições e combate ainda diferem. |
| Mina de outra partida | 15,523 | A grade substitui a textura quando a semente gera outro terreno. |

Na primeira partida, a semente 971652028 tinha seis jazidas no andar inicial. Uma nova partida do protótipo gerou a semente 732840488 com sete jazidas. O teste mina53 importou a segunda, extraiu um veio, derrotou uma criatura, desceu, voltou e reabriu a partida. Restaram seis jazidas e 53 criaturas. O teste mina52 repetiu o mesmo na primeira, preservando cinco jazidas e 53 criaturas. Estes testes verificam a persistência das contagens. A geração de um novo andar fora do conjunto preparado e a reprodução de todas as propriedades do save permanecem pendentes.
