using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using CindarsHope.Core;
using CindarsHope.Core.Data;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Inventory.Data;
using NUnit.Framework;
using UnityEngine;

namespace CindarsHope.Tests.EditMode.Inventory
{
    public sealed class HouseChestTransferTests
    {
        private InventoryManager _inventory;
        private GameObject _host;
        private ItemDatabaseSO _catalog;
        private ItemDataSO[] _items;

        [SetUp]
        public void SetUp()
        {
            _items = new ItemDataSO[26];
            for (int i=0; i<_items.Length; i++)
            {
                var item = ScriptableObject.CreateInstance<ItemDataSO>();
                item.Id = "chest_item_" + i;
                item.MaxStack = i == 1 ? 1 : 10;
                item.IsEquippable = i == 1;
                _items[i] = item;
            }
            _catalog = ScriptableObject.CreateInstance<ItemDatabaseSO>();
            var registry = typeof(DataRegistrySO<ItemDataSO>);
            registry.GetField("_items", BindingFlags.Instance|BindingFlags.NonPublic).SetValue(_catalog,_items);
            registry.GetMethod("RebuildIndex", BindingFlags.Instance|BindingFlags.NonPublic).Invoke(_catalog,null);
            _host = new GameObject("house-chest-domain");
            _inventory = _host.AddComponent<InventoryManager>();
            _inventory.Initialize(_catalog);
        }

        [TearDown]
        public void TearDown()
        {
            Object.DestroyImmediate(_host);
            Object.DestroyImmediate(_catalog);
            foreach(var item in _items) Object.DestroyImmediate(item);
        }

        private string Id(int i) => _items[i].Id;
        private static Dictionary<int,int> At(int slot, int amount) => new Dictionary<int,int> { [slot]=amount };
        private ChestTransferPreview Preview(Dictionary<int,int> deposits, Dictionary<int,int> withdrawals)
        {
            Assert.That(_inventory.TryPreviewChestTransfer(deposits,withdrawals,out var preview,out var reason),Is.True,reason.ToString());
            return preview;
        }

        [Test]
        public void BidirectionalPartialStacks_KeepProvenanceAndNotifyOnlyAfterBothSidesChange()
        {
            Assert.That(_inventory.TryAddPurchasedItem(Id(0),10,70).Success,Is.True);
            Assert.That(_inventory.TryAddItem(Id(0),6).Success,Is.True);
            Assert.That(_inventory.TryConfirmChestTransfer(Preview(At(0,4),null)),Is.True);
            var preview=Preview(At(1,5),At(0,2));
            Assert.That(preview.Deposited,Is.EqualTo(5));
            Assert.That(preview.Withdrawn,Is.EqualTo(2));
            Assert.That(preview.BackpackAmountAfter(Id(0)),Is.EqualTo(9));
            Assert.That(preview.ChestAmountAfter(Id(0)),Is.EqualTo(7));
            Assert.That(_inventory.GetAmount(Id(0)),Is.EqualTo(12));
            int published=0;
            using (GameEventBus.Subscribe<InventoryChangedEvent>(e =>
            {
                published++;
                Assert.That(_inventory.GetAmount(Id(0)),Is.EqualTo(9));
                Assert.That(_inventory.TryGetHouseChestSlot(0,out var slot),Is.True);
                Assert.That(slot.Amount,Is.EqualTo(7));
            }))
                Assert.That(_inventory.TryConfirmChestTransfer(preview),Is.True);
            Assert.That(published,Is.EqualTo(1));
            Assert.That(_inventory.TryConfirmChestTransfer(preview),Is.False);
            _inventory.TryGetHouseChestSlot(0,out var chest);
            Assert.That(chest.OriginLots[0].Kind,Is.EqualTo(ItemOriginKind.Purchased));
            Assert.That(chest.OriginLots[0].Quantity,Is.EqualTo(2));
            Assert.That(chest.OriginLots[0].UnitPaidBasisGold,Is.EqualTo(7));
            Assert.That(chest.OriginLots[1].Kind,Is.EqualTo(ItemOriginKind.Earned));
            Assert.That(chest.OriginLots[1].Quantity,Is.EqualTo(5));
        }

        [Test]
        public void FullBackpack_AllowsSimultaneousExchangeAndRejectsStalePlans()
        {
            _inventory.TryAddItem(Id(2),1);
            Assert.That(_inventory.TryConfirmChestTransfer(Preview(At(0,1),null)),Is.True);
            Assert.That(_inventory.TryAddItem(Id(0),400).Success,Is.True);
            Assert.That(_inventory.TryPreviewChestTransfer(null,At(0,1),out _,out var reason),Is.False);
            Assert.That(reason,Is.EqualTo(ChestTransferFailure.BackpackFull));
            var swap=Preview(At(5,10),At(0,1));
            _inventory.RemoveItem(Id(0),1);
            Assert.That(_inventory.TryConfirmChestTransfer(swap),Is.False);
            Assert.That(_inventory.GetAmount(Id(2)),Is.Zero);
            Assert.That(_inventory.TryConfirmChestTransfer(Preview(At(5,10),At(0,1))),Is.True);
            Assert.That(_inventory.GetAmount(Id(2)),Is.EqualTo(1));
        }

