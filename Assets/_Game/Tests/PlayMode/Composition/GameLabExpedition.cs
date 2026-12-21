#if UNITY_EDITOR
using System;
using System.Collections.Generic;
using System.Linq;
using CindarsHope.Cave.Data;
using CindarsHope.Cave.Generation;
using CindarsHope.Cave.Runtime;
using CindarsHope.Combat;
using CindarsHope.Combat.Weapon;
using CindarsHope.Core.Data;
using CindarsHope.Enemy;
using CindarsHope.Foundation;
using CindarsHope.MainProgression.Runtime;
using CindarsHope.Player;
using UnityEditor;
using UnityEngine;
using Object = UnityEngine.Object;

namespace CindarsHope.Tests.PlayMode.Composition
{
    // Forward-only domain scenario. Never activates a second singleton or writes the live cave save.
    public sealed class GameLabExpedition : IDisposable
    {
        const string Elder = "enemy_draconic_elder";
        readonly CaveRunManager run;
        readonly CaveProceduralGenerator generator = new();
        readonly CaveEnemySpawnPlanner planner = new();
        readonly CaveSnapshotService snapshots = new();
        readonly CaveGenerationConfigSO config = Load<CaveGenerationConfigSO>("Cave/CaveGenerationConfig_Default");
        readonly CaveEcosystemBalanceSO balance = Load<CaveEcosystemBalanceSO>("Cave/CaveEcosystemBalance");
        readonly EnemySpawnProfileSO[] profiles = Catalog<EnemySpawnProfileSO>("EnemySpawn");
        readonly EnemySpawnPackSO[] packs = Catalog<EnemySpawnPackSO>("EnemySpawn");
        readonly EnemyFactionLockSO[] locks = Catalog<EnemyFactionLockSO>("EnemySpawn");
        readonly Dictionary<string, EnemyDataSO> enemies = Catalog<EnemyDataSO>("Enemies")
            .ToDictionary(e => e.enemyId, StringComparer.Ordinal);
        readonly WeaponDataSO bow = Load<WeaponDataSO>("Combat/Weapons/weapon_bow_wood");
        readonly PlayerNeedsBalanceSO needs = Load<PlayerNeedsBalanceSO>("Config/PlayerNeedsBalance");
        readonly Action<string> onKill;
        readonly Action<int> onEnter;
        readonly HashSet<string> defeated = new();
        int finalIndex;
        bool elderDefeated;

        public int Depth { get; private set; }
        public int Steps { get; private set; }
        CaveGeneratedLevel current;
        Vector2Int position;
        static readonly Vector2Int[] Directions = {Vector2Int.up, Vector2Int.left, Vector2Int.right, Vector2Int.down};

        void WalkTo(Vector2Int destination)
        {
            var queue = new Queue<Vector2Int>();
            var previous = new Dictionary<Vector2Int, Vector2Int> { [position] = position };
            queue.Enqueue(position);
            while (queue.Count > 0 && !previous.ContainsKey(destination))
            {
                var tile = queue.Dequeue();
                foreach (var direction in Directions)
                {
                    var next = tile + direction;
                    if (!current.WalkableTiles.Contains(next) || previous.ContainsKey(next)) continue;
                    previous.Add(next, tile);
                    queue.Enqueue(next);
                }
            }
            if (!previous.ContainsKey(destination))
                throw new InvalidOperationException($"Unreachable {destination} at {Depth} from {position}");
            var route = new Stack<Vector2Int>();
            for (var p = destination; p != position; p = previous[p]) route.Push(p);
            while (route.Count > 0)
            {
                position = route.Pop();
                Steps++;
                foreach (var spawn in run.State.VisitedLevelSnapshots[Depth].EnemySpawnPlan.Entries)
                {
                    if (defeated.Contains(spawn.EnemyInstanceId)) continue;
                    if (!enemies.TryGetValue(spawn.EnemyId, out var enemy))
                        throw new InvalidOperationException("Unknown spawn " + spawn.EnemyId);
                    if (enemy.IsBoss) continue; // Boss gates are resolved separately.
                    float reach = Mathf.Min(enemy.detectionRadius, bow.Range);
                    if ((spawn.GridPosition - position).sqrMagnitude <= reach * reach && Visible(spawn.GridPosition))
                        Engage(spawn);
                }
            }
        }

