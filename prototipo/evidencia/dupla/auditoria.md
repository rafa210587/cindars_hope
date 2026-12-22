# Revisão da câmera e da empunhadura

Comparação com a última versão experimental da dupla nas mesmas oito direções. A montagem aproxima o recorte da câmera em 2× sem interpolação. Na mineração ao norte, o veio do cenário de teste foi reposicionado para acompanhar o alcance do golpe.

## Interseções da arma ou ferramenta com a cabeça

| Ator e item | Poses | Antes | Depois |
|---|---:|---:|---:|
| Herói com espada, repouso | 96 | 0 | 0 |
| Herói com espada, leve | 192 | 56 | 0 |
| Herói com espada, pesado | 352 | 206 | 0 |
| Herói com picareta | 144 | 68 | 0 |
| Gurd com martelo e machado, repouso | 192 | 48 | 0 |
| Gurd com martelo e machado, leve | 384 | 21 | 0 |
| Gurd com martelo e machado, pesado | 704 | 25 | 0 |
| Gurd com picareta | 144 | 62 | 0 |
| Total | 2.208 | 486 | 0 |

As máscaras vêm do desenho separado da cabeça e do item na grade de composição 3×, antes das oclusões e da redução para vídeo. Cada quadro com pelo menos um pixel de alfa igual ou superior a 128 em ambas as máscaras conta uma vez. O teste captura também sobreposição que seria escondida pela cabeça. A contagem anterior mede risco visual e não implica 486 falhas visíveis.

As mãos e o cabo podem passar diante do tronco ou ficar ocultos atrás dele. Conferi amostras de maior sobreposição, incluindo o golpe frontal de machado do Gurd e o ataque noroeste do herói. Ao minerar de costas, o Gurd ainda encobre parte da picareta. A auditoria numérica de zero interseções se refere apenas à cabeça. Os registros conferem os centros das cabeças, as mãos direitas e os vetores das armas com as capturas.

O cenário reproduz as poses no protótipo, sem inimigos, dano, coleta ou validação na Unity. Ficam fora do ensaio outros equipamentos, saque, esquiva, habilidades, mesclas de animações e transições livres entre rumos. Para reprodução consulte prototipo/testes/dupla/README.md.
