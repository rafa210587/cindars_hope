using System;
using System.Collections;
using System.IO;
using System.Reflection;
using System.Text.RegularExpressions;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Inventory;
using CindarsHope.Localization;
using CindarsHope.Save;
using CindarsHope.UI;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public class InventoryRedesignPlayModeTests
    {
        [UnityTest]
        public IEnumerator FarmInventory_ReviewsExactSlot_CancelsRejectsStaleAndConfirmsOnce()
        {
            if (Application.isBatchMode && GameBootstrap.Instance == null)
                LogAssert.Expect(LogType.Error, new Regex(
                    "^\\[DeathSystemBootstrap\\] GameBootstrap/PlayerManager/CorpseRecoveryManager nao ficaram prontos"));
            string directory = Path.Combine(Application.temporaryCachePath, "town-interior-save-tests", Guid.NewGuid().ToString("N"));
            void IsolateSave(Scene scene, LoadSceneMode mode)
            {
                if (scene.name == "FarmScene")
                    (GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(directory);
            }
            SceneManager.sceneLoaded += IsolateSave;
            try { yield return SceneManager.LoadSceneAsync("FarmScene", LoadSceneMode.Single); }
            finally { SceneManager.sceneLoaded -= IsolateSave; }
            yield return null;

            var inventory = (InventoryManager)GameBootstrap.Instance.InventoryManager;
            const string crop = "item_crop_carrot_silver";
            var original=inventory.CaptureSaveData();
            inventory.Clear();
            inventory.AddItem(crop, 8);
            Assert.That(inventory.SplitSlot(0), Is.True);
            inventory.AddItem("item_seed_carrot", 1);
            inventory.AddItem("item_material_wood", 5);
            GameEventBus.Publish(new InventoryPanelOpenedEvent());
            var panel = (InventoryPanelController)typeof(InventoryPanelController).GetField("_instance",
                BindingFlags.Static | BindingFlags.NonPublic).GetValue(null);
            Assert.That(panel, Is.Not.Null);
            Assert.That(Field("_isOpen").GetValue(panel), Is.True);

            var bar=GameBootstrap.Instance.SaveManager.HotbarState;
            var originalBar=bar.CaptureSaveData();
            string language = LocalizationService.Language;
            try
            {
                LocalizationService.SetLanguage("pt-BR");
                Assert.That(inventory.TryGetItemData(crop, out var data), Is.True);
                var pt = InventoryItemPresentation.Name(data, false);
                Assert.That(pt, Does.Contain("Cenoura"));
                Assert.That(InventoryItemPresentation.Icon(data), Is.Not.Null);
                var captureDir = Environment.GetEnvironmentVariable("CINDARS_BAG_CAPTURE_DIR");
                if (!string.IsNullOrEmpty(captureDir))
                {
                    var testStacks=inventory.CaptureSaveData();
                    inventory.Clear();
                    foreach(var pile in new[]{("item_seed_wheat",8),(crop,3),("item_material_wood",12),("item_material_stone",2),("item_consumable_food_bread",1)})
                        Assert.That(inventory.TryAddItem(pile.Item1,pile.Item2).Success,Is.True,pile.Item1);
                    Assert.That(inventory.SplitSlot(0),Is.True);
                    Field("_selectedSlotIndex").SetValue(panel,0);
                    yield return Capture(captureDir, "mochila-pt.png");
                    var demoBag=inventory.CaptureSaveData();
                    Assert.That(inventory.TryAddItem("item_weapon_staff_apprentice",1).Success,Is.True);
                    var gear=CindarsHope.Equipment.EquipmentManager.Instance;
                    var demoEquipment=gear.CaptureSaveData();
                    gear.UnequipAll(false);
                    gear.EquipItem(CindarsHope.Foundation.EquipmentSlot.RightHand,"item_weapon_sword_iron");
                    Field("_gearTab").SetValue(panel,true);
                    yield return Capture(captureDir,"mochila-equipamento.png");
                    int cards=(int)typeof(InventoryPanelController).GetProperty("LastGearCardCount",BindingFlags.Instance|BindingFlags.NonPublic).GetValue(panel);
                    Assert.That(cards,Is.EqualTo(3),"Equipped sword in both hand choices and available apprentice staff");
                    Assert.That(gear.GetEquippedItem(CindarsHope.Foundation.EquipmentSlot.RightHand),Is.EqualTo("item_weapon_sword_iron"));
                    var choices=(System.Collections.IEnumerable)Field("_gearChoices").GetValue(panel);
                    bool sawStaff=false;
                    foreach(var choice in choices)
                        if(choice.ToString().Contains("item_weapon_staff_apprentice") && choice.ToString().Contains("Cajado"))sawStaff=true;
                    Assert.That(sawStaff,Is.True,"The comparison selector must contain the localized apprentice staff");
                    Field("_gearTab").SetValue(panel,false);
                    gear.RestoreFromSaveData(demoEquipment);
                    inventory.RestoreFromSaveData(demoBag);
                    var bind=typeof(InventoryPanelController).GetMethod("BindQuickbarSlot",BindingFlags.Instance|BindingFlags.NonPublic);
                    Assert.That(bind.Invoke(panel,new object[]{2}),Is.EqualTo(true));
                    Assert.That(bar.CaptureSaveData().SlotItemIds[2],Is.EqualTo("item_seed_wheat"));
                    Field("_message").SetValue(panel,string.Empty);
                    Field("_selectedSlotIndex").SetValue(panel,5);
                    Invoke(panel,"ReviewDiscard");
                    Assert.That(Field("_discardRemaining").GetValue(panel),Is.EqualTo(4));
                    Invoke(panel,"ConfirmDiscard");
                    LocalizationService.SetLanguage("en");
                    Field("_selectedSlotIndex").SetValue(panel,0);
                    Invoke(panel,"ReviewDiscard");
                    Assert.That(Field("_discardAmount").GetValue(panel),Is.EqualTo(4));
                    Assert.That(Field("_discardRemaining").GetValue(panel),Is.EqualTo(0));
#if UNITY_EDITOR
                    using(new CharacterSheetPlayModeTests.PortraitGameView())
                    {
                        for(int frame=0;frame<100 && Screen.width!=412;frame++)yield return null;
                        yield return Capture(captureDir,"discard-en.png");
                    }
#else
                    yield return Capture(captureDir,"discard-en.png");
#endif
                    Invoke(panel,"CloseOrBack");
                    LocalizationService.SetLanguage("pt-BR");
                    inventory.RestoreFromSaveData(testStacks);
                }

                Field("_selectedSlotIndex").SetValue(panel, 1);
                Invoke(panel, "ReviewDiscard");
                Assert.That(Field("_discardSlot").GetValue(panel), Is.EqualTo(1));
                Assert.That(Field("_discardAmount").GetValue(panel), Is.EqualTo(4));
                Assert.That(Field("_discardFocused").GetValue(panel), Is.False);
                Invoke(panel, "CloseOrBack");
                Assert.That(inventory.GetAmount(crop), Is.EqualTo(8));

                Invoke(panel, "ReviewDiscard");
                Assert.That(inventory.TryMoveOrMergeSlot(1, 5, out _), Is.True);
                Invoke(panel, "ConfirmDiscard");
                Assert.That(inventory.GetAmount(crop), Is.EqualTo(8));

                Field("_selectedSlotIndex").SetValue(panel, 5);
                LocalizationService.SetLanguage("en");
                Invoke(panel, "ReviewDiscard");
                Assert.That(InventoryItemPresentation.Name(data, true), Does.Contain("Carrot"));
                Invoke(panel, "ConfirmDiscard");
                Invoke(panel, "ConfirmDiscard");
                Assert.That(inventory.GetAmount(crop), Is.EqualTo(4));
                Assert.That(inventory.TryGetSlot(0, out var retained), Is.True);
                Assert.That(retained.Amount, Is.EqualTo(4));
                Assert.That(inventory.TryGetSlot(5, out var discarded), Is.True);
                Assert.That(discarded.IsEmpty, Is.True);
            }
            finally
            {
                Invoke(panel, "ClosePanel");
                inventory.RestoreFromSaveData(original);
                bar.RestoreFromSaveData(originalBar);
                LocalizationService.SetLanguage(language);
            }
        }

        private static FieldInfo Field(string name) => typeof(InventoryPanelController).GetField(name,
            BindingFlags.Instance | BindingFlags.NonPublic);
        private static void Invoke(InventoryPanelController panel, string name) => typeof(InventoryPanelController)
            .GetMethod(name, BindingFlags.Instance | BindingFlags.NonPublic).Invoke(panel, null);

        private static IEnumerator Capture(string directory, string filename)
        {
            yield return new WaitForSecondsRealtime(.3f);
            yield return new WaitForEndOfFrame();
            var image = ScreenCapture.CaptureScreenshotAsTexture();
            Assert.That(image, Is.Not.Null);
            try
            {
                Directory.CreateDirectory(directory);
                File.WriteAllBytes(Path.Combine(directory, filename), image.EncodeToPNG());
            }
            finally { UnityEngine.Object.Destroy(image); }
        }
    }
}
