# Sprites em jogo e comparação de combate

Cada prancha traz a versão anterior à esquerda e a versão atual à direita, com os mesmos quadros da marcha (4 e 16) e do trabalho (4, 8, 12 e 20). A captura é a prévia de campanha. As cabeças e os adornos vêm das folhas existentes. O tronco recebe cinco vistas, com espelhamento, e os braços e pernas usam peças articuladas por personagem.

As 432 sequências foram comparadas com a versão anterior. A altura central mediana e o porte foram conferidos por direção. Uma diferença entre arquivos não comprova qualidade artística. A inspeção visual foi por amostras das oito direções. A revisão independente inicial de Alaric, Mella, Hess, Zrix e Peregrino indicou perda do laço e da capa. A revisão seguinte preserva os painéis dorsais anteriores e foi reinspecionada na grade. A integração em campanha reproduziu as 432 sequências da proposta. Os retratos e o porte permanecem os da revisão anterior.

## Combate na caverna

Na [galeria](../../elenco.html?atlas27=1&luta=npc_alaric), selecione um personagem, Ataques ou Habilidades e o rumo. Em Ataques, a fileira de cima mostra o leve e a de baixo o pesado. À direita está o desenho atual. [Os vídeos de armaduras](../../elenco.html?atlas27=1&armaduras=npc_savra) mostram cinco trajes e a volta ao original nas oito direções.

O batedor kobold é controlado pela simulação. As habilidades foram isoladas uma por vez, com as demais em recarga. Os dois lados usam os efeitos já revisados. As técnicas de proteção não precisam reduzir PV. As comparações conferem direção, tempo, pulsos e PV do alvo. A coluna esquerda usa o lado revisado da captura anterior, em Library/CiclosPorte. A revisão visual amostrou os 27 pares de impacto. O [motivo vertical das costas de Savra](savra-costas.png) foi restaurado em NE, N e NO. O clarão no impacto de Dagna dificulta conferir a silhueta em um único quadro.

[Dados dos ataques](ataques/relatorio.json) · [Ciclos e pulsos](ciclos/ciclos.csv) · [Verificação dos atalhos](saltos.json)

| NPC | Ofício | Porte | Margem mínima | Alturas medianas mantidas |
|---|---|---:|---:|---:|
| [npc_alaric](revisao/npc_alaric.png) | guard | 54 | 41 px | 16/16 |
| [npc_corvus](revisao/npc_corvus.png) | listen | 50 | 47 px | 16/16 |
| [npc_dagna](revisao/npc_dagna.png) | examine | 40 | 63 px | 16/16 |
| [npc_eiran](revisao/npc_eiran.png) | tend | 50 | 47 px | 16/16 |
| [npc_gruta](revisao/npc_gruta.png) | cook | 60 | 22 px | 16/16 |
| [npc_hess](revisao/npc_hess.png) | craft | 60 | 36 px | 16/16 |
| [npc_hund](revisao/npc_hund.png) | guard | 55 | 35 px | 16/16 |
| [npc_liora](revisao/npc_liora.png) | play | 50 | 57 px | 16/16 |
| [npc_maelor](revisao/npc_maelor.png) | listen | 50 | 53 px | 16/16 |
| [npc_mara](revisao/npc_mara.png) | read | 51 | 64 px | 16/16 |
| [npc_mella](revisao/npc_mella.png) | trade | 52 | 26 px | 16/16 |
| [npc_mirela](revisao/npc_mirela.png) | craft | 53 | 33 px | 16/16 |
| [npc_nimble](revisao/npc_nimble.png) | craft | 35 | 60 px | 16/16 |
| [npc_orlan](revisao/npc_orlan.png) | read | 53 | 26 px | 16/16 |
| [npc_ozzra](revisao/npc_ozzra.png) | examine | 35 | 66 px | 16/16 |
| [npc_pip](revisao/npc_pip.png) | deliver | 35 | 67 px | 16/16 |
| [npc_renko](revisao/npc_renko.png) | trade | 35 | 67 px | 16/16 |
| [npc_savra](revisao/npc_savra.png) | examine | 60 | 34 px | 16/16 |
| [npc_sylveth](revisao/npc_sylveth.png) | tend | 50 | 63 px | 16/16 |
| [npc_thalindra](revisao/npc_thalindra.png) | read | 50 | 50 px | 16/16 |
| [npc_tibbet](revisao/npc_tibbet.png) | tend | 35 | 61 px | 16/16 |
| [npc_tovin](revisao/npc_tovin.png) | read | 35 | 59 px | 16/16 |
| [npc_vaalara_wanderer_01](revisao/npc_vaalara_wanderer_01.png) | examine | 35 | 65 px | 16/16 |
| [npc_nymiriano](revisao/npc_nymiriano.png) | listen | 50 | 47 px | 16/16 |
| [npc_velorin](revisao/npc_velorin.png) | listen | 50 | 64 px | 16/16 |
| [npc_yael](revisao/npc_yael.png) | trade | 50 | 64 px | 16/16 |
| [npc_zrix](revisao/npc_zrix.png) | examine | 60 | 46 px | 16/16 |

## Resultado da integração

O cenário registrou 432 ataques e 2.592 ciclos com 3.488 pulsos. A montagem gerou 27 vídeos de ataques e 324 de habilidades. O navegador decodificou os 351 arquivos e verificou 2.808 saltos nas oito direções. Os 432 arquivos de marcha e trabalho da captura final permaneceram idênticos aos da proposta. Os nove processos de captura que permaneceram ociosos foram encerrados após a conferência dos registros. A inspeção humana de todos os quadros permanece aberta.
