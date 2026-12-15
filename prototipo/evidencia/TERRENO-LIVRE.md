# Fazenda v4 · terreno e ferramentas

14/12/2026 · Protótipo de navegador · Aceite visual humano pendente

![Canteiros de trigo e cenoura nos dois lados do canal](terreno-expandido.webp)

## Como experimentar

Na fazenda, abra **T** e mire perto do personagem. Confira o preço e o contorno antes de usar **E** ou clicar. No [celular](terreno-celular.webp), toque para escolher e confirme com o botão de ação. O [alvo vermelho](terreno-bloqueado.webp) explica por que o chão está reservado. **Esc** fecha as ferramentas.

| Atalhos | Percurso | Gravação |
|---|---|---|
| 1 a 5 | [Abrir sulco](terreno-enxada.webp), [semear](terreno-semente.webp), [regar](terreno-rega.webp), adubar e [colher](terreno-colheita.webp) | [Cultivo](terreno-cultivo.webm) |
| 6 a 8 | [Cortar](terreno-queda.webp), manter o [toco](terreno-toco.webp) ou [arrancá-lo](terreno-pa.webp) e [plantar](terreno-plantar.webp) | [Bosque](terreno-bosque.webm) |
| 9 e 0 | [Estender a cerca](terreno-cerca.webp) e [semear capim](terreno-capim.webp) ao norte do pasto | |
| T | Comparar [solo em descanso](terreno-canal.webp) e [lavoura irrigada](terreno-lavoura.webp) | [Correnteza e margens](terreno-canal.webm) |

Uma [muda](terreno-muda.webp) custa 12 de ouro e 3 de vigor. Observe o [terceiro](terreno-arvore-3.webp) e o [sétimo](terreno-arvore-7.webp) amanhecer. Cada corte custa 6 de vigor e rende quatro madeiras. A pá consome 4 de vigor para cancelar a rebrota. Duas árvores na borda são decorativas.

## Evidência e limites

- A suíte Node passou em 816 de 816 testes com `node --test --test-reporter=spec prototipo/testes/*.test.cjs`.
- Com `PROTO_TERRENO_FAZENDA=1` e `PROTO_GRAVAR_TERRENO=1`, `node prototipo/testes/navegador.cjs` exerceu as dez ferramentas, o bloqueio sem gasto e a confirmação de toque em 412 × 780. As cenas visuais usam cópias preparadas, inclusive para mostrar a expansão e safras em estágios diferentes.
- Para repetir a campanha, mantenha `PROTO_TERRENO_FAZENDA=1` e use `PROTO_SAFRA_LIVRE=1` no lugar da gravação. As oito rotas no navegador partiram de 100 de ouro e do inventário inicial. O roteiro despacha ações e reposiciona o personagem para abreviar caminhadas. A duração dos deslocamentos e o conforto de jogar 28 dias manualmente permanecem sem medição. Consulte o [diário](safra-livre.json) e o [balanço com 13 estratégias anuais](TEMPORADA-LIVRE.md).
- Sem commit nesta entrega. Alterações limitadas ao protótipo, testes, evidências e especificação.

```text
Unity validation: NOT RUN
Reason: escopo exclusivo do protótipo de navegador
Command attempted: nenhum comando Unity
Residual risk: Unity compile not validated locally
```
