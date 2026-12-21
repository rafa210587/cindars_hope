# Simulações de regressão do protótipo

**Implementação concluída com validação de escopo em 20/12/2026.** Sem promoção de índice nesta rodada. Comandos e limites em [SIMULACOES.md](../../prototipo/testes/SIMULACOES.md).

- Node 24.21.0, 27 combinações reproduzidas integralmente contra [referência](../../prototipo/evidencia/simulacoes/referencia.json), saída 0. Perda artificial de 1 ouro detectada com saída 1 e troca de perfil rejeitada com saída 2.
- O teste de 224 dias revelou esgotamento de vigor no dia 159. Com reserva opcional para o trato, três perfis rurais completaram 224 dias no mundo 192. Evidência local em `Library/sim-dois-anos.json`.
- Lotes isométricos com 47/47 antes e 44/44 depois da consolidação. Mais três cenários rurais passaram, sem casos ignorados em `Library/sim-final-testes.log`. Diff verificado no escopo.
- A campanha de domínio ainda para em recuos, munição e missão. Sem validação de interface ou Unity nesta manutenção exclusiva de testes Node e instruções.

Escopo de manutenção autorizado pelo pedido de construir a plataforma proposta e reduzir testes redundantes em 20/12/2026.

1. Reusar `prototipo/testes/{campanha-builds,temporada-fazenda}.cjs` sem alterar os padrões dos comandos existentes. Em `prototipo/testes/simular.cjs`, executar nove perfis isolados com sementes, limite de tempo por caso e saída por perfil. Aceitar --perfis, --sementes, --dias, --saida e --comparar. Documentar em `prototipo/testes/SIMULACOES.md`.
2. Gravar JSON com parâmetros, resultados, indicadores e diferenças por par. Exigir amostras equivalentes. Saída 0 para execução válida, 1 para erro ou perda de progressão, 2 para entrada inválida. Separar derrota simulada de falha técnica. Verificar repetição, comparação com perda e entrada incompatível. Manter referência inicial em `prototipo/evidencia/simulacoes/`.
3. Em AGENTS.md orientar a priorização de jornadas e remoção justificada de redundâncias. Revisar casos em `prototipo/testes/*.test.cjs` sem edições prévias, verificar antes e depois. Preservar contratos críticos. Sem mudanças em runtime, Unity ou nos índices em edição concorrente.
