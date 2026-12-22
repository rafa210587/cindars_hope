# Protótipo web — amizade, confiança, atração, respeito e ressentimento

Pedido do jogador para os 28 moradores. Fontes em ENREDO, SOCIAL_RELATIONSHIP_ROMANCE_DIRECTION, rede, pedidos, convites e calendário. Preservar a amizade existente. Acrescentar dimensões independentes, traços de personalidade e respostas bilíngues. Separar efeitos de escolhas diretas, presença e vínculos conhecidos. Respeitar a fase, as perdas e as restrições de romance. Permitir conversar sobre mágoas sem apagar as escolhas. Exibir os efeitos na ficha e nas interações. Preservar partidas anteriores e testar limites, recarga, elegibilidade e interface. Sem novos casamentos, novos parceiros ou mudanças de combate.

Revisão solicitada da ficha jogável. Exibir um diário com descobertas progressivas, sem barras ou dossiê antecipado. Manter os aniversários públicos, proteger preferências antes de presentear e revelar vínculos presenciados. Preservar a consulta completa para autoria.

## Evidência no protótipo

Implementação e parâmetros registrados em docs/refinements/a_implementar/ref_vida_social_estacoes_vaalara.md. Os 121 testes focados passaram, incluindo as quatro perguntas de cada um dos 28 moradores e a preservação da fase da resposta. Chrome validou navegação por setas, galeria, ficha desconhecida, aniversário, recarga, idiomas, convites, autoria e a descoberta do vermelho de lacre de Pip por meio da pergunta sobre a mancha. A última suíte geral, anterior aos retoques finais de interface e três testes extras, executada da raiz passou em 1.892 de 1.914 testes. Restam 22 falhas, incluindo quarto de Orlan e banho da estalagem. Sem alteração ou execução na Unity. A validação geral segue pendente.

## Revisão autorizada de descobertas

O jogador quer descobrir informações nas falas de cada morador. Contagens de conversas, presentes, datas, passeios e pedidos podem contextualizar um assunto, sem revelar a resposta. Registrar a anotação quando a fala correspondente for entregue, preservar a fase e permitir reler em ambos os idiomas. Manter as reações concretas a presentes e os encontros testemunhados.

## Pistas sobre presentes nas conversas

O jogador autorizou descobrir preferências e aversões por conversas naturais entre pessoas vinculadas. Uma pista ouvida deve apontar a fonte, respeitar fase e presença, distinguir a informação contada da experiência direta e preservar a fala na recarga. A pergunta e a leitura da ficha não revelam antecipadamente a resposta. Um presente correspondente confirma a pista sem duplicar o registro.

## Navegação social

O usuário pediu evitar caixas de seleção e textos que precisem ser expandidos. Na interface social jogável, usar páginas, abas ou seleção direta. Mostrar o conteúdo da página ativa sem exigir outro clique. Aplicar a mesma escolha às novas telas. A consulta de autoria é externa ao jogo.

O usuário pediu revisão integral da composição das conversas. Priorizar o retrato, o nome, a fala e as escolhas. Proteger o espaço de fechamento e movimento. Conferir visitantes, falas longas, aniversário, presentes, toque e controle.

## Evidência de conversa e apresentação

As 56 perguntas estão acessíveis pelas ações do jogo. O teste percorre um gosto e uma aversão por morador, além de revalidar ausência, fase, aniversário, mágoa, confirmação de item e idioma. O navegador confere a anotação de Gruta sobre o peixe de Pip antes da apresentação e a confirmação sem duplicata. O painel usa páginas para o diário e para o histórico, abas para as conversas e ícones para os presentes. O teste verifica a posição da fala, da primeira resposta e do botão de fechar em 320, 390 e 1280 px. As verificações de toque, controle, visita, encontro e retorno à Fonte usam o protótipo web.
