# Rodada 25 · Combate por posição e tempo de resposta

A campanha completou 45 min e 0,056 s ativos no Chromium. Retomou a incursão 143 no andar 80, com o guardião já ferido, e chegou ao 86 caminhando pelas escadas. Nos retornos posteriores também usou os marcos descobertos. Aos 10 min e 13 s ativos, a campanha reabriu o checkpoint com os ajustes do Guardião Dracônico e do Deep Angler. Os ensaios de comparação usaram cópias independentes.

| Tempo por arma | Abates | Derrotas | Poções de vida | XP ganho | XP perdido |
|---|---:|---:|---:|---:|---:|
| Espada, 15 min | 76 | 0 | 48 | 36.378 | 0 |
| Arco, 15 min | 46 | 2 | 60 | 27.720 | 17.283 |
| Cajado, 15 min | 86 | 7 | 96 | 46.490 | 36.868 |

Houve 208 abates e nove derrotas. As 204 poções recuperaram 8.687 PV. Nos 163 confrontos contínuos observados desde a vida cheia, o tempo mediano entre o primeiro dano e a morte foi de 9,42 s. Para o guardião do 80 com 656 PV, o arco levou 11,10 s em uma tentativa e o cajado levou 37,80 a 75,62 s em três. A espada terminou o encontro herdado, que começou com apenas 112 PV. A formação dos grupos, as provisões e o percurso diferiram entre as etapas. [Registro por arma](frentes.json) · [Medições de combate](resumo-confrontos.json)

## Duas criaturas que exigem respostas diferentes

O Guardião Dracônico do 70 ergue o escudo, alterna entre defesa e estocada e chama dois filhotes na terceira fase. A Investida Quebra-Guarda interrompe a estocada protegida. Recuar em linha reta pode manter o herói no alcance da lança. Andar de lado, aparar ou esquivar evita o golpe e a recuperação expõe a asa. A gravação mostra o mesmo ataque tirando 55 PV do herói parado e errando após a esquiva lateral. [Vídeo da estocada](duelos/estocada-do-guardiao.mp4)

No mesmo grupo e com os mesmos atributos, a maga que permaneceu conjurando caiu duas vezes em aproximadamente 5,8 s. Usando a barreira e reagindo ao sinal da estocada, evitou o golpe nas duas tentativas e venceu uma, com 18 PV. A Fagulha custou 11 mana tanto ao causar 39 de dano contra o escudo quanto ao causar 115 durante a abertura. Com ataques leves, a espada venceu três de quatro duelos e o arco venceu um de quatro. Duas vitórias de espada levaram cerca de cinco segundos. [Ensaios pareados, controles e habilidades](duelos/resultado.md)

O Deep Angler esconde o corpo atrás de uma luz, mostra o destino do salto por 0,85 s e morde quem permanece no círculo. Na mesma sala do 80, o herói passou de 128 a 74 PV ao parar. Ao sair lateralmente, conservou os 128 PV e abriu 1,65 s para atacar. A Nova de Gelo revela a silhueta à distância. [Vídeo do bote](isca/bote-da-isca.mp4) · [Ensaio e telemetria](isca/resultado.md)

## Progressão, fazenda e comércio

O personagem subiu do nível 64 ao 66, investiu os dois pontos em Inteligência e treinou Flecha Sangrante. No 82, disparou a nova habilidade contra um Ninrorin Phasewalker, causando 16 de dano e gastando 16 de vigor e uma flecha. Depois das derrotas, o save reabriu na fazenda com o cajado meteórico, nível 66, 9.622 XP, 82 de 150 PV e o andar 86 registrado. [Progresso e restauração](resumo-jogabilidade.json)

A campanha colheu uva, entregou presente, adotou e alimentou uma ovelha e recolheu três lãs. A ovelha estava no rebanho no dia 1312 e já tinha partido no checkpoint do dia 1327. A regra prevê partida após sete dias seguidos sem alimentação. O dia exato da partida ficou entre os registros.

Os 270 lançamentos da carteira reconciliaram 65.064 → 140.962 moedas. A remessa de 616 essências rendeu 80.080 moedas, das quais 78.390 correspondem às 603 unidades que o personagem já possuía antes. Descontado esse estoque, a variação do saldo foi de −2.492. [Caixa diário](caixa-diario.md)

Na peixaria, Sael agora negocia dentro da loja quando chove no expediente. A venda de dois peixes rendeu 12 moedas e persistiu na recarga. Em outro percurso, o jogador produziu duas poções de mana a partir de quatro esporos e dois fios de micélio, equipou a pilha no segundo atalho e tomou uma no 80. Recuperou 72 mana e a outra poção permaneceu no atalho após a recarga. [Pesca e comércio](pesca/resultado.md) · [Alquimia e mana](mana/resultado.md)

## Equilíbrio e validação

A mesma formação mágica teve resultados diferentes conforme a resposta à estocada. A espada ainda pode derrubar o guardião do 70 em cinco segundos. A rodada também mostrou que o cajado teve o dobro do consumo de poções da espada e sete derrotas. Esses resultados justificam repetir o combate com provisões iguais em mais sementes antes de aumentar o dano global.

A suíte integrada passou em 575 testes. O smoke geral do Chromium passou em fazenda, cidade, interior e caverna, em duas resoluções. A restauração do save final confirmou o hash SHA-256 `ad4765ee0df0f7847e278392f6064691557d3301b37e8d1c6298c1f975db3b80`. A tentativa de revisão externa pelo Claude Fable 5.2, com as métricas autorizadas, retornou HTTP 429 (`credits_required`). [Regressões](regressoes.txt) · [Save final](partida-final.json)
