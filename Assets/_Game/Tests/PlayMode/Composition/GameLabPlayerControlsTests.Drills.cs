#if UNITY_EDITOR
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using CindarsHope.Cave.Runtime;
using CindarsHope.Combat;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Player;
using CindarsHope.Player.InputRouting;
using CindarsHope.Save;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed partial class GameLabPlayerControlsTests
    {
        [Serializable]
        sealed class Trial
        {
            public string version, exercise, save, seed, layout, outcome, initial;
            public int format, randomSeed, budget;
            public int floor, kills, attacks, damage, hp, startHp, contacts;
            public float step, distance;
            public int triggerFrame, clearFrames, angle, width, length;
            public string gate, boss;
            public int bossStart, bossHp, phase, bossHits, bossDamage;
            public bool gateOpen, hasPhases;
            public bool Duel => exercise == "chefe" || exercise == "expedicao";
            public List<int> keys = new();
            public List<string> states = new();
        }

        sealed class Playback : IPlayerKeyReader
        {
            static readonly KeyCode[] Buttons = { KeyCode.W, KeyCode.S, KeyCode.A, KeyCode.D,
                KeyCode.LeftShift, KeyCode.LeftControl, KeyCode.X, KeyCode.Space, KeyCode.G, KeyCode.E };
            int current, previous;
            static int Bit(KeyCode code)
            {
                int i = Array.IndexOf(Buttons, code);
                return i < 0 ? 0 : 1 << i;
            }
            public static int Read(IPlayerKeyReader input)
            {
                int value = 0;
                foreach (var key in Buttons)
                    if (key == KeyCode.Space ? input.GetKeyDown(key) : input.GetKey(key)) value |= Bit(key);
                return value;
            }
            public void Next(int mask) { previous = current; current = mask; }
            public bool GetKey(KeyCode key) => key != KeyCode.Space && (current & Bit(key)) != 0;
            public bool GetKeyDown(KeyCode key) => (current & Bit(key)) != 0 && (previous & Bit(key)) == 0;
            public bool GetKeyUp(KeyCode key) => (previous & Bit(key)) != 0 && (current & Bit(key)) == 0;
        }

        static IEnumerator RestoreAcademy(string dir, Trial trial, bool shopping = false, bool journey = false)
        {
            string slot = journey && ActiveStyle != "espada" ? ActiveStyle :
                trial.exercise == "expedicao" && !shopping ? "preparada" : "partida";
            var source = Path.Combine(dir, slot + ".json");
            var bytes = File.ReadAllBytes(source);
            trial.save = Digest(bytes);
            Assert.AreEqual(File.ReadAllText(Path.Combine(dir, slot + ".sha256")), trial.save, "Save alterado");
            var run = JsonUtility.FromJson<GameSaveData>(Encoding.UTF8.GetString(bytes)).CaveRun;
            yield return NewCampaign();
            var file = AcademySavePath();
            Directory.CreateDirectory(Path.GetDirectoryName(file));
            File.WriteAllBytes(file, bytes);
            string loaded = null;
            void Loaded(GameLoadedEvent e) { if (e.WasSuccessful) loaded = e.SavePath; }
            GameEventBus.Subscribe<GameLoadedEvent>(Loaded);
            try
            {
                yield return Press(KeyCode.Escape);
                yield return SelectAction("Carregar partida", "Load game");
                Assert.AreEqual(ModalType.SystemConfirm, GameBootstrap.Instance.ModalManager.CurrentModal);
                yield return Press(KeyCode.Return);
                Assert.AreEqual(file, loaded);
                for (int i = 0; i < 8; i++) yield return null;
            }
            finally { GameEventBus.Unsubscribe<GameLoadedEvent>(Loaded); }
            if (shopping)
            {
                if (trial.exercise == "forja")
                {
                    yield return ForgeTraining();
                    yield break;
                }
                if (ActiveStyle == "forjado") yield return ForgeTraining();
                if (ActiveStyle is "espada" or "forjado") yield return PrepareExpedition();
                else yield return PrepareStyle(ActiveStyle);
                yield return SaveAcademy(dir, ActiveStyle == "espada" ? "preparada" : ActiveStyle,
                    run.RunSeed, run.CurrentLevel, run.CurrentLevelSnapshot.LayoutHash);
                yield break;
            }
            if (trial.exercise == "expedicao" && ActiveStyle is "espada" or "forjado") CheckReadiness();
            yield return EnterCave();
            var live = CaveRunManager.Instance;
            trial.floor = live.CurrentCaveLevel;
            trial.seed = live.CaveRunSeed;
            Assert.AreEqual(run.RunSeed, trial.seed);
            Assert.AreEqual(run.WorldSeed, live.CaveWorldSeed);
            Assert.AreEqual(run.CurrentLevel, trial.floor);
            var map = live.State.VisitedLevelSnapshots[trial.floor];
            trial.layout = map.LayoutHash;
            Assert.AreEqual(run.CurrentLevelSnapshot.LayoutHash, trial.layout);
            Assert.IsTrue(new CaveSnapshotService().ValidateReplayHash(map));
            if (trial.Duel && !journey) yield return PrepareBossArena(live, trial);
            Debug.Log($"Academia restored seed={trial.seed} floor={trial.floor} layout={trial.layout} save={trial.save}");
        }

        static string StateOfDrill(Trial t)
        {
            var game = GameBootstrap.Instance;
            var player = PlayerController.ActiveInstance;
            var pos = player.transform.position;
            int Q(float value) => Mathf.RoundToInt(value * 1000);
            var enemies = new StringBuilder();
            int nearby = 0;
            foreach (var e in EnemyHealth.ActiveInstances.Where(e => e && !e.IsDead && e.isActiveAndEnabled)
                         .OrderBy(e => e.EnemyInstanceId, StringComparer.Ordinal))
            {
                var p = e.transform.position;
                if ((pos - p).sqrMagnitude <= 9) nearby++;
                enemies.Append(e.EnemyInstanceId).Append(':').Append(e.CurrentHp).Append(':')
                    .Append(Q(p.x)).Append(',').Append(Q(p.y)).Append('|');
            }
            t.contacts = Math.Max(t.contacts, nearby);
            var stats = (PlayerManager)game.PlayerManager;
            t.hp = stats.CurrentHP;
            var equipment = Equipment.EquipmentManager.Instance;
            string hand = equipment.GetEquippedItem(EquipmentSlot.RightHand);
            int wear = string.IsNullOrEmpty(hand) ? -1 : equipment.GetItemDurability(hand)?.CurrentDurability ?? -1;
            return $"{Q(pos.x)},{Q(pos.y)}/{t.hp}/{((StaminaManager)game.StaminaManager).CurrentStamina}/" +
                $"{stats.CurrentGold}/{((HungerManager)game.HungerManager).CurrentHunger}/{hand}/{wear}/" +
                $"{t.attacks}/{t.kills}/{t.damage}/{nearby}/{game.ModalManager.CurrentModal}/" +
                Digest(Encoding.UTF8.GetBytes(enemies.ToString())) +
                (t.exercise == "expedicao" ? ExpeditionState(equipment) : "");
        }

        [UnityTest, Timeout(900000)]
        public IEnumerator AcademyDrill()
        {
            var dir = AcademyFolder();
            var exercise = Environment.GetEnvironmentVariable("VAALARA_LAB_DRILL") ?? "combate";
            Assert.IsTrue(new[] { "combate", "travessia", "retirada", "grupo", "cerco", "corredor", "chefe", "expedicao", "forja", "lanceiro", "arqueiro", "adaga", "mago", "forjado" }.Contains(exercise));
            var mode = Environment.GetEnvironmentVariable("VAALARA_LAB_MODE") ?? "record";
            Assert.IsTrue(new[] { "record", "replay", "train", "prepare", "journey", "forge", "style" }.Contains(mode));
            Assert.Contains(ActiveStyle, new[] { "espada", "lanceiro", "arqueiro", "adaga", "mago", "forjado" });
            bool journey = mode == "journey";
            bool shopping = mode == "prepare" || mode == "forge" || mode == "style";
            if (mode == "style") Assert.IsFalse(File.Exists(Path.Combine(dir, ActiveStyle + ".json")));
            if (mode == "prepare")
            {
                Assert.AreEqual("expedicao", exercise);
                Assert.IsFalse(File.Exists(Path.Combine(dir, "preparada.json")));
            }
            string baseline = Path.Combine(dir, exercise + ".json");
            if (mode == "record") Assert.IsFalse(File.Exists(baseline), "Gravação existente");
            var original = mode == "record" || shopping || journey ? null : JsonUtility.FromJson<Trial>(File.ReadAllText(baseline));
            var trial = new Trial { format = 1, randomSeed = 1843, version = Application.unityVersion,
                exercise = exercise, step = Time.fixedDeltaTime };
            int maximum = Mathf.RoundToInt((exercise == "expedicao" ? 180f : 45f) / trial.step);
            trial.budget = original?.budget ?? 0;
            var budget = Environment.GetEnvironmentVariable("VAALARA_LAB_FRAMES");
            if (mode == "record" && !string.IsNullOrEmpty(budget))
            {
                Assert.IsTrue(int.TryParse(budget, out trial.budget));
                Assert.That(trial.budget, Is.InRange(1, maximum));
            }
            if (trial.budget == 0) trial.budget = maximum;
            Assert.That(trial.budget, Is.InRange(1, maximum));
            var clock = Time.captureDeltaTime;
            var rng = UnityEngine.Random.state;
            try
            {
                // Editor start-up consumes a variable fraction of the first physics tick.
                // Align before loading the farm. The exercise then uses one normal tick per frame.
                var rate = Time.timeAsRational.Ticks;
                double tick = (double)rate.Denominator / rate.Numerator;
                double anchor = 2.0 + Math.Floor(trial.step * .5 / tick) * tick;
                Assert.Less(Time.timeAsDouble, anchor);
                while (anchor - Time.timeAsDouble > .15)
                {
                    Time.captureDeltaTime = .1f;
                    yield return null;
                }
                // Use a short final interval so conversion to float preserves the clock tick.
                while (anchor - Time.timeAsDouble > .03)
                {
                    Time.captureDeltaTime = trial.step;
                    yield return null;
                }
                // Unity truncates captureDeltaTime to whole ticks. Aim at the middle of the tick.
                Time.captureDeltaTime = (float)(anchor - Time.timeAsDouble + tick * .5);
                yield return null;
                Time.captureDeltaTime = trial.step;
                Debug.Log($"Academia clock time={Time.timeAsDouble:R} fixed={Time.fixedTimeAsDouble:R}");
                Assert.AreEqual(anchor, Time.timeAsDouble, tick * .25);
                UnityEngine.Random.InitState(trial.randomSeed);
                yield return RestoreAcademy(dir, trial, shopping, journey);
                if (shopping) yield break;
                if (journey)
                {
                    yield return FirstGateJourney(trial);
                    yield break;
                }
                if (original != null)
                {
                    Assert.AreEqual(original.format, trial.format);
                    Assert.AreEqual(original.randomSeed, trial.randomSeed);
                    Assert.AreEqual(original.floor, trial.floor);
                    Assert.AreEqual(original.version, trial.version);
                    Assert.AreEqual(original.step, trial.step);
                    Assert.AreEqual(original.save, trial.save);
                    Assert.AreEqual(original.exercise, exercise);
                    Assert.AreEqual(original.seed, trial.seed);
                    Assert.AreEqual(original.layout, trial.layout);
                    if (trial.Duel)
                    {
                        Assert.AreEqual(original.gate, trial.gate);
                        Assert.AreEqual(original.boss, trial.boss);
                        Assert.AreEqual(original.bossStart, trial.bossStart);
                        Assert.AreEqual(original.hasPhases, trial.hasPhases);
                    }
                    Assert.AreEqual(original.keys.Count, original.states.Count);
                    Assert.IsNotEmpty(original.keys);
                    Assert.LessOrEqual(original.keys.Count, trial.budget);
                }
                string file = mode == "record" ? baseline :
                    Path.Combine(dir, exercise + "-" + mode + "-" + Guid.NewGuid().ToString("N") + ".json");
                var tape = mode == "replay" ? original : null;
                trial.initial = StateOfDrill(trial);
                trial.startHp = trial.hp;
                Debug.Log($"Academia start mode={mode} exercise={exercise} state={trial.initial}");
                if (original != null) Assert.AreEqual(original.initial, trial.initial, "Estado inicial divergente");
                yield return RunDrill(trial, tape);
                if (trial.Duel)
                    Debug.Log($"Academia bossResult hp={trial.bossStart}->{trial.bossHp} hits={trial.bossHits} damage={trial.bossDamage} phase={trial.phase} gateOpen={trial.gateOpen}");
                File.WriteAllText(file, JsonUtility.ToJson(trial, true));
                Debug.Log($"Academia result mode={mode} exercise={exercise} outcome={trial.outcome} frames={trial.keys.Count} hp={trial.startHp}->{trial.hp} damage={trial.damage} attacks={trial.attacks} kills={trial.kills} nearby={trial.contacts} distance={trial.distance:F2} file={Path.GetFileName(file)}");
                if (tape != null)
                {
                    for (int i = 0; i < Math.Min(trial.states.Count, tape.states.Count); i++)
                        Assert.AreEqual(tape.states[i], trial.states[i], $"Divergência no quadro {i+1}");
                    Assert.AreEqual(tape.states.Count, trial.states.Count);
                    Assert.AreEqual(tape.outcome, trial.outcome);
                    Assert.AreEqual(tape.hp, trial.hp);
                    Debug.Log("Academia replay matched frames=" + trial.states.Count);
                }
                else Assert.AreEqual("success", trial.outcome, "Objetivo do exercício não cumprido. Gravação preservada.");
            }
            finally
            {
                UnityEngine.Random.state = rng;
                Time.captureDeltaTime = clock;
            }
        }

        static IEnumerator RunDrill(Trial t, Trial tape)
        {
            bool crossing = t.exercise == "travessia";
            bool group = t.exercise == "grupo";
            bool escape = t.exercise == "retirada";
            bool spatial = t.exercise == "cerco" || t.exercise == "corredor";
            var run = CaveRunManager.Instance;
            using var duel = t.Duel ? new BossDrill(run, t) : null;
            var challenge = spatial ? new SpatialDrill(run.State.VisitedLevelSnapshots[t.floor]) : null;
            var route = new GameLabCaveRoute(run.State.VisitedLevelSnapshots[t.floor], new Dictionary<Vector2Int, int>());
            var actor = PlayerController.ActiveInstance;
            var attack = actor.GetComponent<PlayerAttackController>();
            var oldMove = actor.KeyReader;
            var oldAttack = attack.KeyReader;
            var input = new Playback();
            void Hit(PlayerDamagedEvent e) => t.damage += e.DamageAmount;
            void Kill(EnemyKilledEvent e) => t.kills++;
            void Attack(PlayerOffensiveActionCommittedEvent e) => t.attacks++;
            GameEventBus.Subscribe<PlayerDamagedEvent>(Hit);
            GameEventBus.Subscribe<EnemyKilledEvent>(Kill);
            GameEventBus.Subscribe<PlayerOffensiveActionCommittedEvent>(Attack);
            using var combat = new GameLabCombatControls();
            try
            {
                if (!crossing && !group && !spatial && duel == null) yield return Atlas("WalkTo_battle");
                if (tape != null) { actor.KeyReader = input; attack.KeyReader = input; }
                Vector2 start = actor.transform.position;
                int limit = t.budget;
                t.outcome = "timeout";
                for (int i = 0; i < limit; i++)
                {
                    if (tape != null && i >= tape.keys.Count) { t.outcome = "missingInput"; break; }
                    if (tape != null) input.Next(tape.keys[i]);
                    else if (!escape)
                    {
                        bool explore = spatial || crossing || (group && t.contacts < 2);
                        combat.Tick(heading: explore ? route.Steer(actor.transform.position) : default,
                            focus: duel?.Target, prepared: t.exercise == "expedicao");
                    }
                    yield return null;
                    t.keys.Add(tape == null ? Playback.Read(combat) : tape.keys[i]);
                    t.states.Add(StateOfDrill(t));
                    t.distance = Vector2.Distance(start, actor.transform.position);
                    if (duel != null)
                    {
                        bool won = duel.Observe(t);
                        t.states[i] += $"/{t.bossHp}/{t.phase}/{t.gateOpen}/{t.bossHits}/{t.bossDamage}";
                        if (t.hp <= 0) { t.outcome = "defeat"; break; }
                        if (won) { t.outcome = "success"; break; }
                        continue;
                    }
                    if (t.hp <= 0) { t.outcome = "defeat"; break; }
                    if (spatial)
                    {
                        bool cleared = challenge.Observe(t, actor.transform.position);
                        t.states[i] += $"/{t.triggerFrame}/{t.angle}/{t.clearFrames}/{t.width}/{t.length}";
                        if (cleared) { t.outcome = "success"; break; }
                        continue;
                    }
                    if (crossing && t.distance >= 10f) { t.outcome = "success"; break; }
                    if (escape && t.damage > 0) { t.outcome = "withdraw"; break; }
                    if (!crossing && !escape && t.attacks > 0 && t.kills > 0 &&
                        (t.exercise != "grupo" || t.contacts >= 2 && t.kills >= 2))
                    { t.outcome = "success"; break; }
                }
            }
            finally
            {
                combat.Dispose();
                if (tape != null)
                {
                    if (actor) actor.KeyReader = oldMove;
                    if (attack) attack.KeyReader = oldAttack;
                }
                GameEventBus.Unsubscribe<PlayerDamagedEvent>(Hit);
                GameEventBus.Unsubscribe<EnemyKilledEvent>(Kill);
                GameEventBus.Unsubscribe<PlayerOffensiveActionCommittedEvent>(Attack);
            }
            if (t.outcome == "withdraw")
            {
                yield return ReturnToFarm();
                t.hp = ((PlayerManager)GameBootstrap.Instance.PlayerManager).CurrentHP;
                t.outcome = t.hp > 0 ? "success" : "defeat";
            }
        }
    }
}
#endif
