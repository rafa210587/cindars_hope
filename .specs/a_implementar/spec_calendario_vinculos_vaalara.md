# Protótipo — calendário de vínculos e moradores de Vaalara

Pedido do jogador após os encontros. Implementar os eventos 2 e 3 de ref_missoes_moradores_e_eventos_v1 e revisar os 28 moradores com aniversário. Usar ENREDO como cânone. Sem alterar combate, economia, datas, presentes ou campanha principal.

1. Em prototipo, perfis bilíngues com descrição, objetivo, inspiração, cor e aniversário pessoal. Cruzar os dados existentes de aldeia-dados, relacoes-moradores e ciclo-lunar. Registrar segredos só no guia de autoria em docs/design/lore. Distinguir propostas de fatos do cânone. Disponibilizar calendário e rede navegável pela interface sem revelar segredos.
2. Oferecer visitas no aniversário e momentos nos oito festivais, quatro estações, três noites lunares e convergência. Usar eventos de chuva e madrugada quando aplicáveis. Adaptar falas à fase de EncontrosMoradores, preservar o destino condicional de Liora. Usar dia absoluto, ciclo de 112 dias e noites reais do protótipo. Sem outro relógio.
3. Em aldeia.js e app.js, permitir participar com os envolvidos presentes. Registrar em village IDs estáveis e últimas ocorrências, um ganho de amizade por participação inédita no período. Não duplicar por reabertura, recarga ou acesso por outro painel. Manter compatibilidade com saves antigos. Atualizar index.html, versões e refinamento.
4. Em prototipo/testes, testar todas as datas e fases, presença, colisões de datas, viradas de período, recarga, traduções, navegação, gostos e integridade dos vínculos. Comparar node --test testes/*.test.cjs com a referência de 24 falhas e duas intermitências. Exercitar a interface em perfil temporário do Chrome.

## Evidência no protótipo web

- 47 testes focados passaram nos conjuntos calendario-vinculos, aldeia, festas-praca, rotinas-cidade, falas-contexto, encontros-moradores e relacoes-moradores. Incluem os 51 momentos nas três fases.
- Chrome com navegador.cjs --calendario-vinculos passou em visita a Pip, recarga, mudança de idioma, largura de 390 px e mapa de autoria com filtro de segredos e navegação entre fichas.
- Suíte completa do protótipo com 1.849 de 1.873 testes aprovados. Restam 24 falhas já observadas na referência.
- Pendente jogar individualmente todas as visitas e aprovar as propostas de caracterização. O luto por Liora depende de uma perda confirmada que a campanha ainda não registra. A data de luto de Mella segue indefinida. Escopo exclusivo do protótipo web.
