# N6 e N7 · Elenco e relações antes da revisão social

**Contém spoilers.** Levantamento estático da árvore de trabalho local sobre `845e6786`, com arquivos modificados e novos já presentes. O commit sozinho não reproduz esta amostra. A análise antecede os novos retornos de N6–N12. Não mede acesso em partida, recarga, frequência ou aceitação humana.

## Como ler as fichas

Comparei os [segredos de Semeio e Brasa](../../docs/design/lore/SEGREDOS_SEMEIO_BRASA.md) e [Véu e Gelo](../../docs/design/lore/SEGREDOS_VEU_GELO.md) com os [perfis do primeiro semestre](../perfis-semeio-brasa.js), [do segundo](../perfis-veu-gelo.js) e as [cenas pessoais](../cenas-moradores.js). As metas e as propostas dos guias mantêm caráter editorial. A coluna de pistas reúne a referência e a ação local, sem pressupor que o jogador conheça o segredo. Para os dois visitantes, usei a meta observável no ofício. Não há ficha sazonal ou segredo equivalente nos guias.

O catálogo tem 69 pedidos de 23 moradores e 11 cenas de confiança de cinco outros. Nas 80 cenas há 162 alternativas. As fichas detalham a última cena de cada sequência. Os números são ajustes diretos de amizade antes do piso zero, da recompensa e da repercussão. O último campo mostra a rota de [ofício](../escolhas-oficios.js), a etapa de origem e o interlocutor. Uma rota da etapa 1 não comprova retorno da etapa 3.

Para cada marca de escolha procurei seu texto literal nos demais arquivos `prototipo/*.js`, sem subpastas. Das 168 ocorrências, 87 não tinham outra menção (84 de 165 nomes distintos). **Ø** indica essa lacuna na alternativa. Não exclui efeitos genéricos, leitura dinâmica ou uso de outro campo. **F** indica referência nas [falas contextuais](../aldeia-dados.js), **R** em [reações](../reacoes-moradores.js), **O** em ofícios e **C** em [continuidade](../continuidade.js). Uma referência é candidata a retorno, sujeita a condições e prioridade. Para refazer a contagem, percorrer `CenasMoradores.ids`, `get(id).choices` e cada entrada de `flags`, sem deduplicar antes de contar ocorrências.

