using System.Collections.Generic;
using System.Reflection;
using CindarsHope.Core.Data;
using CindarsHope.Craft;
using CindarsHope.Craft.Data;
using CindarsHope.Inventory;
using CindarsHope.Inventory.Data;
using NUnit.Framework;
using UnityEngine;

namespace CindarsHope.Tests.EditMode.Craft
{
    public sealed class PurchasedOriginCraftingTests
    {
        private sealed class Fixture : System.IDisposable
        {
            private readonly GameObject _host;
            private readonly List<Object> _assets = new List<Object>();
            public InventoryManager Inventory { get; }
            public CraftingStation Station { get; }
            public RecipeDataSO Recipe { get; }
            public CraftingRuntime Runtime { get; }
            public RecipeDatabaseSO Recipes { get; }
            public ItemDataSO Output { get; }
            public CindarsHope.Player.StaminaManager BindStamina(int available)
            {
                var stamina=_host.AddComponent<CindarsHope.Player.StaminaManager>();
                stamina.Initialize(100,available);
                Runtime.RebindStaminaManager(stamina);
                return stamina;
            }

            public Fixture(bool instant)
            {
                var input = Item("item_origin_input", 50, 5);
                var output = Output = Item("item_origin_output", 50, 20);
                var database = ScriptableObject.CreateInstance<ItemDatabaseSO>();
                _assets.Add(database);
                typeof(DataRegistrySO<ItemDataSO>).GetField("_items",
                    BindingFlags.Instance | BindingFlags.NonPublic)?.SetValue(database,
                    new[] { input, output });
                typeof(DataRegistrySO<ItemDataSO>).GetField("_indexBuilt",
                    BindingFlags.Instance | BindingFlags.NonPublic)?.SetValue(database, false);
                _host = new GameObject("origin-craft-fixture");
                _host.SetActive(false);
                Inventory = _host.AddComponent<InventoryManager>();
                Inventory.Initialize(database);
                Assert.IsTrue(Inventory.TryAddPurchasedItem(input.Id, 2, 10).Success);
                Recipe = ScriptableObject.CreateInstance<RecipeDataSO>();
                _assets.Add(Recipe);
                Recipe.SetId("recipe_origin_fixture");
                Recipe.RequiredStationType = WorkshopType.Workbench;
                Recipe.OutputItemId = output.Id;
                Recipe.OutputAmount = 1;
                Recipe.CraftTimeSeconds = instant ? 0f : 10f;
                Recipe.Ingredients = new[] { new RecipeIngredient(input.Id, 2) };
                Recipes=ScriptableObject.CreateInstance<RecipeDatabaseSO>();
                _assets.Add(Recipes);
                typeof(DataRegistrySO<RecipeDataSO>).GetField("_items",BindingFlags.NonPublic|BindingFlags.Instance).SetValue(Recipes,new[] { Recipe });
                typeof(DataRegistrySO<RecipeDataSO>).GetMethod("RebuildIndex",BindingFlags.NonPublic|BindingFlags.Instance).Invoke(Recipes,null);
                Runtime=_host.AddComponent<CraftingRuntime>();
                typeof(CraftingRuntime).GetField("_recipeDatabase",BindingFlags.NonPublic|BindingFlags.Instance).SetValue(Runtime,Recipes);
                Runtime.RebindInventoryManager(Inventory);
                Station=Runtime.GetOrCreateStation("station_origin_fixture",WorkshopType.Workbench);
            }

            private ItemDataSO Item(string id, int maxStack, int baseValue)
            {
                var item = ScriptableObject.CreateInstance<ItemDataSO>();
                item.Id = id;
                item.MaxStack = maxStack;
                item.BaseValue = baseValue;
                _assets.Add(item);
                return item;
            }

            public void Dispose()
            {
                Object.DestroyImmediate(_host);
                foreach (var asset in _assets)
                    if (asset != null) Object.DestroyImmediate(asset);
            }
        }

