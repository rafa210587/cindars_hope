#if UNITY_EDITOR
using System.Collections;
using System.Linq;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Economy;
using CindarsHope.Inventory;
using CindarsHope.Player;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed partial class GameLabPlayerControlsTests
    {
        internal const string ReplacementSword = "item_shop_weapon_sword_iron";
        internal const string ReplacementSpear = "item_weapon_spear_wood";
        internal const string ExpeditionArmor = "item_shop_armor_leather";

        [UnityTest]
        public IEnumerator BuyReplacement()
        {
            yield return NewCampaign();
            var original = EquippedSword();
            yield return BuyExpeditionGear(weapon: true, armor: true);
            yield return new GameLabSuppliesControls().Prepare();
            Assert.That(Equipment.EquipmentManager.Instance.GetEquippedItem(Foundation.EquipmentSlot.Chest), Does.StartWith(ExpeditionArmor));
            Assert.AreEqual(original, EquippedSword(), "A compra trocou a arma equipada");
        }

        static IEnumerator Outfit(GameLabSuppliesControls supplies)
        {
            yield return RecoverAtFarm(supplies);
            var game = GameBootstrap.Instance;
            var bag = (InventoryManager)game.InventoryManager;
            var recovery = game.CorpseRecoveryManager as Player.Death.CorpseRecoveryManager;
            bool armed = bag.Slots.Any(s => GameLabSuppliesControls.Usable(s) && GameLabSuppliesControls.Weapon(s.ItemId));
            bool cached = HasSpareInChest();
            bool reclaimable = recovery?.HasActiveCorpse == true && recovery.ActiveCorpse.EquipmentItems
                .Any(i => i.SourceSlotType == (int)Foundation.EquipmentSlot.RightHand);
            if (!armed && cached && !reclaimable)
            {
                // A full right hand prevents the original weapon from being re-equipped on recovery.
                yield return RetrieveSpare();
            }
            else if (recovery?.HasActiveCorpse != true)
            {
                var equipment = Equipment.EquipmentManager.Instance;
                var hand = equipment.GetEquippedItem(Foundation.EquipmentSlot.RightHand);
                if (!string.IsNullOrEmpty(hand) && equipment.GetItemDurability(hand) is { } wear &&
                    wear.DurabilityPercent <= .4f)
                    yield return MaintainWeapon();
                else if (!armed)
                {
                    var broken = bag.Slots.FirstOrDefault(s => s != null && !s.IsEmpty &&
                        GameLabSuppliesControls.Weapon(s.ItemId) &&
                        equipment.GetItemDurability(s.EffectiveItemInstanceId)?.IsBroken == true);
                    if (broken != null)
                    {
                        string id = broken.EffectiveItemInstanceId;
                        yield return MaintainWeapon(id);
                        armed = Equipment.EquipmentManager.Instance.GetItemDurability(id)?.IsBroken == false;
                    }
                }
                bag = (InventoryManager)game.InventoryManager;
                int gold = ((PlayerManager)game.PlayerManager).CurrentGold;
                bool armor = !bag.Slots.Any(s => GameLabSuppliesControls.Usable(s) && s.ItemId == ExpeditionArmor);
                bool backup = armed && !cached && !SpareSlots(false).Any() && gold >= (armor ? 85 : 50);
                if (gold >= 35 && (!armed || armor || backup))
                    yield return BuyExpeditionGear(!armed || backup, armor && (armed || gold >= 85));
                // A freshly repaired sword is still in the backpack until Prepare equips it.
                if (!cached && !string.IsNullOrEmpty(Equipment.EquipmentManager.Instance
                        .GetEquippedItem(Foundation.EquipmentSlot.RightHand)) && SpareSlots(false).Any())
                    yield return StoreSpare();
            }
            yield return supplies.Prepare();
            yield return RecoverAtFarm(supplies);
        }

        static IEnumerator RecoverAtFarm(GameLabSuppliesControls supplies)
        {
            var stats = (PlayerManager)GameBootstrap.Instance.PlayerManager;
            if (stats.CurrentHP * 4 > stats.MaxHP * 3) yield break;
            int before = stats.CurrentHP;
            float until = Time.time + 45;
            while (stats.CurrentHP > 0 && stats.CurrentHP * 4 <= stats.MaxHP * 3 && Time.time < until)
            {
                if (supplies.NeedsCare) yield return supplies.Care();
                else yield return null;
            }
            Debug.Log($"GameLab controls=rest hp={before}->{stats.CurrentHP}");
        }

        static IEnumerator BuyExpeditionGear(bool weapon, bool armor)
        {
            const string shop = "shop_brumdar";
            yield return Visit("npc_brumdar");
            yield return GameLabTradeControls.Browse();
            Assert.IsTrue(ShopManager.Instance.TryGetSession(shop, out var session), shop);
            var bag = (InventoryManager)GameBootstrap.Instance.InventoryManager;
            int gold = ((PlayerManager)GameBootstrap.Instance.PlayerManager).CurrentGold;
            int Price(string id)
            {
                var entry = session.ShopData.GetEntry(id);
                if (!ShopManager.IsOfferAvailable(entry, bag) ||
                    (entry.IsFiniteStock && session.GetItemStock(id) < 1) ||
                    !bag.TryGetItemData(id, out var item) || !item.IsEquippable) return 0;
                return ShopManager.CalculateBuyPrice(item, entry, session.ShopData);
            }

            int reserve = armor ? Price(ExpeditionArmor) : 0;
            if (armor) Assert.That(reserve, Is.InRange(1, gold), "Armadura indisponível ou sem saldo");
            string chosen = null;
            if (weapon)
            {
                chosen = new[] { ReplacementSword, ReplacementSpear }.FirstOrDefault(id =>
                {
                    int price = Price(id);
                    return price > 0 && price <= gold - reserve;
                });
                Assert.IsNotNull(chosen, $"Sem arma disponível para {gold - reserve} de ouro");
            }

            var existing = bag.Slots.Where(s => !s.IsEmpty).Select(s => s.ItemInstanceId).ToHashSet();
            if (weapon) yield return GameLabTradeControls.Purchase(shop, chosen, 1);
            if (armor) yield return GameLabTradeControls.Purchase(shop, ExpeditionArmor, 1);
            yield return GameLabTradeControls.Close();
            yield return ReturnToFarm();

            var returned = (InventoryManager)GameBootstrap.Instance.InventoryManager;
            void CheckPurchase(string id)
            {
                var slot = returned.Slots.Single(s => !s.IsEmpty && s.ItemId == id && !existing.Contains(s.ItemInstanceId));
                Assert.AreEqual(1, slot.Amount);
                Assert.IsFalse(slot.IsEquipped);
                Assert.IsTrue(ItemInstanceIdUtility.IsForItem(id, slot.ItemInstanceId), id);
                Debug.Log($"GameLab controls=armory item={id} instance={slot.ItemInstanceId} returned=True");
            }
            if (weapon) CheckPurchase(chosen);
            if (armor) CheckPurchase(ExpeditionArmor);
        }
    }
}
#endif
