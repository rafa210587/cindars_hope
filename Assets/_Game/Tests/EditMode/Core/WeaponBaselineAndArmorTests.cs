using CindarsHope.Combat;
using CindarsHope.Combat.Weapon;
// arch: quebra do ciclo Core|Player (spec_arch_core_player_cycle_reduction_v37) —
// PlayerAttributeType agora vive em CindarsHope.Foundation.
using CindarsHope.Foundation;
using NUnit.Framework;
using UnityEngine;

namespace CindarsHope.Tests.EditMode.Core
{
    /// <summary>
    /// F03 — baselines por arma (ASPD/scaling/custos canônicos) e armadura funcional.
    /// </summary>
    public class WeaponBaselineAndArmorTests
    {
        [TestCase("weapon_axe_blackstone", 27, 47, 11, 0.43f, 38.4f)]
        [TestCase("weapon_axe_iron", 21, 37, 10, 0.43f, 38.4f)]
        [TestCase("weapon_axe_steel", 23, 40, 10, 0.43f, 38.4f)]
        [TestCase("weapon_bow_basic", 16, 28, 7, 0.8f, 192f)]
        [TestCase("weapon_bow_meteoric", 18, 32, 7, 0.8f, 192f)]
        [TestCase("weapon_bow_steel", 16, 28, 7, 0.8f, 192f)]
        [TestCase("weapon_bow_wood", 10, 18, 6, 0.8f, 192f)]
        [TestCase("weapon_dagger_copper", 9, 16, 5, 0.22f, 27.2f)]
        [TestCase("weapon_dagger_mithril", 12, 21, 5, 0.22f, 27.2f)]
        [TestCase("weapon_dagger_steel", 12, 21, 5, 0.22f, 27.2f)]
        [TestCase("weapon_hammer_bromecian", 28, 49, 12, 0.51f, 35.2f)]
        [TestCase("weapon_hammer_iron", 22, 39, 12, 0.51f, 35.2f)]
        [TestCase("weapon_hammer_steel", 25, 44, 12, 0.51f, 35.2f)]
        [TestCase("weapon_spear_bromecian", 19, 33, 8, 0.37f, 54.4f)]
        [TestCase("weapon_spear_iron", 16, 28, 8, 0.37f, 54.4f)]
        [TestCase("weapon_spear_steel", 18, 32, 8, 0.37f, 54.4f)]
        [TestCase("weapon_spear_wood", 10, 18, 7, 0.37f, 54.4f)]
        [TestCase("weapon_staff_apprentice", 11, 19, 6, 0.43f, 35.2f)]
        [TestCase("weapon_staff_meteoric", 12, 21, 5, 0.43f, 35.2f)]
        [TestCase("weapon_staff_oak", 6, 11, 5, 0.43f, 35.2f)]
        [TestCase("weapon_sword_blackstone", 22, 39, 9, 0.32f, 40f)]
        [TestCase("weapon_sword_iron", 16, 28, 8, 0.32f, 40f)]
        [TestCase("weapon_sword_meteoric", 21, 37, 8, 0.32f, 40f)]
        [TestCase("weapon_sword_mithril", 20, 35, 7, 0.32f, 40f)]
        [TestCase("weapon_sword_silver", 18, 32, 8, 0.32f, 40f)]
        [TestCase("weapon_sword_steel", 19, 33, 8, 0.32f, 40f)]
        [TestCase("weapon_tool_shovel", 10, 18, 9, 0.51f, 35.2f)]
        [TestCase("weapon_wand_fire", 10, 18, 6, 0.43f, 35.2f)]
        [TestCase("weapon_wand_frost", 10, 18, 6, 0.43f, 35.2f)]
        [TestCase("weapon_wand_simple", 10, 18, 6, 0.43f, 35.2f)]
        public void ShippedWeaponMatchesPlayablePrototype(string id, int light, int heavy, int stamina, float interval, float reach)
        {
            var weapon=UnityEditor.AssetDatabase.LoadAssetAtPath<WeaponDataSO>("Assets/_Game/Data/Combat/Weapons/"+id+".asset");
            Assert.That(weapon,Is.Not.Null);
            using var stats=new PlayerCombatStatsProvider(()=>1,()=>null,critRoll:()=>1f,subscribeToEvents:false) { AttributeSource=_=>1 };
            int Damage(AttackWeight weight) => weapon.Type==WeaponType.Bow
                ? stats.FinalBowDamage(weapon,0,EquipmentSlot.RightHand,false,0,0,out _,weight)
                : stats.FinalMeleeDamage(weapon,EquipmentSlot.RightHand,weight,false,out _);
            Assert.That(Damage(AttackWeight.Light),Is.EqualTo(light));
            Assert.That(Damage(AttackWeight.Heavy),Is.EqualTo(heavy));
            Assert.That(PlayerCombatStatsProvider.WeaponStaminaCost(weapon,AttackWeight.Light),Is.EqualTo(stamina));
            Assert.That(CooldownHelper.CalculateWeaponCooldown(weapon),Is.EqualTo(interval).Within(.00501f));
            Assert.That(weapon.Range*WeaponDataSO.PixelsPerTile,Is.EqualTo(reach).Within(.005f));
        }

