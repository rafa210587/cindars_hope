# Serviços conquistados com os moradores

A matriz compara os 23 serviços das últimas etapas de amizade. As campanhas de teste começam em estado controlado. Em cada comparação, o motor recebe o mesmo pedido antes e depois de obter a permissão e retomar os dados serializados. Nos favores, o teste posiciona o personagem no local indicado pela agenda. Os resultados cobrem transações e efeitos. A conquista orgânica das 69 etapas e o percurso físico até cada balcão têm cobertura separada. [Testes reproduzíveis](../../testes/servicos-dos-moradores.test.cjs)

**Uma origem completa no Chromium.** Parti da fazenda com 100 moedas, cortei madeira, caminhei até Pip pela agenda da cidade e fiz os três pedidos pela interface. A primeira entrega levou a amizade a 15. Conversar e presentear nos dois dias seguintes levou a 35, incluindo o aniversário de Pip no dia 3. A conversa do segundo pedido e a devolução da carta concluíram a cadeia com 51 de amizade, a mochila remendada e 519 moedas. Enviei três madeiras pela remessa expressa, recebi quatro moedas líquidas e confirmei 523 após reabrir a campanha. A caixa estava vazia e o serviço continuava liberado. Os três pedidos pagaram 419 moedas uma única vez. [Percurso e saldos](campanha-pip-organica.json)

**Outra origem pela agenda da cidade.** Em uma campanha separada, Tovin recebeu o formulário carimbado no dia 1. A amizade chegou a 32 no dia 8. Localizei Yael às 21h20 e entreguei o testemunho no dia 9. Pip, Sylveth, Eiran, Dagna e Alaric assinaram a carta. Com 49 de amizade e 744 moedas, reabri a campanha, caminhei até a mesa de emissão no escritório e paguei 130 pela licença, cujo preço comum é 200. A segunda recarga preservou a licença e as 614 moedas. Houve uma interrupção do roteiro quando Tovin mudou da praça para o escritório. A campanha continuou do mesmo checkpoint, com os itens e o saldo obtidos jogando. [Percurso de Tovin](campanha-tovin-organica.json) · [Checkpoint reutilizável](checkpoint-tovin-organico.json)

| Morador | Serviço | Efeito exercitado |
|---|---|---|
| Brumdar | `service_unlock_brumdar_tempering` | 8 moedas recuperam até 20 de integridade. Uma espada em 89 chega a 100. Uma espada íntegra ou saldo de sete preservam o favor e o ouro. |
| Ozzra | `service_unlock_ozzra_scrolls` | Uma compra de 50 fornece um pergaminho. A leitura recupera vida e consome a unidade. Seu valor de remessa é 40. |
| Thalindra | `service_unlock_thalindra_double_analysis` | A mesma análise de uma glândula custa 80 antes e 40 depois. |
| Sylveth | `service_unlock_sylveth_offseason_trade` | A pimenta solar de Brasa passa a poder ser comprada em Semeio. |
| Eiran | `service_unlock_eiran_animal_boarding` | Uma galinha com seis dias de abandono recebe cuidado por 15 moedas. Produz um ovo no amanhecer seguinte. |
| Gruta | `service_unlock_gruta_daily_dishes` | Entrega uma omelete. O jogador pode comê-la e recuperar saciedade. |
| Dagna | `service_unlock_dagna_vein_map` | Indica o andar 9 ainda com minério. Descarta o 14 esgotado e o 26 de outra incursão. |
| Zrix | `service_unlock_zrix_rescue_discount` | O resgate desconta 30 em vez de 50 dos pertences restaurados. Repetir o pedido não paga uma segunda vez. |
| Hund | `service_unlock_hund_board_bonus` | Três derrotas após o aceite pagam 100 em vez de 80 pelo contrato de caça. |
| Mirela | `service_unlock_mirela_backpack_upgrade` | A capacidade passa de 40 a 48 e o último espaço aceita seleção. |
| Tovin | `service_unlock_tovin_farm_charters` | A licença passa de 200 para 130. Um trigo ouro vendido na barraca rende 26 em vez de 24, mesmo após emitir a licença. |
| Corvus | `service_unlock_corvus_blessing` | A bênção leva a barreira de 0 a 15. |
| Mara | `service_unlock_mara_preferred_registry` | Com selo, o registro custa 65 em vez de 100. Despachar dez trigos ouro rende 264 em vez de 252. |
| Nimble | `service_unlock_nimble_move_discount` | Com o nível de bolso, construir o celeiro custa 56 em vez de 70. A obra termina no dia seguinte. O protótipo aplica o desconto à construção. |
| Gurd | `service_unlock_gurd_heavy_cleanup` | Reabre três coletas após esgotar o bosque. Três cortes rendem seis madeiras e a quarta tentativa é bloqueada. |
| Yael | `service_unlock_yael_book_order` | Com o passe noturno, o tomo custa 100 e chega em um dia. A encomenda comum custa 200 e demora três dias. |
| Pip | `service_unlock_pip_express_runs` | Com saldo zero e três trigos na caixa registrada, credita 33 líquidos, registra três vendas e esvazia a remessa. O amanhecer não repete o crédito. |
| Alaric | `service_unlock_alaric_extended_patrol` | Um andar sem armadilha preserva a patrulha. No andar seguinte, uma armadilha ativa é neutralizada e a cobertura é consumida. |
| Renko | `service_unlock_renko_rotating_rare_stock` | Três dias oferecem essência arcana por 94, núcleo glacial por 57 e escama por 175. Os valores de remessa são 75, 45 e 140. |
| Liora | `service_unlock_liora_rest_song` | A canção leva mana e vigor de 2 para 27. |
| Orlan | `service_unlock_orlan_reserved_room` | Com a chave, o descanso gratuito avança um dia e recupera a vida até o limite. |
| Savra | `service_unlock_savra_antidote_bench` | Consome uma glândula ao preparar o antídoto. Usar o antídoto remove o veneno ativo. |
| Maelor | `service_unlock_maelor_night_guide` | A lente, na noite do sétimo dia, concede acesso ao caminho de Nyx. |

