# Fazenda · economia e visual v2

Aprovada pelo pedido de Rafa de 14/12/2026 para refinar e implementar a análise econômica e os visuais de todos os projetos. Continuação da [v1](spec_prototipo_progressao_fazenda_v1.md), exclusiva do navegador.

## Critérios

1. Em prototipo/aldeia.js, centralizar em Aldeia.blueprint valores e benefícios usados na obra. Preservar construção única e entrega no amanhecer. Derivar custos em safras líquidas de quatro canteiros de trigo a 124 de ouro no cenário v1. Galinheiro 2 safras, terreno 3, celeiro 5, cozinha 6 a 7, queijaria 8, despensa 13, vinícola 14 a 15 e estufa 22 a 23. Material proporcional a 4 madeiras por árvore e ciclos de rebrota. Prazos de 2 a 5 noites. Verificar ritmo efetivo após revisão dos produtos. Não impor bloqueio por dia.
2. Animais novos precisam de maturação alimentada. Adultos antigos preservados. Uma unidade base por ciclo. Confrontar colheita, ração, qualidade, remessa e transformação. Processadores recebem insumos superiores, preservam procedência e exigem obras inclusive na cozinha. Melhorar receitas deficitárias sem recompra lucrativa. Reaproveitar ações e transações existentes.
3. Em prototipo/fazenda-visual.js, interiores-fazenda.js, interiores-fazenda/*.js, mundo.js e módulos visuais de apoio, mostrar terreno reservado, obra e uso final distintos. Manter a posição das portas e conferir acesso. Galinheiro com ninhos, poleiros e alimentação, celeiro com baias, feno, água e utensílios, queijaria e vinícola com ferramentas próprias. Casa, terreno e estufa legíveis em cada etapa. Sem modificar arte concorrente.
4. Em prototipo/app.js, estilo.css e index.html, apresentar visual, função, ferramentas incluídas, custo, prazo e bloqueio de cada obra. Estações físicas oferecem operações compatíveis. Evitar novos IDs de inventário para ferramentas das instalações.
5. Testes Node de regressão e economia em prototipo/testes, roteiros Chromium atualizados e capturas reais dos espaços, estados e painéis. Registrar resultados e limites em prototipo/evidencia e LEIA-ME. Preservar saves, tarefas de NPCs, arte do cenário, arquivos Unity e alterações paralelas. Aceite visual humano pendente.

## Execução em 14/12/2026

Implementada no navegador. [Evidências, economia, imagens e limites](../../prototipo/evidencia/FAZENDA-V2.md). A revisão dos preços de produtos alterou a referência de quatro canteiros de trigo para 76 de ouro líquidos. Mantidos os custos nominais de obra e medidos dois caminhos para a primeira contratação. A suíte Node concluiu 787 testes sem falhas na execução final. Quatro roteiros Chromium concluídos, incluindo o recebimento do primeiro ovo no dia 12 sem injeção de recursos. Aceite humano do visual e avaliação de temporada livre seguem pendentes. Sem alterações Unity.
