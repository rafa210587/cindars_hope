using System;
using System.Collections.Generic;
using CindarsHope.Combat;
using CindarsHope.Combat.Weapon;
using CindarsHope.Core.Data;
using CindarsHope.Equipment;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Inventory.Data;
using CindarsHope.Localization;
using CindarsHope.Player.Progression;
using CindarsHope.Skills.Runtime;
using UnityEngine;

namespace CindarsHope.UI.Equipment
{
    public enum EquipmentPurchasePreview
    {
        None,
        OfferAgainstEquipped,
        OfferAgainstOffer
    }

    public sealed class CharacterSwapStat
    {
        public string Label { get; }
        internal string Key { get; }
        public float Before { get; }
        public float After { get; }
        public string Unit { get; }
        public int Decimals { get; }
        public bool HigherIsBetter { get; }
        public bool BeforeAvailable { get; }
        public bool AfterAvailable { get; }
        public bool IsDurability { get; }

        internal CharacterSwapStat(string label, float before, float after, string unit, int decimals, bool higherIsBetter,
            bool beforeAvailable = true, bool afterAvailable = true, bool isDurability = false, string key = null)
        {
            Label = label;
            Key = key;
            Before = before;
            After = after;
            Unit = unit;
            Decimals = decimals;
            HigherIsBetter = higherIsBetter;
            BeforeAvailable = beforeAvailable;
            AfterAvailable = afterAvailable;
            IsDurability = isDurability;
        }
    }

    public static class CharacterSwapProjection
    {
        private static readonly EquipmentSlot[] AccessorySlots = { EquipmentSlot.Ring1, EquipmentSlot.Ring2, EquipmentSlot.Accessory };
        private static string T(string pt, string en) => LocalizationService.Text(pt, en);

