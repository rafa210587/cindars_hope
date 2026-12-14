#if UNITY_EDITOR
using CindarsHope.Inventory.Data;
using UnityEditor;
using UnityEngine;

namespace CindarsHope.Editor
{
    [InitializeOnLoad]
    public class ItemDataInitializer
    {
        private const string ItemsPath = "Assets/_Game/Data/Items/";
        private const string InitKey = "ItemDataInitialized";

        static ItemDataInitializer()
        {
            if (!SessionState.GetBool(InitKey, false))
            {
                SessionState.SetBool(InitKey, true);
                EditorApplication.delayCall += GenerateDefaultItems;
            }
        }

        private static void GenerateDefaultItems()
        {
            var itemsDir = "Assets/_Game/Data/Items";
            if (!AssetDatabase.IsValidFolder(itemsDir))
            {
                var parentDir = AssetDatabase.IsValidFolder("Assets/_Game/Data") ? "Assets/_Game/Data" : "Assets/_Game";
                AssetDatabase.CreateFolder(parentDir, "Items");
            }

            CreateSeeds();
            CreateCrops();
            CreateConsumables();
            CreateMaterials();
            CreateRepairKits();

            AssetDatabase.SaveAssets();
        }

        private static void CreateSeeds()
        {
            foreach (var seed in Items.CanonicalItemCatalog.BaseRows())
            {
                if (seed.Category != ItemCategory.Seed) continue;
                CreateItemDataSO(seed.Id, seed.DisplayName, seed.Category, ConsumableSubtype.None,
                    seed.MaxStack, seed.BaseValue, 0, seed.IsEquippable);
            }
        }

        private static void CreateCrops()
        {
            var crops = new[]
            {
                ("item_crop_wheat", "Wheat"),
                ("item_crop_carrot", "Carrot"),
                ("item_crop_moonbean", "Moonbean"),
                ("item_crop_sunpepper", "Sunpepper"),
                ("item_crop_crystal_berry", "Crystal Berry"),
                ("item_crop_starroot", "Starroot"),
            };

            foreach (var (id, name) in crops)
            {
                CreateItemDataSO(id, name, ItemCategory.Crop, ConsumableSubtype.None, 99, 0, 0, false);
            }
        }

        private static void CreateConsumables()
        {
            var consumables = new[]
            {
                ("item_consumable_potion_hp_small", "Small HP Potion", ConsumableSubtype.Potion, 99, 0, 10),
                ("item_consumable_food_bread", "Bread", ConsumableSubtype.Food, 99, 0, 8),
                ("item_consumable_food_carrot_stew", "Carrot Stew", ConsumableSubtype.Food, 99, 0, 6),
                ("item_consumable_food_moonbean_soup", "Moonbean Soup", ConsumableSubtype.BuffFood, 99, 0, 15),
                ("item_consumable_food_spicy_sunpepper", "Spicy Sunpepper", ConsumableSubtype.BuffFood, 99, 0, 20),
                ("item_consumable_food_crystal_jam", "Crystal Jam", ConsumableSubtype.Food, 99, 0, 18),
                ("item_consumable_food_starroot_pie", "Starroot Pie", ConsumableSubtype.BuffFood, 99, 0, 30),
            };

            foreach (var (id, name, subtype, maxStack, baseValue, hunger) in consumables)
            {
                CreateItemDataSO(id, name, ItemCategory.Consumable, subtype, maxStack, baseValue, hunger, true);
            }
        }

        private static void CreateMaterials()
        {
            var materials = new[]
            {
                ("item_material_wood", "Wood"),
                ("item_material_stone", "Stone"),
                ("item_material_copper_ore", "Copper Ore"),
                ("item_material_iron_ore", "Iron Ore"),
            };

            foreach (var (id, name) in materials)
            {
                CreateItemDataSO(id, name, ItemCategory.Material, ConsumableSubtype.None, 99, 0, 0, false);
            }

            // F15: fertilizantes consumidos pelo FarmPlot via FertilizerApplicationService.
            // IDs casam com FertilizerDefinition.GetDefaults().
            CreateItemDataSO("fertilizer_simple", "Fertilizante Simples", ItemCategory.Material, ConsumableSubtype.None, 99, 25, 0, true);
            CreateItemDataSO("fertilizer_improved", "Fertilizante Melhorado", ItemCategory.Material, ConsumableSubtype.None, 99, 60, 0, true);

            // F17: Água Viva da Fonte (BV 0 — anti-exploit de venda em massa, canon WAVE 10).
            CreateItemDataSO("item_consumable_agua_viva", "Agua Viva", ItemCategory.Consumable, ConsumableSubtype.Potion, 3, 0, 20, true);
        }

