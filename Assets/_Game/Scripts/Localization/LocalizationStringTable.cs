using System.Collections.Generic;

namespace CindarsHope.Localization
{
    /// <summary>Bilingual presentation strings keyed by stable gameplay IDs.</summary>
    public static class LocalizationStringTable
    {
        /// <summary>
        /// Stable id -> PT-BR string entry. Simple types only (no Unity references), so the entry
        /// can implement <see cref="CindarsHope.Core.Data.IIdentifiedData"/> for id-keyed reuse.
        /// </summary>
        public sealed class LocalizationEntry : CindarsHope.Core.Data.IIdentifiedData
        {
            private readonly string _id;
            private readonly string _value;
            public string English { get; }

            public LocalizationEntry(string id, string value, string english)
            {
                _id = id;
                _value = value;
                English = english;
            }

            public string Id => _id;
            public string Value => _value;
        }

        // Default language for existing profiles.
        public const string DefaultLanguage = "pt-BR";

        private static Dictionary<string, LocalizationEntry> s_entries;

        private static Dictionary<string, LocalizationEntry> Entries
        {
            get
            {
                if (s_entries == null)
                {
                    s_entries = new Dictionary<string, LocalizationEntry>();
                    foreach (var entry in SeedEntries())
                    {
                        if (entry == null || string.IsNullOrEmpty(entry.Id))
                        {
                            continue;
                        }

                        // Last writer wins; deterministic given a fixed seed order.
                        s_entries[entry.Id] = entry;
                    }
                }

                return s_entries;
            }
        }

