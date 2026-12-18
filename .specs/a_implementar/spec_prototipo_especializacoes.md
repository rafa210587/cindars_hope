# Especializações e evoluções de Vaalara

Escopo de protótipo aprovado no chat após a análise de atributos. Alterar apenas prototipo/ e evidências, sem Unity, engine ou geração de cavernas.

- Três especializações por árvore aos 15 pontos investidos. Escolha individual por árvore, troca fora de combate e limpeza no reembolso. Preservar IDs, patentes, prática, sinergias, saves antigos e kits dos NPCs.
- Duas evoluções opcionais para cada uma das 97 ativas III com efeitos reais e prévia no grimório. Bola de Fogo recebe Supernova e Inferno Persistente. A falta de escolha preserva o efeito atual.
- Rever afinidades das armas, papel de Fôlego, proteção e cura. Limitar acúmulos. Conferir compra, bloqueios, recarga, gravação e retomada. Ensaiar as 27 opções com orçamento comparável, registrar resultados e limitações no protótipo.
Ampliação solicitada na conversa. Medir a pressão de monstros em combate ativo e ajustar PV e letalidade conforme as medições, preservando o início e os snapshots.
Novas solicitações na conversa. Avaliar em ensaio aumento do espaço útil, distâncias e duplicação de criaturas. Implementar armadilhas variadas com aviso, espinhos, estacas, explosão, ácido e pedra que desperta. Separar criaturas entre si e do herói por colisão suave, sem bloquear esquiva. Não gerar novamente andares visitados. Validar colisões, revisita, save e retomada.

## Validação do protótipo

[Resultados e reproduções](../../prototipo/evidencia/resultado-especializacoes.md). 228 testes direcionados passaram. Suíte geral com 1.632 aprovados e 16 falhas anteriores. Chromium verificou o grimório, a campanha e o ácido no andar 11. O teste de retomada de bandos exigiu persistir a prioridade de impacto. Geometria e população mantidas após o ensaio de densidade. A equivalência das funções de suporte em campanha segue pendente.

Unity validation: NOT RUN
Reason: Escopo restrito ao protótipo web.
Command attempted: Nenhum comando Unity.
Residual risk: Unity compile not validated locally
## Ampliação aprovada no chat

Aumentar em 15% cada dimensão e em 25% o orçamento de criaturas dos novos andares. Manter snapshots e posições normalizadas. Retirar círculos de alcance de armadilhas e preservar animações. Refazer a experiência visual do grimório. Testar as 27 builds nos 101 andares e ajustar conforme os resultados. Adicionar empurrão pelo avanço de criaturas e interrupção de preparações por deslocamento, mantendo a esquiva.

## Resultado da ampliação

A revisão visual solicitada no chat abrange grimório, fogo, gelo, água, terra, explosivos e armadilhas. [Direção visual e evidências](../../prototipo/evidencia/vaalara-combate.md). O clipe foi validado por decodificação dos 180 quadros. A câmera do andar 11 mostrou o ácido sem anéis, com perda de 4 PV no primeiro pulso.

505 andares de cinco sementes aceitaram 53.720 criaturas. O [relatório de expedição](../../prototipo/evidencia/campanha-27.md) cobre 2.727 travessias isoladas e 54 expedições contínuas. O melhor resultado contínuo chegou ao 98º andar. O piloto não terminou uma campanha orgânica.

A última suíte geral executada registrou 1.638 aprovações e 13 falhas já presentes no controle anterior. A seleção final com um teste adicional de afinidade e custo passou em 81 de 81 casos. Validação restrita ao protótipo web.

## Revisão visual ampliada aprovada no chat

Completar a revisão das demais técnicas e dos poderes hostis. Incluir identidades próprias para manifestações divinas na patente III e para os efeitos dos buffs enquanto ativos. Preservar a resolução, os tempos, as áreas de combate e os snapshots. Validar cobertura e cenas de jogo no protótipo web.

Revisão aplicada ao protótipo web. A [evidência visual](../../prototipo/evidencia/identidades-vaalara.md) registra 9.624 quadros no Chromium, o encontro controlado, os 152 testes focados aprovados e as 14 falhas conhecidas na suíte geral.

## Cooperação e progressão hostil aprovadas no chat

Expandir repertórios por espécie e categoria de comum a chefe, com patentes I a III e preservação das ações exclusivas. Misturar grupos compatíveis na primeira geração, manter snapshots visitados. Dar a curandeiros, xamãs, necromantes e guardas decisões de apoio com alcance, custo, preparação e limites. Testar o combate das 27 especializações e comparar resultados.

Aplicado no protótipo web. A [comparação das 27 builds](../../prototipo/evidencia/cooperacao-hostil.md) inclui as tentativas independentes e as expedições contínuas. A amostra de 101 andares contém 548 grupos mistos e 54 formações. Os andares visitados permanecem nos snapshots. Os novos estados de combate usam números, indicadores e IDs no próprio inimigo, com inicialização durante o encontro para saves antigos.

Passaram os 84 testes focados, a verificação de repertórios em arena e as capturas no Chromium com as 21 técnicas e a colônia no andar 11. A suíte geral registrou 1.660 aprovações e 15 falhas com ocorrências anteriores, incluindo os casos intermitentes de agricultura lunar e criação rural. Sem mudança de código Unity.

## Ajuste das builds e dos dois encontros finais aprovado no chat

Reforçar as especializações com pior desempenho, ajustar os chefes dos pisos 100 e 101 sem alterar as condições de vitória ou snapshots existentes, e melhorar as escolhas de alvo, interrupção e esquiva do piloto. Repetir a avaliação das 27 builds com os controles arquivados.

A [comparação do piloto tático](../../prototipo/evidencia/balanco-tatico.md) registra a execução de controle em dez pisos, 2.727 tentativas independentes, as expedições contínuas e a repetição das três árvores mais dependentes de vigor. A configuração final teve 2.551 descidas, 123 derrotas, 49 limites de tempo, dois bloqueios de progressão e duas vitórias isoladas na Fonte. A mediana contínua foi 63 e o máximo 79. Nenhuma ficha concluiu a campanha contínua.

Passaram 141 testes focados. A suíte geral registrou 1.665 aprovações e as mesmas 15 falhas anteriores. Três testes posteriores das especializações foram incluídos no conjunto focado. Nenhuma mudança no projeto Unity.

## Recursos, companheiros e defesas hostis aprovados no chat

Investigar e ajustar desgaste e consumo. Comparar as 27 expedições solo e em dupla com um companheiro compatível por especialização. Habilitar esquiva e defesa para espécies adequadas, com custo alto de vigor invisível e defesa mais cara. Validar consumo, contrajogo e persistência sem alterar o elenco ou a geração da caverna.

Aplicado no protótipo web. O [relatório de consumo e duplas](../../prototipo/evidencia/recursos-duplas.md) compara as expedições na semente 713 e as 2.727 tentativas isoladas em dupla. As seis repetições de Ofício usam a mesma reserva de materiais nos dois modos. As medianas foram 67 solo e 70 em dupla. Duas duplas venceram o Ancião na expedição e ficaram no portão sem a integração do Fragmento da Vida. Nenhuma completou a rota contínua.

Dez espécies esquivam por 72 de vigor e outras dez bloqueiam por 96. O Chromium registrou as duas ações no piso 11. Os 87 testes focados passaram. A suíte geral teve 1.679 aprovações e 14 falhas já observadas. O último ponto de integridade foi corrigido após a primeira rodada para preservar o contrato de quebra. A geração de pisos e o projeto Unity permanecem sem mudanças nesta etapa.
