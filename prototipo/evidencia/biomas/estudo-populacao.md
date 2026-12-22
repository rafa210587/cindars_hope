# População da caverna ampliada

Estudo de balanceamento do protótipo de navegador. As metas são hipóteses para a próxima rodada jogável. O [levantamento por andar](populacao-101-andares.csv) traz o piso disponível, o percurso, a população atual e a recomendação para cada um dos 101 andares.

As colunas de população atual abaixo descrevem a versão anterior à implementação. A [validação da curva e das recompensas](validacao-populacao-recompensas.md) registra os resultados após a mudança.

## O que foi medido

O [estudo reproduzível](../../ferramentas/caverna/estudar-populacao.cjs) materializa a primeira visita nas sementes 1 a 24 de cada andar, com o gerador da campanha, a escala física 2× e os obstáculos presentes. Foram 2.424 plantas. O piso é uma estimativa em pixels físicos quadrados a partir dos centros de células onde cabem os pés do jogador. O percurso segue a navegação do jogo entre os dois patamares.

Para estimar o risco do percurso, em cada segmento contamos criaturas vivas e liberadas com linha de visão até seu ponto médio e distância inferior a 256 pixels físicos, os mesmos critérios espaciais da ativação normal da IA. Os percentuais são ponderados pelo comprimento de cada segmento. Uma criatura vista em vários segmentos conta uma vez no total de indivíduos da rota. A coluna de quatro ou mais sinaliza onde há mais candidatos do que os três que a IA atualiza por vez. A simulação considera as posições iniciais. Perseguição, mortes, invocações, acordos entre facções e desvios para minerar podem mudar a exposição durante a partida.

## Como usar as metas

Cada total inclui os chefes previstos para o andar. No 101, inclui dois guardiões inicialmente selados. Invocações posteriores ficam fora do total inicial. As colunas P10 e P90 do CSV delimitam os 80% centrais das metas calculadas entre as 24 sementes daquele andar.

1. Interpolar a meta com a profundidade dentro de cada faixa. Pedra parte de 16 e chega a 21. Floresta, 21 a 25. Gelo, 20 a 25. Fogo, 24 a 29. Ruínas, 26 a 31. Abismo, 22 a 26. Núcleo, 28 a 34. Portão e Arquivo têm bases próprias de 19 e 16.
2. Para cada planta, dividir a área caminhável e o comprimento da rota pelas respectivas medianas do bioma. Multiplicar a meta por **0,65 × área relativa + 0,35 × rota relativa**, limitado ao intervalo de 0,85 a 1,15. Isso dá mais espaço à variação por semente e evita que um corredor comprido, sozinho, infle a população.
3. Arredondar. Nos andares 1 a 99 que têm chefe, reduzir três vagas do total. Nos dois finais, a reserva para o combate principal já está incluída na base. Os pesos e a reserva de três vagas são escolhas de design.

## Onde aumentar o desafio

- **Pedra e Floresta.** Começar com embates de duas criaturas, depois misturar uma terceira com função complementar. Reservar as maiores colônias para ramais com minério ou baú.
- **Gelo.** O piso útil mediano é o maior da caverna. Aumentar a chance de um encontro visível no acesso ao lago e preservar espaço para escapar pela margem. Encher todas as câmaras elevaria sobretudo o tempo de limpeza.
- **Fogo e Abismo.** Controlar quantas criaturas enxergam a mesma passagem. Colocar parte do grupo além da curva ou em outro patamar. Combinar um inimigo que pressiona de perto com outro que força deslocamento produz uma decisão mesmo com dois ativos.
- **Ruínas e Núcleo.** Distribuir a população maior entre pátios ou braços distintos. Um jogador que se desvia para um recurso valioso pode assumir outro encontro sem arrastar todos até a escada.
- **Portão e Arquivo.** Manter livre a aproximação inicial ao chefe. No Portão, a mediana atual já chega a quatro ou mais candidatos à ativação em 45% do percurso. No Arquivo, reservar a sala principal para a sequência de chefes e usar a escolta nos nichos exteriores.

## Referências do projeto e validação seguinte

No navegador, o gerador sorteia de 16 a 32 criaturas comuns em qualquer profundidade e acrescenta os chefes. A [ADR-0016](../../../docs/decisions/ADR-0016-cave-enemy-density-depth-scaling.md) registra a curva por profundidade e o teto de 44 da referência Unity. O [planejador Unity](../../../Assets/_Game/Scripts/Cave/Runtime/CaveEnemySpawnPlanner.cs) também tem um caminho que usa o orçamento por bioma quando recebe o [asset de ecossistema](../../../Assets/_Game/Resources/CaveEcosystemBalance.asset). A recomendação deste estudo se aplica à escala, aos encontros e ao combate medidos no navegador.

Para validar dificuldade alta, comparar a população atual e a proposta nos mesmos andares e sementes, com o mesmo equipamento de progressão. Fazer uma passagem direta e outra buscando um recurso lateral. Registrar encontros distintos, dano recebido, curas, mortes e duração dos combates. Se só aumentar a duração, redistribuir o grupo ou trocar sua composição antes de elevar a quantidade. A decisão final depende desse playtest.
