# Grimório de Vaalara — combate, prática e aparições

Revisão de design do protótipo em 17/12/2026. As mudanças abaixo são propostas para teste. Nenhuma regra de campanha foi alterada.

## Onde os pontos perdem valor

O catálogo tem cinco árvores de 24 nós, com 75 ativas e 45 passivas. Cada patente custa um ponto. As fileiras exigem 0, 1, 2, 4, 7, 10 e 13 pontos investidos na árvore, além das dependências. Há quatro atalhos e só uma suprema equipada. Ver [catálogo](../grimorio-dados.js) e [compra, perfil e impacto](../grimorio.js).

| Árvore | Evidência | Primeiro ajuste a testar |
|---|---|---|
| Magia | M16 Passagem de Cinza I e II deslocaram 89 unidades na arena, por 12 de mana e 7 s de recarga. O passo solicitado é 91 nas duas. | Manter o destino previsível e reduzir a recarga da II para 5 s. |
| Sobrevivência | S01 e S15 ativam a mesma revelação por 9/14 s. S15 custa 12 de vigor contra 6 e recarrega em 7 s contra 2. O raio do pulso inicial difere. | Dar ao Facho de Resgate uma função de retirada. Mostrar a direção da saída durante a revelação e destacar armadilhas no trajeto. |
| Corpo a corpo | C03 II absorve 42 por 7 de vigor a cada 3 s. C23 II absorve 54 por 15 a cada 10 s. A barreira maior prevalece. | Preservar a vantagem contra golpe único e fazer a Muralha proteger também o aliado próximo. Testar solo com resistência a interrupção enquanto a barreira durar. |
| À distância | D08 II e D21 II usam uma flecha, a mesma linha e limite de três alvos. Contra uma presa deram 38 e 57 por 6 e 13 de vigor, com 4 e 10 s de recarga. | Testar Flecha Solar atravessando uma defesa parcial de presa marcada. Medir contra alvo blindado antes de subir dano geral. |
| Ofício | O01 II reparou 39 e concedeu 39 de barreira por 6 de vigor e um kit. O10 II entregou 48 e 48 por 10 sem kit. O10 pode ser ativada mesmo com arma intacta. | Manter o uso defensivo da Bigorna e dar ao kit a vantagem no reparo por uso. Medir estoque consumido por expedição. |

### Mana que volta mais de uma vez

Na [arena](../testes/grimorio-arena.cjs), usar setup(id,2,0,50), mundo 713, cajado de aprendiz, três morcegos de 10 mil PV sobrepostos a 106 unidades, molhados até t=5. Começar com 40 de mana, mirar em bat, usar o primeiro atalho e avançar 30 passos de 0,1 s. Repetir com M19 e M22 em II, sem outros talentos. Os controles recuperaram 6 de mana naturalmente.

| Técnica | Após gasto | Após 3 s sem passivas | Após 3 s com ambas | Devolução pelas passivas |
|---|---:|---:|---:|---:|
| Rajada Gélida | 32 | 38 | 50 | 12 |
| Corrente Relâmpago | 30 | 36 | 48 | 12 |
| Tempestade de Senya | 28 | 34 | 54 | 20 |

M22 já limita o crédito a uma vez por conjuração. M19 paga por vítima e por pulso enquanto o alvo continua molhado. É um cenário favorável com preparo prévio. O custo de preparar a água fica fora da tabela. Testar M19 uma vez por alvo por conjuração e limitar a soma das duas devoluções a 75% da mana efetivamente gasta, arredondando para baixo. Comparar lutas inteiras com 1, 3 e 6 inimigos, incluindo o custo de molhar, antes de fixar esse teto.

Os demais pares foram medidos na mesma arena com um morcego seco e equipamento padrão de cada árvore, na direção direita. Valores imediatos para defesa e movimento, 3 s para os tiros. São casos de teste, sem estimativa de dano médio da campanha.

## Prática por habilidade

Para as 70 ativas comuns, 40 usos válidos liberam a compra de II. Aos 100 acumulados, conceder a assinatura visual de domínio, sem exigir outro ponto. Para supremas frequentes, usar 40 e 100 acumulados para II e III. Sopro de Telisandra e Forja Viva de Thoren merecem uma curva própria de 3 e 8 usos em expedições ou dias distintos. Manter passivas por pontos. Liberar a primeira patente de cada técnica pelas regras atuais.

| Tipo | Até II | De II a III ou domínio | Tempo acumulado ilustrativo |
|---|---:|---:|---|
| Comum, 4 usos úteis por luta | 40 | +60 | 10 e 25 lutas |
| Suprema, 1 uso por luta | 40 | +60 | 40 e 100 lutas |
| Restrita por expedição ou dia | 3 | +5 | 3 e 8 expedições ou dias |

