# Bosque e mineração no protótipo web

## Corte e replantio

[Machado anterior, preparo e contato](../harmonia/machado.png) · [Plantio](pinha.png) · [Composição do herói, moradores e minério](../harmonia/comparativo.png)

O bosque é um ponto da fazenda. O menu e a ferramenta usam o mesmo estado das árvores. Há oito árvores alcançáveis no início. Cada uma dá quatro madeiras e rebrota em sete noites se o toco ficar. A lenha avulsa rende até quatro madeiras por dia. A primeira pinha é garantida. Depois, a chance é de 35% por pinheiro e de 10% para a semente de macieira. Usar o item em T → Muda custa três de vigor. O pinheiro cresce em sete noites e a macieira em catorze.

O teste de navegador usa E para cortar e plantar, recarrega a cópia e confere a mochila e o ouro. A captura fixa o tempo de desenho em dois momentos do corte. Entre cenários, o teste posiciona o personagem perto do alvo. O machado usa o braço do herói com 20 unidades da mão até a cabeça da ferramenta para 66 de altura de referência. A copa começa a tombar após 410 ms.

## Encosta e caverna

[Estados dos três pontos](estados.png) · [Percurso da semente 713](../picareta-713.json)

Em sete dias no navegador, as duas rochas renderam 16 pedras e o veio produziu três cobres. Cada ponto leva dois golpes. Pedra custa dois de vigor por golpe e renova em dois amanheceres. Cobre custa um e renova em três. A redução de dois para um no cobre poupou seis de vigor na primeira encomenda com minério próprio.

A oficina foi testada no navegador até o grau 2. A simulação de extração e melhorias até o grau 6 usou 448 golpes e 2.060 moedas. O teste seleciona os andares diretamente, portanto não mede deslocamento, combate ou duração de uma campanha completa.

## Cinco simulações de 28 dias

Executar `node prototipo/testes/progressao-bosque.cjs` na raiz. Os dias dependem do roteiro e da reserva de ouro. A simulação posiciona o jogador para minerar.

| Roteiro | Entrega da ferramenta | Galinheiro | Saldo final |
| --- | --- | --- | --- |
| Só galinheiro | — | Dia 10 | 1.533 |
| Regador com cobre comprado | Dia 7 | — | 1.563 |
| Regador com cobre próprio | Dia 8 | — | 1.623 |
| Galinheiro e regador com cobre próprio | Dia 8 | Dia 10 | 1.373 |
| Galinheiro e picareta de grau 2 | Dia 5 | Dia 10 | 1.493 |

Validação restrita ao protótipo web. A avaliação visual cobre as situações das capturas.
