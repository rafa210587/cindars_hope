# Elites, dano e tempo para reagir

**O campeão orc e um gnomo comum do andar 65 caíam em dois golpes da mesma espada.** O catálogo dá 260 PV de base ao campeão e 72 ao gnomo. O protótipo comprimia esses valores para 102 e 87 PV já com a progressão do andar. Também existia um segundo problema. A campanha identificava as espécies classificadas como elite no bestiário, mas o gerador web ainda não criava as cinco variantes que podem surgir em uma vaga comum.

## Três percursos no Chromium

| Percurso | O que aconteceu |
|---|---|
| Campeão orc Protegido, andar 65, herói nível 63 | Da fazenda até o marco 65, o jogador enfrentou o bando com espada de aço e a Nova de Gelo que já havia aprendido. O campeão de **398 PV** consumiu sua proteção, completou **seis ataques** e caiu **21,08 s** depois do primeiro dano. A travessia gastou seis das 20 poções da mochila e terminou com 100 PV. Ao reabrir, a mesma criatura estava morta e a proteção seguia consumida. [Gravação](campeao-confronto.webp) · [Ações e checkpoint](campeao-percurso.json) |
| Golem Volátil, andar 65, mesmo herói | Sem beber poções, o jogador morreu com o golem ainda em **15/111 PV**. Uma nova cópia do mesmo save chegou à mesma vaga. O jogador bebeu três poções, abateu o golem em **6,41 s** desde o primeiro dano e terminou com **63 PV**. A zona de explosão surgiu onde o golem caiu. O save reaberto conservou a morte. [Tentativa sem cura](golem-percurso.json) · [Tentativa com cura](golem-provisoes-percurso.json) · [Explosão em jogo](golem-explosao-confronto.webp) |
| Assassino Veilkin do Vazio Protegido, andar 75, herói nível 64 | O cajado e as magias do checkpoint R18 enfrentaram a mesma vaga em duas execuções. Com 123 PV e o flanco já implementado, ele caiu em **0,44 s**, antes de atacar. Com a vida da ficha preservada, ele nasceu com **196 PV**, resistiu ao primeiro status, atacou e caiu em **1,35 s**. O grupo deixou o personagem com 50 PV. O save conservou a proteção gasta e a derrota. [Execução de 123 PV](assassino-percurso.json) · [Execução de 196 PV](assassino-final-percurso.json) · [Animação](assassino-final-confronto.webp) |

Os percursos acima usaram o mapa, cliques para caminhar, atalhos de ataque e a interface da mochila em cópias integrais de saves já conquistados. O controlador leu a posição da criatura para guiar a marcha. As perdas de PV e os gastos de poção do percurso incluem os demais membros do bando. Esses ensaios paralelos ficaram fora do relógio da campanha principal.

## Mesma arma, mesmo piso e mesmo personagem

Em **72 confrontos por versão**, o Chromium carregou o personagem de nível 64, regenerou cópias de bancada em três sementes por piso e isolou um integrante realmente gerado por vez. As demais criaturas ficaram seladas durante a medição. Cada par começou no mesmo corredor, com os mesmos atributos, arma íntegra, vigor, mana, posição e cadência de entrada. A espada de aço e o golpe físico de cajado começaram a 36 px. O arco meteórico começou a 140 px. Um quarto controle esperou por 12 segundos a 140 px para medir o que acontecia quando o personagem permitia o ataque. Os ensaios avançaram em passos simulados de 50 ms no navegador. A duração dos abates conta do primeiro dano até a queda.

| Espécie | Piso | PV antes → depois | Espada antes → depois | Arco antes → depois | Cajado antes → depois |
|---|---:|---:|---:|---:|---:|
| Campeão orc | 65 | 102 → 318 | 0,40 → 1,60 s | 0,40 → 1,60 s | 0,50 → 2–2,50 s |
| Gnomo comum | 65 | 87 → 87 | 0,40 → 0,40 s | 0,40 → 0,40 s | 0,50 → 0,50 s |
| Fera rúnica comum | 65 | 96 → 96 | 0,40 → 0,40 s | 0,40 → 0,40 s | 0,50 → 0,50 s |
| Assassino Veilkin | 80 | 102 → 161 | 0,40 → 0,40–0,80 s | 0,40 → 0,40–0,80 s | 0,50 → 1 s |
| Lâmina sombria drow comum | 80 | 103 → 103 | 0,40 → 0,40 s | 0,40 → 0,40 s | 0,50 → 0,50 s |

