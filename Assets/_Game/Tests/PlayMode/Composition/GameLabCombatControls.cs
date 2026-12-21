#if UNITY_EDITOR
using System;
using CindarsHope.Combat;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Player;
using CindarsHope.Player.InputRouting;
using UnityEngine;

namespace CindarsHope.Tests.PlayMode.Composition
{
    // Call after Update from the route coroutine. Each key state lasts one gameplay frame.
    public sealed class GameLabCombatControls : IPlayerKeyReader, IDisposable
    {
        const float EngageDistance = 2.15f;
        const float StrikeDistance = 1.32f;
        readonly int walls = LayerMask.GetMask("WorldSolid");
        PlayerController mover;
        PlayerAttackController attacker;
        IPlayerKeyReader previousMove, previousAttack;
        Vector2 direction;
        int inputFrame = -1;
        int pressFrame = -2;
        int dodgeFrame = -2;
        Vector2 dashStart;
        bool trackingDash;
        float nextDodge;
        float nextPress;
        float guardUntil, nextGuard;
        bool engaged, sprint, reportedSprint;
        Vector2 away;
        int nearby;

        public int Attacks { get; private set; }
        public int Presses { get; private set; }

        float castingUntil, nextHeal;
        int healFrame = -2;
        int chargeStart = -2, chargeEnd = -2;
        int lastDamageAt, lastTargetHp;
        float approachUntil;
        readonly string style;
        float nextBolt;
        KeyCode ChargeKey => style == "adaga" ? KeyCode.Q : KeyCode.E;

        public GameLabCombatControls(string style = "espada") => this.style = style;

