# Draconic Elder no andar 100

A campanha R16 derrubou o guardião em 5,551 s entre o primeiro dano e a morte. Na reprodução anterior à correção, espada, arco e híbrido venceram todos os 24 duelos em 2–2,5 s. O guardião resolveu um único golpe por duelo. A versão antiga tinha quatro índices de fase e o mesmo conjunto de ações em todas as fases, inclusive invocação na abertura.

O bestiário de Vaalara descreve três fases, com ataques terrestres, voo e mergulho, seguidos de pouso com o núcleo exposto por cinco segundos e chamada de Wyrmlings. A versão nova usa esse perfil e as duas fraquezas situacionais do catálogo, gelo nas asas e radiante no núcleo. O protótipo traduz os 6.500 PV do catálogo em 830 PV nesse encontro. Na calibração intermediária a 602 PV, os grupos de espada e híbrido ainda matavam durante os preparos do mergulho e da invocação.

## Pares finais

Quatro sementes × duas aberturas × sete combinações de comandos e equipamento. Personagens, ranks, durabilidade e munição vieram dos saves reais R8, R9, R12 e R15. Os ensaios são simulações controladas com vida, mana e vigor cheios na abertura, acesso ao encontro preparado e as demais criaturas iniciais isoladas. A invocação durante a luta permanece ativa. Tempo de vitória contado do primeiro dano à morte. Cada linha contém oito confrontos por versão.

| Estilo | Versão anterior | Versão nova |
|---|---|---|
| Espada de aço | 8 vitórias, 2 s | 8 vitórias, 6–6,5 s |
| Arco básico | 8 vitórias, 2–2,5 s | 8 vitórias, 6,5–7 s |
| Espada de mithril e fogo | 8 vitórias, 2 s | 8 vitórias, 6 s |
| Arco e gelo com guarda | 8 vitórias, 2 s | 8 vitórias, 6 s |
| Só Bola de Fogo | 8 derrotas | 8 derrotas |
| Só Espinho de Gelo com guarda | 8 derrotas | Sobreviveu 75 s nos oito duelos, sem vitória |
| Grimório e Corrente de Raios com guarda | 8 derrotas | Sobreviveu 75 s nos oito duelos, sem vitória |

Nos 32 duelos vencidos na versão nova, o guardião concluiu um golpe de terra, um mergulho e uma invocação. O dano sofrido variou de 70 a 88 com espada de aço sem guarda e de zero a 17 com arco e gelo protegendo-se nos sinais de ataque. A bancada não validou vitória com magia pura. Os dois controles de guarda tampouco usaram itens de reposição de mana, e o personagem usado no ensaio de fogo não possuía um cajado intacto equipado. A sustentabilidade do mago no encontro completo segue em aberto.

A alteração só se aplica ao gerar o guardião de um andar 100 novo. O teste de persistência reabriu um guardião antigo com 116/291 PV e a fase antiga preservada. Na fase final nova, a recarga conservou o mesmo prazo do núcleo exposto e as duas criaturas invocadas. O controle dos andares 95–101 confirmou 4.500 XP, uma escama, desbloqueio da forja e a sequência de guardiões. A suíte de regressão desta revisão passou em 400 de 400 testes.

Evidências: `anciao-antes.json` (32 duelos executados antes da edição), `anciao-legado-pareado.json` (56 controles legados), `anciao-matriz.json` (56 duelos do encontro atualizado) e `anciao-regressao.txt`.
