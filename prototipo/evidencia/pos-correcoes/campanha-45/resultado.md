# Campanha de 45 minutos no Chromium

| Medida | Início | Encerramento |
| --- | --- | --- |
| Nível e XP no nível | 2 e 58 XP | 13 e 664 XP |
| Abates acumulados | 25 | 741 |
| Andar | 1 | 18 |

O roteiro automatizado usou os controles do jogo em uma campanha previamente salva. O contador registrou 2.700.178,792 ms ativos em 67 min 17 s de relógio. A medição considera ações, deslocamentos e combate, exclui pausas e limita o tempo creditado por iteração. As regressões automatizadas e os cenários paralelos de fazenda, cidade e arena tiveram contagem separada.

## O que ocorreu

- A campanha financiou arco, dez flechas, reparos, espada, armadura e adaga com compras e vendas. O arco disparou as dez flechas. O personagem empunhou espada e adaga juntas e usou magia e Avanço de Aço em combate.
- O personagem investiu seis pontos em quatro talentos. Chegou ao fim com Pegada de Ferro 2, Fluxo de Duas Lâminas 2, Postura Guardada 1 e Avanço de Aço 1. A afinidade final da árvore ficou fora do alcance observado.
- Houve quatro derrotas e duas recuperações de corpo. Uma nova queda durante o resgate substituiu o corpo anterior. O último corpo permanece no andar 18 com 71 moedas. O personagem terminou com 32 moedas, 59 PV, espada de ferro e armadura de couro.
- A Rainha dos Ácaros caiu uma vez e o Meteor Ooze King três vezes em incursões distintas. O personagem alcançou cinco incursões e conservou os marcos. O pico e o andar final coincidiram em 18.
- A campanha registrou dois plantios de trigo, cinco regas e uma colheita. O diário cobre o dia 2 ao 38.

## Correções e contraprovas

- Com 40 espaços ocupados, derrotar um inimigo agora mantém o abate e o XP, reservando o saque excedente para retirada. O teste com mochila vazia e cheia confirmou o mesmo saque e a retirada única após carregar. [Contraprova](../saque-lotado.json)
- A tela de derrota passou a informar o andar, o ouro deixado, a arma principal, uma amostra da bolsa, a tarifa de Anya e o risco de outra queda. A banca passou a usar os nomes em português dos materiais. A venda de materiais traduzidos ocorreu na própria campanha.
- Os duelos da arena passaram a dar tempo para ler o primeiro ataque. A matriz de arena registrou 7 de dano da investida contra o personagem parado, 4 em guarda e zero com esquiva. O projétil arcano básico passou a respeitar seus 0,20 s de preparo. [Arena](../torneio-alaric-depois.json) · [Magias](../preparo-magias-chromium.json)
- A mineração seleciona um veio alcançável e considera o grau da ferramenta. No protótipo, um grau abaixo rende pedra e preserva o veio. A regra de ferramenta insuficiente do Unity precisa ser conciliada ao portar. [Mineração](../mineracao-organica-corrigida.json)
- O ciclo de colheita, pão, venda, compra do celeiro e cabra, leite e queijo foi exercitado em partida separada. A missão inicial foi retestada em um jogo novo e o serviço de Tovin por conversas na cidade. [Queijaria](../colheita-queijaria.md) · [Primeira missão](../historia-inicial.md) · [Tovin](../campanha-tovin-organica.json)

## Persistência e alcance

O roteiro reabriu o save pelo título e comparou com o recibo obtido na pausa, incluindo equipamento, bolsa, atributos, XP e os cinco snapshots da última incursão. O SHA-256 do arquivo da partida é `07cf4daba5596275185af253ee58f8a987908960734717971dd7f52c243efd50`. Os 321 testes de regressão passaram. A campanha cobre uma semente e uma combinação de talentos. O controle automatizado e a amostra de dez flechas limitam conclusões sobre conforto no toque e equilíbrio de uma campanha inteira dedicada ao arco.

[Save reaberto](partida-final.json) · [Contagem de tempo](sessao.json) · [Diário de eventos](eventos.jsonl) · [Captura final](fim.webp) · [Regressões](regressoes.txt)

## Revisão com o Fable

O Fable recebeu métricas agregadas e um recorte das transições da campanha. Encontrou dois pontos para investigar em outras partidas: a concentração de derrotas nos andares 15 a 18 e o ouro consumido para recomprar o mesmo equipamento após cair. A rota de retorno pelo marco 15 também explica por que o jogador voltou a enfrentar o mesmo guardião em novas incursões. Os quatro nocautes constam do diário completo; o recorte de transições recebido pelo revisor descrevia em detalhe apenas a última derrota. [Parecer do Fable](fable-final.json)

Após o encerramento do primeiro Chromium, um segundo processo leu do disco os mesmos bytes do save no perfil de teste. Na cópia, a navegação pelo marco e pela escada revisitou duas vezes o guardião da mesma incursão, com a simulação pausada para isolar o efeito. O guardião continuou morto e os 664 XP, 32 moedas, bolsa, snapshot do andar e único Fragmento da Água permaneceram idênticos. [Contraprova de persistência e recompensa](persistencia-processos-guardiao.json)
