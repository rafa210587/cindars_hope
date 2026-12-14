using CindarsHope.Localization;
using System.Globalization;
using System.Text;
using CindarsHope.Inventory.Data;

namespace CindarsHope.UI.Shop
{
    public static class ItemDisplayNameFormatter
    {
        private const int MaximumRowNameLength = 22;

        private static readonly string[] TechnicalPrefixes =
        {
            "item_shop_",
            "item_consumable_",
            "item_material_",
            "item_crop_",
            "item_seed_",
            "item_",
            "weapon_",
            "equipment_"
        };

        public static string GetShortName(ItemDataSO item)
        {
            var name = GetFullName(item);
            return name.Length <= MaximumRowNameLength
                ? name
                : name.Substring(0, MaximumRowNameLength - 3) + "...";
        }

        public static string GetFullName(ItemDataSO item)
        {
            if (item == null)
            {
                return LocalizationService.Text("Item desconhecido", "Unknown item");
            }

            if (InventoryItemPresentation.TryName(item.Id, LocalizationService.IsEnglish, out var alias))
            {
                return alias;
            }

            if (!string.IsNullOrWhiteSpace(item.DisplayName))
            {
                return LocalizationService.Display(item.DisplayName.Trim());
            }

            var id = item.Id ?? string.Empty;
            foreach (var prefix in TechnicalPrefixes)
            {
                if (id.StartsWith(prefix))
                {
                    id = id.Substring(prefix.Length);
                    break;
                }
            }

            var words = id.Split('_');
            var formatted = new StringBuilder();
            foreach (var word in words)
            {
                if (string.IsNullOrWhiteSpace(word))
                {
                    continue;
                }

                if (formatted.Length > 0)
                {
                    formatted.Append(' ');
                }

                formatted.Append(CultureInfo.CurrentCulture.TextInfo.ToTitleCase(word));
            }

            return formatted.Length > 0 ? formatted.ToString() : "Item";
        }

        public static string GetDetails(ItemDataSO item)
        {
            return GetTooltip(item);
        }

        public static string GetTooltip(ItemDataSO item)
        {
            if (item == null)
            {
                return string.Empty;
            }

            var description = string.IsNullOrWhiteSpace(item.Description) ? "Sem descrição." : item.Description.Trim();
            return string.Format(LocalizationService.Text("{0}\nCategoria: {1}\nValor base: {2}g\n{3}", "{0}\nCategory: {1}\nBase value: {2}g\n{3}"), GetFullName(item), LocalizationService.Display(item.Category.ToString()), item.BaseValue, LocalizationService.Display(description));
        }
    }
}
