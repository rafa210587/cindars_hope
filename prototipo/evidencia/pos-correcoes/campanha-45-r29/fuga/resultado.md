# Retirada sob pressão nos andares 95 e 100

A esquiva cobrava vigor e parava no primeiro corpo, inclusive quando havia terreno livre do outro lado. A decisão humana de movimentação e a tabela de ações permitem que a esquiva atravesse corpos. Na correção, a esquiva percorre o trajeto no piso e pousa no ponto livre mais distante dentro de seu alcance. A caminhada continua exigindo espaço físico. Chefes, minichefes, paredes e limites do piso conservam o bloqueio anterior.

Fontes do contrato: `docs/design/FABLE_DECISOES_RESPOSTAS_v1.0.md`, seção 7–8, e `docs/design/gameplay/combat/SKILL_ACTION_MOVEMENT_TABLE_DIRECTION_v1.0.md`, regras gerais e tabela de deslocamento.

## Reprodução

O Chromium abriu cópias das duas incursões. Usamos as coordenadas, o vigor e os PV registrados entre um e dois segundos antes de cada KO. No 95, a incursão 159 tinha 82 PV e 1,47 de vigor. No 100, a incursão 161 tinha 49 PV e 11,61 de vigor. Os pisos carregaram dos respectivos snapshots. Em cada um, testamos três inimigos do próprio andar em duas formações, uma no flanco e outra com dois inimigos na frente da personagem e o terceiro ao lado. Os três podiam agir. A campanha registrou onze e dez inimigos próximos, respectivamente; este ensaio isola o efeito de três corpos no mesmo caminho.

O runner verificou a continuidade do terreno para 100 px à frente e para um desvio lateral de 36 px. Os dezesseis percursos antes e os dezesseis depois acionaram W, A e Espaço pela entrada de teclado do navegador. Consideramos saída da formação quando a personagem avançou 75 px para o norte e sobreviveu. O contorno segura A por 320 ms e depois W por 1,25 s. A distância da tabela inclui a caminhada após a tentativa de esquiva.

| Andar | Formação fechada | Avanço antes | PV antes | Avanço depois | PV depois |
|---|---|---:|---:|---:|---:|
| 95 | Caminhar em frente | 10 px | 67 | 10 px | 67 |
| 95 | Contornar a pé | 153 px | 82 | 153 px | 82 |
| 95 | Esquivar em frente e seguir | 10 px | 67 | 12 px | 67 |
| 100 | Caminhar em frente | 6 px | 34 | 6 px | 34 |
| 100 | Contornar a pé | 143 px | 43 | 143 px | 43 |
| 100 | Esquivar em frente e seguir | 6 px | 39 | 196 px | 48 |

No 100, a distância da própria esquiva mudou de 3,95 para 51,3 px; custou os mesmos 6 de vigor. No 95, o vigor era insuficiente e apertar Espaço consumiu zero. O contorno a pé funcionou nas duas formações e nos dois pisos. Entre os 1.420 quadros amostrados antes e 1.438 depois, registramos zero sobreposições com corpos vivos e zero posições em terreno sólido. A regressão adicional verifica uma parede a menos de 8 px, um chefe no trajeto e uma terceira criatura ocupando o destino.

Os registros `antes.json` e `travessias.json` incluem o hash dos saves, a formação, os insumos, a posição por quadro, o custo de vigor e os PV. A suíte do protótipo passou nos 593 testes executados. O tempo desses percursos ficou fora da campanha.
