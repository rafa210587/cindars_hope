using System;
using CindarsHope.Farm.Processing;
using System.Collections.Generic;
using CindarsHope.Craft.Data;
using CindarsHope.Foundation;
using CindarsHope.Player;
using CindarsHope.Skills.Runtime;

namespace CindarsHope.Craft
{
    public readonly struct CraftBatchMaterial
    {
        public string ItemId { get; }
        public int Available { get; }
        public int Required { get; }
        public int Missing => Math.Max(0, Required - Available);
        public int Remaining => Math.Max(0, Available - Required);

        internal CraftBatchMaterial(string id, int required, int available)
        { ItemId = id; Required = required; Available = available; }
    }

    public sealed class CraftBatchPreview
    {
        internal CraftingRuntime Owner;
        internal CraftingStation Station;
        internal RecipeDataSO Recipe;
        internal LivingForgeCraftSelection Selection;
        internal long InventoryRevision;
        public int Quantity { get; internal set; }
        public string OutputItemId { get; internal set; }
        public int OutputAmount { get; internal set; }
        public float DurationSeconds { get; internal set; }
        public int StaminaCost { get; internal set; }
        public IReadOnlyList<CraftBatchMaterial> Materials { get; internal set; } = Array.Empty<CraftBatchMaterial>();
        public string FailureReason { get; internal set; } = string.Empty;
        public bool CanStart => string.IsNullOrEmpty(FailureReason);

        internal CraftBatchPreview Block(string reason)
        { FailureReason = reason; return this; }

        internal bool Matches(CraftBatchPreview next)
        {
            if (!CanStart || !next.CanStart || InventoryRevision != next.InventoryRevision || OutputItemId != next.OutputItemId
                || OutputAmount != next.OutputAmount || DurationSeconds != next.DurationSeconds
                || StaminaCost != next.StaminaCost || Materials.Count != next.Materials.Count) return false;
            for (int i=0;i<Materials.Count;i++)
                if (Materials[i].ItemId != next.Materials[i].ItemId || Materials[i].Available != next.Materials[i].Available
                    || Materials[i].Required != next.Materials[i].Required) return false;
            return true;
        }
    }

    public sealed partial class CraftingRuntime
    {
        private float CraftTimeMultiplier() => DerivedFollowupFormulas.CraftTimeMultiplier(PlayerVitalsApplier.CraftTimeReductionSource?.Invoke() ?? 0f);

