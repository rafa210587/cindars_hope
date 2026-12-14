using CindarsHope.Core.Data;
using UnityEngine;

namespace CindarsHope.Craft.Data
{
    [System.Serializable]
    public sealed class WorkshopLedgerEntry
    {
        public WorkshopType StationType;
        public string StationId;
        public string Portuguese;
        public string English;
    }

    [CreateAssetMenu(fileName = "RecipeDatabase", menuName = "CindarsHope/Database/Recipes")]
    public class RecipeDatabaseSO : DataRegistrySO<RecipeDataSO>
    {
        public WorkshopLedgerEntry[] WorkshopStations;
        public int MaxWorkshopLevel;
        public int GoldPerLevel;
        public string UpgradeMaterialId;
        public int UpgradeMaterialAmount;
    }
}
