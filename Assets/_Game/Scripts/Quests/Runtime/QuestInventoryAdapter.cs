using CindarsHope.Inventory;
using UnityEngine;

namespace CindarsHope.Quests.Runtime
{
    /// <summary>
    /// Thin adapter wrapping InventoryManager for QuestService.
    ///
    /// WAVE_INTEGRATION_15 — Quest Giver + Quest Log Real
    /// </summary>
    public class QuestInventoryAdapter : IQuestInventoryAccess, IQuestDeliveryInventory
    {
        private readonly InventoryManager _inventoryManager;
        private InventoryManager Current => _inventoryManager!=null?_inventoryManager:CindarsHope.Core.Bootstrap.GameBootstrap.Instance?.InventoryManager as InventoryManager;

        public QuestInventoryAdapter(InventoryManager inventoryManager)
        {
            _inventoryManager = inventoryManager;
        }

        public int GetItemCount(string itemId)
        {
            if (Current == null)
            {
                Debug.LogWarning("[QuestInventoryAdapter] InventoryManager is null.");
                return 0;
            }
            return Current.GetAmount(itemId);
        }

        public int GetDeliverableCount(string itemId) => Current?.GetEligibleAmount(itemId) ?? 0;

        public bool TryCommitDelivery(System.Collections.Generic.IReadOnlyDictionary<string,int> quantities, out System.Action publishChanges)
        {
            publishChanges = null;
            var inventory = Current;
            if (inventory == null || !inventory.TryPrepareBatchRemoval(quantities,out var selection)
                || !inventory.TryCommitBatchRemoval(selection,out _)) return false;
            publishChanges = () =>
            {
                foreach(var entry in quantities)
                    inventory.PublishCommittedInventoryChange(entry.Key,-entry.Value);
            };
            return true;
        }

        public bool TryAddItem(string itemId, int count)
        {
            if (Current == null)
            {
                Debug.LogWarning("[QuestInventoryAdapter] InventoryManager is null.");
                return false;
            }
            return Current.AddItem(itemId, count);
        }

        public bool TryRemoveItems(string itemId, int count)
        {
            if (Current == null)
            {
                Debug.LogWarning("[QuestInventoryAdapter] InventoryManager is null.");
                return false;
            }
            return Current.RemoveItem(itemId, count);
        }
    }
}
