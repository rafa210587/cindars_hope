# Ombros na câmera do protótipo

[Protagonista](protagonista.mp4) · [Sael](sael.mp4) · [Gurd](gurd.mp4)

À esquerda está a versão imediatamente anterior ao ajuste frontal, que já inclui a correção das costas. À direita está a revisão. O recorte ampliado do canvas jogável usa zoom 1,8 e reprodução lenta a 20 quadros por segundo. A ampliação preserva os pixels da captura.

## Cenário

Chrome local com perfil descartável, janela de 1440 × 900, canvas de 1440 × 784. Novo jogo às 7h30 com sol. Quadros da câmera a intervalos de 20 ms. Mesma ordem nas duas versões, com 20 amostras por rumo. Frente, costas, direita, esquerda, sudeste, noroeste, sudoeste e nordeste.

- Na ferraria o protagonista parte de (0,50, 0,80) com controle direcional real. A manga recuava para trás do peito já na fase 0 de frente. Agora as duas ficam à frente durante todo o ciclo frontal e atrás no ciclo de costas.
- Na vila o jogador parte de (0,126, 0,698) para observar Sael e (0,46, 0,736) para Gurd. Os primeiros 2,5 segundos vêm da rotina normal, de 10,14 a 12,12 segundos do relógio da cena, com uma imagem a cada duas amostras. Sael caminhou em 100 de 100 amostras e Gurd em 53 de 100, saindo do repouso.
- Na segunda parte, a rotina fica em 9,2 segundos para Sael e 10,14 para Gurd. Na entrada de HabitantesAnimados.draw, o simulador fornece caminhada e HabitantesAnimados.gait com setores 2, 6, 0, 4, 1, 5, 3, 7 e fases 0 a 19. Essa parte mostra o ciclo no lugar. O desenho continua a cargo do jogo. Posições, câmera e fases coincidiram entre as versões.

## Regressão

Execute `node prototipo/testes/auditar-articulados.cjs` na raiz. Foram 800 poses com cinco perfis. Para o protagonista civil e armado, Sael e Gurd, a camada traseira deve receber zero mangas de frente, duas de costas e uma nos perfis e diagonais. Passou em 640 poses. O maior deslocamento do cotovelo de Sael ficou em 2,24 unidades por fase para um limite de 2,5.

`node prototipo/testes/piloto-empunhadura.cjs` percorreu 70.080 quadros. Os 60 testes de elenco, continuidade de combate, arsenal visual, empunhadura, habitantes e ofício visual passaram. Escopo restrito ao protótipo web.
