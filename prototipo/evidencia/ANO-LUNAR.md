# V14 a V19 · Fazenda, cidade e caverna

Protótipo de navegador, 15/12/2026. [Livro de safras](safras.html#luas) · [Diário completo](ano-rural-navegador.json) · [Custos e margens](safras-progressivas/sustento-v19.json).

## Calendário

Cada estação dura 28 dias. O ano tem 112 dias. O brilho acompanha a noite das 18h às 6h. A perseguição na caverna acompanha o dia de pico inteiro, com indicação no relógio. Afeta só o avanço de criaturas comuns fora do alcance de ataque. A regra preserva chefes, minichefes, janelas de ataque e os andares visitados.

| Dia local | Efeito | Perseguição |
|---|---|---|
| 7 · Alihana | Luz prateada, um dia extra de crescimento ao amanhecer em terra regada, economia de vigor e mais sementes no bosque | −6% |
| 14 · Senya | Luar rubro. Cultivos elegíveis em crescimento podem produzir variantes de 1,5×, 3× ou 6× o valor base, com chances exclusivas de 8%, 2% e 0,2% | +6% |
| 21 · Nyx | Banca de Yael após a descoberta com Maelor. Na fazenda há 50% de calma, 25% de ronda, 20% de incursão e 5% de alcateia rara | +12% |
| 28 · Convergência | Feira com bônus de 25% na especialidade da estação. Ronda sem dano | +4% |

Senya permite guardar a colheita, presentear, fazer infusões ou entregar uma amostra por semana a Maelor. A letra miúda do risco de Nyx importa. A primeira estação, a estufa e os animais ficam a salvo. A perda máxima é o menor valor entre 10% das plantas expostas, arredondado para baixo, e três plantas. Com menos de dez, nenhuma é perdida. A vigília oferece defesas e mostra a previsão.

Na cidade, moradores comentam os picos. A terceira semana destaca sineta solar, pimenta solar, abóbora do vale e nabo de geada nas estações respectivas. A especialidade recebe 10% nos dias comuns. Cultivos fora da estação recebem 12%. Cada 24 unidades vendidas nos sete dias anteriores reduzem o preço em 5 pontos percentuais até 20, somando todas as qualidades da mesma cultura. O preço fechado na caixa sobrevive à virada da estação.

## Campanha automatizada no Chrome

O comando PowerShell `$env:PROTO_ANO_RURAL='1'; node prototipo/testes/navegador.cjs` abre um perfil isolado. O teste usa a interface e o mapa de caminhada automática com quadros de 400 ms. A simulação do jogo executa os trajetos. Sem edição de posição, dinheiro, inventário ou data. A introdução é dispensada.

Foram 290 trajetos, galinheiro contratado no dia 4, galinhas adotadas nos dias 6, 9, 12 e 15, alimentação comprada em lotes de cinco, remessas de madeira e ovos. Abertura de 100, receitas de 8.424, gastos de 2.595 e saldo de 5.929. Fechamentos de 836 em Semeio, 2.517 em Brasa, 4.223 em Véu e 5.929 em Gelo. O calendário retornou ao dia 1 de Semeio.

A rotina terminou entre 8h50 e 9h30. O HUD mostrava 100 de vigor ao chegar à cama. Essa leitura inclui a recuperação no caminho e não mede o mínimo intradiário. É uma rota curta, sem plantio intensivo e sem exposição de lavouras a Nyx. As onze capturas de atmosfera usam cenários preparados separados.

## Estratégias com produção agrícola

Simulação por comandos do jogo com deslocamentos abreviados, 100 de ouro inicial, duas galinhas e 205 refeições em 112 dias.

| Estratégia | Ouro em ração | Trigos desviados | Vigor gasto | Saldo |
|---|---:|---:|---:|---:|
| Compra | 865 | 0 | 2.046 | 13.608 |
| Mista | 420 | 25 | 2.096 | 13.767 |
| Produção | 0 | 50 | 2.146 | 13.896 |

Produzir sacrificou 577 em remessas. A vantagem líquida de 288 equivale a 2,88 por ponto de vigor adicional. Comprar pode compensar se outro uso do tempo e vigor render mais. Com duas vacas, oito touceiras reduziram a despesa de 2.675 para 825. O saldo passou de 17.710 para 19.525. Planejar reserva para o Gelo segue útil.

## Verificação automatizada

A suíte completa passou em 1.037 testes com `node --test --test-reporter=spec prototipo/testes/*.test.cjs`. O cenário de calendário mede deslocamento de uma criatura comum nas quatro datas, compara o chefe com o dia comum, verifica recarga de mutação e pedido semanal, rejeita histórico inválido e confere o pagamento do último dia da estação.

## Limites

As comparações medem rotas específicas. Faltam avaliação humana do ritmo e campanha manual integrada com cidade, lavoura e caverna. As specs permanecem em validação no protótipo.

Unity validation: NOT RUN
Reason: escopo exclusivo do protótipo HTML e JavaScript
Command attempted: nenhum comando Unity
Residual risk: Unity compile not validated locally