        public static IReadOnlyList<CharacterSwapStat> Build(EquipmentSlot slot, string candidateInstanceId,
            ItemDataSO candidate, EquipmentManager equipment, InventoryManager inventory, WeaponDatabaseSO weapons,
            PlayerProgressionManager progression, List<SkillPassiveModifier> modifiers = null, string baselineInstanceId = null, ItemDataSO baseline = null,
            EquipmentPurchasePreview purchasePreview = EquipmentPurchasePreview.None)
        {
            var rows = new List<CharacterSwapStat>();
            if (equipment == null || slot == EquipmentSlot.None) return rows;
            bool removing = candidate == null && string.IsNullOrEmpty(candidateInstanceId);
            if (!removing && (candidate == null || ItemInstanceIdUtility.GetItemId(candidateInstanceId) != candidate.Id
                || !EquipmentSlotRules.IsCompatibleWithEquipmentSlot(candidate,slot) || !equipment.CanReplace(slot,candidateInstanceId))) return rows;
            if (!string.IsNullOrEmpty(baselineInstanceId))
            {
                string baseId = ItemInstanceIdUtility.GetItemId(baselineInstanceId);
                if (baseline == null && inventory != null) inventory.TryGetItemData(baseId,out baseline);
                if (baseline == null || baseline.Id != baseId || !EquipmentSlotRules.IsCompatibleWithEquipmentSlot(baseline,slot)
                    || !equipment.CanReplace(slot,baselineInstanceId)) return rows;
            }
            string Current(EquipmentSlot which) => which == slot && !string.IsNullOrEmpty(baselineInstanceId)
                ? baselineInstanceId : equipment.GetEquippedItem(which);
            var displaced = equipment.DisplacedSlot(slot,candidateInstanceId);
            string Preview(EquipmentSlot which) => which == slot ? candidateInstanceId : which == displaced ? null : Current(which);
            ItemDataSO Item(string instance)
            {
                if (string.IsNullOrEmpty(instance)) return null;
                var id = ItemInstanceIdUtility.GetItemId(instance);
                if (candidate != null && id == candidate.Id) return candidate;
                if (baseline != null && id == baseline.Id) return baseline;
                return inventory != null && inventory.TryGetItemData(id,out var definition) ? definition : null;
            }
            WeaponDataSO Weapon(string instance)
            {
                if (string.IsNullOrEmpty(instance) || weapons == null) return null;
                var item = Item(instance);
                var id = item == null ? instance : item.WeaponId;
                return !string.IsNullOrEmpty(id) && weapons.TryGetById(id,out var data) ? data : null;
            }
            var passives = modifiers ?? DomainManagerRegistry.Get<ISkillTreeRuntime>()?.GetAllActivePassiveModifiers();
            int Attribute(PlayerAttributeType type) => progression == null ? 0 : type switch
            {
                PlayerAttributeType.Strength => progression.Strength, PlayerAttributeType.Dexterity => progression.Dexterity,
                PlayerAttributeType.Intelligence => progression.Intelligence, PlayerAttributeType.Willpower => progression.Willpower,
                PlayerAttributeType.Constitution => progression.Constitution, PlayerAttributeType.Breath => progression.Breath, _ => 0
            };
            bool freshBaseline = purchasePreview == EquipmentPurchasePreview.OfferAgainstOffer && baseline?.MaxStack == 1;
            bool freshCandidate = purchasePreview != EquipmentPurchasePreview.None && candidate?.MaxStack == 1;
            bool Broken(EquipmentSlot hand, string instance, bool fresh) =>
                !(hand == slot && fresh) && !string.IsNullOrEmpty(instance) && equipment.IsItemBroken(instance);
            PlayerCombatStatsProvider Stats(Func<EquipmentSlot,string> get, bool fresh)
            {
                // Preview a normal hit without consuming a combat RNG roll or installing event listeners.
                var stats = new PlayerCombatStatsProvider(() => Attribute(PlayerAttributeType.Strength), () => passives,
                    critRoll: () => 1f, subscribeToEvents: false) { AttributeSource = Attribute };
                stats.ConfigureCombatEquipment(s => Weapon(get(s)), s => Broken(s, get(s), fresh),
                    s => Item(get(s))?.Category == ItemCategory.Shield || (s==EquipmentSlot.LeftHand && !string.IsNullOrEmpty(get(EquipmentSlot.Shield))), s => string.IsNullOrEmpty(get(s)) && (s!=EquipmentSlot.LeftHand || string.IsNullOrEmpty(get(EquipmentSlot.Shield))));
                return stats;
            }
            if (slot == EquipmentSlot.LeftHand || slot == EquipmentSlot.RightHand || slot==EquipmentSlot.Ammunition || slot==EquipmentSlot.Shield || slot==EquipmentSlot.Chest)
            {
                using var before = Stats(Current, freshBaseline);
                using var after = Stats(Preview, freshCandidate);
                foreach (var hand in new[] { EquipmentSlot.RightHand, EquipmentSlot.LeftHand })
                {
                    var previous = Weapon(Current(hand));
                    var next = Weapon(Preview(hand));
                    if (Broken(hand, Current(hand), freshBaseline)) previous = null;
                    if (Broken(hand, Preview(hand), freshCandidate)) next = null;
                    var prefix = hand == EquipmentSlot.LeftHand ? T("Esquerda · ", "Left · ") : T("Direita · ", "Right · ");
                    bool Melee(WeaponDataSO w) => PassiveCombatModifierAdapter.IsMelee(w);
                    bool Bow(WeaponDataSO w) => w != null && w.Type == WeaponType.Bow;
                    bool Attacks(WeaponDataSO w) => Melee(w) || Bow(w);

                    void Row(string label, Func<WeaponDataSO,bool> available, Func<PlayerCombatStatsProvider,WeaponDataSO,float> read,
                        string unit = "", int decimals = 0, bool higher = true, string key = null)
                    {
                        bool was = available(previous), will = available(next);
                        if (!was && !will) return;
                        float a = was ? read(before,previous) : 0;
                        float b = will ? read(after,next) : 0;
                        if (hand == slot || was != will || !Mathf.Approximately(a,b))
                            rows.Add(new CharacterSwapStat(prefix+label,a,b,unit,decimals,higher,was,will,key:key));
                    }

                    Row(T("Dano da arma · golpe leve","Weapon damage · light hit"),Melee,
                        (stats,w) => stats.FinalMeleeDamage(w,hand,AttackWeight.Light,false,out _),key:"light");
                    Row(T("Dano da arma · golpe pesado","Weapon damage · heavy hit"),Melee,
                        (stats,w) => stats.FinalMeleeDamage(w,hand,AttackWeight.Heavy,false,out _),key:"heavy");
                    Row(T("Vigor por golpe leve","Light attack stamina cost"),Attacks,(_,w) =>
                        PlayerCombatStatsProvider.WeaponStaminaCost(w,AttackWeight.Light),higher:false);
                    Row(T("Dano base do arco","Base bow damage"),Bow,(_,w) => w.BaseDamage);
                    var opposite = hand == EquipmentSlot.LeftHand ? EquipmentSlot.RightHand : EquipmentSlot.LeftHand;
                    bool Shot(WeaponDataSO bow,string ammoInstance,PlayerCombatStatsProvider stats,bool purchasingAmmo,out int damage)
                    {
                        damage = 0;
                        if(string.IsNullOrEmpty(ammoInstance) && bow!=null && bow.UsesVaalaraStrikeProfile && inventory!=null)
                        {
                            if(inventory.HasItem(ArrowBallisticsResolver.ArrowWoodId,1))ammoInstance=ArrowBallisticsResolver.ArrowWoodId;
                            else if(inventory.HasItem(ArrowBallisticsResolver.ArrowBasicId,1))ammoInstance=ArrowBallisticsResolver.ArrowBasicId;
                        }
                        var ammo = Item(ammoInstance);
                        if (!Bow(bow) || ammo == null || ammo.Category != ItemCategory.Ammo)
                            return false;
                        if (!purchasingAmmo && (inventory == null || !inventory.HasItem(ammo.Id,1)))
                            return false;
                        damage = stats.FinalBowDamage(bow,ArrowBallisticsResolver.Resolve(ammo).ArrowDamage,hand,false,out _);
                        return true;
                    }
                    bool baselineAmmoOffer = opposite == slot && purchasePreview == EquipmentPurchasePreview.OfferAgainstOffer;
                    bool candidateAmmoOffer = opposite == slot && purchasePreview != EquipmentPurchasePreview.None;
                    string oldAmmo=Current(EquipmentSlot.Ammunition),newAmmo=Preview(EquipmentSlot.Ammunition);
                    bool couldShoot=Shot(previous,string.IsNullOrEmpty(oldAmmo)?Current(opposite):oldAmmo,before,baselineAmmoOffer || (slot==EquipmentSlot.Ammunition && purchasePreview==EquipmentPurchasePreview.OfferAgainstOffer),out int oldShot);
                    bool canShoot=Shot(next,string.IsNullOrEmpty(newAmmo)?Preview(opposite):newAmmo,after,candidateAmmoOffer || (slot==EquipmentSlot.Ammunition && purchasePreview!=EquipmentPurchasePreview.None),out int newShot);
                    if ((couldShoot || canShoot) && (hand == slot || couldShoot != canShoot || oldShot != newShot))
                        rows.Add(new CharacterSwapStat(prefix+T("Dano com flecha · sem crítico","Arrow hit · noncritical"),
                            oldShot,newShot,"",0,true,couldShoot,canShoot,key:"shot"));
                    Row(T("Intervalo de ataques","Attack interval"),Attacks,(stats,w) => Bow(w) ?
                        stats.FinalBowRecovery(CooldownHelper.CalculateWeaponCooldown(w),hand) :
                        stats.FinalMeleeRecovery(CooldownHelper.CalculateWeaponCooldown(w),hand),"s",2,false,key:"interval");
                    Row(T("Alcance da arma","Weapon reach"),Attacks,(stats,w) => WeaponDataSO.PixelsPerTile * (Bow(w) ?
                        BowArrowAttackService.EffectiveArrowRange(w,hand,stats,RangedLunarModifierProvider.ResolveLaunchModifier().RangeMultiplier) : w.Range),"px",2);
                }
                var oldArmor=VaalaraProtection.Read(Current);var newArmor=VaalaraProtection.Read(Preview);
                void Changed(string pt,string en,float a,float b,string unit="",int decimals=0)
                {if(!Mathf.Approximately(a,b))rows.Add(new CharacterSwapStat(T(pt,en),a,b,unit,decimals,true));}
                Changed("Defesa","Defense",before.Current.Defense+oldArmor.Defense,after.Current.Defense+newArmor.Defense);
                Changed("Resistência física","Physical resistance",oldArmor.PhysicalResistance*100,newArmor.PhysicalResistance*100,"%");
                Changed("Absorção da guarda","Guard absorption",50+oldArmor.GuardBonus*100,50+newArmor.GuardBonus*100,"%");
                Changed("Velocidade de movimento","Movement speed",oldArmor.MovementFactor*100,newArmor.MovementFactor*100,"%",1);
                Changed("Regeneração de vigor","Stamina regeneration",oldArmor.RegenFactor*100,newArmor.RegenFactor*100,"%",1);
                if(slot==EquipmentSlot.Ammunition)
                {
                    var old=Item(Current(slot));var next=Item(Preview(slot));
                    if(old!=null || next!=null)rows.Add(new CharacterSwapStat(T("Dano da flecha","Arrow damage"),old!=null?ArrowBallisticsResolver.Resolve(old).ArrowDamage:0,next!=null?ArrowBallisticsResolver.Resolve(next).ArrowDamage:0,"",0,true,old!=null,next!=null));
                }
            }
            if(slot==EquipmentSlot.Focus)
            {
                var spells=CindarsHope.Core.Bootstrap.GameBootstrap.Instance?.SpellDatabase;
                var oldItem=Item(Current(slot));var newItem=Item(Preview(slot));
                CindarsHope.Combat.Magic.SpellDataSO a=null,b=null;
                if(oldItem!=null&&!string.IsNullOrEmpty(oldItem.SpellId))spells?.TryGetById(oldItem.SpellId,out a);
                if(newItem!=null&&!string.IsNullOrEmpty(newItem.SpellId))spells?.TryGetById(newItem.SpellId,out b);
                if(a!=null || b!=null)
                {
                    using var before = Stats(Current, freshBaseline);
                    using var after = Stats(Preview, freshCandidate);
                    if (a?.BaseDamage > 0 || b?.BaseDamage > 0)
                        rows.Add(new CharacterSwapStat(T("Dano mágico","Spell damage"),
                            a?.BaseDamage > 0 ? before.FinalSpellDamage(a.BaseDamage,a.Id,false,out _) : 0,
                            b?.BaseDamage > 0 ? after.FinalSpellDamage(b.BaseDamage,b.Id,false,out _) : 0,
                            "",0,true,a?.BaseDamage > 0,b?.BaseDamage > 0,key:"spell"));
                    if (a?.RestoreHp > 0 || b?.RestoreHp > 0)
                        rows.Add(new CharacterSwapStat(T("Cura mágica","Spell healing"),a?.RestoreHp??0,b?.RestoreHp??0,
                            "",0,true,a?.RestoreHp > 0,b?.RestoreHp > 0,key:"spell"));
                    if (a?.BarrierAbsorb > 0 || b?.BarrierAbsorb > 0)
                        rows.Add(new CharacterSwapStat(T("Barreira mágica","Spell barrier"),a?.BarrierAbsorb??0,b?.BarrierAbsorb??0,
                            "",0,true,a?.BarrierAbsorb > 0,b?.BarrierAbsorb > 0,key:"spell"));
                    rows.Add(new CharacterSwapStat(T("Custo de mana","Mana cost"),a?.ManaCost??0,b?.ManaCost??0,"",0,false,a!=null,b!=null,key:"mana"));
                    rows.Add(new CharacterSwapStat(T("Recarga da magia","Spell cooldown"),a?.CooldownSeconds??0,b?.CooldownSeconds??0,"s",2,false,a!=null,b!=null));
                }
            }
            if (Array.IndexOf(AccessorySlots,slot) >= 0)
            {
                AccessoryEffectRouter Effects(Func<EquipmentSlot,string> get)
                {
                    var effects = new AccessoryEffectRouter();
                    effects.Rebuild(Array.ConvertAll(AccessorySlots,s => get(s)));
                    return effects;
                }
                var a = Effects(Current);
                var b = Effects(Preview);
                foreach (var descriptor in EffectsTable)
                {
                    var old = a.GetModifier(descriptor.Type);
                    var next = b.GetModifier(descriptor.Type);
                    if (old == 0 && next == 0) continue;
                    if(descriptor.Type==AccessoryEffectType.DashDodgeStaminaReductionPercent)
                    {
                        float trained=DodgeCostModifierProvider.Resolve(passives);
                        rows.Add(new CharacterSwapStat(T("Vigor por esquiva","Dodge stamina cost"),
                            DodgeCostModifierProvider.StaminaCost(old,trained),DodgeCostModifierProvider.StaminaCost(next,trained),"",1,false));
                        continue;
                    }
                    var scale = descriptor.Unit == "%" ? 100f : 1f;
                    rows.Add(new CharacterSwapStat(T(descriptor.Pt,descriptor.En),old*scale,next*scale,descriptor.Unit,
                        descriptor.Unit == "s" ? 2 : 0, descriptor.Higher));
                }
            }
            int? Durability(string instance)
            {
                if (string.IsNullOrEmpty(instance)) return null;
                return equipment.GetItemDurability(instance)?.CurrentDurability ?? equipment.ResolveBaseDurability(instance);
            }
            int? held = freshBaseline ? equipment.ResolveBaseDurability(baseline.Id) : Durability(Current(slot));
            int? proposed = freshCandidate ? equipment.ResolveBaseDurability(candidate.Id) : Durability(candidateInstanceId);
            if (held.HasValue || proposed.HasValue)
                rows.Add(new CharacterSwapStat(T("Durabilidade atual","Current durability"),held ?? 0,proposed ?? 0,"",0,true,
                    held.HasValue,proposed.HasValue,isDurability:true));
            return rows;
        }

