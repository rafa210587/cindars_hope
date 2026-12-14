using System;
using System.Collections;
using System.IO;
using System.Linq;
using System.Reflection;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Localization;
using CindarsHope.Save;
using CindarsHope.World;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;
using UnityEngine.UI;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed class HouseChestPlayModeTests
    {
        private static T Field<T>(object obj,string name)=>(T)obj.GetType().GetField(name,BindingFlags.NonPublic|BindingFlags.Instance).GetValue(obj);

        [UnityTest]
        public IEnumerator FarmhouseChest_DepositWithdrawReviewCancelConfirmAcrossPhysicalSlots()
        {
            const string bread="item_consumable_food_bread", wood="item_material_wood", sword="item_weapon_sword_steel";
            string lang=LocalizationService.Language;
            string directory=Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",Guid.NewGuid().ToString("N"));
            void IsolateSave(Scene scene,LoadSceneMode mode)=>(GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(directory);
            var previous=GameBootstrap.Instance;
            if(previous!=null)
            {
                UnityEngine.Object.Destroy(previous.gameObject);
                yield return null;
            }
            SceneManager.sceneLoaded+=IsolateSave;
            try {yield return SceneManager.LoadSceneAsync("FarmScene");}
            finally {SceneManager.sceneLoaded-=IsolateSave;}
            yield return null;
            yield return null;
            var boot=GameBootstrap.Instance;
            var inv=(InventoryManager)boot.InventoryManager;
            var chest=SceneManager.GetActiveScene().GetRootGameObjects().SelectMany(r=>r.GetComponentsInChildren<FarmHouseChestInteractable>(true)).Single();
            var player=((Component)boot.PlayerManager).gameObject;
            object view=null;
            GameObject canvas=null;
            void Open()
            {
                Assert.That(chest.CanInteract(player),Is.True);
                chest.Interact(player);
                Assert.That(boot.ModalManager.CurrentModal,Is.EqualTo(ModalType.HouseChest));
                view=Field<object>(chest,"_view");
                canvas=Field<GameObject>(view,"_root");
            }
            InputField Quantity(string pane,int index)=>canvas.transform.Find("Backdrop/FarmhouseChest/"+pane+"/Content/Slot"+index+"/Quantity").GetComponent<InputField>();
            void SelectBoth() { Quantity("Backpack",1).text="3"; Quantity("Chest",0).text="2"; }
            try
            {
                LocalizationService.SetLanguage("pt-BR");
                inv.Clear();
                Assert.That(inv.TryAddItem(bread,8).Success,Is.True);
                Assert.That(inv.SplitSlot(0),Is.True);
                Assert.That(inv.TryAddItem(wood,6).Success,Is.True);
                Assert.That(inv.TryAddItem(sword,1).Success,Is.True);
                Assert.That(inv.MarkSlotEquipped(3,EquipmentSlot.RightHand),Is.True);
                Open();
                Assert.That(canvas.transform.Find("Backdrop/FarmhouseChest/Chest/Content/Empty"),Is.Not.Null);
                Assert.That(Quantity("Backpack",3).interactable,Is.False);
                var confirm=Field<Button>(view,"_confirm");
                var close=Field<Button>(view,"_close");
                Assert.That(confirm.interactable,Is.False);
                Quantity("Backpack",2).text="4";
                confirm.onClick.Invoke();
                Assert.That(inv.TryGetHouseChestSlot(0,out var stored),Is.True);
                Assert.That(stored.Amount,Is.EqualTo(4));
                SelectBoth();
                Assert.That(inv.GetAmount(bread),Is.EqualTo(8));
                close.onClick.Invoke();
                Assert.That(boot.ModalManager.CurrentModal,Is.EqualTo(ModalType.None));
                Open(); Assert.That(confirm.interactable,Is.False);
                Assert.That(inv.GetAmount(bread),Is.EqualTo(8));
                SelectBoth();
                Assert.That(inv.TryAddItem(wood,1).Success,Is.True);
                confirm.onClick.Invoke();
                Assert.That(confirm.interactable,Is.False);
                Assert.That(inv.GetAmount(bread),Is.EqualTo(8));
                SelectBoth();
                Assert.That(confirm.interactable,Is.True);
                Assert.That(Field<Text>(view,"_bagAfter").text,Does.Contain("Mochila").And.Contain("8 → 5"));
                Assert.That(Field<Text>(view,"_chestAfter").text,Does.Contain("Baú").And.Contain("4 → 2"));
                var captures=Environment.GetEnvironmentVariable("CINDARS_SHEET_CAPTURE_DIR");
                if(!string.IsNullOrEmpty(captures))
                {
                    close.onClick.Invoke();
                    var originalBag=inv.CaptureSaveData();
                    var showcase=new InventorySaveData{Capacity=40,OriginSchemaVersion=1};
                    InventorySlotSaveData Stack(int index,string id,int amount)=>new InventorySlotSaveData{
                        SlotIndex=index, ItemId=id, Amount=amount,
                        OriginLots=new System.Collections.Generic.List<CindarsHope.Foundation.ItemOriginLotSaveData>{new ItemOriginLot(ItemOriginKind.Earned,amount).ToSaveData()}};
                    showcase.Slots.Add(Stack(0,"item_material_leather",6));showcase.Slots.Add(Stack(1,"item_material_leather",10));
                    showcase.Slots.Add(Stack(2,"item_seed_wheat",4));showcase.Slots.Add(Stack(3,"item_seed_carrot",2));
                    showcase.Slots.Add(Stack(4,"fertilizer_simple",1));showcase.Slots.Add(Stack(5,"item_animal_feed",5));
                    showcase.HouseChestSlots.Add(Stack(0,"item_material_iron_ore",7));showcase.HouseChestSlots.Add(Stack(1,"item_material_iron_ore",5));
                    showcase.HouseChestSlots.Add(Stack(2,"item_seed_wheat",4));
                    inv.RestoreFromSaveData(showcase);Open();
                    Quantity("Backpack",0).text="3";Quantity("Backpack",1).text="2";Quantity("Chest",1).text="2";
                    Assert.That(Field<Text>(view,"_bagAfter").text,Does.Contain("16 → 11"));
                    var hero=CindarsHope.Player.PlayerController.ActiveInstance;
                    if(hero!=null){hero.transform.position=chest.transform.position+Vector3.down*.6f;Physics2D.SyncTransforms();}
                    yield return BuyPanelComparisonPlayModeTests.CaptureStore(captures,"bau-vaalara-desktop.png");
#if UNITY_EDITOR
                    using(new CharacterSheetPlayModeTests.PortraitGameView())
                    {
                        for(int n=0;n<120 && (Screen.width!=412||Screen.height!=840);n++) yield return null;
                        Assert.That(Screen.width,Is.EqualTo(412));
                        yield return BuyPanelComparisonPlayModeTests.CaptureStore(captures,"bau-vaalara-retrato.png");
                        var rect=(RectTransform)confirm.transform;
                        var pointer=new PointerEventData(EventSystem.current){position=RectTransformUtility.WorldToScreenPoint(null,rect.TransformPoint(rect.rect.center))};
                        var hits=new System.Collections.Generic.List<RaycastResult>();
                        EventSystem.current.RaycastAll(pointer,hits);
                        Assert.That(ExecuteEvents.GetEventHandler<IPointerClickHandler>(hits.First().gameObject),Is.EqualTo(confirm.gameObject));
                    }
#endif
                    close.onClick.Invoke();inv.RestoreFromSaveData(originalBag);Open();SelectBoth();
                }
                LocalizationService.SetLanguage("en");
                Assert.That(Field<Text>(view,"_bagAfter").text,Does.Contain("Backpack").And.Contain("8 → 5"));
                confirm.onClick.Invoke();
                Assert.That(inv.GetAmount(bread),Is.EqualTo(5));
                Assert.That(inv.Slots[0].Amount,Is.EqualTo(4));
                Assert.That(inv.Slots[1].Amount,Is.EqualTo(1));
                Assert.That(inv.GetAmount(wood),Is.EqualTo(5));
                Assert.That(inv.TryGetHouseChestSlot(0,out stored),Is.True);
                Assert.That(stored.Amount,Is.EqualTo(2));
                Assert.That(inv.TryGetHouseChestSlot(1,out stored),Is.True);
                Assert.That(stored.ItemId,Is.EqualTo(bread));
                Assert.That(stored.Amount,Is.EqualTo(3));
                Assert.That(confirm.interactable,Is.False);
            }
            finally
            {
                if(canvas!=null && canvas.activeInHierarchy) Field<Button>(view,"_close").onClick.Invoke();
                LocalizationService.SetLanguage(lang);
            }
        }
    }
}
