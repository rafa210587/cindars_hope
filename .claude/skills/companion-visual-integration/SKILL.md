---
name: companion-visual-integration
description: Integrar e testar a aparência de NPCs de Cindar's Hope ao alternar rotina, seguimento do herói, combate e equipamento próprio no navegador. Usar para evitar duplicação de atores, colisões, vazamento de estado visual e perda de identidade.
---

# NPCs e companheiros em cena

Primeiro identifique o que existe no jogo, o que está apenas no mostruário e o que exige implementação futura. Esta skill orienta a integração visual. A disponibilidade de recrutamento, regras de inventário e IA depende do contrato aprovado do projeto.

- Consulte o registro do NPC, retrato, sprite, profissão e rotina. Observe o mesmo personagem parado e em percurso. Guarde os IDs e a cena usados.
- Se o problema é o movimento do corpo, use `isometric-character-motion`. Se é a roupa ou o encaixe de um item, use `layered-character-equipment`. Para transferir itens entre inventários consulte `inventory-transactions`.
- Para localizar o ponto de integração e manter um dono por estado abra [Ator](references/ator.md). Para ensaiar seguimento, colisão e reencontro abra [Percurso](references/percurso.md).
- Se o modo companheiro ainda não existe, use dois atores controlados numa cena de teste isolada para validar o visual. Identifique a demonstração como tal. Não dê por validado o recrutamento real.
- Entregue registro de antes e depois em tamanho de jogo, equipamento de cada ator, direção, animação, ponto do percurso e testes feitos. Indique onde houve simulação e o que falta testar na campanha.

Exemplo — “Use $companion-visual-integration para verificar se a comerciante mantém sua capa e seu escudo ao cruzar o herói, entrar na peixaria e retornar à rotina.”
