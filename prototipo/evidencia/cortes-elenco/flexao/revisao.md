# Flexão da manga de Mella e chifres de Hess

[Galeria](../../../personagens.html?cortes=npc_hess) · [Detalhes](comparacao.png) · [Medições dos chifres](chifres.csv) · [Ciclos e encontros](auditoria.csv)

A linha de cima é a versão imediatamente anterior. Embaixo aparece a correção. Marcha e atividade usam o catálogo do protótipo com um ciclo normalizado por direção. O combate é o pesado contra o batedor kobold na câmera da caverna. A aba Decisão da IA mostra leve, pesado e técnica.

## Leitura visual

- Hess mantém a crista e o encaixe da cabeça. Em S, NE e NO a projeção lateral muda a curva da raiz à ponta. Nos 384 quadros civis o desvio adicional do topo foi de 0 px. Os 144 quadros dos três rumos mudaram apenas nas primeiras 18 linhas a partir do topo. Nos outros 240 quadros não houve diferença RGB. Linha −1 no CSV indica igualdade.
- A altura média da silhueta ainda varia 1,15 px entre rumos, como antes. A diferença de altura total frente à folha continua em −4,3 px em S e +4,3 px em NE e NO. As células originais variam 9,65 px entre essas vistas. Mantivemos a estabilidade no giro. Na revisão independente, os chifres estavam ligados nas três vistas, embora ainda parecessem curtos nas diagonais. O efeito da técnica em NO passa sobre eles.
- A manga da Mella gira com o braço e recua ao dobrar. A revisão independente dos 24 quadros de comércio em L confirmou que a mão permanece sob a bandeja. Não foram vistos novos cortes nas pranchas de combate. Revisão em pranchas e ciclos de quadros, sem aprovação humana ou avaliação contínua de fluidez.

## Reprodução

1. `node prototipo/testes/auditar-articulados.cjs` antes e depois teve saída idêntica. O simulador `node prototipo/testes/navegador.cjs` com PROTO_POSTURA=1 e PROTO_POSTURA_PORT apontando para o servidor local de prototipo conferiu 4.800 amostras. Três diferenças perante a folha de Hess descritas acima. Nenhuma falha de juntas ou de variação entre rumos.
2. Para as duas capturas foram usados CORTES_NPCS=npc_hess,npc_mella, CORTES_RODADA=flexao e PROTO_CORTES=antes e depois, respectivamente. Preserve a referência existente. Foram 768 quadros civis por versão, com fabricação e comércio.
3. `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --npc=npc_hess,npc_mella`, `node prototipo/testes/dupla/montar-cortes.cjs --rodada=flexao` e `node prototipo/testes/dupla/montar-ia.cjs` verificaram 48 encontros nas oito direções. As juntas, a sequência dos quadros e os PV coincidiram entre versões.
4. `node prototipo/testes/simular-trajes.cjs` passou em 4.800 poses e 16 trocas com retorno. `node prototipo/testes/simular-tecnicas-caverna.cjs` passou nos 2.880 cenários. `node --test prototipo/testes/elenco.test.cjs` passou nos 26 testes.
5. `node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria --companhia --cortes` conferiu seis atalhos, 30 vídeos e 240 saltos entre direções.
