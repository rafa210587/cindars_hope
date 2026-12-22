# Protótipo web — Brumdar, Eiran, Hess e Tovin

Escopo solicitado pelo jogador. Aprofundar os quatro arcos no sistema de encontros existente, com ENREDO e cenas-moradores como referências. Quatro encontros da vida na cidade e quatro desdobramentos com duas alternativas cada. Falas e vestígios em português e inglês. Respeitar a fase, o pedido concluído, a escolha registrada e a ausência de Liora. Manter os IDs antigos, o formato de save e as regras de amizade. Atualizar mapa de autoria e documentação. Validar agenda, presença, escolhas, recarga e mapa no protótipo.

## Evidência

- 48 testes focados passaram. Os 26 registros de encontro foram exercitados quanto a agenda, presença, falas e vestígio. As oito alternativas dos quatro pedidos passaram por recarga e verificação da fase.
- Chrome passou em --encontros e --calendario-vinculos. A validação visual individual das 12 novas versões permanece pendente.
- Suíte geral com 1.849 de 1.874 aprovados. Além das 24 falhas da referência, o teste de Alihana em agricultura-lunar verificou o florescimento antes das 18h. Com apenas as 14 cenas anteriores em memória, 29 de 60 simulações chegaram às 16h ou 17h e 31 chegaram às 18h. Nenhuma alteração na agricultura.
- Escopo exclusivo do protótipo web. A [rede de autoria](../../docs/design/lore/RELACOES_MORADORES.md) detalha horários, condições e desdobramentos.
