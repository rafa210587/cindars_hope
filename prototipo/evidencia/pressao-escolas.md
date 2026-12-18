# Pressão em encontros ativos

Simulação de laboratório no protótipo com node prototipo/testes/pressao-escolas.cjs. Herói e criaturas no mesmo nível. Vida, espécie e IA de criaturas geradas no mundo 713. O encontro usa arena plana. Cada variação altera distância inicial, amostra de espécies ou afixos e semente de combate. Grupos sintéticos de três comuns do andar. As espécies podem se repetir. Chefes conservam ações e fases, sem geometria da sala original.

Espada, arco e cajado com prioridade de técnicas a cada 0,8 s e ataques leves nos intervalos livres. Sem esquiva, poções, reposicionamento voluntário ou companheiro. Equipamento concedido, prática adiantada e compras pelo grimório. 25% dos pontos em Constituição, 15% em Fôlego ou Vontade, demais em Destreza ou Inteligência, com arredondamento para baixo nas parcelas secundárias. Início com duas técnicas I. Demais andares com quatro III. Em cada par de ensaios o modo base deixa as novas escolhas em branco. O modo avançado alterna as três especializações da árvore e os dois ramos de evolução ao longo das 20 sementes de cada arma.

As linhas sem pressão retiram o bônus de PV e dano do encontro gerado. As demais mantêm o ajuste de produção. Sem ajuste em chefes ou primeiros andares. Elite aqui é um inimigo comum com afixo. Nível 10 usa Avanço de Aço, Presa de Tandra ou Maré da Fonte na abertura. Nos outros níveis, a rotação inclui Arrancada para o Duelista, marca para o Caçador e gelo para o Mago Glacial. As rotações são iguais entre cada par de controles.

Por linha, 60 lutas de até 45 s. Tempo mediano apenas nas vitórias. Dano recebido bruto por etapa, limitado pela vida antes do golpe fatal. Ataque indica quantas lutas tiveram ao menos uma ação liberada pela composição inicial. Não equivale a um acerto. Mortes e estouros de tempo aparecem separados.

| Andar | Encontro | Escolhas | Vida inimiga | Vitórias | Mortes | Limite | Segundos | Dano recebido | Ataque |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| 10 | comum | base | 46.0 | 60 | 0 | 0 | 1.8 | 1.0 | 52 |
| 10 | trio | base | 138.0 | 47 | 13 | 0 | 6.0 | 87.0 | 58 |
| 10 | elite | base | 56.0 | 60 | 0 | 0 | 2.1 | 1.0 | 59 |
| 10 | chefe | base | 185.0 | 0 | 60 | 0 | — | 110.0 | 60 |
| 50 | comum | base | 158.0 | 60 | 0 | 0 | 1.3 | 7.0 | 50 |
| 50 | comum | avançado | 158.0 | 60 | 0 | 0 | 1.2 | 7.0 | 48 |
| 50 | comum | base • sem pressão | 136.0 | 60 | 0 | 0 | 1.2 | 5.0 | 36 |
| 50 | comum | avançado • sem pressão | 136.0 | 60 | 0 | 0 | 1.2 | 5.0 | 34 |
| 50 | trio | base | 478.5 | 57 | 3 | 0 | 2.8 | 49.5 | 48 |
| 50 | trio | avançado | 478.5 | 59 | 1 | 0 | 2.8 | 48.0 | 48 |
| 50 | trio | base • sem pressão | 412.5 | 60 | 0 | 0 | 2.8 | 38.0 | 47 |
| 50 | trio | avançado • sem pressão | 412.5 | 60 | 0 | 0 | 2.8 | 36.5 | 46 |
| 50 | elite | base | 199.5 | 60 | 0 | 0 | 2.0 | 16.0 | 59 |
| 50 | elite | avançado | 199.5 | 60 | 0 | 0 | 2.0 | 16.0 | 54 |
| 50 | elite | base • sem pressão | 172.0 | 60 | 0 | 0 | 2.0 | 15.0 | 52 |
| 50 | elite | avançado • sem pressão | 172.0 | 60 | 0 | 0 | 1.7 | 15.0 | 52 |
| 50 | chefe | base | 909.0 | 11 | 49 | 0 | 10.0 | 160.0 | 60 |
| 50 | chefe | avançado | 909.0 | 22 | 38 | 0 | 16.4 | 160.0 | 60 |
| 90 | comum | base | 279.0 | 59 | 1 | 0 | 2.3 | 30.0 | 60 |
| 90 | comum | avançado | 279.0 | 60 | 0 | 0 | 2.0 | 29.0 | 51 |
| 90 | comum | base • sem pressão | 258.0 | 59 | 1 | 0 | 2.1 | 29.0 | 60 |
| 90 | comum | avançado • sem pressão | 258.0 | 60 | 0 | 0 | 2.0 | 27.0 | 50 |
| 90 | trio | base | 837.0 | 50 | 10 | 0 | 4.3 | 113.0 | 60 |
| 90 | trio | avançado | 837.0 | 52 | 8 | 0 | 3.5 | 81.0 | 60 |
| 90 | trio | base • sem pressão | 774.0 | 53 | 7 | 0 | 4.2 | 96.0 | 60 |
| 90 | trio | avançado • sem pressão | 774.0 | 55 | 5 | 0 | 3.1 | 68.0 | 60 |
| 90 | elite | base | 349.0 | 57 | 3 | 0 | 2.9 | 42.0 | 60 |
| 90 | elite | avançado | 349.0 | 57 | 3 | 0 | 2.8 | 39.0 | 52 |
| 90 | elite | base • sem pressão | 323.0 | 57 | 3 | 0 | 2.8 | 41.0 | 60 |
| 90 | elite | avançado • sem pressão | 323.0 | 57 | 3 | 0 | 2.8 | 38.0 | 52 |
| 90 | chefe | base | 1632.0 | 27 | 33 | 0 | 8.4 | 210.0 | 60 |
| 90 | chefe | avançado | 1632.0 | 32 | 28 | 0 | 6.4 | 175.0 | 60 |

Total de 1920 confrontos. As mortes deste herói estacionário representam exposição deliberada a ataques anunciados. Não indicam a chance de vitória de um jogador em campanha.
