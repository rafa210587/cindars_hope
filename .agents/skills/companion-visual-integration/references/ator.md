# Identidade e isolamento

Comece por `prototipo/mundo.js`. Localize as listas propostas por HabitantesAnimados.town, interior e farm, a resolução em corpos-mundo.js e a chamada a HabitantesAnimados.draw. Compare com HeroiEquipado.draw dentro da ordenação da cena. Inventarie os pontos de leitura antes de reaproveitar funções.

1. Use o ID persistente do NPC para resolver a identidade e a instância de cena para o estado transitório. Quando o seguidor assumir o controle, retire a representação da rotina da lista local. Ao dispensá-lo, reconcilie posição e horário. Conte os atores por ID em cada troca.
2. Faça um adaptador por ator que forneça roupa, paleta, mãos, equipamentos, altura, ação, fase, direção, alvo, distância, estado de guarda e último ataque. Use os campos reais do projeto. Nem o dono nem o evento de ataque do aliado devem ser s.adv do jogador.
3. HeroiEquipado mantém históricos em WeakMap e usa o contexto para rastrear equipamento. Com mais de um ator no mesmo canvas, isole históricos por instância estável e superfície quando necessário. Evite um objeto novo por quadro como chave. Um buffer limpo reutilizável pode ser compartilhado quando o desenho for sequencial. Um rastro precisa guardar o dono.
4. O evento de impacto deve referenciar a origem e o alvo corretos mesmo se o herói virar ou trocar de item durante o voo. Confira que os tempos de guarda e descanso são independentes. Descarte efeitos transitórios na remoção e troca de cena.
5. Se houver persistência aprovada, use IDs e tipos simples. Reconstitua as peças visuais após recarregar. Verifique integridade das quantidades ao equipar, trocar, dispensar e recrutar novamente. Preserve a versão do save e a autoria de itens únicos.

**Teste de isolamento** — Em um único canvas, mantenha o herói com espada de fogo e uma aliada com arco de gelo. Desenhe A, B, A por vários quadros, inverta a ordem de profundidade, troque apenas o item de B e deixe A inativo por 20 s. Falha se B guardar a arma junto com A, se o arco surgir nas costas de A ou se um rastro unir os dois personagens.
