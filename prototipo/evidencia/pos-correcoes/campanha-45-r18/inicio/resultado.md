# Travessia dos marcos 10 e 20

## Correção e repetição

No nível 5, a Rainha de 49 PV caía antes de liberar qualquer ação. Na primeira tentativa de arco e Bola de Fogo no nível 19, o mesmo acontecia com o Patriarca de 136 PV. Antecipei o chamado inicial para o contato visual com o jogador. A Rainha prepara a chegada de dois ácaros por 0,9 s. O Patriarca prepara sua invocação autorada de dois rastejadores de esporos por 0,8 s. Durante esse intervalo, a criatura assume a pose de conjuração e um pulso claro se expande sob os pés. A invocação em si causa zero de dano. Os lacaios entram no mesmo piso e preparam seus próprios golpes. [Abertura da Rainha](10-nivel5-pulso-foto-sem-preparo.webp) · [Abertura do Patriarca](20-nova-pulso-foto-sem-preparo.webp) · [F05](../../../../../.specs/implementados/spec_fable_05_cave_boss_phase_ai_runtime.md) · [Fichas dos chefes](../../../../../docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md)

| Partida após a correção | Ações liberadas pelo chefe | Resultado |
|---|---:|---|
| Rainha, nível 5, espada de ferro, sem descanso prévio | 1, incluindo os dois ácaros | Chegou ao 11. O personagem ficou com 78 PV quando a Rainha caiu. |
| Patriarca, nível 19, arco básico, duas flechas e Bola de Fogo | 1, incluindo os dois rastejadores | Chegou ao 21 com 82 PV. |
| Patriarca, nível 19, espada de ferro e Bola de Fogo | 1, incluindo os dois rastejadores | Chegou ao 21 com 89 PV. |
| Primeira descoberta do 20, nível 13, sem descanso desde o 18 | 3 | Chegou ao chefe com 24 PV, derrotou-o com 2 PV e caiu entre o bando e a saída. |
| Primeira descoberta do 20, mesmo nível 13, após descanso na fazenda | 4 | Chegou ao chefe com 73 PV, derrotou-o com 30 e passou ao 21 com 10. |

A primeira descoberta do marco começou na partida da R1 com o nível 20 ainda fechado. O jogador desceu a pé do 18 ao 19, descobriu o 20 e enfrentou o chefe recém-gerado. Antes da correção, esgotado, caiu quando restavam 21 PV ao Patriarca. Descansado, passou ao 21 com 26 PV. Os poucos PV na saída após a correção sustentam que prolongar ainda mais todo o encontro também atingiria quem está progredindo pela primeira vez. O controle de nível 19 continuou a derrotar o chefe rapidamente com Bola de Fogo.

[Rainha depois](10-nivel5-depois-sem.json) · [Patriarca com arco](20-nova-depois-sem.json) · [Patriarca com espada](20-nova-depois-preparo.json) · [Primeiro 20 antes, sem descanso](20-primeira-sem.json) · [Primeiro 20 antes, descansado](20-primeira-preparo.json) · [Primeiro 20 depois, sem descanso](20-primeira-depois-sem.json) · [Primeiro 20 depois, descansado](20-primeira-depois-preparo.json) · [Verificações automatizadas dos dois chefes, dos PV e do save durante a preparação](regressoes.txt)

## Medição anterior à correção

Seis tentativas com guardião vivo no Chromium chegaram ao andar seguinte. Todas usaram equipamento já conquistado, comandos do mapa, cliques para caminhar, teclas de combate, guarda, habilidade e magia. Nenhuma consumiu poção. A leitura do estado guiou o controle automatizado até o chefe, inclusive por trechos que ainda estavam fora da câmera. Os tempos vão da chegada ao marco à derrota do chefe e incluem aproximação e inimigos no caminho. A coluna de ações conta golpes principais que chegaram à liberação, inclusive quando erraram.

| Marco e personagem | Preparo | PV / vigor / mana na chegada | Ações do chefe | Até a vitória | Chegada ao próximo andar |
|---|---|---:|---:|---:|---|
| 10 · nível 5 | Espada de ferro e cura menor, sem descanso | 85 / 100 / 11 | 0 | 3,45 s | 11 · 100 PV / 16 vigor |
| 10 · nível 5 | Mesma espada e magia, com descanso | 100 / 100 / 100 | 0 | 14,11 s | 11 · 100 PV / 38 vigor |
| 10 · nível 13 | Espada de ferro e projétil arcano, vindo do 18 sem descanso | 37 / 5 / 5 | 1 | 10,34 s | 11 · 30 PV / 7 vigor |
| 10 · nível 13 | Mesma espada e magia após descanso na fazenda | 100 / 100 / 100 | 0 | 7,48 s | 11 · 96 PV / 10 vigor |
| 20 · nível 19 | Arco básico a 12 de integridade, duas flechas e Bola de Fogo | 100 / 100 / 110 | 0 | 3,10 s | 21 · 82 PV / 42 vigor |
| 20 · nível 19 | Espada de ferro íntegra e Bola de Fogo | 100 / 100 / 110 | 1 | 3,90 s | 21 · 87 PV / 5 vigor |

A Rainha tinha 49 PV. A partida de nível 5 retomou o snapshot anterior com a Rainha ainda ilesa e trocou o machado pela espada inicial antes das duas tentativas. Retirar-se para descansar exigiu atravessar parte da população e alterou a posição de partida. As duas durações incluem rotas diferentes. O personagem de nível 13 chegou com poucos recursos na tentativa que mais puniu erro, mas conseguiu passar. [Nível 5 direto](10-nivel5-sem.json) · [Nível 5 com descanso](10-nivel5-preparo.json) · [Nível 13 direto](10-sem.json) · [Nível 13 com descanso](10-retirada-preparo.json)

O Patriarca Fúngico teve 136 PV nos dois combates da nova incursão. Cada tentativa começou com o mesmo checkpoint orgânico do nível 19. Um KO deliberado no 35, o despertar e a recuperação de equipamento na Fonte abriram a incursão 6. O marco 20 continuou descoberto. Mesmo o arqueiro com apenas duas flechas pôde usar Bola de Fogo. O Patriarca caiu com o jogador ainda em 100 PV nas duas tentativas. Os bandos e a marcha até a saída custaram os 13 a 18 PV restantes. No controle de espada, toda a mana e 95 dos 100 pontos de vigor haviam sido gastos ao chegar ao 21. [Arco e magia](20-nova-sem.json) · [Espada e magia](20-nova-preparo.json) · [Captura no 21](20-nova-preparo.webp)

**Leitura da primeira medição.** A Rainha não chegou a soltar um golpe nos dois controles de nível 5. O Patriarca liberou no máximo um nas duas tentativas de nível 19. O custo de recursos no percurso foi maior para quem chegou sem descanso. A amostra cobre uma semente por par e um controlador capaz de antecipar a guarda.

Em duas visitas anteriores ao 20, o snapshot da incursão 5 restituiu o chefe já derrotado com seu antigo teto de 71 PV. Ambas passaram ao 21. Essas visitas estão fora das seis lutas. Uma tentativa de roteiro parou no 18 ao chegar à escada sem confirmar o retorno à superfície. A repetição confirmou o retorno, dormiu e atravessou o marco. Os ensaios foram paralelos e ficaram fora do relógio da campanha principal. [Revisita com arco](20-sem.json) · [Revisita com espada](20-preparo.json)

[Controle comparativo de dois bandos comuns no andar 18](bando.md)
