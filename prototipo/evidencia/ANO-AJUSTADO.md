# Fazenda avançada · segunda campanha do ano 2

[Painel comparativo](ano-ajustado.html) · [Diário de campo](ano-ajustado.json) · [Campanha de referência](SEGUNDO-ANO.md) · [Auditoria dos dois diários](../testes/balanco-ajustado.cjs)

## Resultado

As duas campanhas começaram com os mesmos 7.474 ouros, 13 rações, dez animais e capacidade para 46 canteiros. No Chrome, o roteiro automatizado percorreu os dias 113 a 224 e acordou no primeiro dia do ano 3. O jogo calculou tempo, colisões, energia, vendas, custos e transições. Não houve teleporte, viagem rápida, edição de atributos, injeção de saldo ou salto de dias. Cada quadro de teste corresponde a 400 ms no relógio do navegador. Os horários abaixo são do jogo.

| Estação | Vendas | Despesas | Saldo anterior | Saldo ajustado | Menor vigor | Fim mediano |
|---|---:|---:|---:|---:|---:|---:|
| Semeio | 28.164 | 14.408 | 27.192 | 21.230 | 1 | 15h20 |
| Brasa | 24.956 | 6.916 | 51.883 | 39.270 | 36 | 15h20 |
| Véu | 25.118 | 6.656 | 77.453 | 57.732 | 16 | 15h20 |
| Gelo | 25.250 | 7.638 | 100.904 | 75.344 | 26 | 15h20 |

O ganho de caixa anual passou de 93.430 para 67.870 ouros, queda de 27,36%. O saldo final de 75.344 inclui o dinheiro trazido do primeiro ano. A fazenda ainda gera bastante caixa após as obras. Esta medição cobre uma rota especializada em produção in natura. Não avalia uma economia com vinícola ou outras fontes de renda.

Em 112 dos 112 dias coincidiram clima, plantio, quantidades despachadas de cada item e estoque final de ração. A diferença anual de 25.560 ouros se divide entre 14.116 a menos em vendas, 11.424 a mais de manutenção e 20 por uma semente de uva comprada na visita adicional de Véu.

## Preços e manutenção

- A pimenta solar passou de 30 para 21 por unidade. Duas a cada três dias-base rendem 14 por dia antes de bônus e descontos. Duas uvas a 36 a cada cinco dias rendem 14,40. A uva preserva a venda unitária e a recompensa por esperar. As sementes e os prazos não mudaram.
- Toda qualidade da mesma cultura entra na demanda dos sete dias encerrados. Em culturas com rebrota, o primeiro desconto de 5% chega a 24 unidades. Cada 12 adicionais somam cinco pontos até 35%. Os demais cultivos conservam 5% por 24 até 20%. Assim, vender a mesma cultura em grande volume no campo e na estufa pesa no preço dos dois.
- A manutenção anterior era de 60 por dia. Com dez animais e ambos os abrigos III, o custo foi de 90. Quatro vagas são isentas. Cada animal excedente custa 10, com mais 5 por animal no nível III até o limite de excedentes. Cada um dos 24 canteiros plantados nas alas oeste e leste custa 3 por noite. A entrada e os espaços vazios são isentos. A [caixa de remessas](manutencao-avancada.webp) antecipou a cobrança de 162. A cobrança acontece após a remessa e respeita o saldo.
- As despesas anuais de 35.618 incluíram 18.144 de manutenção, 8.610 de ração, 7.520 na ferraria e 1.344 em sementes. O plantel consumiu 2.016 rações. Foram compradas 2.050 e sobraram 47. O teste conferiu diariamente o trato dos dez animais.

## Cultivos na estufa

| Cultivo | Ouro/canteiro/dia anterior | Ajustado | Quantidade | Vendas ajustadas |
|---|---:|---:|---:|---:|
| Uva Brigandini | 14,49 | 13,09 | 828 | 26.394 |
| Pimenta solar | 20,84 | 13,83 | 988 | 20.130 |
| Baga de cristal | 13,00 | 12,99 | 28 | 1.455 |

