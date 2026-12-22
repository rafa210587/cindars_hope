# Da semente à poção do andar 65

A cópia da R23 começou com 16.268 moedas, seis poções pequenas, 40 espaços ocupados e 46 tipos de itens aguardando retirada. O personagem retornou à fazenda pela escada, despachou 297 pedras comuns e comprou na banca de sementes uma semente de baga de cristal por 18 moedas. A remessa pagou 594 no primeiro amanhecer. A planta alcançou a maturidade no dia 1247, quatro amanheceres depois do plantio, e a primeira colheita concedeu 10 XP. A rebrota permaneceu no canteiro.

Na oficina, a baga, três cogumelos luminosos e um tendão renderam uma poção média de vida. Os materiais da caverna vieram das entregas pendentes do próprio checkpoint. O trabalho continuou disponível depois de fechar e reabrir o jogo. No andar 65, medimos o toque no atalho com 48/100 PV. A vida voltou a 100, a dose passou de uma a zero e o consumo persistiu após recarga. A carteira fechou em 16.844, com mais oito pedras no valor de 16 moedas ainda na remessa.

| Escolha com os mesmos ingredientes | Resultado observado |
|---|---|
| Fabricar agora | Uma poção de até 60 PV. Na repetição, recuperou os 52 PV que faltavam com um toque. |
| Despachar os ingredientes e dormir | 48 moedas pela baga, 42 pelos três fungos e 20 pelo tendão. A loja cobrou 80 por duas poções pequenas, de até 35 PV cada. Restaram 30 moedas desse lote; a remessa de pedras anterior acrescentou 16 ao recibo. Reabertura com 16.890 moedas e oito poções pequenas. |

A comparação foi feita em cópias independentes com os mesmos itens e saldo. O ramo da venda comprou as poções na manhã seguinte. Os dois ramos foram medidos fora do relógio da campanha principal.

## Correções verificadas

- Com a mochila cheia, o jogo oferecia “Recolher” para os 31 cogumelos em espera e só avisava da falta de espaço ao confirmar. A interface agora verifica o item e exibe o impedimento antes da confirmação. As 31 unidades e as 16.268 moedas se mantiveram.
- No ensaio inicial o botão “Colher Baga de cristal” também aparecia disponível, embora a baga não coubesse. Na mesma cópia com a planta madura o botão passou a exibir a falta de espaço. A planta permaneceu no pé. Com espaço, a repetição realizou a colheita, o preparo e a cura. O teste de regressão cobre uma pilha da qualidade errada e uma pilha de prata que comporte parte ou todo o rendimento da colheita adubada.

29/29 testes locais de estado e economia passaram. As saídas de Chromium registram a campanha de cultivo, a repetição do uso da poção e a opção de venda com os valores efetivamente recebidos. O ensaio anterior com remessa de pedra negra estabilizada serviu para reproduzir o bloqueio da colheita. O cálculo econômico da tabela usa somente a rota com pedra comum.

[Percurso completo](resultado.json) · [Receita escolhida](receita.webp) · [Cura em combate](cura-observada.json) · [Venda alternativa](venda-alternativa.json) · [Retirada antes](entregas-antes.json) · [Retirada depois](entregas-depois.json) · [Canteiro sem espaço](safra-sem-vaga.webp)

