using System;
using System.Collections.Generic;
using System.Globalization;
using CindarsHope.Foundation;
using CindarsHope.Localization;
using CindarsHope.Skills.Runtime;
using CindarsHope.Skills.Runtime.Effects;

namespace CindarsHope.Skills
{
    internal sealed class SkillUpgradeEffects
    {
        private readonly List<SkillUpgradeEffect> _rows = new List<SkillUpgradeEffect>();
        private readonly int _before, _after;
        private SkillUpgradeEffects(int before,int after) { _before=before; _after=after; }
        private static string T(string pt,string en) => LocalizationService.Text(pt,en);
        private static string Number(float n) => n.ToString("0.##",LocalizationService.IsEnglish ? CultureInfo.InvariantCulture : CultureInfo.GetCultureInfo("pt-BR"));

        private void Metric(string pt,string en,Func<int,float> value,string unit="",bool percentage=false,bool passive=false)
        {
            string At(int rank) => rank==0 && !passive ? "—" : Number((rank==0 ? 0 : value(rank))*(percentage ? 100 : 1))+(percentage ? "%" : unit);
            _rows.Add(new SkillUpgradeEffect(T(pt,en),At(_before),At(_after)));
        }

        internal static IReadOnlyList<SkillUpgradeEffect> Build(SkillNodeDataSO node,SkillActionSO action,int rank,int next,string variant)
        {
            var report=new SkillUpgradeEffects(rank,next);
            if (node.NotYetExecutable || node.EffectPending)
            {
                string status=node.NotYetExecutable ? T("Indisponível","Unavailable") : T("Efeito pendente","Effect pending");
                report._rows.Add(new SkillUpgradeEffect(T("Estado do efeito","Effect status"),status,status));
                return report._rows.AsReadOnly();
            }
            if (node.SkillCategory==SkillCategory.PassiveSkill || node.SkillCategory==SkillCategory.CapstonePassive)
                foreach (var mod in node.PassiveModifiers)
                    if (mod!=null) report.Modifier(mod.ModifierType,mod.Value);
            switch(node.EffectRoute)
            {
                case SkillEffectRoute.GoldDropModifier: report.Metric("Ouro recebido","Gold gained",r=>node.RoutePayloadPerRank*r,percentage:true,passive:true); break;
                case SkillEffectRoute.HarvestYieldModifier: report.Metric("Chance de material adicional","Extra material chance",r=>node.RoutePayloadPerRank*r,percentage:true,passive:true); break;
                case SkillEffectRoute.CraftCostModifier:
                    // The station-focus passive and its crafting hook represent the same discount.
                    if (!node.PassiveModifiers.Exists(m=>m!=null && m.ModifierType==SkillModifierType.StationCommonMaterialReduction))
                        report.Metric("Redução de materiais comuns","Common material reduction",r=>node.RoutePayloadPerRank*r,percentage:true,passive:true);
                    break;
                case SkillEffectRoute.ToolEfficiencyModifier: report.Metric("Eficiência da ferramenta","Tool efficiency",r=>node.RoutePayloadPerRank*r,percentage:true,passive:true); break;
            }
            if(action!=null) report.Action(action);
            report.Special(node.SkillNodeId,variant);
            if (report._rows.Count==0)
                report._rows.Add(new SkillUpgradeEffect(T("Efeito","Effect"),rank==0 ? "—" : T("Aprendido","Learned"),T("Ver descrição","See description")));
            return report._rows.AsReadOnly();
        }

