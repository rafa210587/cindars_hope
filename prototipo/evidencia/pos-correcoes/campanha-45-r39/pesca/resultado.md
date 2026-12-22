# Pesca no cais da fazenda

Uma cópia da partida final R38 começou na cidade, no dia 2079. No Chromium, o personagem chegou ao cais enquanto chovia. Com a mochila cheia e sem pilhas parciais de peixe, “Lançar a linha” explicou a falta de espaço. Tentar o comando conservou os 116 de vigor e o contador de 30 lançamentos.

Despachar 297 pedras liberou três espaços e rendeu 594 moedas na manhã seguinte. Essa venda foi liquidada antes da pesca para medir separadamente o valor do lote de peixes.

No dia 2080, ao sol, cinco lançamentos reduziram o vigor de 116 para 106. Recolher cedo perdeu a primeira tentativa. Deixar passar os quatro segundos após a fisgada perdeu a segunda. As três tentativas recolhidas ao sinal da boia renderam dois peixes comuns e uma perca de rio. Reabrir o jogo manteve as três capturas.

O manifesto cotou **34 moedas** pelo lote. Reabrir o jogo antes de dormir preservou os três peixes na caixa de remessas e o saldo de 310.729. O recibo do dia 2081 pagou as 34 moedas. Uma última recarga conservou o saldo de 310.763, o manifesto vazio e nenhum desses peixes na mochila.

## Vara e insumos

O protagonista manteve o cajado meteórico equipado. A pesca no navegador consumiu dois pontos de vigor por lançamento e utilizou uma linha do próprio cais. O comando não exige isca ou vara na mochila.

A vara básica está no catálogo. As tabelas do protótipo não lhe atribuem uma fonte direta nas lojas, receitas ou missões. Em uma sondagem separada de dados, dar uma vara à mochila de uma cópia em memória produziu zero ações de equipamento e nenhum encaixe para o item. Essa sondagem não interferiu na pescaria.

No Unity, `FishingSpot.HasRequiredTool` exige `FishingRod` ao menos básica e `EquipmentManager.HasTool` verifica as mãos equipadas. Tornar a vara obrigatória no navegador requer também uma origem disponível e um meio de equipá-la. A pescaria e o pagamento funcionaram segundo as regras atuais do protótipo. Os 22 testes de pescado e aldeia passaram. Não foi medida a captura em outros habitats.

[Percurso e recibo](percurso.json) · [Boia no momento da fisgada](fisgada.webp) · [Partida de teste](checkpoint.json)
