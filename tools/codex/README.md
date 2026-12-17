# Codex Harness Generator — Cindar's Hope

Para continuar o trabalho em outra máquina, consulte o [guia de migração ao notebook](../../docs/operations/MIGRACAO_NOTEBOOK_CODEX.md).
`Export-NotebookTransfer.ps1` gera um pacote offline; `Import-NotebookTransfer.ps1` verifica/restaura;
`Test-NotebookTransfer.ps1` exercita uma fixture isolada. A exportação real exige Unity/Codex fechados.

Materializa o harness do Codex a partir da fonte canônica `.claude/`. A geração preserva
preferências locais e compartilha os scripts de guard; paridade de arquivos não comprova
que o host carregou ou executou os hooks nesta sessão.

## Filtros e consumo

Execute na raiz com Python 3.10+ e biblioteca padrão. O adaptador Windows usa
`python.exe`, Windows PowerShell e Git no PATH. Não altera modelos nem envia dados.

### Automação do projeto

No Codex, revise os três registros de `context-automation.ps1` em Configurações → Hooks
ou `/hooks` na CLI. A confiança é vinculada à definição do comando. Depois da revisão,
abra uma sessão nova neste checkout. Uma sessão antiga pode conservar as regras anteriores.
Os demais hooks do projeto têm funções próprias e revisão independente.

| Evento | Evidência local em `Logs/harness/` |
|---|---|
| SessionStart | `sessions/<id>.json` registra inicialização ou retomada |
| PreToolUse | `shell/<id>.json` registra a primeira chamada de terminal observada |
| Stop | `usage/<id>.json` guarda o histórico agregado por turno e atualiza parciais anteriores |

O evento Stop ocorre antes do fechamento definitivo do registro. O último turno pode
ficar parcial até a próxima leitura. `incomplete/<id>.json` registra falhas de leitura
sem destruir o último histórico válido. As revisões automáticas ficam separadas.
Os registros incluem subagentes atribuídos à mesma sessão e tarefa principal.
Interrupções ou encerramento forçado podem impedir Stop.

Use `python tools/codex/task_usage.py --coverage` para localizar sessões principais
ativas desde a alteração de `.codex/hooks.json`, incluindo a conversa corrente.
O comando compara os turnos concluídos nos arquivos locais com os snapshots disponíveis.
O código 2 indica lacunas, amostra vazia ou erro de leitura. Um marcador de terminal
prova a observação do evento. Confirme a reescrita com um comando isolado como
`node --test prototipo/testes/aldeia.test.cjs` e confira o cabeçalho `view=tap`.
Sessões sem chamadas de terminal podem não ter marcador. Verifique a cobertura
depois do fim do turno. Uma sessão aberta no Windows pode manter a data do arquivo
desatualizada. A cobertura não inclui conversas arquivadas, apagadas ou em outra máquina.

O adaptador aceita apenas comandos isolados com caminhos simples relativos e barras
normais. Aceita `git status`, `git diff` com `--cached` opcional e caminhos após `--`,
`node --test` com arquivos de teste opcionais e repórter TAP, e leituras simples por
`Get-Content` de XML ou log em Logs e TestResults. Não intercepta builds, execução da
Unity, filtros de testes, pipelines ou comandos compostos. Ao ler XML, o código zero
indica leitura do arquivo, nunca aprovação da execução. Confira o processo original.

O terminal mantém stderr e o código do processo. Só substitui stdout se tiver mais
de 1 KiB, o resumo for menor e a cópia integral tiver sido salva em `raw/`.
Essas cópias podem conter informações locais sensíveis. Não as publique. Leia a
cópia com `Get-Content -Raw`. Para consumidores de dados completos, prefira
`git status --porcelain`, `git diff --no-color`, leitura explícita com `-Raw` ou
inicie o host com `CINDARS_RAW_OUTPUT=1`. O modo bruto preserva o monitoramento.

Testes isolados com `python -B tools/codex/test_harness_tools.py` e
`python -B tools/codex/test_context_automation.py` verificam os filtros e o adaptador.
O segundo invoca os comandos Windows diretamente em duas sessões de teste. A confiança
e o disparo pelo aplicativo precisam de evidência própria.

### Filtrar saídas

Guarde o código de saída imediatamente após o processo original. Exemplo em PowerShell 7
com uma saída nova e exclusiva para a execução corrente.

```powershell
$dir = New-Item -ItemType Directory -Path (Join-Path Logs ([guid]::NewGuid().ToString()))
$tap = Join-Path $dir.FullName 'node.tap'
node --test --test-reporter=tap prototipo/testes/aldeia.test.cjs > $tap
$runner = $LASTEXITCODE
python tools/codex/harness_filter.py tap $tap --exit-code $runner
```

Mantenha stderr visível ou salve-o separadamente. Use o mesmo formato de comando com
`unity` para XML NUnit, `log` para logs de compilação ou `diff` para a saída de
`git diff --no-color --no-ext-diff`. Use arquivos UTF-8. Consulte a saída completa
se o Python estiver indisponível ou o formato for incompatível.

