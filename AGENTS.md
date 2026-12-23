# AGENTS.md — Cindar's Hope

> Common rules for all agents. For routing, commands, and skills see `CLAUDE.md`.

## Contexto do projeto

Jogo 2D pixel art RPG + farm sim em Unity LTS / C#.
Mundo: Vaalara, cidade Cindar's Hope, regiao Dornecia.
Spec source: `.specs/`. Pasta raiz `specs/` e `spec/` removidas — nao recriar.

## Context Reading Policy

Para tarefas de implementacao, ler somente:

1. `AGENTS.md` ou `CLAUDE.md`
2. `docs/project/CURRENT_STATE.md` — contexto de execucao primario (~80 linhas)
3. A spec alvo quando executando uma spec; correção pontual segue `/bugfix`
4. Arquivos citados pela spec ou diretamente relacionados à correção
5. O relatorio de validacao imediatamente anterior, somente se listado como dependencia

Nao ler por padrao:

- `PROJECT_LOG.md` — somente para: auditoria, reconciliacao, investigacao de regressao, pedido humano explicito
- `ROADMAP.md` — somente para: planejamento de novas waves, criacao de specs, repriorizacao
- GDD completo
- refinements antigos
- specs arquivadas ou superseded
- relatorios de validacao nao relacionados
- `docs_old/**`

### Resolucao de conflitos

- Spec vs. roadmap → seguir a spec.
- Spec vs. refinement → seguir a spec.
- Spec vs. CURRENT_STATE → parar e reportar a inconsistencia ao humano.
- PROJECT_LOG vs. CURRENT_STATE → preferir CURRENT_STATE e reportar a divergencia.

---

## Fluxo operacional

Leitura minima para qualquer tarefa de implementacao:

1. `AGENTS.md` ou `CLAUDE.md`
2. `docs/project/CURRENT_STATE.md`
3. Spec ativa quando aplicável; bugfix restaura contrato existente sem exigir nova spec
4. Arquivos citados pela spec ou diretamente relacionados à correção

Uma feature nova continua exigindo spec aprovada. Correções de save/IDs, lifecycle ou comunicação
entre sistemas preservam análise e testes de risco, mesmo quando o diff é pequeno.

Para detalhes de workflow: `.claude/commands/` e `.claude/skills/`.

Ao finalizar implementacao de spec, usar `/finish-spec` para closeout completo com evidencia.

Se a validacao Unity nao puder rodar, registrar:

```text
Unity validation: NOT RUN
Reason: <motivo>
Command attempted: <comando>
Residual risk: Unity compile not validated locally
```

## Regra obrigatória de testes por simulador

