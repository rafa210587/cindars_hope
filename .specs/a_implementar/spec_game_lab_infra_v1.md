# Vaalara Game Lab · infraestrutura

Pedido aprovado em 20/12/2026. Preservar todas as regras e dados oficiais. Evoluir as ferramentas do Lab, testes PlayMode, documentação, evidências e workflow existente.

2. Experimentos isolados com limites explícitos, controle e sementes pareadas.
3. Analisar duração, combate, recuos, bloqueios e missões por trecho.
4. Simular decisões imperfeitas de iniciante, explorador, colecionador e improvisador de forma reproduzível. Preservar perfis de referência.
5. Comparar jornadas equivalentes, sinalizar regressões, falhas e amostras incompletas.
6. Buscar combinações em grade limitada com objetivo explícito sem aplicar resultados ao jogo.
7. Exercitar jogador autônomo na Unity com movimento e interação observáveis, reportar alcance real.
8. Integrar verificações ao workflow e documentar reprodução, escopo e pendências.

## Validação integrada · SCOPED_PASS em 20/12/2026

O critério de aceite desta rodada é reproduzir a referência e as variações no protótipo com isolamento, detectar amostras inválidas, comprovar o percurso no PlayMode e validar localmente a configuração da automação. [Comandos](../../prototipo/testes/SIMULACOES.md#infraestrutura-de-experimentos-e-regressão) e [painel](../../prototipo/evidencia/game-lab/infra/index.html).

- Mago equilibrado 192, final protect. Dez campanhas desde o início, contando quatro células da grade, controle separado, quatro comportamentos e repetição do iniciante. Dez finais com 21 missões e 101 andares. O iniciante repetiu o relatório integral. Quatro perfis tiveram o maior número de recuos entre os andares 95 e 100. Comparar hábitos em outros mundos continua pendente.
- Grade de XP e prêmio com 100 ou 105%. Os processos foram executados em paralelo via index.cjs e pontuados por `node prototipo/testes/lab/busca.cjs prototipo/testes/lab/grade.json Library/labinfra/grade --analisar`. O alvo de demonstração de 236 dias recuperou o controle no desempate. [Resultado](../../prototipo/evidencia/game-lab/infra/busca.json).
- O controle separado teve [oito deltas nulos](../../prototipo/evidencia/game-lab/infra/regressao.json). O comparador detectou ausência e a falha histórica de 1321 do guerreiro prudente no andar 49. Análise de trechos sem duração ou contagens negativas para 45 campanhas arquivadas. Replays do construtor 192 via index.cjs --perfis construtor --sementes 192 passaram 2/2. Sintaxe dos arquivos CJS conferida.
- Unity 6000.5.7f1 com `-batchmode -force-d3d11 -projectPath <raiz> -runTests -testPlatform PlayMode -testFilter CindarsHope.Tests.PlayMode.Composition.VaalaraGameLabPlayModeTests -testResults Library/GameLab/graphical.xml -logFile Library/GameLab/graphical.log`. XML aprovado 1/1, deslocamento 21,65 e contato 0,42, manifesto aberto na primeira tentativa. Hashes em Library/GameLab/inputs.csv. A inicialização assíncrona falhou no prazo do bootstrap. A versão corrigida usa carregamento síncrono e diretório temporário permitido. O Atlas provocou crash em Camera.Render com -nographics. A integração exige renderização. A campanha completa na Unity e a validação humana permanecem pendentes.
- Workflow local em .github/workflows/vaalara-game-lab.yml analisado com YamlDotNet e parser PowerShell. GitHub Actions remoto não executado. A rota Unity depende de runner próprio configurado. Sem publicação, commit ou alteração do balanceamento oficial.
