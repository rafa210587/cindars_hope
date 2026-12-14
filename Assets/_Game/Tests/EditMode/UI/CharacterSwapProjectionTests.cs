using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using CindarsHope.Combat;
using CindarsHope.Combat.Weapon;
using CindarsHope.Core.Data;
using CindarsHope.Equipment;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Inventory.Data;
using CindarsHope.Localization;
using CindarsHope.UI.Equipment;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;

namespace CindarsHope.Tests.EditMode.UI
{
    public sealed class CharacterSwapProjectionTests
    {
        private const EquipmentSlot Main = EquipmentSlot.RightHand;
        private const EquipmentSlot Off = EquipmentSlot.LeftHand;
        private GameObject _host;
        private EquipmentManager _equipment;
        private InventoryManager _inventory;
        private ItemDataSO _sword, _bow, _shield, _woodArrow, _ironArrow;
        private WeaponDatabaseSO _weapons;
        private AccessoryEffectRouter _oldRouter;
        private readonly List<Object> _created = new();
        private readonly List<SkillPassiveModifier> _passives = new() { new SkillPassiveModifier(SkillModifierType.TwoHandedDamageBonus,.5f) };
        private readonly EquipmentDurabilityTracker _durability = new();

        [SetUp]
        public void SetUp()
        {
            _oldRouter = AccessoryEffectRouter.Active;
            _host = new GameObject("Equipment preview fixture");
            _host.SetActive(false);
            _equipment = _host.AddComponent<EquipmentManager>();
            _inventory = _host.AddComponent<InventoryManager>();
            typeof(EquipmentManager).GetField("_durabilityTracker",BindingFlags.Instance|BindingFlags.NonPublic).SetValue(_equipment,_durability);
            _sword = Item("sword","sword_stats",ItemCategory.Weapon,Main);
            _bow = Item("bow","bow_stats",ItemCategory.Weapon,Main);
            _shield = Item("shield","",ItemCategory.Shield,Off);
            _woodArrow=Item(ArrowBallisticsResolver.ArrowWoodId,"",ItemCategory.Ammo,Off);
            _ironArrow=Item(ArrowBallisticsResolver.ArrowIronId,"",ItemCategory.Ammo,Off);
            var sword = Create<WeaponDataSO>();
            sword.Id=_sword.WeaponId; sword.Type=WeaponType.Sword; sword.BaseDamage=10; sword.RequiresTwoHands=true;
            var bow=Create<WeaponDataSO>();
            bow.Id=_bow.WeaponId; bow.Type=WeaponType.Bow; bow.BaseDamage=7; bow.Range=8;
            _weapons=Create<WeaponDatabaseSO>();
            SetEntries(_weapons,sword,bow);
            var items=Create<ItemDatabaseSO>();
            SetEntries(items,_sword,_bow,_shield,_woodArrow,_ironArrow);
            typeof(InventoryManager).GetField("_itemDatabase",BindingFlags.Instance|BindingFlags.NonPublic).SetValue(_inventory,items);
        }

        [TearDown]
        public void TearDown()
        {
            Object.DestroyImmediate(_host);
            foreach(var asset in _created) Object.DestroyImmediate(asset);
            _created.Clear();
            AccessoryEffectRouter.Active=_oldRouter;
        }

        private T Create<T>() where T:ScriptableObject
        {
            var value=ScriptableObject.CreateInstance<T>();_created.Add(value);return value;
        }

        private ItemDataSO Item(string id,string weapon,ItemCategory category,EquipmentSlot slot)
        {
            var item=Create<ItemDataSO>();
            item.Id=id;item.WeaponId=weapon;item.Category=category;item.IsEquippable=true;item.AllowedEquipmentSlots=new[]{slot};
            return item;
        }

        private static void SetEntries(Object registry,params Object[] entries)
        {
            var data=new SerializedObject(registry);
            var items=data.FindProperty("_items");
            items.arraySize=entries.Length;
            for(int i=0;i<entries.Length;i++)items.GetArrayElementAtIndex(i).objectReferenceValue=entries[i];
            data.ApplyModifiedPropertiesWithoutUndo();
            // These transient assets were enabled before the fixtures assigned their definitions.
            registry.GetType().BaseType.GetMethod("RebuildIndex",BindingFlags.Instance|BindingFlags.NonPublic).Invoke(registry,null);
        }

