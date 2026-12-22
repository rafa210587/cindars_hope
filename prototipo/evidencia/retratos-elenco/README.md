# Retratos e conversas de Vaalara

A referência de identidade é o personagem articulado exibido no jogo. Comparei a pose de repouso voltada para sudeste com o busto e as quatro variações. Cada quadro mostra o personagem, o neutro em destaque e as expressões de desdém, alegria, irritação e afeto. Os recortes de interface têm transparência, contorno escuro e a base na cintura. Os dois balcões genéricos de comércio não são personagens articulados.

| Elenco | Antes | Depois |
| --- | --- | --- |
| Alaric a Nimble | [Comparação inicial](antes-1.png) | [Conjunto atual](elenco-1.png) |
| Nymirian a Zrix | [Comparação inicial](antes-2.png) | [Conjunto atual](elenco-2.png) |

## Arte substituída ou criada

| ID | Referência observada e decisão |
| --- | --- |
| npc_corvus | [Três direções do modelo](rig-corvus.png). O retrato anterior seguia o marfim da abertura. Restaurados manto azul com borda dourada, gola marfim, faixa, barba branca e cajado dourado com gema verde. Cinco expressões distintas. |
| npc_vaalara_wanderer_01 | O sprite pequeno usado como retrato foi substituído por bustos de capuz azul ardósia, pele oliva e gola alta. |
| npc_nymiriano | Faltava o retrato. Mantidos pele azul, rabo de cavalo branco, joia frontal e túnica azul-petróleo. |
| npc_zrix | O novo perfil evidencia os dois chifres, a face escamosa, o focinho alongado, o capuz e o pergaminho. |
| npc_velorin | Cajado de madeira com gema verde e manto cinza. O articulado compartilha a base da cabeça com Corvus. O contraste dos tecidos e metais diferencia os dois. |
| npc_maelor | Tom de pele cinza-azulado mais claro, franja curta preta e cristal azul sobre roupa escura. |
| npc_sylveth | Folhas no cabelo acobreado, trança, olhos verdes e túnica verde com bordas douradas. |

## Arte mantida depois da comparação

| IDs | Elementos comuns à figura e ao retrato |
| --- | --- |
| npc_alaric, npc_brumdar, npc_dagna | Elmo azul e ouro, barba ruiva do ferreiro e tranças com armadura da mineradora, respectivamente. |
| npc_eiran, npc_gruta, npc_gurd | Roupa verde e orelhas pontudas, cabelo ruivo e avental vermelho, pele verde e tiras de couro. |
| npc_hess, npc_hund, npc_liora | Chifres e escamas, presas e gola escura, capuz violeta e harpa. |
| npc_mara, npc_mella, npc_mirela | Coque e casaco verde-azulado, lenço laranja e avental, cachos e traje colorido. |
| npc_nimble, npc_orlan, npc_ozzra | Cabelo ruivo e colete, bigode e avental, cabelo azul e frascos. |
| npc_pip, npc_renko, npc_sael | Mochila e cabelo ruivo, capuz verde e pena, pele azul e chifres. |
| npc_savra, npc_thalindra, npc_tibbet | Escamas verdes e avental, cabelos prateados e azul, vela e topete verde. |
| npc_tovin, npc_yael | Óculos e barba roxa, pele azul e cabelos brancos. |

## Verificação

- [Templo no desktop](retrato-corvus-1280.png) e [no celular](retrato-corvus-390.png). Cenário de teste com amizade alta, por isso a expressão é de afeto. As três decisões de Corvus persistiram depois da recarga.
- Na raiz, executar `node prototipo/testes/navegador.cjs --retratos-elenco`. O navegador decodificou 150 arquivos distintos. O teste monta o painel real em estado controlado para 30 IDs × 5 expressões em 1280×800, 390×844 e 320×640. Verifica identidade, estado da expressão, largura e interseções entre rosto, nome, fala e botão de fechar. Cobre ainda uma visita de Pip e quatro testemunhas da Fonte em cada largura.
- Para repetir as capturas do templo, executar `node prototipo/testes/navegador.cjs --cenas-corvus` com PROTO_PREVIA_CORVUS=1. As imagens são gravadas em Library.
- O painel usa o mesmo catálogo do diário, do calendário, do mapa de vínculos e da feira. O teste de disposição cobre os diálogos, sem certificar todos os painéis auxiliares ou cada tradução e fala do enredo. A comparação é de identidade em repouso. As peças, o ciclo de caminhada, as cenas da abertura e a Unity ficaram intactos.
