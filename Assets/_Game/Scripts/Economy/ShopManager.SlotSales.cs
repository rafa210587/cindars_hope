using System.Collections.Generic;
using CindarsHope.Core;
using CindarsHope.Core.Events;
using CindarsHope.Economy.Pricing;
using CindarsHope.Economy.Transactions;
using CindarsHope.Inventory;
using CindarsHope.Player;

namespace CindarsHope.Economy
{
    public sealed class ShopSlotSaleLine
    {
        internal ShopSlotSaleLine(InventoryLotSelection selection, int physicalAmount, OriginAwareSaleQuote price)
        {
            Origins = selection.Slices;
            SlotIndex = Origins[0].SlotIndex;
            ItemId = selection.ItemId;
            Amount = selection.Quantity;
            AvailableAmount = physicalAmount;
            NormalGold = price.NormalGold;
            PaidGold = price.FinalGold;
            LimitedAmount = price.LimitedUnits;
        }

        public int SlotIndex { get; }
        public string ItemId { get; }
        public int Amount { get; }
        public int AvailableAmount { get; }
        public int RemainingAmount => AvailableAmount - Amount;
        public int NormalGold { get; }
        public int PaidGold { get; }
        public int LimitedAmount { get; }
        public IReadOnlyList<InventoryLotSlice> Origins { get; }
    }

    public sealed class ShopBatchSellQuote
    {
        internal readonly ShopManager Owner;
        internal readonly string ShopId;
        internal readonly InventoryManager Inventory;
        internal readonly InventoryLotBatchSelection Batch;
        internal ShopBatchSellQuote(ShopManager owner, string shopId, InventoryManager inventory,
            InventoryLotBatchSelection batch, List<ShopSlotSaleLine> lines, int amount, int gold, int limited)
        {
            Owner = owner;
            ShopId = shopId;
            Inventory = inventory;
            Batch = batch;
            Lines = lines.AsReadOnly();
            TotalAmount = amount;
            TotalGold = gold;
            LimitedAmount = limited;
        }

        public long InventoryRevision => Batch.Revision;
        public IReadOnlyList<ShopSlotSaleLine> Lines { get; }
        public int TotalAmount { get; }
        public int TotalGold { get; }
        public int LimitedAmount { get; }
    }

    public sealed partial class ShopManager
    {
        public bool TryQuoteSellSlots(string shopId, IReadOnlyDictionary<int, int> quantities,
            InventoryManager inventory, out ShopBatchSellQuote quote)
        {
            quote = null;
            if (!TryGetSession(shopId, out var shop) || inventory == null || _itemDatabase == null
                || !inventory.TryPrepareSlotSaleBatch(quantities, out var batch, out var selected)) return false;

            var lines = new List<ShopSlotSaleLine>(selected.Count);
            long amount = 0, gold = 0;
            int limited = 0;
            foreach (var selection in selected)
            {
                if (!_itemDatabase.TryGetById(selection.ItemId, out var item) || !SellableItemPolicy.IsSellableItem(item))
                    return false;
                int normal = CalculateSellPrice(item, shop.ShopData);
                if (normal <= 0) return false;
                var price = OriginAwareSaleQuote.CalculateUniform(selection, normal);
                if (!price.Success || !inventory.TryGetSlot(selection.Slices[0].SlotIndex, out var slot)) return false;
                amount += selection.Quantity;
                gold += price.FinalGold;
                if (amount > int.MaxValue || gold > int.MaxValue) return false;
                limited += price.LimitedUnits;
                lines.Add(new ShopSlotSaleLine(selection, slot.Amount, price));
            }
            quote = new ShopBatchSellQuote(this, shopId, inventory, batch, lines, (int)amount, (int)gold, limited);
            return true;
        }

        public bool TryConfirmSellSlots(ShopBatchSellQuote quote, InventoryManager inventory, PlayerManager player,
            int? expectedBalance = null)
        {
            if (quote == null || quote.Owner != this || inventory == null || inventory != quote.Inventory
                || player == null || inventory.Revision != quote.InventoryRevision
                || (expectedBalance.HasValue && player.CurrentGold != expectedBalance.Value)) return false;
            var quantities = new Dictionary<int,int>(quote.Lines.Count);
            foreach (var line in quote.Lines) quantities.Add(line.SlotIndex, line.Amount);
            if (!TryQuoteSellSlots(quote.ShopId, quantities, inventory, out var current)) return false;
            var paidByItem = new Dictionary<string,int>();
            for (int i = 0; i < current.Lines.Count; i++)
            {
                var actual = current.Lines[i];
                var expected = quote.Lines[i];
                if (actual.ItemId != expected.ItemId || actual.AvailableAmount != expected.AvailableAmount
                    || actual.NormalGold != expected.NormalGold || actual.PaidGold != expected.PaidGold
                    || actual.LimitedAmount != expected.LimitedAmount) return false;
                paidByItem.TryGetValue(expected.ItemId, out int paid);
                paidByItem[expected.ItemId] = paid + expected.PaidGold;
            }
            if (!AtomicOriginSaleTransaction.TryCommitBatch(inventory, player, quote.Batch, quote.TotalGold)) return false;
            foreach (var item in quote.Batch.Selections)
            {
                int paid = paidByItem[item.ItemId];
                string message = $"Vendeu '{item.ItemId}' x{item.Quantity} por {paid}g.";
                GameEventBus.Publish(new EconomyTransactionCompletedEvent(true, "ShopSell", item.ItemId, item.Quantity, paid, message));
            }
            return true;
        }
    }
}
