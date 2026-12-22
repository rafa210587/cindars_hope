# Rodada 23 · minichefes das Ruínas Antigas

## Partida contínua

O mesmo save da R22 acumulou 45 min e 0,024 s de jogo ativo no Chromium, em 65 min e 58 s de relógio. A preparação, as pausas, as cópias de comparação e o trecho descartado de 8,19 s ficaram fora. O personagem permaneceu no nível 64. As três etapas começaram pelo marco 65.

| Etapa de 15 min | Andar mais fundo a pé | Abates | Derrotas |
|---|---:|---:|---:|
| Espada de aço | 68 | 23 | 2 |
| Arco meteórico | 72 | 62 | 1 |
| Cajado meteórico | 67 | 36 | 7 |

O mago também viajou pelo marco 70 para enfrentar o lich. Nesse encontro, a Ruptura de Senya consumiu 48 de mana. Há registro de outro inimigo mais perto do herói e de o lich continuar com 482 PV; a telemetria não identifica o alvo atingido. Já o arco quebrou o filactério e venceu o lich com o grupo da sala ainda ativo. O guardião dracônico do 70 caiu para o arco em 5,86 s desde a primeira flecha. O espadachim venceu o golem do 67 depois de sair para reabastecer e retornar. [Tentativa de Ruptura](senya-na-campanha.json) · [Confrontos](resumo-confrontos.json)

O saldo da campanha foi 121 abates, 31.450 XP ganhos e 33.517 perdidos. As oito multas com recibo somaram toda a perda observada nas dez derrotas. A carteira passou de 23.129 a 16.268 moedas; os 245 lançamentos fecharam. A colheita aumentou as uvas de quatro a seis, e a conversa seguida de presente elevou a amizade de Alaric de seis a nove. O checkpoint reabriu no andar 65 da incursão 138, com cajado, 76 PV e 367 XP. [Etapas e derrotas por arma](frentes.json) · [Caixa diário](caixa-diario.md) · [Progresso e restauração](resumo-jogabilidade.json) · [Save final](partida-final.json)

O Atlas agora identifica o filactério pelo nome. Também foi corrigida a exceção que ocorria se uma tecla de recuo chegasse enquanto abria a tela de derrota. Repetimos a entrada no navegador, conferimos que a tela continuava utilizável e que o resgate levava à cidade com vida. Passaram 557 testes e a verificação geral em Chromium. A consulta ao Fable retornou HTTP 429 por falta de créditos. [Repetição da derrota](tecla-durante-derrota.json) · [Regressões](regressoes.txt)

## O que mudou no encontro

O Acólito Lich invoca três mortos-vivos. Seu filactério nega um golpe fatal e se esgota. Quebrá-lo antes de atacar remove a proteção. A recarga do save preservou tanto a quebra quanto a carga já gasta. O Golem de Guerra investe em linha reta e dispara três projéteis. A cada 25 segundos de combate, a abertura da caldeira deixa o núcleo exposto durante quatro segundos. [Ver o filactério e a caldeira no navegador · 14 s](duelos/filacterio-e-caldeira.mp4)

Nas sementes de mundo 1 a 120, a primeira incursão criou o filactério em piso livre e visível a partir do lich. Usando o cálculo de caminho do mapa desde a escada, a maior distância entre o fim da rota e o objeto foi 21 px. O sorteio pôs o lich 43 vezes no andar 68, 39 no 69 e 38 no 70. A prova de interação sob ataque veio da campanha principal: no 68, o arqueiro chegou a 13 px do filactério, quebrou-o e venceu o lich com sete impactos em 11,55 s. [Rotas das 120 sementes](duelos/rotas-filacterio.json)

## Espada, arco e magia contra o mesmo grupo

Cada tentativa de uma sala começou na mesma posição, com a mesma armadura e os mesmos inimigos. No Lich 68, a espada caiu atacando de frente e venceu com 78 PV ao usar o flanco e a esquiva. O arco venceu nos dois andares. No Golem 70, a espada conseguiu aproveitar a curta distância inicial e venceu sem recuar. A estratégia de recuo também afastou o espadachim da sua janela de ataque.

A Fonte de Anya cobrou 250 moedas na cópia de comparação para redistribuir 37 pontos. Com 19 pontos em magia, 100 PV e 140 mana, onze das doze tentativas de três rotações mágicas acabaram em derrota. Na outra, os dois sobreviveram até o limite de 18 segundos. A Ruptura acertou a fraqueza do lich por 103 PV. A ficha mostrou uma divergência de progressão: do nível 1 ao 64, com o mesmo equipamento e passivas, o ataque leve do cajado passou de 19 a 60 e a Bola de Fogo continuou em 25 de dano antes da defesa, por 28 mana. A implementação Unity usa atributos e bônus mágicos distintos. A comparação aponta onde investigar o equilíbrio. [Tempos, formações, fórmulas e controles](duelos/resultado.md)

## Controles no celular

Na tela emulada de 412 × 840, o jogador vê a origem e a direção da investida antes do impacto. Em duas repetições de cada condição, virar o direcional a tempo preservou os 61 PV, inclusive com o segundo dedo no Dash. Se a entrada chegou depois da preparação de 0,9 s, a besta tirou 32 PV. As cópias partiam do mesmo aviso. A medição inclui a entrega do evento de toque pelo Chromium. A reação humana e a latência física de um telefone precisam de teste em aparelho. [Captura antes do golpe](toque/aviso.webp) · [Tempos de entrada e impactos](toque/resultado.md)

## Um serviço que a cidade desbloqueia

Os pedidos de Mirela agora indicam no diário o Bosque para o tecido e os Serviços da cidade para a encomenda do vestido. O percurso foi repetido em Chromium numa cópia do save. Três entregas deram 843 moedas e 1.154 XP. A amizade passou de 0 a 48 ao longo de oito dias de conversas, presentes e missões. A mochila cresceu de 40 para 48 espaços. O talismã colocado no espaço 41 pôde ser selecionado depois de reabrir a partida. [Percurso da alfaiate, capturas e comprovantes](social/resultado.md)