| Morador e meta | Segredo e pista | Última cena, decisões e amizade | Ofício e interlocutor |
|---|---|---|---|
| **Pip** · Aprender um atalho para cada porta. | Espera a carta da mãe. O carimbo e a assinatura desmentem a visita negada por Gruta. | `sq_pip_3`<br>`cobrar` Pip +5, Gruta -4 **FR**<br>`juntos` Pip +3, Gruta +3 **R**<br>`esperar` Pip -2, Gruta +4 **F** | Sem rota própria |
| **Velorin** · Dar a cada vizinho uma vez de falar na Câmara. | Sabe mais da fundação do que admite. Na ata, voto contrário e autorização coexistem. A última escolha trata da lápide. | `trust_npc_velorin_2`<br>`escolheu` Velorin +2, Tibbet +2 **Ø**<br>`camara` Velorin +2, Tibbet -1 **Ø** | `minutes` (1) → Tovin |
| **Sylveth** · Fazer florir um canteiro em cada quintal. | Guardou o envelope da safra perdida. O feijão reconhecido antecede a raiz sobre o cano de Bento. | `sq_sylveth_3`<br>`cavar` Sylveth +2, Hund +1 **Ø**<br>`replantar` Sylveth +1 **Ø** | `bloom` (2) → Tibbet |
| **Eiran** · Ensinar a guarda a ler rastros antes de sair em caça. | Abriga a cria que pressentiu o perigo. A reação dos bichos interessa a Savra. O destino da cria é opcional. | `sq_eiran_3`<br>`soltar` Eiran +2 **O**<br>`ficar` Eiran +3 **O** | `tracks` (3) → Savra |
| **Mirela** · Cortar roupas de festa em que se possa correr. | Borda os nomes dos pagantes por dentro. Na prova, a manga pode revelar o nome de Pip. | `sq_mirela_3`<br>`contar` Mirela +2, Pip +3 **Ø**<br>`deixar` Mirela +3 **Ø** | `ribbon` (1) → Savra |
| **Liora** · Ouvir a plateia continuar sozinha quando faz uma pausa. | Poupa para a comédia e teme perder a plateia. O sonho indica ruas da febre. O aviso a Savra não confirma uma estreia. | `sq_liora_3`<br>`savra` Liora +3, Savra +3 **Ø**<br>`comedia` Liora +5, Gruta +2 **Ø** | Sem rota própria |
| **Savra** · Ter um vizinho em cada rua que saiba quando chamar ajuda. | Relaciona Nela aos outros doentes. A mancha de chá identifica a cópia do diagnóstico alterado, sem identificar o autor. | `sq_savra_3`<br>`mara` Savra +3, Mara +2, Corvus -2 **Ø**<br>`provas` Savra +1 **Ø** | `hours` (1) → Mara |
| **Brumdar** · Fazer um martelo que aguente todas as galerias de Dagna. | O cabo esconde o crédito da aprendiz. O molde antecipa as iniciais descobertas na desmontagem. | `sq_brumdar_3`<br>`credito` Brumdar +3, Dagna +2 **O**<br>`guardar` Brumdar +2 **O** | `stamp` (3) → Dagna |
| **Sael** · Ensinar Pip a prever a hora de recolher as redes. | Oferece um peixe ao rio e silencia sobre sua origem. A caixa dos tubos contém respostas lacradas para Maelor. | `trust_npc_sael_2`<br>`maelor` Sael +2, Maelor +3 **O**<br>`depois` Sael +2 **O** | `post` (2) → Maelor |
| **Renko** · Encontrar freguês até para a última peça da prateleira. | O pote sugere que financia o pão de Mella. A venda de cera ao templo no sumiço de Dário é outra pista. | `sq_renko_3`<br>`tovin` Renko +2, Tovin +3, Corvus -2 **Ø**<br>`recibo` Renko +3 **Ø** | `batch` (1) → Mella |
| **Zrix** · Dar a todo viajante um jeito de voltar para casa. | O guia menciona devedores. No andar 40, a rota apagada protege uma patrulha viva. Alaric quer fechá-la. | `sq_zrix_3`<br>`proteger` Zrix +4, Alaric -2 **Ø**<br>`alaric` Zrix -3, Alaric +3 **Ø** | `atlas` (1) → Thalindra |
| **Yael** · Fazer cada encomenda chegar às mãos certas. | Vendeu a escuta de Mella, Gurd e Nela para recuperar a memória de Ilessa. À noite admite que falta a terceira cópia. | `sq_yael_3`<br>`particular` Yael +3, Gurd +3, Hund +2, Mella -2 **FR**<br>`mara` Yael -3, Tovin +4, Mara +3 **FR** | `coat` (1) → Mirela |
| **Dagna** · Reconhecer uma escora cansada antes que a madeira ceda. | Trocou o turno com Bento e emprega o adicional na manutenção. A escora põe em questão quem recebe o crédito. | `sq_dagna_3`<br>`bento` Dagna +3, Hund +2 **O**<br>`dagna` Dagna +4 **O** | `beam` (3) → Brumdar |
| **Thalindra** · Guardar as vozes da cidade com a permissão de quem fala. | Recompôs o que prometeu destruir. A melodia de Liora escapa antes da confissão pela gravura. | `sq_thalindra_3`<br>`liora` Thalindra +2, Liora +2 **R**<br>`guardar` Thalindra +4 **Ø** | `margin` (1) → Maelor |
| **Mella** · Pôr pão na mesa de cada casa antes do trabalho. | Dobra o pão no luto pelo marido. A mó abre a lembrança. O livro aponta o cliente oculto. O aniversário dela é outra data. | `trust_npc_mella_2`<br>`renko` Mella +2, Renko +1 **O**<br>`guardar` Mella +2, Renko +2 **O** | `loaves` (2) → Renko |
| **Nimble** · Assentar um piso que aguente todos os hóspedes de Orlan dançando. | A madeira da casa de Pip se regenera. A tábua e a comparação antecedem o vaso ou a medição. | `sq_nimble_3`<br>`vaso` Nimble +2, Pip +3 **F**<br>`medir` Nimble +3 **F** | `measure` (2) → Orlan |
| **Corvus** · Encontrar palavras que ajudem quem vem ao templo de mãos vazias. | Retirou a página de Dário e guarda a lista. A assinatura leva à cópia para Mara ou à vigília. | `sq_corvus_3`<br>`copiar` Corvus -3, Mara +3 **FR**<br>`vigiar` Corvus +3 **F** | `vigil` (1) → Velorin |
| **Mara** · Fazer cada família sair do cartório sabendo o que assinou. | Busca sem saber que se trata da mãe. Pedidos repetidos antecedem a retificação. Parentesco exige a escritura. | `sq_mara_3`<br>`publico` Mara +3, Tovin +2, Alaric +2, Corvus -2 **R**<br>`esperar` Mara -1, Corvus +2 **Ø** | `receipt` (1) → Yael |
| **Tibbet** · Levar flores até às covas que ninguém visita. | Vela os mortos e cultua Nyx. A lua sob a gola distingue a revelação da simples vigília. | `trust_npc_tibbet_3`<br>`guardar` Tibbet +5 **F**<br>`incentivar` Tibbet +2 **F**<br>`contar` Corvus +3, Tibbet -150 **FR** | Sem rota própria |
| **Gurd** · Desobstruir os caminhos sem partir uma só viga. | Treina para salvar Hund. O muro revela o treino. Na taverna, a provocação contra o irmão testa o jogador. | `sq_gurd_3`<br>`apartar` Gurd +1, Alaric +3 **Ø**<br>`deixar` Gurd +4, Hund +2, Alaric -2 **Ø** | `brace` (1) → Hund |
| **Ozzra** · Descobrir por que a mesma mistura muda com a hora. | O pano escuro e o resfriamento expõem a retirada do cristal do incensário. Os cristais do Véu trazem nova decisão. | `sq_ozzra_3`<br>`camara` Ozzra +2, Velorin +2, Alaric +2, Corvus -2 **Ø**<br>`yael` Ozzra +1, Yael +3 **Ø** | `tide` (1) → Sael |
| **Hess** · Fazer uma correia que acompanhe a respiração de quem canta. | Agradece à pele pela memória do animal. Mirela pede silêncio. Depois, ela e Liora divergem sobre a correia. | `trust_npc_hess_2`<br>`curta` Hess +2, Liora +1 **O**<br>`longa` Hess +1, Mirela +2 **O** | `leather` (2) → Mirela |
| **Hund** · Trazer a última carroça de volta antes de fechar o portão. | Sobreviveu a Bento e sabe que Nela ficou. A marca do ramal precede o reencontro com Gurd na ponte. | `sq_hund_3`<br>`troco` Hund +3, Gurd +3 **Ø**<br>`sozinhos` Hund +2, Gurd +2 **Ø** | `knock` (1) → Gurd |
| **Gruta** · Arranjar lugar para quem chega sozinho na hora da janta. | Prometeu buscar Pip e voltou sozinha. O banquete permite a confissão. A assinatura está na história de Pip. | `sq_gruta_3`<br>`guardar` Gruta +5 **F**<br>`pip` Gruta +2, Pip +4 **FR** | `tables` (1) → Orlan |
| **Alaric** · Garantir que cada sentinela tenha quem a renda na hora certa. | Assinou a patente de Pip sem autorização. O soldo dá a pista. Depois pergunta se terá apoio numa prisão. | `sq_alaric_3`<br>`sim` Alaric +4 **Ø**<br>`depende` Alaric +2 **Ø** | `patrol` (2) → Velorin |
| **Orlan** · Dar a cada viajante uma boa história para levar na partida. | Reconheceu Vaelrion. A conta dupla precede a abertura da caixa de Iria. | `sq_orlan_3`<br>`guardar` Orlan +3 **Ø**<br>`thalindra` Orlan +1, Thalindra +3 **Ø** | `supper` (1) → Gruta |
| **Tovin** · Fazer as duas vias de cada licença dizerem a mesma coisa. | Teve febre enquanto Mara dormia no arquivo. Yael esclarece o episódio. A lista ameaça expor pacientes. | `sq_tovin_3`<br>`riscar` Tovin +3 **FO**<br>`registrar` Tovin +2, Mara +3 **FO** | `carbon` (3) → Mara<br>`notice` (1) → Alaric |
| **Maelor** · Encontrar as palavras certas para responder a uma velha pergunta de Yael. | Pediu a Cindar que o deixasse para trás. À noite a lente revela a ordem na dobra da folha. | `sq_maelor_3`<br>`publicar` Maelor +2, Corvus +2 **FC**<br>`guardar` Maelor +5 **FC** | `reflection` (1) → Zrix |
| **Peregrino** · Documentar a travessia. | A ponte desenhada contrasta com o leito seco. A data não prova o motivo do apagamento da rota. | `ford` · datar a passagem ou vender a correção. Em `date_post`, botas secam sob o aviso tardio. Em `edition_keep`, Zrix deu o endereço para correções. | `ford` (1) → Zrix |
| **Nymirian** · Tornar legível a volta da Fonte. | As seis pedras têm verso liso. A orientação falha ao escurecer. | `markers` · entalhar ou vender guias. Em `touch_deep`, uma bengala percorre as seis marcas. Em `toll_rent`, acompanha quem não pode pagar. | `markers` (1) → Zrix |

