# Primeiro confronto com o Arquivista e acesso à Fonte

As três cópias partiram do save orgânico logo após a vitória sobre Cindrathel, com 98 PV, 20 de mana, 10 de vigor, uma poção, arco quebrado e espada de mithril íntegra. O Arquivista estava ativo com 815 PV.

| Estratégia | Resultado observado |
| --- | --- |
| Equipar a espada e aguardar cada Litania | Quatro preparações concluídas, quatro impactos, KO em 20,84 s. O chefe terminou com 675 PV. |
| Equipar a espada e tentar golpe pesado durante o preparo | Quatro preparações concluídas, quatro impactos, KO em 21,56 s. O chefe terminou com 551 PV na segunda fase. Não houve quebra de postura. |
| Sair pela escada, dormir, abastecer e reparar o arco antes de voltar | Vitória, com as quatro fases registradas. O primeiro dano ao chefe ocorreu aos 141,15 s da expedição e a derrota aos 149,39 s, intervalo de 8,24 s. O jogador consumiu duas poções e terminou com 76 PV. |

O preparo programado da Litania tem 1,45 s. Nos dois duelos sem reabastecimento, a execução ocorreu cerca de 1,50 s após o início observado, e abriu 2,50 s de recuperação. O catálogo do Arquivista descreve a vulnerabilidade ao completar a Litania. O golpe pesado comum acertou durante a preparação e a ação continuou. A segunda fase passou a esconder a barra do chefe e a terceira suprimiu os números. A primeira já havia ocultado o minimapa.

Antes do ajuste visual, o número de dano cobria a parte superior da silhueta. Agora ele aparece acima da barra e a área marcada no chão continua visível. A comparação usa o mesmo impacto de 62 PV durante a Litania. As imagens estão em `arquivista-interromper/preparo-da-litania.webp` e `arquivista-legibilidade/impacto-na-litania.webp`. O corpo escuro tem pouco contraste com as estantes; o arco claro que avança sobre o piso é o sinal mais nítido na captura.

Na expedição vitoriosa, o personagem voltou à superfície pela escada e integrou o Fragmento da Esperança na Fonte de Anya. O menu ofereceu **Proteger**, **Selar** e **Usar**. Reabrimos o save em outro Chromium e interagimos novamente com a Fonte. As três escolhas continuaram habilitadas e a decisão permaneceu disponível. A captura e o recibo estão em `arquivista-provisoes/escolhas-apos-reabrir.webp` e `arquivista-provisoes/fonte-reaberta.json`.

Os rastros de preparação, liberação, impactos, fases e recuperação estão nos arquivos `litania.json` de cada tentativa. Os hashes da origem foram preservados. Nenhuma tentativa concluída registrou erro de página. Os tempos são de bancada independente.
