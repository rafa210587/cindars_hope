# Vaalara 5–10 · projeto nativo do protótipo
17/12/2026. Escopo aprovado na conversa de 5.0 a 10.0, sem ativação para outras sessões. Diretório único prototipo/engine/nativo/** e distribuições fora do jogo. Compatibilidade Unity somente como ponte de dados isolada, sem instalar, alterar Assets nem afirmar equivalência C#.

## 9. Base e aceitação
O adaptador v4 resume missões e refaz mapas. O Clássico copia scripts com alterações. Preservar ambos. Reusar o runtime JS original, imagens, áudio, mapas, regras, interfaces e controles. Nenhuma alteração no jogo, saves reais ou ferramentas globais. Sem alterações à lógica de geração ou persistência de cavernas. Entregas 5–10 cumulativas. Medir equivalência por inventário SHA-256, estado, captura controlada, regressões e diferenças explícitas. Sem aprovação automática por contagem de testes.

## 16. Contratos e responsáveis
- 5 e 8 titular. construir.cjs cria destino novo a partir de prototipo, descobre entradas/scripts/mídias e dependências, inibe escrita no original. Projeto nativo com manifesto, editor.html e index.html. Monta adaptadores antes do boot. Gerar outro projeto por arquivo de dados. Rejeitar destinos existentes e entradas inseguras. Testar e publicar cópia editada.
- 6 agente mundo. mundo-editor.js e mundo-editor.test.cjs, arquivos mundo-*. Editor visual de mapas e interiores do protótipo usando os dados e renderização existentes. Aplicação real no projeto, edição exportável, validação.
- 7 agente dados. dados.js e dados.test.cjs, arquivos dados-*. Adaptadores de catálogos nativos, edição sem perda de conteúdo inclusive mecânicas avançadas. Testar modificações aceitas e inválidas.
- 8 agente saves. saves.js e saves.test.cjs, arquivos saves-*. Armazenamento isolado, importação e exportação compatíveis, validação e backup, testar roundtrip com estado nativo.
- 9 titular. comparar.cjs executa Chrome em perfil descartável contra original e projeto sem escrever no perfil do usuário. Conferir carregamento, estado, imagens, edição, isolamento e regressões. Documentar limites.
- 10 titular. CLI de validação, versão, patches concorrentes, conflitos e pacote. Documentar catálogo, API, instruções e skill inativa local. Não alterar roteamento de sessões.

## 23. Verificação
Executar node --test nos módulos, testes existentes relevantes e Chrome. Falha de contrato ou divergência bloqueia alegação de paridade. Registrar métricas, comandos e riscos, sem declarar teste de hardware ou homologação humana.

## 24. Encerramento técnico da entrega web

A verificação de aceitação conjunta compara a campanha de referência e o pacote por inventário, estados e capturas, testa autoria, recuperação, junção e publicação e conserva falhas da regressão. Evidência em prototipo/engine/nativo/evidencia/RELATORIO.md e instruções em prototipo/engine/nativo/README.md. Distribuição local em C:/Users/Rafa/.codex/visualizations/2026/12/17/01a28201-bb07-7cf2-a1f3-63b1ca0d1d6f/Vaalara-10-Campanha.zip. A ferramenta de colaboração continua inativa.

- node --test *.test.cjs no diretório nativo aprovou 25 de 25. Chrome passou na comparação de 41 cenários e cinco imagens, no editor de 31 áreas, na derivação e nas telas auxiliares. A verificação do ZIP validou 1.778 arquivos.
- node paridade.cjs e a repetição das suítes com falhas após suprir as fichas de inimigos retornaram 1. Houve 1.495 aprovações em 1.507 de ambos os lados, 12 falhas coincidentes e nenhuma divergência nas 247 suítes. Os testes cobrem uma revisão congelada do protótipo.
- Promoção NO. Entrega web com validação parcial, sem atestar equivalência total, aceitação humana ou migração. Falhas herdadas, aparelho físico, controle, áudio, outros percursos e integração completa da Unity continuam sem aprovação. A ponte leu dados sem alterar Assets.

Unity validation: NOT RUN
Reason: entrega web e ponte de leitura, sem instalação no projeto Unity
Command attempted: nenhum comando do Unity Editor. Comparação de dados via node ponte-unity.cjs
Residual risk: Unity compile not validated locally
