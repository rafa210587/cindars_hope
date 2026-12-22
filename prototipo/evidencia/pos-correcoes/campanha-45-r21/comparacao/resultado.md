# Espada, arco e magia contra o mesmo Furnace Warden

O personagem derrotou o elite em **24 de 24 duelos**. O arco precisou de dois disparos. A espada precisou de dois cortes e de cerca de um segundo para alcançar o alvo. Depois do primeiro acerto, ambos levaram praticamente o mesmo tempo. Com cajado, a escolha da segunda magia mudou o resultado de forma expressiva.

## Encontro e controles

O mesmo save orgânico da R21 abriu todas as cópias. A entrada do andar 46 colocou o personagem a 197,38 px do mesmo Furnace Warden de elite, identificador `115-46-e46`, com 114/114 PV. O bando ao redor permaneceu ativo. Mundo 1492271417, semente da incursão 115, nível do herói 64, ouro 37.148, 25 flechas e 12 poções. O herói entrou com vida cheia em todos os duelos.

Na fazenda, o piloto despachou uma Cinza de sombra pelo caixote para abrir espaço na mochila e guardou o escudo antes de produzir a cópia comum. Cada preparação equipou pela interface uma arma já possuída. As armaduras, joias, talentos, provisões e a posição inicial eram iguais. O Espinho de Gelo também já estava aprendido e foi preparado pelo painel do personagem. [Preparação](preparacao.json) · [Cópia comum](preparo-comum.json) · [Piloto](../../../../testes/comparar-armas-r21.cjs)

Cada linha resume três cópias independentes com a mesma semente. Na primeira série, o piloto selecionou o alvo logo após entrar. Na segunda, aguardou acabar a proteção de entrada de dois segundos antes de selecioná-lo. O cronômetro começa nesse comando, incluindo a aproximação da espada. “Primeiro acerto” é o primeiro desconto observado nos PV do alvo. Zero indica que o desconto ocorreu no mesmo ciclo do comando. A coluna de vida mede os PV perdidos a partir do comando. [Medições dos 24 duelos](medidas.json)

| Momento do comando | Equipamento e ações | Comando → primeiro acerto | Primeiro acerto → vitória | Comando → vitória | PV perdidos |
|---|---|---:|---:|---:|---:|
| Na entrada | Espada de aço, 2 cortes leves | 1,05–1,06 s | 0,43–0,45 s | 1,48–1,51 s | 0 |
| Na entrada | Arco meteórico, 2 disparos leves | 0 s | 0,45–0,46 s | 0,45–0,46 s | 0 |
| Na entrada | Cajado, 5 Fagulhas | 0 s | 12,12–12,46 s | 12,12–12,46 s | 33–35 |
| Na entrada | Cajado, 2 Fagulhas e 3 Espinhos | 0 s | 3,00–3,15 s | 3,00–3,15 s | 6 |
| Após a proteção | Espada de aço, 2 cortes leves | 1,05–1,06 s | 0,44–0,45 s | 1,50 s | 2–3 |
| Após a proteção | Arco meteórico, 2 disparos leves | 0 s | 0,45–0,46 s | 0,45–0,46 s | 1 |
| Após a proteção | Cajado, 5 Fagulhas | 0 s | 12,32–12,60 s | 12,32–12,60 s | 42–46 |
| Após a proteção | Cajado, 2 Fagulhas e 3 Espinhos | 0 s | 3,00–3,01 s | 3,00–3,01 s | 13 |

Em uma repetição com arco após a proteção, um inimigo atingiu o personagem antes da ordem. O personagem recebeu o comando com 99 PV, a 197,64 px, e terminou com 98 PV. As coordenadas de entrada haviam sido as mesmas nas 24 cópias. [Espada](sem-graca-espada-1.json) · [Arco](sem-graca-arco-1.json) · [Fagulha](sem-graca-magia-1.json) · [Fagulha e Espinho](sem-graca-gelo-1.json)

## Custo por vitória

| Ações | Vigor bruto gasto | Mana bruta gasta | Recursos consumidos |
|---|---:|---:|---|
| 2 cortes | 16 | 0 | 2 de integridade da espada |
| 2 disparos | 14 | 0 | 2 de integridade do arco e 2 flechas de madeira |
| 5 Fagulhas | 0 | 55 | Sem desgaste do cajado |
| 2 Fagulhas e 3 Espinhos | 0 | 88 | Sem desgaste do cajado |

Cada vitória rendeu 42 XP. O personagem terminou todos os duelos sem usar poção nem pagar reparo. As duas flechas correspondem a 4 moedas ao preço observado de 20 por pacote de dez. A regeneração durante as cinco Fagulhas reduziu o gasto líquido de mana para cerca de 25–27. No duelo mais curto com dois feitiços, o gasto líquido foi de cerca de 81. [Compras observadas na campanha](../../campanha-45-r20/resumo-financeiro.json)

## O que o encontro permite concluir

A vida perdida veio da exposição ao bando e aos efeitos ativos no andar. O próprio elite não registrou nenhum impacto direto no personagem durante esses duelos. A diferença de quase dez segundos entre as rotações de magia deu aos demais atacantes tempo para agir. A Nova estava equipada na primeira rotação, mas seu alcance de 96 px não atingia o elite estacionário. A segunda rotação aproveitou os intervalos da Fagulha para lançar o Espinho a distância.

O Furnace Warden tem vulnerabilidade específica ao óleo de choque. O teste não identificou bônus intrínseco de fogo ou gelo contra ele. O cadastro do Espinho de Gelo usa o elemento ofensivo arcano. Os resultados dependem do personagem real, nível 64 no andar 46, com talentos e armas de estágios diferentes. A velocidade de vitória mede esse encontro e essa preparação. Ainda falta medir combates com equipamento equivalente, outro nível relativo e inimigos que fechem a distância.
