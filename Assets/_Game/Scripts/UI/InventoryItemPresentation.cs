using System;
using System.Collections.Generic;
using CindarsHope.Inventory.Data;
using UnityEngine;

namespace CindarsHope.UI
{
    public static class InventoryItemPresentation
    {
        private static readonly Dictionary<string, int> Indices = new Dictionary<string, int>(StringComparer.Ordinal);
        private static readonly List<string[]> Rows = new List<string[]>();
        private static readonly Dictionary<int, Sprite> Icons = new Dictionary<int, Sprite>();
        private static Texture2D _atlas;
        private static bool _loaded;

        private static void Load()
        {
            if (_loaded) return;
            var catalog = Resources.Load<TextAsset>("InventoryItems");
            if (catalog != null)
            {
                foreach (var line in catalog.text.Split('\n'))
                {
                    if (string.IsNullOrWhiteSpace(line)) continue;
                    var fields = line.TrimEnd('\r').Split('\t');
                    Indices.Add(fields[0], Rows.Count);
                    Rows.Add(fields);
                }
            }
            _atlas = Resources.Load<Texture2D>("InventoryItemIcons");
            _loaded = true;
        }

        public static bool TryName(string id, bool english, out string name)
        {
            Load();
            if (id != null && Indices.TryGetValue(id, out var index))
            {
                name = Rows[index][english ? 2 : 1];
                return true;
            }
            name = null;
            return false;
        }

        public static string Name(ItemDataSO item, bool english)
        {
            if (item != null && TryName(item.Id, english, out var name))
                return name;
            if (item != null && !string.IsNullOrWhiteSpace(item.DisplayName))
                return item.DisplayName;
            return english ? "Unknown item" : "Item desconhecido";
        }

        public static Sprite Icon(ItemDataSO item)
        {
            if (item != null && item.Icon != null) return item.Icon;
            Load();
            if (_atlas == null) return null;
            int i = item != null && item.Id != null && Indices.TryGetValue(item.Id, out var found) ? found : Rows.Count;
            if (Icons.TryGetValue(i, out var cached)) return cached;
            const int cell = 32;
            int columns = _atlas.width / cell;
            var rect = new Rect(i % columns * cell, _atlas.height - (i / columns + 1) * cell, cell, cell);
            var sprite = Sprite.Create(_atlas, rect, new Vector2(.5f, .5f), cell, 0, SpriteMeshType.FullRect);
            sprite.name = i == Rows.Count ? "unknown" : Rows[i][0];
            Icons[i] = sprite;
            return sprite;
        }
    }
}
