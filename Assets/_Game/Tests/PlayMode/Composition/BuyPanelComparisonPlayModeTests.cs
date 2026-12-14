using System.Collections;
using System.IO;
using System.Linq;
using System.Reflection;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Economy;
using CindarsHope.Equipment;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Inventory.Data;
using CindarsHope.Localization;
using CindarsHope.Player;
using CindarsHope.Save;
using CindarsHope.UI.Shop;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;
using UnityEngine.UI;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public class BuyPanelComparisonPlayModeTests
    {
        private static T Field<T>(object obj,string name) =>
            (T)obj.GetType().GetField(name,BindingFlags.Instance|BindingFlags.NonPublic).GetValue(obj);

        internal static IEnumerator CaptureStore(string path,string file)
        {
            yield return new WaitForSecondsRealtime(.65f);
#if UNITY_EDITOR
            for (int i=0;i<360 && UnityEditor.ShaderUtil.anythingCompiling;i++) yield return null;
#endif
            yield return new WaitForEndOfFrame();
            var screenshot=ScreenCapture.CaptureScreenshotAsTexture();
            try
            {
                Directory.CreateDirectory(path);
                File.WriteAllBytes(Path.Combine(path,file),screenshot.EncodeToPNG());
            }
            finally { Object.Destroy(screenshot); }
        }

        [UnityTest]
        public IEnumerator BrumdarMarket_EnterBlacksmithAndCompareBeforePurchase()
        {
            var previous=GameBootstrap.Instance;
            if(previous!=null){Object.Destroy(previous.gameObject);yield return null;}
            string directory=Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",System.Guid.NewGuid().ToString("N"));
            void Isolate(Scene scene,LoadSceneMode mode)=>(GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(directory);
            SceneManager.sceneLoaded+=Isolate;
            try
            {
                yield return SceneManager.LoadSceneAsync(SceneNames.Town);
                yield return null;yield return null;
                var boot=GameBootstrap.Instance;var save=(SaveManager)boot.SaveManager;
                if(CindarsHope.UI.Title.CampaignTitleView.Instance?.IsOpen==true)CindarsHope.UI.Title.CampaignTitleView.Instance.Close();
                bool loaded=false;
                Assert.IsTrue(save.BeginTestJourney(false,false,ok=>loaded=ok));
                float deadline=Time.realtimeSinceStartup+15;
                while(!loaded && Time.realtimeSinceStartup<deadline)yield return null;
                Assert.IsTrue(loaded);
                var clock=boot.GameTimeManager;
                clock.RestorePhaseState(0,0);clock.RestorePhaseState(0,clock.CurrentPhaseDurationSeconds/3f);
                var inventory=(InventoryManager)boot.InventoryManager;inventory.Clear();
                ((PlayerManager)boot.PlayerManager).SetGold(2000);
                Assert.IsTrue(inventory.AddItem("item_weapon_axe_steel",1));
                EquipmentManager.Instance.EquipItem(EquipmentSlot.RightHand,"item_weapon_sword_iron");
                EquipmentManager.Instance.UnequipSlot(EquipmentSlot.LeftHand);
                var roots=SceneManager.GetActiveScene().GetRootGameObjects().ToDictionary(r=>r.name);
                var owner=roots["PrototypeTown"].transform.Find("HouseVisits").GetComponent<CindarsHope.SceneManagement.TownInteriorVisitController>();
                var door=roots["TownHouses"].transform.Find("House_Blacksmith/Door").GetComponent<CindarsHope.World.HouseDoorInteractable>();
                var hero=roots["Player"];var body=hero.GetComponent<Rigidbody2D>();
                for(int i=0;i<40;i++)yield return null;
                body.position=(Vector2)door.transform.position+Vector2.down*.75f;hero.transform.position=body.position;
                Physics2D.SyncTransforms();yield return new WaitForFixedUpdate();
                if(!door.IsOpen)door.Interact(hero);
                for(int i=0;i<180&&door.IsAnimating;i++)yield return null;
                Assert.IsTrue(door.IsOpen);door.Interact(hero);
                deadline=Time.realtimeSinceStartup+15;
                while((owner.IsTransitioning||!owner.TryGetPresentedInterior("House_Blacksmith",out _))&&Time.realtimeSinceStartup<deadline)yield return null;
                Assert.IsTrue(owner.TryGetPresentedInterior("House_Blacksmith",out _));
                var merchant=roots["NPCs"].GetComponentsInChildren<CindarsHope.NPC.NpcShopController>(true).Single(n=>n.NpcData.NpcId=="npc_brumdar");
                body.position=(Vector2)merchant.transform.position+Vector2.down*.7f;hero.transform.position=body.position;Physics2D.SyncTransforms();
                yield return new WaitForFixedUpdate();
                Assert.IsTrue(merchant.CanInteract(hero));merchant.Interact(hero);yield return null;
                var modal=Field<CindarsHope.UI.Dialogue.DialogueModal>(merchant,"_dialogueModal");
                ((PlayerManager)boot.PlayerManager).SetGold(2000);
                modal.GetComponentsInChildren<Button>().Single(b=>b.GetComponentsInChildren<Text>().Any(t=>t.text.StartsWith("Consultar o comércio")||t.text.StartsWith("Browse the shop"))).onClick.Invoke();
                Assert.AreEqual(ModalType.Buy,boot.ModalManager.CurrentModal);
                var panel=Field<BuyPanel>(merchant,"_buyPanel");
                var offer=panel.GetComponentsInChildren<BuyPanelItem>().Single(r=>r.ItemId=="item_weapon_axe_iron");
                ExecuteEvents.Execute(offer.gameObject,new PointerEventData(EventSystem.current),ExecuteEvents.pointerClickHandler);
                string captures=System.Environment.GetEnvironmentVariable("CINDARS_SHEET_CAPTURE_DIR");
                if(!string.IsNullOrEmpty(captures))
                {
                    yield return CaptureStore(captures,"loja-vaalara-desktop.png");
#if UNITY_EDITOR
                    using(new CharacterSheetPlayModeTests.PortraitGameView())
                    {
                        for(int n=0;n<180 && Screen.width!=412;n++)yield return null;
                        yield return CaptureStore(captures,"loja-vaalara-retrato.png");
                        Field<ScrollRect>(panel,"_marketPage").verticalNormalizedPosition=0;
                        yield return null;
                        var sell=Field<Button>(panel,"_switchMarket"); var rect=(RectTransform)sell.transform;
                        var pointer=new PointerEventData(EventSystem.current){position=RectTransformUtility.WorldToScreenPoint(null,rect.TransformPoint(rect.rect.center))};
                        var hits=new System.Collections.Generic.List<RaycastResult>();EventSystem.current.RaycastAll(pointer,hits);
                        Assert.AreEqual(sell.gameObject,ExecuteEvents.GetEventHandler<IPointerClickHandler>(hits.First().gameObject));
                        ExecuteEvents.Execute(sell.gameObject,pointer,ExecuteEvents.pointerClickHandler);
                        Assert.AreEqual(ModalType.Sell,boot.ModalManager.CurrentModal);
                        Field<Button>(Field<SellPanel>(merchant,"_sellPanel"),"_backButton").onClick.Invoke();
                    }
#endif
                    Field<Button>(panel,"_switchMarket").onClick.Invoke();
                    var sale=Field<SellPanel>(merchant,"_sellPanel");
                    yield return Phase21SellPanelPreviewPlayModeTests.CaptureLeatherSale(captures,sale,inventory);
                    Field<Button>(sale,"_backButton").onClick.Invoke();
                }
                Assert.AreEqual(ModalType.Buy,boot.ModalManager.CurrentModal);
                panel.GetComponentsInChildren<Button>().Single(b=>b.name=="CloseDialog").onClick.Invoke();
                Assert.AreEqual(ModalType.Dialogue,boot.ModalManager.CurrentModal);
                modal.Hide();
                bool returned=false;
                Assert.IsTrue(save.ReturnFromTestJourney(ok=>returned=ok));
                deadline=Time.realtimeSinceStartup+15;
                while(!returned && Time.realtimeSinceStartup<deadline)yield return null;
                Assert.IsTrue(returned);
            }
            finally{SceneManager.sceneLoaded-=Isolate;}
        }

        [UnityTest]
        public IEnumerator TownBuyRows_PinFocusAndTouchOnlyCompare_ExplicitBuyUsesSelectedOffer()
        {
            const string sword = "item_shop_weapon_sword_iron";
            const string silver = "item_weapon_sword_silver";
            const string armor = "item_shop_armor_leather";
            var path = Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",System.Guid.NewGuid().ToString("N"));
            void IsolateSave(Scene scene, LoadSceneMode mode) =>
                (GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(path);
            SceneManager.sceneLoaded += IsolateSave;
            try { yield return SceneManager.LoadSceneAsync("TownScene"); }
            finally { SceneManager.sceneLoaded -= IsolateSave; }
            for (int frame=0; frame<120 && (ShopManager.Instance==null || GameBootstrap.Instance?.InventoryManager==null);frame++)
                yield return null;
            // OnEnable registers sessions; Town NPC Start finishes configuring the shared storefront.
            yield return null;
            yield return null;
            var bootstrap=GameBootstrap.Instance;
            Assert.That(bootstrap,Is.Not.Null);
            var shop=ShopManager.Instance;
            var player=(PlayerManager)bootstrap.PlayerManager;
            var clock=bootstrap.GameTimeManager;
            int savedPhase=(int)clock.CurrentPhase;float savedTimer=clock.PhaseTimer;
            var inventory=(InventoryManager)bootstrap.InventoryManager;
            var db=(ItemDatabaseSO)bootstrap.ItemDatabase;
            var panel=SceneManager.GetActiveScene().GetRootGameObjects().SelectMany(x=>x.GetComponentsInChildren<BuyPanel>(true)).First();
            var data=ScriptableObject.CreateInstance<ShopDataSO>();
            data.Id="preview_shop_fixture";
            data.Items=new[]{sword,silver,armor}.Select(id=>new ShopItemEntry{ItemId=id,BaseDailyStock=5,BuyPriceOverride=15}).ToArray();
            Assert.That(shop.InitializeShop(data),Is.True);
            panel.Initialize(shop,player,inventory,db,bootstrap.ModalManager);
            inventory.Clear();
            Assert.That(inventory.TryGetItemData(silver,out _),Is.True,"The town inventory must resolve the offer from the shared item database.");
            Assert.That(inventory.CanAddItem(silver,1),Is.True,"An empty backpack has room for the offered sword.");
            player.AddGold(1000);
            var equipment=EquipmentManager.Instance;
            var original=equipment.GetEquippedItem(EquipmentSlot.RightHand);
            equipment.EquipItem(EquipmentSlot.RightHand,sword);
            try
            {
                Assert.That(shop.TryGetSession("shop_brumdar",out var canonical),Is.True);
                equipment.EquipItem(EquipmentSlot.RightHand,"item_weapon_axe_iron");
                panel.Show(canonical.ShopData.Id);
                yield return null;
                var actualRows=panel.GetComponentsInChildren<BuyPanelItem>(true).Where(r=>r.gameObject.activeInHierarchy).ToArray();
                CollectionAssert.Contains(actualRows.Select(r=>r.ItemId).ToArray(),sword,
                    $"Official Brumdar buy panel {panel.name}, active={panel.gameObject.activeInHierarchy}; rendered offers: {string.Join(", ",actualRows.Select(r=>r.ItemId))}");
                var armoryControl=Field<Button>(panel,"_pageButton");
                Assert.That(armoryControl.gameObject.activeInHierarchy,Is.True);
                const string arrow="item_ammo_arrow_iron";
                Assert.That(actualRows.Single(r=>r.ItemId==arrow).GetComponentsInChildren<Text>().Any(t=>t.text.Contains("×10")));
                var oldEntry=canonical.ShopData.GetEntry(arrow);
                Assert.That(oldEntry.LotSize,Is.EqualTo(10));
                var oldArms=actualRows.Select(r=>r.ItemId).ToArray();
                armoryControl.onClick.Invoke();
                yield return null;
                Assert.That(panel.GetComponentsInChildren<BuyPanelItem>().Select(r=>r.ItemId),Is.Not.EquivalentTo(oldArms));
                Assert.That(panel.GetComponentsInChildren<BuyPanelItem>().Any(r=>r.ItemId==arrow));
                var walletBefore=player.CurrentGold;int arrowStock=canonical.GetItemStock(arrow);
                int fullPrice=ShopManager.CalculateBuyPrice(db.TryGetById(arrow,out var arrowItem)?arrowItem:null, oldEntry,canonical.ShopData,2);
                Assert.That(shop.TryBuyItem(canonical.ShopData.Id,arrow,2,player,inventory).Success,Is.True);
                Assert.That(inventory.GetAmount(arrow),Is.EqualTo(20));
                Assert.That(canonical.GetItemStock(arrow),Is.EqualTo(arrowStock-2));
                Assert.That(player.CurrentGold,Is.EqualTo(walletBefore-fullPrice));
                panel.Hide();panel.Show(canonical.ShopData.Id);yield return null;
                actualRows=panel.GetComponentsInChildren<BuyPanelItem>().Where(r=>r.gameObject.activeInHierarchy).ToArray();
                var officialSword=actualRows.Single(r=>r.ItemId==sword);
                var actualDetails=Field<Text>(panel,"_detailsText");
                ExecuteEvents.Execute(officialSword.gameObject,new PointerEventData(EventSystem.current),ExecuteEvents.pointerClickHandler);
                string ss=actualDetails.text;
                var table=Field<ScrollRect>(panel,"_statScroll");
                var strengthRow=table.content.GetComponentsInChildren<Text>().Single(c=>c.name=="Attribute" && c.text==LocalizationService.Text("Dano leve bruto","Raw light damage"));
                Assert.That(strengthRow.transform.parent.Find("Current").GetComponent<Text>().text,Is.EqualTo("21"));
                Assert.That(strengthRow.transform.parent.Find("Projected").GetComponent<Text>().text,Is.EqualTo("16"));
                var changes=table.content.GetComponentsInChildren<Text>().Where(c=>c.name=="Change").Select(c=>c.text).ToArray();
                Assert.That(changes.Any(c=>c.Contains(LocalizationService.Text("Perda","Loss"))));
                Assert.That(changes.Any(c=>c.Contains(LocalizationService.Text("Ganho","Gain"))));
                Assert.That(Field<ItemDataSO>(panel,"_pinnedItem"),Is.Null);
                Assert.That(Field<Image>(panel,"_portrait").sprite,Is.Not.Null);
                Assert.That(panel.transform.Find("MarketPage/Content/MarketFields/ReferenceCard/Name").GetComponent<Text>().text,
                    Does.Contain(LocalizationService.Text("Em uso","Equipped")));
                var other=actualRows.Single(r=>r.ItemId==armor);
                ExecuteEvents.Execute(other.gameObject,new PointerEventData(EventSystem.current),ExecuteEvents.pointerEnterHandler);
                Assert.That(actualDetails.text,Is.EqualTo(ss),"A committed inspection survives pointer movement.");
                panel.Hide();
                yield return null;
                equipment.EquipItem(EquipmentSlot.RightHand,sword);
                panel.Show(data.Id);
                yield return null;
                var rows=panel.GetComponentsInChildren<BuyPanelItem>(true).Where(r=>r.gameObject.activeInHierarchy).ToDictionary(r=>r.ItemId);
                var text=Field<Text>(panel,"_detailsText");
                var second=rows[silver];
                var first=rows[sword];
                var evt=new PointerEventData(EventSystem.current);
                var baseEvt=new BaseEventData(EventSystem.current);
                int gold=player.CurrentGold, amount=inventory.GetAmount(silver);
                Assert.That(shop.TryGetSession(data.Id,out var session),Is.True);
                int stock=session.GetItemStock(silver);
                ExecuteEvents.Execute(second.gameObject,evt,ExecuteEvents.pointerEnterHandler);
                Assert.That(panel.transform.Find("MarketPage/Content/MarketFields/ReferenceCard/Name").GetComponent<Text>().text,Does.Contain(LocalizationService.Text("Em uso","Equipped")));
                ExecuteEvents.Execute(first.gameObject,evt,ExecuteEvents.pointerClickHandler);
                Field<Button>(panel,"_pinButton").onClick.Invoke();
                ExecuteEvents.Execute(second.gameObject,baseEvt,ExecuteEvents.selectHandler);
                Assert.That(panel.transform.Find("MarketPage/Content/MarketFields/ReferenceCard/Name").GetComponent<Text>().text,Does.Contain(LocalizationService.Text("Referência","Reference")));
                Assert.That(Field<ScrollRect>(panel,"_statScroll").gameObject.activeSelf,Is.True);
                ExecuteEvents.Execute(second.gameObject,evt,ExecuteEvents.pointerClickHandler);
                Assert.That(Field<ItemDataSO>(panel,"_pinnedItem").Id,Is.EqualTo(sword));
                ExecuteEvents.Execute(rows[armor].gameObject,evt,ExecuteEvents.pointerClickHandler);
                Assert.That(text.text,Does.Contain(LocalizationService.Text("mesma função","same role")));
                Assert.That(player.CurrentGold,Is.EqualTo(gold));
                Assert.That(inventory.GetAmount(silver),Is.EqualTo(amount));
                Assert.That(session.GetItemStock(silver),Is.EqualTo(stock));
                Assert.That(equipment.GetEquippedItem(EquipmentSlot.RightHand),Is.EqualTo(sword));
                ExecuteEvents.Execute(second.gameObject,evt,ExecuteEvents.pointerClickHandler);
                var purchase=Field<Button>(panel,"_purchase");
                Canvas.ForceUpdateCanvases();
                var rect=(RectTransform)purchase.transform;
                evt.position=RectTransformUtility.WorldToScreenPoint(null,rect.TransformPoint(rect.rect.center));
                var hits=new System.Collections.Generic.List<RaycastResult>();
                EventSystem.current.RaycastAll(evt,hits);
                Assert.That(hits,Is.Not.Empty,"The purchase control must be under the pointer.");
                var clickTarget=ExecuteEvents.GetEventHandler<IPointerClickHandler>(hits[0].gameObject);
                Assert.That(clickTarget,Is.EqualTo(purchase.gameObject),"The explicit purchase control must receive the click before the row.");
                Assert.That(player.CurrentGold,Is.EqualTo(gold),"Selecting a different offer must not spend gold.");
                Assert.That(session.GetItemStock(silver),Is.EqualTo(stock));
                Assert.That(Field<ItemDataSO>(panel,"_selectedItem").Id,Is.EqualTo(silver));
                Field<InputField>(panel,"_orderQuantity").text="2";
                Assert.That(Field<Text>(panel,"_quoteLabel").text,Does.Contain(LocalizationService.Text("30 moedas","30 coins")));
                Assert.That(Field<Text>(panel,"_quoteLabel").text,Does.Contain((gold-30).ToString("N0", LocalizationService.IsEnglish ? System.Globalization.CultureInfo.InvariantCulture : System.Globalization.CultureInfo.GetCultureInfo("pt-BR"))));
                ExecuteEvents.Execute(clickTarget,evt,ExecuteEvents.pointerClickHandler);
                Assert.That(player.CurrentGold,Is.EqualTo(gold-30),
                    $"Buy button enabled={purchase.isActiveAndEnabled}/{purchase.IsInteractable()} stock={stock}. {Field<Text>(panel,"_feedbackText")?.text}");
                Assert.That(inventory.GetAmount(silver),Is.EqualTo(amount+2));
                Assert.That(session.GetItemStock(silver),Is.EqualTo(stock-2));
                Field<Button>(panel,"_pinButton").onClick.Invoke();
                Assert.That(Field<ItemDataSO>(panel,"_pinnedItem"),Is.Null);
            }
            finally
            {
                panel.Hide();
                clock.RestorePhaseState(savedPhase,savedTimer);
                equipment.EquipItem(EquipmentSlot.RightHand,original);
                Object.Destroy(data);
            }
        }
    }
}
