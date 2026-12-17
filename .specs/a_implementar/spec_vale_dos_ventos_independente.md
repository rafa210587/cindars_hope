# Vale dos Ventos · campanha independente do Estúdio
17/12/2026 · execução aprovada nesta conversa. Escopo prototipo/engine/ventos/**, extensão de entrada e publicação em prototipo/engine/nativo, pacote local novo. Não instalar nas outras sessões, modificar jogo principal, saves originais ou Unity. A especificação de manequins corre em paralelo e mantém seu escopo separado.
## Contratos
- Adicionar modo de campanha independente baseado em projeto JSON versionado. Reutilizar Grade.buscar, contratos de validação e publicação do Estúdio, Piloto.pose e módulos de execução compartilhados. Editor e distribuição offline, sem scripts da campanha de Cindar, sem depender da pasta original para jogar.
- motor.js, vale.json e motor.test.cjs · proprietário narrativa. Campanha completa de exploração isométrica, personagens e objetivos inéditos, coleta e construção de rotas, economia com recursos renováveis, quebra-cabeças de direção do vento, escolhas e finais distintos. Regras e história separadas. Validar projeto, ações, persistência determinística, softlocks e trajetos.
- paisagem.js e paisagem*.cjs · proprietário efeitos. Renderização em canvas de pixel art procedural com ilhas suspensas, relevo, arquitetura e animação de vento. Cenário sem sprites de Cindar. Reusar projeção do exterior com pés na base. Validar cenários em câmera e interação.
- Integração titular. Menu, controle, personagem e UI responsivos com teclado, clique e toque, música e efeitos originais, editor de projetos, persistência com recuperação, publicação no navegador e por CLI, validação em Chrome. Preservar fluxo existente da engine. Estúdio 10 como origem de compatibilidade, recurso novo isolado.
## Verificação
Uma decisão de aceitação por publicação offline e execução até o fim, diferença dos conteúdos e mudanças de autoria validadas no jogo, regressões Node, prévias em Chrome, documentação das limitações. Não afirmar cobertura de hardware real ou equivalência Unity.

## Complemento de rotas
O trecho entre os portos inclui um voo opcional de planador com três selos por destino. voo.js e voo.test.cjs pertencem ao responsável de paisagem. motor.js registra apenas o melhor placar de cada destino, recebido pelo comando de voo e validado no replay. É permitido pular sem custo. Editor de terrenos, moinhos, ilhas, personagens, cartas, desfechos, identidade e economia. Vínculo ao gerador nativo e ao histórico do Estúdio. Entregas portáteis em HTML e Windows.

## Entrega de 17/12/2026
Execução web concluída. Evidências e comandos reproduzíveis em prototipo/engine/ventos/README.md. Pacote local C:/Users/Rafa/.codex/visualizations/2026/12/17/01a28201-bb07-7cf2-a1f3-63b1ca0d1d6f/Vale-dos-Ventos-V11.zip. O jogo foi publicado pelo construtor nativo da engine com o projeto independente vale.json. Os dois finais e a retomada passaram em Chrome, assim como a publicação de outra aventura pelo editor. O conjunto de 202 testes Node passou. O SHA-256 dos HTMLs incorporados foi verificado e os sete arquivos do ZIP foram comparados. Nenhuma ativação de outras sessões. A validação por toque usou emulação e a reprodução automatizada teve áudio silenciado. Não houve abertura gráfica dos lançadores. Homologação humana e portabilidade para Unity não aferidas. Sem promoção de status Unity.

Unity validation: NOT RUN
Reason: implementação independente para navegador
Command attempted: nenhum comando do Unity Editor
Residual risk: Unity compile not validated locally
