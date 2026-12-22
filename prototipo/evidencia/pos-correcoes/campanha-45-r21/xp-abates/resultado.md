# XP por abate, saque raro e derrota

O protótipo pagava o XP da ficha pela morte da criatura independentemente dos níveis dos combatentes. A direção de balanceamento estabelece um acréscimo de 8% por nível de diferença, com mínimo de 25% e máximo de 200% da ficha. O protótipo agora usa o nível real da criatura gravado no encontro e o nível do herói antes do abate. O ganho exibido inclui a marca de magia quando aplicável e o bônus da refeição. [Curva e regra de raridade](../../../../../docs/design/gameplay/combat/BALANCE_CURVES_DIRECTION_v1.0.md)

| Criatura de exemplo | Nível do inimigo | XP da ficha | XP para herói 64 sem bônus |
| --- | ---: | ---: | ---: |
| Carrapato de brasa | 45 | 179 | 45 |
| Escavador de caverna de elite | 45 | 80 | 20 |
| Elemental de terra maior | 80 | 240 | 480 |
| Guardião Abissal | 80 | 1.800 | 3.600 |

Os valores da tabela são o resultado do cálculo por criatura. Como controle jogável, reabrimos duas vezes o mesmo save criado na R20 durante a preparação de um Broto de Raiz Negra. O herói de nível 64 apontou o cajado para a mesma criatura de nível 1 e 22 PV e aplicou um golpe leve. O abate concedia 7 XP. Com a correção, concedeu 2 XP, arredondados de 1,75. Os dois arquivos identificam o save pelo mesmo SHA-256. [Antes](antes.json) · [Depois](depois.json)

Com 15 níveis de vantagem do herói, o sorteio ponderado usa as entradas comuns e omite a rolagem adicional de raros. Aos 14 níveis de vantagem, os raros continuam elegíveis. Materiais garantidos, essências, itens de missão e recompensas obrigatórias de guardião preservam sua regra. Testamos os limites de nível, a passagem de nível com refeição, a mensagem de XP e as duas faixas de saque em 80 sementes. Passaram 529 testes na suíte local nesse ponto da rodada. [Regressões](regressoes.txt)

## O que a morte faz com a experiência

A regra de morte consolidada admite tanto a fazenda quanto a aldeia como zona segura de retorno. A cidade do protótipo atende a essa definição de zona segura. [Regra vigente de Anya](../../../../../docs/game_rules/death_anya_corpse_rules.md)

A FASE9J especifica a perda de **todo o XP parcial do nível atual** na derrota. O nível alcançado é preservado. O runtime Unity aplica a política de morte e subtrai o XP parcial do total. No protótipo, a perda fica discriminada no corpo e a recuperação devolve bens, equipamento e ouro. Anya cobra 50 moedas, reduzidas para 30 com o serviço de Zrix. A recuperação dos pertences mantém a perda de XP. [Decisões D7 e D8](../../../../../.specs/implementados/spec_fase9j_cave_entry_loadout_death_anya_corpse.md) · [Política Unity](../../../../../Assets/_Game/Scripts/Cave/Death/CaveDeathPolicy.cs) · [Progressão Unity](../../../../../Assets/_Game/Scripts/Player/Progression/PlayerProgressionManager.cs)

Há duas diferenças a conferir na futura integração. A especificação FASE9J localiza o despertar na Fonte da fazenda, enquanto o protótipo abre a cena da cidade. Na chamada de abate do Unity, a leitura estática encontrou uma fórmula que usa nível autorado, dificuldade e override do inimigo. Ela pode divergir da XP-base do bestiário e da escala relativa. Por exemplo, o asset do Guardião Abissal declara 1.800 XP, nível 80 e override zero. A fórmula chamada por EnemyHealth implica 80 × 100 = 8.000 XP nesse caso. Esta última comparação é de código e dados. Nenhuma partida Unity mediu esse valor nesta rodada. [Ficha](../../../../../Assets/_Game/Data/Enemies/Canonical/enemy_abyssal_gatekeeper.asset) · [Emissão da recompensa](../../../../../Assets/_Game/Scripts/Combat/EnemyHealth.cs) · [Fórmula Unity](../../../../../Assets/_Game/Scripts/Player/Progression/PlayerProgressionRules.cs)