## Os 419 de Pip

O catálogo C# guarda ouro e XP **base**. Ao criar a missão, o Unity calcula separadamente para cada moeda de recompensa `floor(base × (1 + 0,08 × nível da missão))`. O registrador usa o valor calculado como quantidade a entregar. O navegador recebe os mesmos valores-base e aplica essa fórmula uma vez. Os níveis e as bases de ouro e XP conferiram nas 69 etapas dos 23 moradores. A spec de Pip vincula a recompensa ao nível de referência da missão, independentemente do nível alcançado pelo protagonista ao entregar. [Catálogo e montagem da missão](../../../Assets/_Game/Scripts/Quests/NpcChains/NpcQuestChainCatalog.cs#L291) · [Fórmula](../../../Assets/_Game/Scripts/Quests/QuestInstance.cs#L55) · [Registro da quantidade](../../../Assets/_Game/Scripts/Quests/Runtime/QuestDynamicInstanceRegistrar.cs#L77) · [Spec Fable 70](../../../.specs/implementados/spec_fable_70_npc_side_quest_chains_wave2.md#L355)

| Etapa | Nível da missão | Ouro base → recebido | XP base → concedido pela missão |
|---|---:|---:|---:|
| Encomenda de sementes | 4 | 25 → 33 | 25 → 33 |
| Fantasma do jardim | 14 | 55 → 116 | 70 → 148 |
| Carta trocada | 25 | 90 → 270 | 140 → 420 |
| Total | | **170 → 419** | **235 → 601** |

O prêmio total de Pip é o **menor dos 23**. As duas cadeias seguintes são Eiran (469) e Orlan (511). A mediana é Savra (734) e a maior é Maelor (1.518). As outras somam Sylveth 519, Nimble 573, Mara 632, Tovin 644, Gruta 654, Gurd 670, Thalindra 678, Renko 710, Dagna 748, Mirela 843, Alaric 851, Liora 874, Brumdar 891, Corvus 956, Hund 964, Zrix 979, Yael 993 e Ozzra 1.092. São totais calculados a partir do catálogo. O dia 3 foi observado nas duas campanhas orgânicas de Pip. O tempo de conclusão dos outros moradores depende de amizade, atos e objetivos e não foi medido nesta comparação.

A primeira entrega e os dois presentes seguintes, incluindo o aniversário no dia 3, colocaram Pip acima dos 30 pontos de amizade exigidos pelas etapas 2 e 3. Os 419 são pagos uma única vez e a conclusão sobrevive à recarga. Em dias futuros o jogador pode usar o serviço de remessa, que paga pelos próprios produtos, descontando a taxa do carteiro. [Histórico financeiro e conclusão salva](campanha-pip-organica.json)

**Decisão.** Mantivemos a curva canônica. Se o prêmio de chegada estiver antecipando compras, duas alternativas de design são espaçar a terceira entrega por um evento do calendário, mantendo o ouro total, ou reduzir somente a base da terceira etapa de Pip, mantendo a rota social rápida. Qualquer teste dessas opções deve acompanhar em qual dia uma campanha nova consegue pagar uma obra e comparar esse dia ao de uma campanha dedicada ao cultivo.