        bool Visible(Vector2Int target)
        {
            var delta = target - position;
            int steps = Math.Max(Math.Abs(delta.x), Math.Abs(delta.y));
            for (int i = 1; i < steps; i++)
            {
                var point = Vector2.Lerp(position, target, (float)i / steps);
                if (!current.WalkableTiles.Contains(Vector2Int.RoundToInt(point))) return false;
            }
            return true;
        }

        void Engage(CaveEnemySpawnPlanEntry spawn)
        {
            Duel(spawn.EnemyId, false);
            defeated.Add(spawn.EnemyInstanceId);
            run.State.VisitedLevelSnapshots[Depth].EnemyHpRecords.Add(new EnemyHpRecord
                { EnemyInstanceId = spawn.EnemyInstanceId, CurrentHp = 0 });
        }
        public int Kills { get; private set; }
        public int Attacks { get; private set; }
        public int Retreats { get; private set; }
        public int Recoveries { get; private set; }
        public double CombatSeconds { get; private set; }

        public GameLabExpedition(Action<string> onKill, Action<int> onEnter)
        {
            this.onKill = onKill;
            this.onEnter = onEnter;
            var gates = Load<CaveBossGateRegistrySO>("Cave/CaveBossGateRegistry");
            var host = new GameObject("Game Lab - isolated cave");
            host.SetActive(false);
            run = host.AddComponent<CaveRunManager>();
            using var serialized = new SerializedObject(run);
            serialized.FindProperty("_bossGateRegistry").objectReferenceValue = gates;
            serialized.ApplyModifiedPropertiesWithoutUndo();
            run.RestoreRuntimeState(new CaveRuntimeState
            {
                CaveWorldSeed = "cindars_world_seed_001", CaveRunSeed = "lab_001", CaveRunId = "lab_001"
            });
        }

        public void Dispose() => Object.Destroy(run.gameObject);

        public void AdvanceTo(int depth)
        {
            if (depth < 1 || depth > 101) throw new ArgumentOutOfRangeException(nameof(depth));
            while (Depth < depth)
            {
                if (Depth == 100 && !elderDefeated) throw new InvalidOperationException("Elder alive");
                if (current != null) WalkTo(current.Exit);
                if (Depth > 0 && !run.CanAdvanceToLevelSilent(Depth, Depth + 1))
                {
                    if (!run.TryGetBossGateForLevel(Depth, out var gate))
                        throw new InvalidOperationException($"Blocked at {Depth}");
                    Duel(gate.BossEnemyId, true);
                    run.MarkBossAsDefeated(gate.Id, Depth);
                    run.UnlockCheckpoint(gate.CheckpointUnlockedOnDefeat);
                    if (!run.CanAdvanceToLevelSilent(Depth, Depth + 1))
                        throw new InvalidOperationException($"Gate still locked: {gate.Id}");
                }

                int target = Depth + 1;
                var layout = CaveBiomeLayoutProfile.ForLevel(target);
                var level = generator.Generate(config, target, run.CaveWorldSeed, run.CaveRunSeed, layout.BandId, layout);
                current = level;
                position = level.Entrance;
                if (!level.WalkableTiles.Contains(level.Entrance) || !level.WalkableTiles.Contains(level.Exit))
                    throw new InvalidOperationException($"Invalid portals at {target}");
                var plan = planner.CreatePlan(level, run, profiles, packs, locks, balance);
                var snapshot = snapshots.CaptureSnapshot(level, run.CaveWorldSeed, run.CaveRunSeed,
                    plan, null, null, run.State.DepletedNodeIds);
                run.State.VisitedLevelSnapshots.Add(target, snapshot);
                run.EnterLevel(target);
                Depth = run.CurrentCaveLevel;
                if (Depth != target) throw new InvalidOperationException($"Entry failed at {target}");
                defeated.Clear();
                onEnter(Depth);
            }
        }

