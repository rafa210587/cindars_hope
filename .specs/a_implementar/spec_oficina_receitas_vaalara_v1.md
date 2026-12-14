# Oficina de Vaalara

Redesign autorizado pelo pedido do jogador, para a oficina do protótipo e a estação de fabricação no Unity.

## Fluxo

Na estação, escolher uma receita e o número de fabricações. Distinguir a quantidade de fabricações da quantidade produzida. Projetar por material o estoque utilizável, o necessário para o lote, o que falta e a sobra. Identificar impedimentos e permitir ajustar a seleção antes de confirmar. Fechar a prévia preserva materiais e trabalhos.

Confirmar o lote usando as regras da estação e reavaliar as condições. Preservar desbloqueios, origem dos itens, consumo, tempo, saída e persistência de trabalhos. Manter as funções existentes de coleta e outras ações da oficina. Usar os ícones, as cores de Vaalara e o idioma selecionado.

No Unity, a oficina usa o runtime de estações e trabalhos de Craft e os gates existentes de Crafting quando aplicáveis. No protótipo, usar as receitas e estações da aldeia.

## Aceite

Executar o fluxo da estação nas duas versões, comparar a projeção com o consumo real de um lote e testar a falta de material. Verificar a restauração do trabalho em curso e registrar capturas do protótipo e do Unity. O julgamento estético cabe ao jogador.

## Evidência do protótipo

Na bancada da fazenda, com 5 minérios de cobre e 2 águas, a prévia de duas fabricações mostrou 4 cargas de irrigador, 3 minérios restantes e nenhuma água. Para quatro fabricações faltaram 2 águas, sobraria 1 minério e a confirmação ficou desabilitada. O cenário do Chromium verificou o foco e o valor durante a edição, cancelamento, confirmação e coleta após recarga em inglês. Capturas em `prototipo/evidencia/oficina-receita-desktop.webp`, `oficina-receita-retrato.webp`, `oficina-receita-falta-desktop.webp` e `oficina-receita-falta-retrato.webp` da mesma pasta.

A suíte do protótipo passou em 504 testes. No laboratório de alquimia da campanha histórica, a fabricação consumiu uma presa e uma fibra só na confirmação, e a coleta levou o estoque de óleo de 1 para 2. Evidência em `prototipo/evidencia/oficina-vaalara/bancada.json`.

## Evidência do Unity

O PlayMode passou na FarmScene. Três fabricações renderam 6 madeiras beneficiadas, com consumo de 6 e sobra de 2 madeiras. Ao pedir cinco fabricações faltaram 2 madeiras. O cenário também passou pela forja, restaurou o pedido temporizado e recolheu duas espadas. Capturas e XMLs em `docs/validation/spec_oficina_receitas_vaalara_v1/`.

Passaram os quatro novos casos de lote e 50 dos 51 casos da bateria de EditMode. O caso histórico `ObservedPlaytestSave_ValidatesWithRealCatalog_WithoutRewritingFixture` continua falhando porque o catálogo atual rejeita um slot do inventário salvo. A falha anterior consta em `Library/InventoryProof/final-editmode.xml`. Fluxo atual verificado nas duas versões, com essa ressalva de compatibilidade.
