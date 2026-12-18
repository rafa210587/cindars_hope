# Especializações, armas e cavernas

Registro anterior ao aumento de população e à revisão visual. Veja a [versão atual e as expedições das 27 builds](vaalara-combate.md).

Abra o [grimório de demonstração](../grimorio.html?tecnica=M05) ou use **U** na campanha. Cada árvore libera uma entre três especializações aos 15 pontos investidos. Cada uma das 97 ativas na patente III pode manter o efeito original ou escolher uma de duas evoluções. Há 27 especializações e 194 alternativas. É possível trocar gratuitamente fora de combate. Na caverna, afaste-se dos inimigos e aguarde o fim de conjurações, projéteis e invocações.

A Bola de Fogo III exemplifica a escolha. Supernova amplia o raio em 10% e a potência em 12%, com raios dourados no impacto. Inferno Persistente prolonga o fogo em 0,8 s e espalha a ignição. As demais alternativas compartilham componentes visuais de suas técnicas.

## Builds para experimentar

Os [4.320 ensaios de especialização](balanco-especializacoes.md) comparam cada ficha de nível 50 com ela mesma. Os percentuais abaixo isolam a especialização, antes das evoluções, em 60 segundos de combate.

| Build | Como jogar | Resultado mediano |
|---|---|---|
| Caçador de Tandra | Marque a presa antes de concentrar as flechas | +22% em um alvo e +9% em seis |
| Arqueiro Lunar | Acerte vários inimigos por disparo | Sem ganho no alvo único e +16% em seis |
| Dançarino de Lâminas | Alterne ataques leves em até três segundos | +16% em um alvo e +15% em seis |
| Cavaleiro de Sangue | Converta PV em dano pesado enquanto tiver mais de 40% da vida | +19% em um alvo, encerrando com 69 PV em vez de 135 |
| Senhor das Tempestades | Molhe o grupo antes da descarga elétrica | +18% em seis, de 15.120 para 17.886 |
| Espadachim Arcano | Intercale conjuração e golpes básicos | +14% em um alvo e +5% em seis |

Tempestades chegou a 20.773 de dano em seis com todas as opções B, o maior valor do ensaio. É um ponto de atenção em salas densas. Os alvos voltam à formação a cada segundo. O cenário favorece ataques em área e mede mal controle, cura, esquiva, execução e proteção de aliados. O Médico de Campo e o Bastião da Fonte mantiveram o dano da ficha base. A equivalência entre funções em campanha continua em aberto.

## Atributos e armas

A [curva de atributos](atributos-escolas.md) separa potência antes de mitigação e dano em combate. Com 49 pontos no atributo principal, Falha de Kaand III passou de 35 para 85 com Força, Corte de Brisa de 29 para 62 com Destreza e Bola de Fogo de 30 para 52 com Inteligência. Fôlego ajuda a sustentar ações defensivas e pesadas. Vontade contribui para cura e barreiras.

| Arma | Pesos de afinidade |
|---|---|
| Martelo | 100% Força |
| Machado | 85% Força e 15% Constituição |
| Espadão | 65% Força e 35% Destreza |
| Espada | 65% Destreza e 35% Força |
| Adaga | 100% Destreza |
| Arco | 90% Destreza e 10% Força |
| Cajado | 80% Inteligência e 20% Vontade |
| Varinha | 100% Inteligência |

## Caverna

Criaturas móveis cedem espaço aos pés do herói e aos vizinhos em passos de até 3 px por atualização. O herói conserva o controle e pode esquivar através do grupo. Durante preparação e recuperação, a criatura mantém sua posição. Salvar no meio de uma disputa por prioridade de ataque preserva a ordem dos impactos.

Nos andares novos, os grupos comuns recebem aumento progressivo depois do 20º, até +16% de PV e +6% de dano escalável no 50º. No 90º ao 100º, os bônus ficam em +8% e +3%. Chefes e minichefes conservam os valores anteriores. Nos [1.920 encontros com IA](pressao-escolas.md), os trios do 50º andar elevaram o dano mediano recebido de 36,5 para 48 nas builds avançadas, com 59 vitórias em 60. No 90º, as vitórias passaram de 55 para 52. O ensaio usou espada, arco e cajado, sem esquiva, poções ou companheiro.

Quando há armadilha nova, os três primeiros andares apresentam espinhos. Depois podem aparecer também estacas em linha, explosão em área, ácido em cinco pulsos ou uma pedra que desperta como criatura. O jogador pode desarmar o mecanismo ou reagir ao aviso. Andares visitados conservam a configuração salva.

A [análise de densidade](densidade-escolas.md) cobriu 1.515 gerações. Dobrar a população reduziu a distância entre grupos de 149,9 para 75,3 px e deixou 1.776 criaturas sem posição em 505 andares. Mantivemos a planta e a população. A projeção com lados 15% maiores sugere 172,4 px entre grupos, com percurso também 15% maior. Falta experimentar essa geometria em jogo.

## Evidências do protótipo web

- [Grimório](especializacoes-grimorio.png), [celular](especializacoes-mobile.png) e [campanha](especializacoes-campanha.png). O roteiro no Chromium verificou prévia, escolha, gravação, recarga e reversão.
- [Armadilhas](armadilhas-escolas.png), [aviso](armadilha-aviso.webp) e [ácido ativo](armadilha-acido.webp). Cenário controlado no 11º andar, com inimigos retirados para isolar o dano. O primeiro pulso levou o herói de 100 a 96 PV.
- 228 testes direcionados passaram, incluindo cinco criaturas na mesma posição, limites da sala, esquiva e retomada entre ataques. A validação cobre o protótipo web. A campanha completa com as 27 builds e a versão Unity não foram executadas.

Na suíte geral do Node, 1.632 passaram e 16 falharam. Os mesmos casos já falhavam antes da revisão, em agricultura lunar, criação rural, desfechos, economia, elites, fuga, início, mithril, picareta, punhos, recuo, serviços e tentáculo. O teste de retomada de bandos voltou a passar após a correção da prioridade de impacto.