        internal static IReadOnlyList<CharacterSwapStat> PreparedSpellStats()
        {
            var rows=new List<CharacterSwapStat>();
            var boot=CindarsHope.Core.Bootstrap.GameBootstrap.Instance;
            string id=CindarsHope.Magic.PlayerSpellbook.Instance?.PreparedSpellId;
            if(string.IsNullOrEmpty(id) || boot?.SpellDatabase==null || !boot.SpellDatabase.TryGetById(id,out var spell))return rows;
            using var stats=new PlayerCombatStatsProvider(()=>0,()=>DomainManagerRegistry.Get<ISkillTreeRuntime>()?.GetAllActivePassiveModifiers(),
                critRoll:()=>1f,subscribeToEvents:false);
            void Add(string label,float value,string key,string unit="",int decimals=0) =>
                rows.Add(new CharacterSwapStat(label,value,value,unit,decimals,true,key:key));
            if(spell.BaseDamage>0)Add(T("Dano mágico","Spell damage"),stats.FinalSpellDamage(spell.BaseDamage,id,false,out _),"spell");
            if(spell.RestoreHp>0)Add(T("Cura mágica","Spell healing"),spell.RestoreHp,"spell");
            if(spell.BarrierAbsorb>0)Add(T("Barreira mágica","Spell barrier"),spell.BarrierAbsorb,"spell");
            Add(T("Custo de mana","Mana cost"),spell.ManaCost,"mana");
            Add(T("Recarga da magia","Spell cooldown"),spell.CooldownSeconds,"cooldown","s",2);
            return rows;
        }