        /// <summary>
        /// Seed entries for the convention. v1 ships only a tiny set of demonstration keys so the
        /// CONTRACT and discipline are exercised; production text is populated by the consumer specs
        /// (F35/F36/F70). These demo keys document the id convention in code.
        /// </summary>
        private static IEnumerable<LocalizationEntry> SeedEntries()
        {
            yield return new LocalizationEntry("world.house.House_AlchemyLab", "Laboratório de alquimia", "Alchemy laboratory");
            yield return new LocalizationEntry("world.house.House_AnimalYard", "Curral da cidade", "City corral");
            yield return new LocalizationEntry("world.house.House_Archive", "Arquivo de Thalindra", "Thalindra file");
            yield return new LocalizationEntry("world.house.House_Bakery", "Padaria", "Bakery");
            yield return new LocalizationEntry("world.house.House_Blacksmith", "Ferraria", "Blacksmith");
            yield return new LocalizationEntry("world.house.House_CarvalhoTorto", "Carvalho Torto", "Torto Oak");
            yield return new LocalizationEntry("world.house.House_Chamber", "Câmara do conselho", "Council Chamber");
            yield return new LocalizationEntry("world.house.House_Dagna", "Casa de Dagna", "House of Dagna");
            yield return new LocalizationEntry("world.house.House_Fishery", "Peixaria", "Fish");
            yield return new LocalizationEntry("world.house.House_GateKeeper", "Posto do Guardião", "Guard post");
            yield return new LocalizationEntry("world.house.House_Inn", "Estalagem Panela-Funda", "Inn-Cake-Foundation");
            yield return new LocalizationEntry("world.house.House_Manor", "Solar", "Manor");
            yield return new LocalizationEntry("world.house.House_MarketHall", "Mercado coberto", "Covered market");
            yield return new LocalizationEntry("world.house.House_Pip", "Casa de Pip", "House of Pip");
            yield return new LocalizationEntry("world.house.House_Prison", "Prisão", "Prison");
            yield return new LocalizationEntry("world.house.House_Registry", "Cartório", "Notary");
            yield return new LocalizationEntry("world.house.House_Residential_1", "Casa de Sylveth", "Sylveth’s House");
            yield return new LocalizationEntry("world.house.House_Residential_2", "Armazém de Renko", "Renko Warehouse");
            yield return new LocalizationEntry("world.house.House_Residential_3", "Casa de Mirela", "House of Mirela");
            yield return new LocalizationEntry("world.house.House_Residential_4", "Casa de Savra", "House of Savra");
            yield return new LocalizationEntry("world.house.House_Tannery", "Curtume", "Short");
            yield return new LocalizationEntry("world.house.House_Temple", "Templo da Fonte", "Temple of the Source");
            yield return new LocalizationEntry("world.house.House_Tovin", "Casa de Tovin", "House of Tovin");
            yield return new LocalizationEntry("world.house.House_Workshop", "Oficina", "Workshop");
            yield return new LocalizationEntry("narrative.intro_01", "A estrada terminou aqui. Depois de dias de viagem, você chega a uma fazenda esquecida nos arredores de Cindar’s Hope.", "The road ends here. After days of travelling, you reach a forgotten farm on the outskirts of Cindar’s Hope.");
            yield return new LocalizationEntry("narrative.intro_02", "O antigo dono se foi e deixou a terra para você. Os campos estão secos, mas a fonte que dorme sob o solo ainda guarda um propósito.", "The old owner is gone and left the land to you. The fields are dry, but the spring beneath the soil still has a purpose.");
            yield return new LocalizationEntry("narrative.intro_03", "Dizem que a cidade vive em torno de um templo antigo, e que Corvus, o guardião, espera por alguém há muito tempo.", "They say the town grew around an ancient temple, and that Corvus, its guardian, has long been waiting for someone.");
            yield return new LocalizationEntry("narrative.intro_04", "Por ora, descanse. Amanhã o trabalho começa. Talvez uma carta deixada na sua cama tenha as primeiras respostas.", "Rest for now. Work begins tomorrow. A letter left on your bed may hold the first answers.");
            yield return new LocalizationEntry("ui.shipping.prompt", "Consultar remessas", "Review shipments");
            yield return new LocalizationEntry("ui.shipping.place", "DORNÉCIA   /   FAZENDA", "DORNECIA   /   FARM");
            yield return new LocalizationEntry("ui.shipping.title", "Caixa de remessas", "Shipping bin");
            yield return new LocalizationEntry("ui.shipping.choose", "Produto da mochila", "Item in your bag");
            yield return new LocalizationEntry("ui.shipping.quantity", "Quantidade a enviar", "Quantity to ship");
            yield return new LocalizationEntry("ui.shipping.all", "Tudo", "All");
            yield return new LocalizationEntry("ui.shipping.remaining", "Fica na mochila", "Left in your bag");
            yield return new LocalizationEntry("ui.shipping.added", "Valor deste envio", "Value of this shipment");
            yield return new LocalizationEntry("ui.shipping.total", "Total do manifesto", "Manifest total");
            yield return new LocalizationEntry("ui.shipping.back", "Voltar", "Back");
            yield return new LocalizationEntry("ui.shipping.confirm", "Confirmar envio", "Confirm shipment");
            yield return new LocalizationEntry("ui.shipping.empty", "Nenhum produto disponível", "No items available");
            yield return new LocalizationEntry("ui.shipping.bag_all", "{0} na mochila", "{0} in your bag");
            yield return new LocalizationEntry("ui.shipping.bag", "{0} na mochila  ·  {1} disponíveis para envio", "{0} in your bag  ·  {1} available to ship");
            yield return new LocalizationEntry("ui.shipping.coins", "{0} moedas", "{0} coins");
            yield return new LocalizationEntry("ui.shipping.day", "Pagamento ao amanhecer do dia {0}", "Payment at dawn on day {0}");
            yield return new LocalizationEntry("ui.shipping.tomorrow", "Amanhã de manhã", "Tomorrow morning");
            yield return new LocalizationEntry("ui.shipping.range", "Escolha uma quantidade entre 1 e {0}.", "Choose a quantity from 1 to {0}.");
            yield return new LocalizationEntry("ui.shipping.unavailable", "Cotação indisponível para esta remessa.", "A quote is unavailable for this shipment.");
            yield return new LocalizationEntry("ui.shipping.changed", "A remessa mudou. Confira os valores e confirme novamente.", "Your shipment changed. Review the amounts and confirm again.");
            yield return new LocalizationEntry("ui.shipping.sent", "{0} un. na caixa de remessas. Pagamento amanhã de manhã.", "{0} units in the shipping bin. Payment is due tomorrow morning.");
            yield return new LocalizationEntry("ui.inventory.selected", "Selecionado", "Selected");
            yield return new LocalizationEntry("ui.inventory.use_unavailable", "Este item não tem uma ação de uso disponível neste menu.", "This item cannot be used from this menu.");
            yield return new LocalizationEntry("ui.inventory.action_drop", "Largar", "Drop");
            yield return new LocalizationEntry("ui.inventory.action_destroy", "Destruir", "Discard");
            yield return new LocalizationEntry("ui.inventory.action_salvage", "Desmontar", "Salvage");
            yield return new LocalizationEntry("ui.inventory.action_split", "Dividir pilha", "Split stack");
            yield return new LocalizationEntry("ui.inventory.action_cancel", "Voltar", "Back");
            yield return new LocalizationEntry("ui.inventory.action_mover/mesclar", "Mover / mesclar", "Move / merge");
            yield return new LocalizationEntry("ui.equipment.slot_righthand", "Mão direita", "Right hand");
            yield return new LocalizationEntry("ui.equipment.slot_lefthand", "Mão esquerda", "Left hand");
            yield return new LocalizationEntry("ui.equipment.slot_chest", "Armadura", "Armor");
            yield return new LocalizationEntry("ui.equipment.slot_accessory", "Acessório", "Accessory");
            yield return new LocalizationEntry("ui.skills.title", "Habilidades", "Skills");
            yield return new LocalizationEntry("ui.skills.slots", "Habilidades equipadas:", "Equipped skills:");
            yield return new LocalizationEntry("ui.skills.prerequisite", "Habilidade prévia", "Required skill");
            yield return new LocalizationEntry("ui.skills.assigned", "Habilidade equipada", "Skill equipped");
            yield return new LocalizationEntry("ui.journal.title", "Diário de missões", "Quest journal");
            yield return new LocalizationEntry("ui.map.title", "Atlas de Dornécia", "Atlas of Dornecia");
            yield return new LocalizationEntry("ui.map.region", "VAALARA   /   CARTOGRAFIA", "VAALARA   /   CARTOGRAPHY");
            yield return new LocalizationEntry("ui.map.you", "Você está aqui", "You are here");
            yield return new LocalizationEntry("ui.map.quest", "Missão acompanhada", "Tracked quest");
            yield return new LocalizationEntry("ui.map.noquest", "Escolha uma missão no diário para ver o próximo objetivo.", "Track a quest in the journal to see its next objective.");
            yield return new LocalizationEntry("ui.map.unknown", "O local deste objetivo ainda é desconhecido.", "The location of this objective is unknown.");
            yield return new LocalizationEntry("ui.map.area", "Área de busca", "Search area");
            yield return new LocalizationEntry("ui.map.objective", "Objetivo", "Objective");
            yield return new LocalizationEntry("ui.map.destination", "Destino", "Destination");
            yield return new LocalizationEntry("ui.map.pick", "Selecione um ponto no mapa.", "Select a point on the map.");
            yield return new LocalizationEntry("ui.map.mark", "Marcar destino", "Mark destination");
            yield return new LocalizationEntry("ui.map.clear", "Remover", "Clear");
            yield return new LocalizationEntry("ui.map.show", "Ver no mapa", "Show on map");
            yield return new LocalizationEntry("ui.map.here", "Minha posição", "My position");
            yield return new LocalizationEntry("ui.map.replace", "Selecione outro ponto no mapa para mudar o destino.", "Select another point on the map to change your destination.");
            yield return new LocalizationEntry("ui.map.selected", "Ponto selecionado", "Selected point");
            yield return new LocalizationEntry("ui.map.chart", "Carta regional", "Regional chart");
            yield return new LocalizationEntry("ui.map.interior", "Interior", "Interior");
            yield return new LocalizationEntry("ui.map.cave", "Caverna", "Cave");
            yield return new LocalizationEntry("ui.map.floor", "Andar {0}", "Floor {0}");
            yield return new LocalizationEntry("ui.map.place.grove", "Bosque", "Grove");
            yield return new LocalizationEntry("ui.map.place.rocks", "Afloramento rochoso", "Rock outcrop");
            yield return new LocalizationEntry("ui.map.place.farm", "Fazenda", "Farm");
            yield return new LocalizationEntry("ui.map.place.town", "Cindar’s Hope", "Cindar’s Hope");
            yield return new LocalizationEntry("ui.map.place.cave_entrance", "Entrada da caverna", "Cave entrance");
            yield return new LocalizationEntry("ui.map.place.town_gate", "Caminho da cidade", "Road to town");
            yield return new LocalizationEntry("ui.map.place.house", "Casa da fazenda", "Farmhouse");
            yield return new LocalizationEntry("ui.map.place.lake", "Lago", "Lake");
            yield return new LocalizationEntry("ui.map.place.fountain", "Fonte", "Fountain");
            yield return new LocalizationEntry("ui.map.place.farm_gate", "Caminho da fazenda", "Road to the farm");
            yield return new LocalizationEntry("ui.map.place.plaza", "Praça", "Square");
            yield return new LocalizationEntry("ui.map.place.shipping", "Caixa de remessas", "Shipping bin");
            yield return new LocalizationEntry("ui.map.place.workplace", "Local de trabalho", "Workplace");
            yield return new LocalizationEntry("ui.map.place.cave", "Caverna", "Cave");
            yield return new LocalizationEntry("ui.map.place.stairs", "Escada para o próximo andar", "Stairs to the next floor");
            yield return new LocalizationEntry("ui.map.place.npc", "Local do personagem", "Character location");
            yield return new LocalizationEntry("ui.journal.land", "VAALARA · DORNÉCIA", "VAALARA · DORNECIA");
            yield return new LocalizationEntry("ui.journal.active", "Missões", "Quests");
            yield return new LocalizationEntry("ui.journal.completed", "Concluídas", "Completed");
            yield return new LocalizationEntry("ui.journal.index", "Índice", "Index");
            yield return new LocalizationEntry("ui.journal.entries", "{0} registros", "{0} entries");
            yield return new LocalizationEntry("ui.journal.close", "Fechar", "Close");
            yield return new LocalizationEntry("ui.journal.track", "Acompanhar missão", "Track quest");
            yield return new LocalizationEntry("ui.journal.untrack", "Parar de acompanhar", "Stop tracking");
            yield return new LocalizationEntry("ui.journal.tracked", "Em acompanhamento", "Tracked");
            yield return new LocalizationEntry("ui.journal.pending", "Em andamento", "In progress");
            yield return new LocalizationEntry("ui.journal.ready", "Pronta para entregar", "Ready to turn in");
            yield return new LocalizationEntry("ui.journal.waiting", "Em espera", "Waiting");
            yield return new LocalizationEntry("ui.journal.finished", "Concluída", "Completed");
            yield return new LocalizationEntry("ui.journal.objectives", "Objetivos", "Objectives");
            yield return new LocalizationEntry("ui.journal.progress", "{0} de {1} concluídos", "{0} of {1} complete");
            yield return new LocalizationEntry("ui.journal.done", "Feito", "Done");
            yield return new LocalizationEntry("ui.journal.needed", "Falta {0}", "Remaining {0}");
            yield return new LocalizationEntry("ui.journal.reward", "Recompensa", "Reward");
            yield return new LocalizationEntry("ui.journal.earned", "Recompensa recebida", "Reward received");
            yield return new LocalizationEntry("ui.journal.gold", "{0} de ouro", "{0} gold");
            yield return new LocalizationEntry("ui.journal.xp", "{0} XP", "{0} XP");
            yield return new LocalizationEntry("ui.journal.skill", "{0} pontos de habilidade", "{0} skill points");
            yield return new LocalizationEntry("ui.journal.story", "Progresso na história", "Story progress");
            yield return new LocalizationEntry("ui.journal.hidden", "Ainda por descobrir", "Yet to be discovered");
            yield return new LocalizationEntry("ui.journal.none", "Sem recompensa anunciada", "No announced reward");
            yield return new LocalizationEntry("ui.journal.no_objectives", "Os próximos passos ainda não foram revelados.", "The next steps have yet to be revealed.");
            yield return new LocalizationEntry("ui.journal.empty_archive", "As missões que você concluir ficarão aqui.", "Quests you complete will appear here.");
            yield return new LocalizationEntry("ui.journal.empty_title", "Nenhuma missão nesta página", "No quests on this page");
            yield return new LocalizationEntry("ui.journal.deliver", "Volte até {0}", "Return to {0}");
            yield return new LocalizationEntry("ui.journal.turnin", "Entregue a missão", "Turn in the quest");
            yield return new LocalizationEntry("ui.journal.issuer", "Pedido de {0}", "Requested by {0}");
            yield return new LocalizationEntry("ui.journal.board", "Quadro de pedidos", "Request board");
            yield return new LocalizationEntry("ui.journal.cave", "Contrato da caverna", "Cave contract");
            yield return new LocalizationEntry("ui.journal.contract", "Contrato", "Contract");
            yield return new LocalizationEntry("ui.journal.frost_gate.title", "O Portão de Gelo", "The Frost Gate");
            yield return new LocalizationEntry("ui.journal.charm", "Talismã da Travessia Impecável", "Flawless Delver’s Charm");
            yield return new LocalizationEntry("ui.journal.essence", "Essência de {0}", "Essence of {0}");
            yield return new LocalizationEntry("ui.journal.point", "1 ponto de habilidade", "1 skill point");
            yield return new LocalizationEntry("ui.journal.fragment.Water", "Fragmento da Água", "Water Fragment");
            yield return new LocalizationEntry("ui.journal.fragment.Memory", "Fragmento da Memória", "Memory Fragment");
            yield return new LocalizationEntry("ui.journal.fragment.Life", "Fragmento da Vida", "Life Fragment");
            yield return new LocalizationEntry("ui.journal.fragment.Hope", "Fragmento da Esperança", "Hope Fragment");
            yield return new LocalizationEntry("ui.journal.map", "Trecho do mapa da caverna", "Cave map segment");
            yield return new LocalizationEntry("ui.journal.nohit_title", "Título de conclusão sem dano", "Flawless clear title");
            yield return new LocalizationEntry("ui.journal.entry", "Missão", "Quest");
            yield return new LocalizationEntry("ui.journal.collect", "Coletar {0}", "Collect {0}");
            yield return new LocalizationEntry("ui.journal.talk", "Falar com {0}", "Talk to {0}");
            yield return new LocalizationEntry("ui.journal.sell", "Vender {0}", "Sell {0}");
            yield return new LocalizationEntry("ui.journal.any_sale", "uma colheita ou recurso", "a crop or resource");
            yield return new LocalizationEntry("ui.journal.depth", "Alcançar o andar {0} da caverna", "Reach cave floor {0}");
            yield return new LocalizationEntry("ui.journal.defeat", "Derrotar {0}", "Defeat {0}");
            yield return new LocalizationEntry("ui.journal.deliver_item", "Entregar {0}", "Deliver {0}");
            yield return new LocalizationEntry("ui.journal.nohit", "Concluir o andar {0} sem sofrer dano", "Clear floor {0} without taking damage");
            yield return new LocalizationEntry("ui.journal.any_enemy", "inimigos", "enemies");
            yield return new LocalizationEntry("ui.journal.objective", "Objetivo", "Objective");
            yield return new LocalizationEntry("ui.journal.supply.title", "Suprimentos para Cindar", "Supplies for Cindar");
            yield return new LocalizationEntry("ui.journal.supply.desc", "2 madeiras e 2 pedras", "2 wood and 2 stone");
            yield return new LocalizationEntry("ui.journal.hook.desc", "Uma carta na sua cama fala de Corvus, no templo da cidade. Procure-o. Parece que ele esperava a sua chegada.", "A letter left on your bed mentions Corvus at the town temple. Seek him out. He seems to have been expecting you.");
            yield return new LocalizationEntry("ui.journal.enemy_slime_basic", "gosmas", "slimes");
            yield return new LocalizationEntry("ui.journal.enemy_cave_bat", "morcegos da caverna", "cave bats");
            yield return new LocalizationEntry("ui.journal.enemy_goblin_scout", "batedores goblins", "goblin scouts");
            yield return new LocalizationEntry("ui.journal.optional", "Opcional", "Optional");
            yield return new LocalizationEntry("ui.journal.due", "Até o dia {0}", "Due on day {0}");
            yield return new LocalizationEntry("ui.quests.empty", "Nenhuma missão ativa. Converse com os moradores para descobrir oportunidades.", "No active quests. Talk to the townsfolk to find new opportunities.");
            yield return new LocalizationEntry("ui.item.unknown", "Item desconhecido", "Unknown item");
            yield return new LocalizationEntry("ui.crafting.title", "Produção", "Crafting");
            yield return new LocalizationEntry("ui.crafting.controls", "W/S: receita · A/D: ação · E/Enter: confirmar · Esc: fechar", "W/S: recipe · A/D: action · E/Enter: confirm · Esc: close");
            yield return new LocalizationEntry("ui.crafting.empty", "Nenhuma receita disponível nesta estação.", "No recipes available at this station.");
            yield return new LocalizationEntry("ui.crafting.ingredients", "Materiais: {0}", "Materials: {0}");
            yield return new LocalizationEntry("ui.crafting.remaining", "Em produção: {0:0.0}s restantes", "Crafting: {0:0.0}s remaining");
            yield return new LocalizationEntry("ui.crafting.ready", "Produção pronta para recolher.", "Ready to collect.");
            yield return new LocalizationEntry("ui.crafting.idle", "Estação disponível.", "Station available.");
            yield return new LocalizationEntry("ui.crafting.action_craft", "Produzir", "Craft");
            yield return new LocalizationEntry("ui.crafting.action_cancel", "Cancelar", "Cancel");
            yield return new LocalizationEntry("ui.crafting.action_collect", "Recolher", "Collect");
            yield return new LocalizationEntry("ui.crafting.action_close", "Fechar", "Close");
            yield return new LocalizationEntry("ui.crafting.inventory_full", "Sem espaço no inventário. Libere espaço e tente novamente.", "Your inventory is full. Make room and try again.");
            yield return new LocalizationEntry("ui.crafting.stamina_missing", "Energia insuficiente para produzir.", "Not enough energy to craft.");
            yield return new LocalizationEntry("ui.crafting.busy", "A estação já tem uma produção em andamento ou pronta para recolher.", "This station already has a job in progress or ready to collect.");
            yield return new LocalizationEntry("ui.settings.master", "Volume geral", "Master volume");
            yield return new LocalizationEntry("ui.settings.music", "Música", "Music");
            yield return new LocalizationEntry("ui.settings.sfx", "Efeitos", "Effects");
            yield return new LocalizationEntry("ui.settings.fullscreen", "Alternar tela cheia", "Toggle fullscreen");
            yield return new LocalizationEntry("ui.settings.language", "Idioma · Português", "Language · English");
            yield return new LocalizationEntry("ui.pause.title", "Jogo pausado", "Game paused");
            yield return new LocalizationEntry("ui.pause.hint", "O mundo aguarda você.", "The world awaits.");
            yield return new LocalizationEntry("ui.pause.resume", "Retomar (Esc)", "Resume (Esc)");
            yield return new LocalizationEntry("interact.chest.unavailable", "Baú — armazenamento indisponível", "Chest — storage unavailable");
            yield return new LocalizationEntry("ui.equipment.stats_unavailable", "Resumo dos bônus indisponível neste painel.", "Equipment bonuses are unavailable in this panel.");
            yield return new LocalizationEntry("ui.crafting.created", "Produzido: {0} ×{1}.", "Crafted: {0} ×{1}.");
            yield return new LocalizationEntry("ui.crafting.started", "Produção iniciada: {0}.", "Started crafting: {0}.");
            yield return new LocalizationEntry("ui.crafting.cancelled", "Produção cancelada; ingredientes devolvidos.", "Crafting cancelled. Ingredients returned.");
            yield return new LocalizationEntry("ui.crafting.collected", "Produção recolhida.", "Crafted item collected.");
            yield return new LocalizationEntry("ui.crafting.cancel_unavailable", "Não há produção em andamento para cancelar.", "There is no active job to cancel.");
            yield return new LocalizationEntry("ui.crafting.collect_unavailable", "Ainda não há produção pronta para recolher.", "Nothing is ready to collect yet.");
            yield return new LocalizationEntry("ui.crafting.material_missing", "Faltam materiais para esta receita.", "You need more materials for this recipe.");
            yield return new LocalizationEntry("ui.town_interior.loading", "Entrando…", "Entering…");
            yield return new LocalizationEntry("ui.town_interior.visit_failed", "Não foi possível concluir a passagem. Afaste-se da porta e tente novamente.", "Unable to complete the passage. Step away from the door and try again.");
            yield return new LocalizationEntry("ui.town_interior.recovery_blocked", "Não há uma posição livre para concluir a passagem. Aguarde e tente novamente.", "There is no free space on the other side. Wait and try again.");
            yield return new LocalizationEntry("ui.town_interior.retry", "Tentar novamente", "Try again");
            // Convention demonstration keys (NOT production quest content — that comes from F35/F36/F70).
            yield return new LocalizationEntry("quest.sample.title", "Missao de Exemplo", "Sample quest");
            yield return new LocalizationEntry("quest.sample.desc", "Descricao de exemplo da missao.", "Sample quest description.");
            yield return new LocalizationEntry("dialogue.sample.greeting", "Ola, viajante.", "Hello, traveler.");
            // fable_26: rotulo da linha de cabecalho do Conversar ("Amizade: nivel N"). Texto novo
            // voltado ao jogador declarado aqui via LocalizationService (ADR-0012 / decisao 4.7).
            yield return new LocalizationEntry("ui.friendship.level_label", "Amizade: nivel", "Friendship: level");
            // fable_57: textos novos voltados ao jogador (toast de aniversario + label da diaria da
            // estalagem) declarados aqui via LocalizationService (ADR-0012). {0} = nome do NPC.
            yield return new LocalizationEntry("ui.birthday.gift_toast", "Hoje e aniversario de {0}!", "Today is {0}’s birthday!");
            yield return new LocalizationEntry("ui.inn.sleep_prompt", "Dormir na estalagem", "Sleep at the inn");
            // fable_39: titulos da CLASSE INFERIDA (Q9.1) — texto novo voltado ao jogador declarado
            // aqui via LocalizationService (ADR-0012). 5 titulos puros + os 20 compostos hibridos
            // (dominante_secundario, da tabela 5x4 do doc de decisoes). "Colono" = sem dominante.
            yield return new LocalizationEntry("ui.class.colono", "Colono", "Settler");
            yield return new LocalizationEntry("ui.class.warrior", "Lâmina de Cindar", "Blade of Cindar");
            yield return new LocalizationEntry("ui.class.hunter", "Olho da Mata", "Eye of the Woods");
            yield return new LocalizationEntry("ui.class.mystic", "Tecelão", "Weaver");
            yield return new LocalizationEntry("ui.class.farmer", "Mão da Terra", "Hand of the Earth");
            yield return new LocalizationEntry("ui.class.bond", "Voz do Vale", "Voice of the Valley");
            // Hibridos: dominante = Guerreiro (warrior / Lamina)
            yield return new LocalizationEntry("ui.class.warrior_hunter", "Lâmina Montesa", "Mountain Blade");
            yield return new LocalizationEntry("ui.class.warrior_mystic", "Lâmina Tecelã", "Weaver’s Blade");
            yield return new LocalizationEntry("ui.class.warrior_farmer", "Lâmina da Terra", "Earthblade");
            yield return new LocalizationEntry("ui.class.warrior_bond", "Lâmina do Vale", "Valley Blade");
            // Hibridos: dominante = Cacador (hunter / Olho)
            yield return new LocalizationEntry("ui.class.hunter_warrior", "Olho de Lâmina", "Bladeeye");
            yield return new LocalizationEntry("ui.class.hunter_mystic", "Olho Tecelão", "Weaver’s Eye");
            yield return new LocalizationEntry("ui.class.hunter_farmer", "Olho da Terra", "Eye of the Earth");
            yield return new LocalizationEntry("ui.class.hunter_bond", "Olho do Vale", "Valley Eye");
            // Hibridos: dominante = Mistico (mystic / Tecelao)
            yield return new LocalizationEntry("ui.class.mystic_warrior", "Tecelão de Lâmina", "Blade Weaver");
            yield return new LocalizationEntry("ui.class.mystic_hunter", "Tecelão Montês", "Mountain Weaver");
            yield return new LocalizationEntry("ui.class.mystic_farmer", "Tecelão da Terra", "Earth Weaver");
            yield return new LocalizationEntry("ui.class.mystic_bond", "Tecelão do Vale", "Valley Weaver");
            // Hibridos: dominante = Lavrador (farmer / Mao da Terra)
            yield return new LocalizationEntry("ui.class.farmer_warrior", "Mão de Lâmina", "Bladehand");
            yield return new LocalizationEntry("ui.class.farmer_hunter", "Mão Montesa", "Mountain Hand");
            yield return new LocalizationEntry("ui.class.farmer_mystic", "Mão Tecelã", "Weaver’s Hand");
            yield return new LocalizationEntry("ui.class.farmer_bond", "Mão do Vale", "Valley Hand");
            // Hibridos: dominante = Vinculo (bond / Voz do Vale)
            yield return new LocalizationEntry("ui.class.bond_warrior", "Voz de Lâmina", "Voice of Blades");
            yield return new LocalizationEntry("ui.class.bond_hunter", "Voz Montesa", "Mountain Voice");
            yield return new LocalizationEntry("ui.class.bond_mystic", "Voz Tecelã", "Weaver’s Voice");
            yield return new LocalizationEntry("ui.class.bond_farmer", "Voz da Terra", "Voice of the Earth");
            // fable_51: textos novos voltados ao jogador para o quadro de contratos do Zrix
            // (entrada da caverna). Declarados aqui via LocalizationService (ADR-0012 / fable_73).
            yield return new LocalizationEntry("interact.zrix_board.prompt", "Ver contratos do Zrix", "View Zrix’s contracts");
            yield return new LocalizationEntry("contract.cave.milestone.title", "Primeiro a Profundidade", "First to the Depths");
            yield return new LocalizationEntry("contract.cave.milestone.desc", "Zrix paga bem a quem desce mais fundo do que ninguem.", "Zrix pays well for venturing deeper than anyone else.");
            yield return new LocalizationEntry("contract.cave.boss_rematch.title", "Revanche de Portao", "Rematch at the Gate");
            yield return new LocalizationEntry("contract.cave.boss_rematch.desc", "Volte e derrube de novo um chefe ja batido. A essencia e garantida.", "Face a defeated boss again. The essence is guaranteed.");
            yield return new LocalizationEntry("contract.cave.no_hit.title", "Sem Um Arranhao", "Without a Scratch");
            yield return new LocalizationEntry("contract.cave.no_hit.desc", "Limpe um nivel inteiro sem tomar dano. Prove sua maestria.", "Clear a floor without taking damage. Prove your mastery.");
        }

