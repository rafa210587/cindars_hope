using System;
using System.Collections;
using System.IO;
using System.Linq;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Inventory;
using CindarsHope.Localization;
using CindarsHope.Quests.Runtime;
using CindarsHope.Save;
using CindarsHope.UI.Runtime;
using CindarsHope.UI.Title;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;
using UnityEngine.UI;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed class VaalaraMapPlayModeTests
    {
        private sealed class DirectionKeys:CindarsHope.Player.InputRouting.IPlayerKeyReader
        {
            public bool Left;
            public bool GetKey(KeyCode key)=>Left && key==KeyCode.A;
            public bool GetKeyDown(KeyCode key)=>false;
            public bool GetKeyUp(KeyCode key)=>false;
        }

        [UnityTest]
        public IEnumerator WalkFromAtlasRespectsObstaclesAndManualCancellation()
        {
            var directory=Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",Guid.NewGuid().ToString("N"));
            void Isolate(Scene scene,LoadSceneMode mode)=>(GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(directory);
            SceneManager.sceneLoaded+=Isolate;
            try{yield return SceneManager.LoadSceneAsync("FarmScene");}
            finally{SceneManager.sceneLoaded-=Isolate;}
            yield return null;yield return null;
            if(CampaignTitleView.Instance?.IsOpen==true)CampaignTitleView.Instance.Close();
            var panel=VaalaraMapPanel.Instance;
            var player=CindarsHope.Player.PlayerController.ActiveInstance;
            var body=player.GetComponent<Rigidbody2D>();
            var start=body.position;
            var keys=new DirectionKeys();var previous=player.KeyReader;
            var wall=new GameObject("AtlasWalk test wall");
            try
            {
                player.KeyReader=keys;
                panel.Open();
                yield return null;
                var canvas=Resources.FindObjectsOfTypeAll<Canvas>().Single(c=>c.name=="VaalaraMapCanvas" && c.isActiveAndEnabled);
                canvas.GetComponentsInChildren<Button>().Single(b=>b.name=="WalkTo_shipping").onClick.Invoke();
                Assert.IsFalse(panel.IsOpen);
                Assert.IsTrue(player.IsWalkingFromAtlas,"Shipping must be reachable from the farm spawn.");
                for(int i=0;i<30 && Vector2.Distance(start,body.position)<.3f;i++)yield return new WaitForFixedUpdate();
                Assert.Greater(Vector2.Distance(start,body.position),.25f);
                keys.Left=true;yield return null;yield return null;
                Assert.IsFalse(player.IsWalkingFromAtlas);
                Assert.Less(player.MoveInput.x,-.9f);
                keys.Left=false;yield return null;
                var shipping=CindarsHope.Farm.PrototypeFarmSpace.Shipping;
                var approach=shipping+Vector2.down*2.1f;
                body.position=approach;player.transform.position=approach;Physics2D.SyncTransforms();
                panel.Open();yield return null;
                canvas.GetComponentsInChildren<Button>().Single(b=>b.name=="WalkTo_shipping").onClick.Invoke();
                float timeout=Time.realtimeSinceStartup+8;
                while(player.IsWalkingFromAtlas && Time.realtimeSinceStartup<timeout)yield return null;
                var manager=GameBootstrap.Instance.ModalManager;
                Assert.AreEqual(CindarsHope.Foundation.ModalType.ShippingManifest,manager.CurrentModal,
                    "Arriving from the atlas must open the actual shipping bin.");
                CindarsHope.Core.GameEventBus.Publish(new CindarsHope.Core.Events.ModalCloseRequestedEvent(CindarsHope.Foundation.ModalType.ShippingManifest));
                yield return null;
                // Isolate the obstacle contract outside the scene artwork with the normal player body.
                var origin=new Vector2(210,210);
                body.position=origin;player.transform.position=origin;
                wall.transform.position=origin+Vector2.right*2;
                var solid=wall.AddComponent<BoxCollider2D>();solid.size=new Vector2(.8f,2.4f);
                Physics2D.SyncTransforms();yield return null;
                var goal=origin+Vector2.right*4.5f;bool arrived=false;
                Assert.IsTrue(player.WalkFromAtlas(goal,new Rect(origin-Vector2.one*4,Vector2.one*12),.3f,()=>arrived=true));
                float detour=0;
                for(int i=0;i<380 && player.IsWalkingFromAtlas;i++)
                {
                    yield return new WaitForFixedUpdate();
                    detour=Mathf.Max(detour,Mathf.Abs(body.position.y-origin.y));
                    Assert.IsFalse(solid.OverlapPoint(body.position),"The route crossed the obstacle.");
                }
                Assert.IsTrue(arrived,"The native body must complete the detour.");
                Assert.Greater(detour,1.1f);
                Assert.Less(Vector2.Distance(goal,body.position),.36f);
            }
            finally
            {
                if(GameBootstrap.Instance.ModalManager.CurrentModal==CindarsHope.Foundation.ModalType.ShippingManifest)
                    CindarsHope.Core.GameEventBus.Publish(new CindarsHope.Core.Events.ModalCloseRequestedEvent(CindarsHope.Foundation.ModalType.ShippingManifest));
                player.CancelAtlasWalk();player.KeyReader=previous;
                body.position=start;player.transform.position=start;
                UnityEngine.Object.Destroy(wall);if(panel.IsOpen)panel.Close();
            }
        }

        [UnityTest]
        public IEnumerator TheAtlasFindsRoutesToTheFarmAndTownDestinations()
        {
            var directory=Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",Guid.NewGuid().ToString("N"));
            void Isolate(Scene scene,LoadSceneMode mode)=>(GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(directory);
            SceneManager.sceneLoaded+=Isolate;
            try
            {
                var unreachable=new System.Collections.Generic.List<string>();
                foreach(string scene in new[]{"FarmScene","TownScene"})
                {
                    yield return SceneManager.LoadSceneAsync(scene);
                    yield return null;yield return null;
                    if(CampaignTitleView.Instance?.IsOpen==true)CampaignTitleView.Instance.Close();
                    var player=CindarsHope.Player.PlayerController.ActiveInstance;
                    var panel=VaalaraMapPanel.Instance;panel.Open();yield return null;
                    var canvas=Resources.FindObjectsOfTypeAll<Canvas>().Single(c=>c.name=="VaalaraMapCanvas" && c.isActiveAndEnabled);
                    var links=canvas.GetComponentsInChildren<Button>().Where(b=>b.name.StartsWith("WalkTo_")&&b.interactable).ToArray();
                    Assert.GreaterOrEqual(links.Length,scene=="FarmScene"?15:8);
                    foreach(var link in links)
                    {
                        link.onClick.Invoke();
                        if(!player.IsWalkingFromAtlas)unreachable.Add(scene+" / "+link.name+" from "+player.transform.position+" / "+player.AtlasRouteFailure);
                        player.CancelAtlasWalk();
                        panel.Open();yield return null;
                    }
                    panel.Close();
                }
                Assert.IsEmpty(unreachable,string.Join("\n",unreachable));
            }
            finally
            {
                SceneManager.sceneLoaded-=Isolate;
                CindarsHope.Player.PlayerController.ActiveInstance?.CancelAtlasWalk();
                VaalaraMapPanel.Instance?.Close();
            }
        }

        [UnityTest]
        public IEnumerator BakeAtlasPreviews()
        {
            var dir=Environment.GetEnvironmentVariable("CINDARS_SHEET_CAPTURE_DIR");
            if(string.IsNullOrEmpty(dir)) yield break;
            var saveDirectory=Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",Guid.NewGuid().ToString("N"));
            void Isolate(Scene scene, LoadSceneMode mode) =>
                (GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(saveDirectory);
            SceneManager.sceneLoaded+=Isolate;
            try
            {
                foreach(var sceneName in new[]{"TownScene","FarmScene"})
                {
                    yield return SceneManager.LoadSceneAsync(sceneName);
                    yield return null;yield return null;
                    if(CampaignTitleView.Instance!=null && CampaignTitleView.Instance.IsOpen)CampaignTitleView.Instance.Close();
                    var atlas=VaalaraMapPanel.Instance; atlas.Open(); yield return null;
                    try
                    {
                        var view=Resources.FindObjectsOfTypeAll<Canvas>().Single(c=>c.name=="VaalaraMapCanvas" && c.isActiveAndEnabled);
                        var texture=view.GetComponentsInChildren<RawImage>().Single(t=>t.name=="Terrain").texture;
                        Assert.IsNotNull(texture);
                        var old=RenderTexture.active;
                        var target=RenderTexture.GetTemporary(texture.width,texture.height,0,RenderTextureFormat.ARGB32);
                        var pixels=new Texture2D(texture.width,texture.height,TextureFormat.RGB24,false);
                        try
                        {
                            Graphics.Blit(texture,target);
                            RenderTexture.active=target;
                            pixels.ReadPixels(new Rect(0,0,texture.width,texture.height),0,0);pixels.Apply();
                            Directory.CreateDirectory(Path.Combine(dir,"terrain"));
                            File.WriteAllBytes(Path.Combine(dir,"terrain",sceneName.Replace("Scene","")+".png"),pixels.EncodeToPNG());
                        }
                        finally {RenderTexture.active=old;RenderTexture.ReleaseTemporary(target);UnityEngine.Object.Destroy(pixels);}
                    }
                    finally {atlas.Close();}
                }
            }
            finally {SceneManager.sceneLoaded-=Isolate;}
        }

        [UnityTest]
        public IEnumerator LocateObjectiveAndPinIndependentDestination()
        {
            var directory = Path.Combine(Application.temporaryCachePath, "town-interior-save-tests", Guid.NewGuid().ToString("N"));
            void Isolate(Scene scene, LoadSceneMode mode) =>
                (GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(directory);
            SceneManager.sceneLoaded += Isolate;
            try { yield return SceneManager.LoadSceneAsync("FarmScene"); }
            finally { SceneManager.sceneLoaded -= Isolate; }
            for (int i = 0; i < 120 && QuestRuntimeBootstrap.QuestService == null; i++) yield return null;
            if(CampaignTitleView.Instance!=null && CampaignTitleView.Instance.IsOpen)CampaignTitleView.Instance.Close();

            var service = QuestRuntimeBootstrap.QuestService;
            var previousQuests = QuestRuntimeBootstrap.CaptureSaveData();
            var panel = VaalaraMapPanel.Instance;
            Assert.That(panel, Is.Not.Null);
            var language = LocalizationService.Language;
            var wallet=(CindarsHope.Player.PlayerManager)GameBootstrap.Instance.PlayerManager;
            var clock=GameBootstrap.Instance.GameTimeManager;
            var previousGold=wallet.CurrentGold;var ticking=clock.enabled;
            var phase=(int)clock.CurrentPhase;var timer=clock.PhaseTimer;
            try
            {
                wallet.SetGold(100);clock.enabled=false;clock.RestorePhaseState(0,0);
                LocalizationService.SetLanguage("pt-BR");
                service.RestoreFromSaveData(new QuestStateSectionSaveData());
                var inventory = (InventoryManager)GameBootstrap.Instance.InventoryManager;
                inventory.Clear();
                const string quest = QuestRuntimeIds.SupplyQuestId;
                if (service.GetQuestState(quest) == null) Assert.That(service.AcceptQuest(quest));
                Assert.That(inventory.TryAddItem("item_material_wood", 2).Success);
                Assert.That(inventory.TryAddItem("item_material_stone", 1).Success);
                service.CheckObjectiveProgress(quest);
                Assert.That(service.TrySetTrackedQuest(quest));

                var player = CindarsHope.Player.PlayerController.ActiveInstance.transform;
                var startPosition = player.position;
                panel.Open();
                yield return null;
                Assert.IsTrue(panel.IsOpen,"O atlas deve abrir em uma cena jogável sem outro modal. Modal atual: "+GameBootstrap.Instance.ModalManager.CurrentModal);
                var canvas = Resources.FindObjectsOfTypeAll<Canvas>().Single(x => x.name == "VaalaraMapCanvas" && x.isActiveAndEnabled);
                Button Control(string name) => canvas.GetComponentsInChildren<Button>().Single(b => b.name == name);
                RectTransform Element(string name) => canvas.GetComponentsInChildren<RectTransform>().Single(t => t.name == name);
                Assert.That(Element("PlayerMarker"), Is.Not.Null);
                Assert.That(Element("ObjectiveMarker"), Is.Not.Null);
                Control("TownTab").onClick.Invoke();
                yield return null;
                Assert.That(canvas.GetComponentsInChildren<RectTransform>().Any(t => t.name == "PlayerMarker"), Is.False);
                Assert.That(Element("Terrain").GetComponent<RawImage>().texture, Is.Not.Null);
                Control("FocusObjective").onClick.Invoke();
                yield return null;
                Control("MarkDestination").onClick.Invoke();
                var surface = Element("MapSurface");
                var local = surface.rect.min + Vector2.Scale(surface.rect.size, new Vector2(.67f,.49f));
                var screen = RectTransformUtility.WorldToScreenPoint(null, surface.TransformPoint(local));
                ExecuteEvents.Execute(surface.gameObject, new PointerEventData(EventSystem.current) { position = screen }, ExecuteEvents.pointerClickHandler);
                yield return null;
                Assert.That(Element("DestinationMarker"), Is.Not.Null);
                Assert.That(service.GetTrackedQuest().QuestId, Is.EqualTo(quest));
                Assert.That(SceneManager.GetActiveScene().name, Is.EqualTo("FarmScene"));
                Assert.That(Vector3.Distance(player.position,startPosition), Is.LessThan(.1f));
                var output = Environment.GetEnvironmentVariable("CINDARS_SHEET_CAPTURE_DIR");
                if (!string.IsNullOrEmpty(output))
                {
#if UNITY_EDITOR
                    using (new CharacterSheetPlayModeTests.PortraitGameView(1280,800))
                    {
                        for (int i=0;i<120 && (Screen.width!=1280 || Screen.height!=800); i++) yield return null;
                        Assert.AreEqual(new Vector2Int(1280,800),new Vector2Int(Screen.width,Screen.height));
                        yield return BuyPanelComparisonPlayModeTests.CaptureStore(output,"mapa-desktop.png");
                    }
                    using (new CharacterSheetPlayModeTests.PortraitGameView(412,820))
                    {
                        for (int i=0; i<120 && Screen.width!=412; i++) yield return null;
                        yield return BuyPanelComparisonPlayModeTests.CaptureStore(output,"mapa-retrato.png");
                        var pages=canvas.GetComponentsInChildren<ScrollRect>().Single(scroll=>scroll.name=="Atlas pages");
                        pages.verticalNormalizedPosition=0;
                        yield return null;
                        yield return BuyPanelComparisonPlayModeTests.CaptureStore(output,"mapa-destinos-retrato.png");
                        pages.verticalNormalizedPosition=1;
                    }
#endif
                }
                panel.Close();
                LocalizationService.SetLanguage("en");
                panel.Open();
                yield return null;
                Assert.That(Element("DestinationMarker"), Is.Not.Null);
                Control("ClearDestination").onClick.Invoke();
                yield return null;
                Assert.That(canvas.GetComponentsInChildren<RectTransform>().Any(t => t.name == "DestinationMarker"), Is.False);
                Assert.That(Element("ObjectiveMarker"), Is.Not.Null);
            }
            finally
            {
                if (panel.IsOpen) panel.Close();
                wallet.SetGold(previousGold);clock.RestorePhaseState(phase,timer);clock.enabled=ticking;
                service.RestoreFromSaveData(previousQuests);
                LocalizationService.SetLanguage(language);
            }
        }
    }
}
