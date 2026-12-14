using System.Collections.Generic;
using CindarsHope.Cave.Runtime;
using CindarsHope.Foundation;
using CindarsHope.Quests;
using CindarsHope.Quests.Runtime;
using CindarsHope.Quests.Save;
using CindarsHope.Save;
using CindarsHope.UI.Map;
using NUnit.Framework;
using UnityEngine;

namespace CindarsHope.Tests.EditMode.UI
{
    public sealed class VaalaraMapProjectionTests
    {
        private QuestRegistry _registry;
        private QuestStateRecord _record;

        [SetUp]
        public void SetUp()
        {
            _registry = new QuestRegistry();
            _record = new QuestStateRecord { QuestId = QuestRuntimeIds.SupplyQuestId,
                State = (int)QuestStateStatus.Active, Discovered = true };
            foreach (var obj in _registry.GetObjectives(_record.QuestId))
            {
                _record.KnownObjectiveIds.Add(obj.ObjectiveId);
                _record.ObjectiveStates.Add(new QuestObjectiveStateRecord { ObjectiveId = obj.ObjectiveId,
                    RequiredProgress = obj.RequiredAmount, IsKnown = true });
            }
            VaalaraMapWaypoint.Clear();
        }

        [TearDown]
        public void TearDown() => VaalaraMapWaypoint.Clear();

        [Test]
        public void MapAdvancesToTheNextVisibleIncompleteObjective()
        {
            Assert.IsNull(VaalaraMapProjection.ResolveObjective(_registry, null));
            Assert.AreEqual("ui.map.place.grove", VaalaraMapProjection.ResolveObjective(_registry,_record).LabelKey);
            _record.ObjectiveStates[0].IsCompleted = true;
            var rock = VaalaraMapProjection.ResolveObjective(_registry,_record);
            Assert.That(Vector2.Distance(CindarsHope.Farm.PrototypeFarmSpace.Rocks,rock.WorldPosition),Is.LessThan(.01f));
            Assert.That(rock.IsArea && rock.HasPosition);
            Assert.That(VaalaraMapProjection.BoundsFor(rock.SceneName).Contains(rock.WorldPosition));
            _record.ObjectiveStates[1].IsKnown = false;
            Assert.IsNull(VaalaraMapProjection.ResolveObjective(_registry,_record));
        }

        [Test]
        public void TurnInUsesObservedNpcOrAnAuthoredWorkArea()
        {
            _record.State = (int)QuestStateStatus.ReadyToComplete;
            var area = VaalaraMapProjection.ResolveObjective(_registry,_record);
            Assert.AreEqual(SceneNames.Town, area.SceneName);
            Assert.AreEqual("ui.map.place.workplace",area.LabelKey);
            Assert.That(area.IsArea && area.HasPosition);
            var exact = new MapLocation(SceneNames.Town, new Vector2(12,18),"ui.map.place.npc");
            var result = VaalaraMapProjection.ResolveObjective(_registry,_record,id =>
            {
                Assert.AreEqual(QuestRuntimeIds.ThalindraId, id);
                return exact;
            });
            Assert.AreSame(exact,result);
            _record.State = (int)QuestStateStatus.Completed;
            Assert.IsNull(VaalaraMapProjection.ResolveObjective(_registry,_record));
        }

        [Test]
        public void UndergroundDirectionsOnlyPinStairsAlreadyRevealed()
        {
            var snapshot = new VisitedLevelSnapshot { Width=48, Height=34, ExitPosition=new Vector2(31,12) };
            Assert.IsFalse(VaalaraMapProjection.CaveRoute(snapshot).HasPosition);
            snapshot.RevealedCells.Add(new Vector2Int(31,12));
            var route=VaalaraMapProjection.CaveRoute(snapshot);
            Assert.That(route.HasPosition);
            Assert.AreEqual(new Vector2(7,-5),route.WorldPosition);
            Assert.AreEqual("ui.map.place.stairs",route.LabelKey);
        }

        [Test]
        public void UnknownTargetDoesNotProduceASpeculativePin()
        {
            var id = "quest_test_unknown";
            _registry.Register(new QuestDefinition { QuestId = id, DisplayName = id, Trackable = true },
                new List<QuestObjective> { new QuestObjective { ObjectiveId = "unknown", ObjectiveType = QuestObjectiveType.CollectItem,
                    TargetId = "unknown", RequiredAmount = 1 } }, null, null);
            _record.QuestId = id;
            _record.ObjectiveStates = new List<QuestObjectiveStateRecord> { new QuestObjectiveStateRecord { ObjectiveId = "unknown", IsKnown = true }};
            _record.KnownObjectiveIds = new List<string> { "unknown" };
            Assert.IsNull(VaalaraMapProjection.ResolveObjective(_registry,_record));
        }

        [Test]
        public void SavedWaypointRestoresWithoutSharingMutableStateAndLegacySavesClear()
        {
            Assert.That(VaalaraMapWaypoint.Set(SceneNames.Farm, new Vector2(4,7)));
            var json = JsonUtility.ToJson(new PlayerSaveData { MapWaypoint = VaalaraMapWaypoint.Current });
            Assert.That(VaalaraMapWaypoint.Set(SceneNames.Town, new Vector2(8,9)));
            Assert.IsFalse(VaalaraMapWaypoint.Set(SceneNames.Town, new Vector2(float.NaN,1)));
            Assert.AreEqual(8,VaalaraMapWaypoint.Current.X);
            var saved = JsonUtility.FromJson<PlayerSaveData>(json);
            VaalaraMapWaypoint.Restore(saved.MapWaypoint);
            saved.MapWaypoint.X = -900;
            Assert.AreEqual(4,VaalaraMapWaypoint.Current.X);
            Assert.AreEqual(7,VaalaraMapWaypoint.Current.Y);
            VaalaraMapWaypoint.Restore(JsonUtility.FromJson<PlayerSaveData>("{}").MapWaypoint);
            Assert.IsNull(VaalaraMapWaypoint.Current);
        }
    }
}