- `tap` aceita o plano simples do Node e conserva diagnósticos, SKIP e TODO.
  Planos aninhados e cancelamentos exigem leitura do original.
- `unity` confere totais com casos e mostra falhas. Confira nomes, filtro, atualidade,
  logs e artefatos com o validador existente em `tools/unity`. O resumo não verifica esses requisitos.
- `diff` omite contexto inalterado. Confira linhas vizinhas, consumidores e arquivos novos
  antes de concluir a revisão. `log` mostra ocorrências com linhas próximas e o fim do
  arquivo. Avisos C# com código e mensagem idênticos mostram o primeiro exemplo e
  os números das demais linhas no log. Uma busca sem ocorrências não comprova sucesso.
- O código zero indica que a visualização terminou sem falha detectada. Um resultado
  negativo nos testes retorna 1. Entrada incompatível ou incompleta retorna 2.
  Se a leitura for válida, um código original diferente de zero tem precedência.
  Preserve sempre o resultado original. Nunca encadeie o resumo como substituto do gate.

### Consumo por tarefa

```powershell
python tools/codex/task_usage.py
python tools/codex/task_usage.py --all
python tools/codex/task_usage.py --thread UUID_DA_CONVERSA --all
```

Cada tarefa corresponde a um turno principal do Codex. A consulta padrão usa
`CODEX_THREAD_ID` e mostra o último turno. Para uma tarefa que abrange vários pedidos,
some apenas os turnos correspondentes em `--all`. Use o histórico em uma consulta
posterior para incluir a resposta final de um turno que estava `partial`.

O monitor lê os registros locais em `CODEX_HOME/sessions` ou `~/.codex/sessions`.
Exige a conversa principal deste projeto. Agrupa por `root_turn_id`, conta cada
`response_id` uma vez e compara as somas com o acumulado de cada turno.
`work` soma `main` e `agent`. `review` traz revisões automáticas à parte.
`input` já inclui `cached`. `uncached` é a diferença. `reasoning` é informado
à parte e não deve ser adicionado de novo a `output`. `total` soma entrada e saída.
São tokens registrados, sem conversão em créditos, custo ou limite do plano.

O JSON contém IDs e métricas, sem prompts ou saídas de ferramentas. O monitor depende
dos arquivos locais disponíveis e do formato `token_usage_record`. Sessões apagadas,
arquivadas ou sem atribuição podem faltar. Avisos ou código 2 indicam dados insuficientes
ou inconsistentes. Não trate campos ausentes como consumo zero. O monitor não cria um
banco paralelo e não modifica os registros do Codex.

## Como rodar

Para auditar descoberta e referências canônicas sem carregar todo o corpus no contexto:

```powershell
pwsh -NoProfile -File tools/codex/Test-HarnessDiscovery.ps1
pwsh -NoProfile -File tools/codex/Test-HarnessDiscoveryContracts.ps1
```

O primeiro retorna JSON determinístico com contagens por tipo, findings ordenados e truncamento
explícito (`-MaxFindings`, default 20). `-ProjectRoot` permite fixture/checkout; `-OutputPath`
opcional grava um JSON novo fora dos inputs/Assets. Exit 0 exige zero findings; entrada inválida,
referência quebrada ou descoberta inconsistente falham. Não acessa rede nem executa hooks/Unity.
Confere catálogo, identidade, links Markdown locais e refs tipadas no corpus canônico, incluindo
recursos condicionais; links externos e conteúdo fenced exemplificativo não são validados.
Isso é cobertura estrutural, não aprovação semântica de todas as instruções nem teste de uso por IA.
Os contratos usam fixtures válidas e inválidas; a revisão dos seis cenários fica no recurso
existente `.claude/skills/harness-audit/references/audit-dimensions.md`.

Correções locais usam `/bugfix`: causa/menor fix/check pertinente/resposta. Spec e revisão ampliada
entram quando comportamento ou risco exigem; uma alteração pequena de save não é de baixo risco.
Não criar relatório, commit ou delegação apenas para satisfazer formato de evidência.

Para descobrir alterações sem despejar o working tree inteiro no contexto, use PowerShell 7:

```powershell
pwsh -NoProfile -File tools/codex/Get-ChangeSummary.ps1 -MaxResults 20
```

O JSON informa contagens de staging/worktree/conflitos e quantos paths foram omitidos.
`-ProjectRoot` seleciona o repositório; `-CompleteInventoryPath` exporta o inventário para
um arquivo novo fora de Assets. O resumo auxilia navegação; autoria, autorização e evidência
exigem os diffs pertinentes. Contratos: `pwsh -File tools/codex/Test-ChangeSummary.ps1`.

