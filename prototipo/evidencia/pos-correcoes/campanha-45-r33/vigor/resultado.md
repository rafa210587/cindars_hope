# Vigor, recuo e retorno à cidade

A maga começou no andar 80, em uma cópia do mesmo duelo da R32 contra o Guardião Abissal. Partiu de 116 de vigor. Segurar a guarda por aproximadamente quatro segundos sob ataque esgotou esse saldo e reduziu a vida de 146 para 115. A partir desse momento foi gravado o ponto comum para as retiradas. HP, recursos, formação e reservas foram preservados entre as cópias.

| Medição no Chromium | Resultado |
|---|---|
| Caminhada de aproximadamente 0,42 s | 50,4 px e nenhum custo de vigor |
| Mesma direção com Shift | 23,6 px em guarda e 8,35 de vigor gasto, incluindo 1 de ativação. O protótipo atribui Shift à guarda. O sprint dedicado consta como proposta no design |
| Recuo durante quatro segundos | 0,28 → 8,91 de vigor. O personagem permaneceu exposto |
| Cinco segundos no corredor junto à escada | 20,31 → 30,20 de vigor. A vida caiu de 110 para 84. A esquiva seguinte custou exatamente 6 |
| Cinco segundos na cidade antes da correção | 20,91 → 20,91 de vigor |
| Cinco segundos na cidade após a correção | 20,30 → 96,17 de vigor em uma execução. Em outro circuito, de 29,25 para 103,27 |
| Circuito completo de ida e volta | 18,7 s desde a decisão até voltar ao andar 80, com 106,62 de vigor. A fuga custou 42 PV nessa cópia. A maga permaneceu com 73 PV na cidade e preservou as 143.898 moedas e 12 poções |

A cidade recuperou em aproximadamente cinco segundos o equivalente a 37,5 segundos da regeneração de 2/s dessa ficha na caverna. O custo observado é o caminho sob ataque. São dois percursos em tempo real, com variação nos contatos inimigos.

**Legibilidade.** O HUD mostrava 6 com saldo de 5,10 e recusava a esquiva. Agora mostra 5 com 5,09, aceita a esquiva quando há 6,28 e mostra 0 depois de consumir 6. A barra de vigor também atualiza durante a recuperação fora da caverna.

**Fazenda e pausa.** Preparar a terra consumiu 3 de vigor. O saldo de 100,95 permaneceu idêntico durante 1,6 s de painel e na reabertura do save. O vigor só voltou a subir ao completar um segundo ativo após o gasto. O teste cobre a taxa de 15/s com alimentação adequada, 9/s em fome de alerta, 4,5/s em fome crítica e 2/s em jejum, conforme os valores do Unity. A ficha também informa separadamente a taxa da superfície.

[Aviso antes](hud-antes.json) · [Aviso corrigido](hud-depois.json) · [Esquiva e corredor](corredor.json) · [Circuito completo](circuito.json) · [Canteiro, pausa e recarga](fazenda.json) · [Guarda em movimento](andar-shift.json)
