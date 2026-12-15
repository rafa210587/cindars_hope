# Desempenho do Atlas lunar · 15/12/2026

## Segunda rodada · iluminação, poses e caminhada

O teste anterior desativava a GPU no Chrome. Na segunda rodada também medi o Chrome headless com a configuração de renderização padrão. A mudança de configuração influencia os resultados. As duas séries não isolam o ganho do código.

Na rodada com configuração padrão, usei cópias de teste às 21h do dia 49, com Nyx e tempestade, em 1320 × 900. Cada trajeto envia seis comandos WASD de 850 ms. A leitura é de intervalos do navegador via requestAnimationFrame. A câmera, a resolução e as animações seguem as regras do jogo.

| Local | Parado | Andando | p95 andando | Maior intervalo da rodada |
|---|---:|---:|---:|---:|
| Praça | 59,9 FPS | 59,9 FPS | 16,8 ms | 18 ms |
| Estrada | 59,9 FPS | 59,9 FPS | 17,0 ms | 18 ms |
| Canteiros | 59,9 FPS | 59,9 FPS | 16,8 ms | 18 ms |
| Exterior da mina | 59,9 FPS | 59,9 FPS | 16,8 ms | 18 ms |

No [comparador com renderização padrão](atlas-fps-urbano.json), as três variantes da estrada ficaram entre 59,2 e 59,9 FPS. A praça em Full HD ficou em 59,9 nas três. O maior intervalo durante as trocas de cenário foi de 233 ms. Em outros testes houve pausas maiores. Com a GPU desativada, a praça e a estrada continuam abaixo da meta, com variações entre execuções. Uma coleta curta final marcou 50 e 35 FPS, respectivamente, incluindo picos de 250 e 883 ms. Em outra coleta de 5,2 s com rastreamento, a estrada marcou 51,3 FPS e máximo de 33 ms.

### Investigação da mina

No exterior, foram 958 intervalos em 16 segundos em repouso e 309 andando. Os cinco salvamentos levaram até 1 ms. Em outra coleta de 9 segundos com rastreamento, os callbacks de animação levaram até 3 ms e o maior intervalo foi de 18 ms. Não foi possível reproduzir a pausa original de 983 ms na mina. Ocorreram outras pausas esporádicas fora dali. Em uma delas, de 351 ms na estrada, o navegador atribuiu 7 ms ao desenho do jogo. Isso não determina a causa dos 983 ms.

A primeira entrada com E tem um custo separado. Na passagem instrumentada, Aventura.view levou 35 ms e BiomasCaverna.ground levou 30 ms na primeira pintura. O navegador registrou intervalos de 117 e 250 ms. A segunda pausa excede o tempo atribuído pelo navegador ao código do quadro. Forçar o piso para rasterização por software elevou seu custo direto para 117 ms e foi descartado. Não houve mudança na geração ou nos snapshots da caverna.

### Preservação visual

O jogo reaproveita gradientes na resolução física e repinta os efeitos móveis. O vento mantém as três faixas de cada pose. Personagens usam caches separados por tela e os efeitos contínuos do herói continuam ativos. A comparação de imagens em instantes fixos mede a maior diferença absoluta por canal RGB em cada pixel. Foram usados [praça antes](quadro-praça-antes.png) e [depois](quadro-praça-depois.png), [estrada antes](quadro-estrada-antes.png) e [depois](quadro-estrada-depois.png), [mina antes](quadro-mina-antes.png) e [depois](quadro-mina-depois.png).

Para repetir, selecione um modo entre `rota`, `entrada`, `trace` e `urbano`. Remova a variável PROTO_RENDER_NATIVO para repetir a configuração anterior. Os modos de diagnóstico usam perfis descartáveis.

```powershell
$env:PROTO_ATLAS_LUNAR='1'
$env:PROTO_RENDER_NATIVO='1'
$env:PROTO_MEDIR_ATLAS='rota'
node prototipo/testes/navegador.cjs
```

## Primeira rodada · pisos e recortes

Chrome headless com GPU desativada, perfil separado, escala 1. Os dados representam intervalos entre callbacks de animação neste ambiente. A taxa na máquina do jogador pode variar.

[Antes](atlas-fps-antes.json) · [Depois](atlas-fps.json). A primeira coleta já inclui a correção anterior de Semeio × Gelo. O comparador usa o divisor no meio. Os primeiros 600 ms de cada cenário ficam separados da média. A medida de transição é o maior intervalo nesse período, em ms. O restante dura cerca de 1,4 s por cenário. P95 e pior intervalo em ms. A coluna slow conta intervalos acima de 25 ms.

| Variante | Lado A | Lado B |
|---|---|---|
| 0 | Semeio às 11h com sol | Gelo às 11h com neve |
| 1 | Véu sob Nyx às 21h com tempestade | Brasa sob Senya às 21h com chuva |
| 2 | Brasa sob Alihana às 21h com céu limpo | Véu na Convergência às 21h com neve |

O teste usa o clima livre do Atlas. As variantes 1 e 2 servem para medir o custo visual das combinações.

| Local | Resolução | Antes, FPS | Depois, FPS |
|---|---|---:|---:|
| Praça | 1320 × 900 | 17,4–18,6 | 60 |
| Taverna | 1320 × 900 | 37,1–52,9 | 60 |
| Oficinas | 1320 × 900 | 24,6–31,4 | 58,6–60 |
| Estrada | 1320 × 900 | 29,6–35,3 | 53,6–58,6 |
| Canteiros, bosque, píer, casa e entrada da mina | 1320 × 900 | 60 | 60 |
| Vale Sul | 1320 × 900 | 58,6–60 | 60 |
| Praça | 1920 × 1080 | 13,2–13,6 | 47,9–52,1 |
| Canteiros e Vale Sul | 1920 × 1080 | 55,8–60 | 60 |

O desenho agora reutiliza revestimentos por componente e textura sazonal. O Atlas recorta o desenho de acordo com o divisor e as faixas animadas do vento leem só a região necessária. O maior intervalo de transição após as correções foi 117 ms nos canteiros.

## Jogo fora do Atlas

Duas medições de 120 intervalos por cena, a 1320 × 900, em cópias preparadas para o dia 49 às 21h sob tempestade. Câmera parada, sem interação e sem combate.

| Local | FPS na primeira coleta | FPS na segunda coleta | Maior intervalo nas duas coletas |
|---|---:|---:|---:|
| Praça | 51 | 49 | 166,5 ms |
| Estrada | 44 | 44 | 33,5 ms |
| Canteiros | 60 | 60 | 16,8 ms |
| Entrada da mina | 39 | 60 | 983,2 ms |

Na entrada da mina o p95 ficou em 16,8 ms ou menos nas duas medições. A pausa de 983,2 ms foi pontual e a causa permanece desconhecida. A estrada apresentou queda contínua. As medições não avaliam deslocamento, combate, o interior da caverna ou desempenho de sessões longas.

Para repetir, use o comando abaixo na raiz. O modo todos atualiza o JSON posterior. Para avaliar o jogo, substitua todos por jogo.

```powershell
$env:PROTO_ATLAS_LUNAR='1'
$env:PROTO_MEDIR_ATLAS='todos'
node prototipo/testes/navegador.cjs
```
