# Ciclos de habilidades dos 30 aliados

Selecione o aliado e a técnica em [Personagens](../../personagens.html?ciclo=npc_thalindra&tecnica=M05). O controle “Último pulso” leva ao primeiro quadro filmado a partir dessa resolução. “Maior diferença nos rostos” leva ao quadro com maior redução conjunta nas três regiões medidas.

## Evidência

- 360 vídeos MP4 com oito direções cada. São 2.880 ciclos de 12 técnicas por aliado, incluindo Hess. O arquivo [ciclos.csv](ciclos.csv) discrimina cada caso. A ordem é L, NE, N, NO, O, SO, S, SE.
- 3.808 pulsos resolvidos conforme a contagem prevista pela simulação. Incluem dano, suporte e invocações. A direção é conferida ao ativar. O alvo foi o kobold batedor da caverna, com 200 PV. Técnicas de suporte mantêm o destinatário definido pelo jogo.
- A simulação avança em passos de 50 ms. Foram comparados 109.176 pares de quadros, a cada 100 ms na animação e a cada 500 ms nos trechos persistentes marcados com 5×. Em 736 ciclos houve esse trecho adicional. A duração máxima observada foi 25,6 s. A captura acompanha os pulsos, as zonas temporárias, as invocações e as auras com prazo. Barreiras sem expiração podem continuar após o fim da abertura de dupla.
- O cenário usa o mundo 713, piso 1-1 e área de teste livre. O aliado usa a arma do kit. O herói inicia com 10 PV, 10 de energia e durabilidade 1. O inimigo começa a 29 px do aliado. A próxima ação do kobold é adiada para isolar as animações. As outras técnicas ficam em recarga e N1 cria o eco antes de N2 e N4. A aba de decisão da IA mantém os encontros com escolha livre.
- Antes e depois usam a mesma simulação. O controle à esquerda recompõe os efeitos sem a nova proteção. A saída anterior ao sul usa o trecho gravado antes da mudança no disparo. O complemento confere a sequência de tempos, pulsos e PV contra a gravação inicial. As colunas não representam duas partidas independentes.

## Leitura visual

Três regiões de 17 × 17 px em torno de aliado, herói e alvo, mais uma no tronco do aliado, foram comparadas com o quadro anterior aos efeitos. A contagem soma pixels com diferença RGB absoluta de pelo menos 130. Para a região do aliado, passou de 373.776 para 88.551. Para o herói, de 1.369.632 para 895.576. Para o alvo, de 4.228.210 para 2.800.513. As regiões são aproximadas. Clarões de dano, texto e a própria animação também entram na medida.

A inspeção visual foi dirigida pelos picos, com revisão independente de anatomia e fidelidade em Alaric, Gurd, Hess, Eiran e Thalindra. A análise automática cobre a matriz completa. A inspeção humana de todos os vídeos continua pendente.

| Caso | Correção observada |
|---|---|
| [Thalindra M05, S](../../personagens.html?ciclo=npc_thalindra&tecnica=M05) | O disparo sai ao lado da mão em vez de cruzar o rosto aos 600 ms. |
| [Gurd O18, L](../../personagens.html?ciclo=npc_gurd&tecnica=O18) | A silhueta do tronco aparece à frente do virote aos 700 ms. |
| [Maelor N6, N](../../personagens.html?ciclo=npc_maelor&tecnica=N6) | As caveiras ficam translúcidas na altura do rosto aos 4,5 s. |
| [Ozzra O23, SE](../../personagens.html?ciclo=npc_ozzra&tecnica=O23) | A descarga preserva a reação do alvo. |
| [Hess S06, SO](../../personagens.html?ciclo=npc_hess&tecnica=S06) | A seta de retirada perde opacidade junto à cabeça do kobold. |

Explosões ainda passam pelas pernas e pelo chão. Cristais podem tocar a arma e invocações podem coincidir com o alvo no impacto. Nomes flutuantes podem tocar a borda da captura. O cabeçalho identifica a técnica. As imagens originais dos personagens foram preservadas.

## Reprodução e verificações

1. `node prototipo/testes/auditar-articulados.cjs` produziu a mesma saída da rodada anterior. `node prototipo/testes/simular-tecnicas-caverna.cjs` registrou 2.880 casos sem falha e 1.312 decisões. `node prototipo/testes/simular-aliados.cjs` registrou 360 ativações, 30 recargas e 30 posturas.
2. `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --ciclos` e a segunda passagem com `--complemento`. A execução foi dividida por `--npc`. Preserve os controles originais de Library/Ciclos30 antes de refazer qualquer disparo. Os complementos ficam em Library/Complemento30.
3. `node prototipo/testes/dupla/montar-ciclos.cjs` verificou direção, técnica, alvo, sequência de pulsos e prazo. `node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria --companhia --ciclos` verificou 360 vídeos e 2.880 saltos, além dos botões de quadro e último pulso.
4. Passaram 78 testes existentes de elenco, auras, escolas, grimório, grupo e pares. Os nove testes de auras e escolas também passaram após a revisão final de S06.

A evidência corresponde ao protótipo no navegador. Unity não foi executada. Aprovação artística final pendente.
