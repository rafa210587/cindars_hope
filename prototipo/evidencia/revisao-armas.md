# Armas e golpes no navegador

A revisão encontrou espadas, machados e adagas com o mesmo corte de luz e a pose de espada aplicada também a lanças, martelos, pás e varinhas. Os sprites de ataque originais têm a arma incorporada no próprio quadro. Para as armas corpo a corpo e de foco, o protótipo usa as mãos das poses do personagem e sobrepõe a arma equipada no ponto de empunhadura de cada quadro. O arco conserva sua sequência direcional de disparo.

| Família | Itens | Leitura durante a ação |
|---|---:|---|
| Espada | 6 | Corte lateral com passagem da lâmina e borda marcada pelo metal. |
| Machado | 3 | Cabeça assimétrica, levantamento antes do corte e rotação ampla. |
| Adaga | 3 | Estocada curta, recolhimento rápido e ponta estreita. |
| Lança | 4 | Haste comprida, avanço da empunhadura e estocada em linha. |
| Martelo | 3 | Cabeça maciça, antecipação longa e fragmentos no fim da queda. |
| Pá | 1 | Lâmina larga, golpe oblíquo e poeira no contato. |
| Arco | 4 | Flecha com ponta, haste e penas a partir da direção do arqueiro. |
| Cajado | 3 | Empunhadura longa, cabeça ornamentada e descarga espessa. |
| Varinha | 3 | Gesto curto de punho e descarga fina. Cor e ponta distinguem fogo e gelo. |

O último uso de uma arma íntegra ainda mostra aquela arma. O golpe seguinte à quebra mostra a mão vazia. O número de dano da arma surge no contato visual; a transação de vida do domínio continua ocorrendo ao executar a ação.

Os 362 registros de ações inimigas passaram pelo renderizador. Os nomes técnicos e os registros com nomes próprios são classificados em 23 movimentos, com alternativas pelo tipo do catálogo. Chicote, projétil, mordida, carga, salto, grito, sopro e combos têm trajetórias diferentes. Ritmo de recuperação acompanha o dado da ação. A cobertura dos registros inclui ataques disponíveis no catálogo e ataques atualmente equipados pelas criaturas.

**Validação.** O teste de arsenal percorre as 30 armas em oito direções, com gesto leve e pesado, e dispara 90 ações pelo domínio real, incluindo segurar e soltar. Há teste da última carga de durabilidade e teste de soltura das 362 ações. As capturas de Chromium comparam nove armas representativas e cinco movimentos executados por inimigos, em condições controladas. Uma inspeção artística individual dos 362 registros permanece pendente.

[Animações das nove famílias](armas-antes-depois.webp) · [Quadros de contato](contato-armas.webp) · [Cinco ações de inimigos](golpes-inimigos-antes-depois.webp)

## Porte e troca de mão

A arma longa acompanha as costas e as menores acompanham a cintura. No saque da espada e da adaga, a bainha fica presa ao personagem enquanto o punho percorre o trajeto até a mão. A recuperação termina na mesma fixação. O golpe da secundária deixa a arma principal guardada. Um ataque após a quebra mostra o punho, com o equipamento danificado ainda preso ao corpo, até o jogador retirá-lo.

O [clipe vertical de porte durante a partida](porte-armas-runtime.webp) veio de uma cópia de jogo no Chromium, no mapa de caverna, com oito direções por teclado. Foram capturadas tanto a marcha quanto a parada em cada direção, o ataque pesado de espada, a habilidade da adaga secundária, o ataque após a quebra e a ausência das duas armas em uma cópia de teste sem equipamento. Testes de pose verificam a continuidade da arma nas extremidades do saque e do retorno e na soltura das cargas de espada e arco.
