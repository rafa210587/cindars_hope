# Campanha por controle ou toque · protótipo de navegador

## Revisão solicitada por Rafa em 17/12/2026

Mostrar o layout Xbox no painel de remapeamento. Selecionar uma ação e pressionar o botão físico para vinculá-lo. Manter a troca de atribuições sem duplicatas, a persistência local e a navegação fixa dos menus.

## Adendo aprovado por Rafa em 15/12/2026 após a auditoria dos três modos

Corrigir no protótipo web todos os pontos da auditoria. Preservar as alterações locais já presentes em app, mundo, controles e demais arquivos. Não editar Unity, regras de progressão, economia ou formato dos saves.

- Controles de campanha gerencia gestos temporários, confirma pela ação existente e limpa ao cancelar, perder foco ou abrir painel. PC mantém uso rápido, ganha prévia e mira manual de 1–4, cancelamento e seleção com mouse na roda iniciada por Z/V. Controle cancela inclusive RT+B e mostra botões remapeados. Toque alcança a borda com qualquer técnica.
- Permitir aplicar conjuntos de mãos no PC e toque. Impulso rural/urbano no toque, carga rural simultânea com direcional, zoom da câmera por controle e toque.
- Foco do controle permite posicionar destino e peças no Atlas, traçar caminhos de paisagismo por pontos e reduzir navegação repetitiva no comércio.
- Executar testes de regressão e percursos separados por entrada, registrar alcance efetivo, limitações e uso de saves preparados separadamente. Não considerar simulação de domínio equivalente a jogar pelos comandos.

Resultado do adendo em 15/12/2026 — ajustes implementados no navegador. [Evidências dos três modos](../../prototipo/testes/controle-campanha.md). 1.128 testes Node aprovados. Plantio, venda, recuperação e recarga verificados pelas três entradas. Nove desfechos isolados confirmados em checkpoint anterior. Tentativas de descida desde o início interrompidas por derrota. Validação integral e hardware físico pendentes, mantido DEFERRED_TO_FINAL_HUMAN_VALIDATION.

Aprovada por Rafa em 15/12/2026 na conversa. Complementa spec_prototipo_estilos_combate_v1. Escopo de campanha de navegador. Não alterar geração da caverna, dados Unity, recrutamento ou o inventário de seis atalhos.

## Contrato

- Ler Gamepad API com layout padrão, zona morta, bordas de pressão e soltura, navegação por direção, foco visível e retorno pelo modal superior. O analógico esquerdo move, o direito mira, R3 trava. A interage, B esquiva, X e Y atacam, LB guarda, RB conjura, RT com A/B/X/Y usa as quatro técnicas, LT dá precisão. Setas verticais controlam itens, horizontais trocam equipamento disponível. Menu e View acessam painéis. Oferecer remapeamento e preferências persistentes. Preservar teclado e mouse.
- Campanha desde título, diálogos, fazenda, comércio, mochila, personagem e grimório até caverna, derrota e final. Modal impede ações de mundo. Soltar comandos ao perder foco, trocar dispositivo ou desconectar. Botões contextuais e HUD legível por toque, especialmente em paisagem, com analógico, interação, ataque pesado, quatro habilidades, mira assistida opcional, ajuste de posição, tamanho e opacidade.
- Habilidades isométricas aceitam uso rápido e mira direcional ou em área com prévia, soltar para disparar e cancelar sem custo. Preservar alcance, obstáculos, custo, silenciamento e ações carregadas.
- Dois acessos de consumo mostram estoque e recarga. Toque curto usa, segurar abre roda com seis atalhos, soltar escolhe o vínculo sem gastar item. Vida e recurso como padrões quando disponíveis. Não gastar no vazio, duplicar pilhas nem substituir silenciosamente uma escolha explícita.
- Na caverna, preparar antes de consumir. Reduzir movimento e permitir cancelar por esquiva. Vida pequena, média e grande partem de 0,45 / 0,65 / 0,9 s com recarga comum de 3 / 4 / 6 s conforme a dose. Mana 0,5 s e 3 s. Comida 1,5 s e 10 s. Preservar regras especiais preexistentes. Ajustes autorizados por comparação com a rodada anterior. Não pausar combate para concluir o consumo nem duplicar efeitos ao recarregar.
- Balancear com as mesmas sementes, XP orgânico, reação simulada e rotas de espada, arco, magia e espada ágil. Medir chegadas, vitórias, níveis, derrotas e consumo. Não mudar o nível para obter o desfecho desejado.

## Aceite conjunto

Validar regras de consumo, cancelamento e recarga, foco, entrada simultânea e retorno de menus. Exercitar fluxos reais de navegador com controle simulado e toque, documentar cobertura e lacunas de hardware. Rodar campanhas de domínio separadamente. Preservar edições das demais sessões, integrar somente o escopo aprovado. Registrar resultados e validação humana pendente.

## Resultado e parâmetros finais · 15/12/2026

Implementado no protótipo de navegador. A rodada G substitui os parâmetros iniciais de vida.

| Dose | Preparo | Recarga compartilhada de vida |
|---|---:|---:|
| Pequena | 0,20 s | 1,70 s |
| Média | 0,30 s | 2,30 s |
| Grande e água viva | 0,60 s | 4,00 s |

Mana mantém 0,50 s e 3 s. Comida mantém 1,50 s e 10 s. Bebida de vigor mantém os 300 s próprios de recarga e leva 0,50 s na caverna. Marcha a 45% durante o preparo. O botão automático usa a média antes da pequena abaixo de 51% da vida. Os dois conjuntos guardam os IDs das armas nas mãos por campanha. Preferências de dispositivo usam controles-v1.

[Relatório, comandos, controles e cenário manual](../../prototipo/testes/controle-campanha.md). Na cópia isolada passaram 1.033 testes e os cenários Chromium PROTO_CONTROLES, PROTO_FOCO_CONTROLE e PROTO_CONTROLES_TOQUE. A suíte compartilhada passou em 1.080 testes na repetição, incluindo a rota rural que falhou durante a edição paralela de afloramentos. Foram 420 simulações em sete rodadas. A final registrou 21 vitórias nos níveis 77 e 78 em 60 campanhas. Mantém-se o risco de vantagem da espada e consumo elevado de poções. A confirmação do final na interface usa um save controlado.

Estado DEFERRED_TO_FINAL_HUMAN_VALIDATION. Testar a jornada contínua em controle físico e telefone real. Sem promoção da spec e sem alterações Unity.