        private static readonly (AccessoryEffectType Type,string Pt,string En,string Unit,bool Higher)[] EffectsTable =
        {
            (AccessoryEffectType.GoldGainPercent, "Ouro nas vendas", "Sale proceeds", "%", true),
            (AccessoryEffectType.ToolDurabilityPercent, "Durabilidade de ferramentas", "Tool durability", "%", true),
            (AccessoryEffectType.ExtraLootRollChance, "Chance de saque extra", "Extra loot chance", "%", true),
            (AccessoryEffectType.DashDodgeStaminaReductionPercent, "Economia de vigor na esquiva", "Dodge stamina savings", "%", true),
            (AccessoryEffectType.NightFatigueReductionPercent, "Redução da fadiga noturna", "Night fatigue reduction", "%", true),
            (AccessoryEffectType.FoodEffectPercent, "Efeito dos alimentos", "Food effects", "%", true),
            (AccessoryEffectType.AnimalProductPercent, "Produção animal", "Animal production", "%", true),
            (AccessoryEffectType.KnockbackResistPercent, "Resistência a empurrão", "Knockback resistance", "%", true),
            (AccessoryEffectType.HealingReceivedPercent, "Cura recebida", "Healing received", "%", true),
            (AccessoryEffectType.FireHeatResistFlat, "Resistência ao calor", "Heat resistance", "", true),
            (AccessoryEffectType.BlockStabilityPercent, "Estabilidade de bloqueio", "Block stability", "%", true),
            (AccessoryEffectType.PostureTakenReductionPercent, "Redução de abalo", "Stagger reduction", "%", true),
            (AccessoryEffectType.MagicDamagePercent, "Dano mágico", "Magic damage", "%", true),
            (AccessoryEffectType.MpCostIncreasePercent, "Aumento de custo de mana", "Mana cost increase", "%", false),
            (AccessoryEffectType.MoveSpeedReductionPercent, "Penalidade de movimento", "Movement penalty", "%", false),
            (AccessoryEffectType.RootImmuneChillResist, "Imunidade a raízes e resistência ao frio", "Root immunity and chill resistance", "", true),
            (AccessoryEffectType.TrapDetectionRadiusFlat, "Alcance de detecção de armadilhas", "Trap detection radius", "u", true),
            (AccessoryEffectType.RelicPerfectBlockHealPercent, "Cura por bloqueio perfeito", "Perfect block healing", "%", true),
            (AccessoryEffectType.RelicCritWindowExtendSeconds, "Extensão da janela crítica", "Critical window extension", "s", true),
            (AccessoryEffectType.RelicLivingWaterPerDay, "Água viva por dia", "Living Water per day", "", true),
            (AccessoryEffectType.RelicMonthlyCalendarReveal, "Revelação do calendário", "Calendar reveal", "", true),
        };
    }
}