O campeão passou de zero ataques concluídos em nove duelos ativos para nove duelos com uma resposta de 5 PV. O assassino completou a primeira ação em cinco das nove repetições novas. A 140 px, o arqueiro conseguiu eliminá-lo antes da resposta nas três sementes. Em contato, o flanco retirou 7 PV quando conseguiu acertar. O outro controle comum do 80, o Phasewalker, recebeu um afixo em uma das sementes da nova geração. Os registros distinguem essa vaga. A relação entre arma, distância e janela de preparação explica por que uma elite pode ser um alvo fácil para quem a vê de longe. [Antes](antes.json) · [Apenas flanco e afixos](flanco-antes-da-vida.json) · [Depois](depois.json)

## Elites procedurais e respostas do jogador

A chance é **8% por vaga elegível** a partir do andar 6. O hash usa mundo, incursão, andar, índice e espécie, com a mesma regra do gerador Unity. Em 408 mapas, houve 1.493 afixos em 19.186 vagas elegíveis (7,78%). Nenhum saiu nas 1.560 vagas examinadas dos andares 1 e 5. Dez dos 360 mapas elegíveis ficaram sem um afixo. Cinquenta e nove criaturas reuniram as duas condições de pertencer a uma espécie de elite e receber um afixo procedural. Nascer como elite de espécie preserva sua vida autorada. O afixo adiciona 25% aos atributos do indivíduo. Para os tipos de essência identificados, a chance comum de 8% passa a 10%. [Fontes e entrega de essências](../essencias/resultado.md) [Distribuição por profundidade](distribuicao.json) · [Regras canônicas de afixo](../../../../../Assets/_Game/Scripts/Enemy/EliteAffix.cs) · [Catálogo de espécies](../../../../../docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md)

Em dez pares adicionais, duas criaturas da **mesma espécie e do mesmo andar** nasceram em vagas distintas da mesma semente. Uma tinha afixo e a outra era comum. O herói permaneceu a 36 px com a espada de aço e atacou ou esperou 12 s. Com ataque ininterrupto, todas caíram em 0,40 s. A explosão Volátil ainda retirou 4 PV após a morte. Ao esperar, a criatura afixada causou 10–44 PV de dano total, comparados a 3–20 na vaga comum. A variante Frenética soltou o primeiro ataque em 0,55 s e sua contraparte em 0,70 s. [Pares individuais](pares-de-afixos.json)

- **Frenético** prepara e recupera ataques em 1/1,30 do tempo. **Blindado** acrescenta 50% à defesa aprimorada e à postura.
- **Vampírico** recupera 25% da vida efetivamente retirada por um golpe ou projétil. Escudo que absorve todo o dano impede a cura.
- **Volátil** anuncia por 0,8 s uma explosão ao morrer. O círculo usa o mesmo raio de 2,2 tiles aplicado para acertar. Há tempo para sair da área. A explosão funciona também se um rival dá o golpe final.
- **Protegido** resiste ao primeiro status. O dano do golpe ainda entra. Reabrir o save conserva a carga gasta.
- O **Assassino Veilkin do Vazio** anuncia o local do flanco. O destino fica travado durante a preparação, requer terreno livre e desiste se outra criatura ocupar a posição. Um acerto pelas costas silencia as conjurações por 2 s. Virar, esquivar e usar Nova de Gelo produzem resultados diferentes. Revelação e golpes de área bloqueiam outro salto por 3 s.

O teste histórico das Ruínas conserva os mesmos hashes de mapa, posições, espécies e recursos ao projetar as vagas novas sobre os atributos anteriores. Uma regressão específica reabriu o snapshot antigo com os mesmos 81 PV e sem gerar um afixo tardio. O registro de combate agora conta espécies de elite, indivíduos afixados e a sobreposição. Registros antigos conservam seu alcance original. [16 testes focais](regressoes.txt) · [Regra da caverna persistente](../../../../../docs/decisions/ADR-0005-cave-stable-run-and-replay.md)

Ainda faltam percursos de campanha com personagens menos avançados contra cada uma das cinco variantes e partidas que comparem as três armas com provisão equivalente desde o começo. Esta rodada isolou duas espécies e demonstrou os afixos em três encontros de campanha.
