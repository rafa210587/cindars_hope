# Armas, mãos e efeitos na caverna

A galeria compara a rodada anterior de ajustes de norte com a nova composição. A câmera do protótipo usa `?articulados=1`. Os pares mostram o mesmo batedor kobold, com 200 PV e janelas de 0,50 s, 1,42 s ou sem abertura inicial. São 30 NPCs, oito rumos e três encontros por rumo. Em cada filme o antes aparece em cima e o depois embaixo. Cada direção dura 1,44 s com 24 amostras a intervalos de 60 ms. O evento exato do simulador é indicado no cabeçalho no primeiro quadro disponível.

## Medições

O teste comparou 720 pares de encontros e 18.168 amostras da linha do tempo por versão, incluindo instantes exatos entre quadros de vídeo. Não houve mudança de arma, decisão, direção, juntas do esqueleto, tempo de dano ou ativação, distância ou PV. Os 144 golpes básicos de espada e martelo mantiveram contato da superfície com a máscara do inimigo a até um pixel. A referência para ataque à distância é o dano. Para a técnica é a ativação.

O CSV registra o número de passagens da máscara, os pixels alterados após o alvo e após os efeitos no evento e os máximos do encontro. A medição compara RGB antes e depois de cada recomposição, com diferença mínima de 12 em algum canal na região de 200 × 160 em torno do companheiro. Os casos abaixo contam encontros com pelo menos um pixel alterado na respectiva etapa.

| Ação | Pares | Sobre alvo no evento | Sobre efeitos no evento | Sobre alvo em algum quadro | Sobre efeitos em algum quadro |
|---|---:|---:|---:|---:|---:|
| Leve | 240 | 37 | 67 | 60 | 90 |
| Pesado | 240 | 42 | 61 | 63 | 80 |
| Técnica | 240 | 35 | 182 | 60 | 228 |

Um zero pode corresponder à ausência de cruzamento. A diferença mede a intervenção da camada. A revisão visual verifica se os pixels recuperados pertencem à arma e aos punhos. Em S leve, por exemplo, a passagem sobre o alvo mudou 244 pixels em Nimble e 416 em Gurd.

## Leitura na câmera

Três revisões independentes compararam as pranchas dos 30 NPCs, com dano nos básicos e 180 ms após a ativação nas técnicas. Depois da revisão foram ajustados a profundidade dos cajados, os brilhos de conjuração e as partículas do escudo. Foram reinspecionadas amostras críticas, incluindo Maelor, Gurd, Renko e o Peregrino. Todos os 30 MP4 foram decodificados com 192 quadros cada. A inspeção humana integral de cada ciclo continua pendente.

### Revisão adicional do Peregrino

O [comparativo ampliado](peregrino-cabeca.png) e o [vídeo](npc_vaalara_wanderer_01.mp4) deste NPC usam como antes a rodada anterior à reconstrução da cabeça. A máscara da folha estreitava a mandíbula nos perfis e nas diagonais. A forração do capuz, o contorno do queixo e as orelhas agora fecham o volume sobre a gola. A folha original continua fornecendo o rosto. Confira o perfil ao lançar o ataque leve, a nuca em N e o encaixe das bochechas em NE e NO. A sombra da gola fica próxima do queixo nos perfis.

A simulação da caverna preservou os 24 pares de ações e direções, com os mesmos eventos e juntas. Foram inspecionados os oito rumos e os 24 quadros do leve para L. O simulador de equipamentos verificou 1.024 casos e gerou 160 quadros. Na marcha civil a diferença média inicial de 3,94 px caiu para 0,21 px em relação à folha após corrigir o porte. Nenhuma vista do Peregrino restou no registro de desvios do cenário PROTO_POSTURA=1 de `node prototipo/testes/navegador.cjs`. As três vistas sinalizadas pertencem a outros NPCs. Os 26 casos de elenco passaram.

Para reproduzir a comparação da cabeça use `node prototipo/testes/dupla/montar-oclusao.cjs --npc=npc_vaalara_wanderer_01 --referencia=Library/PeregrinoCabeca/antes --pranchas`. O CSV geral conserva a referência do conjunto de armas. As medições de combate do Peregrino não mudaram.

Permanecem coincidências em projeção entre cajados e a espada do protagonista, em especial SO pesado. Em N o corpo ainda encobre parte da curva de alguns arcos. O fogo de Tibbet passa perto da mão em S e o recorte de vídeo pode cortar valores nas bordas. A cobertura é do batedor no cenário reproduzível. Outras criaturas, paredes em primeiro plano e combinações de equipamento exigem verificação própria.

## Conferência por NPC

