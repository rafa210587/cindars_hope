using System.Collections;
using System.IO;
using System.Linq;
using System.Reflection;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Economy;
using CindarsHope.Inventory;
using CindarsHope.Localization;
using CindarsHope.NPC;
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
    public sealed class Phase21SellPanelPreviewPlayModeTests
    {
        private static T Field<T>(object obj,string name) =>
            (T)obj.GetType().GetField(name,BindingFlags.Instance|BindingFlags.NonPublic).GetValue(obj);

        internal static IEnumerator CaptureLeatherSale(string folder,SellPanel panel,InventoryManager inventory)
        {
            var backpack=inventory.CaptureSaveData();
            try
            {
                inventory.Clear();
                Assert.That(inventory.AddItem("item_material_leather",6));
                var showcase=inventory.CaptureSaveData();
                inventory.Clear();
                Assert.That(inventory.TryAddPurchasedItem("item_material_leather",8,24).Success);
                var second=inventory.CaptureSaveData().Slots.Single();second.SlotIndex=1;showcase.Slots.Add(second);
                showcase.Items.Single().Amount=14;inventory.RestoreFromSaveData(showcase);
                Assert.IsTrue(inventory.AddItem("item_seed_wheat",4));Assert.IsTrue(inventory.AddItem("item_seed_carrot",2));
                Assert.IsTrue(inventory.AddItem("fertilizer_simple",1));Assert.IsTrue(inventory.AddItem("item_animal_feed",5));
                yield return null;
                var rows=panel.GetComponentsInChildren<SellPanelItem>(false);
                Field<InputField>(rows[0],"_amountInput").text="2";Field<InputField>(rows[1],"_amountInput").text="5";
                CollectionAssert.AreEqual(new[]{4,3},Field<ShopBatchSellQuote>(panel,"_quote").Lines.Select(l=>l.RemainingAmount).ToArray());
                yield return BuyPanelComparisonPlayModeTests.CaptureStore(folder,"venda-vaalara-desktop.png");
#if UNITY_EDITOR
                using(new CharacterSheetPlayModeTests.PortraitGameView())
                {
                    for(int i=0;i<180&&Screen.width!=412;i++)yield return null;
                    yield return BuyPanelComparisonPlayModeTests.CaptureStore(folder,"venda-vaalara-retrato.png");
                    var button=Field<Button>(panel,"_confirm");var rect=(RectTransform)button.transform;
                    var pointer=new PointerEventData(EventSystem.current){position=RectTransformUtility.WorldToScreenPoint(null,rect.TransformPoint(rect.rect.center))};
                    var hits=new System.Collections.Generic.List<RaycastResult>();EventSystem.current.RaycastAll(pointer,hits);
                    Assert.AreEqual(button.gameObject,ExecuteEvents.GetEventHandler<IPointerClickHandler>(hits.First().gameObject));
                    var page=Field<ScrollRect>(panel,"_salePage");
                    Assert.Greater(page.content.rect.height,page.viewport.rect.height);
                    page.verticalNormalizedPosition=0;Canvas.ForceUpdateCanvases();yield return null;
                    var back=Field<Button>(panel,"_backButton");
                    rect=(RectTransform)back.transform;
                    pointer.position=RectTransformUtility.WorldToScreenPoint(null,rect.TransformPoint(rect.rect.center));
                    hits.Clear();EventSystem.current.RaycastAll(pointer,hits);
                    Assert.AreEqual(back.gameObject,ExecuteEvents.GetEventHandler<IPointerClickHandler>(hits.First().gameObject));
                }
#endif
            }
            finally{inventory.RestoreFromSaveData(backpack);}
        }

        [UnityTest]
        public IEnumerator TownSellPanel_ShowsEffectiveMixedLotQuoteAndCommitsSameGold()
        {
            const string bread="item_consumable_food_bread", wood="item_material_wood";
            string lang=LocalizationService.Language;
            var path=Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",System.Guid.NewGuid().ToString("N"));
            void IsolateSave(Scene scene,LoadSceneMode mode) =>
                (GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(path);
            var previous=GameBootstrap.Instance;
            if(previous!=null)
            {
                UnityEngine.Object.Destroy(previous.gameObject);
                yield return null;
            }
            SceneManager.sceneLoaded+=IsolateSave;
            try { yield return SceneManager.LoadSceneAsync("TownScene"); }
            finally { SceneManager.sceneLoaded-=IsolateSave; }
            yield return null;
            yield return null;
            var bootstrap=GameBootstrap.Instance;
            var inventory=(InventoryManager)bootstrap.InventoryManager;
            var player=(PlayerManager)bootstrap.PlayerManager;
            var controllers=SceneManager.GetActiveScene().GetRootGameObjects().SelectMany(root=>root.GetComponentsInChildren<NpcShopController>(true));
            var merchant=controllers.First(c=>Field<ShopDataSO>(c,"_shopData")?.Id=="shop_brumdar");
            var panel=Field<SellPanel>(merchant,"_sellPanel");
            var route=Field<NpcShopTransactionFacade>(merchant,"_transactionFacade");
            void Open()=>Assert.That(route.TryOpenSellPanel(),Is.True);
            void Select()
            {
                var rows=panel.GetComponentsInChildren<SellPanelItem>(false);
                Assert.That(rows.Length,Is.EqualTo(3));
                Field<InputField>(rows[0],"_amountInput").text="5";
                Field<InputField>(rows[1],"_amountInput").text="2";
                Field<Button>(rows[2],"_sellButton").onClick.Invoke();
            }
            try
            {
                LocalizationService.SetLanguage("pt-BR");
                player.SetGold(100);
                inventory.Clear();
                Assert.That(inventory.TryAddItem(bread,8).Success,Is.True);
                Assert.That(inventory.SplitSlot(0),Is.True);
                Assert.That(inventory.TryAddPurchasedItem(bread,1,1).Success,Is.True);
                Assert.That(inventory.TryAddItemWithLots(bread,1,new[]{new ItemOriginLot(ItemOriginKind.Invalid,1)}).Success,Is.True);
                Assert.That(inventory.TryAddItem(wood,3).Success,Is.True);
                Open();
                yield return null;
                Select();
                var confirm=Field<Button>(panel,"_confirm");
                var quote=Field<ShopBatchSellQuote>(panel,"_quote");
                Assert.That(quote.Lines.Count,Is.EqualTo(3));
                Assert.That(quote.LimitedAmount,Is.EqualTo(1));
                Assert.That(quote.Lines.Select(l=>l.RemainingAmount).ToArray(),Is.EqualTo(new[]{1,2,2}));
                var summary=Field<Text>(panel,"_summaryValues");
                Assert.That(summary.text,Does.Contain((100+quote.TotalGold)+" moedas"));
                Assert.That(Field<Text>(panel.GetComponentsInChildren<SellPanelItem>()[0],"_amountText").text,Does.Contain("na mochila"));
                Assert.That(player.CurrentGold,Is.EqualTo(100));
                Assert.That(inventory.GetAmount(bread),Is.EqualTo(10));
                panel.Hide();
                Assert.That(inventory.GetAmount(bread),Is.EqualTo(10));
                Open();
                Assert.That(confirm.interactable,Is.False);
                Select();
                player.SetGold(101);
                Assert.That(confirm.interactable,Is.False,"A changed wallet invalidates the preview.");
                confirm.onClick.Invoke();
                Assert.That(inventory.GetAmount(bread),Is.EqualTo(10));
                Select();
                int gold=Field<ShopBatchSellQuote>(panel,"_quote").TotalGold;
                confirm.onClick.Invoke();
                Assert.That(player.CurrentGold,Is.EqualTo(101+gold));
                Assert.That(inventory.Slots.Take(3).Select(s=>s.Amount).ToArray(),Is.EqualTo(new[]{1,2,2}));
                Assert.That(inventory.GetEligibleSlotAmount(0),Is.Zero);
                Assert.That(confirm.interactable,Is.False);
                panel.Hide();
                LocalizationService.SetLanguage("en");
                Open();
                var remaining=panel.GetComponentsInChildren<SellPanelItem>(false);
                Assert.That(Field<Button>(remaining[0],"_sellButton").interactable,Is.False);
                Assert.That(Field<Text>(remaining[0],"_amountText").text,Does.Contain("Protected"));
                Field<InputField>(remaining[1],"_amountInput").text="1";
                Assert.That(Field<Text>(panel,"_summary").text,Does.Contain("Gold after sale"));
                Assert.That(Field<Text>(remaining[1],"_amountText").text,Does.Contain("in backpack"));
            }
            finally
            {
                panel.Hide();
                LocalizationService.SetLanguage(lang);
            }
        }
    }
}