        public bool Tick(bool keepRoute = false, bool recovering = false, Vector2 heading = default, Collider2D focus = null, bool prepared = false, bool transit = false, bool underFire = false)
        {
            var player = PlayerController.ActiveInstance;
            if (trackingDash && player == mover && player)
            {
                if (player.IsBeingDisplaced) return true;
                float moved = Vector2.Distance(dashStart, player.transform.position);
                Debug.Log($"GameLab controls=afterSpace distance={moved:F2}");
                trackingDash = false;
            }
            bool steering = heading.sqrMagnitude > .1f;
            Vector2 delta = default;
            bool threat = player && TryTarget(player.transform.position, out delta);
            if (focus && player)
            {
                Vector2 origin = player.transform.position;
                Vector2 edge = focus.ClosestPoint(origin);
                if (!Physics2D.Linecast(origin, edge, walls).collider)
                {
                    delta = edge - origin;
                    threat = true;
                }
            }
            if (player == null || !player.isActiveAndEnabled ||
                !player.TryGetComponent<PlayerAttackController>(out var attack) || !attack.isActiveAndEnabled ||
                (!threat && !steering))
            {
                Release();
                return false;
            }

            if (!engaged || player != mover || attack != attacker)
            {
                Release();
                mover = player;
                attacker = attack;
                previousMove = player.KeyReader;
                previousAttack = attack.KeyReader;
                mover.KeyReader = attacker.KeyReader = this;
                GameEventBus.Subscribe<PlayerOffensiveActionCommittedEvent>(Observe);
                GameEventBus.Subscribe<PlayerDodgeStartedEvent>(OnDodge);
                engaged = true;
            }

            inputFrame = Time.frameCount + 1;
            if (transit && (steering || player.IsWalkingFromAtlas))
            {
                direction = heading;
                var energyLeft = ((StaminaManager)GameBootstrap.Instance.StaminaManager).StaminaPercent;
                var move = steering ? heading : player.MoveInput;
                // Leave pursuers behind. Reserve attack stamina for a blocked passage.
                bool pursued = threat && Vector2.Dot(delta.normalized, move) < -.25f;
                sprint = (pursued || underFire) && energyLeft > .45f;
                if (style == "mago" && threat && Time.time >= nextBolt &&
                    GameBootstrap.Instance.SpellDatabase.TryGetById("arcane_projectile", out var projectile) &&
                    GameBootstrap.Instance.ManaManager is ManaManager mp && mp.CurrentMana >= projectile.ManaCost)
                {
                    healFrame = inputFrame;
                    nextBolt = Time.time + projectile.CooldownSeconds + projectile.CastTimeSeconds + .1f;
                }
                if (inputFrame == chargeEnd && (!threat || pursued || delta.magnitude > StrikeDistance || energyLeft < .15f))
                {
                    // Keep the key down while the pursuit is out of reach. Releasing spends wear.
                    chargeEnd++;
                }
                bool dodgeShot = underFire && energyLeft > .45f && (!threat || delta.sqrMagnitude > 1.5f);
                if ((dodgeShot || nearby >= 2 && energyLeft > .8f && delta.sqrMagnitude <= 1.5f) &&
                    Time.time >= nextDodge &&
                    Vector2.Dot(player.MoveInput, move) > .65f &&
                    !Physics2D.Raycast(player.transform.position, move, 2f, walls).collider)
                {
                    dodgeFrame = inputFrame;
                    nextDodge = Time.time + .65f;
                }
                else if (threat && !pursued && inputFrame > chargeEnd &&
                    player.GetComponentInChildren<Interaction.InteractionSystem>()?.HasCandidate != true)
                {
                    chargeStart = inputFrame;
                    chargeEnd = inputFrame + Mathf.CeilToInt(1.02f / Time.deltaTime);
                }
                else if (threat && !pursued && energyLeft > .25f && delta.magnitude <= StrikeDistance && inputFrame > chargeEnd && Time.time >= nextPress)
                {
                    pressFrame = inputFrame;
                    nextPress = Time.time + .35f;
                    Presses++;
                }
                if (inputFrame == chargeEnd && threat && delta.sqrMagnitude > .01f)
                {
                    direction = delta.normalized;
                    sprint = false;
                }
                return threat;
            }
            if (style == "mago" && threat && Time.time >= nextBolt && inputFrame > chargeEnd &&
                GameBootstrap.Instance.SpellDatabase.TryGetById("arcane_projectile", out var bolt) &&
                GameBootstrap.Instance.ManaManager is ManaManager pool && pool.CurrentMana >= bolt.ManaCost &&
                delta.magnitude <= bolt.Range)
            {
                healFrame = inputFrame;
                nextBolt = Time.time + bolt.CooldownSeconds + bolt.CastTimeSeconds + .1f;
                direction = heading;
                return true;
            }
            if (prepared)
            {
                var game = GameBootstrap.Instance;
                var hp = (PlayerManager)game.PlayerManager;
                if (focus && focus.TryGetComponent<EnemyHealth>(out var target))
                {
                    if (target.CurrentHp != lastTargetHp)
                    {
                        lastDamageAt = Attacks;
                        lastTargetHp = target.CurrentHp;
                    }
                    if (Attacks - lastDamageAt >= 3)
                    {
                        lastDamageAt = Attacks;
                        approachUntil = Time.time + .32f;
                        Debug.Log($"Academia adjust distance={delta.magnitude:F2} hp={lastTargetHp}");
                    }
                    if (Time.time < approachUntil)
                    {
                        direction = ((Vector2)focus.bounds.center - (Vector2)player.transform.position).normalized;
                        return true;
                    }
                }
                if (style != "mago" && inputFrame > chargeEnd && Time.time >= nextHeal && nearby == 0 && delta.magnitude > EngageDistance &&
                    game.SpellDatabase.TryGetById("spell_minor_heal", out var spell) &&
                    hp.MaxHP - hp.CurrentHP >= spell.RestoreHp && game.ManaManager is ManaManager mana &&
                    mana.CurrentMana >= spell.ManaCost)
                {
                    healFrame = inputFrame;
                    castingUntil = Time.time + spell.CastTimeSeconds + .08f;
                    nextHeal = castingUntil + spell.CooldownSeconds;
                }
                if (Time.time < castingUntil)
                {
                    direction = Vector2.zero;
                    return true;
                }
                if (delta.magnitude <= StrikeDistance)
                {
                    direction = Vector2.Dot(player.LastFacingDirection, delta.normalized) < .65f
                        ? delta.normalized : Vector2.zero;
                    // At the stairs E interacts instead of starting a weapon charge.
                    if (ChargeKey == KeyCode.E && inputFrame > chargeEnd &&
                        player.GetComponentInChildren<Interaction.InteractionSystem>()?.HasCandidate == true)
                    {
                        if (Time.time >= nextPress && inputFrame > pressFrame + 1)
                        {
                            pressFrame = inputFrame;
                            nextPress = Time.time + .32f;
                            Presses++;
                        }
                        return true;
                    }
                    if (inputFrame > chargeEnd &&
                        ((StaminaManager)game.StaminaManager).CurrentStamina >= 6)
                    {
                        chargeStart = inputFrame;
                        chargeEnd = inputFrame + Mathf.CeilToInt(AttackChargeRules.ChargedLongThresholdSeconds / Time.deltaTime) + 1;
                    }
                    return true;
                }
            }
            // Sprint past a group on an open route. Use short blocks when standing to fight.
            float distance = threat ? delta.magnitude : float.PositiveInfinity;
            sprint = (steering || keepRoute && player.IsWalkingFromAtlas) && distance > StrikeDistance &&
                GameBootstrap.Instance.StaminaManager is StaminaManager reserve &&
                reserve.StaminaPercent > (recovering ? .1f : .30f);
            if (!reportedSprint && Player.Movement.PlayerSprintController.ActiveInstance?.IsSprinting == true)
            {
                reportedSprint = true;
                Debug.Log($"GameLab controls=sprint recovery={recovering}");
            }
            if (!keepRoute && distance <= 1.55f && Time.time >= nextGuard &&
                GameBootstrap.Instance.StaminaManager is StaminaManager energy && energy.StaminaPercent > .25f)
            {
                guardUntil = Time.time + .25f;
                nextGuard = guardUntil + .42f;
            }
            bool retreat = distance < 1.38f && Time.time < nextPress - .04f;
            bool crowded = threat && !recovering && nearby >= 2 && distance < 1.65f;
            bool turn = threat && !steering && !keepRoute && !retreat &&
                Vector2.Dot(player.LastFacingDirection, delta.normalized) < .65f && distance > .05f;
            direction = steering ? heading : keepRoute && player.IsWalkingFromAtlas ? Vector2.zero :
                retreat ? -delta.normalized : turn || distance > StrikeDistance ? delta.normalized : Vector2.zero;
            // Use the recovery between swings to get out of overlapping contact damage.
            if (crowded && (retreat || distance > StrikeDistance))
            {
                Vector2 escape = away.sqrMagnitude > .01f ? away.normalized : -delta.normalized;
                if (!Physics2D.Raycast(player.transform.position, escape, .85f, walls).collider)
                    direction = escape;
            }
            bool escaping = recovering ? player.IsWalkingFromAtlas :
                (retreat || crowded || steering) && Vector2.Dot(player.MoveInput, delta) < 0 &&
                Vector2.Dot(direction, player.MoveInput) > .5f &&
                !Physics2D.Raycast(player.transform.position, player.MoveInput, 2f, walls).collider;
            if (escaping && player.MoveInput.sqrMagnitude > .1f &&
                distance < (recovering || crowded ? 1.4f : 1.05f) && Time.time >= nextDodge &&
                GameBootstrap.Instance.StaminaManager is StaminaManager stamina &&
                stamina.StaminaPercent > (recovering ? .1f : .45f))
            {
                dodgeFrame = inputFrame;
                dashStart = player.transform.position;
                trackingDash = true;
                nextDodge = Time.time + (recovering ? .65f : 1.2f);
                Debug.Log($"GameLab controls=dodgeInput stamina={stamina.CurrentStamina} recovery={recovering}");
            }
            else if ((!turn || crowded) && distance <= StrikeDistance
                && Time.time >= nextPress && inputFrame > pressFrame + 1)
            {
                pressFrame = inputFrame;
                nextPress = Time.time + .1f;
                Presses++;
            }
            return threat;
        }

