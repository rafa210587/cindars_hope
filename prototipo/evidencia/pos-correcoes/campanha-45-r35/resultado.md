# Rodada 35 — combate e abastecimento

O piloto jogou 45min00s ativos no Chromium, em três janelas sequenciais de 15 minutos. Retomou a incursão 188 no andar 80, nível 75. O save final reabriu na incursão 189, andar 86, nível 77, com 107 PV e 27.235 XP. Os checkpoints intermediários também reabriram.

| Janela | Abates | Derrotas | Poções |
|---|---:|---:|---:|
| Espada de aço | 119 | 0 | 19 |
| Arco meteórico | 25 | 0 | 45 |
| Cajado meteórico | 77 | 1 | 80 |

As três janelas tiveram inimigos e percursos diferentes. Os 221 abates coincidiram por espécie com os 221 IDs observados. O personagem ganhou 80.731 XP brutos, perdeu 2.935 no KO do 85 e terminou com Inteligência 26 e Fagulha Ígnea na quarta patente. A espada derrotou o guardião do 80 a partir dos 272 PV preservados. Houve 37 retornos à superfície em 39 retiradas iniciadas, um KO e uma retirada em andamento. Em 114 confrontos acompanhados desde a vida cheia, a mediana foi 7,65 s e o P90 foi 18,03 s. Os 193 movimentos de caixa fecharam em 220.017 moedas, queda de 4.503. [Frentes](frentes.json) · [Caixa](resumo-financeiro.json) · [Reabertura](reabertura-atributos.json)

## Mecânicas ajustadas no protótipo

O Ninrorin marca o local do salto por 0,85 s, fica translúcido e ganha 50% de dano bruto se atingir pelas costas. Virar para ele reduz o impacto e sair da área evita o golpe. No Chromium, em duas cópias isoladas do checkpoint do 75, ficar parado custou 43 PV e o passo lateral evitou todo o dano. O Thrall de Pedra Negra agora explode 0,85 s após morrer. A explosão tem alcance de 48 pixels e exige linha de visão. No teste com o Thrall enfraquecido, permanecer na marca custou 12 PV e somou um ponto de corrupção. Sair da marca evitou ambos. A campanha recarregou a versão atualizada aos 15min03s. [Vídeo do salto](passo/passo-fase.mp4) · [Ensaio do Thrall](estouro/navegador.json)

## O que ainda permite contornar o desafio

Com o guardião ferido, as seis réplicas venceram. Contra o guardião com 550 PV e sete acompanhantes, cinco terminaram em derrota e uma chegou viva aos 90 s sem vencer. Antecipar a cura de 66% para 76% não trouxe vitórias adicionais. A campanha comprou 153 poções por 6.120 moedas. O limite diário da banca funciona, mas uma pilha comporta 99 doses e a mochila pausada permite consumo consecutivo. Vale testar uma janela curta de recuperação entre doses com as mesmas composições antes de mudar a regra do jogo. Falta comparar os três estilos em condições iguais e repetir com controles manuais de celular. [Réplicas](cura/resultado.md) · [Economia](economia/resultado.md)

R34 teve 277 abates pessoais e duas mortes entre rivais. A autoria agora é preservada no snapshot e excluída dos tempos de duelo. O teste de atribuição reproduziu crédito, XP e saque. [Detalhes](atribuicao/resultado.md)

Passaram 618 testes de regressão e o percurso integrado de fazenda, cidade, caverna, compras e reabertura no Chromium. Fable 5.2 retornou HTTP 429, créditos necessários. Não houve parecer externo nesta rodada.
