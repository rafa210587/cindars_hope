# Manifesto de remessas de Vaalara

Escopo autorizado pelo pedido de implementação após o plano de redesign: caixa de remessas do protótipo e do Unity.

Ao interagir com a caixa, escolher item e quantidade. Exibir quantidade que ficará na mochila e previsão em moedas para a manhã seguinte antes de confirmar. Abrir, editar ou cancelar não transfere itens. Confirmar transfere só a seleção válida, sem pagar imediatamente. Preservar elegibilidade, procedência, preços e liquidação existentes, inclusive o conteúdo já depositado. A interface diferencia o acréscimo previsto do total do manifesto e comunica falha sem repetir a operação.

Usar o verde profundo, creme e âmbar do jogo. No celular, manter previsão e confirmação juntas. No Unity, integrar ao objeto real e ao fluxo modal de gameplay. Validar quantidade parcial, limite, cancelamento, remessa prévia e pagamento. As demais telas continuam no plano de redesign.

## Critério de fechamento

Percorrer a caixa física, selecionar parte de uma pilha com outra remessa pendente, cancelar e repetir com confirmação. O saldo deve receber o valor previsto no amanhecer; recompensas de meta diária são contabilizadas separadamente. Repetir nas duas implementações e verificar a apresentação do manifesto.

## Evidência do protótipo

Em Chromium a 1280 × 800 e 412 × 840, selecionar três de oito trigos deixou cinco, acrescentou 36 moedas e levou a previsão de quatro para 40. Cancelar preservou o estado. Confirmar, recarregar e dormir levou o saldo de 100 a 140. As capturas mostram o estado antes da confirmação. [Desktop](../../prototipo/evidencia/manifesto-remessas-desktop.webp) · [Celular](../../prototipo/evidencia/manifesto-remessas-412.webp).

## Evidência Unity e fechamento

Unity 6000.5.7f1. EditMode passou em 39/39 casos no filtro `PurchasedOriginShippingTests;FarmShippingServiceTests;ForageShippingWiringTests`. O cenário PlayMode `FarmShippingManifest_PartialQuantityCanBeCancelledOrPaidAtDawn` passou em 1/1 na FarmScene pelo objeto instalado. Com quatro cenouras de qualidade prata na mochila e 20 moedas já previstas, selecionar duas mostrou duas restantes, acréscimo de 40 moedas e crédito previsto de 60. O teste cancelou, repetiu a seleção, confirmou e verificou a transação da manhã. [Captura da Game View](../../docs/validation/spec_manifesto_remessas_vaalara_v1/manifesto-unity.png).

No protótipo, 36 casos focais passaram e a última execução da suíte JavaScript completa passou. Houve uma falha intermitente anterior num teste de queimadura da caverna. Critério funcional demonstrado nas duas versões; avaliação humana de uso permanece pendente.