        private IReadOnlyList<CharacterSwapStat> Preview(EquipmentSlot slot,string id,ItemDataSO definition)
            => CharacterSwapProjection.Build(slot,id,definition,_equipment,_inventory,_weapons,null,_passives);

        private static CharacterSwapStat Damage(IReadOnlyList<CharacterSwapStat> rows) =>
            rows.Single(r=>r.Label.Contains(LocalizationService.Text("golpe leve","light hit")) && r.Decimals==0 &&
                r.HigherIsBetter);

        [Test]
        public void ShieldChangesOtherHandDamage_OnlyAfterConfirmation_RemovalPredictsRestoredBonus()
        {
            _equipment.EquipItem(Main,"sword#1");
            var diff=Damage(Preview(Off,"shield#2",_shield));
            Assert.That(diff.Before,Is.EqualTo(15));
            Assert.That(diff.After,Is.EqualTo(10));
            Assert.That(_equipment.GetEquippedItem(Off),Is.Null.Or.Empty);
            Assert.That(_equipment.TryReplaceSilently(Off,_equipment.GetEquippedItem(Off),"shield#2"),Is.True);
            var removal=Damage(Preview(Off,null,null));
            Assert.That(removal.Before,Is.EqualTo(diff.After));
            Assert.That(removal.After,Is.EqualTo(diff.Before));
            Assert.That(_equipment.GetEquippedItem(Main),Is.EqualTo("sword#1"));
        }

        [Test]
        public void ReplacingSameDefinition_UsesDurabilityOfExactInstances()
        {
            _durability.InitializeEquipment("sword#5",80);
            _durability.GetDurability("sword#5").TakeDamage(25);
            _durability.InitializeEquipment("sword#6",90);
            _equipment.EquipItem(Main,"sword#5");
            var row=Preview(Main,"sword#6",_sword).Single(r=>r.IsDurability);
            Assert.That(row.Before,Is.EqualTo(55));
            Assert.That(row.After,Is.EqualTo(90));
            Assert.That(_equipment.GetEquippedItem(Main),Is.EqualTo("sword#5"));
        }

        [Test]
        public void SwitchingToBow_DistinguishesUnavailableMeleeFromZero_AndShowsBaseBowDamage()
        {
            _equipment.EquipItem(Main,"sword#5");
            var rows=Preview(Main,"bow#3",_bow);
            Assert.That(Damage(rows).AfterAvailable,Is.False);
            var bow=rows.Single(r=>r.Label.Contains(LocalizationService.Text("Dano base do arco","Base bow damage")));
            Assert.That(bow.BeforeAvailable,Is.False);
            Assert.That(bow.After,Is.EqualTo(7));
            Assert.That(Preview(Off,"bow#3",_bow),Is.Empty);
        }

        [Test]
        public void ArrowSwap_UsesActualAmmoDamageAndStockInOppositeHand()
        {
            var stock=(Dictionary<string,int>)typeof(InventoryManager).GetField("_items",BindingFlags.Instance|BindingFlags.NonPublic).GetValue(_inventory);
            stock[_woodArrow.Id]=3;
            stock[_ironArrow.Id]=2;
            _equipment.EquipItem(Main,"bow#4");
            _equipment.EquipItem(Off,_woodArrow.Id);
            var shot=Preview(Off,_ironArrow.Id,_ironArrow).Single(r=>r.Label.Contains(LocalizationService.Text("sem crítico","noncritical")));
            Assert.That(shot.Before,Is.EqualTo(9));
            Assert.That(shot.After,Is.EqualTo(11));
            Assert.That(_inventory.GetAmount(_woodArrow.Id),Is.EqualTo(3));
            stock[_ironArrow.Id]=0;
            shot=Preview(Off,_ironArrow.Id,_ironArrow).Single(r=>r.Label.Contains(LocalizationService.Text("sem crítico","noncritical")));
            Assert.That(shot.AfterAvailable,Is.False);
            var removeBow=Preview(Main,null,null).Single(r=>r.Label.Contains(LocalizationService.Text("sem crítico","noncritical")));
            Assert.That(removeBow.AfterAvailable,Is.False);
        }

