# Do guardião até a escada

No andar 90, abrir a mochila interrompia a rota por toque. O piloto bebia, fechava a mochila e aguardava enquanto o bando continuava atacando. Nos testes a partir da mesma vitória, essa estratégia gastou as 19 poções e terminou em derrota após 30,18 s. Reapontar a escada logo após fechar a mochila levou ao andar 91 em 14,73 s, com cinco poções e 69 PV restantes. As duas entradas estavam conectadas ao espaço caminhável. [Aguardar](90-esperar.json) · [Reapontar](90-retomar.json) · [Geometria das escadas](geometria.json)

Também havia golpes corpo a corpo que acertavam a dezenas de pixels além do alcance da criatura. A mordida de um inimigo chegou a 90,8 px com alcance de contato de 28,8 px. O cavaleiro Veilkin chegou a 92 px com contato de 44,8 px. O início e a conclusão desses ataques agora usam o alcance da ficha, com tolerância de 20% no impacto para alvos em movimento.

| Partida restaurada após a vitória | Destino | Tempo de jogo | Poções usadas |
| --- | --- | ---: | ---: |
| 80, mochila e espera | 81 | 44,84 s | 13 |
| 80, mochila e retomada imediata | 81 | 15,34 s | 3 |
| 80, retomada após a correção de alcance | 81 | 21,78 s | 4 |
| 90, retomada após a correção de alcance | 91 | 14,51 s | 2 |
| 90, atalho de poção e desvio após a correção | 91 | 11,32 s | 2 |

O piloto da campanha passou a usar o atalho de poção. Quando precisa abrir a mochila, volta a apontar a escada ao retomar o controle. Cada linha corresponde a uma execução no Chromium. A variação do percurso também afeta os tempos. [Andar 80 com espera](80-esperar.json) · [80 com retomada](80-retomar.json) · [80 após a correção](80-depois-retomar.json) · [90 após a correção](90-depois-retomar.json) · [90 pelo atalho](90-depois-atalho-evitar.json)
