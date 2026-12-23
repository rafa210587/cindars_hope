---
name: sprite-production-orchestration
description: Coordenar a produção de imagens e animações entre Claude Opus e Codex em Cindar’s Hope. Use para preparar tarefas delimitadas, selecionar referências, comparar versões e revisar entregas do Aseprite na câmera do jogo.
---

# Opus dirige, Codex produz, Opus confere

Use o prompt completo em `PROMPT-OPUS-ANIMACAO.md`. A skill funciona também por repasse manual. O acesso a uma conversa, a um modelo ou a uma ferramenta de imagens não é compartilhado automaticamente entre aplicativos.

1. Identifique o sprite efetivamente carregado e o evento no simulador. Registre versão, ID, captura original, referência aprovada, direção, quadro e defeito. Confira Git e as edições locais. Preserve a referência antes de gerar. Uma nova tarefa deve receber todos os caminhos, pois começa sem o histórico desta conversa.
2. Defina o dono de cada arquivo. Reserve ao Opus a integração, a revisão visual e a execução do simulador. Envie ao Codex uma ação de uma criatura, fontes somente leitura e uma pasta candidata exclusiva. Use a skill pixel-art-creature-cels para derivar movimento do original. Para arte ausente, peça uma imagem de referência separada e confirme a disponibilidade da geração no ambiente executor.
3. Peça a primeira direção com maior risco de oclusão e uma lateral. Abra o PNG na grade e o arquivo editável no Aseprite. Veja os quadros anterior, de contato e seguinte, depois o ciclo completo na velocidade normal e a 0,25×. Registre diferenças com coordenadas e fase. Devolva uma correção específica ao produtor. Evite gerar o lote inteiro antes da prova na câmera.
4. Ao integrar em área de avaliação, confira o ID, a versão carregada e o fallback em `prototipo/criaturas-isometricas.js`. Aumentar a versão sem mudar a leitura da folha não comprova a troca. Compare pixels de uma pose que mudou no jogo e na fonte. Confira pose, face e ação em `poses.json`. Preserve a temporização de `criaturas-animadas.js`.
5. A comparação existente em `prototipo/testes/videos-trio.cjs` exige v8 e v9. Antes de capturar v10 preserve `Library/TrioFeras/cels`, a galeria e os editáveis v9. Crie um novo destino no simulador, adapte os caminhos, valide as versões esperadas por ator e renove os parâmetros de cache da galeria. Guarde as verificações de evento, identidade e direção. Recrie o controle a partir da revisão congelada se faltar a captura local.
6. Repita a mesma semente e câmera. Para as oito direções inspecione apoio, alcance, fio, mãos, juntas, arma atrás da cabeça, pixels presos, profundidade e efeitos. Faça o teste de IA e dano separadamente se estiver no pedido. A aprovação de marcha não valida combate. Entregue caminhos para fonte, folha, comandos e comparação. Marque exatamente o que foi visto, medido e o que depende de aprovação humana.

Pela CLI no Windows, execute o Codex numa pasta pequena fora do repositório, com cópias das fontes e `--skip-git-repo-check`. Na raiz, o sandbox varre as permissões do projeto inteiro e não avança. Se o modelo configurado for recusado pela conta, passe outro com `-m`.

Se o processo não puder chamar Codex, entregue a tarefa pronta para colar no aplicativo. Se a autenticação ou o plano não estiverem disponíveis, preserve o trabalho local e não compre créditos. Não mande arquivos privados para serviços externos fora da autorização recebida.