        private static void CreateRepairKits()
        {
            var repairKits = new[]
            {
                ("item_consumable_repair_kit_basic", "Basic Repair Kit", 50),
                ("item_consumable_repair_kit_standard", "Standard Repair Kit", 100),
                ("item_consumable_repair_kit_superior", "Superior Repair Kit", 200),
            };

            foreach (var (id, name, durabilityRestore) in repairKits)
            {
                CreateRepairKitDataSO(id, name, durabilityRestore);
            }
        }

        private static void CreateItemDataSO(
            string id,
            string displayName,
            ItemCategory category,
            ConsumableSubtype subtype,
            int maxStack,
            int baseValue,
            int hungerRestore,
            bool isEquippable)
        {
            var path = $"{ItemsPath}{id}.asset";
            // On startup the imported object may not yet be available although its asset exists.
            if (System.IO.File.Exists(path)) return;
            var existing = AssetDatabase.LoadAssetAtPath<ItemDataSO>(path);
            if (existing != null)
                return;

            foreach (var guid in AssetDatabase.FindAssets("t:ItemDataSO", new[] { ItemsPath.TrimEnd('/') }))
            {
                var existingPath = AssetDatabase.GUIDToAssetPath(guid);
                existing = AssetDatabase.LoadAssetAtPath<ItemDataSO>(existingPath);
                if (existing != null && existing.Id == id)
                    return;
            }

            var asset = ScriptableObject.CreateInstance<ItemDataSO>();
            asset.Id = id;
            asset.DisplayName = displayName;
            asset.Description = $"Item: {displayName}";
            asset.Category = category;
            asset.ConsumableSubtype = subtype;
            asset.MaxStack = maxStack;
            var canonical = System.Linq.Enumerable.FirstOrDefault(Items.CanonicalItemCatalog.BaseRows(), row => row.Id == id);
            asset.BaseValue = canonical?.BaseValue ?? baseValue;
            asset.HungerRestore = hungerRestore;
            asset.IsEquippable = isEquippable;

            AssetDatabase.CreateAsset(asset, path);
        }

        private static void CreateRepairKitDataSO(string id, string displayName, int durabilityRestore)
        {
            var path = $"{ItemsPath}{id}.asset";
            // On startup the imported object may not yet be available although its asset exists.
            if (System.IO.File.Exists(path)) return;
            var existing = AssetDatabase.LoadAssetAtPath<ItemDataSO>(path);
            if (existing != null)
                return;

            foreach (var guid in AssetDatabase.FindAssets("t:ItemDataSO", new[] { ItemsPath.TrimEnd('/') }))
            {
                var existingPath = AssetDatabase.GUIDToAssetPath(guid);
                existing = AssetDatabase.LoadAssetAtPath<ItemDataSO>(existingPath);
                if (existing != null && existing.Id == id)
                    return;
            }

            var asset = ScriptableObject.CreateInstance<ItemDataSO>();
            asset.Id = id;
            asset.DisplayName = displayName;
            asset.Description = $"Restores {durabilityRestore} durability to equipped items.";
            asset.Category = ItemCategory.Consumable;
            asset.ConsumableSubtype = ConsumableSubtype.RepairKit;
            asset.MaxStack = 99;
            asset.BaseValue = durabilityRestore / 2;
            asset.DurabilityRestoreAmount = durabilityRestore;
            asset.IsEquippable = false;

            AssetDatabase.CreateAsset(asset, path);
        }
    }
}
#endif