        private void Modifier(SkillModifierType type,float value)
        {
            var descriptor=type switch
            {
                SkillModifierType.AttackFlat=>("Ataque","Attack",""),
                SkillModifierType.DefenseFlat=>("Defesa","Defense",""),
                SkillModifierType.MaxHPFlat=>("Vida máxima","Maximum health",""),
                SkillModifierType.MaxManaFlat=>("Mana máxima","Maximum mana",""),
                SkillModifierType.MaxStaminaFlat=>("Vigor máximo","Maximum stamina",""),
                SkillModifierType.ManaRegenFlat=>("Regeneração de mana","Mana regeneration","/s"),
                SkillModifierType.BowRangeFlat=>("Alcance do arco","Bow range"," u"),
                SkillModifierType.BowDamageFlat=>("Dano do arco","Bow damage",""),
                SkillModifierType.BowProjectileSpeedFlat=>("Velocidade da flecha","Arrow speed"," u/s"),
                SkillModifierType.CraftTimeReductionPercent=>("Redução do tempo de fabricação","Craft time reduction","%"),
                SkillModifierType.RepairEfficiencyBonus=>("Eficiência do reparo","Repair efficiency","%"),
                SkillModifierType.HungerDrainReduction=>("Redução do consumo de fome","Hunger drain reduction","%"),
                SkillModifierType.ToxicResistanceBonus=>("Resistência a toxinas","Toxic resistance",""),
                SkillModifierType.ColdResistanceBonus=>("Resistência ao frio","Cold resistance",""),
                SkillModifierType.HeatResistanceBonus=>("Resistência ao calor","Heat resistance",""),
                SkillModifierType.DualWieldAttackSpeedBonus=>("Velocidade com duas armas","Dual-wield attack speed","%"),
                SkillModifierType.TwoHandedDamageBonus=>("Dano com arma de duas mãos","Two-handed damage","%"),
                SkillModifierType.DodgeCostReduction=>("Redução de custo da esquiva","Dodge cost reduction","%"),
                SkillModifierType.StatusDurationReduction=>("Redução de duração de condições","Status duration reduction","%"),
                SkillModifierType.MoveSpeedBonus=>("Velocidade de movimento","Movement speed"," u/s"),
                SkillModifierType.AttackSpeedBonus=>("Velocidade de ataque","Attack speed","%"),
                SkillModifierType.MeleeAttackFlat=>("Ataque corpo a corpo","Melee attack",""),
                SkillModifierType.MagicAttackFlat=>("Ataque mágico","Magic attack",""),
                SkillModifierType.ArcaneBoltDamageFlat=>("Dano do projétil arcano","Arcane bolt damage",""),
                SkillModifierType.DualWieldRecoverySpeed=>("Recuperação com duas armas","Dual-wield recovery","%"),
                SkillModifierType.BowRecoverySpeed=>("Recuperação do arco","Bow recovery","%"),
                SkillModifierType.ManaRegenBasePercent=>("Regeneração base de mana","Base mana regeneration","%"),
                SkillModifierType.TerrainPenaltyRecovery=>("Redução da penalidade de terreno","Terrain penalty recovery","%"),
                SkillModifierType.KitingMoveSpeedBonus=>("Velocidade ao recuar com arco","Bow kiting speed","%"),
                SkillModifierType.GuardedDefenseFlat=>("Defesa em guarda","Guarded defense",""),
                SkillModifierType.StationCommonMaterialReduction=>("Economia de material comum","Common materials saved","%"),
                _=>("Modificador","Modifier","")
            };
            Metric(descriptor.Item1,descriptor.Item2,r=>value*r,descriptor.Item3,descriptor.Item3=="%",true);
        }

        private void Action(SkillActionSO a)
        {
            string id=a.SkillActionId;
            if(a.BaseDamage>0 || a.DamagePerRank>0) Metric("Dano base","Base damage",r=>a.ResolveRank(r).Damage);
            if(a.EffectDurationSeconds>0) Metric("Duração do efeito","Effect duration",a.ResolveEffectDuration," s");
            if(a.RangedDamageBonusFraction>0) Metric("Dano à distância adicional","Bonus ranged damage",a.ResolveRangedDamageBonus,percentage:true);
            if(a.ControlStrengthByRank?.Length>0)
            {
                bool ward=id.EndsWith("elemental_ward",StringComparison.Ordinal);
                Metric(ward ? "Redução de dano elemental" : "Lentidão",ward ? "Elemental damage reduction" : "Slow",a.ResolveControlStrength,percentage:true);
            }
            if(a.SecondaryDurationByRank?.Length>0)
                Metric(id.EndsWith("quick_repair") ? "Tempo de reparo" : "Duração",id.EndsWith("quick_repair") ? "Repair time" : "Duration",a.ResolveSecondaryDuration," s");
            if(id.EndsWith("irrigador_portatil")) Metric("Comprimento da linha","Line length",r=>IrrigationLineRules.ResolveLength(r),T(" casas"," tiles"));
            if(id.EndsWith("field_patch")) Metric("Durabilidade restaurada","Durability restored",a.ResolveEffectMagnitude,percentage:true);
            if(id.EndsWith("quick_repair") || id.EndsWith("field_patch")) Metric("Limite de reparo","Repair limit",a.ResolveSecondaryMagnitude,percentage:true);
            if(id.EndsWith("marca_eficiencia")) Metric("Economia de vigor","Stamina cost reduction",a.ResolveEffectMagnitude,percentage:true);
            if(id.EndsWith("last_breath") || id.EndsWith("kit_emergencia")) Metric("Cura da vida máxima","Maximum health restored",a.ResolveEffectMagnitude,percentage:true);
            if(id.EndsWith("sinal_retirada"))
            {
                Metric("Economia de vigor","Stamina cost reduction",a.ResolveEffectMagnitude,percentage:true);
                Metric("Velocidade de retirada","Retreat speed bonus",a.ResolveSecondaryMagnitude,percentage:true);
            }
            if(id.EndsWith("isca_improvisada")) Metric("Duração da distração","Distraction duration",a.ResolveEffectMagnitude," s");
            if(a.StaminaCost>0) Metric("Custo base de vigor","Base stamina cost",r=>a.ResolveRank(r).StaminaCost);
            if(a.ManaCost>0) Metric("Custo base de mana","Base mana cost",r=>a.ResolveRank(r).ManaCost);
            if(a.CooldownSeconds>0) Metric("Recarga base","Base cooldown",r=>a.ResolveRank(r).CooldownSeconds," s");
            if(a.Range>0) Metric("Alcance base","Base range",r=>a.ResolveRank(r).Range," u");
            if(a.EffectRadius>0) Metric("Raio do efeito","Effect radius",r=>a.EffectRadius," u");
        }

