#if UNITY_EDITOR
using CindarsHope.Inventory.Data;
using UnityEditor;
using UnityEngine;

namespace CindarsHope.Editor
{
    public static class ItemDataGenerator
    {
        private const string ItemsPath = "Assets/_Game/Data/Items/";

        public static void CreateItemExamples()
        {
            CreateSeeds();
            CreateCrops();
            CreateConsumables();
            CreateMaterials();

            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();
            Debug.Log("Item examples created successfully!");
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
                ("item_crop_wheat", "Wheat", 12),
                ("item_crop_carrot", "Carrot", 14),
                ("item_crop_moonbean", "Moonbean", 24),
                ("item_crop_sunpepper", "Sunpepper", 30),
                ("item_crop_crystal_berry", "Crystal Berry", 48),
                ("item_crop_starroot", "Starroot", 38),
            };

            foreach (var (id, name, value) in crops)
            {
                CreateItemDataSO(id, name, ItemCategory.Crop, ConsumableSubtype.None, 99, value, 0, false);
            }
        }

        private static void CreateConsumables()
        {
            var consumables = new[]
            {
                ("item_consumable_potion_hp_small", "Small HP Potion", ConsumableSubtype.Potion, 99, 40, 10),
                ("item_consumable_food_bread", "Bread", ConsumableSubtype.Food, 99, 20, 8),
                ("item_consumable_food_carrot_stew", "Carrot Stew", ConsumableSubtype.Food, 99, 0, 6),
                ("item_consumable_food_moonbean_soup", "Moonbean Soup", ConsumableSubtype.BuffFood, 99, 0, 15),
                ("item_consumable_food_spicy_sunpepper", "Spicy Sunpepper", ConsumableSubtype.BuffFood, 99, 0, 20),
                ("item_consumable_food_crystal_jam", "Crystal Jam", ConsumableSubtype.Food, 99, 0, 18),
                ("item_consumable_food_starroot_pie", "Starroot Pie", ConsumableSubtype.BuffFood, 99, 0, 30),
            };

            foreach (var (id, name, subtype, maxStack, baseValue, hunger) in consumables)
            {
                var asset = CreateItemDataSO(id, name, ItemCategory.Consumable, subtype, maxStack, baseValue, hunger, true);
                asset.ConsumableSubtype = subtype;
            }
        }

        private static void CreateMaterials()
        {
            var materials = new[]
            {
                ("item_material_wood", "Wood", 3),
                ("item_material_stone", "Stone", 2),
                ("item_material_copper_ore", "Copper Ore", 1),
                ("item_material_iron_ore", "Iron Ore", 15),
            };

            foreach (var (id, name, value) in materials)
            {
                CreateItemDataSO(id, name, ItemCategory.Material, ConsumableSubtype.None, 99, value, 0, false);
            }
        }

        private static ItemDataSO CreateItemDataSO(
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
            var existing = AssetDatabase.LoadAssetAtPath<ItemDataSO>(path);
            if (existing != null)
            {
                return existing;
            }

            foreach (var guid in AssetDatabase.FindAssets("t:ItemDataSO", new[] { ItemsPath.TrimEnd('/') }))
            {
                var existingPath = AssetDatabase.GUIDToAssetPath(guid);
                existing = AssetDatabase.LoadAssetAtPath<ItemDataSO>(existingPath);
                if (existing != null && existing.Id == id)
                {
                    return existing;
                }
            }

            var asset = ScriptableObject.CreateInstance<ItemDataSO>();
            asset.Id = id;
            asset.DisplayName = displayName;
            asset.Description = $"Item: {displayName}";
            asset.Category = category;
            asset.ConsumableSubtype = subtype;
            asset.MaxStack = maxStack;
            asset.BaseValue = baseValue;
            asset.HungerRestore = hungerRestore;
            asset.IsEquippable = isEquippable;

            AssetDatabase.CreateAsset(asset, path);
            return asset;
        }
    }
}
#endif
