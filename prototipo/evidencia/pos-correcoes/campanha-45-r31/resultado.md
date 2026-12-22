# Rodada 31 · alcance do arco, criaturas abissais e guardiões

A campanha retomou o andar 85 da R30 e percorreu 45min00,086s ativos em 61,34 minutos de relógio. Os encontros comparativos e o festival rodaram em paralelo, fora da contagem. Houve 155 abates, duas vitórias contra guardiões e uma derrota no andar 91. As 216 movimentações da carteira reconciliaram de 239.583 para 239.920 ouro.

| Janela principal | Abates | Poções | XP bruto | Derrotas |
|---|---:|---:|---:|---:|
| Espada | 74 | 17 | 38.314 | 0 |
| Arco | 33 | 49 | 12.452 | 0 |
| Magia | 48 | 98 | 22.018 | 1 |

A espada avançou a pé do 85 ao 90 e feriu o Void Herald. A campanha carregou os ajustes de mira e dos três inimigos na troca para o arco, aos 15min08s. O arco venceu o Guardião Abissal do 80 aos 23min25s, após nove saídas, e recebeu 2.808 XP. Na mesma incursão, o cajado reencontrou o Void Herald do 90 com 158 PV e finalizou com Fagulha Ígnea, recebendo 6.000 XP. A derrota no 91 custou 11.379 XP. A retirada de um Amuleto de Nyx da fila de recompensas foi confirmada no inventário; havia quatro amuletos indistinguíveis antes do resgate. Os dois guardiões exigiram mais de uma entrada na arena. A mediana dos 92 duelos elegíveis foi de 8,24 segundos e o percentil 90, de 15,75 segundos.

O personagem subiu do nível 72 ao 74, passou de 21 para 23 de Inteligência e de 4 para 5 em magic_arcane_edge. O save reabriu na fazenda com 150 PV, 7.690 XP e 239.920 ouro. O andar 90 permanece registrado na incursão 184. [Medições por arma](frentes.json) · [Duelo e progressão dos chefes](guardioes.jsonl) · [Carteira](resumo-financeiro.json) · [Reabertura do save](reabertura-atributos.json)

## Comparação das armas

Em 13 confrontos de aproximadamente 12 s, restauramos o mesmo checkpoint do andar 91 com 11 criaturas próximas. Todas as armas usaram a mesma armadura e a mesma ficha (Inteligência 21, Força 12, Destreza 10). O piloto empregou arma, guarda, esquiva e habilidades pelos controles do navegador. O total inclui reforços quando as criaturas os convocavam. A ficha tinha graduações e técnicas diferentes por árvore.

| Estratégia | Dano ao grupo | PV restantes de 137 |
|---|---:|---:|
| Espada, ataques leves | 320 | 69 |
| Arco, ataques leves | 295 | 73 |
| Arco, usando as técnicas assim que disponíveis | 161 | 69 |
| Arco, alinhando o disparo e recuando | 290 | 121 |
| Cajado, Corrente Relâmpago, Nuvem Tóxica e Nova | 1.013 | 58 |

A Linha Perfurante atravessou quatro corpos no disparo alinhado. O cajado causou dano coletivo a 13 alvos e gastou 92 de mana. A Flecha Sangrante podia atingir um alvo marcado atrás do arqueiro. A Sangrante, a Linha Perfurante e o Leque usavam uma escala incorreta de distância e ignoravam Mira Longa. Corrigimos a mira, a conversão de tiles e a aplicação da passiva. [Antes, depois e limites da comparação](comparacao/resultado.md)

## Criaturas abissais

Os três tipos de criatura que acertaram o mago antes da derrota da R30 tinham diferenças entre o comportamento definido no catálogo de ataques e a execução.

- O Agarrar de Tentáculo imobilizava o alvo, mas o deslocamento medido antes da correção foi de zero. Na cópia do andar 85, a criatura passou a causar 13 de impacto, puxar 60 px e prender por 1 s. O limite em piso livre é dois tiles (64 px), encurtado por corpos ou cenário. Sair da linha durante a preparação de 0,8 s evitou os três efeitos. Postura estável impediu o arrasto no teste de regressão. [Prova de impacto e esquiva](tentaculo/navegador.json)
- O Ceifador Abissal herdava a invocação do guardião. O ensaio anterior produzia dois lacaios por ativação. Agora a criatura anuncia o Rasgo de Fase em linha e avança. No andar 85, o golpe causou 39 PV e 2 s de confusão. Sair pela lateral evitou o contato. O teste verifica também a contagem de criaturas após a investida. [Duelo no 85](ceifador/navegador.json)
- O Drow usava o teleporte de outra espécie. A Dança das Sombras passou a executar três cortes no arco frontal, com sangramento no último contato. No checkpoint orgânico do andar 81 da R25, a armadura reduziu os impactos a 3, 1 e 1 PV. Sair do arco evitou a sequência inteira. [Três cortes e passo lateral](danca/navegador.json)

Os duelos isolaram um exemplar vivo da formação, com reposicionamento inicial para medir contato e esquiva. [Seis tomadas reais dos golpes](tres-ataques-da-caverna.mp4)

## Festa e relações

No Ano Novo, o personagem entregou cinco uvas a cinco moradores e resgatou a recompensa na praça às 14h. Aos quatro presentes, reabrir o jogo preservou o progresso e o resgate ainda estava bloqueado. Ao completar o quinto, o personagem recebeu 50 de ouro e 100 XP, uma única vez. Os moradores ganharam amizade, e consumir o bolo levou a saciedade de 87,4 a 100. O teste usou uma cópia do save e 41 noites pela cama. [Percurso na cidade e recarga](evento/resultado.md)

## Validação e cobertura restante

Passaram 604 testes automatizados. O teste integrado do Chromium validou plantio, missão, venda, combate, recarga e quatro ambientes em duas resoluções. A revisão pelo Fable 5.2 foi tentada com os agregados autorizados e retornou HTTP 429, credits_required. Ainda falta medir o custo de retirada e reabastecimento diante dos mesmos chefes começando com as mesmas reservas. A rota orgânica jogou com a ficha mista e os estoques acumulados da campanha. [Regressões](regressoes.txt)