        [Test]
        public void BatchPreview_ReportsUsableShortageAndRejectsChangedInputs()
        {
            using var f=new Fixture(true);
            f.Recipe.OutputAmount=3;
            f.Inventory.TryAddItemWithLots("item_origin_input",2,ItemOriginLot.Invalid(2));
            var shortfall=f.Runtime.PreviewBatch(f.Station,f.Recipe,2);
            Assert.That(shortfall.CanStart,Is.False);
            Assert.That(shortfall.OutputAmount,Is.EqualTo(6));
            Assert.That(shortfall.Materials[0].Available,Is.EqualTo(2));
            Assert.That(shortfall.Materials[0].Missing,Is.EqualTo(2));
            Assert.That(f.Runtime.TryConfirmBatch(shortfall,out _),Is.False);
            f.Inventory.TryAddItem("item_origin_input",2);
            var ready=f.Runtime.PreviewBatch(f.Station,f.Recipe,2);
            Assert.That(ready.CanStart,Is.True,ready.FailureReason);
            f.Inventory.TryAddItem("item_origin_input",1);
            Assert.That(f.Runtime.TryConfirmBatch(ready,out _),Is.False);
            Assert.That(f.Inventory.GetAmount("item_origin_output"),Is.Zero);
            ready=f.Runtime.PreviewBatch(f.Station,f.Recipe,2);
            Assert.That(f.Runtime.TryConfirmBatch(ready,out var reason),Is.True,reason);
            Assert.That(f.Inventory.GetAmount("item_origin_input"),Is.EqualTo(3));
            Assert.That(f.Inventory.GetAmount("item_origin_output"),Is.EqualTo(6));
            Assert.That(f.Runtime.TryConfirmBatch(ready,out _),Is.False);
            Assert.That(f.Inventory.TryPrepareRemoval("item_origin_output",6,out var output),Is.True);
            var lots=output.CopyLots();
            Assert.That(lots[0].Kind,Is.EqualTo(ItemOriginKind.Earned));
            Assert.That(lots[0].Quantity,Is.EqualTo(3));
            Assert.That(lots[1].Kind,Is.EqualTo(ItemOriginKind.RestrictedDerived));
        }

        [Test]
        public void TimedBatch_RoundTripsTwoDistinctWeaponsAndDurabilityForEach()
        {
            using var f=new Fixture(false);
            f.Output.MaxStack=1;
            Assert.That(f.Inventory.TryAddItem("item_origin_input",2).Success,Is.True);
            var preview=f.Runtime.PreviewBatch(f.Station,f.Recipe,2);
            Assert.That(preview.DurationSeconds,Is.EqualTo(20));
            Assert.That(preview.OutputAmount,Is.EqualTo(2));
            Assert.That(f.Station.TryStartCraft(f.Recipe,f.Inventory,out var reason,
                reserveOutputInstanceId:id=>id+"#crafted-8",resolveBaseDurability:id=>40,quantity:2),Is.True,reason);
            f.Station.Update(4);
            var state=JsonUtility.FromJson<CraftingRuntimeSaveData>(JsonUtility.ToJson(f.Runtime.CaptureSaveData()));
            f.Runtime.LoadFromSaveData(state,true);
            Assert.That(f.Station.Job.RemainingSeconds,Is.EqualTo(16));
            Assert.That(f.Station.Job.OutputAmount,Is.EqualTo(2));
            f.Station.Update(16);
            var durability=new Dictionary<string,int>();
            Assert.That(f.Station.TryCollectOutput(f.Inventory,out reason,(id,value)=>durability.Add(id,value)),Is.True,reason);
            Assert.That(durability.Count,Is.EqualTo(2));
            Assert.That(f.Inventory.TryGetSlot(0,out var first),Is.True);
            Assert.That(f.Inventory.TryGetSlot(1,out var second),Is.True);
            Assert.That(first.ItemInstanceId,Is.Not.EqualTo(second.ItemInstanceId));
            Assert.That(durability[first.ItemInstanceId],Is.EqualTo(40));
            Assert.That(durability[second.ItemInstanceId],Is.EqualTo(40));
            Assert.That(f.Runtime.TryCollect(f.Station,out _),Is.False);
        }