Há 28 rotas de 27 titulares. Tovin tem duas. As rotas dos visitantes dependem dos registros de confiança em `chainLog`, fora das 80 cenas acima. Os exemplos dos visitantes incluem a segunda escolha com Zrix e o reencontro. Doze moradores tinham Ø em todas as alternativas finais. Em Mara e Thalindra só um lado da decisão final tinha referência. A marca de Tibbet traído também aparece em dimensões sociais, histórias, pedidos da Água e virada da Brasa.

## N7 · As 72 relações dirigidas

Cada linha abaixo vem de `lacos` em [relações](../relacoes-moradores.js). A coluna inversa informa todas as camadas encontradas ao trocar origem e destino. O traço indica ausência. **Presente** identifica um comentário previsto em [falas](../reacoes-falas.js) quando o destino recebe um presente. Não garante que esse comentário ganhe a seleção.

São 70 pares ordenados em 50 duplas. Vinte duplas têm os dois sentidos e 30 têm apenas um. São 29 relações de ofício, 21 de amizade, seis de dívida, quatro de família, quatro de rivalidade, quatro de segredo, duas de mentoria e duas de amor. Pip recebe 11 registros. Nimble, Ozzra e Sylveth não recebem nenhum. O Peregrino só recebe de Zrix. Nymirian está fora da rede mesmo trabalhando com Zrix.

