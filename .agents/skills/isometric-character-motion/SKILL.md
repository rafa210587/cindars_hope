---
name: isometric-character-motion
description: Criar ou refinar poses, caminhada, anatomia e ações de humanoides em oito direções no protótipo de Cindar's Hope. Usar ao adaptar o movimento do protagonista a NPCs ou companheiros, inclusive mãos sobre o rosto e pés que deslizam.
---

# Movimento isométrico de personagens

Comece pela identidade do ator. Abra a arte aprovada em escala nativa, um quadro real do mapa e a descrição de função e personalidade. Registre altura em pé, linha dos olhos, largura dos ombros, mão dominante, comprimento dos membros, pontos de contato dos pés e itens assimétricos. Se faltar arte posterior, indique qual vista está sendo inferida.

1. Identifique o consumidor. No navegador compare `prototipo/piloto-corpo.js` e `habitantes-animados.js`. Para uma folha destinada ao NpcWalkAnimator de Unity use `npc-walk-animation`. Para criaturas não humanoides escolha `isometric-creature-animation`.
2. Reproduza o defeito com direção, ação, quadro e escala fixos. Capture o antes. Escolha um piloto que exponha a dificuldade do lote, por exemplo alguém baixo com mochila e alguém alto de manto.
3. Para anatomia, passos e oito vistas, abra [Corpo](references/corpo.md). Para golpes, trabalho, defesa ou magia, abra [Ações](references/acoes.md).
4. Modele a pose local e depois projete. Preserve o rosto e a silhueta próprios do NPC. Encaminhe acessórios a `layered-character-equipment`. Use `companion-visual-integration` se o ator divide a cena com o herói.
5. Compare antes e depois na mesma escala, em velocidade normal e quadro a quadro. Registre falhas por direção. Aprove o piloto visualmente antes de propagar o ajuste. Uma imagem parada só comprova a pose.

## Reusing a motion

Choose an existing 2D pose by limb reach, stance and occupied hands. Reuse its timing and adapt the joints to the actor. Try maximum reach and the opposite stride with the actual costume. Keep cloth, skin and metal distinct at game zoom. Preserve overlap under sleeves and inspect the newly exposed pixels when the arm swings back. Check the silhouette without relying on color or labels.

Drive steps from simulated travel and match the contact pose to the simulation's hit window. Playing the pose must never apply a second displacement or hit. For prototype gait, run the [motion checks](../animation-readability-audit/references/poses.md) before and after the change. Inspect the loop seam and transitions into idle and action in the game.

Exemplo de pedido para outra sessão — “Use $isometric-character-motion para corrigir a caminhada da comerciante com cesto e mostrar a virada do norte para nordeste sem alterar seu rosto.”