O [Vaalara Game Lab](prototipo/testes/SIMULACOES.md#rotina-de-validação) é a ferramenta padrão do projeto. A primeira etapa de construção terminou. O uso dos simuladores continua obrigatório.

Em todas as sessões, inclusive nas tarefas delegadas, não crie nem execute testes unitários avulsos por padrão. Direcione o esforço para os cenários do simulador. Só use um unitário complementar quando houver uma verificação obrigatória, pedido expresso ou risco específico que o cenário não consiga isolar. Registre o motivo. Preserve as suítes existentes e as verificações obrigatórias.

- Em cada mudança de comportamento, rode o menor cenário relevante. Em correções, reproduza a falha e repita o cenário após a mudança com as mesmas entradas.
- Ao integrar sistemas, exercite também o fluxo que os conecta. Na Unity, use os controles normais para validar o percurso do jogador. Uma vitória em arena só comprova a luta isolada.
- Antes de uma versão, compare os fluxos afetados em mais de uma semente com a referência preservada. Informe regressões, amostras incompletas e o que ainda exige avaliação humana. Mantenha as campanhas completas pausadas até autorização para retomá-las.

- Sempre que for testar qualquer comportamento do jogo, inclusive uma correção pontual, comece pelo simulador do ambiente afetado. Execute um cenário reproduzível que use as regras reais e confira explicitamente o resultado esperado. Se faltar cobertura, amplie o cenário existente ou crie o menor cenário que reproduza o caso.
- No protótipo, consulte [Simulações](prototipo/testes/SIMULACOES.md) e use `node prototipo/testes/simular.cjs` com os perfis aplicáveis ou o simulador específico do fluxo. Na Unity, exercite o comportamento na própria Unity. Registre comando, cenário, entradas, resultado esperado e observado. Para comparar versões, mantenha os mesmos perfis e sementes.
- Testes unitários, verificações de interface e playtest humano complementam a simulação. Preserve as validações obrigatórias. Se houver impedimento técnico para simular, registre o motivo, execute as verificações possíveis e mantenha a simulação pendente. Nunca declare o comportamento validado apenas por compilação ou testes unitários.
- Antes de criar um unitário, revise a cobertura existente. Amplie um cenário se ele já exercita a regra. Acrescente um teste focado quando houver risco específico descoberto, como perda de save, IDs, duplicação de itens, limites de cálculo ou lifecycle. Evite um teste por método e asserções sobre o texto do código.
- Ao tocar numa suíte, consolide ou retire casos redundantes. Identifique a verificação equivalente que permanece e execute a cobertura afetada antes e depois. Preserve casos de borda e reproduções de bugs. Uma simulação que apenas passa pelo fluxo não comprova a regra.

## Regras inviolaveis de codigo

1. NUNCA usar `GameObject.Find()` ou `FindObjectOfType()`.
2. NUNCA criar comunicacao direta entre sistemas quando a comunicacao for de gameplay; usar `GameEventBus.Publish()` e `Subscribe()`.
3. NUNCA hardcodar dados de jogo em `MonoBehaviour` quando forem dados de balanceamento/conteudo; usar ScriptableObject em `Assets/_Game/Data/`.
4. SEMPRE fazer unsubscribe em `OnDisable` ou `OnDestroy`.
5. NUNCA escrever logica de negocio pesada em `MonoBehaviour`; `MonoBehaviour` deve ser ponte Unity/runtime.
6. SEMPRE prefixar ScriptableObjects: `ItemDataSO`, `SeedDataSO`, `ToolDataSO`, `WeaponDataSO`, etc.
7. SEMPRE prefixar eventos: `DayStartedEvent`, `ItemCraftedEvent`, `ToolEquippedEvent`, etc.
8. SEMPRE commits em portugues.
9. NUNCA implementar feature sem spec aprovada em `.specs/a_implementar/`.
10. Sprites: SEMPRE importar com Filter Mode `Point`, Compression `None`, Generate Mip Maps `false`.
11. Save deve persistir IDs e tipos simples, nunca referencias Unity.
12. Nao usar `StreamingAssets` para save editavel; usar `Application.persistentDataPath`.
13. Nao serializar `ScriptableObject`, `GameObject`, `Transform`, `MonoBehaviour`, `Sprite`, `Collider` ou `Rigidbody` em DTOs de save.

## Projeção isométrica do mundo

Cindar's Hope usa exteriores isométricos e interiores em vista frontal elevada. Esta regra vale para o protótipo e a Unity, inclusive trabalho delegado.

Nos interiores, use a leitura espacial de Stardew Valley como referência de câmera. Mantenha o piso sem rotação ou cisalhamento, a parede de fundo horizontal, as laterais verticais na tela e a frente aberta. Mostre tampo e frente dos móveis, com os pés apoiados na planta. O ângulo externo do telhado não determina a inclinação da sala. Preserve as alas, a sequência de cômodos, a posição da entrada e o retorno à fachada. Valide na câmera jogável e na prévia.

1. Antes de desenhar ou pedir sprites, abra a referência aprovada do local. Identifique os dois eixos do chão pelas bases, o lado visível, a altura da câmera e a escala relativa ao personagem. Registre esses parâmetros no pedido de arte e na delegação. Se a referência for insuficiente, use peças aprovadas vizinhas e indique a incerteza. Não imponha um ângulo universal.
2. Oriente o volume de cada peça conforme seu lugar na cena. Respeite os planos visíveis do tampo, frente e lateral, mantenha os pilares verticais e alinhe apoios e sombras ao piso. Não substitua a perspectiva por sprites todos frontais, vista de cima ou rotação plana da imagem.
3. Confira cada prédio com seu terreno, caminho, soleira e interior. Preserve as proporções, o formato e a orientação da construção, inclusive alas e anexos. A porta visível deve corresponder ao ponto de travessia e ao retorno. Planeje móveis e corredores pelo espaço ocupado no chão.
4. Valide uma peça integrada na câmera de jogo antes de repetir a solução em lote. Confira cada composição alterada com o personagem à frente, atrás e nos acessos aplicáveis. Verifique profundidade, oclusão, sombra única, colisão na base, clique e alcance da interação. Separe evidência visual de testes de circulação. Sem comparação visual, registre a perspectiva como pendente.

## Personagens articulados 2D

Para reproduzir o estilo do herói e do Gurd em outro NPC, siga [articulação civil e de combate](.claude/skills/companion-combat-rig/SKILL.md). Identifique a aparência em uso antes de editar. Diferencie o estudo opcional da dupla, a cena jogável e a validação de habilidades pela IA.

Reaproveite movimentos por anatomia e ação. Preserve silhueta, proporções e equipamento de cada personagem. Confira uma pose extrema e um ciclo completo na escala do jogo antes de estender a mudança ao elenco. O deslocamento e o instante do impacto pertencem à simulação.

Para marcha no protótipo, comece por `node prototipo/testes/auditar-articulados.cjs`. Siga [movimento isométrico](.claude/skills/isometric-character-motion/SKILL.md) para criar poses e [revisão de animação](.claude/skills/animation-readability-audit/SKILL.md) para verificá-las. Registre separadamente as medições, as imagens inspecionadas e a aprovação humana.

## Identidade de pixel art

Cindar’s Hope usa sprites 2D. Preserve os desenhos aprovados, a paleta por material, os contornos e as proporções. Ao reaproveitar movimentos, mantenha o estilo de cada criatura. A técnica de volumes 3D pixelizados fica separada para outros jogos. Confira a origem real de cada pose, inclusive com o zoom da câmera. Diferencie rumos testados de vistas desenhadas.

## Referência visual dos 30 NPCs

Antes de alterar a arte, a escala, os movimentos ou o equipamento do elenco do protótipo, execute `node prototipo/testes/dupla/referencia30.cjs`. Preserve `prototipo/historico/npcs/referencia-v1/` e seu manifesto. Se faltar a cópia local, recupere o original. Nunca recrie a referência a partir do estado em análise.

Antes de publicar, siga a [comparação visual do elenco](prototipo/testes/SIMULACOES.md#referência-visual-v1). Investigue divergências, inclusive mudanças de fonte sem diferença aparente. Mantenha mudanças intencionais em uma pasta candidata até aprovação visual explícita de uma nova versão. Compare também os ciclos de combate na câmera do jogo.

## Git

Permitido ao agente:

- criar ou usar branch local indicada pelo humano;
- alterar somente arquivos explicitamente permitidos no escopo da tarefa;
- criar commits locais em portugues;
- atualizar `PROJECT_LOG.md` ao final de tarefa relevante;
- atualizar `docs/IMPLEMENTATION_STATUS.md` ao final de tarefa relevante;
- entregar ao humano a lista de commits, arquivos alterados, testes executados e testes pendentes.

Proibido sem autorizacao explicita:

- executar `git push`;
- abrir PR/MR;
- fazer merge;
- deletar branches locais ou remotas;
- executar `git stash`;
- executar `git clean`;
- executar `git reset --hard`;
- commitar arquivos fora do escopo permitido.

## Namespace Debug proibido

NUNCA criar namespace chamado `Debug` dentro de `CindarsHope.*`.

Usar alternativas:

- `Runtime`
- `DebugTools`
- `Diagnostics`
- `Editor`

## Regra FASE9F - Cave Stable Run

Antes de qualquer alteracao em Cave procedural/stable run, ler:

- `docs/amendments/FASE9F_CAVE_STABLE_RUN_AND_REPLAY_AMENDMENT_v1.0.md`
- `docs/refinements/implementados/ref_pr170_192_cave_stable_run_pre_implementation_audit.md`

Regra central:

- `CaveLevel` ja visitado dentro da mesma `CaveRunSeed` deve ser carregado por snapshot.
- `ForwardExit` e `BackExit` nao podem regenerar layout, inimigos ou resource nodes.
- Procedural so muda em novo jogo, KO/morte/derrota do personagem ou comando debug explicito.
- Save de cave deve persistir snapshots com tipos simples e sem Unity refs.

<!-- BEGIN CODEX-HARNESS (generated) -->

<!-- Generated by tools/codex/Generate-CodexHarness.ps1; do not hand-edit. -->
## Codex Harness

Leia CLAUDE.md para roteamento proporcional e .claude/HARNESS_INDEX.md para descoberta sob demanda.
As invariantes acima continuam vinculantes. Leia apenas skills/rules/referencias aplicaveis ao escopo.
Skills e commands: .agents/skills/<id>/SKILL.md; agentes: .codex/agents/<id>.toml;
rules: .codex/rules/. Fontes canonicas: .claude/. Referencias das skills sao copiadas recursivamente.
Tarefa pequena e seu teste podem ficar com o implementador. Delegue fatias independentes ou por risco.
When delegation is authorized, explicitly set fork_turns="none" for independent work unless essential history cannot transfer.
Share paths, ranges and acceptance criteria. Assign one runner per integrated scenario. Preserve independent review and all gates.
Revisores sao read-only; unity-validator escreve apenas evidencia e executa runners, sem corrigir runtime.
Modelos seguem a configuracao do provedor/usuario; reasoning effort nao equivale a modelo barato.
Hooks .codex/hooks.json reutilizam .claude/hooks/. Consulte tools/codex/README.md quando necessario.

<!-- END CODEX-HARNESS (generated) -->