- [npc_alaric](npc_alaric.mp4) — Em S e SO, observe o contorno da espada sobre o kobold e o punho junto ao escudo.
- [npc_brumdar](npc_brumdar.mp4) — Em S e SE, o martelo mantém a cabeça visível sobre o alvo. Em N, confira a distância da trança.
- [npc_corvus](npc_corvus.mp4) — Compare a gema e a haste durante a conjuração em NO.
- [npc_dagna](npc_dagna.mp4) — Confira a pega do martelo em S e o alcance da descida em N.
- [npc_eiran](npc_eiran.mp4) — Em NE, confira o cajado à frente do halo e a invocação atrás do corpo.
- [npc_gruta](npc_gruta.mp4) — Em N e NO, a luz dourada foi afastada da mão do cajado.
- [npc_gurd](npc_gurd.mp4) — Em S, o martelo aparece sobre o alvo. Em NE e NO, os escudos azuis abrem espaço ao lado dos punhos.
- [npc_hess](npc_hess.mp4) — Observe a guarda e a lâmina em SO durante o brilho da técnica.
- [npc_hund](npc_hund.mp4) — Compare a ponta da espada em L, S e SO no instante em que o alvo pisca.
- [npc_liora](npc_liora.mp4) — Acompanhe a ponta da varinha entre a carga e o lançamento.
- [npc_maelor](npc_maelor.mp4) — Em SO, S e SE, o cajado passa sobre o alvo. A espada do herói ainda pode coincidir com a gema na projeção.
- [npc_mara](npc_mara.mp4) — Em NE, acompanhe a curva do arco na recuperação. Em N, a perspectiva encurta a curva.
- [npc_mella](npc_mella.mp4) — Em SO pesado, a gema passa perto da espada do herói.
- [npc_mirela](npc_mirela.mp4) — Compare a continuidade da haste em NO durante o efeito azul e a proximidade da espada do herói em SO.
- [npc_nimble](npc_nimble.mp4) — Em S e SE, compare a cabeça do martelo sobre o alvo no impacto.
- [npc_orlan](npc_orlan.mp4) — Confira a ponta do cajado no pesado em SO, junto à espada do herói.
- [npc_ozzra](npc_ozzra.mp4) — Acompanhe o punho e a ponta da varinha durante o lançamento.
- [npc_pip](npc_pip.mp4) — Compare o braço de apoio em NE com a curva encurtada em N.
- [npc_renko](npc_renko.mp4) — Em S, o brilho turquesa sai da frente do rosto e das duas lâminas.
- [npc_sael](npc_sael.mp4) — Em NE, o arco atravessa o efeito azul sem perder a curva. Em N, parte do arco fica atrás do corpo.
- [npc_savra](npc_savra.mp4) — Em SO, compare o fio da espada sobre o alvo. Em NE, observe o brilho dourado junto à guarda.
- [npc_sylveth](npc_sylveth.mp4) — Confira o braço de apoio na recuperação em NE e o arco em perfil no norte.
- [npc_thalindra](npc_thalindra.mp4) — Em NO, a ponta do cajado reaparece à frente da espiral roxa.
- [npc_tibbet](npc_tibbet.mp4) — Em S, o fogo passa junto à empunhadura. Confira a haste durante o lançamento.
- [npc_tovin](npc_tovin.mp4) — Confira a cabeça do martelo em L e SO e a haste ao lado do cabelo em N.
- [npc_vaalara_wanderer_01](npc_vaalara_wanderer_01.mp4) — Em S, compare a largura do rosto, as pálpebras e o nariz. Nas diagonais, acompanhe o encaixe do capuz e a luz verde.
- [npc_nymiriano](npc_nymiriano.mp4) — Em N e NO, confira a haste sob o efeito azul.
- [npc_velorin](npc_velorin.mp4) — Observe a mão do arco em NE e a curva encurtada em N.
- [npc_yael](npc_yael.mp4) — Compare o arco dos ataques básicos com as lâminas da técnica.
- [npc_zrix](npc_zrix.mp4) — Em NE e NO, confira o contorno do arco contra o manto.

## Reprodução

1. `node prototipo/testes/simular-tecnicas-caverna.cjs` e `node prototipo/testes/simular-habilidades-dupla.cjs`. O cenário verificou as 2.880 entradas de técnicas do elenco, com 1.312 decisões no conjunto de cenários de escolha. O simulador da dupla registrou 2.880 ativações e 720 passivas.
2. `node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --elenco-rig --ia-elenco`. Para separar os lotes use `--npc=npc_nimble,npc_savra`. O controle preservado em `Library/Oclusao30/armas-antes` foi obtido antes da edição com `node prototipo/testes/dupla/montar-oclusao.cjs --congelar`. O comando recusa sobrescrever essa pasta.
3. `node prototipo/testes/dupla/montar-oclusao.cjs --pranchas` e `node prototipo/testes/dupla/montar-ia.cjs`. Conferir `auditoria.csv` e `poses.png`. Para o navegador use `node prototipo/testes/estilos-gurd/capturar.cjs guarda --dupla --galeria --companhia`.
4. `node prototipo/testes/auditar-articulados.cjs` reproduziu a marcha anterior. `node prototipo/testes/piloto-empunhadura.cjs` conferiu 70.080 quadros, 11.712 de pega conjunta. Os 34 testes existentes de prontidão, elenco e empunhadura passaram.

Unity validation: NOT RUN
Reason: alteração do protótipo JavaScript
Command attempted: nenhum comando Unity
Residual risk: Unity compile not validated locally
