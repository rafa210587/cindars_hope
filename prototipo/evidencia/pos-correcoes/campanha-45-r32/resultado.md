# Rodada 32 · custo da retirada e contrajogo

A campanha retomou a fazenda no nível 74 e jogou 45min00,300s ativos sequenciais em 63,21 minutos de relógio. O tempo dos ensaios independentes ficou fora da contagem. Foram 171 abates e três derrotas.

| Janela | Andares de combate | Abates | Derrotas | Poções | Chefe ou minichefe vencido |
|---|---|---:|---:|---:|---|
| Espada | 75–77 | 96 | 1 | 30 | Meteor Ooze King, no 75 |
| Arco | 70–72 | 12 | 0 | 55 | Guardião Dracônico, no 70 |
| Magia | 85 e 60–63 | 63 | 2 | 82 | Artífice, no 60 |

A espada perdeu 7.690 XP na primeira incursão do 75. A segunda tentativa com contra-ataques após a guarda venceu o minichefe e chegou a pé ao 77. O arco venceu o guardião e desceu ao 72. A magia caiu duas vezes no 85 e depois avançou do 60 ao 63. A ficha acumulou 30.872 XP bruto e perdeu 35.076 pelas derrotas. O save reabriu no 63 com 128 PV e 3.486 XP do nível 74.

Houve 41 decisões de retirada. O piloto iniciou 29 por baixo vigor e 12 por baixa vida. Foram 38 retornos e três derrotas. O arco fez 161 reposicionamentos para recuperar vigor no próprio andar. Houve 21 visitas à cidade, 15 com compras. As compras somaram 7.120 moedas. A carteira fechou em 232.720, queda líquida de 7.200 em 210 movimentações reconciliadas. Nas 115 lutas completas elegíveis, a mediana foi 6,01 s e o percentil 90 foi 18,30 s. As janelas por arma enfrentaram faixas de andar diferentes. [Medições por arma](frentes.json) · [Motivos das retiradas e abastecimento](abastecimento-e-retiradas.json) · [Carteira](resumo-financeiro.json) · [Reabertura](reabertura-atributos.json)

## Recuar ou sustentar contra o mesmo chefe

Em quatro lutas por comandos do Chromium, a mesma maga começou com 146 PV, 12 poções e o mesmo Guardião Abissal no andar 80. Ao iniciar a retirada o chefe tinha 550/656 PV. Efeitos periódicos já aplicados o reduziram para 518. Ir até a escada custou 24 PV em 11,0 s. A compra de uma poção custou 40 moedas. Voltar ao alcance do chefe levou 8,2 ou 9,8 s além dos 7,8 s de comércio e recargas.

As duas lutas contínuas terminaram em derrota aos 71,1 e 59,1 s, ambas com o chefe em 437 PV. Das duas após o reabastecimento, uma terminou aos 75,1 s com a maga viva, 120 PV, duas poções e o chefe em 111 PV. Na outra, os reforços receberam parte dos ataques e a maga caiu após 56,7 s com o chefe em 518. Nenhuma dessas quatro tentativas o derrotou dentro do recorte. Nas derrotas em que a recuperação foi executada, a Fonte devolveu o ouro do corpo mediante taxa de 30 moedas. O total de saídas líquidas de caixa foi de 30 sem compra ou 70 com ela, além do consumo de poções que já estavam no inventário. Os 62 IDs e respectivos PV, o terreno, recursos e interações da sala persistiram entre as visitas. [Ponto comum, controles e repetições](retirada/resultado.md)

## Acólito do Vazio

Na derrota do andar 91 da R31, o acólito causou dano com golpes de um elemental de sombra. O catálogo atribui ao acólito uma magia à distância e a Litania do Vazio. Corrigimos a seleção por espécie e conferimos o contato usando uma cópia do andar 90 da mesma incursão. O projétil custou 11 PV em cheio. A litania avisou por 0,95 s, manteve o círculo onde a conjuração começou e custou 23 PV dentro dele. O passo lateral evitou os dois ataques. A fraqueza diminui a potência dos novos ataques em 15% por quatro segundos antes dos modificadores de recuperação de status. Esse percentual segue a referência de fraqueza do catálogo. [Projétil](projetil/navegador.json) · [Litania](litania/navegador.json) · [Quatro tomadas no navegador](acolito-do-vazio.mp4)

O novo projétil também expôs um problema com vários atacantes. Se o conjurador saísse da lista de criaturas atualizadas naquele quadro enquanto o projétil voava, outro atacante podia anunciar contato apenas 0,26 s depois do primeiro. O grupo passou a levar em conta o impacto já anunciado, inclusive durante o voo. O teste de regressão conferiu o intervalo mínimo de 0,38 s para novos golpes no bando, a continuidade de combos antigos e a recarga do mesmo checkpoint.

## Criação e cozinha

Construímos o galinheiro por quatro madeiras e 35 moedas, adotamos a galinha por 80 e compramos cinco rações por 5. Dois ovos valiam 24 moedas crus. Transformados em café da manhã e enviados juntos como um prato, renderam 45. O processamento acrescentou 21 moedas. A margem sobre as duas rações foi 43, antes da construção e da adoção. Dois cuidadores estavam consumindo ração em dobro. Depois da correção, Dagna e Zrix cuidaram da mesma galinha, que produziu um ovo e consumiu uma única ração. A recarga confirmou o saldo. [Percurso, tela da cozinha e conferência da alimentação](criacao/resultado.md)

## Validação e cobertura restante

Os 607 testes automatizados passaram após a correção do espaçamento de impactos. O teste integrado do Chromium passou para plantio, missão, venda, compra, combate, recarga, quatro ambientes e dois layouts. A consulta ao Fable 5.2 com os agregados permitidos retornou HTTP 429 com código credits_required. A repetição com o Guardião Abissal mostrou quatro desfechos de curto prazo. A comparação até a vitória com o mesmo orçamento inicial de poções ainda está aberta. [Regressões](regressoes.txt)
