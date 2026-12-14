---
name: layered-character-equipment
description: Adaptar a renderização modular do herói a NPCs equipáveis no protótipo. Usar para vestuário, armaduras, armas, escudos, capas, colares, encaixe das mãos, oclusão e efeitos elementais. Para transações de inventário use inventory-transactions.
---

# Equipamentos em camadas

Reconstrua o caminho de um item real desde o catálogo até a pose em tela. Abra `prototipo/heroi-equipado.js` e identifique como look, motion, draw e geometry consomem o estado. Verifique o modelo em equipamento-jogo.js, piloto-catalogo.js e a arte em piloto-arte.js. Use o mesmo identificador na prévia e no mapa.

1. Separe identidade permanente, corpo animado, roupa, equipamento e efeitos transitórios. Registre os pontos de fixação da base do NPC com `isometric-character-motion`.
2. Para encaixe, restrições, mãos e disparos abra [Empunhadura](references/empunhadura.md). Para tintas, capa, brilho, forja e estados persistentes abra [Aparência](references/aparencia.md).
3. Compartilhe o cálculo das articulações entre as famílias. Cada item fornece geometria, paleta e perfil. Crie movimento próprio quando muda a biomecânica. Duplicar uma folha completa por combinação inviabiliza ajustes futuros.
4. Faça o ator trocar de equipamento durante repouso e caminhar. Inspecione as oito direções, as transições, a ficha e a cena. Com dois atores, aplique `companion-visual-integration`.
5. Execute na raiz `node prototipo/testes/piloto-empunhadura.cjs` e `node --test prototipo/testes/arsenal-visual.test.cjs`. Esses testes cobrem o piloto. Inclua o novo corpo no teste antes de declarar um NPC aprovado.

Exemplo — “Use $layered-character-equipment para equipar uma arqueira com capa curta. Mostre o encaixe da mão na corda e a troca para escudo alto com espada.”