        [Test]
        public void ShopReplacement_ProjectsANewInstanceWhenTheLegacyEquippedCopyIsBroken()
        {
            _sword.MaxStack = 1;
            _equipment.ConfigureWeaponDurabilityResolver(id => 80);
            _equipment.EquipItem(Main, _sword.Id);
            _durability.GetDurability(_sword.Id).TakeDamage(80);
            var rows = CharacterSwapProjection.Build(Main, _sword.Id, _sword, _equipment, _inventory, _weapons,
                null, _passives, purchasePreview: EquipmentPurchasePreview.OfferAgainstEquipped);
            Assert.That(Damage(rows).BeforeAvailable, Is.False);
            Assert.That(Damage(rows).AfterAvailable, Is.True);
            var durability = rows.Single(row => row.IsDurability);
            Assert.That(durability.Before, Is.Zero);
            Assert.That(durability.After, Is.EqualTo(80));
            Assert.That(_equipment.IsItemBroken(_sword.Id), Is.True);
        }

        [Test]
        public void ShopArrowPreview_ProjectsPurchasedAmmoOnlyForTheOffer()
        {
            _equipment.EquipItem(Main,"bow#4");
            _equipment.EquipItem(Off,_woodArrow.Id);
            var equipped = CharacterSwapProjection.Build(Off, _ironArrow.Id, _ironArrow, _equipment, _inventory, _weapons,
                null, _passives, purchasePreview: EquipmentPurchasePreview.OfferAgainstEquipped);
            var shop = CharacterSwapProjection.Build(Off, _ironArrow.Id, _ironArrow, _equipment, _inventory, _weapons,
                null, _passives, baselineInstanceId: _woodArrow.Id, baseline: _woodArrow,
                purchasePreview: EquipmentPurchasePreview.OfferAgainstOffer);
            var label = LocalizationService.Text("sem crítico", "noncritical");
            var againstEquipped = equipped.Single(row => row.Label.Contains(label));
            var againstOffer = shop.Single(row => row.Label.Contains(label));
            Assert.That(againstEquipped.BeforeAvailable, Is.False);
            Assert.That(againstEquipped.AfterAvailable, Is.True);
            Assert.That(againstEquipped.After, Is.EqualTo(11));
            Assert.That(againstOffer.Before, Is.EqualTo(9));
            Assert.That(againstOffer.After, Is.EqualTo(11));
            Assert.That(_inventory.GetAmount(_ironArrow.Id), Is.Zero);
            Assert.That(_equipment.GetEquippedItem(Off), Is.EqualTo(_woodArrow.Id));
        }

        [Test]
        public void PinnedBackpackItem_IsComparedWithoutEquipping_ConfirmationUsesRealLoadout()
        {
            var diff=CharacterSwapProjection.Build(Main,"bow#3",_bow,_equipment,_inventory,_weapons,null,_passives,
                baselineInstanceId:"sword#4",baseline:_sword);
            Assert.That(Damage(diff).Before,Is.EqualTo(15));
            Assert.That(Damage(diff).AfterAvailable,Is.False);
            Assert.That(_equipment.GetEquippedItem(Main),Is.Null.Or.Empty);
            var real=Preview(Main,"bow#3",_bow);
            Assert.That(real.Any(r=>r.Label.Contains(LocalizationService.Text("Dano da arma · golpe leve","Weapon damage · light hit"))),Is.False);
        }

        [Test]
        public void RingEffect_UsesActualRouterAndChecksSlotCompatibility()
        {
            var ring=Item(AccessoryCatalog.RingFinan,"",ItemCategory.Weapon,EquipmentSlot.Ring1);
            var rows=Preview(EquipmentSlot.Ring1,ring.Id,ring);
            var gold=rows.Single(r=>r.Label==LocalizationService.Text("Ouro nas vendas","Sale proceeds"));
            Assert.That(gold.Before,Is.Zero);
            Assert.That(gold.After,Is.EqualTo(5).Within(.001f));
            Assert.That(_equipment.TryReplaceSilently(EquipmentSlot.Ring1,_equipment.GetEquippedItem(EquipmentSlot.Ring1),ring.Id),Is.True);
            var removal=Preview(EquipmentSlot.Ring1,null,null).Single(r=>r.Label==gold.Label);
            Assert.That(removal.Before,Is.EqualTo(_equipment.AccessoryRouter.GetModifier(AccessoryEffectType.GoldGainPercent)*100f));
            Assert.That(removal.After,Is.Zero);
            Assert.That(Preview(Main,ring.Id,ring),Is.Empty);
        }

        [Test]
        public void EmptyUnequipHasNoRows()
        {
            Assert.That(Preview(Main,null,null),Is.Empty);
        }
    }
}