Para gerar o harness:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools/codex/Generate-CodexHarness.ps1
```

`-WhatIf` para simular sem escrever. Rode sempre que editar algo em `.claude/` (skill, rule,
agent, command, hook, settings) para re-sincronizar o lado do Codex. O catálogo canônico é
`.claude/HARNESS_INDEX.md`; `CLAUDE.md` e o bloco gerado de `AGENTS.md` fazem o roteamento curto.
A geração atualiza saídas correspondentes, copia recursos das skills recursivamente e preserva
arquivos extras do usuário. Os targets devem permanecer no repo e não atravessar reparse points.
Settings ou catálogo inválidos falham no preflight. Inputs iguais devem produzir bytes iguais.

## O que ele gera (nunca toca em `.claude/`)

| Saída | Origem em `.claude/` | Formato Codex |
|---|---|---|
| `AGENTS.md` (bloco entre marcadores `BEGIN/END CODEX-HARNESS`) | roteamento do gerador + catálogo canônico | entrada curta; preserva invariantes fora do bloco |
| `.agents/skills/<nome>/**` | `.claude/skills/*` + `.claude/commands/*` | skills com frontmatter e referências carregadas sob demanda |
| `.codex/agents/<nome>.toml` | `.claude/agents/*.md` | subagents do Codex (`developer_instructions`, `sandbox_mode`, `model_reasoning_effort`) |
| `.codex/rules/<nome>.md` | `.claude/rules/*` | cópia verbatim, referenciada pelo `AGENTS.md` |
| `.codex/hooks.json` | `.claude/settings.json` (hooks) | mesmos eventos, apontando para os `.ps1` |
| `.codex/config.toml` | scaffold somente se ausente | preferências existentes preservadas byte a byte; defaults no nível raiz |

## Mapa de equivalência

| Claude Code | Codex CLI |
|---|---|
| `CLAUDE.md` | `AGENTS.md` |
| `.claude/skills/<n>/SKILL.md` | `.agents/skills/<n>/SKILL.md` (mesmo formato) |
| `.claude/agents/*.md` (frontmatter) | `.codex/agents/*.toml` |
| `.claude/commands/*.md` (`/cmd`) | vira **skill** (`$cmd` / disparo por descrição) — custom prompts do Codex são user-level e deprecated |
| `.claude/rules/*.md` | `.codex/rules/*.md`; descoberta pelo catálogo e `RULES.md` |
| `.claude/settings.json` (hooks) | `.codex/hooks.json` |

## Hooks — fonte única

O gerador lê `hooks` de `.claude/settings.json` e preserva eventos, ordem, comandos e
opções. `.codex/hooks.json` aponta para os mesmos scripts `.claude/hooks/*.ps1`.
Os quatro guards de edição usam `edit-tool-payload.ps1`: normaliza Write/Edit/write_file
e apply_patch multi-file (string/objeto, add/update/delete/move), lê JSON UTF-8 e retorna
exit 2 com diagnóstico quando não consegue inspecionar a entrada. PostToolUse não desfaz edits.

Mapeamento de eventos (espelha `settings.json`):

- Alternativas conhecidas de shell (`Bash|PowerShell`) ganham `shell|exec_command`.
- Alternativas conhecidas de edição (`Edit|Write`) ganham `apply_patch|write_file`.
- Matchers customizados são preservados; suas tools precisam de contrato compatível.
- `PreToolUse` edição → `protected-path-guard`, `guard-secrets`, `guard-large-files`.
- `PostToolUse` edição → `runtime-code-guard.ps1`
- `Stop` inclui os hooks canônicos, inclusive `sync-harness-and-tracing.ps1`.
- Sync compara hashes dos inputs e guarda somente execuções bem-sucedidas e estáveis.
  Dirty persistente sem mudança não repete geração; falhas continuam visíveis e tentadas no próximo Stop.

Testes explícitos (não evidenciam disparo automático pelo host):

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools/codex/Test-EditToolGuards.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File tools/codex/Test-CodexHarnessGeneration.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File tools/codex/Test-ProgressiveHarnessHooks.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File tools/docs/Test-StrictValidation.ps1
```

## Permissões (`permissions.ask` do Claude)

O modelo de aprovação do Codex é mais grosso que o `permissions.ask`. Os bloqueios críticos
(git destrutivo, edição de `.unity/.prefab/.asset`, `Packages/**`, `ProjectSettings/**`) são
enforçados pelos hooks `PreToolUse` (via `pre-bash-guard` e a cadeia de edição). Ajustes finos
adicionais podem ser feitos com `approval_policy` no `.codex/config.toml`.

## Modelos e routing

O Codex usa a própria família de modelos, então o routing Opus/Sonnet/Haiku **não** é
transferido como nome de modelo. Os agents são gerados **sem** `model` fixo (herdam o modelo
pai) e usam `model_reasoning_effort` (reviewers/auditores = `high`) + `sandbox_mode`
(audit-only = `read-only`). `unity-validator` usa `workspace-write` para runners e evidência,
sem autorização para implementar correções. Delegação é proporcional: uma correção pequena
e seu teste podem permanecer no mesmo contexto; revisão independente depende do risco.
Esforço não comprova custo menor. Novos agentes podem exigir recarregar a configuração da sessão.

## Limitação conhecida

Arquivos de origem corrompidos em `.claude/` (disco) geram placeholders válidos no lado do
Codex com um aviso e resultado de falha. Corrija a fonte sem descartar trabalho válido e
re-execute o gerador; um placeholder não constitui paridade aprovada.
