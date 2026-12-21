# Campanha autônoma do Game Lab

Pedido aprovado em 20/12/2026. Ampliar o simulador Node em prototipo/testes/lab/ (agente, historia, minerais, luta, campanha, index e painel), SIMULACOES.md e evidência em prototipo/evidencia/game-lab/campanha/. Sem alterar regras do jogo, runtime Unity ou arquivos de saves do jogador.

- Partir de Estado.novo(), sem presets, concessões, atribuições de vitória ou atalhos de missão. Permitir deslocamentos abreviados como no simulador de domínio. Registrar semente, decisões, marcos, amizades, recursos, causa de parada e desfecho.
- Decidir entre financiar, melhorar equipamento, lutar, descansar, explorar, coletar, conversar, resolver missões e voltar a marcos. Usar ações reais, inclua calendário, misericórdia e fragmentos.
- Oferecer execução do Game Lab por semente e escolha de final, com relatório e falha explícita se faltar objetivo. Validar por campanha do começo ao fim, conferir 21 missões, nível 101 visitado, decisão final persistida e progresso social após save/load. Separar validação do domínio e da interface.
- Referência antes da mudança: simulador mago 192 bloqueado ao descer do 19 pelo Guardião da Água e data. Preservar simuladores existentes.

## Validação local concluída em 20/12/2026

Node 24, [comandos de campanha](../../prototipo/testes/SIMULACOES.md), [painel consolidado](../../prototipo/evidencia/game-lab/campanha/index.html) e [dados](../../prototipo/evidencia/game-lab/campanha/relatorio.json). Três rodadas iniciadas em Estado.novo sem retomada, saída 0 em todas.

| Semente | Final | Dia | Nível | Recuos | Abates |
|---|---|---:|---:|---:|---:|
| 192 | Proteger | 408 | 76 | 125 | 599 |
| 441 | Selar | 387 | 76 | 121 | 602 |
| 713 | Usar | 369 | 76 | 129 | 607 |

O verificador conclusao.cjs confirmou nos três saves recarregados os 101 andares, as 21 missões, quatro fragmentos, três servos libertados, três guardiões finais, afinidades e escolha persistida. O diário de cada mundo registra as 21 entregas. Os saves completos permanecem em Library/lab-<semente>-final/jornada-<semente>/final.json. O verificador rejeitou um save inicial e escolhas trocadas. Após derrota, o histórico de visitas complementa os snapshots da nova incursão. O simulador rural repetiu os dois casos de construtor 192.

Os pilotos revelaram a necessidade de voltar a audiências e a recuperação do Ancião durante o sono. A estratégia final usa Cura Menor na superfície. Escopo restrito ao domínio do protótipo, com deslocamentos abreviados, uma estratégia de espada e veredito de prisão. Sem validação de controles, Unity, epílogos ou todas as sementes. Sem promoção de índice.