        [Test]
        public void HeavyHitKeepsItsRecoveryWhenNextInputIsLight()
        {
            var core=new PlayerAttackCore();
            core.RecordAttack(EquipmentSlot.RightHand,10f,.75f);
            Assert.That(core.CanAttackSlot(EquipmentSlot.RightHand,10.4f,.32f),Is.False);
            Assert.That(core.CanAttackSlot(EquipmentSlot.RightHand,10.75f,.32f),Is.True);
        }

        private static WeaponDataSO MakeWeapon(System.Action<WeaponDataSO> setup = null)
        {
            var weapon = ScriptableObject.CreateInstance<WeaponDataSO>();
            weapon.Id = "weapon_test";
            weapon.BaseDamage = 10;
            weapon.StaminaCost = 25f;
            setup?.Invoke(weapon);
            return weapon;
        }

        // ------------------------------------------------ defaults neutros

        [Test]
        public void NewFields_HaveNeutralDefaults()
        {
            var weapon = ScriptableObject.CreateInstance<WeaponDataSO>();
            Assert.AreEqual(0f, weapon.PrimaryAttributeWeight, "Sem scaling até o gerador rodar.");
            Assert.AreEqual(0f, weapon.BaseLightStaminaCost, "0 = fallback às razões F02.");
            Assert.AreEqual(1f, weapon.PostureDamageModifier);
            Assert.AreEqual(1f, weapon.AttackSpeedMultiplier);
        }

        // ------------------------------------------------ stamina por arma (emenda)

        [Test]
        public void StaminaCost_UsesCanonicalFieldsWhenAuthored()
        {
            var sword = MakeWeapon(w =>
            {
                w.BaseLightStaminaCost = 25f;
                w.BaseHeavyStaminaCost = 40f;
                w.BaseChargedStaminaCost = 48f;
            });

            Assert.AreEqual(25, PlayerCombatStatsProvider.WeaponStaminaCost(sword, AttackWeight.Light));
            Assert.AreEqual(40, PlayerCombatStatsProvider.WeaponStaminaCost(sword, AttackWeight.Heavy));
            Assert.AreEqual(48, PlayerCombatStatsProvider.WeaponStaminaCost(sword, AttackWeight.ChargedShort));
            Assert.AreEqual(48, PlayerCombatStatsProvider.WeaponStaminaCost(sword, AttackWeight.ChargedLong));
        }

        [Test]
        public void StaminaCost_FallsBackToRatiosWhenNotAuthored()
        {
            var legacy = MakeWeapon();
            Assert.AreEqual(25, PlayerCombatStatsProvider.WeaponStaminaCost(legacy, AttackWeight.Light));
            Assert.AreEqual(40, PlayerCombatStatsProvider.WeaponStaminaCost(legacy, AttackWeight.Heavy), "25 × 1.6.");
        }

        // ------------------------------------------------ ASPD e scaling

        [Test]
        public void Aspd_ReducesCooldown()
        {
            using var provider = new PlayerCombatStatsProvider(() => 0, () => null, critRoll: () => 1f);
            var fast = MakeWeapon(w => w.AttackSpeedMultiplier = 1.5f);
            Assert.AreEqual(1f / 1.5f, provider.FinalCooldown(1f, fast), 0.001f, "ASPD 1.5 → −33%.");
        }

        [Test]
        public void Scaling_AddsAttributeBonus()
        {
            using var provider = new PlayerCombatStatsProvider(() => 0, () => null, critRoll: () => 1f);
            provider.AttributeSource = type => type == PlayerAttributeType.Dexterity ? 10 : 0;

            var dagger = MakeWeapon(w =>
            {
                w.PrimaryAttribute = PlayerAttributeType.Dexterity;
                w.PrimaryAttributeWeight = 0.8f;
            });

            Assert.AreEqual(8, provider.WeaponScalingBonus(dagger), "Dex 10 × 0.8.");
            Assert.AreEqual(18, provider.FinalDamage(dagger, AttackWeight.Light, false, out _), "10 base + 8 scaling.");
        }

        // ------------------------------------------------ armadura

        [Test]
        public void ArmorReduction_FlatWithFloorOne()
        {
            Assert.AreEqual(7, PlayerDamageReceiver.CalculateReducedDamage(10, 3));
            Assert.AreEqual(1, PlayerDamageReceiver.CalculateReducedDamage(10, 15), "Floor mínimo 1.");
            Assert.AreEqual(0, PlayerDamageReceiver.CalculateReducedDamage(0, 5), "Sem dano = sem floor.");
            Assert.AreEqual(10, PlayerDamageReceiver.CalculateReducedDamage(10, 0), "Defense 0 = dano cru.");
        }
    }
}
