#if UNITY_EDITOR
using System.Collections;
using System.Linq;
using CindarsHope.Cave.Runtime;
using CindarsHope.Core;
using CindarsHope.Core.Events;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Fonte;
using CindarsHope.Foundation;
using CindarsHope.MainProgression;
using CindarsHope.MainProgression.Runtime;
using CindarsHope.Player;
using CindarsHope.Player.Movement;
using CindarsHope.Quests.Runtime;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed partial class GameLabPlayerControlsTests
    {
        [UnityTest, Timeout(300000)]
        public IEnumerator RevisitClearedPassage()
        {
            yield return NewCampaign();
            yield return EnterCave();
            var run = CaveRunManager.Instance;
            var seed = run.CaveRunSeed;
            int floor = run.CurrentCaveLevel;
            string id = null;
            void Killed(EnemyKilledEvent e) => id ??= e.EnemyInstanceId;
            GameEventBus.Subscribe<EnemyKilledEvent>(Killed);
            try
            {
                using var combat = new GameLabCombatControls();
                float until = Time.realtimeSinceStartup + 90;
                while (string.IsNullOrEmpty(id) && Time.realtimeSinceStartup < until)
                {
                    Assert.IsFalse(GameBootstrap.Instance.ModalManager.HasActiveModal);
                    if (!combat.Tick() && !PlayerController.ActiveInstance.IsWalkingFromAtlas)
                        yield return Atlas("WalkTo_battle");
                    yield return null;
                }
            }
            finally { GameEventBus.Unsubscribe<EnemyKilledEvent>(Killed); }
            Assert.IsNotEmpty(id);
            for (int visit = 2; visit <= 3; visit++)
            {
                yield return ReturnToFarm();
                yield return EnterCave();
                run = CaveRunManager.Instance;
                Assert.AreEqual(seed, run.CaveRunSeed);
                Assert.AreEqual(floor, run.CurrentCaveLevel);
                var records = run.State.VisitedLevelSnapshots[floor].EnemyHpRecords;
                int dead = records.Count(r => r.EnemyInstanceId == id && r.CurrentHp <= 0);
                bool alive = Combat.EnemyHealth.ActiveInstances.Any(e => e && e.name == id && !e.IsDead);
                Debug.Log($"GameLab controls=revisit visit={visit} floor={floor} id={id} deadRecords={dead} alive={alive} seed={seed}");
                Assert.IsFalse(alive, "Inimigo derrotado reapareceu na visita " + visit);
                Assert.AreEqual(1, dead, "Registro de morte ausente ou duplicado na visita " + visit);
            }
        }

        // A crowd can close the last few steps of a route. Walk up to the reachable edge
        // and let the ordinary combat loop take over before trying the exit again.
        static IEnumerator ApproachPassage(PlayerController player, bool forward)
        {
            string label = forward ? "forward" : "back";
            var portal = SceneManager.GetActiveScene().GetRootGameObjects()
                .SelectMany(root => root.GetComponentsInChildren<Cave.CaveExitPortal>())
                .FirstOrDefault(p => p.name.IndexOf(label, System.StringComparison.OrdinalIgnoreCase) >= 0);
            if (!portal) yield break;
            var body = player.GetComponent<Rigidbody2D>();
            var start = body.position;
            Vector2 goal = portal.transform.position;
            var bounds = new Rect(Vector2.Min(start, goal) - Vector2.one * 12,
                Vector2.Max(start, goal) - Vector2.Min(start, goal) + Vector2.one * 24);
            var path = AtlasWalkPath.Find(body, bounds, goal, .6f, null, out var nearest);
            if (path == null && Vector2.Distance(start, nearest) > .3f)
                path = AtlasWalkPath.Find(body, bounds, nearest, .2f, null, out _);
            if (path == null || path.Count == 0) yield break;
            var previous = player.KeyReader;
            var keys = new Walk();
            player.KeyReader = keys;
            try
            {
                foreach (var point in path.Take(14))
                {
                    float until = Time.time + .4f;
                    while (player && body && Vector2.Distance(body.position, point) > .12f)
                    {
                        if (Time.time >= until || GameBootstrap.Instance.ModalManager.HasActiveModal ||
                            Combat.EnemyHealth.ActiveInstances.Any(e => e && !e.IsDead &&
                                Vector2.Distance(e.transform.position, body.position) <= 1.65f)) yield break;
                        keys.Direction = (point - body.position).normalized;
                        yield return null;
                    }
                }
            }
            finally
            {
                if (player && player.KeyReader == keys) player.KeyReader = previous;
                if (body) Debug.Log($"GameLab controls=detour distance={Vector2.Distance(body.position,start):F2} exit={label}");
            }
        }

        static IEnumerator ReturnToFarm()
        {
            if (SceneManager.GetActiveScene().name == SceneNames.Town)
            {
                yield return LeaveHouse();
                yield return Road(SceneNames.Farm);
            }
            if (SceneManager.GetActiveScene().name == SceneNames.CaveRuntime)
            {
                yield return Atlas("RoadRoute");
                Assert.AreEqual(ModalType.CaveCheckpoint, GameBootstrap.Instance.ModalManager.CurrentModal);
                yield return Surface();
            }
            Assert.AreEqual(SceneNames.Farm, SceneManager.GetActiveScene().name);
        }

        static IEnumerator ReturnToTown()
        {
            if (SceneManager.GetActiveScene().name == SceneNames.Town) yield break;
            yield return ReturnToFarm();
            yield return Road(SceneNames.Town);
        }

        static IEnumerator UseCheckpoint(CaveRunManager run, int target)
        {
            var unlocked = run.State.UnlockedCheckpoints.Concat(new[] { 1 }).Distinct().ToArray();
            int best = unlocked.Where(n => n <= target).Max();
            if (run.CurrentCaveLevel <= target && run.CurrentCaveLevel >= best) yield break;
            yield return Atlas("RoadRoute");
            Assert.AreEqual(ModalType.CaveCheckpoint, GameBootstrap.Instance.ModalManager.CurrentModal);
            var stairs = run.GetComponent<CaveCheckpointSelectionUI>();
            for (int i = 0; i < unlocked.Length + 2 && stairs.SelectedCheckpoint != best; i++)
                yield return Press(KeyCode.DownArrow);
            Assert.AreEqual(best, stairs.SelectedCheckpoint);
            yield return Press(KeyCode.Return);
            for (int i = 0; i < 60 && run.CurrentCaveLevel != best; i++) yield return null;
            Assert.AreEqual(best, run.CurrentCaveLevel);
            Debug.Log($"GameLab controls=checkpoint floor={best} target={target}");
        }

        static IEnumerator ReachFloor(int depth)
        {
            if (SceneManager.GetActiveScene().name == SceneNames.CaveRuntime &&
                CaveRunManager.Instance.CurrentCaveLevel == depth) yield break;
            yield return ReturnToFarm();
            var supplies = new GameLabSuppliesControls();
            while (supplies.CanRetry)
            {
                yield return Outfit(supplies);
                yield return Explore(supplies, depth, travel: true);
                if (SceneManager.GetActiveScene().name == SceneNames.CaveRuntime &&
                    CaveRunManager.Instance.CurrentCaveLevel == depth) yield break;
                for (int i = 0; i < 15; i++) yield return null;
            }
            Assert.Fail($"Viagem interrompida para o andar {depth}. {supplies.Summary}");
        }

        static IEnumerator VisitCaveNpc(string id)
        {
            int depth = id == QuestMainActsIds.VaelrionId ? 15 : NymirianAppearance.AppearanceDepth;
            yield return ReachFloor(depth);
            var npc = SceneManager.GetActiveScene().GetRootGameObjects()
                .SelectMany(r => r.GetComponentsInChildren<CaveStoryNpc>())
                .SingleOrDefault(n => n.NpcId == id);
            Assert.IsNotNull(npc, "Encontro indisponível " + id);
            yield return Approach(npc);
            yield return new WaitForFixedUpdate();
            yield return Press(KeyCode.E);
            Assert.AreEqual(ModalType.Dialogue, GameBootstrap.Instance.ModalManager.CurrentModal);
            Debug.Log($"GameLab controls=encounter npc={id} depth={depth}");
        }

        static IEnumerator PlayEnding()
        {
            yield return ReachFloor(FonteRuntimeService.FountainFloor);
            var run = CaveRunManager.Instance;
            foreach (var boss in new[] { EndgameEncounterCatalog.ElderBossId, EndgameEncounterCatalog.VelKaraumBossId,
                EndgameEncounterCatalog.CindrathelBossId, EndgameEncounterCatalog.ArchivistBossId })
                Assert.IsTrue(run.IsBossDefeated(boss), "Vitória ausente " + boss);
            yield return ReturnToFarm();
            var fountain = SceneManager.GetActiveScene().GetRootGameObjects()
                .SelectMany(r => r.GetComponentsInChildren<FonteInteractable>())
                .OrderBy(f => Vector2.Distance(f.transform.position, PlayerController.ActiveInstance.transform.position)).First();
            yield return Approach(fountain);
            yield return new WaitForFixedUpdate();
            yield return Press(KeyCode.E);
            Assert.AreEqual(ModalType.AnyaFountain, GameBootstrap.Instance.ModalManager.CurrentModal);
            Assert.AreEqual(FinalChoiceStatus.Available, FonteRuntimeService.Instance.Progression.FinalChoiceState);
            yield return Press(KeyCode.Alpha1);
            yield return Press(KeyCode.Return);
            yield return Press(KeyCode.Return);
            CheckEnding();
            yield return Press(KeyCode.Escape);
            yield return SaveAndReload();
            CheckEnding();
            Debug.Log("GameLab controls=ending quests=21 branch=ending_protect reload=True");
        }

        static void CheckEnding()
        {
            var registry = QuestRuntimeBootstrap.QuestRegistry;
            var quests = QuestRuntimeBootstrap.QuestService.GetCompletedQuests().Select(q => q.QuestId).ToHashSet();
            var main = registry.GetAllQuests().Where(q => q.IsMainProgression).Select(q => q.QuestId).ToList();
            Assert.AreEqual(21, main.Count);
            Assert.IsTrue(main.All(quests.Contains));
            var fountain = FonteRuntimeService.Instance;
            Assert.IsTrue(fountain.BranchDone);
            Assert.AreEqual(IthryndorBranch.AllyNoFight, fountain.Branch);
            Assert.AreEqual("ending_protect", fountain.Progression.PostGameWorldState);
            Assert.AreEqual(FinalChoiceStatus.Resolved, fountain.Progression.FinalChoiceState);
        }

        [UnityTest]
        public IEnumerator MeetOutdoorResident()
        {
            yield return NewCampaign();
            yield return Visit(QuestRuntimeIds.MaelorId);
            yield return EndConversation();
        }
    }
}
#endif
