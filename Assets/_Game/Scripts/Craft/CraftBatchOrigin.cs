using System;
using System.Collections.Generic;
using CindarsHope.Inventory;

namespace CindarsHope.Craft
{
    // Consuming a lot of materials should produce the same origin as making identical
    // recipes consecutively. A purchased unit in the last craft must not taint earlier ones.
    internal static class CraftBatchOrigin
    {
        private sealed class InputCursor
        {
            internal List<ItemOriginLot> Lots;
            internal int UnitsPerCraft;
            internal int Liquidation;
            internal int Index;
            internal int HomogeneousCrafts => Lots[Index].Quantity / UnitsPerCraft;

            internal ItemOriginDerivation.Input ReadOne()
            {
                var used = new List<ItemOriginLot>();
                int needed = UnitsPerCraft;
                while (needed > 0)
                {
                    var source = Lots[Index];
                    int taken = Math.Min(needed,source.Quantity);
                    ItemOriginLot.Append(used,source.Copy(taken));
                    source.Quantity -= taken;
                    needed -= taken;
                    if (source.Quantity == 0) Index++;
                }
                return new ItemOriginDerivation.Input(used,Liquidation);
            }

            internal void SkipIdentical(int count)
            {
                if (count == 0) return;
                var source = Lots[Index];
                source.Quantity -= UnitsPerCraft*count;
                if (source.Quantity == 0) Index++;
            }
        }

        internal static bool TryDerive(List<ItemOriginDerivation.Input> selected,int output,int quantity,out List<ItemOriginLot> result)
        {
            result = null;
            if (quantity <= 0 || output % quantity != 0) return false;
            var cursors = new List<InputCursor>(selected.Count);
            foreach (var source in selected)
            {
                int total = 0;
                foreach (var lot in source.Lots) total += lot.Quantity;
                if (total <= 0 || total % quantity != 0) return false;
                cursors.Add(new InputCursor { Lots=ItemOriginLot.CopyLots(source.Lots),UnitsPerCraft=total/quantity,Liquidation=source.NormalUnitLiquidationGold });
            }
            var produced=new List<ItemOriginLot>();
            for (int remaining=quantity; remaining>0;)
            {
                int same=remaining;
                var inputs=new List<ItemOriginDerivation.Input>(cursors.Count);
                foreach (var cursor in cursors)
                {
                    same=Math.Min(same,cursor.HomogeneousCrafts);
                    inputs.Add(cursor.ReadOne());
                }
                if (!ItemOriginDerivation.TryDerive(inputs,output/quantity,out var units)) return false;
                int repeats=units.Count == 1 ? Math.Max(1,same) : 1;
                foreach (var lot in units) ItemOriginLot.Append(produced,lot.Copy(lot.Quantity*repeats));
                foreach (var cursor in cursors) cursor.SkipIdentical(repeats-1);
                remaining-=repeats;
            }
            result=produced;
            return true;
        }
    }
}
