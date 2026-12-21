#if UNITY_EDITOR
using System;
using System.Linq;
using CindarsHope.Core;
using CindarsHope.Core.Events;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Farm.Forage;
using CindarsHope.Fonte;
using CindarsHope.Inventory;
using CindarsHope.MainProgression;
using CindarsHope.MainProgression.Runtime;
using CindarsHope.NPC.Friendship;
using CindarsHope.Quests;
using CindarsHope.Quests.Runtime;
using CindarsHope.Save;
using CindarsHope.World.Calendar;
using NUnit.Framework;
using UnityEngine;

namespace CindarsHope.Tests.PlayMode.Composition
{
    // Simulação de domínio. Calendário de coleta e relações são locais ao agente.
    // Inventário, missões, recompensas, Fonte e persistência pertencem ao jogo.
    internal sealed class GameLabCampaign
    {
        readonly QuestService quests = QuestRuntimeBootstrap.QuestService;
        readonly QuestRegistry registry = QuestRuntimeBootstrap.QuestRegistry;
        readonly InventoryManager bag = (InventoryManager)GameBootstrap.Instance.InventoryManager;
        readonly FriendshipState social = new();
        readonly FarmForageSpawnService forage = new(ForageSeasonTable.AllDefinitionsById());
        int day = 1;

        public void Run()
        {
            var main = registry.GetAllQuests().Where(q => q.IsMainProgression)
                .Select(q => q.QuestId).OrderBy(id => id, StringComparer.Ordinal).ToArray();
            Assert.AreEqual(21, main.Length, "Revisar a cobertura do catálogo principal");
            CollectionAssert.AreEquivalent(new[] { CindarsHope.Gameplay.Narrative.NarrativeIds.MainQuestHookId },
                main.Where(Completed).ToArray(), "Apenas a missão de Corvus deve estar entregue");
            var fonte = FonteRuntimeService.Instance;
            Assert.NotNull(fonte);
            Assert.AreEqual(FinalChoiceStatus.Unavailable, fonte.Progression.FinalChoiceState);
            using (var cave = new GameLabExpedition(quests.OnEnemyKilled, quests.OnCaveLevelEntered))
            {
                for (int step = 1; step < main.Length; step++)
                {
                    string id = main.FirstOrDefault(k => !Completed(k) && quests.ArePrerequisitesComplete(k));
                    Assert.NotNull(id, "Nenhuma missão acessível no passo " + step);
                    if (!quests.HasQuestState(id)) Assert.IsTrue(quests.AcceptQuest(id), id);
                    var goals = registry.GetObjectives(id);
                    for (int attempt = 0; attempt <= goals.Count && !quests.CanTurnIn(id); attempt++)
                    {
                        quests.CheckObjectiveProgress(id);
                        if (quests.CanTurnIn(id)) break;
                        var pending = quests.GetQuestState(id).ObjectiveStates.First(o => !o.IsCompleted);
                        var goal = goals.Single(o => o.ObjectiveId == pending.ObjectiveId);
                        Debug.Log($"GameLab step={id} objective={goal.ObjectiveId} depth={cave.Depth}");
                        switch (goal.ObjectiveType)
                        {
                            case QuestObjectiveType.ReachCaveDepth:
                                cave.AdvanceTo(int.Parse(goal.TargetId));
                                break;
                            case QuestObjectiveType.DefeatEnemy:
                                Assert.AreEqual("any", goal.TargetId, "Caça direcionada requer nova estratégia");
                                cave.Hunt(goal.RequiredAmount - pending.CurrentProgress);
                                break;
                            case QuestObjectiveType.CollectItem:
                                Gather(goal);
                                quests.CheckObjectiveProgress(id);
                                break;
                            case QuestObjectiveType.TalkToNpc:
                                if (goal.TargetId == QuestMainActsIds.VaelrionId) Assert.GreaterOrEqual(cave.Depth, 15);
                                if (goal.TargetId == QuestMainActsIds.NymirianId) Assert.GreaterOrEqual(cave.Depth, 60);
                                Assert.IsTrue(social.RegisterDailyConversation(goal.TargetId, day++).Applied);
                                quests.OnNpcTalkedTo(goal.TargetId);
                                break;
                            default: Assert.Fail("Objetivo sem estratégia " + goal.ObjectiveId); break;
                        }
                    }
                    Assert.IsTrue(quests.CanTurnIn(id), id);
                    var delivery = quests.TurnIn(id);
                    Assert.IsTrue(delivery.Succeeded && !delivery.WasAlreadyCompleted && Completed(id),
                        id + " " + delivery.FailureReason);
                    Debug.Log($"GameLab domain=delivery id={id} depth={cave.Depth} kills={cave.Kills}");
                }
                Finish(cave, fonte);
                Debug.Log($"GameLab campaign=domain quests={main.Length} depth={cave.Depth} kills={cave.Kills} " +
                    $"attacks={cave.Attacks} retreats={cave.Retreats} recoveries={cave.Recoveries} tiles={cave.Steps}");
            }
            var save = (SaveManager)GameBootstrap.Instance.SaveManager;
            string message = "Save sem resposta";
            void Observe(GameSavedEvent e) => message = e.Message;
            GameEventBus.Subscribe<GameSavedEvent>(Observe);
            try
            {
                bool saved = save.SaveGame();
                Assert.IsTrue(saved, message);
            }
            finally { GameEventBus.Unsubscribe<GameSavedEvent>(Observe); }
            var data = JsonUtility.FromJson<GameSaveData>(System.IO.File.ReadAllText(save.SaveFilePath));
            Assert.AreEqual("ending_protect", data.MainProgression.PostGameWorldState);
            foreach (string id in main)
                Assert.AreEqual((int)QuestStateStatus.Completed,
                    data.Quests.QuestStates.Single(q => q.QuestId == id).State, id);
            Assert.IsTrue(save.LoadGame());
            Assert.IsTrue(main.All(id => QuestRuntimeBootstrap.QuestService.GetCompletedQuests()
                .Any(q => q.QuestId == id)));
            VerifyEnding(FonteRuntimeService.Instance);
            Debug.Log("GameLab end=ending_protect reload=verified");
        }