A diferença da pimenta em relação à uva passou de 43,80% para 5,60%. São vendas brutas divididas por dias de ocupação. As plantas já estavam estabelecidas. Lotes mistos foram rateados pela quantidade da mesma qualidade no mesmo dia. A comparação não credita à planta o custo fixo da sala.

As 16 videiras da ala leste renderam 736 uvas e cerca de 23.567 ouros. A manutenção própria dessa ala somou 5.376. As vendas cobriram 12.080 de obra, sementes e aspersor em 27 de Brasa. Subtraindo a manutenção acumulada, o retorno ocorreu em 19 de Véu. Após esses custos restaram 6.111. A conta de retorno não monetiza mão de obra, madeira e pedra nem desconta de novo o investimento do caixa do ano 2.

## Caminhada até o mercado

A navegação agora abre a feira dentro do alcance normal de interação com passagem livre até o alvo. Se uma pessoa intercepta a rota, o novo caminho testa a mesma largura de colisão que o passo do jogador. Um destino alternativo precisa permitir interação, sem atravessar as bancas.

| Viagem | Quadros até o mercado desde a entrada na cidade | Rotina concluída |
|---|---:|---:|
| 1 de Semeio | 144 | 21h00 |
| 1 de Brasa | 134 | 20h50 |
| 1 de Véu | 136 | 21h00 |
| 1 de Gelo | 134 | 21h00 |
| 10 de Gelo | 139 | 20h40 |
| 18 de Gelo | 134 | 20h30 |

A ida de 1 de Véu ocorreu sem repetir a rota. Comprei uma semente de 20 ouros e voltei pela estrada. Em cópias do save, o caminho sem obstáculo forçado funcionou nas duas versões. Para isolar o defeito, mantive um personagem estacionário na banca, somente no ensaio. A versão antiga [ficou parada](feira-169-banca-antes.webp) por [119 quadros consecutivos](feira-169-banca-antes.json) e não abriu o mercado em 260. A nova [abriu a loja](feira-169-banca-depois.webp) em [136 quadros](feira-169-banca-depois.json). O cenário controlado reproduz um bloqueio compatível com o relato anterior. A posição exata da ocorrência original não foi registrada.

Na primeira tentativa do dia 206 o percurso excedeu 260 quadros. Retomei a manhã desse dia a partir do fechamento de 205, com o mesmo saldo de 62.526. Corrigi o raio usado para calcular desvios, que estava maior que a colisão do passo na escala da cidade. A ida levou 139 quadros e a última visita, no dia 214, levou 134. Um [ensaio separado no corredor](feira-206-corredor-depois.json) registrou dois bloqueios de Alaric e no máximo um quadro consecutivo parado. A posição dos moradores varia quando a página recarrega. Não foi possível atribuir a falha do dia 206 a um morador específico nem garantir que toda combinação de pedestres esteja coberta. Para repetir o ensaio use PROTO_MEDIR_FEIRA=depois, PROTO_FEIRA_GELO=1 e PROTO_OBSTACULO_FEIRA=corredor.

## Limites e verificação

A rotina terminou em geral às 15h20, com máximo de 21h00. Foram 1.259 colheitas, 3.847 regas automáticas e 1.057 individuais. No dia de abertura o mínimo foi de 1 de vigor e 6 colheitas ficaram para depois. Nos demais dias o mínimo foi 16. O diário não registrou rega recusada.

A suíte Node passou em 1.155 testes. O comando `node prototipo/testes/balanco-ajustado.cjs` confere os 112 fechamentos, o estoque e as seis viagens. A campanha usa o save local do ano anterior e as opções PROTO_ANO_RURAL, PROTO_ANO_V20, PROTO_INVESTIR e PROTO_SEGUNDO_ANO com valor 1. PROTO_MEDIR_FEIRA=depois e PROTO_OBSTACULO_FEIRA=banca repetem o ensaio isolado a partir do save criado na noite 168. O controle usou o mundo.js de a5aa789e em uma cópia temporária da página. O escopo foi o protótipo de navegador.