        [Test]
        public void CapacityCountsDistinctTypes_NotStacks_AndUsesTheFinalState()
        {
            var all = new Dictionary<int,int>();
            for (int i=0;i<24;i++)
            {
                Assert.That(_inventory.TryAddItem(Id(i),1).Success,Is.True);
                all.Add(i,1);
            }
            Assert.That(_inventory.TryConfirmChestTransfer(Preview(all,null)),Is.True);
            Assert.That(_inventory.TryAddItem(Id(0),20).Success,Is.True);
            Assert.That(_inventory.TryConfirmChestTransfer(Preview(new Dictionary<int,int>{{0,10},{1,10}},null)),Is.True);
            Assert.That(_inventory.HouseChestTypeCount,Is.EqualTo(24));
            Assert.That(_inventory.HouseChestCapacity,Is.GreaterThan(24));
            Assert.That(_inventory.TryAddItem(Id(24),1).Success,Is.True);
            Assert.That(_inventory.TryPreviewChestTransfer(At(0,1),null,out _,out var reason),Is.False);
            Assert.That(reason,Is.EqualTo(ChestTransferFailure.ChestFull));
            Assert.That(_inventory.TryConfirmChestTransfer(Preview(At(0,1),At(1,1))),Is.True);
            Assert.That(_inventory.HouseChestTypeCount,Is.EqualTo(24));
        }

        private sealed class StarterSource : IStartingItemsSource
        {
            public IReadOnlyList<StartingItem> StartingItems { get; set; }
        }

        [Test]
        public void BagLossAndStarterRepair_DoNotEraseOrDuplicateStoredItems()
        {
            Assert.That(_inventory.TryAddItem(Id(1),1).Success,Is.True);
            Assert.That(_inventory.TryConfirmChestTransfer(Preview(At(0,1),null)),Is.True);
            _inventory.Clear(false); // The cave loss policy clears the carried bag.
            _inventory.EnsureStarterItemsPresent(new StarterSource {
                StartingItems = new[] { new StartingItem { Item=_items[1], Amount=1 } }
            },_catalog,"RepairMissingItems");
            Assert.That(_inventory.GetAmount(Id(1)),Is.Zero);
            Assert.That(_inventory.TryGetHouseChestSlot(0,out var stored),Is.True);
            Assert.That(stored.Amount,Is.EqualTo(1));
        }

        [Test]
        public void CorruptSaveWithSameInstanceInBothContainersIsRejectedBeforeMutation()
        {
            Assert.That(_inventory.TryAddItem(Id(1),1).Success,Is.True);
            var before=_inventory.CaptureSaveData();
            before.HouseChestSlots.Add(before.Slots[0]);
            Assert.That(_inventory.TryValidateRestoreFromSaveData(before,true,out _),Is.False);
            Assert.That(_inventory.HouseChestCapacity,Is.Zero);
            Assert.That(_inventory.GetAmount(Id(1)),Is.EqualTo(1));
        }

        [Test]
        public void SaveRoundTrip_PreservesInstanceAndInvalidOrigin_OlderSaveStartsEmpty()
        {
            Assert.That(_inventory.TryAddItem(Id(1),1).Success,Is.True);
            _inventory.TryGetSlot(0,out var sword);
            string instance = sword.ItemInstanceId;
            _inventory.MarkSlotEquipped(0,EquipmentSlot.RightHand);
            Assert.That(_inventory.TryPreviewChestTransfer(At(0,1),null,out _,out var reason),Is.False);
            Assert.That(reason,Is.EqualTo(ChestTransferFailure.ProtectedItem));
            _inventory.ClearEquippedBinding(EquipmentSlot.RightHand,Id(1));
            _inventory.TryAddItemWithLots(Id(0),2,ItemOriginLot.Invalid(2));
            Assert.That(_inventory.TryConfirmChestTransfer(Preview(new Dictionary<int,int>{{0,1},{1,1}},null)),Is.True);
            var before=_inventory.CaptureSaveData();
            _inventory.RestoreFromSaveData(JsonUtility.FromJson<InventorySaveData>(JsonUtility.ToJson(before)));
            Assert.That(_inventory.TryGetHouseChestSlot(0,out var stored),Is.True);
            Assert.That(stored.ItemInstanceId,Is.EqualTo(instance));
            Assert.That(_inventory.TryAddItemInstance(Id(1),instance).Success,Is.False);
            Assert.That(_inventory.TryGetHouseChestSlot(1,out stored),Is.True);
            Assert.That(stored.OriginLots.Single().Kind,Is.EqualTo(ItemOriginKind.Invalid));
            Assert.That(_inventory.TryConfirmChestTransfer(Preview(null,At(0,1))),Is.True);
            Assert.That(_inventory.Slots.Any(s => s.ItemInstanceId == instance),Is.True);
            before.HouseChestSlots=null;
            _inventory.RestoreFromSaveData(before);
            Assert.That(_inventory.HouseChestCapacity,Is.Zero);
        }
    }
}
