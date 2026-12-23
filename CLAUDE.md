# CLAUDE.md — Cindar's Hope

2D pixel-art RPG + farm sim in Unity/C#. World: Vaalara / Cindar's Hope / Dornecia. Specs live in `.specs/`; never recreate `specs/` or `spec/`.

## Visual regression checks

For prototype NPCs, preserve the frozen 30-character reference described in AGENTS.md. Follow [the simulator procedure](prototipo/testes/SIMULACOES.md#referência-visual-v1) before replacing captures. For powers and monsters, distinguish catalog previews, simulated encounters and visual inspection.

## Initial reading

Read this router, `docs/project/CURRENT_STATE.md` and the files relevant to the selected journey below.
For spec execution, also read the active spec and its referenced files. The invariants in `AGENTS.md` remain binding.
Select only the needed workflow from the [harness catalog](.claude/HARNESS_INDEX.md); references are conditional, never a mandatory reading queue.
Spec planning uses `spec-authoring`; execution uses `spec-execution`; closeout uses `/finish-spec`. These workflows point to applicable sources and gates.
For staged SDD authoring: `refinement-authoring` → `spec-authoring` → `spec-planning` → `spec-task-authoring` (including consistency review). Existing complete specs remain valid.
Do not load PROJECT_LOG, ROADMAP, the full GDD, docs_old, unrelated refinements/reports or archived specs by default. History is for audit/reconciliation/regression; roadmap is for planning.

## Proportionate execution

Choose by intended behavior and risk, not file count:

| Journey | Entry and minimum evidence |
|---|---|
| Local correction of an existing contract; typo or bounded bug | `/bugfix`: reproduce/inspect → smallest fix → relevant check → short result. No new spec, separate plan/report, delegation or commit by default. |
| New feature or cohesive planned maintenance | Approved spec; use the short maintenance format when sufficient, then `spec-execution`. |
| Save/IDs, cross-system, lifecycle or structural contract change | Review affected contracts and integration risks before editing; use the existing spec or amend/create the necessary scoped spec. A one-line diff can take this journey. |

Always test game behavior through a simulator first. Follow [the mandatory simulation rule](AGENTS.md#regra-obrigatória-de-testes-por-simulador) in every session and delegated task. Expand simulator coverage for missing scenarios. Skip standalone unit test creation and runs by default. Keep mandatory checks and document any exception under that rule.

Escalate when discovery changes the risk or intended contract; continue independent authorized
work. A bugfix request does not authorize a new feature. Reuse existing tests/evidence and add
only missing coverage. A reversible wording fix needs inspection, not a new test suite.

The owner may complete a small fix, bounded edit and its behavior test in the same context. Delegate when an independent slice, specialization or risk-based review justifies coordination; do not delegate every edit automatically.
For delegation use [delegated-execution](.claude/skills/delegated-execution/SKILL.md). Prefer isolated context for independent slices. Preserve concurrent work and verify artifacts before reusing evidence.
Use independent review for higher-risk changes (save contracts, cross-system gameplay, architecture, substantial visual integration). Auditors are read-only; `unity-validator` may run tools and write evidence, without fixing runtime.
Keep the configured model and reasoning settings, including role constraints. Consult [task model routing](.claude/rules/task-model-routing.md) only when the user requests model selection.

## Invariants and conflicts

Full rules live in `AGENTS.md` and [.claude/rules/RULES.md](.claude/rules/RULES.md). Preserve Git/file safety, architecture, IDs/save, pixel-art imports and validation truth.
Specs override roadmap/refinements; conflicts with CURRENT_STATE must be reported to the user. Do not expand scope, promote a spec without evidence, delete documents without authorization/candidate status or edit Unity YAML without the explicit conditions.
A failed mandatory gate needs a documented resolution path; runtime requires a test, Play Mode scenario or justified residual risk. Compile does not prove human/visual acceptance.
Commits remain in Portuguese. Push, PR/MR and prohibited Git operations remain subject to AGENTS authorization requirements.

## Language and discovery

Use English for new or migrated AI instructions and supporting resources; preserve identifiers and validator-consumed literals. Keep conversation, user-facing game text and human documentation in the requested language; this session uses Portuguese.
Select skills by the task, then load only relevant references, templates or examples. Discoverability is not a guarantee of correct selection or of every configured agent being available in the current session.

## Context and tool output

- Start working-tree discovery with `pwsh -File tools/codex/Get-ChangeSummary.ps1 -MaxResults 5`. Check exact affected paths before editing. Reuse unchanged material already in context. Refresh affected inputs after edits, concurrent work or uncertainty about freshness.
- Locate symbols with `rg -n 'definition|consumer' path`. For multiple overlapping source reads use `python -B tools/codex/harness_filter.py ranges file 10-25 20-40` on one current UTF-8 file. Start exploration around 1,000 tokens. Expand for full instructions, contracts and decisive evidence. After compaction, refresh changed or uncertain inputs and pending criteria first.
- Run all required checks. Keep full logs and artifacts accessible. Return scope, inputs, command, exit code, counts (including skipped cases), failures and artifact paths. Inspect failures in full before concluding. Wait for long runs without repeatedly printing unchanged logs.
- Run compatible Node suites in one standalone `node --test file1.test.cjs file2.test.cjs` call or use a matching glob. For focused checks use `node --test --test-name-pattern 'name' file.test.cjs`. Avoid tail/grep pipelines that hide failures. Preserve required full suites, isolation, exit codes and visual checks.
- Before requesting a browser run, check runner, inputs, profile, scenario flags and evidence destination. Assign one integrated run per scenario after convergence. Reuse verified evidence only for identical inputs, environment, isolation and intact artifacts. Rerun after relevant changes, failures or doubt. Preserve visual inspection, independent checks and fresh state for save, lifecycle and recovery. Keep commands transparent and approvals intact. Diagnose denials or failures before retrying.
- Trusted hooks summarize standalone commands. A `view=` header links to the full original. Read it with `Get-Content -Raw` when needed. Use explicit raw commands for programmatic consumers. A filtered view never certifies a gate.
- For authorized independent delegation explicitly set `fork_turns="none"` when supported. Send current constraints, reference paths, changed ranges, verified evidence and open gates. Prefer a fresh isolated worker after a long pause for self-contained work. Keep the active owner for dependent fixes or essential history.
- Avoid a second usage scan when Stop is active. Use `python tools/codex/task_usage.py` for live estimates or missing hooks and `--coverage` to audit observed sessions. See [usage and filters](tools/codex/README.md#filtros-e-consumo). Missing telemetry never blocks work.
- During long work, carry forward decisions, changed paths, verified results and open criteria at phase boundaries. Reuse the existing plan or report. Continue authorized work without forcing a new session or dropping validation.
