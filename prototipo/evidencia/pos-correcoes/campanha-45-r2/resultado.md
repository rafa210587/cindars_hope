# Segunda rodada de 45 minutos

A campanha retomou o save final do andar 18, no nível 13 com 664 XP e 741 abates. Após **45 min 00,059 s de atividade medida** no Chromium, o personagem havia alcançado o marco 35, conquistado seis níveis e feito 459 novos abates. Terminou na fazenda, no nível 19 com 473 XP, 34 PV, 78 moedas, duas flechas na bolsa e 12 de integridade no arco. O contador excluiu as pausas e retomadas dos 71 min 07 s de relógio. As bancadas paralelas estão fora desse tempo.

## Progressão observada

- O corpo deixado na rodada anterior foi recuperado pela Fonte. Houve zero nocautes nesta rodada, inclusive uma retirada da caverna com 1 PV. O jogador pôde financiar flechas e reparos e alternou tiros com Fireball e Cura Menor.
- O Fungal Patriarch caiu no andar 20. O arco derrotou o Rimelock Colossus no 30 e concedeu o Fragmento da Memória. Água e Memória foram integradas na Fonte. Três pontos vieram dos níveis 14, 16 e 18 e dois das entregas de fragmento. Mão Firme elevou o dano bruto do arco de 33 para 34 e Poço de Mana aumentou o limite de 100 para 110.
- Thalindra ensinou duas magias de grau V cedo demais. Houve três conjurações de Ruptura de Senya antes de retirá-la do roteiro. Os resultados da rodada incluem essa vantagem. A partir do andar 26 o roteiro passou a abrir caminho para a escada sem exigir que todos os grupos fossem derrotados.
- O save final foi reaberto e conferido, incluindo os 22 snapshots da incursão. SHA-256 do save portátil: `561a6f87f55a4333b7c2652164e92b04ae43d6acfce305defaf5c397870dd1d4`.

## Correções e cobertura complementar

| Situação reproduzida | Resultado após a correção |
| --- | --- |
| Recuperar o corpo com 40 espaços ocupados cancelava também ouro e equipamento. | A pilha compatível recebe as pedras e os itens que excedem o limite ficam em Entregas. A taxa de Anya é cobrada uma vez. Foi possível reabrir e recolher um item. [Conferência no Chromium](../recuperacao-lotada-chromium.json) |
| Flecha de fogo ou gelo só causava dano do elemento quando o status secundário ativava. | Todo impacto usa a afinidade elemental, com 25% de chance separada para o status. Após uma derrota, o resgate e a recompra preservaram a quantidade de flechas. [Bancada de reposição](../reposicao-arco.json) |
| A loja oferecia Eco de Anya e Ruptura de Senya antes de magias comuns, sem exigir grau V. | O código exige 26 pontos na árvore de Magia para as duas. No Arquivo, os cliques bloqueados mantiveram as 32 moedas da cópia R1. Fireball custou 25 e persistiu. Os requisitos narrativos sem IDs de conteúdo seguem pendentes. [Loja de Thalindra](../thalindra-r1-loja.json) |
| Festival do Plantio em duas campanhas novas. | Cinco sementes plantadas em canteiros distintos, progresso após recarga e entrega única de 40 moedas e 60 XP. O nível 2 e o ponto de habilidade persistiram. [Festival](../plantio-organico.json) |

Passaram os **325 testes**. Permanecem por medir o percurso a partir do 36, a viabilidade de arco sem apoio de magia e a progressão de uma personagem nova sem acesso prematuro à Ruptura. [Registro de entradas](eventos.jsonl) · [Partida final](partida-final.json) · [Captura no navegador](fim.webp) · [Regressões](regressoes.txt)

A cópia reabriu em outro processo do Chromium. Voltar ao Colosso pelo marco e pela escada da mesma incursão manteve sua vida em zero e a contagem em um abate, com os mesmos XP, moedas, bolsa e fragmentos. [Conferência entre processos](persistencia-processos-guardiao.json)

O Fable apontou uma diferença de 353 moedas entre os saldos e o subconjunto de compras e vendas que recebeu. O diário amostrado não permite atribuí-la a uma perda de ouro. A próxima auditoria de economia deve registrar o saldo antes e depois de cada transação, inclusive reparos e recuperação. Outra comparação sugerida é repetir os andares 18–35 com um orçamento fixo para medir quanto a reposição do arco e das flechas influencia a sobrevivência. [Parecer sobre as métricas](fable-final.json)

Na rodada seguinte, o diário completo explicou as 353 moedas. A conciliação das 264 variações observadas fechou em 32 moedas iniciais + 46 líquidas = 78 finais. [Conciliação e livro-caixa](reconciliacao-ouro.md)
