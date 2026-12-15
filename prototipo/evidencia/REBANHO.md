# Rebanho do vale · 14/12/2026

[Vídeo do pasto](rebanho-pasto.webm) · [Vídeo do terreiro](rebanho-terreiro.webm) · [Temporada sem crédito extra](TEMPORADA.md)

![Animais no pasto](rebanho-pasto.webp)

## Rotinas observáveis

Cada animal tem uma identidade do rebanho, uma posição, um destino, um ritmo e um tempo de atenção. O controlador usa a espécie, o clima, o horário, a idade, a proximidade do jogador, a alimentação e o vínculo. A memória de movimento é temporária. Recarregar a partida preserva os dados de cuidado e reinicia os movimentos.

| Espécie | No campo |
|---|---|
| Vaca | Anda devagar, pasta, rumina e procura a tina após o meio-dia. |
| Ovelha | Busca outra ovelha quando se afasta do grupo. Alterna pasto, observação e descanso. |
| Cabra | Explora distâncias maiores, fareja e salta. Os filhotes saltam com mais frequência. |
| Galinha | Dá passos curtos, bica e bate as asas. Quando o terreiro enche, cada ave procura uma área diferente. |

Às 18h, o rebanho volta aos abrigos construídos. A partir das 21h dorme e às 6h volta ao campo. As reações a comida e água são visuais. A ração, o crescimento e a produção continuam sob as regras de manejo. Sem novos campos no save.

[Estábulo](obras-barn.webp) · [Baias com filhotes](rebanho-baias.webp) · [Galinheiro](rebanho-poleiros.webp) · [Repouso](rebanho-noite.webp)

## Como conferir

1. Com duas ovelhas, observe o agrupamento. Compare a pausa da vaca com os saltos da cabra. Leve ração no dia seguinte ao primeiro cuidado e aproxime-se de um animal com fome. Depois de alimentá-lo, compare a reação.
2. Observe o terreiro com quatro aves. Confira a passagem junto à porteira, a leitura dos filhotes e o retorno ao abrigo após as 18h.
3. Confira a postura de sono depois das 21h e a volta ao pasto às 6h. Recarregue e confirme que a produção foi mantida.

O roteiro de imagens e vídeos usa partidas preparadas em perfil isolado para mostrar as quatro espécies e a lotação máxima. Os vídeos são capturas do canvas em execução. A temporada econômica é um teste separado que começa com os recursos padrão.

```powershell
node --test prototipo/testes/rebanho.test.cjs
$env:PROTO_REBANHO_FAZENDA='1'
$env:PROTO_GRAVAR_REBANHO='1'
node prototipo/testes/navegador.cjs
```

O teste de gravação cria uma origem temporária na interface local para carregar o canvas e suas texturas. O navegador usa um perfil descartável. A suíte geral passou em 794 testes na execução de fechamento. No Chromium, os roteiros de temporada, circulação na porteira, apresentação das obras e comportamento do rebanho são independentes. A temporada usa ações do domínio, com deslocamentos abreviados. O tempo de uma temporada jogada manualmente continua sem medição.

```text
Unity validation: NOT RUN
Reason: escopo exclusivo do protótipo de navegador
Command attempted: nenhum comando Unity
Residual risk: Unity compile not validated locally
```
