# Guarda frontal e custo de defesa

A guarda antiga durava dois segundos após um toque. Um golpe pelas costas podia ativar bloqueio perfeito e a recompensa de Kanthor. Segurar Shift ou o botão Guarda agora sustenta a defesa frontal, reduz o passo a 45% e consome 18 de vigor por segundo. Soltar, cancelar o toque, abrir um menu durante a defesa ou esgotar o vigor baixa a guarda. A lista de golpes oferece também uma ativação temporizada de até dois segundos. [Combate e custo de defesa](../../../../../docs/design/gameplay/combat/COMBAT_CORE_DIRECTION.md) · [Origem da defesa frontal](../../../../../docs/design/gameplay/player/PLAYER_SKILL_TREES_DIRECTION.md)

O golpe normal defendido também custa vigor segundo o dano já mitigado pela armadura. Usei os multiplicadores 0,9 para comuns, 1,2 para elites e 1,5 para chefes, dentro dos intervalos de design. A armadura, a estabilidade da guarda e os vitais máximos influenciam o custo. Uma defesa frontal nos primeiros 150 ms continua podendo negar o golpe. O impacto que chega pelas costas conserva seu dano e deixa de mostrar o efeito de escudo. [Fórmula de impacto](../../../../../docs/design/gameplay/player/PLAYER_DERIVED_ATTRIBUTES_DIRECTION.md)

| Controle no andar 80 | Sem guarda | Guarda normal | Guarda perfeita |
|---|---:|---:|---:|
| Emboscador abissal de frente | 7 PV | 4 PV | 0 PV |
| Mesmo golpe pelas costas | 7 PV | 7 PV | 7 PV |
| Projétil frontal de controle | 14 PV | 7 PV | 0 PV |
| Mesmo projétil pelas costas | 14 PV | 14 PV | 14 PV |

Os 12 controles usaram cópias do checkpoint da R18. O primeiro inimigo foi isolado em sua posição, esperou-se a preparação da garra que ele já usava no andar e variou-se a orientação e o instante da defesa. O projétil é uma sonda de direção com trajetória fixada. Antes da correção, ambos os ataques pelas costas sofriam a mesma redução dos frontais. [Antes](antes.json) · [Depois](depois.json) · [Repetição no Chromium](chromium.json)

No navegador, o teste também manteve Shift ou o dedo no botão por mais de dois segundos em 1024 × 720, 412 × 850 e 850 × 412. O personagem equipado passou de 0,96 para 0,432 de velocidade relativa. Todos os controles baixaram a guarda ao soltar, e os cancelamentos por menu ou interrupção do toque também funcionaram. A recarga do save não restaura uma tecla pressionada. [Entradas e leituras em três telas](controles.json)