        [Test]
        public void BatchSpendsVigorOnlyWhenAccepted_InstantOutputUsesSpaceFreedByMaterials()
        {
            using var f=new Fixture(true);
            var stamina=f.BindStamina(5);
            f.Recipe.StaminaCost=3;
            f.Recipe.OutputAmount=2;
            f.Recipe.Ingredients=new[] {new RecipeIngredient("item_origin_input",50)};
            f.Inventory.Clear(false);
            Assert.That(f.Inventory.TryAddItem("item_origin_input",2000).Success,Is.True);
            var insufficient=f.Runtime.PreviewBatch(f.Station,f.Recipe,2);
            Assert.That(insufficient.StaminaCost,Is.EqualTo(6));
            Assert.That(insufficient.CanStart,Is.False);
            Assert.That(f.Runtime.TryConfirmBatch(insufficient,out _),Is.False);
            Assert.That(stamina.CurrentStamina,Is.EqualTo(5));
            Assert.That(f.Inventory.GetAmount("item_origin_input"),Is.EqualTo(2000));
            stamina.AddStamina(1);
            var ready=f.Runtime.PreviewBatch(f.Station,f.Recipe,2);
            Assert.That(f.Runtime.TryConfirmBatch(ready,out var reason),Is.True,reason);
            Assert.That(stamina.CurrentStamina,Is.Zero);
            Assert.That(f.Inventory.GetAmount("item_origin_input"),Is.EqualTo(1900));
            Assert.That(f.Inventory.GetAmount("item_origin_output"),Is.EqualTo(4));
        }

        [Test]
        public void TimedBatch_CancellationAfterRestoreRefundsExactLots()
        {
            using var f=new Fixture(false);
            f.Inventory.TryAddItem("item_origin_input",2);
            var initial=f.Runtime.PreviewBatch(f.Station,f.Recipe,2);
            Assert.That(f.Runtime.TryConfirmBatch(initial,out var reason),Is.True,reason);
            var state=JsonUtility.FromJson<CraftingRuntimeSaveData>(JsonUtility.ToJson(f.Runtime.CaptureSaveData()));
            f.Runtime.LoadFromSaveData(state,true);
            Assert.That(f.Runtime.PreviewBatch(f.Station,f.Recipe,1).CanStart,Is.False);
            Assert.That(f.Runtime.TryCancel(f.Station,out reason),Is.True,reason);
            Assert.That(f.Inventory.TryPrepareRemoval("item_origin_input",4,out var materials),Is.True);
            var lots=materials.CopyLots();
            Assert.That(lots[0].Kind,Is.EqualTo(ItemOriginKind.Earned));
            Assert.That(lots[1].UnitPaidBasisGold,Is.EqualTo(5));
            Assert.That(lots[1].Quantity,Is.EqualTo(2));
        }

        [Test]
        public void InstantCraftPurchasedInput_ProducesRestrictedOutput()
        {
            using (var fixture = new Fixture(true))
            {
                Assert.IsTrue(fixture.Station.TryStartCraft(fixture.Recipe,
                    fixture.Inventory, out var reason), reason);
                Assert.AreEqual(0, fixture.Inventory.GetAmount("item_origin_input"));
                Assert.IsTrue(fixture.Inventory.TryPrepareRemoval("item_origin_output", 1,
                    out var selected));
                Assert.AreEqual(ItemOriginKind.RestrictedDerived, selected.CopyLots()[0].Kind);
                Assert.AreEqual(8, selected.CopyLots()[0].UnitResaleCapGold);
            }
        }

        [Test]
        public void TimedCraftCancel_ReturnsPurchasedLotsAfterJobSave()
        {
            using (var fixture = new Fixture(false))
            {
                Assert.IsTrue(fixture.Station.TryStartCraft(fixture.Recipe,
                    fixture.Inventory, out var reason), reason);
                var saved = fixture.Station.CaptureSaveData();
                Assert.AreEqual(1, saved.Job.OriginSchemaVersion);
                Assert.AreEqual(2, ItemOriginLot.FromSaveData(
                    saved.Job.IngredientsConsumed[0].OriginLots, 2)[0].Quantity);
                Assert.IsTrue(fixture.Station.TryCancelJob(fixture.Inventory,
                    out reason), reason);
                Assert.IsTrue(fixture.Inventory.TryPrepareRemoval("item_origin_input", 2,
                    out var selected));
                Assert.AreEqual(ItemOriginKind.Purchased, selected.CopyLots()[0].Kind);
                Assert.AreEqual(4, selected.CopyLots()[0].UnitResaleCapGold);
            }
        }
    }
}