| Nº | Origem → destino | Camada e força | Motivo | Inverso | Presente |
|---|---|---|---|---|---|
| 1 | Brumdar → Corvus | ofício +1 | Ouve o sino de baixo para localizar a vibração. | ofício +1 | — |
| 2 | Corvus → Brumdar | ofício +1 | Confia a Brumdar a hora em que a torre pode ficar em silêncio. | ofício +1 | Sim |
| 3 | Brumdar → Mirela | ofício +1 | Pede a Mirela um jeito de proteger o cabo sem tapar a madeira. | ofício +1 | — |
| 4 | Mirela → Brumdar | ofício +1 | Deixa ao ferreiro a decisão de onde termina o forro. | ofício +1 | — |
| 5 | Eiran → Hess | ofício +1 | Leva a Hess as marcas que o arreio deixou. | ofício +1 | — |
| 6 | Hess → Eiran | ofício +1 | Aprende a tirar a medida pelo passo do animal. | ofício +1 | — |
| 7 | Eiran → Orlan | ofício +1 | Reconhece na hospedaria o desconforto dos animais junto à parede. | ofício +1 | — |
| 8 | Orlan → Eiran | ofício +1 | Aceita testar a sugestão do tratador antes de mudar todos os quartos. | ofício +1 | — |
| 9 | Eiran → Savra | ofício +1 | Confia a Savra o que sente depois de cuidar de um bicho ferido. | ofício +1 | — |
| 10 | Savra → Eiran | ofício +1 | Pergunta pelo tratador quando acaba o curativo. | ofício +1 | Sim |
| 11 | Hess → Liora | ofício +1 | Ajusta a correia ao modo como Liora canta. | ofício +1 | Sim |
| 12 | Liora → Hess | ofício +1 | Ensina Hess a ouvir a fivela entre dois versos. | ofício +1 | — |
| 13 | Tovin → Renko | ofício +1 | Confere com Renko as marcas da cera antes de arquivar os recibos. | ofício +1 | — |
| 14 | Renko → Tovin | ofício +1 | Faz Tovin distinguir uma dobra de papel de uma falha no selo. | ofício +1 | — |
| 15 | Tovin → Yael | ofício +1 | Respeita os limites do depoimento de Yael. | ofício +1 | Sim |
| 16 | Yael → Tovin | ofício +1 | Cobra de Tovin a proteção que ele prometeu. | ofício +1 | Sim |
| 17 | Hund → Gurd | familia +3 | Irmãos Carvalho-Torto. “Tem troco?” | familia +3 | Sim |
| 18 | Gurd → Hund | familia +3 | Treina escondido para não ter de buscá-lo debaixo da terra outra vez. | familia +3 | Sim |
| 19 | Gruta → Pip | familia +3 | Criou o menino depois de prometer a Nela que o buscaria. | familia +2 | — |
| 20 | Pip → Gruta | familia +2 | A casa dele é a taverna. Ainda não sabe da última noite. | familia +3, segredo -1 | Sim |
| 21 | Gruta → Pip | segredo -1 | Esconde a assinatura no último envelope. | familia +2 | — |
| 22 | Hund → Pip | dívida +2 | Sobreviveu a Bento e não consegue explicar ao menino. | amizade +2 | — |
| 23 | Pip → Hund | amizade +2 | O guarda que sempre tem troco. | dívida +2 | — |
| 24 | Orlan → Pip | amizade +2 | Abre o escaninho vazio antes que ele precise pedir. | — | — |
| 25 | Alaric → Pip | dívida +2 | Assinou a patente de mensageiro sem autorização. | — | Sim |
| 26 | Mirela → Pip | amizade +2 | Costurou vinte nomes no forro da manga dele. | — | — |
| 27 | Nimble → Pip | amizade +2 | Serra a mesma tábua da casa dele todo inverno. | — | — |
| 28 | Sylveth → Pip | amizade +2 | Monta envelopes de sementes mistas a pedido dele. | — | Sim |
| 29 | Yael → Pip | amizade +2 | Deixa o prato atrás da cortina. | — | — |
| 30 | Sael → Pip | ofício +1 | Entrega a ele os tubos de argila que a maré solta. | — | — |
| 31 | Mara → Tovin | amor +3 | Dormem em casas separadas uma vez, e redigem juntos. | amor +3 | Sim |
| 32 | Tovin → Mara | amor +3 | Põe o próprio nome para protegê-la. | amor +3 | — |
| 33 | Liora → Gruta | amizade +3 | Seis jantares no fiado. Sete ingressos na primeira fila. | amizade +3 | Sim |
| 34 | Gruta → Liora | amizade +3 | Caldo pela terceira canção repetida. | amizade +3 | Sim |
| 35 | Liora → Thalindra | amizade +2 | Confiou a ela o compasso rasgado. | segredo +2 | — |
| 36 | Thalindra → Liora | segredo +2 | Recompôs a música que prometeu destruir. | amizade +2 | — |
| 37 | Orlan → Gruta | amizade +2 | Brigam por reservas; ela acaba cozinhando na hospedaria. | amizade +2 | Sim |
| 38 | Gruta → Orlan | amizade +2 | Sócio de balcão e de briga. | amizade +2 | — |
| 39 | Tibbet → Corvus | mentoria +3 | O padre que lhe deu chave e banquinho torto. | mentoria +2, segredo +1 | — |
| 40 | Corvus → Tibbet | mentoria +2 | Viu a imagem de Nyx e trocou as telhas. | mentoria +3 | — |
| 41 | Corvus → Tibbet | segredo +1 | Sabe da lua negra desde a goteira. | mentoria +3 | — |
| 42 | Mara → Corvus | amizade +2 | Ajudou-a a procurar o nome da mãe. | — | — |
| 43 | Savra → Corvus | rivalidade -1 | Recebeu de volta o relatório com o diagnóstico alterado. | — | — |
| 44 | Maelor → Corvus | amizade +1 | Duas xícaras na sacristia; tentam completar a oração. | — | — |
| 45 | Yael → Maelor | amizade +2 | A primeira a perguntar o que ele pede a Nyx. | amizade +2 | — |
| 46 | Maelor → Yael | amizade +2 | Leva uma noite inteira para responder a ela. | amizade +2 | Sim |
| 47 | Sael → Maelor | dívida +2 | Guarda as cartas que voltaram fechadas. | — | Sim |
| 48 | Renko → Mella | amizade +3 | O “freguês miserável” que paga a fornada seguinte. | rivalidade -1 | Sim |
| 49 | Mella → Renko | rivalidade -1 | Acha que ele cobra até o último cobre. | amizade +3 | Sim |
| 50 | Renko → Yael | ofício +1 | Jura não conhecer os caminhos das mercadorias dela. | — | — |
| 51 | Mella → Yael | dívida -2 | A gravação do espirro tocou numa feira. | — | — |
| 52 | Gurd → Yael | dívida -1 | A ponte de Hund virou teatro de bonecos. | — | — |
| 53 | Dagna → Brumdar | ofício +2 | Contam juntos os martelos que racham na mesma galeria. | ofício +2 | Sim |
| 54 | Brumdar → Dagna | ofício +2 | Marca os martelos para descobrir onde racham. | ofício +2 | Sim |
| 55 | Mirela → Hess | ofício +2 | Ensina a ele que Liora canta em pé. | ofício +2 | Sim |
| 56 | Hess → Mirela | ofício +2 | Duas fivelas a pedido dela. | ofício +2 | — |
| 57 | Mirela → Liora | amizade +1 | Fitas para o palco. | — | — |
| 58 | Nimble → Orlan | ofício +1 | Mede o quarto seis de novo. | — | Sim |
| 59 | Eiran → Hund | amizade +1 | “Encosta a orelha aqui. Até a cabra ouviu.” | — | Sim |
| 60 | Ozzra → Sael | ofício +1 | Recebeu a tábua de marés para olhar a hora, não a água. | — | Sim |
| 61 | Zrix → Peregrino | ofício +1 | Comparam a ponte do mapa com o leito seco. | — | — |
| 62 | Thalindra → Yael | ofício +1 | Investiga a origem de uma cópia no mercado noturno. | — | — |
| 63 | Ozzra → Corvus | segredo -1 | Tirou um cristal do incensário sem licença. | — | — |
| 64 | Zrix → Alaric | rivalidade -1 | O mapa tem uma estrada apagada de propósito. | — | Sim |
| 65 | Alaric → Hund | ofício +2 | Guarda e ronda. | — | — |
| 66 | Hund → Zrix | ofício +1 | Escolta das caravanas. | — | — |
| 67 | Savra → Alaric | amizade +1 | “Dá a ordem, Alaric.” | — | — |
| 68 | Sylveth → Tibbet | rivalidade -1 | O concurso de flores e o tamanho do vaso. | — | — |
| 69 | Thalindra → Mara | ofício +1 | Arquivo e cartório. | — | Sim |
| 70 | Velorin → Corvus | amizade +1 | Votaram juntos na Câmara. | — | Sim |
| 71 | Tibbet → Velorin | amizade +1 | Discutem o que vai em cima da pedra. | — | Sim |
| 72 | Dagna → Pip | dívida +1 | Trocou de turno com Bento na semana do desabamento. | — | — |

