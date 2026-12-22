# Hess nas diagonais e Prisma de Alihana

[Galeria em NO](../../../personagens.html?cortes=npc_hess) · [Vídeo](npc_hess.mp4) · [Ampliação](comparacao.png) · [Folha original](../../../arte/habitantes/npc_hess.png)

A linha de cima é a versão anterior. A de baixo mostra o ajuste. Marcha e fabricação aparecem no catálogo do protótipo, com duração normalizada. A terceira coluna mostra A3 contra o kobold na câmera da caverna. O atalho abre no cristal rosa em NO. A ampliação mostra NE, NO, SO e SE, seguidos de dois momentos em NO, aos 420 e 780 ms.

## Sprites e composição

A revisão incluiu as 25 células da folha, a máscara da cabeça, os cristais definidos em assinaturas.js e escolas-efeitos.js e o efeito composto. A folha e os cristais originais foram preservados. O ajuste alonga as faixas externas do sprite articulado e mantém a crista. Em NE e NO, as pontas abrem mais para os lados que na fonte. Na primeira tentativa, a raiz se separava em alguns quadros. Na montagem final, os componentes voltaram a se unir.

A passagem do retrato é aplicada em NO após a ordenação dos atores. O arco branco e os cristais ficam atrás da cabeça sem apagar o inimigo à frente. O cristal rosa ainda aparece pelo espaço entre os chifres. O revisor independente distinguiu as pontas nos 24 quadros de NO. Revisão visual em pranchas e quadros, sem avaliação humana de fluidez.

## Medições e reprodução

- [Estabilidade](chifres.csv) e [largura projetada](largura.csv). Nos 384 quadros civis, a diferença de altura do topo entre versões ficou em zero. Os 192 quadros dos quatro rumos cardeais são iguais em RGB. A largura média dos primeiros 12 pixels da copa na captura ampliada aumentou de 43,38 para 46,38 px em NE e NO na marcha e de 41,38 para 48 px em SO e SE. É a extensão horizontal da silhueta, não o comprimento anatômico do chifre.
- `node prototipo/testes/auditar-articulados.cjs` manteve a saída original. `node prototipo/testes/navegador.cjs` com PROTO_POSTURA=1 e PROTO_POSTURA_PORT do servidor local verificou 4.800 amostras. A altura média entre rumos varia 1,15 px. A comparação com a folha segue com três desvios conhecidos, −4,3 px em S e +4,3 px em NE e NO. A referência para esta correção é a estabilidade do giro. As capturas individuais usaram CORTES_RODADA=prisma, CORTES_NPCS=npc_hess e PROTO_CORTES=antes e depois.
- [Encontros](auditoria.csv) e [passagem da máscara](prisma.csv). `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco --npc=npc_hess` e `node prototipo/testes/dupla/montar-cortes.cjs --rodada=prisma` compararam 24 encontros. Leve, pesado e técnica mantiveram juntas, eventos e PV. A máscara do retrato entrou aos 320 ms em NO e ficou ausente nos 23 controles. Os pixels restaurados incluem as mãos e a arma.
- `node prototipo/testes/simular-tecnicas-caverna.cjs` passou em 2.880 cenários. `node prototipo/testes/simular-trajes.cjs` verificou 4.800 poses e 16 trocas. `node --test prototipo/testes/elenco.test.cjs` passou nos 26 casos.
- Após `node prototipo/testes/dupla/montar-ia.cjs`, a galeria passou em seis atalhos, 30 vídeos e 240 saltos com `node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria --companhia --cortes`.
