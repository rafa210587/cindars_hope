# Vida na fazenda e em Cindar’s Hope

O catálogo local em `aldeia-dados.js` foi extraído de `Assets/_Game/Data` e das definições de missões em `Assets/_Game/Scripts/Quests`. Os atalhos abaixo ficam em **Ir direto para**. A campanha e as cópias de teste usam o mesmo executor de ações.

| Capacidade | Origem | Entrada jogável / acesso direto | Evidência |
|---|---|---|---|
| Preparar, semear, regar, fertilizar e colher | Seeds/Seed_Trigo, Seed_Cenoura; Farm/Crops e Fertilizer | Fazenda → canteiros / Primeiro plantio ou Colheita e remessa | cicloColheitaVenda |
| Árvores, corte, tocos, rebrota, forragem e pedreira | Farm/Trees/TreeChopService, Farm/Forage, Farm/Mining | Fazenda → bosque | Rebrota semanal, limite diário de coleta |
| Regador e água para receitas | Farm/Watering | Fazenda → píer | Encher adiciona água e restaura cinco cargas |
| Pescar, cancelar, perder janela e recolher | Data/Fishing/fishing_farm_pond e winter | Fazenda → píer / Pesca no píer | pesca exige janela |
| Quatro espécies, abrigo, alimentação, produto e negligência | Data/Animals/AnimalData_animal_* | Fazenda → pasto / Rebanho e produção | estufa, processamento, animais e calendário |
| Obra, expansão e estufa | Farm/Buildings e Farm/Expansion | Fazenda → construções / Construção da estufa | Obra persistida, quatro canteiros extras |
| Baú, retirada, remessa, crédito diário e registro | Farm/Shipping, City/Services/CityServiceCatalog | Fazenda → baú ou remessa | cicloColheitaVenda |
| Processamento de leite e uva por dias | Farm/Processing/ProcessingRecipeCatalog | Fazenda → bancada / Oficina e processamento | estufa, processamento, animais e calendário |
| Fabricação de bolso e em estações, níveis, requisitos e trabalhos | Data/Recipes, Data/Craft/Recipes | Mochila → bolso ou Fazenda → bancada | 62 receitas enumeradas; trabalhoRetomadoUmaEntrega |
| Tempo, ano, semana, estação, clima, lua, festivais e descanso | World/Calendar, World/Lunar e World/Events/WorldEventDefinitions | Calendário / Festa do Plantio | Virada sazonal, oito festas e quatro picos |
| Distritos, 24 portas, travessia, cômodos, casas com vários moradores e retorno | Editor/SceneCreation/TownDistrictLayout; Data/City/Interiors/House_* | Cidade → endereço / Distritos, Renko, Carvalho Torto ou Posto do Guardião | entrada nas 24 casas |
| Agenda, seleção de morador, conversa, ramos, presente e amizade | Data/NPCs e Data/Dialogues; NPC/Schedule/NpcScheduleBlockResolver | Cidade → moradores ou casa / Armazém de Renko | diálogo original, amizade, trabalho e missão |
| Comércio, preços, estoque, reposição e horário noturno | Data/Economy/Shop_*; City/Services/TownShopDoorHoursPolicy | Cidade → mercado / Mercado de Renko ou Mercado noturno | lojaFechadaPreservaSaldo |
| Tovin, Mara, ponto de venda urbano e estalagem | City/Services/CityServiceCatalog, City/InnBedPaymentGate | Cidade → serviços, hospedaria | Licença 200 ouro, registro 100 ouro, hospedagem 50 ouro |
| Três pedidos urbanos encadeados | Quests/Runtime/QuestRegistry | Cidade → quadro / Suprimentos para Cindar | Entrega e proteção contra recompensa duplicada |
| Abertura, atos, investigação, chefes, audiências e escolha final | QuestRegistry, QuestRegistry.MainActs2To4, QuestRegistry.Endgame e MainQuestHook | Quadro → campanha; diálogos e exploração nos mundos | os 21 capítulos exigem seus objetivos |
| Pedidos pessoais, amizade e liberação de serviços | Quests/NpcChains/NpcQuestChainCatalog | Morador → pedido pessoal, diário de missões | Catálogo com 23 moradores × 3 etapas; teste de turn-in e gate de amizade |
| Visitante, recrutamento e nove trabalhos de companheiro | Farm/Visitors, Companions/CompanionFarmJobType | Fazenda → visita, Cidade → companheiros / Visita à fazenda ou Companheiros e trabalhos | Trabalho executado ao amanhecer |

Os aniversários dos 28 moradores seguem NpcBirthdayTable. Um presente no aniversário duplica os pontos. A confissão, o namoro e o compromisso seguem RomanceEligibility e RomanceState e podem ser exercitados em **Confissão e compromisso**. A regra exige amizade nível 5, cadeia pessoal e no máximo dois parceiros. O Nymiriano tardio tem audiência de missão com o ID de narrativa; a variante de romance desse visitante não possui perfil de morador no catálogo. A loja de Yael atende no período noturno. A banca lunar de sementes exige o pico de Nyx e o segredo de Maelor, ligação de flags proposta para exercitar o gate em WorldEventHooks. A pilha de loja de origem, a cotação de arbitragem por origem e a economia agregada continuam simplificadas.