        public CraftBatchPreview PreviewBatch(CraftingStation station, RecipeDataSO recipe, int quantity,
            LivingForgeCraftSelection selection = default)
        {
            var preview = new CraftBatchPreview { Owner=this, Station=station, Recipe=recipe, Selection=selection,
                Quantity=quantity, OutputItemId=recipe?.OutputItemId, InventoryRevision=_inventoryManager?.Revision ?? -1 };
            if (station == null || recipe == null || _inventoryManager == null) return preview.Block("Station is unavailable.");
            if (!string.IsNullOrEmpty(recipe.ProcessingStationId))
            {
                if (!IsFarmWorkshop(station) || quantity!=1 || selection.IsSelected ||
                    !ProcessingRecipeCatalog.TryGetByStation(recipe.ProcessingStationId,out var process))
                    return preview.Block("Station is unavailable.");
                var service=FarmProcessingStationService.Instance;
                var job=service?.GetJob(recipe.ProcessingStationId);
                preview.OutputItemId=process.OutputItemId;
                preview.OutputAmount=job?.OutputQuantity??process.OutputQuantity;
                var input=new CraftBatchMaterial(process.InputItemId,job==null?process.InputQuantity:0,
                    _inventoryManager.GetEligibleAmount(process.InputItemId));
                preview.Materials=new[]{input};
                if(service==null)return preview.Block("Station is unavailable.");
                if(job!=null && job.State!=ProcessingJobState.ReadyToCollect)return preview.Block("Station is busy.");
                if(job==null && input.Missing>0)return preview.Block("Missing materials.");
                if(job!=null && !_inventoryManager.CanAddItem(preview.OutputItemId,preview.OutputAmount))return preview.Block("Inventory is full for crafted output.");
                return preview;
            }
            long output = (long)recipe.OutputAmount*quantity, baseCost=(long)recipe.StaminaCost*quantity;
            if (quantity<=0 || output<=0 || output>int.MaxValue || baseCost<0 || baseCost>int.MaxValue)
                return preview.Block("Invalid batch size.");
            preview.OutputAmount=(int)output;
            preview.DurationSeconds=recipe.CraftTimeSeconds*CraftTimeMultiplier()*quantity;
            if (float.IsNaN(preview.DurationSeconds) || float.IsInfinity(preview.DurationSeconds)) return preview.Block("Invalid batch size.");
            preview.StaminaCost = _staminaManager == null ? 0 : WorkStaminaCostModifierProvider.PreviewCost(
                WorkStaminaChannel.Crafting,(int)baseCost,transform.position.x,transform.position.y,station.StationInstanceId);
            if (!station.TryBuildRequirements(recipe,_inventoryManager,quantity,selection,null,out var requirements,out var reason))
                return preview.Block(reason);
            var rows=new List<CraftBatchMaterial>(requirements.Count);
            string missing=null;
            foreach (var need in requirements)
            {
                var row=new CraftBatchMaterial(need.ItemId,need.Amount,_inventoryManager.GetEligibleAmount(need.ItemId));
                rows.Add(row);
                if (row.Missing>0 && missing==null) missing=row.ItemId;
            }
            preview.Materials=rows.AsReadOnly();
            if (!station.CanStartCraft(recipe,out reason)) return preview.Block(reason);
            if (!_inventoryManager.TryGetItemData(recipe.OutputItemId,out var outputItem)) return preview.Block("Craft output is unavailable.");
            if (outputItem.MaxStack==1 && recipe.OutputAmount!=1) return preview.Block("Non-stackable crafted output must have amount one.");
            if (selection.IsSelected)
            {
                if (quantity!=1) return preview.Block("Living Forge applies to one craft.");
                if (!IsLivingForgeChargeAvailable) return preview.Block("Living Forge charge is unavailable for this day.");
                if (!LivingForgeCapstoneResolver.TryPrepare(LivingForgeRank,selection,outputItem,recipe.OutputAmount,
                    ResolveBaseDurability(recipe.OutputItemId) ?? 0,out var forge,out reason)) return preview.Block(reason);
                preview.OutputItemId=forge.OutputItemId;
                if (!_inventoryManager.TryGetItemData(forge.OutputItemId,out _)) return preview.Block("Selected Living Forge output variant is unavailable.");
            }
            if (missing!=null) return preview.Block("Missing ingredient "+missing+".");
            if (rows.Count==0) return preview.Block("Recipe has no ingredients.");
            if (_staminaManager!=null && _staminaManager.CurrentStamina<preview.StaminaCost) return preview.Block("Not enough stamina.");
            if (!CraftingStation.TryPrepareOriginCraft(requirements,_inventoryManager,preview.OutputAmount,out var batch,out _,quantity))
                return preview.Block("Ingredient origin could not be preserved.");
            if (recipe.IsInstantaneous && !_inventoryManager.CanAddAfterRemoval(batch,preview.OutputItemId,preview.OutputAmount))
                return preview.Block("Inventory is full for crafted output.");
            return preview;
        }

        public bool TryConfirmBatch(CraftBatchPreview preview, out string failureReason)
        {
            failureReason="Workshop conditions changed. Review again.";
            if (preview==null || preview.Owner!=this) return false;
            if (!preview.CanStart) { failureReason=preview.FailureReason; return false; }
            var current=PreviewBatch(preview.Station,preview.Recipe,preview.Quantity,preview.Selection);
            if (!preview.Matches(current)) return false;
            if(!string.IsNullOrEmpty(preview.Recipe.ProcessingStationId))
            {
                var service=FarmProcessingStationService.Instance;
                string id=preview.Recipe.ProcessingStationId;
                return service!=null && (service.HasActiveJob(id)
                    ? service.TryCollect(id,out failureReason) : service.TryStartJob(id,out failureReason));
            }
            return StartBatch(preview.Station,preview.Recipe,preview.Selection,preview.Quantity,out failureReason);
        }
    }
}