Essas frequências são hipóteses. Se a suprema for obtida tarde, testar 10 e 25 antes de exigir 100 lutas. Uma magia com recarga de 45 s precisa de pelo menos 74 min e 15 s entre o primeiro e o centésimo uso. Para Eco de Anya e Ruptura de Senya, [magias preparadas](../aventura.js) sem compra individual de patentes, testar 10 e 25 usos para evolução visual.

| Nível do herói | 1 | 5 | 10 | 25 | 50 | 75 | 100 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Pontos acumulados só por nível desde o início | 0 | 2 | 5 | 12 | 25 | 37 | 50 |

Excluir bônus de história dessa projeção. A primeira suprema exige ao menos 14 pontos incluindo a compra, ou nível 28 só por progressão. Preservar a possibilidade de chegar lá por diversidade de treinos sem repetir uma técnica 40 vezes. Registrar em campanha o nível e o número de encontros entre desbloqueio e domínio.

Contar uma vez por ativação do herói que acertou, restaurou vida, absorveu dano, evitou ameaça com deslocamento ou realizou trabalho útil. Uma chuva inteira vale um uso. Ignorar prévia, companheiros, cancelamentos e disparos no vazio. Para efeitos retardados, salvar se a ativação já recebeu crédito. Preservar prática por ID no reajuste de pontos e patentes adquiridas nos saves antigos. Mostrar “32/40 usos · falta 1 ponto” e indicar o que conta. Verificar limites 39/40 e 99/100, salvamento entre pulsos e retorno de expedição.

## Aparições no auge

A divindade aparece inteira já na patente máxima, inclusive II. Aos 100 usos muda o acabamento do efeito. A primeira peça a validar é Tempestade de Senya. Um relâmpago recorta o perfil e o braço de Senya atrás do herói, a mão se fecha no primeiro trovão e a figura desaparece antes do segundo. Os raios seguintes mantêm o círculo de impacto legível. Para Ruptura de Senya, repetir o gesto em brasa. Em Eco de Anya, duas mãos translúcidas se juntam em torno do ferido e se desfazem em ondas de água.

Começar com altura de 2,5 heróis, 18–25% de opacidade e duração de 0,65 s, sem pausar a luta. Preservar o chão, a mira, os avisos inimigos e a silhueta do jogador. Uma aparição por conjuração, com opção de reduzir clarões. Conferir na câmera jogável e no visor antes de produzir o lote. Confirmar iconografia com as referências aprovadas.

| Nome no catálogo | Ativas candidatas | Gesto proposto |
|---|---|---|
| Kaand | C08, C20 | Punho descendo com o impacto |
| Kanthor | C23, C24 | Escudo que se fecha à frente da dupla |
| Tandra | D01, S08 | Mão traçando a marca da presa |
| Nyx | D18, S11 | Véu que encobre brevemente a figura |
| Alihana | D24 | Arco acompanhando as três luas |
| Anya | M15, S21, Eco de Anya | Mãos em concha |
| Senya | M18, Ruptura de Senya | Mão que comprime raio ou brasa |
| Telisandra | S24 | Braços amparando o herói |
| Thandra | O05 | Palma aberta espalhando orvalho |
| Thoren | O10, O23, O24 | Martelo tocando a bigorna |

## Sinergia entre os quatro atalhos

Equipar o par revela o combo na ficha. Executar as duas ações na ordem indicada ativa o efeito. Sem bônus permanente por ocupar espaços. Preservar as reações elementais existentes, o vínculo de companheiro e a restrição de uma suprema.

- **Vórtice Arcano → Tempestade de Senya**. Se o vórtice puxar uma criatura, o primeiro raio em até 3 s a mantém no círculo por 0,6 s. Respeitar imunidade a controle. Água já aumenta o dano em 32%.
- **Presa de Tandra → Flecha Solar**. Acertar a presa marcada faz o tiro ignorar parte da defesa dela. Não acumular com a perfuração já obtida por distância ou abertura do chefe.
- **Muralha de Kanthor → Ruptura de Kaand**. Absorver um golpe prepara a próxima ruptura por 3 s. Só o primeiro impacto ganha dano de postura. O jogador escolhe quando contra-atacar.

Consumir o preparo uma vez, limpar ao trocar o par ou sair do andar e mostrar a ação disponível no atalho. Comparar cada dupla com os mesmos quatro atalhos em ordem inversa e com apenas uma peça equipada.

## Cobertura

47 testes passaram com `node --test prototipo/testes/grimorio.test.cjs prototipo/testes/confluencia-r15.test.cjs prototipo/testes/grimorio-animacao.test.cjs`. A amostra cobre o protótipo JavaScript. Faltam playtest da curva, validação visual das propostas, avaliação de campanha completa e comparação com Unity.