## Interpretação do protótipo

O terreno tem dez canteiros iniciais e cinco cargas por regador. O custo de energia, a chegada de visitantes, o ritmo de coleta, as fórmulas de clima, o preço das obras e o limiar de amizade para recrutamento são valores de playtest. Trigo e cenoura usam os dias e quantidades dos SeedDataSO. As demais sementes usam seis dias. O protótipo usa uma fase lunar comum de oito estágios e as festas do calendário de WorldEventDefinitions. O ouro das colheitas que chegam com BaseValue zero usa o catálogo de itens do Editor para trigo e cenoura.

Há um representante por espécie no pasto. Os nove trabalhos compartilham o processamento diário. Os postos de trabalho da fazenda estão agrupados em uma bancada para comparação de interfaces. Cada endereço no catálogo tem os moradores e as salas do asset; a ocupação de lojas por hora usa janelas simplificadas. Os horários independentes de cada interior e os caminhos físicos de cada NPC precisam de comparação com o jogo. As linhas e as alternativas vêm das árvores de diálogo. Seleção aleatória de fala contextual, escala de fome individual, festivais secretos e equivalência de cada serviço exclusivo exigem validação adicional. Objetos narrativos sem equivalente no catálogo têm uma busca interativa de protótipo. Os encontros de banda de uma missão pessoal usam derrotas agregadas quando a família exata não está identificada. As escolhas dos atos e o pós-jogo passam pelo módulo da aventura.

## Atividades complementares

| Capacidade | Origem | Como experimentar | Verificação |
|---|---|---|---|
| Oito encomendas anuais dos festivais, ecos, plantio, tributos, duelos e cinco presentes | World/Events/WorldEventDefinitions; Quests/FestivalQuests/FestivalQuestCatalog | Calendário no dia da festa → participar; objetivos cumpridos nos locais da campanha | oito festas exibem jornada específica e recompensa anual única |
| Análise, desconto de Brumdar, livro em três dias, banho, pasto, caça semanal, prato do dia e identificação | NPC/Services/NpcServiceCatalog | Cidade → Serviços ou provedor no interior | oito serviços urbanos e segredos preservam preço, efeito e datas |
| Romances elegíveis, dois parceiros, três interações e um presente por etapa | NPC/Friendship/RomanceEligibility e RomanceState | Moradores → Confessar / Confissão e compromisso | 23 cadeias pessoais e progressão de compromisso |
| 28 aniversários e banca de sementes especial | NPC/Social/NpcBirthdayTable; World/Events/WorldEventHooks | Morador no dia de aniversário; Yael à noite | festivais, aniversário e banca de Nyx |
| Barganha do Rei, listas do mercador, oferenda ao Guardião, trégua, nome do servo e ovo incubado em sete dias | Quests/SecretQuests/SecretQuestCatalog e DragonEggIncubator | Combate ou baú da caverna após descoberta → ações contextuais; nome com Mara e incubação nos serviços urbanos | oito serviços urbanos e segredos |
| Receitas e postos individuais preparados para teste | Data/Craft/Recipes, Data/Recipes, Data/City/Interiors, Data/NPCs e Data/Animals | Catálogo → experimentar | 149 fichas; cada uma das 62 receitas tem seus ingredientes e produz um trabalho |
| Habilidades de fabricação, Forja Viva e bônus de comércio/produção | Skills/Runtime e aventura.js | Habilidades → bancada ou loja com o talento/equipamento ativo | custo e produto decididos no commit de cada trabalho; os dados associados permanecem no save |

O estoque especial de Sylveth, o tom de falas novas, a visita diária e os objetos de pista obtidos no bosque são adaptações. A raridade da barganha do Rei usa a família de material e a qualidade da colheita. A pontuação das missões de festival usa os valores-base do catálogo e os combates da caverna para os encontros de escolta e torneio. O pedido de livro e o resultado da identificação resolvem um item do catálogo local. O efeito de banho e prato usa a energia disponível no protótipo. O compromisso é o último estágio do runtime RomanceState.

## Movimento dos habitantes

O renderer usa 29 folhas de moradores recortadas de `Resources/NpcWalkSprites` (25 quadros por folha). O mapeamento de oito direções segue NpcWalkAnimator, com espelhamento das três diagonais/laterais correspondentes. O pé termina na mesma linha nos 725 recortes. O pasto usa 19 poses por espécie de AnimalMotionProfile, com caminhada por distância percorrida, descanso, pasto ou bicadas. Cada animal adotado aparece junto ao rebanho de cenário. O gato segue Eiran com atraso na trajetória e pausa quando o alcança; a folha de três vistas para o navegador foi derivada da imagem frontal de `Resources/CatCompanion/gpt_cat.png`.

As mesmas regras de ocupação escolhem entre visita à fazenda, balcão, interior e rua. A rota de cada morador em um interior é amostrada contra as paredes e a mobília. A [reprodução de movimento](evidencia/habitantes.webp) mostra 100 amostras do renderer dos personagens para inspeção de pose e contato. `node --test prototipo/testes/habitantes.test.cjs` verifica direção, pausa, marcha, ocupação em oito horários e acompanhamento do gato.
