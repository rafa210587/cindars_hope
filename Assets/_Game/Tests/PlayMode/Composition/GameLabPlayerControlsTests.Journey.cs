#if UNITY_EDITOR
using System;
using System.Collections;
using CindarsHope.Cave.Runtime;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Player;
using NUnit.Framework;
using UnityEngine;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed partial class GameLabPlayerControlsTests
    {
        static string ActiveStyle => Environment.GetEnvironmentVariable("VAALARA_LAB_STYLE") ?? "espada";

        static IEnumerator FirstGateJourney(Trial trial)
        {
            var run = CaveRunManager.Instance;
            Assert.AreEqual(1, run.CurrentCaveLevel);
            Assert.IsTrue(run.TryGetBossGateForLevel(15, out var gate));
            Assert.IsFalse(run.IsBossDefeated(gate.Id));
            var game = GameBootstrap.Instance;
            var actor = PlayerController.ActiveInstance;
            var hp = (PlayerManager)game.PlayerManager;
            var gear = Equipment.EquipmentManager.Instance;
            var weapon = gear.GetEquippedItem(EquipmentSlot.RightHand);
            var bag = (Inventory.InventoryManager)game.InventoryManager;
            string style = ActiveStyle;
            bool usingForgedSword = false;
            const string arrows = "item_ammo_arrow_wood";
            Debug.Log($"Academia departure style={ActiveStyle} class={InferredClassRuntime.CurrentProfile.TitleId} hand={weapon} seed={trial.seed}");
            var supplies = new GameLabSuppliesControls();
            var stamina = (StaminaManager)game.StaminaManager;
            bool Clear()
            {
                foreach (var enemy in Combat.EnemyHealth.ActiveInstances)
                    if (enemy && enemy.isActiveAndEnabled && !enemy.IsDead &&
                        (enemy.transform.position - actor.transform.position).sqrMagnitude < 16f)
                        return false;
                return true;
            }
            string Status() => $"hp={hp.CurrentHP} wear={gear.GetItemDurability(weapon)?.CurrentDurability} arrows={bag.GetAmount(arrows)} mana={((ManaManager)game.ManaManager).CurrentMana} pos={actor.transform.position} modal={game.ModalManager.CurrentModal}";
            for (int floor = 1; floor <= 15; ++floor)
            {
                Assert.AreEqual(floor, run.CurrentCaveLevel);
                Assert.AreEqual(trial.seed, run.CaveRunSeed);
                var map = run.State.VisitedLevelSnapshots[floor];
                var body = actor.GetComponent<Rigidbody2D>();
                var path = new GameLabCaveRoute(map, supplies.PassageMemory(trial.seed, floor), body);
                Debug.Log($"Academia journey floor={floor} layout={map.LayoutHash} {Status()}");
                if (CombatStateProvider.IsInCombat?.Invoke() != true && hp.CurrentHP > 0)
                    yield return SpendEarnedPoints(ActiveStyle);
                using var combat = new GameLabCombatControls(style);
                if (floor == 15)
                {
                    trial.gate = gate.Id;
                    trial.boss = gate.BossEnemyId;
                    var enemy = BossDrill.Resolve(trial);
                    trial.bossStart = trial.bossHp = enemy.CurrentHp;
                    Assert.AreEqual(enemy.MaxHp, enemy.CurrentHp);
                    Assert.IsFalse(run.CanAdvancePastCurrentBossGate());
                }
                using var duel = floor == 15 ? new BossDrill(run, trial) : null;
                int hits = 0, kills = 0, received = 0;
                float unsafeUntil = 0;
                void Hurt(PlayerDamagedEvent e)
                {
                    received += e.DamageAmount;
                    if (duel != null && e.DamageAmount > 0)
                        unsafeUntil = Time.time + 3f;
                    path.NoteDamage(actor.transform.position, e.DamageAmount, e.SourceId);
                    if (received / 20 != (received - e.DamageAmount) / 20)
                        Debug.Log($"Academia contact floor={floor} actions={combat.Attacks} hits={hits} kills={kills} stamina={((StaminaManager)game.StaminaManager).CurrentStamina} incoming={received} {Status()}");
                }
                void Strike(DamageAppliedEvent e)
                {
                    if (e.SourceKind is DamageSourceKind.PlayerMelee or DamageSourceKind.PlayerMagic or DamageSourceKind.PlayerRanged &&
                        e.DamageResult.FinalDamage > 0) hits++;
                }
                void Kill(EnemyKilledEvent e) => kills++;
                GameEventBus.Subscribe<PlayerDamagedEvent>(Hurt);
                GameEventBus.Subscribe<DamageAppliedEvent>(Strike);
                GameEventBus.Subscribe<EnemyKilledEvent>(Kill);
                try
                {
                    float nextPlan = 0;
                    float nextBreak = 0;
                    int attempts = 0;
                    Vector2 lastPlan = actor.transform.position;
                    for (int frame = 1; frame <= 9000 && run.CurrentCaveLevel == floor; frame++)
                    {
                        Assert.Greater(hp.CurrentHP, 0, $"Derrota no andar {floor}");
                        Assert.AreNotEqual(ModalType.Death, game.ModalManager.CurrentModal, $"Derrota no andar {floor} durante uma ação");
                        if (frame % 1000 == 0) Debug.Log($"Academia progress floor={floor} frame={frame} boss={trial.bossHp} {Status()}");
                        if (duel != null)
                        {
                            trial.attacks = combat.Attacks;
                            if (duel.Observe(trial, frame))
                            {
                                Debug.Log($"Academia finished seed={trial.seed} hits={trial.bossHits} boss={trial.bossHp} gate={trial.gateOpen} {Status()}");
                                yield break;
                            }
                        }
                        if (game.ModalManager.HasActiveModal) { yield return null; continue; }
                        bool arrowsGone = style == "arqueiro" && bag.GetAmount(arrows) == 0;
                        var durability = gear.GetItemDurability(weapon);
                        bool worn = durability?.CurrentDurability <= (floor == 15 ? 45 : 5);
                        // Keep the original sword in good condition for the gate.
                        bool rotate = style == "forjado" && !usingForgedSword && durability?.CurrentDurability < 95 &&
                            !actor.IsWalkingFromAtlas && CombatStateProvider.IsInCombat?.Invoke() != true && Clear();
                        if (arrowsGone || rotate || (worn && style is "lanceiro" or "forjado" or "arqueiro"))
                        {
                            combat.Dispose();
                            bool equipForged = style == "forjado" && !usingForgedSword;
                            string replacement = equipForged ? ReplacementSword : "item_weapon_sword_iron";
                            int spare = -1;
                            for (int i = 0; i < bag.Capacity; i++)
                                if (GameLabSuppliesControls.Usable(bag.Slots[i]) && !bag.Slots[i].IsEquipped && bag.Slots[i].ItemId == replacement)
                                    spare = i;
                            Assert.GreaterOrEqual(spare, 0, "Sem arma de reserva");
                            var expected = bag.Slots[spare].ItemInstanceId;
                            yield return supplies.Backpack(spare, true);
                            weapon = gear.GetEquippedItem(EquipmentSlot.RightHand);
                            Assert.AreEqual(expected, weapon);
                            usingForgedSword = equipForged;
                            if (!usingForgedSword) style = "espada";
                            Debug.Log($"Academia backup floor={floor} hand={weapon} {Status()}");
                            continue;
                        }
                        Vector2 pos = actor.transform.position;
                        if (duel != null && duel.Target && Vector2.Distance(duel.Target.ClosestPoint(pos), pos) < (style is "mago" or "arqueiro" ? 5f : 3f) &&
                            !Physics2D.Linecast(pos, duel.Target.ClosestPoint(pos), LayerMask.GetMask("WorldSolid")).collider)
                        {
                            combat.Tick(focus: duel.Target, prepared: true);
                            yield return null;
                            continue;
                        }
                        bool underFire = Time.time < unsafeUntil;
                        if (!underFire && Time.time >= nextBreak && !actor.IsWalkingFromAtlas &&
                            (stamina.StaminaPercent < .45f || hp.CurrentHP <= hp.MaxHP * .75f) && Clear())
                        {
                            combat.Dispose();
                            float until = Time.time + 12f;
                            while (hp.CurrentHP > 0 && Time.time >= unsafeUntil && Time.time < until && Clear() &&
                                   (stamina.StaminaPercent < .95f || hp.CurrentHP <= hp.MaxHP * .75f))
                            {
                                if (supplies.NeedsCare) yield return supplies.Care();
                                else yield return null;
                            }
                            nextBreak = Time.time + 3;
                            if (hp.CurrentHP > 0) Debug.Log($"Academia rest floor={floor} hp={hp.CurrentHP} stamina={stamina.CurrentStamina}");
                            continue;
                        }
                        if (!underFire && supplies.NeedsCare)
                        {
                            combat.Dispose();
                            yield return supplies.Care();
                            continue;
                        }
                        var heading = actor.IsWalkingFromAtlas ? Vector2.zero : path.Steer(pos, advance: true);
                        if (heading == Vector2.zero && !actor.IsWalkingFromAtlas && Time.time >= nextPlan)
                        {
                            combat.Dispose();
                            var focus = actor.GetComponentInChildren<Interaction.InteractionSystem>()?.GetCurrentInteractable();
                            if (duel == null && focus is Cave.CaveExitPortal portal &&
                                portal.name.IndexOf("forward", StringComparison.OrdinalIgnoreCase) >= 0)
                                yield return Press(KeyCode.E);
                            else
                            {
                                if (Vector2.Distance(lastPlan, pos) > 2f) attempts = 0;
                                lastPlan = pos;
                                if (++attempts % 3 == 0)
                                {
                                    yield return ApproachPassage(actor, true);
                                    path = new GameLabCaveRoute(map, supplies.PassageMemory(trial.seed, floor), body);
                                }
                                else yield return Atlas(duel == null ? "WalkTo_descent" : "WalkTo_battle");
                            }
                            nextPlan = Time.time + .5f;
                            continue;
                        }
                        combat.Tick(keepRoute: actor.IsWalkingFromAtlas, heading: heading, transit: true, underFire: underFire);
                        yield return null;
                    }
                    Assert.AreEqual(floor + 1, run.CurrentCaveLevel, $"Sem avanço no andar {floor} {Status()}");
                    yield return null;
                }
                finally
                {
                    GameEventBus.Unsubscribe<PlayerDamagedEvent>(Hurt);
                    GameEventBus.Unsubscribe<DamageAppliedEvent>(Strike);
                    GameEventBus.Unsubscribe<EnemyKilledEvent>(Kill);
                }
            }
            Assert.Fail("Portão sem vitória confirmada");
        }
    }
}
#endif
