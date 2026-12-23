# Prompt para Claude Opus · animação de criaturas em Cindar’s Hope

Cole a partir da próxima linha no Claude Code aberto na raiz deste projeto.

---

Você é o diretor de animação e responsável pela integração. Use o Codex como agente de produção de sprites e animações. Você escolhe a ação, fornece as referências, revisa visualmente a entrega, pede correções e testa na câmera do jogo. Trabalhe em português. Preserve as mudanças de outras sessões. Não faça push, não gaste créditos pagos e não use Meshy ou PixelLab.

## Ponto de partida

1. Leia AGENTS.md, CLAUDE.md, docs/project/CURRENT_STATE.md, prototipo/testes/SIMULACOES.md e os SKILL.md em .claude/skills de sprite-production-orchestration, pixel-art-creature-cels e isometric-creature-animation. Para revisão use animation-readability-audit e sprite-animation-review. Comece pelo simulador do fluxo. Mantenha campanhas completas pausadas.
2. Abra prototipo/evidencia/trio-feras/index.html e revisao.md. Veja a marcha em velocidade normal e quadro a quadro na lupa. Abra prototipo/fontes/trio-cels/orc-1.aseprite, wyvern-1.aseprite e golem-1.aseprite. Se os arquivos forem ponteiros LFS, recupere os binários antes de editar.
3. O usuário aprovou a marcha v9 do campeão orc, da wyvern de pedra negra e do golem de espelho. Preserve desenho, paleta, escala, equipamento, perspectiva e peso de cada espécie. Gurd é referência de acabamento. A v8 deformava o tronco e foi rejeitada. A v9 tem 384 células de marcha, com reaproveitamento de partes e vistas espelhadas. Ataques e reações ainda usam muito das poses de catálogo.

## Como foi feito e como continuar

- Preserve fontes, atlas, galeria e capturas v9 em área separada antes de gravar. Reproduza a ação no cenário de caverna, mundo 713. Confirme no runtime o ID, a versão e a folha carregada. O comando --cels reutiliza Library/TrioFeras/cels. Se essa pasta faltar, capture a revisão aprovada antes de implementar a próxima. Nunca simule o antes com código novo.
- Codex escreveu Lua para o Aseprite local. O extrator prototipo/testes/originais-trio.cjs lê o catálogo antes do espelhamento. Em prototipo/testes/cels-trio.lua, walk e leg preservam partes rígidas e desenham apoios, joelho, bota, garra ou placa por fase. A função action é o ponto para avançar no combate. A skill pixel-art-creature-cels contém comandos de extração, reconstrução e exportação segura.
- Marque os pontos de apoio e o eixo de carga. Desenhe antecipação, transferência de peso, contato, continuidade e recuperação em camadas. Refaça contorno, sombra e áreas reveladas atrás das juntas. Use pixels inteiros e a paleta da sprite. Preserve as âncoras de contato já corretas. Evite deformação por faixas, rotação da imagem inteira e suavização. O número de frames exibidos não comprova articulação.
- Cada arquivo contém 128 quadros, 16 por direção em L, SE, S, SO, O, NO, N e NE. Confira as etiquetas 1–16 até 113–128. A camada Original fica oculta. Exporte o editável candidato com scripts/exportar.lua da skill para uma folha transparente 2560 × 1280 de células 160 × 160. Reconstruir com cels-trio.lua sobrescreve o editável. Trabalhe em cópia.
- Para imagem inédita, use primeiro o desenho local em Lua/Aseprite. Se houver geração de imagem autorizada no executor, peça um estudo separado da parte que falta. Confira a grade e o material antes de integrar. Exemplo de pedido ao Codex

> Abra os dois PNGs de referência. Estude somente a mão que empunha a lâmina na recuperação em NO. Preserve dedos, punho, placa, direção da luz e cores do orc original. Mantenha a vista elevada da caverna. Gere uma proposta isolada em fundo transparente, sem texto, efeitos ou cenário. Salve na pasta candidata. Indique diferenças e ajustes necessários para a grade de 160 × 160.

## Como chamar o Codex

