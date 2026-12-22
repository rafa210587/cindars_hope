# Disparo a 197,38 px do Furnace Warden

No Chromium, o Espinho de Gelo acertou o elite selecionado. O Projétil Arcano atingiu um Orc Kaand Berserker que estava mais perto. O grimório já tinha as duas magias. Cada disparo partiu de uma cópia idêntica do save da campanha no andar 46, com o mesmo cajado meteórico e 140 de mana. [Save de origem](preparo-comum.json)

| Magia preparada no menu | Alcance | Distância ao elite na liberação | Mana ao lançar | PV do elite | Outro alvo |
|---|---:|---:|---:|---:|---|
| Projétil Arcano | 160 px | 197,38 px | 140 → 131 | 114 → 114 | Orc Kaand Berserker, 69 → 51 PV |
| Espinho de Gelo | 224 px | 197,38 px | 140 → 118 | 114 → 90 | Nenhum |

A seleção usou o ponto do elite no canvas. O piloto cancelou a caminhada automática no mesmo quadro e pressionou **F** nos dois testes. O personagem manteve as mesmas coordenadas da entrada até o impacto. O Projétil Arcano desenhou a trajetória na direção inicial do orc, a 126,05 px. Durante o preparo, o orc avançou e o contato registrado na liberação ficou a 104,32 px. O Espinho atingiu imediatamente o ponto do elite a 197,38 px. Os eventos de impacto e a variação de vida de todos os inimigos confirmaram um único alvo por disparo. [Registro do Arcano](alcance-arcane_projectile.json) · [Registro do Espinho](alcance-spell_ice_spike.json)

Estas capturas mostram o jogo depois da correção. Os testes de bancada reproduziram o excesso de alcance anterior e verificaram ambos os lados das bordas de 160 e 224 px. [Captura do Arcano](alcance-arcane_projectile.webp) · [Captura do Espinho](alcance-spell_ice_spike.webp) · [Teste de bordas](../../../../testes/projeteis-grimorio-r21.test.cjs)
