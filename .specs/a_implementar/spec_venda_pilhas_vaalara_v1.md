# Venda por pilha na loja de Vaalara

Redesign autorizado para a área de venda no protótipo e no Unity. O jogador escolhe quantas unidades vender de cada pilha física da mochila e confirma o conjunto após conferir a cotação.

## Fluxo

Cada linha corresponde a uma pilha identificável por ícone, nome e espaço da mochila. As quantidades escolhidas partem de zero. Alterá-las atualiza a quantidade que fica, o ouro a receber e o saldo previsto. Duas pilhas do mesmo item podem ter quantidades e preços diferentes. Quando houver várias pilhas, a prévia distingue o restante na pilha do total do item que fica na mochila. O painel continua utilizável em retrato e segue o idioma selecionado e a identidade do comerciante.

Usar as regras de elegibilidade, preço e origem existentes em cada versão. Prévia e cancelamento preservam itens e ouro. A confirmação revalida a cotação e desconta só as unidades das pilhas escolhidas, pagando o total anunciado imediatamente. Mudança relevante entre a prévia e a confirmação invalida a venda anterior. Itens protegidos e equipados seguem as regras da mochila.

## Aceite

Executar o fluxo pela loja no Chromium e na TownScene, selecionar quantidades diferentes de duas pilhas, conferir o restante e o total previsto, cancelar e confirmar. Verificar as duas pilhas, a carteira e o comportamento de cotação desatualizada. Capturar a tela com a seleção antes de confirmar. Usar testes de domínio para os limites e a atomicidade da operação.

## Evidências

No Chromium, duas pilhas de couro foram selecionadas na ferraria de Brumdar. Vender 2 das 6 unidades do espaço 1 rendeu 18 moedas; vender 5 das 8 do espaço 2 rendeu 10 porque o preço de revenda estava limitado pela origem. A prévia mostrou as 7 unidades restantes e o saldo de 2.028 moedas. Capturas em `prototipo/evidencia/loja-venda-pilhas-desktop.webp` e `prototipo/evidencia/loja-venda-pilhas-retrato.webp`.

O teste de persistência passa pelo save e pelo carregamento da campanha. Verifica as posições e a origem das unidades restantes, a preservação de uma terceira pilha do mesmo item e um único pagamento após dormir. O cenário anterior de venda em 360 px também passou pela nova vitrine usando a cópia histórica de campanha, em duas vendas separadas por uma recarga.

Os 19 casos de EditMode do Unity passaram. A cobertura inclui um crédito único para duas pilhas do mesmo item, preços por origem e a rejeição integral de um lote após alterar a carteira, o inventário ou o preço. Resultado em `docs/validation/spec_venda_pilhas_vaalara_v1/editmode.xml`.

Na TownScene, o teste PlayMode da venda passou com duas pilhas de pão e uma de madeira. A venda de 5 + 2 pães e 1 madeira rendeu 73 de ouro, levando o saldo de 101 para 174. Permaneceram 3 pães e 2 madeiras. O mesmo cenário exercitou cancelamento, invalidação por mudança de saldo, PT/EN e interação em retrato. XML em `docs/validation/spec_venda_pilhas_vaalara_v1/playmode.xml` e capturas `venda-vaalara-desktop.png` e `venda-vaalara-retrato.png` na mesma pasta.

A suíte do protótipo terminou com 483 testes aprovados. O cenário de pilha com origem mista preservou duas unidades protegidas ao vender todas as quatro unidades elegíveis do mesmo espaço. Resultado funcional verificado no escopo da venda, com apreciação estética pendente do jogador.
