#if UNITY_EDITOR
using System.Collections;
using System.Linq;
using System.Reflection;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Equipment;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Player;
using CindarsHope.UI;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed partial class GameLabPlayerControlsTests
    {
        [UnityTest]
        public IEnumerator RepairAtSmith()
        {
            yield return NewCampaign();
            string sword = EquippedSword();
            var durability = EquipmentManager.Instance.GetItemDurability(sword);
            Assert.IsNotNull(durability);
            int before = durability.CurrentDurability;
            yield return Press(KeyCode.X);
            Assert.AreEqual(before - 1, durability.CurrentDurability, "Desgaste pelo ataque X");
            yield return MaintainWeapon();
            Assert.AreEqual(sword, EquippedSword());
            Assert.AreEqual(before, EquipmentManager.Instance.GetItemDurability(sword).CurrentDurability);
        }

        [UnityTest, Timeout(600000)]
        public IEnumerator RestoreBrokenWeapon()
        {
            yield return NewCampaign();
            string sword = EquippedSword();
            var wear = EquipmentManager.Instance.GetItemDurability(sword);
            float end = Time.realtimeSinceStartup + 210;
            while (!wear.IsBroken && Time.realtimeSinceStartup < end)
            {
                yield return Press(KeyCode.X);
                yield return new WaitForSeconds(.15f);
            }
            Assert.IsTrue(wear.IsBroken, "A espada não quebrou durante o treino");
            Assert.IsTrue(string.IsNullOrEmpty(EquipmentManager.Instance.GetEquippedItem(EquipmentSlot.RightHand)));
            var bag = (InventoryManager)GameBootstrap.Instance.InventoryManager;
            var slot = bag.Slots.Single(s => s.ItemInstanceId == sword);
            Assert.IsFalse(slot.IsEquipped, "A mochila ainda considera a espada quebrada equipada");
            Assert.IsTrue(string.IsNullOrEmpty(slot.EquipmentBindingId));
            Debug.Log($"GameLab controls=broken instance={sword} equipped={slot.IsEquipped}");
            yield return Outfit(new GameLabSuppliesControls());
            Assert.AreEqual(sword, EquippedSword());
            Assert.AreEqual(wear.MaxDurability, EquipmentManager.Instance.GetItemDurability(sword).CurrentDurability);
        }

        static IEnumerator MaintainWeapon(string unequipped = null)
        {
            var equipment = EquipmentManager.Instance;
            string equipped = equipment.GetEquippedItem(EquipmentSlot.RightHand);
            string hand = unequipped ?? equipped;
            if (string.IsNullOrEmpty(hand)) yield break;
            var wear = equipment.GetItemDurability(hand);
            if (wear == null || wear.CurrentDurability >= wear.MaxDurability) yield break;
            var bag = (InventoryManager)GameBootstrap.Instance.InventoryManager;
            if (!bag.TryGetItemData(ItemInstanceIdUtility.GetItemId(hand), out var weapon) ||
                string.IsNullOrEmpty(weapon.WeaponId)) yield break;
            int Gold() => ((PlayerManager)GameBootstrap.Instance.PlayerManager).CurrentGold;
            int cost = InventoryPanelController.SmithCost(weapon.BaseValue, wear);
            if (Gold() < cost)
            {
                Debug.Log($"GameLab controls=repair skipped=funds instance={hand} cost={cost} gold={Gold()}");
                yield break;
            }
            int before = wear.CurrentDurability;
            yield return Visit("npc_brumdar");
            yield return EndConversation();
            var player = PlayerController.ActiveInstance;
            var interaction = player.GetComponentInChildren<Interaction.InteractionSystem>();
            string CounterId() => interaction?.GetCurrentInteractable() switch
            {
                CindarsHope.NPC.NpcShopController shop => shop.NpcData?.NpcId,
                CindarsHope.SceneManagement.PrototypeTownCounter counter => counter.MerchantId,
                _ => null
            };
            if (CounterId() != "npc_brumdar")
            {
                var smith = UnityEngine.SceneManagement.SceneManager.GetActiveScene().GetRootGameObjects()
                    .SelectMany(r => r.GetComponentsInChildren<CindarsHope.NPC.NpcShopController>())
                    .Single(n => n.NpcData?.NpcId == "npc_brumdar");
                // The Atlas can start dialogue a little outside keyboard interaction range.
                var step = new Walk();
                var previousKeys = player.KeyReader;
                player.KeyReader = step;
                try
                {
                    float until = Time.realtimeSinceStartup + 2;
                    while (CounterId() != "npc_brumdar" && Time.realtimeSinceStartup < until)
                    {
                        step.Direction = (smith.transform.position - player.transform.position).normalized;
                        yield return null;
                    }
                }
                finally { player.KeyReader = previousKeys; }
                yield return new WaitForFixedUpdate();
                Debug.Log($"GameLab controls=counter player={player.transform.position} smith={smith.transform.position} focus={interaction?.GetCurrentInteractable()?.GetType().Name}");
            }
            Assert.AreEqual("npc_brumdar", CounterId(), "Fora de alcance da ferraria");
            yield return Press(KeyCode.I);
            Assert.AreEqual(ModalType.Inventory, GameBootstrap.Instance.ModalManager.CurrentModal);
            yield return Press(KeyCode.Tab);
            var panel = (InventoryPanelController)typeof(InventoryPanelController)
                .GetField("_instance", BindingFlags.NonPublic | BindingFlags.Static).GetValue(null);
            for (int i = 0; i < bag.Capacity && panel.FocusedRepair != hand; i++)
            {
                yield return Press(KeyCode.R);
                Assert.IsNotNull(panel.FocusedRepair, $"Balcão sem armas para reparo. Equipada={hand} integridade={wear.CurrentDurability} disponível={CindarsHope.NPC.Schedule.NpcScheduleService.Instance?.IsAvailable("npc_brumdar")}");
            }
            Assert.AreEqual(hand, panel.FocusedRepair);
            int gold = Gold();
            wear = equipment.GetItemDurability(hand);
            Assert.AreEqual(before, wear.CurrentDurability);
            cost = InventoryPanelController.SmithCost(weapon.BaseValue, wear);
            yield return Press(KeyCode.Return);
            Assert.AreEqual(wear.MaxDurability, wear.CurrentDurability, "Reparo no balcão");
            Assert.AreEqual(gold - cost, Gold(), "Débito divergente do preço exibido");
            yield return Press(KeyCode.Escape);
            Assert.IsFalse(GameBootstrap.Instance.ModalManager.HasActiveModal);
            yield return ReturnToFarm();
            Assert.AreEqual(equipped ?? "", EquipmentManager.Instance.GetEquippedItem(EquipmentSlot.RightHand) ?? "");
            Assert.AreEqual(wear.MaxDurability, EquipmentManager.Instance.GetItemDurability(hand).CurrentDurability);
            Debug.Log($"GameLab controls=repair instance={hand} durability={before}->{wear.MaxDurability} cost={cost} gold={gold}->{Gold()}");
        }

    }
}
#endif