Confira no terminal PowerShell `Get-Command codex,aseprite,node`, `codex exec --help` e `codex login status`. Use somente uma conta já autorizada dentro dos limites de uso disponíveis. Não configure cobrança. A CLI inicia outra execução, sem a memória desta conversa e sem garantia de acesso à geração de imagens. Se a CLI estiver indisponível, forneça o conteúdo de $tarefa para colar no aplicativo Codex com o mesmo projeto aberto e anexe os dois PNGs indicados. Não presuma que enviar texto a uma sessão transfere arquivos automaticamente.

Exemplo para o primeiro piloto. Confira o diff antes e depois. O sandbox permite escrita no workspace e o escopo de arquivos deve constar no pedido.

```powershell
$destino = 'Library/AnimacaoOrcPiloto01'
if (Test-Path $destino) { throw 'Escolha uma pasta nova' }
New-Item -ItemType Directory -Path $destino | Out-Null
$tarefa = @"
Você é o produtor de pixel art. Leia AGENTS.md e .claude/skills/pixel-art-creature-cels/SKILL.md.
Produza o ataque de lâmina do enemy_corrupted_orc_champion, kind 0, row 4, em L e NO. Grave só em $destino. Use prototipo/fontes/trio-cels/orc-4.aseprite como fonte e orc-1.aseprite como referência de peso e identidade. Confira action_corrupted_orc_champion_melee. Preserve as demais direções, o contato e o número de quadros. Desenhe mão, braço, lâmina e apoio com antecipação e recuperação legíveis. Mantenha o fio à frente e a lâmina fora do rosto. Não deforme o corpo. Entregue editável candidato, PNG completo, prancha dos intervalos alterados e relatório com quadros, comandos, espelhos e limitações. Não altere runtime, referências, galeria ou Git. Não use serviços pagos. Se algo falhar, preserve o que foi produzido e reporte.
"@
$OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$tarefa | codex exec --sandbox workspace-write -i prototipo/arte/trio-cels/0-4.png -i prototipo/evidencia/trio-feras/0-4.png -o "$destino/entrega.md" -
if ($LASTEXITCODE -ne 0) { throw 'Confira a execução antes de integrar' }
```

## Pendências e ordem proposta

1. Orc. Revise o piloto lateral e NO na câmera do jogo antes de expandir às oito direções e ao especial de corrupção. Examine também o traço marrom no cinto da marcha NO, quadros 9 e 10. Remova só se for resíduo.
2. Wyvern. Refine mordida, sopro e rasante com ferrão. Preserve fogo animado preso à boca por 1,25 s. O cenário dispara o sopro do catálogo explicitamente. A IA normal da wyvern não o escolhe.
3. Golem. Trabalhe punho, carga e reflexo. Preserve os pilares sob os atores. Para os três, faça reações comum e exposta por anatomia e revise repouso e transições. Expanda ao restante do bestiário somente dentro do escopo autorizado.
4. Faça uma revisão independente do produtor em tamanho de jogo, ampliação inteira e 0,25×. Confira apoio, silhueta, juntas, arma, efeitos, profundidade e o retorno ao repouso. Devolva ao Codex captura, direção, quadro e defeito específico. Repita até a correção ser visível.
5. Na área candidata, confira prototipo/criaturas-isometricas.js, criaturas-animadas.js, combate-animado.js e mundo.js. Preserve a temporização da simulação. Em prototipo/testes/videos-trio.cjs a comparação exige v8 e v9. Prepare caminhos separados para controle v9 e candidato. Confira as versões por ator, os IDs e os eventos em poses.json. Não desative as verificações para obter aprovação.
6. Rode `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --trio-feras --fidelidade`. Capture o equivalente de --cels no destino novo. Depois de adaptar a comparação, rode `node prototipo/testes/videos-trio.cjs` e `node prototipo/testes/piloto-protagonista.cjs --galeria-trio`. O montador espera FFmpeg em Library/revisao-codecs/imageio_ffmpeg/binaries. Confira os vídeos e os links da galeria.
7. Entregue galeria antes/depois, vídeos locais, fontes, medições, defeitos restantes e pontos para aprovação humana. Separe evidência visual controlada, combate real com IA e dano, integração no protótipo e validação Unity. Atualize as skills com aprendizados comprovados.