        bool TryTarget(Vector2 origin, out Vector2 delta)
        {
            delta = default;
            nearby = 0;
            away = default;
            float best = EngageDistance * EngageDistance;
            bool found = false;
            foreach (var enemy in EnemyHealth.ActiveInstances)
            {
                if (enemy == null || !enemy.isActiveAndEnabled || enemy.CurrentHp <= 0) continue;
                Vector2 point = enemy.transform.position;
                var offset = point - origin;
                if (offset.sqrMagnitude > EngageDistance * EngageDistance || Physics2D.Linecast(origin, point, walls).collider != null)
                    continue;
                nearby++;
                away -= offset / Mathf.Max(.1f, offset.sqrMagnitude);
                if (offset.sqrMagnitude > best) continue;
                delta = offset;
                best = offset.sqrMagnitude;
                found = true;
            }
            return found;
        }

        public bool GetKey(KeyCode key) => Time.frameCount == inputFrame && (key switch
        {
            KeyCode.W => direction.y > .38f,
            KeyCode.S => direction.y < -.38f,
            KeyCode.D => direction.x > .38f,
            KeyCode.A => direction.x < -.38f,
            KeyCode.X => GetKeyDown(key),
            KeyCode.G => GetKeyDown(key),
            KeyCode.E or KeyCode.Q => key == ChargeKey && Time.frameCount >= chargeStart && Time.frameCount < chargeEnd,
            KeyCode.LeftShift => !sprint && Time.time < guardUntil,
            KeyCode.LeftControl => sprint,
            _ => false
        });

