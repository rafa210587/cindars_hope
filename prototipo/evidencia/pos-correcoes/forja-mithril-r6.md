# Forja de mithril na R6

O catálogo nominal prevê mineração de mithril a partir do andar 56 (§9), e a spec Fable 49 associa os equipamentos de mithril à faixa 56–70. A primeira derrota do guardião do andar 60 libera as receitas. O jogador precisa ainda ter os ingredientes e o nível de oficina da receita.

O gerador Unity `GenerateCaveBiomeOreNodes.cs` declara explicitamente veios de mithril apenas nas faixas 71–85 e 86+. Os perfis `cave_elem_profile_deep.asset` e `cave_elem_profile_void.asset` e a exportação `aventura-dados.js` confirmam esse conteúdo. Ambos os veios exigem picareta de patamar 5 e seis golpes. O mercador do Unity oferece uma unidade por 88 moedas somente na faixa Deep. No catálogo de lojas, recompensas e criaturas exportado para o navegador, não encontrei outra oferta de minério nos andares 60–70.

Há um conflito entre o primeiro andar minerável do catálogo (56) e os perfis jogáveis (71). A liberação da receita no 60 está documentada. Nenhuma dessas fontes justifica expressamente uma espera de onze andares após aprender a receita. A Fable 49 também exige que o jogador fabrique a arma de sua faixa com minério que ele mesmo extraiu. Para cumprir essa regra junto ao piso 56 do catálogo, o protótipo passou a reservar um veio de mithril em cada andar novo entre 56 e 70. A faixa Deep mantém sua concentração original. O marco 60 continua liberando as receitas e os ingredientes seguem os mesmos.

Na cópia R5 situada na fazenda, o Chromium exibiu 15 receitas da estação. Cinco produtos apareciam em inglês e as 14 receitas avançadas mostravam os nomes internos dos desbloqueios. Após o ajuste, todos os títulos estão em português e a estação indica qual guardião vencer em cada faixa. Os registros de antes e depois preservam os textos integrais de cada botão.

Referências do projeto:

- `docs/design/gameplay/loot_crafting_economy/ITEM_CATALOG_DIRECTION_v1.0.md`, §9 e §12.
- `.specs/implementados/spec_fable_49_high_tier_gear_crafting_upgrades.md`, bandas e primeira derrota.
- `Assets/_Game/Scripts/Editor/Cave/GenerateCaveBiomeOreNodes.cs`, perfis das bandas 5 e 6.
- `Assets/_Game/Scripts/Cave/Runtime/CaveWanderingMerchant.cs`, tabela DeepBandOffers.
- `prototipo/evidencia/pos-correcoes/forja-texto-antes.json` e `forja-texto-depois.json`.

Na R6, confirmei no Chromium as duas etapas em cópias do save real. Ao chegar ao andar 60 com o guardião vivo, a armadura leve pedia sua derrota. Na run 15, o guardião morreu na fase 3, com o protagonista a 84 PV, e a receita foi concedida. Ao restaurar uma cópia dessa partida, as três receitas de mithril passaram a pedir cinco unidades de minério. As receitas de ligas superiores continuaram a indicar os respectivos guardiões. Evidências: forja-texto-r6-andar60.json e forja-texto-r6-guardiao-vencido.json.

A prova de regressão compara os andares 55 e 71 inteiros com seus hashes anteriores e compara os andares 56 e 70 excluindo apenas o tipo e a resistência dos veios. Nos quatro casos, o terreno e os encontros são idênticos. A sala 56 real da R5 preservou todo o snapshot. Em uma cópia daquele save, a sala 58 recém-descoberta rendeu um minério após seis golpes com a picareta grau 5 e permaneceu esgotada após recarga. Teste: prototipo/testes/mithril-ruinas.test.cjs.

Na run 16 da R6, os andares 60, 61, 62, 63 e 64 renderam um minério cada. A bancada real consumiu os cinco, o jogador recolheu uma Espada de mithril e a equipou. A origem do exemplar ficou gravada como item_weapon_sword_mithril. Veja forja-mithril-fabricada.json. Na contraprova isolada, a cópia recolocou a mesma espada na mochila para repetir o preparo, pois os cinco minérios foram fabricados e equipados entre checkpoints. O aviso passou a usar o nome português do item e a mão principal manteve a espada após carregar novamente. Veja forja-arsenal-mithril-r6.json.
