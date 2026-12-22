# R21 · Abrir espaço contra um bando e ganhar experiência

O Escorpião de Brasa avisava a direção da investida, mas acompanhava o jogador durante o desvio e podia acertá-lo três vezes. Repetimos o encontro com o escorpião vivo encontrado no andar 45. Após a correção, sair da faixa, esquivar ou aparar evitou o dano. A Nova de Gelo interrompeu a carga e deixou o abdômen vulnerável por 0,6 s. O jogador acertou a espada 0,16 s depois da Nova. [Antes e depois em 14 segundos](escorpiao/escorpiao-em-combate.mp4) · [Ficha, controles e evidências](escorpiao/resultado.md)

## Pressão dos grupos

O mago também encontrou o escorpião em combate normal no andar 46, na incursão 119. A Nova consumiu 22 de mana, interrompeu o ferrão que já estava em preparação e deixou a criatura viva, com 57 PV e a janela de contra-ataque aberta. Outras três tentativas não confirmaram interrupção. [Entradas de combate da campanha](eventos.jsonl)

Um segundo defeito apareceu na derrota do mago no andar 46. O Carrapato de Brasa usava o conjunto de ataques do escorpião. Houve 32 impactos desse especial indevido atribuídos aos carrapatos durante a passagem. Agora cada carrapato morde em vida e, ao morrer, explode uma vez num raio de 32 px. Na comparação controlada, ficar a 18 px custou 14 PV. Esquivar após o abate ou finalizar a 33 px preservou toda a vida. O cadastro equivalente do Unity continua pendente de alinhamento. [Ficha, testes e comparação](carrapato/resultado.md)

Quando três ou mais hostis estão a até 240 px, os atacantes comuns levam em conta o momento previsto de impacto dos colegas antes de começar outro ataque. Adotamos uma separação de 0,38 s. Os golpes anunciados, os combos da própria criatura e os chefes mantêm seus tempos. Num confronto do andar 90, o maior dano recebido pelo jogador imóvel em um segundo caiu de 69 para 38 PV. Uma esquiva evitou os três primeiros golpes. Esquivar e imediatamente seguir para a escada conservou 28 dos 73 PV iniciais e permitiu percorrer 353 px em cerca de cinco segundos. O registro termina ainda no andar 90. [Comparação em vídeo](bandos/fuga-do-bando.mp4) · [Ensaios a partir das vitórias salvas nos andares 80 e 90](bandos/resultado.md)

## Acesso à escada

A saída do 52º andar revelou outro problema. A 20,32 px do patamar e cercado por criaturas, o jogador já conseguia tocar a escada, mas escolher a mesma escada pelo mapa insistia em caminhar até o centro. No save dessa ocorrência, a posição ficou parada durante os 14 registros de 200 ms do controle. Com a correção, o painel abriu na primeira leitura e o mesmo personagem desceu ao 53. A rota agora usa a mesma distância, lado de acesso e linha de visão do toque. O teste móvel também percorreu as duas escadas, retornando ao andar já visitado. [Antes pelo mapa](escada/antes.json) · [Depois pelo mapa](escada/depois.json)

## O que faz o personagem evoluir

O primeiro ingresso em cada nova profundidade e a primeira colheita manual de cada espécie agora concedem os prêmios definidos na progressão. Em uma campanha nova, alcançar o 4º andar rendeu o primeiro ponto de habilidade. O dano leve bruto da espada subiu de 22 para 23 com o nível e para 24 quando o jogador treinou Pegada de Ferro. A ficha preservou os valores ao reabrir a partida. [Jornada da fazenda ao andar 4](xp/resultado.md)

A diferença entre o nível do herói e o da criatura passou a influenciar o XP por abate. Na faixa de 15 ou mais níveis abaixo do jogador, o sorteio de item raro também deixa de ocorrer. Para o personagem de nível 64 desta rodada, um Carrapato de Brasa de nível 45 rende 45 XP e o Guardião Abissal de nível 80 rende 3.600 XP, antes dos bônus. Morrer continua a consumir o XP parcial acumulado desde o último nível. [Fórmula, limites e repetição do mesmo abate](xp-abates/resultado.md)

## Espada, arco e magia contra o mesmo alvo

Usamos cópias do mesmo save, a mesma criatura de 114 PV e a mesma posição inicial, a 197 px. Depois que a proteção inicial acabou, espada e arco levaram aproximadamente 0,45 s entre o primeiro acerto e a vitória. O espadachim precisou de mais um segundo para se aproximar. Usar só Fagulha consumiu 55 de mana em mais de 12 s. Alterná-la com Espinho de Gelo reduziu a luta para cerca de 3 s e consumiu 88 de mana. Em 24 repetições, o elite caiu antes de acertar diretamente o jogador. O dano recebido veio dos outros inimigos e dos efeitos do andar. As armas e os talentos pertenciam a um personagem 18 níveis acima do alvo. [Posições, tempos, consumo e resultados dos 24 duelos](comparacao/resultado.md)

Na mesma posição de 197 px também conferimos os projéteis do grimório. O Projétil Arcano passou a terminar em 160 px. Com um orc dentro dessa distância, o disparo o atingiu e preservou os 114 PV do guardião selecionado mais longe. O Espinho de Gelo alcança 224 px e acertou o guardião por 24 PV. A Bola de Fogo também tem 224 px. Os limites de cada magia foram testados com varinha e cajado, incluindo lançamento sem alvo. [Capturas e registros dos disparos](comparacao/alcance-organico.md)

## Fazenda e moradores

A cama indicava o visitante que já estava na fazenda como se ele fosse chegar no dia seguinte. A previsão agora consulta a escala da próxima manhã e considera os festivais. Na cópia do fim da R20, Velorin ganhou um ponto de amizade pela conversa e mais dois pela uva. No dia seguinte, quem chegou foi Liora, como previsto. [Cama antes e depois e encontros na fazenda](social/resultado.md)

## Campanha concluída

Foram 45 minutos ativos em Chromium. O personagem iniciou no nível 64 e atravessou a pé os andares 45 a 53. O andar 80 registrado na retomada veio do save anterior.

| Etapa de 15 minutos | Andar alcançado | Abates | Poções usadas |
|---|---:|---:|---:|
| Espada | 50 | 46 | 48 |
| Arco | 53 | 88 | 36 |
| Magia | 49 | 78 | 64 |

Houve seis derrotas, duas com o arco equipado e quatro com o cajado. Uma ocorreu durante a volta para trocar de arma. As etapas compartilharam encontros já vencidos. O personagem ganhou 7.456 XP e perdeu 8.818 XP nas derrotas, passando de 1.520 a 158 XP no nível 64. A carteira passou de 37.202 a 31.530 moedas. O save final reabriu com 90 PV no andar 46 e o cajado equipado.

O guardião do andar 50 caiu em 7,8 s desde o primeiro impacto. A mediana dos 164 confrontos comuns medidos foi 0,90 s. A próxima comparação precisa colocar o personagem de nível 64 nos andares 60 a 70 e medir quanto custa ignorar o golpe de cada espécie e quanto tempo o jogador tem para reagir. A rodada não produziu uma amostra de minichefes.

[Campanha e XP](resumo-jogabilidade.json) · [Armas e derrotas](frentes.json) · [Caixa diário](caixa-diario.md) · [Save final](partida-final.json) · [Regressões](regressoes.txt). A consulta ao Fable retornou HTTP 429 por falta de créditos. [Retorno da CLI](fable-indisponivel.json)
