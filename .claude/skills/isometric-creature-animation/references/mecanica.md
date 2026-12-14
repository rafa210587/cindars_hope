# Da ficha ao plano de movimento

Use o script de ficha para obter porte, família, movimento, aliases, ações e proveniência. As fichas de `prototipo/evidencia/refino-13/previas/dados.js` são uma fotografia da direção de arte. Para uma divergência consulte só a referência individual indicada, o registro em `aventura-dados.js` e a seleção real em `aventura.js`. Não transforme toda entrada de catálogo em uma habilidade ativa. Alguns golpes são herdados, condicionais ou exclusivos de uma fase.

## Decisões por ID

Preencha antes de desenhar. Uma linha por ação observada é suficiente.

| Campo | O que identificar |
|---|---|
| Identidade | ID, nome, porte, referência aprovada, traços que não podem trocar de lado |
| Corpo | Número de apoios, centro de massa, articulações, apêndices e partes fixas |
| Locomoção | Patrulha, perseguição, flanco, recuo, voo, carga ou imobilidade, conforme IA |
| Ação | ID e condição real de seleção, alcance, alvo, tipo, elemento, repetição e fase |
| Instante decisivo | Impacto local, saída do projétil, pouso ou criação de área |
| Depois | Recuperação, vulnerabilidade ou retorno à postura. Identifique o evento que encerra cada estado |

Uma família de animação é uma pista. Há peixes e mímicos em `biped`. Um escudo desenhado não comprova bloqueio. Um archer com fallback de emergência continua priorizando distância. Resolva discrepâncias sem adicionar poderes. Se fizer falta uma mecânica, descreva a lacuna e preserve a regra em execução.

## Ritmo e leitura

- Para medir perseguição, capture posições em pixels de mundo e o tempo da simulação. Separe perseguição normal, bando, lentidão e interrupções. Não derive velocidade do zoom nem da taxa do monitor.
- Distância do ciclo = pixels de mundo entre dois apoios consecutivos do mesmo pé. Frequência = velocidade medida dividida por essa distância. Fase = parte fracionária da distância acumulada dividida pelo ciclo. Teste a 30 e 60 Hz com a mesma trajetória. Ao parar, assente o apoio. Teleporte e reposicionamento não devem produzir uma rajada de passos.
- Para golpes, confira a duração efetiva de `pending`, inclusive modificadores, e a diferença de unidades entre relógio do jogo em segundos e eventos visuais em milissegundos. A última pose de preparação ainda não projeta contato. Na soltura, a primeira pose de impacto deve aparecer mesmo quando o próximo golpe já está pendente.
- Um tiro sai da mão na soltura, o alvo reage quando o projétil chega. Uma investida acompanha o deslocamento que a IA resolveu. Um combo usa cada evento real. Não repita o combo completo a cada evento.
- Separe ajuste visual de balanceamento. Para mudar velocidade física, recarga ou dano, confirme o escopo do pedido e compare valores antes/depois. Para corrigir uma passada, ajuste primeiro o comprimento do ciclo e a seleção de poses.
