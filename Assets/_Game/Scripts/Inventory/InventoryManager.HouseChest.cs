using System;
using System.Collections.Generic;

namespace CindarsHope.Inventory
{
    public enum ChestTransferFailure { None, EmptySelection, InvalidSelection, ProtectedItem, BackpackFull, ChestFull }

    public sealed class ChestTransferPreview
    {
        internal InventoryManager Owner { get; }
        internal long Revision { get; }
        internal long ChestRevision { get; }
        internal List<InventorySlot> BagBefore, ChestBefore, BagAfter, ChestAfter;
        internal IReadOnlyDictionary<int,int> Deposits, Withdrawals;
        internal ChestTransferPreview(InventoryManager owner, List<InventorySlot> bag, List<InventorySlot> chest,
            List<InventorySlot> bagAfter, List<InventorySlot> chestAfter, Dictionary<int,int> deposits, Dictionary<int,int> withdrawals,
            int deposited, int withdrawn)
        {
            Owner = owner;
            Revision = owner.Revision;
            ChestRevision = owner.HouseChestRevision;
            BagBefore = bag;
            ChestBefore = chest;
            BagAfter = bagAfter;
            ChestAfter = chestAfter;
            Deposits = deposits;
            Withdrawals = withdrawals;
            Deposited = deposited;
            Withdrawn = withdrawn;
            BackpackOccupiedAfter = bagAfter.FindAll(s => !s.IsEmpty).Count;
            ChestOccupiedAfter = chestAfter.FindAll(s => !s.IsEmpty).Count;
            ChestTypesAfter = CountTypes(chestAfter);
        }

        public int Deposited { get; }
        public int Withdrawn { get; }
        public int BackpackOccupiedAfter { get; }
        public int ChestOccupiedAfter { get; }
        public int ChestTypesAfter { get; }
        public string BackpackSlotItemAfter(int index) => index >= 0 && index < BagAfter.Count ? BagAfter[index].ItemId : string.Empty;
        public string ChestSlotItemAfter(int index) => index >= 0 && index < ChestAfter.Count ? ChestAfter[index].ItemId : string.Empty;
        public int BackpackSlotAmountAfter(int index) => index >= 0 && index < BagAfter.Count ? BagAfter[index].Amount : 0;
        public int ChestSlotAmountAfter(int index) => index >= 0 && index < ChestAfter.Count ? ChestAfter[index].Amount : 0;
        public int BackpackAmountAfter(string id) => Amount(BagAfter, id);
        public int ChestAmountAfter(string id) => Amount(ChestAfter, id);

        internal static int Amount(List<InventorySlot> slots, string itemId)
        {
            if (string.IsNullOrEmpty(itemId)) return 0;
            long total = 0;
            foreach (var slot in slots) if (slot.ItemId == itemId) total += slot.Amount;
            return (int)Math.Min(int.MaxValue,total);
        }

        internal static int CountTypes(List<InventorySlot> slots)
        {
            var ids = new HashSet<string>(StringComparer.Ordinal);
            foreach (var slot in slots) if (!slot.IsEmpty) ids.Add(slot.ItemId);
            return ids.Count;
        }
    }

    public partial class InventoryManager
    {
        private readonly List<InventorySlot> _houseChest = new List<InventorySlot>();
        public int HouseChestTypeLimit => 24;
        public int HouseChestCapacity => _houseChest.Count;
        public int HouseChestTypeCount => ChestTransferPreview.CountTypes(_houseChest);
        public long HouseChestRevision { get; private set; }

        public bool TryGetHouseChestSlot(int index, out InventorySlot slot)
        {
            slot = index >= 0 && index < _houseChest.Count ? _houseChest[index] : null;
            return slot != null;
        }

        public int GetChestTransferableAmount(bool fromChest, int slotIndex)
        {
            InventorySlot slot;
            bool found = fromChest ? TryGetHouseChestSlot(slotIndex, out slot) : TryGetSlot(slotIndex, out slot);
            return found && !slot.IsEmpty && !slot.IsEquipped ? slot.Amount : 0;
        }