        private void Special(string id,string variant)
        {
            switch(id)
            {
                case CraftedItemDurabilityProvider.NodeId: Metric("Durabilidade de equipamento fabricado","Crafted equipment durability",CraftedItemDurabilityProvider.ResolveBonus,percentage:true,passive:true); break;
                case SalvageSkillModifierProvider.NodeId: Metric("Chance de recuperação adicional","Extra salvage chance",SalvageSkillModifierProvider.Resolve,percentage:true,passive:true); break;
                case MarketSkillModifierProvider.NodeId:
                    if(variant==MarketSkillModifierProvider.BuyVariantId) Metric("Desconto em compras","Purchase discount",r=>1-MarketSkillModifierProvider.Resolve(r,variant,MarketPriceDirection.BuyFromShop),percentage:true,passive:true);
                    if(variant==MarketSkillModifierProvider.SellVariantId) Metric("Bônus nas vendas","Sale price bonus",r=>MarketSkillModifierProvider.Resolve(r,variant,MarketPriceDirection.SellToShop)-1,percentage:true,passive:true);
                    break;
                case CavebornCapstoneResolver.NodeId:
                    Metric("Duração na crise","Crisis duration",CavebornCapstoneResolver.DurationSeconds," s");
                    Metric("Economia de vigor na crise","Crisis stamina savings",r=>1-CavebornCapstoneResolver.CostMultiplier(r),percentage:true);
                    Metric("Resistência na crise","Crisis resistance",CavebornCapstoneResolver.ResistanceFraction,percentage:true);
                    break;
                case CombatCapstoneRuntime.NodeId:
                    if(variant==CombatCapstoneState.KanthorVariant)
                    {
                        Metric("Dano corpo a corpo durante o efeito","Melee damage while active",CombatCapstoneRuntime.KanthorDamageAt,percentage:true);
                        Metric("Resistência a empurrões","Knockback reduction",CombatCapstoneRuntime.KanthorKnockbackAt,percentage:true);
                        Metric("Redução de atordoamento","Stun reduction",CombatCapstoneRuntime.KanthorStunAt,percentage:true);
                    }
                    if(variant==CombatCapstoneState.KaandVariant)
                    {
                        Metric("Dano corpo a corpo durante o efeito","Melee damage while active",CombatCapstoneRuntime.KaandDamageAt,percentage:true);
                        Metric("Bônus de dano crítico","Critical damage bonus",CombatCapstoneRuntime.KaandCriticalAt,percentage:true);
                    }
                    break;
                case MagicConfluenceRuntime.NodeId:
                    if(variant==MagicConfluenceState.AnyaVariant)
                    {
                        Metric("Desconto de mana","Mana discount",MagicConfluenceState.AnyaManaDiscountAt,percentage:true);
                        Metric("Bônus espiritual","Spiritual output bonus",MagicConfluenceState.AnyaBonusAt,percentage:true);
                        Metric("Duração do eco de vigor","Stamina echo duration",MagicConfluenceState.AnyaEchoAt," s");
                    }
                    if(variant==MagicConfluenceState.SenyaVariant)
                    {
                        Metric("Custo adicional de mana","Mana surcharge",r=>MagicConfluenceState.SenyaManaAt(r),"%");
                        Metric("Bônus de dano direto","Direct damage bonus",MagicConfluenceState.SenyaDamageAt,percentage:true);
                        Metric("Bônus de chance crítica","Critical chance bonus",MagicConfluenceState.SenyaCriticalAt,percentage:true);
                    }
                    break;
                case RangedLunarRuntime.NodeId:
                    Metric("Duração do foco","Focus duration",RangedLunarRules.FocusDuration," s");
                    if(variant==RangedLunarRules.AlihanaVariant) Metric("Alcance durante o foco","Range while focused",r=>RangedLunarRules.AlihanaLaunch(r).RangeMultiplier-1,percentage:true);
                    if(variant==RangedLunarRules.SenyaVariant) Metric("Dano do disparo secundário","Secondary shot damage",RangedLunarRules.SenyaSecondaryFraction,percentage:true);
                    if(variant==RangedLunarRules.NyxVariant) Metric("Chance crítica contra alvo isolado","Critical chance against isolated target",r=>RangedLunarRules.NyxImpact(r,true).CriticalChanceBonus,percentage:true);
                    break;
                case LivingForgeCapstoneResolver.NodeId:
                    Metric("Potência do consumível melhorado","Enhanced consumable potency",r=>(r==1 ? LivingForgeOutputVariantCatalog.Quality1PayloadMultiplier : LivingForgeOutputVariantCatalog.Quality2PayloadMultiplier)-1,percentage:true);
                    Metric("Durabilidade do equipamento melhorado","Enhanced equipment durability",r=>(r==1 ? LivingForgeOutputVariantCatalog.Quality1DurabilityMaxMultiplier : LivingForgeOutputVariantCatalog.Quality2DurabilityMaxMultiplier)-1,percentage:true);
                    if(_after>=2) Metric("Material comum economizado (opção)","Common material saved (choice)",r=>r>=2 ? 1 : 0);
                    break;
            }
        }
    }
}
