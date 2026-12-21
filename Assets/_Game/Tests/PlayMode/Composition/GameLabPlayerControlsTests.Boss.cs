#if UNITY_EDITOR
using System;
using System.Collections;
using System.Linq;
using CindarsHope.Cave.Runtime;
using CindarsHope.Combat;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Player;
using CindarsHope.Magic;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using NUnit.Framework;
using UnityEngine;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed partial class GameLabPlayerControlsTests
    {
        static string ExpeditionState(Equipment.EquipmentManager equipment)
        {
            var chest = equipment.GetEquippedItem(EquipmentSlot.Chest);
            var mana = (ManaManager)GameBootstrap.Instance.ManaManager;
            return $"/{chest}/{mana.CurrentMana}/{PlayerSpellbook.Instance.PreparedSpellId}";
        }

        static IEnumerator PrepareExpedition()
        {
            var game = GameBootstrap.Instance;
            var player = (PlayerManager)game.PlayerManager;
            int gold = player.CurrentGold;
            var supplies = new GameLabSuppliesControls();
            var gear = Equipment.EquipmentManager.Instance;
            string weapon = gear.GetEquippedItem(EquipmentSlot.RightHand);
            if (!string.IsNullOrEmpty(weapon) && gear.GetItemDurability(weapon) is { } wear &&
                wear.DurabilityPercent <= .4f) yield return MaintainWeapon();
            var bag = (Inventory.InventoryManager)GameBootstrap.Instance.InventoryManager;
            bool buy = !bag.Slots.Any(s => GameLabSuppliesControls.Usable(s) && s.ItemId == ExpeditionArmor);
            bool unarmed = !bag.Slots.Any(s => GameLabSuppliesControls.Usable(s) && GameLabSuppliesControls.Weapon(s.ItemId));
            if (buy || unarmed) yield return BuyExpeditionGear(unarmed, buy);
            yield return supplies.Prepare();
            yield return RecoverAtFarm(supplies);
            CheckReadiness();
            Debug.Log($"Academia supplies gold={gold}->{((PlayerManager)GameBootstrap.Instance.PlayerManager).CurrentGold} purchased={buy}");
        }

        static void CheckReadiness()
        {
            var player = (PlayerManager)GameBootstrap.Instance.PlayerManager;
            var gear = Equipment.EquipmentManager.Instance;
            string hand = gear.GetEquippedItem(EquipmentSlot.RightHand);
            Assert.That(gear.GetEquippedItem(EquipmentSlot.Chest), Does.StartWith(ExpeditionArmor));
            Assert.IsNotEmpty(hand);
            Assert.That(gear.GetItemDurability(hand).DurabilityPercent, Is.GreaterThan(.4f));
            Assert.Greater(gear.CurrentProtection.Defense, 0);
            Assert.GreaterOrEqual(player.CurrentHP, player.MaxHP);
            Assert.AreEqual("spell_minor_heal", PlayerSpellbook.Instance.PreparedSpellId);
            Debug.Log($"Academia ready gold={player.CurrentGold} hp={player.CurrentHP} defense={gear.CurrentProtection.Defense} hand={hand} gear={ExpeditionState(gear)}");
        }

        // Isolated fixture only. The saved run is read from a temporary copy.
        // No traversal credit, unlocks or rewards are supplied to the player.
        static IEnumerator PrepareBossArena(CaveRunManager run, Trial t)
        {
            const int floor = 15;
            Assert.IsTrue(run.TryGetBossGateForLevel(floor, out var gate));
            Assert.IsFalse(run.IsBossDefeated(gate.Id));
            var level = run.GetComponent<Cave.CaveLevelRuntimeController>();
            Assert.IsNotNull(level);
            run.EnterLevel(floor);
            level.SetSpawnAnchorForNextGeneration(CaveSpawnAnchor.ForwardExit);
            level.GenerateCurrentLevel();
            for (int i = 0; i < 5; i++) yield return null;
            Assert.AreEqual(floor, run.CurrentCaveLevel);
            Assert.AreEqual(t.seed, run.CaveRunSeed);
            var map = run.State.VisitedLevelSnapshots[floor];
            Assert.IsTrue(new CaveSnapshotService().ValidateReplayHash(map));
            Assert.IsTrue(level.IsBossFightActive);
            Assert.IsFalse(run.CanAdvancePastCurrentBossGate());
            t.layout = map.LayoutHash;
            t.floor = floor;
            t.gate = gate.Id;
            t.boss = gate.BossEnemyId;
            var enemy = BossDrill.Resolve(t);
            var body = enemy.GetComponent<Collider2D>();
            Assert.IsTrue(body && body.enabled);
            Debug.Log($"Academia bossBody layer={LayerMask.LayerToName(body.gameObject.layer)} id={enemy.EnemyId}");
            Assert.AreEqual(LayerMask.NameToLayer("Enemy"), body.gameObject.layer,
                "O filtro de ataque da espada não detecta o corpo do chefe");
            t.bossStart = t.bossHp = enemy.CurrentHp;
            Assert.AreEqual(enemy.MaxHp, t.bossStart);
            var brain = enemy.GetComponent<BossBrainController>();
            t.hasPhases = brain && brain.HasProfile;
            t.phase = t.hasPhases ? brain.CurrentPhaseIndex : -1;
            Debug.Log($"Academia arena isolated=True floor={floor} gate={t.gate} boss={t.boss} hp={t.bossStart} locked=True phases={t.hasPhases}");
        }

        sealed class BossDrill : IDisposable
        {
            readonly CaveRunManager run;
            readonly EnemyHealth health;
            readonly BossBrainController brain;
            readonly string gate;
            readonly Trial trial;
            int defeats;
            public Collider2D Target { get; }

            public static EnemyHealth Resolve(Trial t) => EnemyHealth.ActiveInstances.Single(e =>
                e && e.isActiveAndEnabled && e.EnemyId == t.boss && e.GetComponent<CaveBossDeathReporter>());

            public BossDrill(CaveRunManager manager, Trial t)
            {
                run = manager;
                gate = t.gate;
                trial = t;
                health = Resolve(t);
                Target = health.GetComponent<Collider2D>();
                Assert.IsNotNull(Target);
                brain = health.GetComponent<BossBrainController>();
                GameEventBus.Subscribe<CaveBossDefeatedEvent>(Defeated);
                GameEventBus.Subscribe<DamageAppliedEvent>(Hit);
            }

            void Hit(DamageAppliedEvent hit)
            {
                if ((hit.SourceKind != DamageSourceKind.PlayerMelee && hit.SourceKind != DamageSourceKind.PlayerMagic &&
                    hit.SourceKind != DamageSourceKind.PlayerRanged) ||
                    hit.DamageResult.TargetId != trial.boss || hit.DamageResult.FinalDamage <= 0) return;
                trial.bossHits++;
                trial.bossDamage += hit.DamageResult.FinalDamage;
            }

            void Defeated(CaveBossDefeatedEvent e)
            {
                if (e.BossGateId == gate && e.CaveLevel == run.CurrentCaveLevel) defeats++;
            }

            public bool Observe(Trial t, int journeyFrame = 0)
            {
                t.bossHp = health ? health.CurrentHp : 0;
                t.gateOpen = run.CanAdvancePastCurrentBossGate();
                if (t.hasPhases && brain && t.phase != brain.CurrentPhaseIndex)
                {
                    t.phase = brain.CurrentPhaseIndex;
                    Debug.Log($"Academia phase index={t.phase} frame={t.keys.Count} hp={t.bossHp}");
                }
                if (t.bossHp < t.bossStart && t.triggerFrame == 0)
                {
                    t.triggerFrame = journeyFrame > 0 ? journeyFrame : t.keys.Count;
                    Debug.Log($"Academia bossHit frame={t.triggerFrame} hp={t.bossHp}");
                }
                if (t.bossHp > 0)
                {
                    Assert.IsFalse(t.gateOpen);
                    return false;
                }
                if (!t.gateOpen) return false;
                Assert.AreEqual(1, defeats);
                Assert.IsTrue(run.IsBossDefeated(gate));
                Assert.Greater(t.attacks, 0);
                Assert.Greater(t.bossHits, 0);
                Debug.Log($"Academia victory gate={gate} defeats={defeats} open=True");
                return true;
            }

            public void Dispose()
            {
                GameEventBus.Unsubscribe<CaveBossDefeatedEvent>(Defeated);
                GameEventBus.Unsubscribe<DamageAppliedEvent>(Hit);
            }
        }
    }
}
#endif
