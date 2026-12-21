#if UNITY_EDITOR
using System;
using System.Collections;
using System.IO;
using System.Linq;
using CindarsHope.Cave.Runtime;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Narrative;
using CindarsHope.Player;
using CindarsHope.Player.InputRouting;
using CindarsHope.Save;
using CindarsHope.World;
using CindarsHope.NPC;
using CindarsHope.NPC.Schedule;
using CindarsHope.Quests;
using CindarsHope.Gameplay.Narrative;
using CindarsHope.Quests.Runtime;
using CindarsHope.UI.Map;
using CindarsHope.Player.Movement;
using CindarsHope.UI.Runtime;
using CindarsHope.UI.Title;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;
using UnityEngine.UI;

namespace CindarsHope.Tests.PlayMode.Composition
{
    // Separate from GameLabCampaign. No domain simulation, quest writes or direct movement.
    public sealed partial class GameLabPlayerControlsTests : GameLabPlayModeFixture
    {
        sealed class Tap : IPlayerKeyReader
        {
            readonly KeyCode key;
            readonly int frame = Time.frameCount + 1;
            public Tap(KeyCode key) { this.key = key; }
            public bool GetKey(KeyCode k) => k == key && Time.frameCount == frame;
            public bool GetKeyDown(KeyCode k) => GetKey(k);
            public bool GetKeyUp(KeyCode k) => k == key && Time.frameCount == frame + 1;
        }

        internal static IEnumerator Press(KeyCode key)
        {
            var actor = PlayerController.ActiveInstance;
            var prior = actor.KeyReader;
            var attack = key == KeyCode.G || key == KeyCode.X ? actor.GetComponent<Combat.PlayerAttackController>() : null;
            var oldAttack = attack?.KeyReader;
            actor.KeyReader = new Tap(key);
            if (attack) attack.KeyReader = actor.KeyReader;
            try { yield return null; yield return null; }
            finally
            {
                if (actor) actor.KeyReader = prior;
                if (attack) attack.KeyReader = oldAttack;
            }
        }