        public bool TryPreviewChestTransfer(IReadOnlyDictionary<int,int> deposits, IReadOnlyDictionary<int,int> withdrawals,
            out ChestTransferPreview preview, out ChestTransferFailure reason)
        {
            preview = null;
            reason = ChestTransferFailure.EmptySelection;
            if ((deposits?.Count ?? 0) + (withdrawals?.Count ?? 0) == 0) return false;
            EnsureCapacity(DefaultCapacity);
            var bag = SnapshotSlots();
            var chest = CopySlots(_houseChest);
            if (!HouseChestTransferPlanner.Simulate(_itemDatabase, bag, chest, deposits, withdrawals, HouseChestTypeLimit,
                out var depositCount, out var withdrawalCount, out reason)) return false;
            preview = new ChestTransferPreview(this, SnapshotSlots(), CopySlots(_houseChest), bag, chest,
                CopyQuantities(deposits), CopyQuantities(withdrawals), depositCount, withdrawalCount);
            reason = ChestTransferFailure.None;
            return true;
        }

        public bool TryConfirmChestTransfer(ChestTransferPreview preview)
        {
            if (preview == null || preview.Owner != this || preview.Revision != Revision || preview.ChestRevision != HouseChestRevision
                || !SlotsMatch(preview.BagBefore) || !SlotsMatch(_houseChest, preview.ChestBefore)
                || !TryPreviewChestTransfer(preview.Deposits, preview.Withdrawals, out var current, out _)
                || !SlotsMatch(current.BagAfter, preview.BagAfter) || !SlotsMatch(current.ChestAfter, preview.ChestAfter)) return false;

            var touched = new HashSet<string>(StringComparer.Ordinal);
            foreach (var pair in preview.Deposits) touched.Add(_slots[pair.Key].ItemId);
            foreach (var pair in preview.Withdrawals) touched.Add(_houseChest[pair.Key].ItemId);
            for (int i=0; i<_slots.Count; i++) CopySlot(current.BagAfter[i], _slots[i]);
            _houseChest.Clear();
            _houseChest.AddRange(current.ChestAfter);
            RebuildAggregate();
            _revision++;
            HouseChestRevision++;
            foreach (var id in touched)
                PublishCommittedInventoryChange(id, current.BackpackAmountAfter(id) - ChestTransferPreview.Amount(preview.BagBefore,id));
            return true;
        }

        private bool ValidateHouseChest(InventorySaveData data, out HashSet<string> instanceIds, out string reason)
        {
            instanceIds = new HashSet<string>(StringComparer.Ordinal);
            reason = string.Empty;
            var saved = data?.HouseChestSlots;
            if (saved == null || saved.Count == 0) return true;
            var types = new HashSet<string>(StringComparer.Ordinal);
            for (int i=0; i<saved.Count; i++)
            {
                var s = saved[i];
                if (s != null && s.SlotIndex == i && !s.IsEquipped && s.Amount == 0 && string.IsNullOrEmpty(s.ItemId)
                    && string.IsNullOrEmpty(s.ItemInstanceId)) continue;
                if (s == null || s.SlotIndex != i || s.IsEquipped || !TryGetItemData(s.ItemId, out var item)
                    || s.Amount <= 0 || s.Amount > Math.Max(1,item.MaxStack)
                    || (item.MaxStack == 1 && (!ItemInstanceIdUtility.IsForItem(s.ItemId,s.ItemInstanceId)
                        || !instanceIds.Add(s.ItemInstanceId)))
                    || (item.MaxStack != 1 && !string.IsNullOrEmpty(s.ItemInstanceId)))
                { reason = "House chest contains an invalid slot or repeated instance."; return false; }
                types.Add(s.ItemId);
            }
            if (types.Count <= HouseChestTypeLimit) return true;
            reason = "House chest exceeds its item type capacity.";
            return false;
        }

        private void RestoreHouseChest(InventorySaveData data)
        {
            _houseChest.Clear();
            HouseChestRevision++;
            if (data?.HouseChestSlots == null) return;
            foreach (var s in data.HouseChestSlots)
            {
                var slot = new InventorySlot { SlotIndex = s.SlotIndex };
                if (s.Amount > 0)
                {
                    slot.ItemId = s.ItemId;
                    slot.ItemInstanceId = s.ItemInstanceId ?? string.Empty;
                    slot.Amount = s.Amount;
                    slot.OriginLots = ItemOriginLot.FromSaveData(s.OriginLots,s.Amount);
                }
                _houseChest.Add(slot);
            }
        }

        private static Dictionary<int,int> CopyQuantities(IReadOnlyDictionary<int,int> input)
        {
            var result = new Dictionary<int,int>();
            if (input != null) foreach (var pair in input) result.Add(pair.Key,pair.Value);
            return result;
        }

        private static List<InventorySlot> CopySlots(List<InventorySlot> source)
        {
            var copy = new List<InventorySlot>(source.Count);
            foreach (var slot in source) copy.Add(CloneSlot(slot));
            return copy;
        }

    }
}
