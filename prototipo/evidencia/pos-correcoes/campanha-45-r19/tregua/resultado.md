# Trégua do Chefe de Guerra goblin

Usamos cópias dos saves reais das rodadas 9, 16 e 18 em perfis isolados do Chromium. Os controles foram teclado, cliques no mapa e botões de inventário e de interação. O observador leu os estados do jogo. Essas tentativas paralelas ficam fora do relógio da campanha principal.

| Percurso | Resultado | Evidência |
| --- | --- | --- |
| Rodada 9, andar 84, chefe em outro andar | Antes, o botão aceitava um desafio remoto. Depois, o botão deixou de aparecer ali. | [Antes](antes-remoto.json) · [Depois](depois-remoto.json) |
| Rodada 16, andar 85 recém-gerado | Chefe de 656 PV com dois trituradores, dois saqueadores, um caçador e um xamã. Os seis interromperam seus ataques durante o ritual. Foram preservados tanto os PV quanto o contador de ações de cada guarda entre o desafio e a vitória. | [Desafio](novo-compras-entrega-desafio.webp) · [Percurso](novo-compras-entrega.json) |
| Arco básico em condições e barreira | Com 10 poções compradas, o herói aceitou em 100 PV e ganhou em 81. O chefe teve 2 ações em 7,50 segundos simulados e rendeu 380 XP. Nessa repetição, as dez poções permaneceram na mochila. Outra vitória consumiu três. Com o arco meteórico a três usos de quebrar e sem provisões, duas tentativas morreram com o chefe em 182 e 145 PV. | [Vitória](novo-compras-entrega.json) · [Vitória anterior](novo-compras.json) · [Derrota 1](novo-foco.json) · [Derrota 2](novo-guarda.json) |
| Baixa de uma escolta | O ritual falhou com o chefe ainda em 656 PV. A tentativa não pode ser reiniciada na mesma incursão para apagar a baixa. | [Registro](novo-falha.json) |
| Baixa de outro grupo | O Ninrorin Phasewalker de ID 59-85-e23 morreu depois do aceite. O ritual continuou ativo e os seis guardas sobreviveram. A regressão automatizada também mata um goblin fora do bando e conclui o ritual. | [Registro](novo-compras-estranho.json) |
| Rodada 9, andar 82 já salvo | O jogador subiu fisicamente do 84 ao 83 e ao 82. O chefe original manteve 67 PV e nenhuma escolta foi acrescentada. O herói aceitou com 82 PV, venceu com arco e magia, recebeu a insígnia com 74 PV e confirmou uma única cópia ao reabrir. | [Registro](antigo-magia.json) · [Após recarregar](antigo-magia-concluido.webp) |
| Mochila lotada | A vitória inicialmente revertia o pagamento. Agora a insígnia foi para Entregas, com confirmação na interface. Ao recarregar havia exatamente uma insígnia e o botão de recompensa já não aparecia. | [Registro](novo-compras-entrega.json) · [Após recarregar](novo-compras-entrega-concluido.webp) |

O encontro novo ocupa vagas da população prevista do andar. A geração só acrescenta a guarda quando o andar nasce. Nos andares antigos o desafio usa apenas o chefe e os companheiros de mesmo bando já presentes no snapshot. Os IDs de cada testemunha delimitam o desafio e o efeito de neutralidade. Abandonar a arena encerra o duelo em andamento.

Seis regressões do ritual verificam proximidade, IDs reais, hostilidade de terceiros, interrupção ao deixar a arena ou morrer (inclusive ao reviver com lágrima), recompensa única e Entregas. A execução conjunta com os testes de aldeia e snapshots de mithril passou em 25 de 25 testes.
