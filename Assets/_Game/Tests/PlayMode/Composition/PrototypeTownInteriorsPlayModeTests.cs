using System;
using System.Collections;
using System.IO;
using System.Linq;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core;
using CindarsHope.Foundation;
using System.Collections.Generic;
using CindarsHope.Save;
using CindarsHope.SceneManagement;
using CindarsHope.UI.Title;
using CindarsHope.World;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed class PrototypeTownInteriorsPlayModeTests
    {
        private readonly HashSet<GameObject> previous = new HashSet<GameObject>();
        private Scene persistent;
        private string lastVisit;
        private CindarsHope.Player.PlayerManager testWallet;
        private int oldGold;
        private string oldTrackedQuest;
        private GameTimeManager testClock;
        private bool clockWasEnabled;
        private int oldPhase;
        private float oldTime;
        private static object Value(object o,string field) => o.GetType().GetField(field,System.Reflection.BindingFlags.Instance|System.Reflection.BindingFlags.NonPublic).GetValue(o);
        private static string Status(TownInteriorVisitController owner)
        {
            var machine=(TownInteriorTransitionStateMachine)Value(owner,"_machine");
            return machine.Phase+" "+machine.FailureReason+" blackout="+Value(owner,"_blackoutReady")+" placement="+Value(owner,"_placementCompleted")+" recovery="+Value(owner,"_recoveryOperationId");
        }
        private void Trace(TownInteriorVisitFinishedEvent e) => lastVisit=e.HouseId+" "+e.Success+" "+e.Reason;

        [UnityTearDown]
        public IEnumerator Cleanup()
        {
            GameEventBus.Unsubscribe<TownInteriorVisitFinishedEvent>(Trace);
            if(testWallet!=null){testWallet.SetGold(oldGold);testWallet=null;
                CindarsHope.Quests.Runtime.QuestRuntimeBootstrap.QuestService?.TrySetTrackedQuest(oldTrackedQuest);}
            if(testClock!=null){testClock.RestorePhaseState(oldPhase,oldTime);testClock.enabled=clockWasEnabled;testClock=null;}
            var empty=SceneManager.CreateScene("PrototypeHouseCleanup_"+Guid.NewGuid().ToString("N"));
            SceneManager.SetActiveScene(empty);
            foreach(var id in new[]{"TownInteriorScene","TownScene"})
            {
                var scene=SceneManager.GetSceneByName(id);
                if(scene.isLoaded)yield return SceneManager.UnloadSceneAsync(scene);
            }
            if(persistent.IsValid() && persistent.isLoaded)
                foreach(var root in persistent.GetRootGameObjects())if(!previous.Contains(root))UnityEngine.Object.Destroy(root);
            previous.Clear();
            yield return null;
        }

        [UnityTest,Timeout(240000)]
        public IEnumerator VisitAndLeaveEveryPrototypeHouse()
        {
            var folder=Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",Guid.NewGuid().ToString("N"));
            void Isolate(Scene scene,LoadSceneMode mode)=>(GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(folder);
            var probe=new GameObject("PrototypeHousePersistenceProbe");
            UnityEngine.Object.DontDestroyOnLoad(probe);
            persistent=probe.scene;
            foreach(var root in persistent.GetRootGameObjects()) if(root!=probe)previous.Add(root);
            UnityEngine.Object.Destroy(probe);
            GameEventBus.Subscribe<TownInteriorVisitFinishedEvent>(Trace);
            SceneManager.sceneLoaded+=Isolate;
            try{SceneManager.LoadScene("TownScene");yield return null;}finally{SceneManager.sceneLoaded-=Isolate;}
            yield return null;yield return null;
            if(CampaignTitleView.Instance!=null && CampaignTitleView.Instance.IsOpen)CampaignTitleView.Instance.Close();
            var roots=SceneManager.GetActiveScene().GetRootGameObjects().ToDictionary(x=>x.name);
            var owner=roots["PrototypeTown"].transform.Find("HouseVisits").GetComponent<TownInteriorVisitController>();
            var player=roots["Player"];var body=player.GetComponent<Rigidbody2D>();
            var timer=GameBootstrap.Instance.GameTimeManager;
            testClock=timer;clockWasEnabled=timer.enabled;oldPhase=(int)timer.CurrentPhase;oldTime=timer.PhaseTimer;
            timer.RestorePhaseState(0,timer.CurrentPhaseDurationSeconds*.501f);
            GameEventBus.Publish(new CindarsHope.Core.Events.GameTimeTickEvent(timer.PhaseTimer,timer.CurrentDay));
            timer.enabled=false;
            testWallet=GameBootstrap.Instance.PlayerManager as CindarsHope.Player.PlayerManager;
            if(testWallet!=null)
            {
                oldGold=testWallet.CurrentGold;testWallet.SetGold(100);
                var quests=CindarsHope.Quests.Runtime.QuestRuntimeBootstrap.QuestService;
                oldTrackedQuest=quests?.GetTrackedQuest()?.QuestId;quests?.TrySetTrackedQuest(null);
            }
            var capture=Environment.GetEnvironmentVariable("CINDARS_SHEET_CAPTURE_DIR");
            var houses=roots["TownHouses"].transform.Cast<Transform>().Where(t=>t.name.StartsWith("House_")&&t.Find("Door")!=null).OrderBy(t=>t.name).ToArray();
            Assert.AreEqual(24,houses.Length);
            for(int i=0;i<40;i++)yield return null;
            foreach(var house in houses)
            {
                var door=house.Find("Door").GetComponent<HouseDoorInteractable>();
                var approach=(Vector2)door.transform.position+Vector2.down*.75f;
                body.position=approach;player.transform.position=approach;
                Physics2D.SyncTransforms();yield return new WaitForFixedUpdate();
                // A resident may already be opening (or closing) this physical door.
                // Interacting mid-animation would invert the resident's pending state.
                for(int i=0;i<120 && door.IsAnimating;i++)yield return new WaitForFixedUpdate();
                if(!door.IsOpen)door.Interact(player);
                for(int i=0;i<120 && door.IsAnimating;i++)yield return new WaitForFixedUpdate();
                var hours=door.GetComponent<CindarsHope.City.Services.TownShopDoorHoursPolicy>();
                string reason=null;bool accepts=hours==null || hours.CanOpen(out reason);
                Assert.IsTrue(door.IsOpen,"Door "+house.name+" at "+timer.CurrentHourOfDay+
                    ", permits entry="+accepts+" "+reason+", actor="+body.position+", door="+door.transform.position+
                    ", animating="+door.IsAnimating+", prompt="+door.InteractionPrompt);
                lastVisit=null;
                door.Interact(player);
                var deadline=Time.realtimeSinceStartup+12;
                while((owner.IsTransitioning || !owner.TryGetPresentedInterior(house.name,out _))&&Time.realtimeSinceStartup<deadline)yield return null;
                Assert.IsTrue(owner.TryGetPresentedInterior(house.name,out var room),"Não entrou pelo interagível: "+house.name+"; resultado="+lastVisit+"; admissão="+owner.GetComponent<PrototypeTownVisits>().LastAdmission+"; estado="+Status(owner));
                Assert.That(Vector2.Distance(body.position,room.EntryAnchor.position),Is.LessThan(.2f));
                yield return new WaitForFixedUpdate();
                Assert.AreEqual(room.ExitAnchor.GetComponent<PrototypeTownInteriorExit>(),player.GetComponent<CindarsHope.Interaction.InteractionSystem>().GetCurrentInteractable(),"Atalho de saída na soleira: "+house.name);
                Assert.NotNull(room.transform.Find("Floor").GetComponent<SpriteRenderer>().sprite);
                Assert.Greater(room.transform.Find("Furnishings").childCount,4);
                foreach(var id in house.name=="House_Inn"?new[]{"npc_orlan","npc_gruta"}:house.name=="House_Residential_2"?new[]{"npc_renko"}:Array.Empty<string>())
                {
                    var merchant=roots["NPCs"].GetComponentsInChildren<CindarsHope.NPC.NpcShopController>(true).Single(n=>n.NpcData.NpcId==id);
                    Assert.IsTrue(merchant.GetComponent<CindarsHope.NPC.Schedule.NpcInteriorPresentationAdapter>().IsPresented,id);
                    Assert.That(Vector2.Distance(merchant.transform.position,room.transform.Find(id+"_work").position),Is.LessThan(.1f),id);
                }
                Assert.Greater(room.transform.Find("WalkableTerrain").GetComponents<BoxCollider2D>().Length,5);
#if UNITY_EDITOR
                if(!string.IsNullOrEmpty(capture)&&(house.name=="House_Residential_2"||house.name=="House_Inn"))
                {
                    using(new CharacterSheetPlayModeTests.PortraitGameView(1280,800))
                    {
                        for(int i=0;i<120 && Screen.width!=1280;i++)yield return null;
                        yield return BuyPanelComparisonPlayModeTests.CaptureStore(capture,"interior-"+house.name+".png");
                        if(house.name=="House_Residential_2")
                        {
                            var plan=room.GetComponentInChildren<PrototypeTownFloorPlan>();
                            var point=plan.transform.position;
                            body.position=point;player.transform.position=point;Physics2D.SyncTransforms();
                            yield return new WaitForFixedUpdate();
                            plan.Interact(player);
                            Assert.AreEqual(ModalType.TownFloorPlan,GameBootstrap.Instance.ModalManager.CurrentModal);
                            yield return BuyPanelComparisonPlayModeTests.CaptureStore(capture,"planta-interior.png");
                            GameEventBus.Publish(new CindarsHope.Core.Events.ModalCloseRequestedEvent(ModalType.TownFloorPlan));
                        }
                    }
                }
#endif
                player.transform.position=room.ExitAnchor.position;body.position=room.ExitAnchor.position;Physics2D.SyncTransforms();
                room.ExitAnchor.GetComponent<PrototypeTownInteriorExit>().Interact(player);
                deadline=Time.realtimeSinceStartup+12;
                while((owner.IsTransitioning || owner.CaptureCommitted().IsInside)&&Time.realtimeSinceStartup<deadline)yield return null;
                Assert.IsFalse(owner.CaptureCommitted().IsInside,"Falha ao voltar à rua: "+house.name);
                Assert.That(Vector2.Distance(body.position,door.transform.position),Is.LessThan(4),"O retorno deve ficar na mesma porta.");
            }
            var renkoDoor=houses.Single(h=>h.name=="House_Residential_2").Find("Door").GetComponent<HouseDoorInteractable>();
            var front=(Vector2)renkoDoor.transform.position+Vector2.down*.75f;
            body.position=front;player.transform.position=front;Physics2D.SyncTransforms();
            yield return new WaitForFixedUpdate();
            if(!renkoDoor.IsOpen)renkoDoor.Interact(player);
            while(renkoDoor.IsAnimating)yield return null;
            renkoDoor.Interact(player);
            var limit=Time.realtimeSinceStartup+12;
            while((owner.IsTransitioning || !owner.TryGetPresentedInterior("House_Residential_2",out _)) && Time.realtimeSinceStartup<limit)yield return null;
            Assert.IsTrue(owner.TryGetPresentedInterior("House_Residential_2",out var renkoRoom));
            var counter=renkoRoom.GetComponentInChildren<PrototypeTownCounter>();
            body.position=counter.transform.position;player.transform.position=counter.transform.position;Physics2D.SyncTransforms();
            yield return new WaitForFixedUpdate();
            var candidate=player.GetComponent<CindarsHope.Interaction.InteractionSystem>().GetCurrentInteractable();
            Assert.AreEqual(counter,candidate,"O balcão deve atender da frente da mesa.");
            string shop=null;
            using(GameEventBus.Subscribe<CindarsHope.Core.Events.NpcInteractionStartedEvent>(e=>shop=e.NpcId))candidate.Interact(player);
            Assert.AreEqual("npc_renko",shop);
            Assert.IsTrue(GameBootstrap.Instance.ModalManager.HasActiveModal);
        }
    }
}
