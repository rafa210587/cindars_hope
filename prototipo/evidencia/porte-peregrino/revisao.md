# Peregrino na caverna

O mercador recebia altura fixa 57. Agora a cena consulta o porte de npc_vaalara_wanderer_01 e usa a altura do próprio ator para a sombra. A referência do elenco permanece intacta.

Execute `node prototipo/testes/navegador.cjs --sprites-padrao --peregrino`. O cenário monta o mundo 713, andar 1, sem inimigos, com um mercador de encontro controlado ao lado do herói. Usa a câmera de Mundo.mount e força as direções do mercador. A captura frontal em repouso fica em Library/peregrino-caverna.png.

O porte esperado é o do goblin Renko, 35. Foram observados 57 em oito direções antes da correção e 35 em oito depois. A medida é a altura entregue ao desenho, em unidades do jogo. A inspeção visual cobre a frente, com a mesma câmera nas duas capturas. O cenário não verifica a chance de encontrar o mercador nem a compra.

![Antes](antes.png)
![Depois](depois.png)