        public void Hunt(int count)
        {
            if (count < 0) throw new ArgumentOutOfRangeException(nameof(count));
            int goal = checked(Kills + count);
            while (Kills < goal)
            {
                if (Depth == 0) AdvanceTo(1);
                var snapshot = run.State.VisitedLevelSnapshots[Depth];
                var spawn = snapshot.EnemySpawnPlan.Entries
                    .Where(e => !defeated.Contains(e.EnemyInstanceId) && !enemies[e.EnemyId].IsBoss)
                    .OrderBy(e => (e.GridPosition - position).sqrMagnitude).FirstOrDefault();
                if (spawn == null)
                {
                    if (Depth >= 100) throw new InvalidOperationException("No more ordinary targets");
                    AdvanceTo(Depth + 1);
                    continue;
                }
                WalkTo(spawn.GridPosition);
                if (!defeated.Contains(spawn.EnemyInstanceId)) Engage(spawn);
            }
        }

        public void FightBoss(string bossId)
        {
            WalkTo(current.Exit);
            if (Depth == 100 && bossId == Elder && !elderDefeated)
            {
                Duel(bossId, true);
                elderDefeated = true;
                return;
            }
            if (Depth != 101 || finalIndex >= 3 || EndgameEncounterCatalog.At(finalIndex).BossId != bossId)
                throw new InvalidOperationException($"Unexpected encounter {bossId} at {Depth}");
            Duel(bossId, true);
            finalIndex++;
        }

        // Fixture: a wood bow, 100 stamina, unobstructed retreat, one pursuing contact attacker.
        // No projectiles, special phases, physical pathing, inventory, durability or real-time inputs.
        void Duel(string id, bool boss)
        {
            if (!enemies.TryGetValue(id, out var enemy) || enemy.IsBoss != boss || enemy.maxHp <= 0)
                throw new InvalidOperationException($"Invalid encounter {id} at {Depth}");
            int min = CaveBandScaling.BandMinLevel(CaveBandScaling.BandForLevel(Depth));
            int hp = boss ? enemy.maxHp : CaveBandScaling.ScaleHp(enemy.maxHp, Depth, min);
            int defense = boss ? enemy.defense : CaveBandScaling.ScaleDefense(enemy.defense, Depth, min);
            var hit = DamageCalculator.Calculate(new DamageRequest(id, bow.BaseDamage, bow.DamageType, bow.Id), defense);
            var player = PlayerController.ActiveInstance;
            if (player == null) throw new InvalidOperationException("No active player for expedition");
            float speed = player.CurrentMoveSpeed;
            float closing = enemy.moveSpeed * bow.BaseCooldownSeconds;
            const float capacity = 100f;
            if (hp <= 0 || hit.FinalDamage <= 0 || speed <= enemy.moveSpeed || bow.StaminaCost > capacity ||
                needs.BaseStaminaRegenRate <= 0 || bow.Range - closing <= enemy.stopDistance)
                throw new InvalidOperationException($"Cannot sustain ranged combat against {id} at {Depth}");
            float stamina = capacity;
            float distance = bow.Range;
            while (hp > 0)
            {
                if (distance - closing <= enemy.stopDistance || stamina < bow.StaminaCost)
                {
                    Retreats++;
                    float retreatSeconds = (bow.Range - distance) / (speed - enemy.moveSpeed);
                    if (stamina < bow.StaminaCost)
                    {
                        // Rest while matching pursuit speed once the gap is restored.
                        float regenSeconds = Mathf.Ceil((capacity - stamina) / needs.BaseStaminaRegenRate);
                        retreatSeconds = Mathf.Max(retreatSeconds, 1f + regenSeconds);
                        stamina = Mathf.Min(capacity, stamina + regenSeconds * needs.BaseStaminaRegenRate);
                        Recoveries++;
                    }
                    CombatSeconds += retreatSeconds;
                    distance = bow.Range;
                }
                stamina -= bow.StaminaCost;
                distance -= closing;
                CombatSeconds += bow.BaseCooldownSeconds;
                hp -= hit.FinalDamage;
                Attacks++;
            }
            Kills++;
            onKill(id);
        }

        static T Load<T>(string name) where T : Object =>
            AssetDatabase.LoadAssetAtPath<T>($"Assets/_Game/Data/{name}.asset")
            ?? throw new InvalidOperationException($"Missing {name}");

        static T[] Catalog<T>(string folder) where T : Object =>
            AssetDatabase.FindAssets("t:" + typeof(T).Name, new[] { "Assets/_Game/Data/" + folder })
                .Select(AssetDatabase.GUIDToAssetPath).OrderBy(path => path, StringComparer.Ordinal)
                .Select(path => AssetDatabase.LoadAssetAtPath<T>(path)).ToArray();
    }
}
#endif
