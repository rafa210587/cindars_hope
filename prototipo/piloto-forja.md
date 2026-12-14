# Forja do protagonista · estudo 06

O [laboratório](protagonista.html#arsenal) usa um catálogo isolado. ✦ identifica uma proposta de item. Nomes, bônus e regras são experimentais. Fechar ou atualizar a página reinicia as escolhas.

## Catálogo

| Grupo | Existentes | Propostas | Total |
|---|---:|---:|---:|
| Armas | 29 | 11 | 40 |
| Armaduras | 10 | 8 | 18 |
| Capas | 0 | 8 | 8 |
| Colares | 4 | 2 | 6 |
| Escudos disponíveis neste estudo | 2 | 0 | 2 |

As 40 armas incluem 6 espadas, 3 adagas, 3 machados, 4 arcos, 4 lanças, 3 martelos, 3 cajados, 3 varinhas, 4 bestas, 3 manguais e 4 maças. A pá fica entre as ferramentas. Versões de qualidade da forja e o couro da loja não aumentam a contagem. As armaduras se distribuem em 5 leves, 5 médias, 4 de placas e 4 túnicas. Cada família tem seu próprio ataque. Peças da mesma família compartilham a técnica e o esqueleto. O catálogo do jogo ainda contém outros escudos.

## Proposta de melhoria

Cada peça comporta dez pontos. O dono dos pontos é o ID do modelo no estudo. Duas cópias de um mesmo ID ainda não têm histórico independente. A troca de elemento substitui o anterior. Removê-lo devolve o custo da afinidade. Cada runa pode ser adicionada uma vez por peça. Remover uma runa devolve seu custo integral.

| Propriedade | Pontos | Efeito na arma | Efeito em equipamento defensivo |
|---|---:|---|---|
| Precisão | 1 | +3% de crítico | +3% de resistência a críticos |
| Agilidade | 2 | +12% de velocidade de ataque | +5% de recuperação de vigor |
| Sifão | 3 | Cura de 3% do dano | +6% de cura recebida |
| Eco | 4 | Rastro e réplica a 25% | +10% de absorção ao bloquear |

Fogo e veneno custam 2, gelo custa 3 e eletricidade custa 4. Só uma afinidade pode estar ativa. O piloto mostra os efeitos de apresentação. Uma réplica de Eco não produz um novo evento de dano. A combinação de exemplo em [Arsenal](protagonista.html#arsenal) usa dois reforços, fogo, agilidade e eco.

 As experiências são gratuitas e reversíveis. A cor da roupa é livre.

| Pontos ocupados | Reforço simples | Com fogo ou veneno | Pontos livres |
|---|---:|---:|---:|
| 0 | 0% | indisponível | 10 |
| 1 | 3% | indisponível | 9 |
| 2 | 6% | 0% + elemento | 8 |
| 5 | 15% | 9% + elemento | 5 |
| 8 | 24% | 18% + elemento | 2 |
| 9 | 27% | 21% + elemento | 1 |
| 10 | 30% | 24% + elemento | 0 |

O bônus é relativo ao atributo base da peça, sem multiplicação entre reforços. Exemplo de uma arma com dano base 15 em +10 puro resulta em 19,5 de dano bruto. Com oito reforços e fogo resulta em 18,6 antes do efeito. Os valores são iguais para personagens de nível 1, 50 ou 100 que usam a mesma peça. O estudo não cobra materiais, tempo ou XP.

A decisão de equilíbrio é quanto vale abrir mão de 6% de bônus bruto. Para o primeiro teste de combate, comparar +10 puro e +8 com elemento contra inimigos neutros, resistentes e vulneráveis. Medir dano efetivo, tempo para derrotar, duração de controle e consumo de recursos com armas rápidas e lentas. Modelar o dano periódico com limites de acúmulo e definir como renovar duração. Avaliar resistência com teto antes de somar várias peças.

## Escopo do estudo

- A simulação mostra dano, defesa, bloqueio e bônus sugeridos de acessórios. Os efeitos de acessórios e resistências aparecem em texto. O brilho da arma e os rastros de projétil são visuais.
- Fogo, gelo, eletricidade e veneno têm formas diferentes. A flecha é emitida da pose de soltura. O GIF de flechas usa câmera lenta.
- Os movimentos em piloto-tecnicas.js usam poses por família. A espada e o arco mantêm trilhas específicas no resolvedor corporal. O ataque de besta tem 44 quadros com recarga. As ações de vida diária, deslocamento, guarda e esquiva compartilham poses. A referência agora mostra o Piloto 5.
- O laboratório não aplica atributos à simulação real. O alcance e a duração de cada golpe precisam de validação no combate antes da migração.
- A campanha do navegador usa moedas e persiste as melhorias por modelo. Persistência por exemplar e consumo de materiais ficam fora desta versão.

## Reprodução

Na pasta prototipo, executar node testes/piloto-catalogo.cjs e node testes/piloto-portatil.cjs. Com o protótipo servido em 127.0.0.1 na porta 8785, executar node testes/piloto-protagonista.cjs e node testes/piloto-protagonista.cjs --forja. Para as prévias, executar aseprite -b --script testes/piloto-forja.lua.

Para validar os custos e movimentos, usar node testes/piloto-catalogo.cjs e node testes/piloto-protagonista.cjs --arsenal. Para exportar as quatro prévias, usar aseprite -b --script testes/piloto-arsenal.lua.

## Empunhaduras e brilho no Piloto 6

O catálogo visual classifica a espada de pedra negra como grande, os três machados como grandes e cada entrada de adaga como um par. São escolhas do laboratório. O jogo do navegador agora usa essas regras. Veja [Equipamento e forja](LEIA-ME.md#equipamento-e-forja-no-navegador). A troca para uma peça que ocupa as duas mãos retira o escudo. A espada de uma mão e o mangual continuam compatíveis com escudo.

O nível visual considera o total consumido na forja. +0 não acrescenta efeito. Em +1 e +2 há uma centelha breve por pulso. Em +3 e +4 há duas com halo suave. De +5 a +9 o número cresce de três até sete. As partículas deixam amostras de brilho por até 145 ms. Em +10 há nove, com cintilação em cruz. O brilho de nível acompanha a cor da afinidade, quando houver. Os atalhos de nível preservam encantamentos e ficam indisponíveis se o valor desejado for menor que a soma das propriedades.

Para repetir a validação, executar node testes/piloto-empunhadura.cjs e node testes/piloto-protagonista.cjs --maos. Exportar os comparativos com aseprite -b --script testes/piloto-maos.lua na pasta prototipo.
