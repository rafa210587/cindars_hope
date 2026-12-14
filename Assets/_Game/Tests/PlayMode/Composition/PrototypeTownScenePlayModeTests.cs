using System;
using System.Collections;
using System.IO;
using System.Linq;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Foundation;
using CindarsHope.NPC.Runtime;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed class PrototypeTownScenePlayModeTests
    {
        [UnityTest]
        public IEnumerator WalkableCityUsesOriginalArtAndAllHouseEntrances()
        {
            string folder=Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",Guid.NewGuid().ToString("N"));
            void Isolate(Scene scene,LoadSceneMode mode)=>(GameBootstrap.Instance?.SaveManager as CindarsHope.Save.SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(folder);
            SceneManager.sceneLoaded+=Isolate;
            try{yield return SceneManager.LoadSceneAsync(SceneNames.Town);}
            finally{SceneManager.sceneLoaded-=Isolate;}
            yield return null;
            var roots=SceneManager.GetActiveScene().GetRootGameObjects().ToDictionary(x=>x.name);
            var art=roots["PrototypeTown"].transform;
            Assert.AreEqual(662,art.Find("Scenery").childCount);
            Assert.AreEqual(523,art.Find("Walkability").GetComponents<BoxCollider2D>().Length);
            var floor=art.Find("Terrain").GetComponent<SpriteRenderer>();
            Assert.AreEqual(1250,floor.sprite.rect.width);
            Assert.AreEqual(833,floor.sprite.rect.height);
            var houses=roots["TownHouses"].transform;
            Assert.AreEqual(24,houses.childCount);
            foreach(Transform house in houses)
            {
                var door=house.Find("Door");
                Assert.IsNotNull(door,house.name);
                Assert.IsTrue(door.GetComponentsInChildren<Collider2D>(true).Any(c=>c.enabled&&c.isTrigger),house.name);
            }
            var smith=houses.Find("House_Blacksmith/Door");
            var target=new Vector2(((1096+9)/1250f-.5f)*160,(.5f-392/833f)*106.624f);
            Assert.That(Vector2.Distance(smith.position,target),Is.LessThan(.015f));
            var graph=roots["NpcScheduleAnchors"].GetComponentInChildren<NpcTownRouteGraph>();
            Assert.Greater(graph.Nodes.Count,1000);
            var spawn=roots["SpawnPoints"].transform.Find("Spawn_town_from_farm").position;
            var blocks=art.Find("Walkability").GetComponents<BoxCollider2D>();
            Assert.False(blocks.Any(c=>c.OverlapPoint(spawn)),"Arrival must be on an open street.");
            var player=roots["Player"].transform;
            player.position=spawn;
            var camera=roots["Main Camera"].GetComponent<CindarsHope.Camera.CameraFollow2D>();
            (GameBootstrap.Instance.PlayerManager as CindarsHope.Player.PlayerManager)?.SetGold(100);
            var clock=GameBootstrap.Instance.GameTimeManager;
            var quests=CindarsHope.Quests.Runtime.QuestRuntimeBootstrap.QuestService;
            var previousTrack=quests?.GetTrackedQuest()?.QuestId;
            bool running=clock.enabled;
            try
            {
                quests?.TrySetTrackedQuest(null);
                clock.enabled=false;
                clock.RestorePhaseState(0,0);
                camera.SnapToTarget();
                yield return null;
                var gate=art.Find("South gate");
                Assert.IsTrue(gate.GetChild(8).gameObject.activeSelf,"Gate opens for the arriving player.");
                var directory=Environment.GetEnvironmentVariable("CINDARS_SHEET_CAPTURE_DIR");
                if(!string.IsNullOrEmpty(directory))
                    yield return BuyPanelComparisonPlayModeTests.CaptureStore(directory,"cidade-jogavel.png");
                var fountain=new Vector3((634f/1250-.5f)*160,(.5f-410f/833)*106.624f);
                player.position=fountain;camera.SnapToTarget();yield return null;
                yield return null;
                Assert.IsTrue(gate.GetChild(0).gameObject.activeSelf,"Gate closes after the traveller reaches the square.");
                if(!string.IsNullOrEmpty(directory))
                    yield return BuyPanelComparisonPlayModeTests.CaptureStore(directory,"cidade-praca.png");
            }
            finally
            {
                clock.enabled=running;
                quests?.TrySetTrackedQuest(previousTrack);
            }
        }
    }
}
