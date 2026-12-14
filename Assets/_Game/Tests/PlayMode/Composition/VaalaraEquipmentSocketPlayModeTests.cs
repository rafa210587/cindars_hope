using System;
using System.Collections;
using System.Reflection;
using CindarsHope.Combat;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Equipment;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Magic;
using CindarsHope.Player;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed class VaalaraEquipmentSocketPlayModeTests
    {
        [UnityTest]
        public IEnumerator DedicatedSlotsDriveCombatAndRoundTripAlongsideLegacyHands()
        {
            yield return SceneManager.LoadSceneAsync(SceneNames.Farm);
            yield return null;
            var gear = EquipmentManager.Instance;
            var inventory = (InventoryManager)GameBootstrap.Instance.InventoryManager;
            var originalGear = gear.CaptureSaveData();
            var originalBag = inventory.CaptureSaveData();
            const string arrow = "item_ammo_arrow_wood";
            const string bow = "item_weapon_bow_wood";
            const string focus = "wand_spark";
            const string buckler = "item_shield_buckler";
            try
            {
                foreach (EquipmentSlot slot in Enum.GetValues(typeof(EquipmentSlot)))
                    if (slot != EquipmentSlot.None) gear.UnequipSlot(slot);

                const string sword="item_weapon_sword_iron";
                string outside=sword+"#9123";
                inventory.Clear(false);
                Assert.That(inventory.TryReturnUnboundEquipment(new[]{outside},out var rollback,out var returned),Is.True);
                Assert.That(returned,Is.EqualTo(new[]{sword}));
                Assert.That(inventory.TryReturnUnboundEquipment(new[]{outside},out _,out var again),Is.True);
                Assert.That(again,Is.Empty);
                Assert.That(inventory.TryRollbackAddition(rollback),Is.True);
                Assert.That(inventory.GetAmount(sword),Is.Zero);
                gear.EquipItem(EquipmentSlot.LeftHand, arrow);
                void RoundTrip()
                {
                    var snapshot = JsonUtility.ToJson(gear.CaptureSaveData());
                    gear.RestoreFromSaveData(JsonUtility.FromJson<EquipmentSaveData>(snapshot));
                }
                RoundTrip();
                Assert.That(gear.GetEquippedItem(EquipmentSlot.LeftHand), Is.EqualTo(arrow));
                gear.UnequipSlot(EquipmentSlot.LeftHand);

                Assert.That(inventory.AddItem(arrow, 3), Is.True);
                gear.EquipItem(EquipmentSlot.RightHand, bow);
                gear.EquipItem(EquipmentSlot.Ammunition, arrow);
                gear.EquipItem(EquipmentSlot.Focus, focus);
                Assert.That(gear.GetEquippedItem(EquipmentSlot.Focus), Is.EqualTo(focus));
                Assert.That(PlayerSpellbook.Instance.CanCast("arcane_projectile"), Is.True);
                Assert.That(gear.CanReplace(EquipmentSlot.Focus, bow), Is.False);
                Assert.That(gear.CanReplace(EquipmentSlot.Shield, buckler), Is.False);
                var arrowsBefore = inventory.GetAmount(arrow);
                var attack = PlayerController.ActiveInstance.GetComponent<PlayerAttackController>();
                typeof(PlayerAttackController).GetMethod("UseTouchHand", BindingFlags.Instance | BindingFlags.NonPublic)
                    .Invoke(attack, new object[] { false });
                Assert.That(inventory.GetAmount(arrow), Is.EqualTo(arrowsBefore - 1));

                gear.UnequipSlot(EquipmentSlot.RightHand);
                gear.EquipItem(EquipmentSlot.Chest, "item_armor_light_leather");
                gear.EquipItem(EquipmentSlot.Shield, buckler);
                RoundTrip();
                Assert.That(gear.GetEquippedItem(EquipmentSlot.Shield), Is.EqualTo(buckler));
                Assert.That(gear.GetEquippedItem(EquipmentSlot.Ammunition), Is.EqualTo(arrow));
                Assert.That(gear.GetEquippedItem(EquipmentSlot.Focus), Is.EqualTo(focus));
                Assert.That(gear.CurrentProtection.Defense, Is.EqualTo(8));
                Assert.That(gear.CurrentProtection.PhysicalResistance, Is.EqualTo(.03f));
                Assert.That(gear.CurrentProtection.GuardBonus, Is.EqualTo(.12f));
                Assert.That(gear.DisplacedSlot(EquipmentSlot.RightHand, bow), Is.EqualTo(EquipmentSlot.Shield));
                Assert.That(gear.TryReplaceSilently(EquipmentSlot.RightHand, null, bow), Is.True);
                Assert.That(gear.GetEquippedItem(EquipmentSlot.Shield), Is.Null.Or.Empty);
                Assert.That(gear.CurrentProtection.Defense, Is.EqualTo(6));
            }
            finally
            {
                inventory.RestoreFromSaveData(originalBag);
                gear.RestoreFromSaveData(originalGear);
            }
        }
    }
}