        public bool GetKeyDown(KeyCode key) => (key == ChargeKey && Time.frameCount == chargeStart) ||
            (key == KeyCode.G && Time.frameCount == healFrame) ||
            (key == KeyCode.X && Time.frameCount == pressFrame) ||
            (key == KeyCode.Space && Time.frameCount == dodgeFrame);
        public bool GetKeyUp(KeyCode key) => (key == ChargeKey && Time.frameCount == chargeEnd) ||
            (key == KeyCode.X && Time.frameCount == pressFrame + 1) ||
            (key == KeyCode.Space && Time.frameCount == dodgeFrame + 1);

        void OnDodge(PlayerDodgeStartedEvent action)
        {
            Debug.Log($"GameLab controls=dodge pos={mover.transform.position} nearby={nearby}");
        }

        void Observe(PlayerOffensiveActionCommittedEvent action)
        {
            Attacks++;
            nextPress = Time.time + .32f;
            if (Attacks == 1) Debug.Log($"GameLab controls=attack id={action.ActionId} kind={action.SourceKind}");
        }

        static IPlayerKeyReader Restore(IPlayerKeyReader previous) =>
            previous == UnityLegacyPlayerKeyReader.Instance ? null : previous;

        void Release()
        {
            if (!engaged) return;
            GameEventBus.Unsubscribe<PlayerOffensiveActionCommittedEvent>(Observe);
            GameEventBus.Unsubscribe<PlayerDodgeStartedEvent>(OnDodge);
            if (mover != null && mover.KeyReader == this) mover.KeyReader = Restore(previousMove);
            if (attacker != null && attacker.KeyReader == this) attacker.KeyReader = Restore(previousAttack);
            engaged = false;
            mover = null;
            attacker = null;
            inputFrame = -1;
            pressFrame = -2;
            dodgeFrame = -2;
            trackingDash = false;
        }

        public void Dispose() => Release();
    }
}
#endif
