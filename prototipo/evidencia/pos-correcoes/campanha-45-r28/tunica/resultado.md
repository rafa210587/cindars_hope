# Manto arcano produzido e equipado

O mago da partida final R27 tinha um cajado meteórico, veste meteórica e 29 lãs comuns. Deixou o andar 101, abriu espaço na mochila, teceu cinco tecidos usando dez lãs e os transformou em um manto arcano na alfaiataria. Restaram 19 lãs. O ciclo de produção animal da lã, inclusive três dias de alimentação, já havia sido verificado em R27/fazenda.

Na mochila, a prévia antes da confirmação mostrou a veste meteórica dando lugar ao manto arcano e a proteção fixa caindo de 11 para 5. Os valores da ficha depois da troca coincidiram. A peça equipada sobreviveu à recarga. Retirar a armadura, comparar e reequipar pelo menu de personagem demonstrou os ganhos absolutos do manto: 5 de proteção fixa e 1% de resistência física. A veste meteórica também dá 1% de resistência física.

Neste mago, as três condições (sem armadura, manto arcano e veste meteórica) mantiveram os mesmos 180 MP, regeneração de 2,32, dano previsto de magia de 45 e custo de 22 MP. A ficha também não registrou alteração nas métricas de esquiva. A comparação funciona, mas a peça oferece defesa leve sem vantagem mágica própria demonstrada. O botão da mochila exibiu «Equipar Arcane Robe» em meio à interface em português.

A direção de equipamento (`docs/design/gameplay/equipment/EQUIPMENT_MECHANICAL_BASELINES_DIRECTION.md`, §25) associa a categoria à magia e permite bônus de MP, poder mágico, resistência espiritual ou conjuração, sem fixar valor específico para esta receita. Não houve bloqueio de fabricação ou equipamento. As medidas e o texto da prévia estão em `percurso.json`; `receita.webp` e `comparacao.webp` mostram as telas no Chromium. O save da campanha principal foi preservado.

## Correção do idioma

As ações de equipamento passaram a usar o nome que a própria mochila resolve pelo ID. No mesmo espaço 30, o seletor e a confirmação mostraram «Equipar Manto arcano» em português e «Equip Arcane Robe» em inglês. Confirmar a troca em inglês e reabrir em português preservou a peça equipada. As capturas `mochila-pt-BR.webp`, `mochila-en.webp` e o registro `idiomas.json` mostram a correção. O teste de regressão cobre também os dois espaços de anel.
