using System.Collections;
using System.Linq;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Gameplay.Narrative;
using CindarsHope.Interaction;
using CindarsHope.NPC;
using CindarsHope.NPC.Schedule;
using CindarsHope.Player;
using CindarsHope.Quests.Runtime;
using CindarsHope.SceneManagement;
using CindarsHope.UI.Dialogue;
using CindarsHope.UI.Map;
using CindarsHope.UI.Runtime;
using CindarsHope.World;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.UI;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public static class GameLabTownRoute
    {
        public static string Outcome { get; private set; }
        public static bool Talked { get; private set; }
        private const string Hook = NarrativeIds.MainQuestHookId;
        private static int Hour => GameBootstrap.Instance.GameTimeManager.CurrentHourOfDay;
        private static bool Inside => SceneManager.GetSceneByName("TownInteriorScene").isLoaded;

        public static IEnumerator Run()
        {
            Talked = false;
            float previousScale = Time.timeScale;
            Outcome = "blocked: RoadRoute";
            Debug.Log($"GameLab goal={Hook} action=Atlas.RoadRoute scene={SceneManager.GetActiveScene().name}");
            try
            {
                yield return ClickAtlas("RoadRoute");
                float deadline = Time.realtimeSinceStartup + 45f;
                while ((SceneManager.GetActiveScene().name != SceneNames.Town || PlayerController.ActiveInstance == null)
                    && Time.realtimeSinceStartup < deadline) yield return null;
                if (SceneManager.GetActiveScene().name != SceneNames.Town) yield break;
                yield return null;
                yield return null;

                var player = PlayerController.ActiveInstance;
                var roots = SceneManager.GetActiveScene().GetRootGameObjects();
                var corvus = roots.SelectMany(root => root.GetComponentsInChildren<NpcShopController>())
                    .FirstOrDefault(n => n.NpcData?.NpcId == NarrativeIds.CorvusNpcId);
                Outcome = "blocked: missing Town player or Corvus";
                if (player == null || corvus == null) yield break;

                var presentation = corvus.GetComponent<NpcInteriorPresentationAdapter>();
                string house = presentation != null && presentation.IsInterior ? presentation.InteriorHouseId : "House_Temple";
                Debug.Log($"GameLab scene=TownScene hour={Hour} player={player.transform.position} goal={house} " +
                    $"hook={QuestRuntimeBootstrap.QuestService?.GetQuestState(Hook)?.State} npc={corvus.name}");
                var door = roots.SelectMany(root => root.GetComponentsInChildren<HouseDoorInteractable>())
                    .FirstOrDefault(d => d.GetComponentsInParent<Transform>().Any(t => t.name == house));
                Outcome = $"blocked: missing door {house}";
                if (door == null) yield break;

                var quests = QuestRuntimeBootstrap.QuestService;
                if (quests != null && !quests.HasQuestState(Hook))
                {
                    bool accepted = quests.AcceptQuest(Hook);
                    Debug.Log($"GameLab domain=QuestService.AcceptQuest quest={Hook} reason=missing-on-entry accepted={accepted}");
                }

                var zone = door.GetComponents<Collider2D>().FirstOrDefault(c => c.enabled && c.isTrigger);
                var start = (Vector2)player.transform.position;
                bool arrived = false;
                Time.timeScale = 3f;
                // Replan from the actual body after each stretch, including cancellations by the stall guard.
                deadline = Time.realtimeSinceStartup + 240f;
                for (int attempt = 1; !arrived && !Inside && attempt <= 12 && Time.realtimeSinceStartup < deadline; attempt++)
                {
                    Vector2 from = player.transform.position;
                    player.WalkFromAtlas(door.transform.position, VaalaraMapProjection.BoundsFor(SceneNames.Town),
                        zone != null ? .45f : 1.05f, () => arrived = true, zone);
                    float segmentEnd = Mathf.Min(deadline, Time.realtimeSinceStartup + 35f);
                    while (player.IsWalkingFromAtlas && !Inside && Time.realtimeSinceStartup < segmentEnd &&
                        Vector2.Distance(from, player.transform.position) < 18f) yield return null;
                    Debug.Log($"GameLab segment={attempt} from={from} to={player.transform.position} hour={Hour} " +
                        $"walking={player.IsWalkingFromAtlas} arrived={arrived} scale={Time.timeScale} failure={player.AtlasRouteFailure}");
                    if (!arrived && !Inside && !player.IsWalkingFromAtlas) yield return new WaitForSecondsRealtime(.3f);
                }
                if (!arrived) player.CancelAtlasWalk();
                Time.timeScale = previousScale;
                var end = (Vector2)player.transform.position;
                Vector2 contact = zone != null ? zone.ClosestPoint(end) : (Vector2)door.transform.position;
                float gap = Vector2.Distance(end, contact);
                Debug.Log($"GameLab action=WalkFromAtlas house={house} start={start} end={end} door={door.transform.position} " +
                    $"gap={gap:F2} arrived={arrived} failure={player.AtlasRouteFailure}");
                Outcome = $"blocked: approach {house} gap={gap:F2} {player.AtlasRouteFailure}";
                if (!Inside)
                {
                    if (!arrived || gap > (zone != null ? .65f : 1.4f) || !door.CanInteract(player.gameObject)) yield break;
                    if (!door.IsOpen && !door.IsAnimating) door.Interact(player.gameObject);
                    deadline = Time.realtimeSinceStartup + 15f;
                    while (door.IsAnimating && Time.realtimeSinceStartup < deadline) yield return null;
                    Outcome = $"blocked: door {house} hour={Hour} open={door.IsOpen}";
                    if (!door.IsOpen || door.IsAnimating) yield break;
                    if (!Inside) door.Interact(player.gameObject);
                }
                // Presentation starts before fade-in releases the player's town lock.
                var visit = roots.SelectMany(root => root.GetComponentsInChildren<TownInteriorVisitController>())
                    .FirstOrDefault();
                bool Ready() => Inside && visit != null && !visit.IsTransitioning &&
                    visit.CaptureCommitted().HouseId == house && presentation != null && presentation.IsPresented &&
                    !player.MovementLocked && !GameBootstrap.Instance.ModalManager.HasActiveModal;
                deadline = Time.realtimeSinceStartup + 45f;
                while (!Ready() && Time.realtimeSinceStartup < deadline) yield return null;
                Outcome = $"blocked: {house} inside={Inside} presented={presentation?.IsPresented} " +
                    $"transitioning={visit?.IsTransitioning} hour={Hour}";
                if (!Ready()) yield break;

                Debug.Log($"GameLab action=seek npc={corvus.name} hour={Hour} player={player.transform.position} npcPosition={corvus.transform.position}");
                deadline = Time.realtimeSinceStartup + 150f;
                Time.timeScale = 3f;
                while (NpcScheduleAvailabilityGate.IsUnavailable(corvus.NpcData) && Time.realtimeSinceStartup < deadline)
                    yield return null;
                Time.timeScale = previousScale;
                yield return Talk(player, corvus);
                if (!Outcome.StartsWith("completed")) yield break;
                if (!visit.TryRequestSafeExit("lab-return-temple", out string reason))
                {
                    Outcome = "blocked: exit " + reason;
                    yield break;
                }
                deadline = Time.realtimeSinceStartup + 30f;
                while ((Inside || visit.IsTransitioning) && Time.realtimeSinceStartup < deadline)
                    yield return null;
                if (Inside || visit.IsTransitioning || visit.CaptureCommitted().IsInside)
                    Outcome = "blocked: exit not committed";
            }
            finally
            {
                PlayerController.ActiveInstance?.CancelAtlasWalk();
                if (VaalaraMapPanel.Instance?.IsOpen == true) VaalaraMapPanel.Instance.Close();
                Time.timeScale = previousScale;
                Debug.Log($"GameLab goal={Hook} talked={Talked} outcome={Outcome}");
            }
        }

        private static IEnumerator Talk(PlayerController player, NpcShopController corvus)
        {
            void Observe(NpcInteractionStartedEvent evt)
            {
                if (evt.NpcId == NarrativeIds.CorvusNpcId) Talked = true;
            }
            GameEventBus.Subscribe<NpcInteractionStartedEvent>(Observe);
            try
            {
                for (int attempt = 1; attempt <= 3 && !Talked; attempt++)
                {
                    yield return ClickAtlas("WalkTo_" + corvus.name);
                    Debug.Log($"GameLab interior attempt={attempt} walking={player.IsWalkingFromAtlas} " +
                        $"player={player.transform.position} failure={player.AtlasRouteFailure}");
                    yield return WaitForWalk(player);
                    yield return null;
                    if (Talked || player.IsWalkingFromAtlas || GameBootstrap.Instance.ModalManager.HasActiveModal) break;
                    // If automatic activation missed, only interact with the game's own in-range candidate.
                    var candidate = player.GetComponentInChildren<InteractionSystem>()?.GetCurrentInteractable();
                    if ((ReferenceEquals(candidate, corvus) ||
                         candidate is PrototypeTownCounter counter && counter.name == "Counter " + NarrativeIds.CorvusNpcId)
                        && candidate.CanInteract(player.gameObject))
                    {
                        Debug.Log($"GameLab action=Interact candidate={candidate.InteractionPrompt} player={player.transform.position}");
                        candidate.Interact(player.gameObject);
                    }
                    yield return null;
                }
            }
            finally { GameEventBus.Unsubscribe<NpcInteractionStartedEvent>(Observe); }

            Outcome = $"blocked: no Corvus interaction hour={Hour} player={player.transform.position} " +
                $"npc={corvus.transform.position} unavailable={NpcScheduleAvailabilityGate.IsUnavailable(corvus.NpcData)} failure={player.AtlasRouteFailure}";
            if (!Talked) yield break;
            var service = QuestRuntimeBootstrap.QuestService;
            Debug.Log($"GameLab observed=NpcInteractionStartedEvent npc={NarrativeIds.CorvusNpcId} player={player.transform.position} " +
                $"modal={GameBootstrap.Instance.ModalManager.CurrentModal} questState={service?.GetQuestState(Hook)?.State}");
            // Corvus opens a separate farewell after the root dialogue closes.
            for (int i = 0; i < 3 && GameBootstrap.Instance.ModalManager.CurrentModal == ModalType.Dialogue; i++)
            {
                var dialogue = Resources.FindObjectsOfTypeAll<DialogueModal>().FirstOrDefault(d => d.isActiveAndEnabled);
                dialogue?.Hide();
                yield return null;
            }
            Outcome = $"blocked: {Hook} not ready state={service?.GetQuestState(Hook)?.State}";
            if (service == null || !service.CanTurnIn(Hook)) yield break;

            // The journal exposes hand-in only for civic quests. Record the domain step separately.
            var result = service.TurnIn(Hook);
            bool completed = service.GetCompletedQuests().Any(q => q.QuestId == Hook);
            Debug.Log($"GameLab domain=QuestService.TurnIn quest={Hook} succeeded={result.Succeeded} " +
                $"completed={completed} flags={string.Join(",", result.FlagsGranted)} reason={result.FailureReason}");
            Outcome = result.Succeeded && completed ? "completed via QuestService.TurnIn" : "blocked: " + result.FailureReason;
        }

        private static IEnumerator WaitForWalk(PlayerController player)
        {
            float deadline = Time.realtimeSinceStartup + 90f;
            while (player.IsWalkingFromAtlas && Time.realtimeSinceStartup < deadline) yield return null;
        }

        private static IEnumerator ClickAtlas(string name)
        {
            var atlas = VaalaraMapPanel.Instance;
            atlas.Open();
            yield return null;
            var button = Resources.FindObjectsOfTypeAll<Canvas>()
                .Where(c => c.name == "VaalaraMapCanvas" && c.isActiveAndEnabled)
                .SelectMany(c => c.GetComponentsInChildren<Button>()).FirstOrDefault(b => b.name == name);
            bool available = button != null && button.IsInteractable();
            Debug.Log($"GameLab atlas={name} available={available}");
            if (available) button.onClick.Invoke();
            else if (atlas.IsOpen) atlas.Close();
        }
    }
}
