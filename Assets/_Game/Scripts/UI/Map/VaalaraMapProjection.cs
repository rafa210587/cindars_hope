using System;
using System.Collections.Generic;
using System.Linq;
using CindarsHope.Cave.Runtime;
using CindarsHope.Farm;
using CindarsHope.Foundation;
using CindarsHope.NPC;
using CindarsHope.NPC.Schedule;
using CindarsHope.Quests;
using CindarsHope.Quests.Runtime;
using CindarsHope.Quests.Save;
using CindarsHope.UI.Quests.Runtime;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace CindarsHope.UI.Map
{
    public sealed class MapLocation
    {
        public string SceneName { get; }
        public Vector2 WorldPosition { get; }
        public string LabelKey { get; }
        public bool IsArea { get; }
        public bool HasPosition { get; }

        public MapLocation(string sceneName, Vector2 worldPosition, string labelKey, bool isArea = false, bool hasPosition = true)
        {
            SceneName = sceneName;
            WorldPosition = worldPosition;
            LabelKey = labelKey;
            IsArea = isArea;
            HasPosition = hasPosition;
        }
    }

    public static class VaalaraMapProjection
    {
        internal static readonly (int start,string pt,string en)[] CaveRegions={
            (1,"Caverna de Pedra","Stone Cave"),(11,"Floresta Subterrânea","Underground Forest"),
            (26,"Caverna de Gelo","Ice Cave"),(41,"Caverna de Fogo","Fire Cave"),
            (56,"Ruínas Antigas","Ancient Ruins"),(71,"Abismo Sombrio","Dark Abyss"),
            (86,"Núcleo Corrompido","Corrupted Core"),(100,"Portão do Carcereiro","Jailer's Gate"),
            (101,"Arquivo do Silêncio","Archive of Silence")};

        internal static string CaveFloorLabel(int floor)
        {
            for(int i=CaveRegions.Length-1;i>=0;i--)
            {
                var region=CaveRegions[i];
                if(floor>=region.start)return Localization.LocalizationService.Text(region.pt,region.en)+" · "+floor;
            }
            return Localization.LocalizationService.Text("Caverna","Cave");
        }
        private const string Prefix = "ui.map.place.";

        private static MapLocation Farm(string key, float x, float y, bool area = false) =>
            new MapLocation(SceneNames.Farm, new Vector2(x, y), Prefix + key, area);

        private static readonly MapLocation Grove = Farm("grove", FarmLevel1LayoutContract.ResourceTreesX, FarmLevel1LayoutContract.ResourceTreesY, true);
        private static readonly MapLocation Rocks = Farm("rocks", FarmLevel1LayoutContract.ResourceRocksX, FarmLevel1LayoutContract.ResourceRocksY, true);
        private static readonly MapLocation Shipping = Farm("shipping", PrototypeFarmSpace.Shipping.x, PrototypeFarmSpace.Shipping.y);
        private static readonly MapLocation CaveMouth = Farm("cave_entrance", FarmLevel1LayoutContract.CaveEntranceX, FarmLevel1LayoutContract.CaveEntranceY);
        private static readonly MapLocation Fonte = Farm("fountain", FarmLevel1LayoutContract.FonteAnchorX, FarmLevel1LayoutContract.FonteAnchorY);
        private static readonly MapLocation[] FarmLocations =
        {
            Grove, Rocks, CaveMouth, Shipping, Fonte,
            Farm("town_gate", FarmLevel1LayoutContract.CityExitX, FarmLevel1LayoutContract.CityExitY),
            Farm("house", FarmLevel1LayoutContract.HouseStartX, FarmLevel1LayoutContract.HouseStartY),
            Farm("lake", FarmLevel1LayoutContract.LakeCenterX, FarmLevel1LayoutContract.LakeCenterY, true)
        };
        private static readonly MapLocation[] TownLocations =
        {
            new MapLocation(SceneNames.Town, new Vector2((634f/1250f-.5f)*160f,(.5f-359f/833f)*106.624f), Prefix+"plaza", true),
            new MapLocation(SceneNames.Town, new Vector2(.8f,(.5f-.914f)*106.624f), Prefix+"farm_gate")
        };

        public static IReadOnlyList<MapLocation> Landmarks(string sceneName) => sceneName switch
        {
            SceneNames.Farm => FarmLocations,
            SceneNames.Town => TownLocations,
            _ => Array.Empty<MapLocation>()
        };

        public static Rect BoundsFor(string sceneName) => sceneName switch
        {
            SceneNames.Farm => Rect.MinMaxRect(FarmLevel1LayoutContract.MinX, FarmLevel1LayoutContract.MinY,
                FarmLevel1LayoutContract.MaxX, FarmLevel1LayoutContract.MaxY),
            SceneNames.Town => Rect.MinMaxRect(-80f,-53.312f,80f,53.312f),
            _ => Rect.zero
        };

        public static MapLocation ResolveTracked() => ResolveObjective(QuestRuntimeBootstrap.QuestRegistry,
            QuestRuntimeBootstrap.QuestService?.GetTrackedQuest(), LocateNpc, CurrentCaveRoute);

        private static MapLocation CurrentCaveRoute(QuestObjective objective)
        {
            if (SceneManager.GetActiveScene().name != SceneNames.CaveRuntime) return null;
            var run = CaveRunManager.Instance;
            if (objective?.ObjectiveType == QuestObjectiveType.ReachCaveDepth && run != null &&
                run.State.VisitedLevelSnapshots.TryGetValue(run.CurrentCaveLevel, out var snapshot))
            {
                return CaveRoute(snapshot);
            }
            return new MapLocation(SceneNames.CaveRuntime,Vector2.zero,Prefix+"cave",true,false);
        }

        internal static MapLocation CaveRoute(VisitedLevelSnapshot snapshot)
        {
            if (snapshot != null && snapshot.Width > 0 && snapshot.Height > 0)
            {
                var cell = Vector2Int.RoundToInt(snapshot.ExitPosition);
                if (snapshot.RevealedCells != null && snapshot.IsCellRevealed(cell))
                {
                    var world = (Vector2)cell - new Vector2(snapshot.Width,snapshot.Height)*.5f;
                    return new MapLocation(SceneNames.CaveRuntime,world,Prefix+"stairs");
                }
            }
            return new MapLocation(SceneNames.CaveRuntime,Vector2.zero,Prefix+"cave",true,false);
        }

        private static MapLocation LocateNpc(string npcId)
        {
            var actor = NpcScheduleService.Instance?.RegisteredActor(npcId);
            if (actor == null) return null;
            var interior = actor.GetComponent<NpcInteriorPresentationAdapter>();
            if (interior != null && interior.IsInterior)
                return new MapLocation(SceneNames.Town + "/" + interior.InteriorHouseId, actor.position,
                    Prefix+"npc", !interior.IsPresented, interior.IsPresented);
            return actor.gameObject.activeInHierarchy ? new MapLocation(actor.gameObject.scene.name,
                actor.position, Prefix+"npc") : null;
        }

        private static MapLocation Resident(string id, Func<string,MapLocation> npcLocation)
        {
            if (string.IsNullOrEmpty(id)) return null;
            var live = npcLocation?.Invoke(id);
            if (live != null) return live;
            if (TownMapWorkSites.TryGet(id, out var site))
                return new MapLocation(SceneNames.Town, site, Prefix+"workplace", true);
            return NpcTownRosterRegistry.TryGet(id, out _) ?
                new MapLocation(SceneNames.Town, Vector2.zero, Prefix+"town", true, false) : null;
        }

        public static MapLocation ResolveObjective(QuestRegistry registry, QuestStateRecord record,
            Func<string,MapLocation> npcLocation = null, Func<QuestObjective,MapLocation> caveRoute = null)
        {
            if (!QuestJournalText.Visible(registry, record)) return null;
            var state = (QuestStateStatus)record.State;
            if (state == QuestStateStatus.ReadyToComplete)
                return record.IsDynamicInstance ? null : Resident(registry.GetGiverId(record.QuestId), npcLocation);
            if (state != QuestStateStatus.Active && state != QuestStateStatus.Waiting) return null;
            var next = QuestJournalText.Objectives(record).FirstOrDefault(row => !row.IsCompleted);
            if (next == null) return null;
            var obj = registry.GetObjectives(record.QuestId).FirstOrDefault(row => row.ObjectiveId == next.ObjectiveId);
            if (obj == null) return null;

            switch (obj.ObjectiveType)
            {
                case QuestObjectiveType.TalkToNpc: return Resident(obj.TargetId, npcLocation);
                case QuestObjectiveType.CollectItem when obj.TargetId == "item_material_wood": return Grove;
                case QuestObjectiveType.CollectItem when obj.TargetId == "item_material_stone": return Rocks;
                case QuestObjectiveType.ShipItem:
                case QuestObjectiveType.SellItem: return Shipping;
                case QuestObjectiveType.UpgradeFonte:
                case QuestObjectiveType.UnlockFonteFunction: return Fonte;
                case QuestObjectiveType.ReachCaveDepth:
                case QuestObjectiveType.CompleteCaveRun:
                case QuestObjectiveType.DefeatEnemy:
                case QuestObjectiveType.DefeatBoss:
                    // The entry is a route into the search area; the enemy or depth is not here.
                    return caveRoute?.Invoke(obj) ?? new MapLocation(CaveMouth.SceneName,CaveMouth.WorldPosition,CaveMouth.LabelKey,true);
                default: return null;
            }
        }
    }
}
