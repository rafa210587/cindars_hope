#if UNITY_EDITOR
using System.Collections;
using System.Collections.Generic;
using System.Reflection;
using CindarsHope.Magic;

using CindarsHope.Core.Bootstrap;
using CindarsHope.Equipment;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Player;
using CindarsHope.Player.InputRouting;
using CindarsHope.UI;
using NUnit.Framework;
using UnityEngine;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed class GameLabSuppliesControls : IPlayerKeyReader
    {
        const string Sword = "item_weapon_sword_iron";
        internal static bool Weapon(string id) => id == Sword || id == GameLabPlayerControlsTests.ReplacementSword ||
            id == GameLabPlayerControlsTests.ReplacementSpear;
        internal static bool Usable(InventorySlot slot) => slot != null && !slot.IsEmpty &&
            EquipmentManager.Instance.GetItemDurability(slot.EffectiveItemInstanceId)?.IsBroken != true;
        static InventoryManager Bag => (InventoryManager)GameBootstrap.Instance.InventoryManager;
        static PlayerManager Player => (PlayerManager)GameBootstrap.Instance.PlayerManager;
        static HungerManager Hunger => (HungerManager)GameBootstrap.Instance.HungerManager;
        static bool Free => !GameBootstrap.Instance.ModalManager.HasActiveModal;
        static bool Hungry => Hunger != null && Hunger.CurrentHunger * 2 <= Hunger.MaxHunger;
        static bool SafeDistance()
        {
            var player = PlayerController.ActiveInstance;
            if (!player) return false;
            foreach (var enemy in Combat.EnemyHealth.ActiveInstances)
                if (enemy && enemy.isActiveAndEnabled && !enemy.IsDead &&
                    Vector2.Distance(enemy.transform.position, player.transform.position) < 2.4f) return false;
            return true;
        }
        static bool CanRest => Player.CurrentHP * 4 <= Player.MaxHP * 3 &&
            CombatStateProvider.IsInCombat?.Invoke() != true && SafeDistance();
        public int DeepestFloor { get; private set; }
        public int Deaths { get; private set; }
        public int Retreats { get; private set; }
        public int Kills { get; private set; }
        int previousDepth, stalled, previousKills;
        readonly HashSet<(int floor,string id)> cleared = new();
        readonly Dictionary<Vector2Int, int> blocked = new();
        (string seed, int floor) chart;

        internal Dictionary<Vector2Int, int> PassageMemory(string seed, int floor)
        {
            if (chart != (seed, floor)) blocked.Clear();
            chart = (seed, floor);
            return blocked;
        }

        public void Reached(int depth) => DeepestFloor = Mathf.Max(depth, DeepestFloor);
        public void RecordKill(int floor, string id)
        {
            Kills++;
            if (!string.IsNullOrWhiteSpace(id)) cleared.Add((floor, id));
        }
        public void ReturnFromCave(bool defeated)
        {
            if (defeated) Deaths++;
            else Retreats++;
            stalled = DeepestFloor > previousDepth || cleared.Count > previousKills ? 0 : stalled + 1;
            previousKills = cleared.Count;
            previousDepth = DeepestFloor;
            Debug.Log("GameLab controls=expedition " + Summary);
        }
        public bool CanRetry => Deaths < 3 && stalled < 3;
        public bool AvoidFights(int floor) => floor <= previousDepth && stalled < 2;
        public string Summary => $"depth={DeepestFloor} kills={Kills} unique={cleared.Count} deaths={Deaths} retreats={Retreats} stalled={stalled}";
        const string Heal = "spell_minor_heal";
        float nextRest, nextHeal;
        bool CanHeal => Time.time >= nextHeal && PlayerSpellbook.Instance?.PreparedSpellId == Heal &&
            Player.CurrentHP * 4 <= Player.MaxHP * 3 && GameBootstrap.Instance.ManaManager is ManaManager mana &&
            GameBootstrap.Instance.SpellDatabase.TryGetById(Heal, out var spell) && mana.CurrentMana >= spell.ManaCost;
        KeyCode key;
        int frame;

        public bool NeedsCare => Player != null && Player.CurrentHP > 0 && Free &&
            ((CanHeal && SafeDistance()) || (Hungry && Food() >= 0) || (CanRest && Time.time >= nextRest));

        public IEnumerator Prepare()
        {
            var book = PlayerSpellbook.Instance;
            if (book != null && book.CanCast(Heal) && book.PreparedSpellId != Heal)
            {
                yield return GameLabPlayerControlsTests.Press(KeyCode.K);
                Assert.AreEqual(ModalType.CharacterEquipment, GameBootstrap.Instance.ModalManager.CurrentModal);
                yield return GameLabPlayerControlsTests.Press(KeyCode.C);
                for (int i = 0; i < book.KnownSpellIds.Count && book.PreparedSpellId != Heal; i++)
                    yield return GameLabPlayerControlsTests.Press(KeyCode.Tab);
                Assert.AreEqual(Heal, book.PreparedSpellId);
                yield return GameLabPlayerControlsTests.Press(KeyCode.C);
                yield return GameLabPlayerControlsTests.Press(KeyCode.Escape);
                Debug.Log("GameLab controls=prepared spell=" + book.PreparedSpellId);
            }
            var equipment = EquipmentManager.Instance;
            Assert.That(equipment, Is.Not.Null);
            yield return FillSlot(EquipmentSlot.RightHand, Weapon);
            yield return FillSlot(EquipmentSlot.Chest, id => id == GameLabPlayerControlsTests.ExpeditionArmor);
            Debug.Log($"GameLab controls=loadout hand={equipment.GetEquippedItem(EquipmentSlot.RightHand)} chest={equipment.GetEquippedItem(EquipmentSlot.Chest)} gold={Player.CurrentGold} food={Food()}");
        }

        IEnumerator FillSlot(EquipmentSlot location, System.Predicate<string> matches)
        {
            var equipment = EquipmentManager.Instance;
            if (!string.IsNullOrEmpty(equipment.GetEquippedItem(location))) yield break;
            for (int i = 0; i < Bag.Capacity; i++)
            {
                var slot = Bag.Slots[i];
                if (!Usable(slot) || slot.IsEquipped || !matches(slot.ItemId)) continue;
                string expected = slot.EffectiveItemInstanceId;
                yield return Backpack(i, true);
                Assert.AreEqual(expected, equipment.GetEquippedItem(location), location.ToString());
                yield break;
            }
        }

        static int Food()
        {
            for (int i = 0; i < Bag.Capacity; i++)
            {
                var slot = Bag.Slots[i];
                if (slot != null && !slot.IsEmpty && Bag.TryGetItemData(slot.ItemId, out var item)
                    && item.HungerRestore > 0 && ItemUseManager.Instance != null
                    && ItemUseManager.Instance.CanUseItem(slot.ItemId)) return i;
            }
            return -1;
        }

        public IEnumerator Care()
        {
            if (!NeedsCare) yield break;
            if (CanHeal && SafeDistance() && GameBootstrap.Instance.SpellDatabase.TryGetById(Heal, out var spell))
            {
                // A manual step cancels the Atlas path before it carries us into another group.
                var mover = PlayerController.ActiveInstance;
                if (mover.IsWalkingFromAtlas)
                {
                    var heading = mover.MoveInput;
                    var back = Mathf.Abs(heading.x) > Mathf.Abs(heading.y)
                        ? (heading.x > 0 ? KeyCode.A : KeyCode.D)
                        : (heading.y > 0 ? KeyCode.S : KeyCode.W);
                    yield return GameLabPlayerControlsTests.Press(back);
                    if (!Free || Player.CurrentHP <= 0 || !SafeDistance()) yield break;
                }
                int before = Player.CurrentHP;
                yield return GameLabPlayerControlsTests.Press(KeyCode.G);
                nextHeal = Time.time + spell.CooldownSeconds + spell.CastTimeSeconds;
                float end = Time.time + spell.CastTimeSeconds + .25f;
                // Hunger can tick during the cast. A loss of HP does not mean the cast ended.
                while (Free && Player.CurrentHP > 0 && Player.CurrentHP <= before &&
                       Time.time < end && SafeDistance()) yield return null;
                Debug.Log($"GameLab controls=cast spell={Heal} hp={before}->{Player.CurrentHP}");
                yield break;
            }
            int food = Hungry ? Food() : -1;
            if (food >= 0)
            {
                string id = Bag.Slots[food].ItemId;
                int amount = Bag.GetAmount(id), hunger = Hunger.CurrentHunger;
                yield return Backpack(food, false);
                Debug.Log($"GameLab alimento={id} estoque={amount}->{Bag.GetAmount(id)} fome={hunger}->{Hunger.CurrentHunger}");
                Assert.That(Bag.GetAmount(id), Is.EqualTo(amount - 1));
                Assert.That(Hunger.CurrentHunger, Is.GreaterThan(hunger));
            }
            if (!CanRest || Time.time < nextRest) yield break;
            int hp = Player.CurrentHP;
            float until = Time.time + 8f;
            while (Free && Player.CurrentHP >= hp && !CanHeal && CanRest && Time.time < until) yield return null;
            Debug.Log($"GameLab repouso HP={hp}->{Player.CurrentHP}");
            nextRest = Time.time + 12f;
        }

        // Observe UI focus before confirming. A disabled first action can shift focus to Drop.
        static object Read(string name)
        {
            const BindingFlags flags = BindingFlags.NonPublic;
            var type = typeof(InventoryPanelController);
            var panel = type.GetField("_instance", flags | BindingFlags.Static).GetValue(null);
            return type.GetField(name, flags | BindingFlags.Instance).GetValue(panel);
        }

        internal IEnumerator Backpack(int slot, bool equip)
        {
            Assert.That(Free, Is.True);
            var mover = PlayerController.ActiveInstance;
            var previous = mover.KeyReader;
            mover.KeyReader = this;
            try
            {
                yield return Press(KeyCode.I);
                Assert.That(GameBootstrap.Instance.ModalManager.CurrentModal, Is.EqualTo(ModalType.Inventory));
                if (slot >= 0)
                {
                    for (int i = 0; i < Bag.Capacity; i++)
                    {
                        int current = (int)Read("_selectedSlotIndex");
                        if (current == slot) break;
                        yield return Press(current < slot ? KeyCode.D : KeyCode.A);
                    }
                    Assert.That(Read("_selectedSlotIndex"), Is.EqualTo(slot));
                    yield return Press(KeyCode.Return);
                    Assert.That(Read("_mode").ToString(), Is.EqualTo("Actions"));
                    Assert.That(Read("_selectedActionIndex"), Is.EqualTo(equip ? 1 : 0));
                    yield return Press(KeyCode.Return);
                    if (equip)
                    {
                        Assert.That(Read("_mode").ToString(), Is.EqualTo("EquipmentReview"));
                        yield return Press(KeyCode.D);
                        yield return Press(KeyCode.Return);
                    }
                }
                yield return Press(KeyCode.Escape);
                Assert.That(Free, Is.True);
            }
            finally
            {
                if (mover != null && mover.KeyReader == this)
                    mover.KeyReader = previous == UnityLegacyPlayerKeyReader.Instance ? null : previous;
            }
        }

        IEnumerator Press(KeyCode code)
        {
            key = code;
            frame = Time.frameCount + 1;
            yield return null;
            yield return null;
        }

        public bool GetKey(KeyCode code) => code == key && Time.frameCount == frame;
        public bool GetKeyDown(KeyCode code) => GetKey(code);
        public bool GetKeyUp(KeyCode code) => code == key && Time.frameCount == frame + 1;
    }
}
#endif
