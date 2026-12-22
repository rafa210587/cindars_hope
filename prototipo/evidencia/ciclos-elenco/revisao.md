# Ciclos de habilidades dos 30 aliados

[Galeria](../../elenco.html?v=porte5) · [Inspeção por personagem](../elenco-campo/revisao.md) · [Dados de cada ciclo](ciclos.csv) · [Reprodução do cenário](../../testes/SIMULACOES.md#regravação-de-equipamentos-e-ciclos-por-porte)

Os dois lados usam a mesma câmera, os mesmos personagens, o mesmo porte corrigido e o mesmo instante da partida. À esquerda, o simulador recompõe os efeitos sem a proteção visual de eventos aliados. À direita, mostra a composição atual. O [histórico](../../historico/npcs/antes-porte-videos/) guarda os vídeos gravados com a estatura anterior.

## Cobertura

O batedor kobold começa com 200 PV e a próxima ação adiada para isolar uma técnica de cada vez. O aliado usa a arma original. A direção é verificada na ativação. As técnicas de suporte seguem o destinatário definido pelo jogo. O controle de último pulso leva à primeira amostra a partir dessa resolução. O trecho 5× acelera o período persistente após a animação. Uma barreira sem expiração pode permanecer no fim.

- 360 vídeos, 12 por personagem. Cada um percorre L, NE, N, NO, O, SO, S e SE.
- 2.880 ciclos, 3.808 pulsos e 109.176 pares de quadros. Conferência automática de direção, técnica, alvo, contagem de pulsos e duração.
- A inspeção visual de cada NPC cobre oito rumos em marcha, trabalho, ataque com equipamento original e um pico de efeito escolhido entre as 12 técnicas em cada direção. São 960 células de inspeção. O comparativo de equipamento usa cenário controlado sem dano.

## Sobreposições

A triagem mede alterações de cor de pelo menos 130 na soma das diferenças absolutas RGB, em regiões de 17 × 17 px. São áreas aproximadas. Texto, luz e reação ao dano também entram na medição. Os valores somam pixels alterados ao longo dos quadros.

| Região | Efeitos anteriores | Efeitos revisados |
|---|---:|---:|
| Cabeça do aliado | 275.631 | 81.641 |
| Cabeça do herói | 1.180.637 | 896.418 |
| Alvo | 3.992.245 | 2.806.060 |
| Tronco do aliado | 431.539 | 406.841 |

O ajuste da região inferior acompanha o porte em O03, O20, M03, M05, C13, C15, O06, O21 e D11. Foram regravados os 35 pares de NPC e técnica afetados. O controle sem proteção também remove proteções que já existiam, portanto a diferença total não mede isoladamente esta rodada.

Anéis e partículas ainda atravessam a cintura e os pés, especialmente em S16, O16 e E1. O efeito pode cobrir o alvo no instante do impacto. As anotações individuais registram também o contraste baixo da capa de Corvus e do Peregrino. A inspeção não equivale a assistir manualmente a cada quadro dos 390 vídeos.

A evidência é do protótipo web. A aprovação artística final continua com o autor.

## Comparação dos pontos de atenção

O [registro de 80 amostras](picos-revistos.csv) usa os picos disponíveis na passagem intermediária anterior aos ajustes dos efeitos. São os mesmos instantes, rumos e regiões após a correção. Nessa seleção, o total de pixels alterados foi de 9.950 para 1.110. A amostra privilegia casos difíceis. Ela não estima a frequência dos defeitos no jogo. A [prancha do Brumdar](comparacao.png) exemplifica as quatro linhas da inspeção final.