## Reações, sigilo e ausência

- **Direção.** Renko considera Mella amiga (+3), enquanto ela o vê como rival (−1). Pip vê Hund como amigo, Hund sente dívida. Gruta → Pip e Corvus → Tibbet têm duas camadas cada. Inverter automaticamente uma seta perderia essas diferenças.
- **Presente.** Os 28 comentários têm vínculo não secreto na direção de quem comenta para quem recebeu. A seleção exige amizade prévia do comentarista, presença de ambos e assunto livre. Vence a força absoluta somada à convivência, com desempate por dia. Só um conhecido comenta e o assunto expira após sete dias.
- **Escolha.** Em [dimensões sociais](../dimensoes-sociais.js), `privateChoice` trata guardar, expor ou agir com discrição como privados salvo verdade pública. Uma escolha privada ainda tem efeitos diretos e pode gerar uma reação escrita para aquele caso. Em `sq_pip_3`, cobrar aciona `porta`, ir juntos aciona `cadeira` e esperar tem fala contextual. Em `sq_yael_3`, particular aciona `visita` e público aciona `recibos`.
- **Propagação.** Para uma escolha pública, `propagar` considera a partir de três pontos absolutos de amizade direta e força absoluta dois (33 registros elegíveis por força). Família e amor dispensam conhecimento prévio. Valores temáticos também podem afetar conhecidos. O ajuste indireto total fica entre −3 e +3. Já o cálculo de respeito e mágoa em `choice` inclui laços fracos conhecidos e exclui segredo. Na base, a amizade não excluía segredo. Thalindra → Liora (+2) passava pelo limiar, com risco de revelar aprovação indireta por vínculo privado.
- **Ausências.** [Encontros](../encontros-moradores.js) consulta o livro de Corvus, a morte de Pip, a perda de Liora e a perda registrada após a crise em [vida](../vida-moradores.js). A fila de reações confere o falante e, para presentes, o destinatário. As reações de escolha sem destinatário só conferem quem fala. No trecho de entrega em [aldeia](../aldeia.js), a base aplicava amizade direta, indireta, nomes de quem aprovou e atitudes sem o mesmo filtro. Por exemplo, `sq_mirela_3` exige conferir a presença de Pip antes de narrar a leitura da manga. Filtrar só o nome na mensagem não protege o estado salvo.
- **Progresso.** A entrega chama `finishChain` antes da repercussão. A perda de amizade pode chegar a 150 ao trair Tibbet. A reparação não aparece como requisito de conclusão nessa entrega. O efeito sobre acesso posterior, a continuidade sem reconciliação e a ausência em cena ainda requerem percurso integrado.

### Limite da evidência

A coleta leu catálogos via Node e comparou referências de texto, sem simular comportamento. Para verificar as mudanças posteriores, comparar no Game Lab as mesmas entradas em decisões opostas e repetir com ausência, recarga e recusa de reparação. Separar o que o jogador viu, o que o interlocutor podia saber e os valores persistidos. Nenhuma campanha completa ou teste unitário avulso foi executado nesta análise.
