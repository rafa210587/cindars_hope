# Guardião Dracônico · espada em três sementes

A espada de aço voltou a matar o guardião do andar 70 em cerca de quatro segundos. **Isso ocorreu em todas as três sementes** em pelo menos uma das quatro tentativas de cada semente. As vitórias rápidas em contato deixaram o herói com 6 a 23 PV. Em duas lutas, herói e guardião chegaram a zero no mesmo intervalo de atualização. O tempo de uma vitória isolada esconde o risco da troca de golpes.

Usamos o save da formação de espada da R24, com 19 patentes corpo a corpo, 31 pontos de atributo em Força e 32 em Destreza. Todas as 12 tentativas começaram com a mesma espada de aço, durabilidade, mochila, conjunto defensivo, 100 PV, 100 de vigor e 140 de mana, a 92 px do mesmo tipo de guardião com 570 PV. As sementes 713 e 2026 produziram andares novos em cópias de teste. A ocupação inicial foi idêntica dentro de cada par antes/depois. Os 12 combates rodaram no Chromium, fora do relógio da campanha principal. [Dados brutos antes](antes.json) · [Dados brutos depois](depois.json)

## Desfechos

Na tática **reagir**, o personagem tentou esquivar para trás, levantar guarda conforme o sinal e voltar para o alcance da espada. Na tática **contato**, aproximou-se e priorizou ataques leves continuamente. O bando continuou ativo nos dois casos.

| Semente | Tática | Antes da correção | Depois da correção |
|---|---|---|---|
| 1492271417 | Reagir | Derrota em 6,15 s. Chefe com 131 PV | Derrota em 5,71 s. Chefe com 68 PV |
| 1492271417 | Contato | Vitória em 4,05 s com 23 PV | Vitória em 4,20 s com 23 PV |
| 713 | Reagir | Vitória em 5,37 s com 88 PV | Vitória em 4,05 s com 97 PV |
| 713 | Contato | Vitória em 3,76 s com 11 PV | Duplo KO em 3,75 s |
| 2026 | Reagir | Vitória em 5,11 s com 45 PV | Derrota em 6,14 s. Chefe com 50 PV |
| 2026 | Contato | Duplo KO em 3,77 s | Vitória em 3,61 s com 6 PV |

Todas as trajetórias de PV passaram pelas três fases. Em quatro tentativas o dano atravessou a segunda fase antes de o guardião concluir sua troca de postura. O catálogo prevê ataque de lança e escudo, alternância de postura e dois filhotes. Não especifica um piso invulnerável de PV nem uma pausa obrigatória entre os limiares. A morte do chefe pode interromper a invocação em preparo. [Catálogo do guardião](../../../../../docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md) · [Linha do tempo de fases e comandos](medidas.json)

## Correção da chamada atrasada

Se o jogador cruzava o limiar da terceira fase enquanto o guardião ainda preparava a postura da segunda, a postura terminava normalmente. Porém, a recarga de até 8 s daquela ação também adiava a primeira invocação. Reproduzimos o atraso com o chefe vivo. Agora a ação anunciada termina e o guardião fica apto a chamar os filhotes ao concluir a própria recuperação. Na semente 1492271417, em contato, a postura terminou aos 3,44 s, o sinal da ninhada apareceu aos 4,05 s e o jogador matou o chefe aos 4,20 s antes da chegada dos filhotes. Antes, a postura terminou aos 3,16 s e o guardião morreu aos 4,05 s sem sequer iniciar o sinal.

O teste de regressão atravessa o limiar com dano de espada e verifica o sinal, a recuperação e a chegada dos dois filhotes. Um segundo teste aplica o golpe fatal durante o sinal e verifica uma única recompensa e nenhuma cria após a morte. [Falha reproduzida](postura-antes.txt) · [Sete verificações de combate](postura-depois.txt)

## Espaço para a ninhada

Resolvemos a invocação em 67 andares procedurais e repetimos nos mesmos andares concentrando até 24 criaturas já existentes ao redor do guardião. A ocupação alcançou de 24 a 30 acompanhantes num raio de 160 px no ensaio de lotação. **Nas 134 resoluções, os dois filhotes encontraram terreno livre**, separados do herói e dos outros corpos. O teste de reabertura também confirmou que a ninhada já concluída não voltou após os dois filhotes morrerem. [Provas de ocupação](salas-lotacao.json) · [Suíte do protótipo, 577 testes aprovados](suite.txt)
