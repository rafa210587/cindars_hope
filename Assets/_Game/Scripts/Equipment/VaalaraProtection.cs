using System;
using CindarsHope.Foundation;
using CindarsHope.Inventory;

namespace CindarsHope.Equipment
{
    // Canonical armor and shield families from the Vaalara prototype (Baselines §§25–27).
    public readonly struct VaalaraProtection
    {
        public readonly int Defense;
        public readonly float PhysicalResistance, GuardBonus, MovementFactor, RegenFactor, DodgePenalty;
        private VaalaraProtection(int defense,float resistance,float guard,float movement,float regen,float dodge)
        {Defense=defense;PhysicalResistance=resistance;GuardBonus=guard;MovementFactor=movement;RegenFactor=regen;DodgePenalty=dodge;}

        public static VaalaraProtection Read(Func<EquipmentSlot,string> read)
        {
            string Id(EquipmentSlot slot)=>ItemInstanceIdUtility.GetItemId(read(slot))??string.Empty;
            var armor=Id(EquipmentSlot.Chest);
            var shield=Id(EquipmentSlot.Shield);
            if(string.IsNullOrEmpty(shield))shield=Id(EquipmentSlot.LeftHand);
            int defense=0;float resist=0,guard=0,armorMove=0,armorRegen=0,dodge=0,shieldMove=0,shieldRegen=0;
            if(armor.StartsWith("item_shop_armor_leather",StringComparison.Ordinal) || armor.StartsWith("item_armor_light_",StringComparison.Ordinal)){defense=6;resist=.03f;}
            else if(armor.StartsWith("item_armor_medium_",StringComparison.Ordinal)){defense=12;resist=.06f;armorMove=.04f;armorRegen=.05f;dodge=.05f;}
            else if(armor.StartsWith("item_armor_heavy_",StringComparison.Ordinal)){defense=20;resist=.10f;armorMove=.10f;armorRegen=.12f;dodge=.12f;}
            else if(armor.StartsWith("item_armor_robe_",StringComparison.Ordinal)){defense=4;resist=.01f;}
            if(defense>0)
            {
                if(armor.Contains("_studded")||armor.Contains("_steel"))defense+=2;
                else if(armor.Contains("_arcane"))defense+=1;
                else if(armor.Contains("_mithril")||armor.Contains("_bromecian"))defense+=5;
                else if(armor.Contains("_blackstone")||armor.Contains("_meteoric"))defense+=7;
            }
            if(shield.StartsWith("item_shield_buckler",StringComparison.Ordinal)){defense+=2;guard=.12f;}
            else if(shield.StartsWith("item_shield_round",StringComparison.Ordinal)||shield.StartsWith("item_shield_bromecian",StringComparison.Ordinal))
            {defense+=5;guard=.22f;shieldMove=.03f;shieldRegen=.03f;}
            else if(shield.StartsWith("item_shield_tower",StringComparison.Ordinal)){defense+=10;guard=.35f;shieldMove=.10f;shieldRegen=.10f;}
            return new VaalaraProtection(defense,resist,guard,(1-armorMove)*(1-shieldMove),(1-armorRegen)*(1-shieldRegen),dodge);
        }
    }
}