        /// <summary>Number of resolvable keys currently in the table.</summary>
        public static int Count => Entries.Count;

        /// <summary>True when the table has an entry for <paramref name="id"/>.</summary>
        public static bool Contains(string id)
        {
            if (string.IsNullOrEmpty(id))
            {
                return false;
            }

            return Entries.ContainsKey(id);
        }

        /// <summary>
        /// Looks up the PT-BR string for <paramref name="id"/>. Returns true and the stored value
        /// when present; false otherwise (value is left as null for the caller to apply its fallback).
        /// </summary>
        public static bool TryGetValue(string id, out string value)
        {
            value = null;
            if (string.IsNullOrEmpty(id))
            {
                return false;
            }

            if (!Entries.TryGetValue(id, out var entry)) return false;
            value = LocalizationService.Text(entry.Value, entry.English);
            return true;
        }

        /// <summary>
        /// EditMode-only helper: replace the active table with an explicit map (no scene, no asset).
        /// Pass null to reset back to the seeded table on next access. Kept minimal and side-effect
        /// free for deterministic tests (mirrors the lazy-init reset idiom).
        /// </summary>
        public static void OverrideForTests(IDictionary<string, string> entries)
        {
            if (entries == null)
            {
                s_entries = null;
                return;
            }

            var replacement = new Dictionary<string, LocalizationEntry>();
            foreach (var pair in entries)
            {
                if (string.IsNullOrEmpty(pair.Key))
                {
                    continue;
                }

                replacement[pair.Key] = new LocalizationEntry(pair.Key, pair.Value, pair.Value);
            }

            s_entries = replacement;
        }
    }
}
