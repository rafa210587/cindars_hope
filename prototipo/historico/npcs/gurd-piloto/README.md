# Gurd na câmera do protótipo

[Caminhada](walk.mp4) · [Leve](light.mp4) · [Pesado](heavy.mp4) · [Referência local completa](gurd-local.mp4) · [Ao lado do protagonista](estilo.png)

Comparativo em cenário controlado no canvas jogável do protótipo web. O piso é o 20 do mundo 713, com zoom 1,8. Posição fixa, sem IA, deslocamento ou dano. Os mesmos rumo, relógio e fase são fornecidos aos dois desenhos. O ensaio testa aparência em movimento. A duração de cada ciclo foi igualada para comparação. Cada trecho repete o ciclo duas vezes, sem interpolar quadros gerados.

A primeira tentativa em 64 px reduziu uma imagem articulada com margens. A comparação usa a segunda tentativa, com o [atlas de caminhada original](../../../Assets/_Game/Resources/NpcWalkSprites/npc_gurd_walk.png). Foram importadas as oito vistas da coluna central, seguindo as linhas e espelhos do jogo. O PixelLab preencheu as bordas da célula de 150 até 160. A personagem de origem estava sem arma. Os martelos vistos à direita foram gerados pelo serviço. O tamanho na tela foi aproximado pela altura da pose neutra e apoio dos pés, sem corrigir individualmente braços, arma ou sombra. A primeira coluna da caminhada mostra o atlas usado pela Unity reproduzido na câmera web.

| Ciclo | Originais do PixelLab | Espelho no vídeo | Quadros por ciclo PixelLab / local |
|---|---|---|---|
| Passada | S, SE, E, NE, N | NO, O, SO | 6 / 20 |
| Leve | S, SE, E | O, SO | 8 / 24 |
| Pesado | S, SE, E | O, SO | 8 / 44 |

O espelhamento também troca a lateralidade da arma. Os três rumos de costas dos ataques não foram gerados. O sistema local desenha os oito. A comparação conferiu os registros dos 500 pares de quadros da câmera. Não há substituição de assets no jogo.

## Observações

- O desenho do torso e a relação cabeça/ombros da versão gerada estão próximos do atlas original. A versão local usa ombros mais largos, volumes arredondados e detalhes de contraste maior.
- A base clara sob os pés e bordas brancas já aparecem no atlas. A animação as desloca, inclusive atrás dos cotovelos. Corrigir o alpha e remover a sombra gravada na referência antes de outro piloto.
- O golpe pesado de perfil mostra preparação e descida amplas. O martelo muda de desenho, desaparece em algumas poses e pode tocar a borda do quadro. A saída achatada não tem encaixes independentes de arma, mão ou armadura.
- Preservar a geometria do corpo original ao redesenhar peças locais. Usar o gesto gerado como referência de movimento. Testar mesma mão, contato com a arma, pés, sombras e troca de equipamento antes de propagar a solução.

## Cota

A [ficha de Gurd](https://www.pixellab.ai/create-character/b369df3c-48f1-4c3e-a0fd-78c01bc4dc64) usa Skeleton v3. A conta Trial indicava 2/40 antes e 39/40 após os testes, saldo pago zero. Cada importação indicou 0,25 geração e cada ciclo por vista custou três nesta configuração. O serviço recusou o próximo pedido por cota insuficiente. As duas importações, o piloto descartado de 64 px e as onze vistas aproveitadas estão contemplados na variação do contador. Não foi feita assinatura.
