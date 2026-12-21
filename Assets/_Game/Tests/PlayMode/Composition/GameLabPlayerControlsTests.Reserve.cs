#if UNITY_EDITOR
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Player;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using UnityEngine.UI;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed partial class GameLabPlayerControlsTests
    {
        [UnityTest, Timeout(600000)]
        public IEnumerator CacheReplacement()
        {
            yield return NewCampaign();
            string equipped = EquippedSword();
            yield return BuyExpeditionGear(true, false);
            string spare = SpareSlots(false).Single().ItemInstanceId;
            yield return StoreSpare();
            Assert.AreEqual(spare, SpareSlots(true).Single().ItemInstanceId);
            var stats = (PlayerManager)GameBootstrap.Instance.PlayerManager;
            yield return LoseFight(stats);
            var recovery = (Player.Death.CorpseRecoveryManager)GameBootstrap.Instance.CorpseRecoveryManager;
            Assert.IsTrue(recovery.ActiveCorpse.EquipmentItems.Any(i => i.ItemInstanceId == equipped));
            Assert.AreEqual(spare, SpareSlots(true).Single().ItemInstanceId);
            yield return LoseFight(stats);
            Assert.Zero(stats.CurrentGold);
            Assert.AreEqual(spare, SpareSlots(true).Single().ItemInstanceId);
            yield return Outfit(new GameLabSuppliesControls());
            Assert.AreEqual(spare, Equipment.EquipmentManager.Instance.GetEquippedItem(EquipmentSlot.RightHand));
            Assert.IsFalse(HasSpareInChest());
            Debug.Log($"GameLab controls=replaced deaths=2 hand={spare} gold={stats.CurrentGold}");
        }

        static IEnumerable<InventorySlot> SpareSlots(bool chest)
        {
            var bag = (InventoryManager)GameBootstrap.Instance.InventoryManager;
            int count = chest ? bag.HouseChestCapacity : bag.Slots.Count;
            for (int i = 0; i < count; i++)
            {
                InventorySlot slot;
                if (chest)
                {
                    if (!bag.TryGetHouseChestSlot(i, out slot)) continue;
                }
                else slot = bag.Slots[i];
                if (GameLabSuppliesControls.Usable(slot) && !slot.IsEquipped && GameLabSuppliesControls.Weapon(slot.ItemId))
                    yield return slot;
            }
        }

        static bool HasSpareInChest() => SpareSlots(true).Any();
        static IEnumerator StoreSpare() => TransferSpare(fromChest: false);
        static IEnumerator RetrieveSpare() => TransferSpare(fromChest: true);

        static IEnumerator TransferSpare(bool fromChest)
        {
            for (int attempt = 0; attempt < 2; attempt++)
            {
                yield return Atlas("WalkTo_chest");
                float until = Time.realtimeSinceStartup + 150;
                while (!GameBootstrap.Instance.ModalManager.HasActiveModal &&
                    string.IsNullOrEmpty(PlayerController.ActiveInstance.AtlasRouteFailure) &&
                    Time.realtimeSinceStartup < until) yield return null;
                if (GameBootstrap.Instance.ModalManager.HasActiveModal) break;
                if (attempt > 0) Assert.Fail("Sem acesso ao baú. " + PlayerController.ActiveInstance.AtlasRouteFailure);
                // The path from the cave entrance can be blocked. Approach from the town road.
                Debug.Log("GameLab controls=chestViaTown failure=" + PlayerController.ActiveInstance.AtlasRouteFailure);
                yield return Road(SceneNames.Town);
                yield return Road(SceneNames.Farm);
            }
            var modal = GameBootstrap.Instance.ModalManager;
            Assert.AreEqual(ModalType.HouseChest, modal.CurrentModal, "Não abriu o baú da fazenda");

            var canvas = Resources.FindObjectsOfTypeAll<Canvas>()
                .Single(c => c.isActiveAndEnabled && c.gameObject.scene.isLoaded && c.name == "FarmhouseChestCanvas");
            var panel = canvas.transform.Find("Backdrop/FarmhouseChest");
            void Click(string path)
            {
                var button = panel.Find(path)?.GetComponent<Button>();
                Assert.IsTrue(button && button.isActiveAndEnabled && button.IsInteractable(), path);
                button.onClick.Invoke();
            }

            var source = SpareSlots(fromChest).FirstOrDefault();
            Assert.IsNotNull(source, "Sem arma reserva para transferência");
            string instance = source.ItemInstanceId;
            Assert.IsTrue(ItemInstanceIdUtility.IsForItem(source.ItemId, instance));
            string pane = fromChest ? "Chest" : "Backpack";
            Click($"{pane}/Content/Slot{source.SlotIndex}/All");
            yield return null;
            Click("ConfirmTransfer");
            yield return null;
            yield return Press(KeyCode.Escape);
            Assert.IsFalse(modal.HasActiveModal);
            Assert.IsFalse(SpareSlots(fromChest).Any(s => s.ItemInstanceId == instance));
            Assert.AreEqual(1, SpareSlots(!fromChest).Single(s => s.ItemInstanceId == instance).Amount);
            Debug.Log($"GameLab controls=reserve from={pane} instance={instance} inChest={HasSpareInChest()}");
        }
    }
}
#endif
