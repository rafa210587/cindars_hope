# Críticos na campanha de Vaalara

[Spec de estilos](../../.specs/a_implementar/spec_prototipo_estilos_combate_v1.md) · [Campanhas por semente](criticos-builds.csv) · [Rodada anterior com os chefes reforçados](desafio-chefes.md)

## Resultados

Cada célula mostra **chegadas ao andar 100 / vitórias na Fonte** em 15 tentativas. Travessão indica uma combinação fora do ensaio. São 300 tentativas com as mesmas 15 sementes, sem forçar XP. As 62 vitórias ocorreram nos níveis 77 e 78.

| Estilo | Loja | Loja e forja | Forja, esquiva e Cura Menor cedo |
|---|---|---|---|
| Força | 14 / 2 | 13 / 12 | — |
| Arco | 11 / 1 | 12 / 0 | 12 / 3 |
| Magia | 9 / 8 | 9 / 4 | — |
| Agilidade | 9 / 3 | 12 / 3 | — |
| Espada híbrida | 0 / 0 | — | — |
| Arco híbrido | 7 / 0 | — | — |
| Magia híbrida | 5 / 1 | — | — |
| Espada híbrida vital | 1 / 0 | 9 / 0 | 14 / 6 |
| Arco híbrido vital | 10 / 2 | 11 / 2 | 12 / 6 |
| Magia híbrida vital | 9 / 3 | 8 / 6 | — |

Na rodada padrão sem forja, a espada ágil passou de 0 para 3 vitórias em relação à rodada Desafio anterior. Força passou de 7 para 2, arco de 2 para 1 e magia de 5 para 8. Mais rolagens de crítico alteram a sequência de encontros. Os resultados são sensíveis às sementes e à estratégia. Com forja, a espada de Força liderou, enquanto o arco puro perdeu todas as tentativas. As três híbridas vitais alcançaram 6 vitórias cada com seus melhores planos testados, usando a terceira coluna para espada e arco e a segunda para magia. Não generalizar esses resultados para estilos sem forja.

## Decisões

As quatro distribuições originais mantêm a estratégia de loja de desafio-chefes. Força, Arco e Magia investem dois pontos no atributo ofensivo para cada ponto em Constituição. Agilidade distribui três em Destreza, dois em Constituição e um em Força por ciclo, com preferência por esquiva.

As híbridas gastam um quarto dos pontos em Constituição. Na espada, os seis oitavos restantes são três de Destreza, dois de Fôlego e um de Força. No arco, quatro de Destreza e dois de Fôlego. Na magia, partes iguais de Inteligência, Vontade e Destreza. As variantes vitais reservam dois pontos em seis para Constituição. Nos demais quatro pontos, espada usa dois de Destreza, um de Força e um de Fôlego. Arco usa três de Destreza e um de Fôlego. Magia usa dois de Inteligência, um de Destreza e um de Vontade.

Forja compra Precisão na arma melhorada. As físicas também compram Sifão, que cura por dano causado. O restante dos dez pontos vai para reforços. A compra preserva 400 moedas e cobra o preço normal da campanha. A última coluna combina a preferência por esquiva e o uso deliberado de Cura Menor abaixo de 85% de vida, quando não há inimigos visíveis a menos de 150 unidades. Não há ganho de recursos por abate.

O controlador observa avisos e solturas, tem reação de 200 a 400 ms e pode perder um aviso com probabilidade de 6%. O percurso simplifica compras, aproximação e viagens. O orçamento de descansos é de um por andar mais dois por chefe, acumuláveis. A morte encerra a tentativa. O CSV registra os atributos finais, os gastos, os recuos e os KOs. A arma final pode estar vazia por perda em combate. Os tempos dos andares finais incluem combate ativo apenas nos encontros superados. Não extrapolar a taxa de vitória para jogadores reais. Alterar equipamento e tática ao mesmo tempo impede atribuir todo ganho ao crítico.

## Reprodução

Na raiz do projeto, substituir 192 pela semente desejada. Usar C, D e M para espada, arco e magia. Usar loja, agil, critico ou critico-vital para a distribuição. As campanhas crit1 e critVital correspondem à primeira coluna, critForja à segunda e critDuel e critBow à terceira.

```
node prototipo/testes/campanha-builds.cjs C 192 loja trilha humano
node prototipo/testes/campanha-builds.cjs C 192 agil trilha humano esquivar
node prototipo/testes/campanha-builds.cjs M 192 critico trilha humano
node prototipo/testes/campanha-builds.cjs D 192 critico-vital trilha humano forjar
node prototipo/testes/campanha-builds.cjs C 192 critico-vital trilha humano forjar esquivar curar-cedo
```
