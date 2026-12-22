# Contrajogo nos andares 60, 64 e 70

Usamos Chromium e o checkpoint final da R21. O herói tinha nível 64, 90 PV e o cajado que já carregava. Cada comparação partiu de uma cópia nova, com a mesma geometria e o mesmo inimigo. Isolamos os duelos selando os demais inimigos e aproximando os dois participantes numa passagem livre. Apenas o ensaio de relâmpago concedeu uma habilidade de laboratório, em patente 1. Os tempos destes ensaios não integram o relógio da campanha.

## Besta rúnica no 64

Antes, o especial acertava três vezes (11 + 1 + 1 PV) e os próximos impactos redirecionavam para o herói. Sair pelo flanco deslocou o herói 120 px e ainda custou 2 PV. Depois, os chifres anunciam por 0,90 s um corredor fixo de 48 px de largura. Um personagem que permaneceu no corredor perdeu 38 de 90 PV em um impacto. A passada lateral de 103 px, a esquiva e a guarda frontal precisa preservaram os 90 PV. Relâmpago interrompeu a preparação e expôs a besta durante a recuperação de 0,60 s. Como o herói ficou parado após conjurar, a próxima pancada básica tirou 10 PV. O teste também cobre a continuação de um ataque já preparado num save antigo.

Na correção intermediária, a largura lateral de 16 px por lado deixou os chifres aquém do ponto onde os corpos paravam. Repetimos o duelo com 24 px por lado e verificamos o impacto de frente, a saída lateral e o bloqueio. [Antes](antes.json) · [Intermediário](depois.json) · [Final](final.json)

## Bando do 64

Seis bestas da mesma alcateia permaneceram em suas posições geradas e com seus temporizadores originais. Comparamos três respostas da mesma origem, uma execução por resposta.

| Resposta | Deslocamento líquido | Resultado |
|---|---:|---|
| Parado | 8 px | Perdeu 58 PV em 4,25 s |
| Esquiva cedo e marcha em uma única direção | 127 px | Três investidas derrubaram o herói em 3,06 s |
| Mudança de direção conforme a passagem livre e esquiva antes do impacto | 512 px | Conservou os 90 PV durante 4,25 s |

A terceira resposta é automatizada e lê o terreno e a preparação de ataques. Prova que existe uma saída com os controles normais. A janela de reação de uma pessoa no celular ainda precisa de observação. [Parado e saída em linha](bando.json) · [Retirada pelo caminho livre](bando-rota.json)

## Outras espécies e guardiões

| Espécie e golpe | Aviso | Parado | Flanco | Esquiva | Guarda |
|---|---:|---:|---:|---:|---:|
| Campeão orc 64, pancada em área | 1,35 s | 54 PV | 54 PV (54 px ainda dentro da área) | 0 | 27 PV |
| Sacerdote rúnico 64, projétil | 0,80 s | 6 PV | 0 | 0 | 3 PV |
| Guardião dracônico 70, golpe básico | 0,50 s | 20 PV | 0 | 0 | 0 |

Os números de guarda dependem do instante de entrada dentro da preparação; no primeiro ensaio, a guarda precisa também zerou a pancada do campeão. O artífice do 60 terminou o chamado de 0,80 s e invocou duas sentinelas. Essa medição cobre a abertura, sem estimar a duração de uma luta completa. Os dados não sustentam um aumento uniforme no dano dos inimigos.

[Assista às três respostas à investida](besta-runica-em-combate.mp4). Gravação no Chromium a 88 px, em velocidade normal, com pausa na primeira e na última imagem de cada caso para leitura. Nesta tomada o herói perdeu 38 PV parado, manteve os 90 PV ao sair pelo flanco e manteve os 90 PV ao interromper a distância com relâmpago. MP4 H.264, 640 × 720, 11,70 s, 404.767 bytes. As 351 imagens do vídeo foram decodificadas até o final. [Dados das três tomadas](video.json)

## Encontro do checkpoint da campanha

O arqueiro começou a 563 px da besta mais próxima, com 100 PV e seis bestas vivas no andar 64. Partimos do [checkpoint do arqueiro](../arco-64-antes-da-investida.json) em Chromium. Com WASD e esquiva, atravessamos 522 px líquidos e alcançamos a preparação da besta 121-64-e45 em 13,28 s. As demais espécies continuaram atacando durante a aproximação. No momento do aviso o arqueiro tinha 61 PV. Gravamos o estado daquele instante e reabrimos a mesma cópia nas duas respostas. Nenhuma posição, criatura, equipamento ou temporizador foi ajustado pelo ensaio.

| Resposta ao mesmo aviso | Resultado |
|---|---|
| Parado | A investida tirou 32 PV. Os outros inimigos completaram a derrota em 3,84 s. |
| Retirada pelas passagens livres, com duas entradas de esquiva | O arqueiro percorreu 579 px líquidos em 4,14 s e conservou os 61 PV, mesmo com três investidas liberadas pelo bando. |

Um ensaio por resposta. O controlador da retirada consulta preparo e geometria para enviar teclas normais. Os tempos dessas cópias ficam fora do relógio da campanha. [Aproximação](organico-aproximacao.json) · [Checkpoint do aviso](organico-aviso.json) · [Parado](organico-parado.json) · [Retirada](organico-retirada.json)

## Artífice do andar 60

Na run 122, sete impactos de 69 PV do arco meteórico esgotaram os 483 PV em 4,648 s desde a primeira queda de vida registrada. A fase 2 começou aos 1,52 s e a fase 3 aos 3,15 s. Já na última fase, a única preparação registrada foi uma invocação: a morte ocorreu antes que o jogo registrasse sua conclusão. O snapshot pós-duelo não tinha sentinelas do chefe. Na run 121, que incluiu uma interrupção, quatro sentinelas do chefe permaneceram no snapshot da vitória.

Esse contraste revelou uma falha no padrão de fases. A ficha do Artífice pede duas torretas na abertura, postura dobrada na armadura a vapor e faixas eletrificadas com exposição da exo-forja na fase final. Antes, o alcance do chamado deixava o arqueiro atirar de longe durante a abertura, a armadura só aplicava lentidão e a fase final continuava alternando martelo e invocação.

Repetimos no Chromium com o arco do snapshot pós-vitória, reconstruindo o andar da mesma semente e usando o marco da entrada, com todos os inimigos ativos. As duas sentinelas surgiram na abertura e o artífice anunciou a sobrecarga na fase 3. Sete impactos de 69 continuaram suficientes. Neste controle com disparos mais frequentes, a morte ocorreu 2,70 s após o primeiro impacto, antes da descarga. O save orgânico anterior à primeira flecha da run 122 não estava disponível para reprodução integral.

Na fase 3 isolada o aviso durou 1,2 s. Permanecer na faixa custou 19 PV da descarga. Um passo para o corredor entre faixas evitou esse dano. Nos dois casos, a exo-forja ficou exposta por 1,5 s após disparar. O gasto duplo de postura necessário na fase 2, o corredor seguro, as faixas laterais e a recarga do save durante o aviso passaram em testes de regressão.

[Repetição com arco](artifice-arco.json) · [Controle parado](artifice-parado.json) · [Passo lateral](artifice-passo.json) · [Faixas no navegador](artifice-faixas.webp)
