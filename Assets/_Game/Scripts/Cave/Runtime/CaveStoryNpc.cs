using System.Collections.Generic;
using CindarsHope.Cave.Generation;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Interaction;
using CindarsHope.Localization;
using CindarsHope.NPC;
using CindarsHope.Quests;
using CindarsHope.Quests.Runtime;
using UnityEngine;

namespace CindarsHope.Cave.Runtime
{
    public sealed class CaveStoryNpc : MonoBehaviour, IInteractable, INpcIdentity
    {
        private const int VisitorDepth = 15;
        private int _depth;
        private CaveStoryDialogue _dialogue;
        public string NpcId { get; private set; }
        private string Speaker => _depth == VisitorDepth ? "Vaelrion" : "Nymirian";
        public string InteractionPrompt => LocalizationService.Text("Falar com ", "Talk to ") + Speaker;

        internal static void Materialize(CaveGeneratedLevel level, Transform parent, List<GameObject> objects)
        {
            if (!Available(level.CaveLevel)) return;
            var visitor = level.CaveLevel == VisitorDepth;
            var id = visitor ? QuestMainActsIds.VaelrionId : NymirianAppearance.NpcId;
            var go = new GameObject(id);
            objects.Add(go);
            go.transform.SetParent(parent, false);
            go.transform.position = CaveTileMaterializer.GridToWorld(FindTile(level), level);
            var body = go.AddComponent<SpriteRenderer>();
            body.sprite = UnityEngine.Resources.Load<Sprite>("NpcSprites/npc_vaalara_wanderer_01");
            body.color = visitor ? Color.white : new Color(0.62f, 0.9f, 1f);
            body.sortingLayerName = CaveWorldSortingLayers.World;
            body.spriteSortPoint = SpriteSortPoint.Pivot;
            var trigger = go.AddComponent<CircleCollider2D>();
            trigger.radius = 0.65f;
            trigger.isTrigger = true;
            var npc = go.AddComponent<CaveStoryNpc>();
            npc._depth = level.CaveLevel;
            npc.NpcId = id;
        }

        // Prefer the side of the approach, away from the portal and arrival cell.
        private static Vector2Int FindTile(CaveGeneratedLevel level)
        {
            var directions = new[] { Vector2Int.right, Vector2Int.left, Vector2Int.down, Vector2Int.up };
            var frontier = new Queue<Vector2Int>();
            var visited = new HashSet<Vector2Int> { level.Entrance };
            frontier.Enqueue(level.Entrance);
            Vector2Int? fallback = null;
            while (frontier.Count > 0)
            {
                var from = frontier.Dequeue();
                foreach (var direction in directions)
                {
                    var tile = from + direction;
                    if (!visited.Add(tile) || !level.WalkableTiles.Contains(tile) || tile == level.Exit ||
                        level.ResourceSpawnPoints.Exists(p => p.Position == tile)) continue;
                    frontier.Enqueue(tile);
                    fallback ??= tile;
                    if ((tile - level.Entrance).sqrMagnitude >= 4 &&
                        !level.EnemySpawnPoints.Exists(p => p.Position == tile)) return tile;
                }
            }
            return fallback ?? level.Entrance;
        }

        private static bool Available(int depth)
        {
            if (depth != VisitorDepth && depth != NymirianAppearance.AppearanceDepth) return false;
            var service = QuestRuntimeBootstrap.QuestService;
            var registry = QuestRuntimeBootstrap.QuestRegistry;
            var intro = depth == VisitorDepth ? QuestMainActsIds.Act2Quest02TheVeiledVisitor
                : QuestMainActsIds.Act3Quest04WardenOfSilence;
            if (service == null || registry == null || !registry.TryGetQuest(intro, out _)) return false;
            var record = service.GetQuestState(intro);
            if (!service.ArePrerequisitesComplete(intro)) return false;
            if (record == null) return true;
            var state = (QuestStateStatus)record.State;
            if (state == QuestStateStatus.Completed)
                return depth == VisitorDepth ||
                    NymirianAppearance.IsAvailable(flag => record.GrantedFlagIds?.Contains(flag) == true);
            return state is QuestStateStatus.Active or QuestStateStatus.Waiting or QuestStateStatus.ReadyToComplete
                or QuestStateStatus.Available or QuestStateStatus.Discovered;
        }

        public bool CanInteract(GameObject interactor) => isActiveAndEnabled && _dialogue == null && Available(_depth);

        public void Interact(GameObject interactor)
        {
            if (!CanInteract(interactor) || GameBootstrap.Instance?.ModalManager?.PushModal(ModalType.Dialogue) != true)
                return;
            _dialogue = new CaveStoryDialogue();
            GameEventBus.Publish(new NpcInteractionStartedEvent(NpcId, _depth));
            var choice = NpcQuestInteractionPolicy.MainQuestChoice(NpcId, out _);
            var greeting = _depth == VisitorDepth
                ? LocalizationService.Text("A cidade esqueceu o que há sob o gelo. Eu ainda me lembro.",
                    "The city forgot what lies beneath the ice. I still remember.")
                : LocalizationService.Text(NymirianAppearance.GreetingLine,
                    "I am Nymirian, the last to remember Vel-Karaum. Walk quietly. The stone listens.");
            _dialogue?.Show(Speaker, greeting, choice, SelectQuest, Close);
        }

        private void SelectQuest(string choiceId)
        {
            if (_dialogue == null) return;
            var choice = NpcQuestInteractionPolicy.MainQuestChoice(NpcId, out var mode);
            Close();
            if (Available(_depth) && choice?.ChoiceId == choiceId && choiceId.StartsWith("campaign:", System.StringComparison.Ordinal))
                GameEventBus.Publish(new QuestGiverInteractedEvent(NpcId, choiceId.Substring("campaign:".Length), mode));
        }

        private void Close()
        {
            if (_dialogue == null) return;
            _dialogue.Dispose();
            _dialogue = null;
            GameBootstrap.Instance?.ModalManager?.TryPopModal(ModalType.Dialogue, out _);
            GameEventBus.Publish(new NpcInteractionEndedEvent(NpcId));
        }

        private void OnDisable() => Close();
    }
}