        bool Completed(string id) => quests.GetCompletedQuests().Any(r => r.QuestId == id);

        void Gather(QuestObjective goal)
        {
            // Um ponto de coleta por dia simulado, respeitando o catálogo sazonal.
            int limit = day + GameDate.DaysPerYear * 3;
            while (bag.GetAmount(goal.TargetId) < goal.RequiredAmount && day < limit)
            {
                var season = new GameDate(day).CurrentSeason.ToString();
                var table = ForageSeasonTable.ForSeason(season);
                var index = ForageStableHash.SelectDailyIndices("lab_001", day, table.Count, 1).Single();
                var source = table[index];
                var node = new ForageSpawnState { ForageId = source.ForageId, SpawnedDay = day,
                    ForageInstanceId = "lab_" + day, ZoneId = "zone_farm" };
                day++;
                if (source.ItemId != goal.TargetId) continue;
                var result = forage.Collect(node, node.SpawnedDay, season);
                Assert.IsTrue(result.Success, result.FailureReason);
                Assert.IsTrue(bag.TryAddItem(result.ItemId, result.Quantity).Success, result.ItemId);
            }
            Assert.GreaterOrEqual(bag.GetAmount(goal.TargetId), goal.RequiredAmount, goal.ObjectiveId);
        }

        static void Finish(GameLabExpedition cave, FonteRuntimeService fonte)
        {
            var p = fonte.Progression;
            var rules = new FinalChoiceService();
            var choice = new FinalChoiceRuntimeAdapter(rules);
            foreach (MainFragmentType fragment in Enum.GetValues(typeof(MainFragmentType)))
                Assert.IsTrue(p.IsFragmentIntegrated(fragment), fragment.ToString());
            Assert.AreEqual(100, cave.Depth);
            Assert.IsFalse(EndgameGate.CanEnterLevel101(rules, p));
            cave.FightBoss("enemy_draconic_elder");
            Assert.IsTrue(EndgameGate.TryUnlockLevel101OnElderDefeated(rules, p));
            Assert.IsTrue(EndgameGate.CanEnterLevel101(rules, p));
            cave.AdvanceTo(101);
            var sequence = new EndgameSequenceController();
            sequence.Begin();
            for (int i = 0; i < EndgameEncounterCatalog.Count - 1; i++)
            {
                Assert.IsFalse(choice.Preview(p, fonte.Section, FinalChoiceType.Protect, fonte.CurrentDay).Success);
                cave.FightBoss(sequence.CurrentEncounter.BossId);
                Assert.IsTrue(sequence.DefeatCurrentEncounter());
                Assert.IsTrue(sequence.AdvanceEncounter());
            }
            Assert.AreEqual(EndgameEncounterCatalog.IthryndorBossId, sequence.CurrentEncounter.BossId);
            var preview = choice.Preview(p, fonte.Section, FinalChoiceType.Protect, fonte.CurrentDay);
            Assert.IsTrue(preview.Success && !preview.ChoiceApplied, preview.FailureReason);
            var result = choice.Apply(p, fonte.Section, FinalChoiceType.Protect, fonte.CurrentDay);
            Assert.IsTrue(result.Success && result.ChoiceApplied && !result.AlreadyApplied, result.FailureReason);
            Assert.IsTrue(fonte.MeetIthryndor());
            Assert.IsTrue(sequence.DefeatCurrentEncounter() && sequence.IsComplete);
            Assert.IsTrue(choice.Apply(p, fonte.Section, FinalChoiceType.Protect, fonte.CurrentDay).AlreadyApplied);
            VerifyEnding(fonte);
        }

        static void VerifyEnding(FonteRuntimeService fonte)
        {
            Assert.AreEqual(MainAct.PostGame, fonte.Progression.CurrentAct);
            Assert.AreEqual(FinalChoiceStatus.Resolved, fonte.Progression.FinalChoiceState);
            Assert.AreEqual("ending_protect", fonte.Progression.PostGameWorldState);
            Assert.AreEqual(Level101AccessStatus.Unlocked, fonte.Progression.Level101AccessState);
            Assert.AreEqual(IthryndorBranch.AllyNoFight, fonte.Branch);
            Assert.IsTrue(fonte.BranchDone);
            Assert.IsTrue(fonte.Progression.IsFragmentIntegrated(MainFragmentType.Hope));
        }
    }
}
#endif
