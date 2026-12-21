#if UNITY_EDITOR
using System.Collections;
using System.Linq;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Equipment;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Magic;
using CindarsHope.Player;
using CindarsHope.Player.Progression;
using CindarsHope.Skills;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.UI;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed partial class GameLabPlayerControlsTests
    {
        static IEnumerator SpendEarnedPoints(string style)
        {
            string tree = style switch
            {
                "arqueiro" => "ranged",
                "mago" => "magic",
                "lanceiro" or "espada" or "adaga" or "forjado" => "melee",
                _ => throw new System.ArgumentException("Estilo desconhecido: " + style)
            };
            var game = GameBootstrap.Instance;
            var progress = (PlayerProgressionManager)game.PlayerProgressionManager;
            var skills = SkillTreeManager.Instance;
            void Report(string result) => Debug.Log($"GameLab controls=skills style={style} tree={tree} " +
                $"level={progress.Level} points={progress.UnspentSkillPoints} spent={skills?.GetPointsSpentInTree(tree)} " +
                $"class={InferredClassRuntime.CurrentProfile.TitleId} result={result}");
            if (progress.UnspentSkillPoints == 0) { Report("no-points"); yield break; }
            if (game.ModalManager.HasActiveModal) { Report("modal-busy"); yield break; }
            if (!skills || !skills.TreeIndex.TryGetValue(tree, out var data))
            {
                Report("missing-tree");
                yield break;
            }

            yield return Press(KeyCode.U);
            if (game.ModalManager.CurrentModal != ModalType.SkillTree) { Report("panel-blocked"); yield break; }
            var canvas = Resources.FindObjectsOfTypeAll<Canvas>().Single(c =>
                c.isActiveAndEnabled && c.gameObject.scene.isLoaded && c.name == "SkillLearningCanvas");
            bool ClickSkill(string id)
            {
                var button = canvas.GetComponentsInChildren<Button>().SingleOrDefault(b => b.name == id);
                if (!button || !button.isActiveAndEnabled || !button.IsInteractable()) return false;
                button.onClick.Invoke();
                return true;
            }

            if (!ClickSkill(tree)) Report("tab-blocked");
            else
            {
                yield return null;
                while (progress.UnspentSkillPoints > 0)
                {
                    // Use the same read-only preview as the panel. Never commit through the manager.
                    var next = data.Nodes.Where(n => n != null).OrderBy(n => n.Tier)
                        .ThenBy(n => skills.GetRank(n.SkillNodeId))
                        .Select(n => (id: n.SkillNodeId, preview: skills.PreviewUpgrade(n.SkillNodeId, progress.Level)))
                        .FirstOrDefault(choice => choice.preview.CanConfirm && choice.preview.Cost > 0);
                    if (next.preview == null) { Report("no-eligible-upgrade"); break; }
                    // Compact layouts hide the list until the picker opens.
                    if (ClickSkill("ChooseSkill")) yield return null;
                    if (!ClickSkill(next.id)) { Report("node-blocked-" + next.id); break; }
                    yield return null;
                    if (!ClickSkill("ConfirmUpgrade")) { Report("confirm-blocked-" + next.id); break; }
                    yield return null;
                    if (progress.UnspentSkillPoints == next.preview.PointsBefore)
                    {
                        Report("not-purchased-" + next.id);
                        break;
                    }
                    Assert.AreEqual(next.preview.PointsAfter, progress.UnspentSkillPoints, next.id);
                    Assert.AreEqual(next.preview.NextRank, skills.GetRank(next.id), next.id);
                    Report($"purchased node={next.id} rank={next.preview.NextRank}");
                }
            }
            if (!ClickSkill("Back")) yield return Press(KeyCode.Escape);
            yield return null;
            Assert.IsFalse(game.ModalManager.HasActiveModal, "Painel de habilidades permaneceu aberto");
        }

        // Styles describe controls and gear. The game infers titles from skill points separately.
        static IEnumerator PrepareStyle(string style)
        {
            const string shop = "shop_brumdar";
            const string arrows = "item_ammo_arrow_wood";
            const string spell = "arcane_projectile";
            string weapon = style switch
            {
                "arqueiro" => "item_weapon_bow_basic",
                "lanceiro" => ReplacementSpear,
                "adaga" => "item_weapon_dagger_copper",
                "mago" => null,
                _ => throw new System.ArgumentException("Estilo desconhecido: " + style)
            };
            var original = EquippedSword();
            yield return Visit("npc_brumdar");
            yield return GameLabTradeControls.Browse();
            if (weapon != null) yield return GameLabTradeControls.Purchase(shop, weapon, 1);
            if (style == "arqueiro") yield return GameLabTradeControls.Purchase(shop, arrows, 10);
            if (style != "adaga") yield return GameLabTradeControls.Purchase(shop, ExpeditionArmor, 1);
            yield return GameLabTradeControls.Close();
            yield return ReturnToFarm();

            var bag = (InventoryManager)GameBootstrap.Instance.InventoryManager;
            var equipment = EquipmentManager.Instance;
            var supplies = new GameLabSuppliesControls();
            IEnumerator Equip(string item, EquipmentSlot target)
            {
                int index = Enumerable.Range(0, bag.Capacity).Single(i =>
                    GameLabSuppliesControls.Usable(bag.Slots[i]) && bag.Slots[i].ItemId == item);
                string instance = bag.Slots[index].EffectiveItemInstanceId;
                yield return supplies.Backpack(index, true);
                Assert.AreEqual(instance, equipment.GetEquippedItem(target), item);
            }
            if (weapon != null)
                yield return Equip(weapon, style == "adaga" ? EquipmentSlot.LeftHand : EquipmentSlot.RightHand);
            if (style == "arqueiro")
            {
                yield return Equip(arrows, EquipmentSlot.Ammunition);
                Assert.GreaterOrEqual(bag.GetAmount(arrows), 10);
            }
            if (style == "mago")
            {
                yield return Equip(ExpeditionArmor, EquipmentSlot.Chest);
                var book = PlayerSpellbook.Instance;
                Assert.IsTrue(book.CanCast(spell), spell);
                if (book.PreparedSpellId != spell)
                {
                    yield return Press(KeyCode.K);
                    Assert.AreEqual(ModalType.CharacterEquipment, GameBootstrap.Instance.ModalManager.CurrentModal);
                    yield return Press(KeyCode.C);
                    for (int i = 0; i < book.KnownSpellIds.Count && book.PreparedSpellId != spell; i++)
                        yield return Press(KeyCode.Tab);
                    yield return Press(KeyCode.C);
                    yield return Press(KeyCode.Escape);
                }
                Assert.AreEqual(spell, book.PreparedSpellId);
            }
            else yield return supplies.Prepare();

            if (style != "adaga")
                Assert.That(equipment.GetEquippedItem(EquipmentSlot.Chest), Does.StartWith(ExpeditionArmor));
            var sword = bag.Slots.Single(s => !s.IsEmpty && s.ItemInstanceId == original);
            Assert.AreEqual(style == "mago" || style == "adaga", sword.IsEquipped);
            Debug.Log($"GameLab controls=style style={style} class={InferredClassRuntime.CurrentProfile.TitleId} " +
                $"right={equipment.GetEquippedItem(EquipmentSlot.RightHand)} " +
                $"left={equipment.GetEquippedItem(EquipmentSlot.LeftHand)} chest={equipment.GetEquippedItem(EquipmentSlot.Chest)} " +
                $"arrows={bag.GetAmount(arrows)} spell={PlayerSpellbook.Instance.PreparedSpellId} " +
                $"gold={((PlayerManager)GameBootstrap.Instance.PlayerManager).CurrentGold}");
        }
    }
}
#endif
