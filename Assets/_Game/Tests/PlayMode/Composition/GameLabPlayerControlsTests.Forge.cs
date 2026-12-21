#if UNITY_EDITOR
using System.Collections;
using System.Linq;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Craft;
using CindarsHope.Craft.Events;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.UI;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed partial class GameLabPlayerControlsTests
    {
        static IEnumerator ForgeTraining()
        {
            const string ore = "item_material_iron_ore";
            const string recipe = "recipe_forge_iron_sword";
            const int cost = 2;
            string original = EquippedSword();
            // Ozzra stocks ore at an indoor counter. Dagna works away from her house.
            yield return Visit("npc_ozzra");
            yield return GameLabTradeControls.Buy("shop_ozzra", ore, cost);
            yield return ReturnToFarm();

            var game = GameBootstrap.Instance;
            var bag = (InventoryManager)game.InventoryManager;
            int materials = bag.GetAmount(ore);
            Assert.GreaterOrEqual(materials, cost);
            int before = bag.GetAmount(ReplacementSword);
            var existing = bag.Slots.Where(s => !s.IsEmpty).Select(s => s.ItemInstanceId).ToHashSet();
            var forge = SceneManager.GetActiveScene().GetRootGameObjects()
                .SelectMany(root => root.GetComponentsInChildren<CraftingPoint>())
                .Single(p => p.StationInstanceId == "farm_forge_01");
            yield return Approach(forge);
            yield return new WaitForFixedUpdate();
            yield return Press(KeyCode.E);
            Assert.AreEqual(ModalType.Crafting, game.ModalManager.CurrentModal);
            yield return WorkshopClick(recipe);

            // Leave the modal while the job runs. JobAction cancels an unfinished batch.
            bool ready = false;
            void Completed(CraftingJobCompletedEvent e)
            {
                if (e.StationInstanceId == forge.StationInstanceId && e.RecipeId == recipe) ready = true;
            }
            GameEventBus.Subscribe<CraftingJobCompletedEvent>(Completed);
            try
            {
                yield return WorkshopClick("ConfirmBatch");
                Assert.AreEqual(materials - cost, bag.GetAmount(ore), "Consumo de minério");
                yield return WorkshopClick("CloseDialog");
                float until = Time.realtimeSinceStartup + 20;
                while (!ready && Time.realtimeSinceStartup < until) yield return null;
                Assert.IsTrue(ready, "A forja não terminou a espada");
            }
            finally { GameEventBus.Unsubscribe<CraftingJobCompletedEvent>(Completed); }

            Assert.AreEqual(before, bag.GetAmount(ReplacementSword), "Entrega antes da coleta");
            yield return Press(KeyCode.E);
            yield return WorkshopClick("JobAction");
            yield return WorkshopClick("CloseDialog");
            Assert.AreEqual(ModalType.None, game.ModalManager.CurrentModal);
            Assert.AreEqual(before + 1, bag.GetAmount(ReplacementSword));
            Assert.AreEqual(materials - cost, bag.GetAmount(ore));
            var sword = bag.Slots.Single(s => !s.IsEmpty && s.ItemId == ReplacementSword && !existing.Contains(s.ItemInstanceId));
            Assert.IsTrue(ItemInstanceIdUtility.IsForItem(ReplacementSword, sword.ItemInstanceId));
            Assert.IsFalse(sword.IsEquipped);
            Assert.AreEqual(original, EquippedSword());
            Debug.Log($"GameLab controls=forge recipe={recipe} oreBefore={materials} oreAfter={bag.GetAmount(ore)} " +
                $"item={ReplacementSword} instance={sword.ItemInstanceId} equipped={original}");
        }

        static IEnumerator WorkshopClick(string name)
        {
            var canvas = Resources.FindObjectsOfTypeAll<Canvas>()
                .Single(c => c.isActiveAndEnabled && c.name == "WorkshopCanvas");
            var button = canvas.GetComponentsInChildren<Button>().SingleOrDefault(b => b.name == name);
            Assert.IsTrue(button && button.isActiveAndEnabled && button.IsInteractable(), "Controle da oficina indisponível " + name);
            button.onClick.Invoke();
            yield return null;
        }
    }
}
#endif
