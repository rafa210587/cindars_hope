using System;
using System.Collections;
using System.IO;
using System.Linq;
using System.Reflection;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Craft;
using CindarsHope.Craft.Data;
using CindarsHope.Inventory;
using CindarsHope.Localization;
using CindarsHope.Save;
using CindarsHope.UI.Crafting;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;
using UnityEngine.UI;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed class WorkshopPlayModeTests
    {
        private static T Field<T>(object obj,string name)=>(T)obj.GetType().GetField(name,BindingFlags.Instance|BindingFlags.NonPublic).GetValue(obj);

        [UnityTest]
        public IEnumerator PhysicalStations_PreviewShortageCraftBatchAndRestoreTimedJob()
        {
            const string wood="item_material_wood", processed="item_material_processed_wood", ore="item_material_iron_ore";
            const string benchRecipe="recipe_workbench_processed_wood",forgeRecipe="recipe_forge_iron_sword";
            string lang=LocalizationService.Language;
            string directory=Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",Guid.NewGuid().ToString("N"));
            void IsolateSave(Scene scene,LoadSceneMode mode)=>(GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(directory);
            // A workshop test starts a fresh farm campaign. A prior town visit can keep its
            // persistent recovery overlay and input blocker alive even after a new scene loads.
            var previous=GameBootstrap.Instance;
            if (previous!=null)
            {
                UnityEngine.Object.Destroy(previous.gameObject);
                yield return null;
            }
            SceneManager.sceneLoaded+=IsolateSave;
            try {yield return SceneManager.LoadSceneAsync("FarmScene");}
            finally {SceneManager.sceneLoaded-=IsolateSave;}
            yield return null;yield return null;
            var boot=GameBootstrap.Instance;
            var inv=(InventoryManager)boot.InventoryManager;
            CraftingRuntime rt=null;
            for (int frame=0;frame<120 && rt==null;frame++)
            {
                rt=CraftingRuntime.ActiveInstances.FirstOrDefault(r=>r.IsInitialized && r.InventoryManager==inv);
                if (rt==null) yield return null;
            }
            Assert.That(rt,Is.Not.Null,"FarmScene must bind its station runtime to the active campaign inventory.");
            var roots=SceneManager.GetActiveScene().GetRootGameObjects();
            var points=roots.SelectMany(o=>o.GetComponentsInChildren<CraftingPoint>(true));
            var bench=points.Single(p=>p.StationInstanceId=="farm_workbench_01");
            var forge=points.Single(p=>p.StationInstanceId=="farm_forge_01");
            CraftingModal modal=null;
            object view=null;
            GameObject canvas=null;
            Button confirm=null,back=null;
            InputField quantity=null;
            void Open(CraftingPoint point,string recipe)
            {
                point.Interact(((Component)boot.PlayerManager).gameObject);
                modal=roots.SelectMany(o=>o.GetComponentsInChildren<CraftingModal>(true)).First(m=>m.IsOpen);
                view=Field<object>(modal,"_view");canvas=Field<GameObject>(view,"_root");
                confirm=Field<Button>(view,"_confirm");back=Field<Button>(view,"_back");
                quantity=Field<InputField>(view,"_field");
                var row=canvas.transform.Find("Backdrop/Workshop/Recipes/Content/"+recipe).GetComponent<Button>();
                row.onClick.Invoke();
            }
            string Value(int i)=>canvas.transform.Find("Backdrop/Workshop/Materials/Content/Material0/Value"+i).GetComponent<Text>().text;
            try
            {
                LocalizationService.SetLanguage("pt-BR");inv.Clear();
                Assert.That(inv.TryAddItem(wood,8).Success,Is.True);
                Assert.That(rt.GetRecipesForStation(WorkshopType.Workbench).Any(r=>r.Id=="recipe_irrigator_charges"));
                Assert.That(rt.GetRecipesForStation(WorkshopType.Workbench).Any(r=>r.Id=="recipe_bomb_fire"),"Locked recipes remain inspectable.");
                Assert.That(rt.WorkshopStations.Count,Is.EqualTo(5));
                Open(bench,benchRecipe);quantity.text="3";
                Assert.That(Field<Text[]>(view,"_facts")[0].text,Does.Contain("×6"));
                Assert.That(new[]{Value(0),Value(1),Value(2),Value(3)},Is.EqualTo(new[]{"8","6","0","2"}));
                back.onClick.Invoke();
                Assert.That(modal.IsOpen,Is.True);
                Assert.That(confirm.gameObject.activeSelf,Is.False);
                modal.Close();
                Assert.That(inv.GetAmount(wood),Is.EqualTo(8));Assert.That(inv.GetAmount(processed),Is.Zero);
                Open(bench,benchRecipe);quantity.text="5";
                Assert.That(confirm.interactable,Is.False);
                Assert.That(Value(2),Is.EqualTo("2"));
                var captures=Environment.GetEnvironmentVariable("CINDARS_SHEET_CAPTURE_DIR");
                var beforeGallery=inv.CaptureSaveData();
                if(!string.IsNullOrEmpty(captures))
                {
                    modal.Close();
                    Assert.That(inv.RemoveItem(wood,8));
                    Assert.That(inv.TryAddItem("item_material_copper_ore",5).Success);
                    Open(bench,"recipe_irrigator_charges");
                    quantity.text="2";
                    Assert.That(confirm.interactable,Is.False);
                    yield return BuyPanelComparisonPlayModeTests.CaptureStore(captures,"oficina-vaalara-falta.png");
                    modal.Close();
                    Assert.That(inv.TryAddItem("item_material_water",2).Success);
                    Open(bench,"recipe_irrigator_charges");
                }
                quantity.text=string.IsNullOrEmpty(captures)?"3":"2";
                Assert.That(confirm.interactable,Is.True,Field<Text>(view,"_product").text+" · "+Field<Text>(view,"_feedback").text);
                if(!string.IsNullOrEmpty(captures))
                {
                    yield return BuyPanelComparisonPlayModeTests.CaptureStore(captures,"oficina-vaalara-desktop.png");
#if UNITY_EDITOR
                    using(new CharacterSheetPlayModeTests.PortraitGameView())
                    {
                        for(int n=0;n<120&&(Screen.width!=412||Screen.height!=840);n++) yield return null;
                        Assert.That(Screen.width,Is.EqualTo(412));
                        yield return BuyPanelComparisonPlayModeTests.CaptureStore(captures,"oficina-vaalara-retrato.png");
                        var rect=(RectTransform)confirm.transform;
                        var evt=new PointerEventData(EventSystem.current){position=RectTransformUtility.WorldToScreenPoint(null,rect.TransformPoint(rect.rect.center))};
                        var hits=new System.Collections.Generic.List<RaycastResult>();EventSystem.current.RaycastAll(evt,hits);
                        Assert.That(ExecuteEvents.GetEventHandler<IPointerClickHandler>(hits.First().gameObject),Is.EqualTo(confirm.gameObject));
                    }
#endif
                    modal.Close();
                    inv.RestoreFromSaveData(beforeGallery);
                    Open(bench,benchRecipe);
                    quantity.text="3";
                }
                Assert.That(inv.TryAddItem(ore,4).Success,Is.True);
                confirm.onClick.Invoke();
                Assert.That(inv.GetAmount(wood),Is.EqualTo(8),"A stale confirmation only reviews the new state.");
                LocalizationService.SetLanguage("en");
                Assert.That(Field<Text>(view,"_confirmLabel").text,Is.EqualTo("Confirm craft"));
                confirm.onClick.Invoke();
                Assert.That(inv.GetAmount(wood),Is.EqualTo(2));Assert.That(inv.GetAmount(processed),Is.EqualTo(6));
                modal.Close();
                Open(forge,forgeRecipe);quantity.text="2";
                Assert.That(confirm.interactable,Is.True,Field<Text>(view,"_feedback").text);
                confirm.onClick.Invoke();
                var before=rt.GetOrCreateStation(forge.StationInstanceId,forge.StationType);
                Assert.That(before.HasActiveJob,Is.True);
                Assert.That(before.Job.OutputAmount,Is.EqualTo(2));
                string result=before.Job.OutputItemId;
                modal.Close();
                var state=rt.CaptureSaveData();rt.LoadFromSaveData(state);
                var restored=rt.GetOrCreateStation(forge.StationInstanceId,forge.StationType);
                Assert.That(restored.HasActiveJob,Is.True);Assert.That(restored.Job.OutputAmount,Is.EqualTo(2));
                Open(forge,forgeRecipe);
                Assert.That(Field<Button>(view,"_jobAction").gameObject.activeSelf,Is.True);
                restored.Update(restored.Job.RemainingSeconds+1);
                yield return null;
                Assert.That(Field<Text>(view,"_jobLabel").text,Is.EqualTo("Collect output"));
                Field<Button>(view,"_jobAction").onClick.Invoke();
                Assert.That(inv.GetAmount(result),Is.EqualTo(2));Assert.That(restored.IsBusy,Is.False);
                var panel=canvas.transform.Find("Backdrop/Workshop");
                panel.Find("Stations/Content/Station_farm_workbench_01").GetComponent<Button>().onClick.Invoke();
                var workbench=Field<CraftingStation>(modal,"_station");
                Assert.That(workbench.StationType,Is.EqualTo(WorkshopType.Workbench));
                var wallet=(CindarsHope.Player.PlayerManager)boot.PlayerManager;
                wallet.AddGold(100);
                int gold=wallet.CurrentGold,woodBefore=inv.GetAmount(wood);
                panel.Find("Stations/Content/UpgradeWorkshop").GetComponent<Button>().onClick.Invoke();
                Assert.That(workbench.StationLevel,Is.EqualTo(2));
                Assert.That(wallet.CurrentGold,Is.EqualTo(gold-25));
                Assert.That(inv.GetAmount(wood),Is.EqualTo(woodBefore-2));
                var fire=rt.GetRecipesForStation(WorkshopType.Workbench).Single(r=>r.Id=="recipe_bomb_fire");
                Assert.That(rt.HasResearch(workbench,fire));
                panel.Find("Recipes/Content/recipe_bomb_fire").GetComponent<Button>().onClick.Invoke();
                Assert.That(Field<Text>(view,"_confirmLabel").text,Does.Contain("20g"));
                confirm.onClick.Invoke();
                Assert.That(rt.HasResearch(workbench,fire),Is.False);
                Assert.That(wallet.CurrentGold,Is.EqualTo(gold-45));
                Assert.That(rt.GetOrCreateStation("farm_sewing_01",WorkshopType.Sewing).StationLevel,Is.EqualTo(2));

            }
            finally
            {
                if(modal!=null && modal.IsOpen)modal.Close();
                LocalizationService.SetLanguage(lang);
            }
        }
    }
}