        static IEnumerator NewCampaign()
        {
            string dir = Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",Guid.NewGuid().ToString("N"));
            void Isolate(Scene scene, LoadSceneMode mode) =>
                (GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(dir);
            SceneManager.sceneLoaded += Isolate;
            try
            {
                SceneManager.LoadScene(SceneNames.Farm);
                for(int i=0;i<4;i++) yield return null;
                var save = (SaveManager)GameBootstrap.Instance.SaveManager;
                save.ConfigureTemporarySaveDirectoryForValidation(dir);
                Assert.AreEqual(Path.GetFullPath(dir), Path.GetDirectoryName(Path.GetFullPath(save.SaveFilePath)));
                var title = CampaignTitleView.Instance;
                if (!title.IsOpen) title.Open();
                Assert.IsTrue(title.IsOpen);
                var menu = title.GetComponent<TitleScreenController>();
                Assert.IsTrue(menu.ViewModel.CanStartNewGame && !menu.ViewModel.CanContinue);
                title.Close();
                menu.StartNewGame();
                for(int i=0;i<8;i++) yield return null;
                if (IntroSequenceController.Instance?.IsOpen == true) yield return Press(KeyCode.Escape);
                Assert.IsFalse(IntroSequenceController.Instance?.IsOpen == true);
                Debug.Log($"GameLab controls=new scene={SceneManager.GetActiveScene().name} modal={GameBootstrap.Instance.ModalManager.CurrentModal}");
            }
            finally { SceneManager.sceneLoaded -= Isolate; }
        }

        static IEnumerator Atlas(string name)
        {
            var map = VaalaraMapPanel.Instance;
            yield return Press(KeyCode.M);
            Assert.IsTrue(map.IsOpen, "Atlas bloqueado por " + GameBootstrap.Instance.ModalManager.CurrentModal);
            var button = Resources.FindObjectsOfTypeAll<Canvas>().Where(c => c.isActiveAndEnabled && c.name == "VaalaraMapCanvas")
                .SelectMany(c => c.GetComponentsInChildren<Button>()).SingleOrDefault(b => b.name == name);
            Assert.IsTrue(button && button.IsInteractable(), "Destino indisponível " + name);
            Debug.Log("GameLab controls=atlas target=" + name);
            button.onClick.Invoke();
            yield return null;
        }

        static IEnumerator Respawn(PlayerManager stats)
        {
            float until = Time.realtimeSinceStartup + 20;
            Button option = null;
            while (Time.realtimeSinceStartup < until)
            {
                option = CindarsHope.UI.Death.DeathScreenCanvasController.Instance?
                    .GetComponentsInChildren<Button>().SingleOrDefault(b => b.name == "RespawnButton");
                if (option && option.isActiveAndEnabled && option.IsInteractable()) break;
                yield return null;
            }
            Assert.IsTrue(option && option.isActiveAndEnabled && option.IsInteractable());
            option.onClick.Invoke();
            while ((stats.CurrentHP <= 0 || SceneManager.GetActiveScene().name != SceneNames.Farm ||
                GameBootstrap.Instance.ModalManager.HasActiveModal) && Time.realtimeSinceStartup < until) yield return null;
            Debug.Log($"GameLab controls=respawn hp={stats.CurrentHP} scene={SceneManager.GetActiveScene().name}");
            Assert.AreEqual(SceneNames.Farm, SceneManager.GetActiveScene().name);
            Assert.Greater(stats.CurrentHP, 0);
        }

        sealed class Walk : IPlayerKeyReader
        {
            public Vector2 Direction;
            public bool GetKey(KeyCode key) => key switch
            {
                KeyCode.W => Direction.y > .38f,
                KeyCode.S => Direction.y < -.38f,
                KeyCode.D => Direction.x > .38f,
                KeyCode.A => Direction.x < -.38f,
                _ => false
            };
            public bool GetKeyDown(KeyCode key) => false;
            public bool GetKeyUp(KeyCode key) => false;
        }

        static IEnumerator Approach(Component door)
        {
            var player = PlayerController.ActiveInstance;
            var body = player.GetComponent<Rigidbody2D>();
            var zone = door.GetComponents<Collider2D>().FirstOrDefault(c => c.enabled && c.isTrigger);
            var previous = player.KeyReader;
            var walk = new Walk();
            player.KeyReader = walk;
            try
            {
                for (int i = 0; i < 12; i++)
                {
                    var bounds = VaalaraMapProjection.BoundsFor(SceneManager.GetActiveScene().name);
                    if (bounds.width <= 0 || !bounds.Contains(body.position) || !bounds.Contains(door.transform.position))
                    {
                        var goal = (Vector2)door.transform.position;
                        bounds = new Rect(Vector2.Min(goal,body.position) - Vector2.one * 10,
                            Vector2.Max(goal,body.position) - Vector2.Min(goal,body.position) + Vector2.one * 20);
                    }
                    var path = AtlasWalkPath.Find(body, bounds,
                        door.transform.position, door is HouseDoorInteractable ? (zone ? .4f : 1f) : (zone ? .22f : .58f), zone, out var nearest);
                    if (path == null)
                    {
                        // The Atlas grid is anchored at our feet. Move toward its closest
                        // reachable point and resample before giving up on a narrow entrance.
                        Debug.Log($"GameLab controls=approachRetry pos={body.position} nearest={nearest} goal={door.transform.position}");
                        if (Vector2.Distance(body.position, nearest) > .4f)
                            path = AtlasWalkPath.Find(body, bounds, nearest, .2f, null, out _);
                        if (path == null || path.Count == 0)
                        {
                            walk.Direction = (i % 4) switch
                            {
                                0 => Vector2.down, 1 => Vector2.right, 2 => Vector2.up, _ => Vector2.left
                            };
                            yield return new WaitForSeconds(.12f);
                            walk.Direction = Vector2.zero;
                            continue;
                        }
                    }
                    if (path.Count == 0) yield break;
                    foreach (var point in door is HouseDoorInteractable ? path.AsEnumerable() : path.Take(45))
                    {
                        float end = Time.realtimeSinceStartup + .8f;
                        while (Vector2.Distance(body.position, point) > .11f && Time.realtimeSinceStartup < end)
                        {
                            walk.Direction = (point - body.position).normalized;
                            yield return null;
                        }
                        if (Vector2.Distance(body.position, point) > .11f) break;
                    }
                    Debug.Log($"GameLab controls=walk pos={body.position} door={door.transform.position}");
                }
                Assert.Fail("Rota até " + door.name + " bloqueada em " + body.position);
            }
            finally { if (player) player.KeyReader = previous; }
        }

        internal static IEnumerator SelectAction(string pt, string en)
        {
            float until = Time.realtimeSinceStartup + 5;
            do
            {
                yield return null;
                var button = Resources.FindObjectsOfTypeAll<Button>()
                    .FirstOrDefault(b => b.isActiveAndEnabled && b.IsInteractable() && b.gameObject.scene.isLoaded &&
                        b.GetComponentsInChildren<Text>().Any(t => t.text.StartsWith(pt, StringComparison.Ordinal)
                            || t.text.StartsWith(en, StringComparison.Ordinal)));
                if (!button) continue;
                Debug.Log($"GameLab controls=click action={pt} modal={GameBootstrap.Instance.ModalManager.CurrentModal}");
                button.onClick.Invoke();
                yield return null;
                yield break;
            } while (Time.realtimeSinceStartup < until);
            Assert.Fail($"Ação indisponível {pt} modal={GameBootstrap.Instance.ModalManager.CurrentModal}");
        }
        [UnityTest]
        public IEnumerator MeetCorvus()
        {
            yield return NewCampaign();
            yield return SleepAtFarm();
            yield return Road(SceneNames.Town);
            yield return Visit(NarrativeIds.CorvusNpcId);
            var service = QuestRuntimeBootstrap.QuestService;
            Assert.AreEqual((int)QuestStateStatus.ReadyToComplete, service.GetQuestState(NarrativeIds.MainQuestHookId)?.State);
            yield return Deliver(NarrativeIds.MainQuestHookId);
            yield return Accept(QuestMainAct1Ids.Quest01FonteAdormecida);
        }

        static IEnumerator SleepAtFarm()
        {
            var clock = GameBootstrap.Instance.GameTimeManager;
            int day = clock.CurrentDay;
            for (int i = 0; i < 4 && clock.CurrentDay == day; i++)
            {
                yield return Atlas("WalkTo_bed");
                float until = Time.realtimeSinceStartup + 40;
                while (PlayerController.ActiveInstance.IsWalkingFromAtlas && Time.realtimeSinceStartup < until) yield return null;
                yield return new WaitForSecondsRealtime(.8f);
                if (clock.CurrentDay == day && !GameBootstrap.Instance.ModalManager.HasActiveModal)
                {
                    var player = PlayerController.ActiveInstance;
                    if (player.GetComponentInChildren<Interaction.InteractionSystem>()?.GetCurrentInteractable() is BedInteractable)
                        yield return Press(KeyCode.E);
                    else if (!string.IsNullOrEmpty(player.AtlasRouteFailure) || i == 1)
                    {
                        Debug.Log("GameLab controls=bedViaTown failure=" + player.AtlasRouteFailure);
                        yield return Road(SceneNames.Town);
                        yield return Road(SceneNames.Farm);
                    }
                }
                Debug.Log($"GameLab controls=sleep day={clock.CurrentDay} pos={PlayerController.ActiveInstance.transform.position} modal={GameBootstrap.Instance.ModalManager.CurrentModal} hook={NarrativeRuntimeBootstrap.MainQuestHook?.AlreadyOffered}");
            }
            Assert.AreEqual(day + 1, clock.CurrentDay);
        }

        static IEnumerator Deliver(string id)
        {
            yield return SelectAction("Entregar missão", "Turn in quest");
            var service = QuestRuntimeBootstrap.QuestService;
            Assert.AreEqual(1, service.GetCompletedQuests().Count(q => q.QuestId == id));
            Debug.Log("GameLab controls=delivered quest=" + id);
            yield return new WaitForSecondsRealtime(.5f);
        }

        static IEnumerator Accept(string id)
        {
            var service = QuestRuntimeBootstrap.QuestService;
            Assert.IsFalse(service.HasQuestState(id));
            yield return Visit(QuestRuntimeBootstrap.QuestRegistry.GetGiverId(id));
            yield return SelectAction("Ver missão", "View quest");
            Assert.AreEqual(ModalType.QuestOffer, GameBootstrap.Instance.ModalManager.CurrentModal);
            yield return SelectAction("Aceitar · ", "Accept · ");
            Assert.IsTrue(service.GetActiveQuests().Any(q => q.QuestId == id));
            Debug.Log("GameLab controls=accepted quest=" + id);
        }

        static IEnumerator LeaveHouse()
        {
            if (!SceneManager.GetSceneByName("TownInteriorScene").isLoaded) yield break;
            yield return Atlas("RoadRoute");
            float until = Time.realtimeSinceStartup + 45;
            while ((SceneManager.GetSceneByName("TownInteriorScene").isLoaded || PlayerController.ActiveInstance.MovementLocked)
                && Time.realtimeSinceStartup < until) yield return null;
            Assert.IsFalse(SceneManager.GetSceneByName("TownInteriorScene").isLoaded);
            yield return new WaitForSecondsRealtime(.6f);
        }

        static IEnumerator VisitResident(string id)
        {
            yield return LeaveHouse();
            var npc = SceneManager.GetActiveScene().GetRootGameObjects()
                .SelectMany(r => r.GetComponentsInChildren<NpcController>(true))
                .SingleOrDefault(n => n.NpcId == id);
            Assert.IsNotNull(npc, "NPC ausente na cidade " + id);
            var clock = GameBootstrap.Instance.GameTimeManager;
            bool Available() => npc.isActiveAndEnabled && !NpcScheduleAvailabilityGate.IsUnavailable(npc.NpcData);
            Debug.Log($"GameLab controls=resident npc={id} hour={clock.CurrentHourOfDay} available={Available()}");
            float until = Time.realtimeSinceStartup + 1200;
            while (!Available() && Time.realtimeSinceStartup < until) yield return null;
            Assert.IsTrue(Available(), "Sem atendimento " + id);
            bool talked = false;
            void Observe(NpcInteractionStartedEvent e) { if (e.NpcId == id) talked = true; }
            GameEventBus.Subscribe<NpcInteractionStartedEvent>(Observe);
            try
            {
                for (int i = 0; i < 4 && !talked; i++)
                {
                    yield return Approach(npc);
                    yield return new WaitForFixedUpdate();
                    var focus = PlayerController.ActiveInstance.GetComponentInChildren<Interaction.InteractionSystem>()?.GetCurrentInteractable();
                    Debug.Log($"GameLab controls=focus npc={id} selected={focus?.GetType().Name} prompt={focus?.InteractionPrompt}");
                    yield return Press(KeyCode.E);
                    yield return new WaitForSecondsRealtime(.4f);
                }
                Debug.Log($"GameLab controls=resident npc={id} hour={clock.CurrentHourOfDay} talked={talked}");
                Assert.IsTrue(talked);
                Assert.AreEqual(ModalType.Dialogue, GameBootstrap.Instance.ModalManager.CurrentModal);
            }
            finally { GameEventBus.Unsubscribe<NpcInteractionStartedEvent>(Observe); }
        }
        static IEnumerator Visit(string id)
        {
            if (id == QuestMainActsIds.VaelrionId || id == QuestMainActsIds.NymirianId)
            {
                yield return VisitCaveNpc(id);
                yield break;
            }
            if (SceneManager.GetActiveScene().name == SceneNames.Farm)
            {
                yield return RecoverAtFarm(new GameLabSuppliesControls());
                var hour = GameBootstrap.Instance.GameTimeManager.CurrentHourOfDay;
                // Allow an hour to walk across town before the evening schedule change.
                if (hour >= 17 || hour < 6) yield return SleepAtFarm();
            }
            yield return ReturnToTown();
            var clock = GameBootstrap.Instance.GameTimeManager;
            var npc = SceneManager.GetActiveScene().GetRootGameObjects()
                .SelectMany(root => root.GetComponentsInChildren<NpcShopController>())
                .SingleOrDefault(n => n.NpcData?.NpcId == id);
            if (npc == null)
            {
                yield return VisitResident(id);
                yield break;
            }
            var presentation = npc.GetComponent<NpcInteriorPresentationAdapter>();
            var waiting = new GameLabSuppliesControls();
            float end;
            if (!presentation.IsPresented)
            {
                yield return LeaveHouse();
                string house = presentation.InteriorHouseId;
                Assert.IsNotEmpty(house, "NPC sem endereço " + id);
                Debug.Log($"GameLab controls=visit npc={id} house={house} hour={clock.CurrentHourOfDay} hp={((PlayerManager)GameBootstrap.Instance.PlayerManager).CurrentHP}");
                var door = SceneManager.GetActiveScene().GetRootGameObjects()
                    .SelectMany(root => root.GetComponentsInChildren<HouseDoorInteractable>())
                    .Single(d => d.GetComponentsInParent<Transform>().Any(t => t.name == house));
                yield return Approach(door);
                var hours = door.GetComponent<IHouseDoorAccessPolicy>();
                if (hours != null && !hours.CanOpen(out var reason))
                {
                    Debug.Log($"GameLab controls=closed house={house} hour={clock.CurrentHourOfDay} reason={reason}");
                    end = Time.realtimeSinceStartup + 300;
                    while (!hours.CanOpen(out _) && Time.realtimeSinceStartup < end)
                    {
                        if (waiting.NeedsCare) yield return waiting.Care();
                        else yield return null;
                    }
                    Assert.IsTrue(hours.CanOpen(out reason), reason);
                }
                bool Inside() => SceneManager.GetSceneByName("TownInteriorScene").isLoaded;
                for (int n = 0; n < 3 && !Inside(); n++)
                {
                    yield return Press(KeyCode.E);
                    yield return new WaitForSecondsRealtime(2);
                }
                Assert.IsTrue(Inside(), $"Falha na entrada de {house} pos={PlayerController.ActiveInstance.transform.position} hour={clock.CurrentHourOfDay} open={door.IsOpen} modal={GameBootstrap.Instance.ModalManager.CurrentModal} hp={((PlayerManager)GameBootstrap.Instance.PlayerManager).CurrentHP}");
                end = Time.realtimeSinceStartup + 40;
                while (PlayerController.ActiveInstance.MovementLocked && Time.realtimeSinceStartup < end) yield return null;
            }
            bool Ready() => presentation.IsPresented && !NpcScheduleAvailabilityGate.IsUnavailable(npc.NpcData);
            Debug.Log($"GameLab controls=schedule hour={clock.CurrentHourOfDay} closed={NpcScheduleAvailabilityGate.IsUnavailable(npc.NpcData)} present={presentation.IsPresented}");
            end = Time.realtimeSinceStartup + 300;
            while (!Ready() && Time.realtimeSinceStartup < end &&
                   ((PlayerManager)GameBootstrap.Instance.PlayerManager).CurrentHP > 0 &&
                   !GameBootstrap.Instance.ModalManager.HasActiveModal)
            {
                if (waiting.NeedsCare) yield return waiting.Care();
                else yield return null;
            }
            Assert.IsTrue(Ready(), "NPC indisponível no interior " + id);
            bool talked = false;
            void Observe(NpcInteractionStartedEvent e) { if (e.NpcId == id) talked = true; }
            GameEventBus.Subscribe<NpcInteractionStartedEvent>(Observe);
            try
            {
                for (int n = 0; n < 3 && !talked; n++)
                {
                    yield return Atlas("WalkTo_" + npc.name);
                    end = Time.realtimeSinceStartup + 45;
                    while (PlayerController.ActiveInstance.IsWalkingFromAtlas && Time.realtimeSinceStartup < end) yield return null;
                    if (!talked) yield return Press(KeyCode.E);
                    Debug.Log($"GameLab controls=talk hour={clock.CurrentHourOfDay} pos={PlayerController.ActiveInstance.transform.position} failure={PlayerController.ActiveInstance.AtlasRouteFailure}");
                    yield return null;
                }
                Assert.IsTrue(talked, "Sem conversa com " + id);
                Assert.AreEqual(ModalType.Dialogue, GameBootstrap.Instance.ModalManager.CurrentModal);
                if (id == QuestRuntimeIds.ThalindraId)
                {
                    yield return Press(KeyCode.Return);
                    yield return null;
                }
            }
            finally { GameEventBus.Unsubscribe<NpcInteractionStartedEvent>(Observe); }
        }

        internal static IEnumerator EndConversation()
        {
            for (int i = 0; i < 4 && GameBootstrap.Instance.ModalManager.CurrentModal == ModalType.Dialogue; i++)
            {
                if (SceneManager.GetActiveScene().name == SceneNames.CaveRuntime)
                    yield return SelectAction("Até logo", "Farewell");
                else yield return Press(KeyCode.Escape);
                yield return new WaitForSecondsRealtime(.4f);
            }
            Assert.IsFalse(GameBootstrap.Instance.ModalManager.HasActiveModal);
        }

        [UnityTest, Timeout(43200000)]
        public IEnumerator FollowMainStory()
        {
            yield return MeetCorvus();
            bool full = Environment.GetEnvironmentVariable("VAALARA_LAB_STORY") == "1";
            var registry = QuestRuntimeBootstrap.QuestRegistry;
            var service = QuestRuntimeBootstrap.QuestService;
            string id = QuestMainAct1Ids.Quest01FonteAdormecida;
            for (int step = 0; step < 80; step++)
            {
                var state = service.GetQuestState(id);
                if (service.CanTurnIn(id))
                {
                    yield return Visit(registry.GetGiverId(id));
                    yield return Deliver(id);
                    var next = registry.GetAllQuests().SingleOrDefault(q => q.IsMainProgression &&
                        !service.HasQuestState(q.QuestId) && service.ArePrerequisitesComplete(q.QuestId));
                    if (next == null)
                    {
                        Assert.AreEqual(QuestMainActsIds.Act4Quest05FinalChoice, id);
                        yield return PlayEnding();
                        yield break;
                    }
                    id = next.QuestId;
                    yield return Accept(id);
                    continue;
                }
                var open = registry.GetObjectives(id).Where(o => state.ObjectiveStates.Any(s =>
                    s.ObjectiveId == o.ObjectiveId && !s.IsCompleted)).ToList();
                var talk = open.FirstOrDefault(o => o.ObjectiveType == QuestObjectiveType.TalkToNpc);
                var collect = open.FirstOrDefault(o => o.ObjectiveType == QuestObjectiveType.CollectItem);
                if (collect != null)
                {
                    int quantity = ((Inventory.InventoryManager)GameBootstrap.Instance.InventoryManager).GetAmount(collect.TargetId);
                    if (quantity < collect.RequiredAmount)
                    {
                        string merchant = collect.TargetId == "item_material_wood" ? "npc_mara" : QuestRuntimeIds.ThalindraId;
                        yield return Visit(merchant);
                        string shop = merchant == "npc_mara" ? "shop_mara" : "shop_thalindra";
                        yield return GameLabTradeControls.Buy(shop, collect.TargetId, collect.RequiredAmount);
                        if (((Inventory.InventoryManager)GameBootstrap.Instance.InventoryManager).GetAmount(collect.TargetId) < collect.RequiredAmount)
                        {
                            yield return ReturnToFarm();
                            yield return SleepAtFarm();
                        }
                        continue;
                    }
                }
                if (!full && id == QuestMainAct1Ids.Quest02RegistrosPerdidos)
                {
                    Assert.IsTrue(open.Count == 1 && talk?.TargetId == QuestRuntimeIds.MaelorId);
                    Debug.Log("GameLab controls=milestone supplies=True next=" + talk.TargetId);
                    yield break;
                }
                if (full && talk?.TargetId != QuestMainActsIds.VaelrionId && talk?.TargetId != QuestMainActsIds.NymirianId &&
                    open.Any(o => o.ObjectiveType != QuestObjectiveType.TalkToNpc))
                {
                    yield return Expedition(id);
                    continue;
                }
                if (talk == null)
                {
                    Debug.Log($"GameLab controls=pending quest={id} objectives={string.Join(",", open.Select(o => o.ObjectiveId))}");
                    Assert.Fail("Objetivo sem rota " + id);
                    yield break;
                }
                yield return Visit(talk.TargetId);
                yield return EndConversation();
                Assert.IsTrue(state.ObjectiveStates.Single(s => s.ObjectiveId == talk.ObjectiveId).IsCompleted);
            }
            Assert.Fail("Sem próximo passo após " + id);
        }

        [UnityTest, Timeout(3600000)]
        public IEnumerator FightAndDescend()
        {
            yield return NewCampaign();
            var supplies = new GameLabSuppliesControls();
            int target = int.TryParse(Environment.GetEnvironmentVariable("VAALARA_LAB_FLOOR"), out int requested)
                ? Mathf.Clamp(requested, 2, 101) : 2;
            for (int attempt = 1; supplies.CanRetry; attempt++)
            {
                Debug.Log($"GameLab controls=attempt number={attempt} target={target}");
                yield return Outfit(supplies);
                yield return Explore(supplies, target);
                if (SceneManager.GetActiveScene().name == SceneNames.CaveRuntime) yield break;
                for (int frame = 0; frame < 15; frame++) yield return null;
            }
            Assert.Fail($"Limite de tentativas para o andar {target}. {supplies.Summary}");
        }

        static IEnumerator Road(string scene)
        {
            yield return Atlas("RoadRoute");
            float end = Time.realtimeSinceStartup + 45;
            while ((SceneManager.GetActiveScene().name != scene || !PlayerController.ActiveInstance)
                && Time.realtimeSinceStartup < end) yield return null;
            Assert.AreEqual(scene, SceneManager.GetActiveScene().name);
            for (int i = 0; i < 8; i++) yield return null;
        }

        static bool CanReturn(string id)
        {
            var service = QuestRuntimeBootstrap.QuestService;
            var state = service.GetQuestState(id);
            return service.CanTurnIn(id) || !QuestRuntimeBootstrap.QuestRegistry.GetObjectives(id).Any(o =>
                o.ObjectiveType != QuestObjectiveType.TalkToNpc && state.ObjectiveStates.Any(s =>
                    s.ObjectiveId == o.ObjectiveId && !s.IsCompleted));
        }

        static IEnumerator Expedition(string id)
        {
            yield return ReturnToFarm();
            var supplies = new GameLabSuppliesControls();
            while (supplies.CanRetry)
            {
                yield return Outfit(supplies);
                yield return Explore(supplies, 101, id);
                if (CanReturn(id) &&
                    SceneManager.GetActiveScene().name == SceneNames.Farm)
                {
                    yield break;
                }
                for (int i = 0; i < 15; i++) yield return null;
            }
            Assert.Fail($"Expedição interrompida em {id}. {supplies.Summary}");
        }

        static string NextDestination(string questId)
        {
            var service = QuestRuntimeBootstrap.QuestService;
            if (CanReturn(questId)) return "WalkTo_ascent";
            var state = service.GetQuestState(questId);
            var open = QuestRuntimeBootstrap.QuestRegistry.GetObjectives(questId)
                .Where(o => state.ObjectiveStates.Any(s => s.ObjectiveId == o.ObjectiveId && !s.IsCompleted)).ToList();
            if (open.Any(o => o.ObjectiveType == QuestObjectiveType.CollectItem)
                && Cave.Resources.ResourceNode.ActiveInstances.Any(n => n && !n.IsDepleted)) return "WalkTo_mine";
            // Clear enemies along the way before seeking extra fights at the destination.
            if (open.Any(o => o.ObjectiveType == QuestObjectiveType.ReachCaveDepth)) return "WalkTo_descent";
            if (open.Any(o => o.ObjectiveType == QuestObjectiveType.DefeatEnemy)
                && Combat.EnemyHealth.ActiveInstances.Any(e => e && !e.IsDead)) return "WalkTo_battle";
            return "WalkTo_descent";
        }
        [UnityTest]
        public IEnumerator MineAndReturn()
        {
            yield return NewCampaign();
            yield return EnterCave();
            var bag = (Inventory.InventoryManager)GameBootstrap.Instance.InventoryManager;
            const string stone = "item_material_stone";
            int initial = bag.GetAmount(stone);
            using var combat = new GameLabCombatControls();
            float until = Time.realtimeSinceStartup + 180;
            var player = PlayerController.ActiveInstance;
            while (Time.realtimeSinceStartup < until)
            {
                var modal = GameBootstrap.Instance.ModalManager.CurrentModal;
                if (modal == ModalType.CaveCheckpoint) break;
                Assert.AreEqual(ModalType.None, modal);
                if (!combat.Tick() && !player.IsWalkingFromAtlas)
                {
                    int count = bag.GetAmount(stone);
                    Debug.Log($"GameLab controls=mine stones={count} pos={player.transform.position}");
                    yield return Atlas(count == initial ? "WalkTo_mine" : "WalkTo_ascent");
                    yield return new WaitForSecondsRealtime(.25f);
                }
                yield return null;
            }
            Assert.AreEqual(ModalType.CaveCheckpoint, GameBootstrap.Instance.ModalManager.CurrentModal);
            yield return Surface();
            Assert.Greater(bag.GetAmount(stone), initial);
            Debug.Log($"GameLab controls=returned stones={bag.GetAmount(stone)} initial={initial}");
        }

        static IEnumerator Surface()
        {
            yield return Press(KeyCode.DownArrow);
            yield return Press(KeyCode.Return);
            var until = Time.realtimeSinceStartup + 45;
            while (SceneManager.GetActiveScene().name != SceneNames.Farm && Time.realtimeSinceStartup < until) yield return null;
            Assert.AreEqual(SceneNames.Farm, SceneManager.GetActiveScene().name);
            for (int i = 0; i < 8; i++) yield return null;
        }
        static IEnumerator SaveAndReload()
        {
            string saved = null, loaded = null;
            void Saved(GameSavedEvent e) { if (e.WasSuccessful) saved = e.SavePath; }
            void Loaded(GameLoadedEvent e) { if (e.WasSuccessful) loaded = e.SavePath; }
            GameEventBus.Subscribe<GameSavedEvent>(Saved);
            GameEventBus.Subscribe<GameLoadedEvent>(Loaded);
            try
            {
                var path = ((SaveManager)GameBootstrap.Instance.SaveManager).SaveFilePath;
                Assert.IsTrue(Path.GetFullPath(path).StartsWith(Path.GetFullPath(Path.Combine(
                    Application.temporaryCachePath, "town-interior-save-tests")) + Path.DirectorySeparatorChar));
                yield return Press(KeyCode.Escape);
                Assert.AreEqual(ModalType.Pause, GameBootstrap.Instance.ModalManager.CurrentModal);
                yield return SelectAction("Salvar agora", "Save now");
                Assert.AreEqual(path, saved);
                yield return SelectAction("Carregar partida", "Load game");
                Assert.AreEqual(ModalType.SystemConfirm, GameBootstrap.Instance.ModalManager.CurrentModal);
                yield return Press(KeyCode.Return);
                Assert.AreEqual(path, loaded);
                for (int i = 0; i < 8; i++) yield return null;
                Debug.Log("GameLab controls=reload save=True load=True");
            }
            finally
            {
                GameEventBus.Unsubscribe<GameSavedEvent>(Saved);
                GameEventBus.Unsubscribe<GameLoadedEvent>(Loaded);
            }
        }

        [UnityTest]
        public IEnumerator ReloadNewCampaign()
        {
            yield return NewCampaign();
            string sword = EquippedSword();
            yield return SaveAndReload();
            Assert.AreEqual(sword, EquippedSword());
        }
        static string EquippedSword()
        {
            var hand = Equipment.EquipmentManager.Instance.GetEquippedItem(EquipmentSlot.RightHand);
            var bag = (Inventory.InventoryManager)GameBootstrap.Instance.InventoryManager;
            var sword = bag.Slots.Single(s => !s.IsEmpty && s.ItemId == "item_weapon_sword_iron");
            Assert.AreEqual(1, sword.Amount);
            Assert.IsTrue(sword.IsEquipped);
            Assert.IsTrue(Inventory.ItemInstanceIdUtility.IsForItem(sword.ItemId, hand));
            Assert.AreEqual(hand, sword.ItemInstanceId);
            return hand;
        }

        static IEnumerator LoseFight(PlayerManager stats)
        {
            yield return EnterCave();
            // Exercise an actual defeat. Let the nearest enemy attack without defending.
            float until = Time.realtimeSinceStartup + 90;
            while (stats.CurrentHP > 0 && Time.realtimeSinceStartup < until)
            {
                if (!PlayerController.ActiveInstance.IsWalkingFromAtlas && !GameBootstrap.Instance.ModalManager.HasActiveModal)
                    yield return Atlas("WalkTo_battle");
                yield return new WaitForSecondsRealtime(1);
            }
            Assert.LessOrEqual(stats.CurrentHP, 0);
            yield return Respawn(stats);
            for (int frame = 0; frame < 15; frame++) yield return null;
        }

        [UnityTest]
        public IEnumerator RecoverSword()
        {
            yield return NewCampaign();
            var initial = EquippedSword();
            var stats = (PlayerManager)GameBootstrap.Instance.PlayerManager;
            yield return LoseFight(stats);
            var recovery = (Player.Death.CorpseRecoveryManager)GameBootstrap.Instance.CorpseRecoveryManager;
            Assert.IsTrue(recovery.HasActiveCorpse);
            Assert.IsTrue(recovery.ActiveCorpse.EquipmentItems.Any(i => i.ItemInstanceId == initial));
            Assert.IsEmpty(Equipment.EquipmentManager.Instance.GetEquippedItem(EquipmentSlot.RightHand) ?? "");
            yield return EnterCave();
            yield return Atlas("WalkTo_corpse");
            float until = Time.realtimeSinceStartup + 60;
            while (!GameBootstrap.Instance.ModalManager.HasActiveModal && Time.realtimeSinceStartup < until) yield return null;
            Assert.AreEqual(ModalType.CorpseRecovery, GameBootstrap.Instance.ModalManager.CurrentModal);
            yield return Press(KeyCode.Return);
            Assert.IsFalse(recovery.HasActiveCorpse);
            Assert.AreEqual(initial, EquippedSword());
            Debug.Log($"GameLab controls=recovered sword={initial} quantity=1 hp={stats.CurrentHP}");
        }
        static IEnumerator EnterCave()
        {
            yield return Atlas("CaveRoute");
            float deadline = Time.realtimeSinceStartup + 40;
            while ((SceneManager.GetActiveScene().name != SceneNames.CaveRuntime || CaveRunManager.Instance == null ||
                PlayerController.ActiveInstance == null) && Time.realtimeSinceStartup < deadline) yield return null;
            Assert.AreEqual(SceneNames.CaveRuntime, SceneManager.GetActiveScene().name);
            for(int i=0;i<5;i++)yield return null;
        }

        static IEnumerator Explore(GameLabSuppliesControls supplies, int target, string questId = null, bool travel = false)
        {
            yield return EnterCave();
            float deadline;
            var run = CaveRunManager.Instance;
            int destination = target;
            if (questId != null)
            {
                var depth = QuestRuntimeBootstrap.QuestRegistry.GetObjectives(questId)
                    .FirstOrDefault(o => o.ObjectiveType == QuestObjectiveType.ReachCaveDepth);
                if (int.TryParse(depth?.TargetId, out int requested)) destination = requested;
            }
            var corpse = (GameBootstrap.Instance.CorpseRecoveryManager as CindarsHope.Player.Death.CorpseRecoveryManager)?.ActiveCorpse;
            if (corpse != null && corpse.CaveLevel > 0) destination = corpse.CaveLevel;
            yield return UseCheckpoint(run, destination);
            var player = PlayerController.ActiveInstance;
            var stats = (PlayerManager)GameBootstrap.Instance.PlayerManager;
            var equipment = Equipment.EquipmentManager.Instance;
            string startingWeapon = equipment.GetEquippedItem(EquipmentSlot.RightHand);
            int kills=0, floor=0, retries=0;
            var recovery = GameBootstrap.Instance.CorpseRecoveryManager as CindarsHope.Player.Death.CorpseRecoveryManager;
            void Killed(EnemyKilledEvent e)
            {
                kills++;
                supplies.RecordKill(floor, e.EnemyInstanceId);
                Debug.Log($"GameLab controls=kill id={e.EnemyId} hp={stats.CurrentHP} floor={floor}");
            }
            GameLabCaveRoute passage = null;
            void Hurt(PlayerDamagedEvent hit)
            {
                if (player && run && run.CurrentCaveLevel == floor)
                    passage?.NoteDamage(player.transform.position, hit.DamageAmount, hit.SourceId);
            }
            using var combat = new GameLabCombatControls();
            GameEventBus.Subscribe<EnemyKilledEvent>(Killed);
            GameEventBus.Subscribe<PlayerDamagedEvent>(Hurt);
            try
            {
                var origin = player.transform.position;
                float travelled=0;
                deadline = Time.realtimeSinceStartup + (questId == null ? 150 * target : 1200);
                float nextPlan=0;
                bool takingExit = false;
                int lastKills = -1;
                bool exploreExit = false;
                int lastHp = stats.CurrentHP;
                bool trace = Environment.GetEnvironmentVariable("VAALARA_LAB_CONTACT") == "1";
                while (Time.realtimeSinceStartup < deadline && run != null && player != null)
                {
                    if (trace && stats.CurrentHP < lastHp)
                    {
                        var pos = player.transform.position;
                        var threats = Combat.EnemyHealth.ActiveInstances.Where(e => e && !e.IsDead)
                            .OrderBy(e => Vector2.Distance(pos, e.transform.position)).Take(3)
                            .Select(e => $"{e.name}({Vector2.Distance(pos,e.transform.position):F2}/{e.GetComponent<Collider2D>()?.bounds.extents.x:F2}/{e.CurrentHp}/{Physics2D.Linecast(pos,e.transform.position,LayerMask.GetMask("WorldSolid")).collider?.name})");
                        Debug.Log($"GameLab hit hp={stats.CurrentHP} frame={Time.frameCount} move={player.MoveInput} walk={player.IsWalkingFromAtlas} press={combat.Presses} attack={combat.Attacks} mobs={string.Join(" ", threats)}");
                    }
                    lastHp = stats.CurrentHP;
                    if (floor != run.CurrentCaveLevel)
                    {
                        if (floor != 0) Assert.AreEqual(floor + 1, run.CurrentCaveLevel);
                        floor = run.CurrentCaveLevel;
                        supplies.Reached(floor);
                        Debug.Log($"GameLab controls=floor depth={floor} seed={run.CaveRunSeed} hp={stats.CurrentHP} distance={travelled:F2} attacks={combat.Attacks} kills={kills}");
                        if (travel && floor == target && target < 101) yield break;
                        if (!travel && questId == null && floor >= target && kills > 0) break;
                        retries=0;
                        takingExit = false;
                        passage = run.State.VisitedLevelSnapshots.TryGetValue(floor, out var map)
                            ? new GameLabCaveRoute(map, supplies.PassageMemory(run.CaveRunSeed, floor)) : null;
                        lastKills = -1;
                        origin=player.transform.position;
                        yield return null;
                        continue;
                    }
                    float delta=Vector2.Distance(origin,player.transform.position);
                    if(delta<1)travelled+=delta;
                    origin=player.transform.position;
                    if(stats.CurrentHP<=0)
                    {
                        combat.Dispose();
                        yield return Respawn(stats);
                        supplies.ReturnFromCave(defeated: true);
                        Debug.Log($"GameLab controls=defeat floor={floor} kills={kills} attacks={combat.Attacks} distance={travelled:F2}");
                        yield break;
                    }
                    if (GameBootstrap.Instance.ModalManager.CurrentModal == ModalType.CorpseRecovery)
                    {
                        yield return Press(KeyCode.Return);
                        Assert.IsFalse(recovery.HasActiveCorpse);
                        Debug.Log($"GameLab controls=recovered floor={floor} hp={stats.CurrentHP}");
                        yield return supplies.Prepare();
                        continue;
                    }
                    if (travel && floor == 101 && run.IsBossDefeated(MainProgression.Runtime.EndgameEncounterCatalog.ArchivistBossId)) yield break;
                    if (questId != null && GameBootstrap.Instance.ModalManager.CurrentModal == ModalType.CaveCheckpoint)
                    {
                        Assert.IsTrue(CanReturn(questId));
                        yield return Surface();
                        Debug.Log("GameLab controls=surface quest=" + questId);
                        yield break;
                    }
                    if(GameBootstrap.Instance.ModalManager.HasActiveModal){yield return null;continue;}
                    if (questId != null && recovery?.HasActiveCorpse != true && CanReturn(questId))
                    {
                        combat.Dispose();
                        yield return ReturnToFarm();
                        Debug.Log("GameLab controls=surface quest=" + questId);
                        yield break;
                    }
                    bool broken = !string.IsNullOrEmpty(startingWeapon) &&
                        string.IsNullOrEmpty(equipment.GetEquippedItem(EquipmentSlot.RightHand)) &&
                        equipment.GetItemDurability(startingWeapon)?.IsBroken == true;
                    if ((stats.CurrentHP * 3 <= stats.MaxHP || broken) && floor < 100 && recovery?.HasActiveCorpse != true)
                    {
                        combat.Dispose();
                        Debug.Log($"GameLab controls=retreat floor={floor} hp={stats.CurrentHP} kills={kills} broken={broken}");
                        yield return ReturnToFarm();
                        supplies.ReturnFromCave(defeated: false);
                        yield break;
                    }
                    bool searching = recovery?.HasActiveCorpse == true && recovery.ActiveCorpse.CaveLevel == floor;
                    if (lastKills != kills)
                    {
                        lastKills = kills;
                        exploreExit = floor < 100 && run.CanAdvanceToLevelSilent(floor, floor + 1) &&
                            (questId == null || NextDestination(questId) == "WalkTo_descent");
                    }
                    Vector2 heading = !searching && !player.IsWalkingFromAtlas && exploreExit && passage != null
                        ? passage.Steer(player.transform.position) : default;
                    if (!searching && exploreExit && passage != null && passage.NearExit(player.transform.position)
                        && !player.IsWalkingFromAtlas && Time.time >= nextPlan)
                    {
                        var focus = player.GetComponentInChildren<Interaction.InteractionSystem>()?.GetCurrentInteractable();
                        if (focus is Cave.CaveExitPortal portal &&
                            portal.name.IndexOf("forward", StringComparison.OrdinalIgnoreCase) >= 0)
                        {
                            combat.Dispose();
                            yield return Press(KeyCode.E);
                            nextPlan = Time.time + .4f;
                            continue;
                        }
                        takingExit = true;
                    }
                    bool passing = takingExit && supplies.AvoidFights(floor);
                    bool engaged = combat.Tick(keepRoute: searching || passing, recovering: searching, heading: heading);
                    if (!engaged && supplies.NeedsCare)
                    {
                        yield return supplies.Care();
                        continue;
                    }
                    if (heading == Vector2.zero && !player.IsWalkingFromAtlas && Time.time >= nextPlan && (!engaged || searching || passing))
                    {

                        if (++retries>45)break;
                        bool blocked = !string.IsNullOrEmpty(player.AtlasRouteFailure);
                        string goal = searching ? "WalkTo_corpse" : questId == null ? "WalkTo_descent" : NextDestination(questId);
                        if (blocked && !engaged && retries % 3 == 2 &&
                            (goal == "WalkTo_descent" || goal == "WalkTo_ascent"))
                        {
                            Vector2 beforeDetour = player.transform.position;
                            yield return ApproachPassage(player, goal == "WalkTo_descent");
                            if (!player || stats.CurrentHP <= 0 || GameBootstrap.Instance.ModalManager.HasActiveModal)
                                continue;
                            if (Vector2.Distance(beforeDetour, player.transform.position) > 3f)
                                continue;
                        }
                        bool enemies = Combat.EnemyHealth.ActiveInstances.Any(e => e && !e.IsDead);
                        if (!searching && enemies && ((blocked && retries % 3 == 0) ||
                            (goal == "WalkTo_descent" && (!run.CanAdvanceToLevelSilent(floor, floor+1) || floor >= 100))))
                            goal = "WalkTo_battle";
                        takingExit = goal == "WalkTo_descent" || goal == "WalkTo_ascent";
                        if (questId != null)
                            Debug.Log($"GameLab controls=plan quest={questId} floor={floor} hp={stats.CurrentHP} stones={((Inventory.InventoryManager)GameBootstrap.Instance.InventoryManager).GetAmount("item_material_stone")} goal={goal}");
                        yield return Atlas(goal);
                        nextPlan=Time.time+1;
                    }
                    yield return null;
                }
                string result=$"GameLab controls=stop floor={floor} kills={kills} attacks={combat.Attacks} keys={combat.Presses} hp={stats.CurrentHP} distance={travelled:F2} modal={GameBootstrap.Instance.ModalManager.CurrentModal} pos={(player ? player.transform.position.ToString() : "respawn")} failure={(player ? player.AtlasRouteFailure : "")}";
                Debug.Log(result);
                Assert.IsTrue(!travel && questId == null && floor>=target && travelled>1 && kills>0 && combat.Attacks>0 && stats.CurrentHP>0,result);
            }
            finally
            {
                GameEventBus.Unsubscribe<PlayerDamagedEvent>(Hurt);
                GameEventBus.Unsubscribe<EnemyKilledEvent>(Killed);
            }
        }
    }
}
#endif
