using CindarsHope.Core.Events;
using UiDialogueChoice = CindarsHope.Dialogue.DialogueChoice;
using CindarsHope.Quests.Runtime;

namespace CindarsHope.NPC
{
    /// <summary>
    /// Decisao pura do modo de interacao de quest de um NPC (Offer/TurnIn/NoQuest). Extraida de
    /// NpcController para ser testavel sem cena/MonoBehaviour (spec_arch_npc_quest_boundary_residual_v1 14.1/14.2).
    /// Comportamento identico ao anterior, incluindo o fallback Offer quando nao ha servico de quest.
    /// </summary>
    public static class NpcQuestInteractionPolicy
    {
        // Offer only the current step at its registered giver. Recheck on click because
        // the journal may have changed while the conversation was open.
        internal static UiDialogueChoice MainQuestChoice(string npcId, out QuestGiverInteractionMode mode)
        {
            mode = QuestGiverInteractionMode.NoQuest;
            var registry = QuestRuntimeBootstrap.QuestRegistry;
            var service = QuestRuntimeBootstrap.QuestService;
            if (string.IsNullOrEmpty(npcId) || registry == null || service == null) return null;
            foreach (var quest in registry.GetAllQuests())
            {
                if (!quest.IsMainProgression || registry.GetGiverId(quest.QuestId) != npcId) continue;
                if (service.CanTurnIn(quest.QuestId))
                    mode = QuestGiverInteractionMode.TurnIn;
                else if (quest.QuestId != Gameplay.Narrative.NarrativeIds.MainQuestHookId &&
                    !service.HasQuestState(quest.QuestId) && service.ArePrerequisitesComplete(quest.QuestId))
                    mode = QuestGiverInteractionMode.Offer;
                else continue;
                var label = mode == QuestGiverInteractionMode.TurnIn ? Localization.LocalizationService.Text("Entregar missão", "Turn in quest") : Localization.LocalizationService.Text("Ver missão", "View quest");
                return new UiDialogueChoice(label, "campaign:" + quest.QuestId) { Description = quest.DisplayName };
            }
            return null;
        }

        public static QuestGiverInteractionMode ResolveMode(string questId, IQuestInteractionQuery query)
        {
            if (string.IsNullOrWhiteSpace(questId))
            {
                return QuestGiverInteractionMode.NoQuest;
            }

            if (query == null)
            {
                return QuestGiverInteractionMode.Offer;
            }

            if (query.CanTurnIn(questId))
            {
                return QuestGiverInteractionMode.TurnIn;
            }

            return !query.HasQuestState(questId)
                ? QuestGiverInteractionMode.Offer
                : QuestGiverInteractionMode.NoQuest;
        }
    }
}
