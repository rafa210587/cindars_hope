using CindarsHope.Core.Bootstrap;
using CindarsHope.Equipment;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Magic;
using CindarsHope.Player;
using CindarsHope.Player.Data;
using UnityEngine;

namespace CindarsHope.UI.Title
{
    internal static class CampaignStartingLoadout
    {
        internal static void Apply(GameBootstrap game)
        {
            var data=Resources.Load<PlayerDataSO>("VaalaraCampaignStart");
            if(game==null || data==null || !(game.InventoryManager is InventoryManager bag) ||
                !(game.PlayerManager is PlayerManager player))return;
            bag.RestoreFromSaveData(new InventorySaveData{UsesCampaignLoadout=true,Capacity=bag.Capacity,OriginSchemaVersion=1});
            foreach(var stack in data.StartingItems)
                bag.TryAddItem(stack.Item.Id,stack.Amount);
            player.Initialize(data);
            var equipment=EquipmentManager.Instance;
            if(equipment!=null)
            {
                equipment.DurabilityTracker?.LoadFromSaveData(null);
                equipment.RestoreFromSaveData(new EquipmentSaveData{EquippedToolId=data.InitialMiningToolId});
                EquipStartingWeapon(bag, equipment, data.InitialRightHandItemId);
            }
            var book=PlayerSpellbook.Instance;
            if(book!=null)book.RestoreFromSaveData(new SpellbookSaveData{
                KnownSpellIds=new System.Collections.Generic.List<string>(data.InitialKnownSpellIds),
                PreparedSpellId=data.InitialPreparedSpellId
            });
            if(game.SaveManager?.HotbarState is HotbarState bar)
                for(int i=0;i<HotbarState.SlotCount;i++)bar.SetSlot(i,null);
        }

        private static void EquipStartingWeapon(InventoryManager bag, EquipmentManager equipment, string itemId)
        {
            if (string.IsNullOrWhiteSpace(itemId)) return;
            // Recovery matches the equipment socket to its physical inventory unit by instance ID.
            if (!bag.HasItem(itemId) && !bag.TryAddItem(itemId, 1).Success) return;

            const EquipmentSlot hand = EquipmentSlot.RightHand;
            foreach (var slot in bag.Slots)
            {
                if (slot.IsEmpty || slot.ItemId != itemId || slot.IsEquipped) continue;
                if (!bag.MarkSlotEquipped(slot.SlotIndex, hand)) return;
                if (!equipment.TryEquipSilently(hand, slot.EffectiveItemInstanceId))
                {
                    bag.ClearEquippedBindingAtSlot(slot.SlotIndex);
                    return;
                }
                equipment.PublishCommittedEquip(hand, slot.EffectiveItemInstanceId);
                return;
            }
        }
    }
}
