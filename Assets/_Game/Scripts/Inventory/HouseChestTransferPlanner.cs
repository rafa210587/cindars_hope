using System.Collections.Generic;
using CindarsHope.Inventory.Data;

namespace CindarsHope.Inventory
{
    // All work here takes place on private copies. Remove both sides before filling either
    // destination so withdrawing the last item type or clearing a bag slot frees capacity.
    internal static class HouseChestTransferPlanner
    {
        internal static bool Simulate(ItemDatabaseSO catalog, List<InventorySlot> bag, List<InventorySlot> chest,
            IReadOnlyDictionary<int,int> deposits, IReadOnlyDictionary<int,int> withdrawals, int typeLimit,
            out int depositCount, out int withdrawalCount, out ChestTransferFailure reason)
        {
            if (catalog == null)
            {
                depositCount = withdrawalCount = 0;
                reason = ChestTransferFailure.InvalidSelection;
                return false;
            }
            var deposited = new List<InventorySlot>();
            var withdrawn = new List<InventorySlot>();
            withdrawalCount = 0;
            if (!TakeStacks(catalog, bag, deposits, deposited, out depositCount, out reason)
                || !TakeStacks(catalog, chest, withdrawals, withdrawn, out withdrawalCount, out reason)) return false;
            if (!PlaceStacks(catalog, bag, withdrawn, false)) { reason = ChestTransferFailure.BackpackFull; return false; }
            if (!PlaceStacks(catalog, chest, deposited, true) || ChestTransferPreview.CountTypes(chest) > typeLimit)
            { reason = ChestTransferFailure.ChestFull; return false; }
            while (chest.Count > 0 && chest[chest.Count-1].IsEmpty) chest.RemoveAt(chest.Count-1);
            reason = ChestTransferFailure.None;
            return true;
        }

        private static bool TakeStacks(ItemDatabaseSO catalog, List<InventorySlot> source, IReadOnlyDictionary<int,int> quantities, List<InventorySlot> moved,
            out int count, out ChestTransferFailure reason)
        {
            count = 0;
            reason = ChestTransferFailure.None;
            if (quantities == null) return true;
            var keys = new List<int>(quantities.Keys);
            keys.Sort();
            foreach (int index in keys)
            {
                reason = ChestTransferFailure.InvalidSelection;
                if (index < 0 || index >= source.Count) return false;
                var slot = source[index];
                int amount = quantities[index];
                if (slot.IsEmpty || amount <= 0 || amount > slot.Amount || amount > int.MaxValue-count
                    || !catalog.TryGetById(slot.ItemId,out var item) || !ItemOriginLot.IsValid(slot.OriginLots,slot.Amount)
                    || (!string.IsNullOrEmpty(slot.ItemInstanceId) && (amount != 1 || item.MaxStack != 1))) return false;
                if (slot.IsEquipped) { reason = ChestTransferFailure.ProtectedItem; return false; }
                var transfer = new InventorySlot { ItemId=slot.ItemId, ItemInstanceId=slot.ItemInstanceId, Amount=amount };
                InventorySlotOperations.TransferLots(slot.OriginLots,transfer.OriginLots,amount);
                slot.Amount -= amount;
                if (slot.Amount == 0) slot.Clear();
                moved.Add(transfer);
                count += amount;
            }
            return true;
        }

        private static bool PlaceStacks(ItemDatabaseSO catalog, List<InventorySlot> destination, List<InventorySlot> incoming, bool inChest)
        {
            foreach (var stack in incoming)
            {
                if (!catalog.TryGetById(stack.ItemId,out var item)) return false;
                // An equipped slot is never a merge target. Keep instance identities intact.
                long itemTotal = stack.Amount;
                foreach (var existing in destination)
                    if (!existing.IsEmpty && existing.ItemId == stack.ItemId) itemTotal += existing.Amount;
                if (itemTotal > int.MaxValue) return false;
                var available = destination.FindAll(s => !s.IsEquipped);
                if (inChest && InventorySlotOperations.GetAvailableCapacityFor(available, stack.ItemId, item.MaxStack) < stack.Amount)
                {
                    var extra = new InventorySlot { SlotIndex=destination.Count };
                    destination.Add(extra);
                    available.Add(extra);
                }
                if (string.IsNullOrWhiteSpace(stack.ItemInstanceId))
                {
                    if (!InventorySlotOperations.TryAddItemWithLots(available, stack.ItemId, stack.Amount, item.MaxStack, stack.OriginLots).Success)
                        return false;
                }
                else
                {
                    if (destination.Exists(s => !s.IsEmpty && s.ItemInstanceId == stack.ItemInstanceId)) return false;
                    var empty = destination.Find(s => s.IsEmpty);
                    if (empty == null) return false;
                    InventoryManager.CopySlot(stack, empty);
                }
            }
            return true;
        }
    }
}
