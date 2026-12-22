# Protótipo web — reações espontâneas dos moradores

Pedido do jogador para o evento 4 de ref_missoes_moradores_e_eventos_v1. Fontes em ENREDO, cenas-moradores, rede de relações, calendário e progresso real do protótipo. Preservar as fases e as escolhas. Sem implementar novos personagens, finais, inimizade negativa ou romance.

1. Falas em português e inglês na conversa seguinte. Dar prioridade ao aniversário e à introdução. Guardar apenas IDs e dias no save, aceitar partidas anteriores. Abrir painel não consome fala nem muda pontos.
2. Usar vínculos e encontros para comentários sobre presentes. Esquecer o aniversário de amigo próximo gera fala sem multa. Reagir ao retorno pela Fonte, servos, ajuda às famílias, venda desvalorizada a Renko, disputas e confidências onde há evento verificável. Não revelar a identidade de Nyx ou presumir destinos.
3. Cobrir fases, personagens, escolhas, recarga e consumo único em Node. Exercitar o fluxo de conversa no Chrome. Documentar limites do protótipo.

## Entrega no protótipo

As 78 falas são bilíngues. Amizade próxima começa no nível 3. Visita, conversa ou presente no aniversário contam como lembrança. Um conhecido pode comentar um presente por até sete dias. A venda a Renko exige preço de demanda abaixo da referência e dá no máximo um ponto por dia. A primeira libertação e o marco de três abates no contexto da missão geram reações únicas. O trigo entregue a Tibbet atende às famílias. Cada decisão pessoal mantém os pontos da própria cena. A amizade nunca fica negativa.

Chrome passou no fluxo --calendario-vinculos com Pip, recarga e troca de idioma. Os 61 testes focados passaram. A suíte geral teve 1.857 aprovações em 1.882 testes, com as 24 falhas de referência e a intermitência de agricultura-lunar. git diff --check passou. Falta validar visualmente todas as falas.

Limites do elenco e da campanha são descritos no refinamento. O agradecimento chega por Savra. Não há elogio de Sethra nem novo ator resgatado na rua. O pedido de Corvus é uma fala, sem cadastro de destinatário. Não há alterações em Unity.
