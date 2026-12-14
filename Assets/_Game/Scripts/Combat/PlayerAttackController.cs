using CindarsHope.Combat.StatusEffect;
using CindarsHope.Combat.Weapon;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Data;
using CindarsHope.Core.Events;
using CindarsHope.DebugTools;
using CindarsHope.Equipment;
using CindarsHope.Foundation;
using CindarsHope.Interaction;
using CindarsHope.Inventory;
using CindarsHope.Inventory.Data;
using CindarsHope.Player;
using CindarsHope.Player.InputRouting;
using CindarsHope.Gameplay.Input;
using CindarsHope.Skills.Runtime;
using UnityEngine;

namespace CindarsHope.Combat
{
    [DisallowMultipleComponent]
    public partial class PlayerAttackController : MonoBehaviour
    {
        [SerializeField] private PlayerController _playerController;
        [SerializeField] private EquipmentManager _equipmentManager;
        [SerializeField] private StaminaManager _staminaManager;
        [SerializeField] private ManaManager _manaManager;
        [SerializeField] private UnarmedAttackDataSO _unarmedFallback;
        [SerializeField] private InteractionSystem _interactionSystem;

        // SPEC 14A-FIX8: Resolution chain - itemInstanceId -> ItemDataSO -> ItemDataSO.WeaponId -> WeaponDataSO.
        // Either wire _weaponDatabase, or list the known weapons in _knownWeapons (or both).
        // Equipment IDs that ARE weapon IDs (e.g. "weapon_sword_iron") also resolve directly.
        [SerializeField] private ItemDatabaseSO _itemDatabase;
        [SerializeField] private WeaponDatabaseSO _weaponDatabase;
        [SerializeField] private SpellDatabaseSO _spellDatabase;
        private StatusEffectDatabaseSO _statusEffectDatabase;
        [SerializeField] private InventoryManager _inventoryManager;
        [SerializeField] private WeaponDataSO[] _knownWeapons = new WeaponDataSO[0];

        [SerializeField] private float _knockbackForce = 2.5f;
        [SerializeField] private float _dodgeCooldownSeconds = 0.5f;

        [SerializeField] private float _dodgeDistance = 2f;
        [SerializeField] private float _dodgeDurationSeconds = 0.2f;

        private readonly PlayerAttackCore _attackCore = new PlayerAttackCore();

        // SPEC_05: Service extraction
        private EquippedItemResolver _itemResolver;
        private CombatActionContext _currentActionContext;

        // SPEC_07: Attack services
        private BowArrowAttackService _bowArrowService;
        private SpellCastService _spellCastService;

        // fable_08: gerencia janela de cast time + interrupt (criado em Start no player).
        private CindarsHope.Combat.Magic.SpellCastRoutine _spellCastRoutine;

        // F02: carga por mÃ£o (tap=light, hold=heavy, hold longo=charged) + stats derivados.
        private readonly AttackChargeTracker _leftCharge = new AttackChargeTracker();
        private readonly AttackChargeTracker _rightCharge = new AttackChargeTracker();
        private IPlayerKeyReader _keyReader;

        /// <summary>Per-instance keyboard source for controlled PlayMode input; null restores the default.</summary>
        public IPlayerKeyReader KeyReader
        {
            get => _keyReader ?? UnityLegacyPlayerKeyReader.Instance;
            set => _keyReader = value;
        }
        private PlayerCombatStatsProvider _statsProvider;
        internal float? FlatSpellDamageBonus => _statsProvider?.Current.MagicAttackBonus;
        private RangedKitingRuntime _rangedKitingRuntime;
        private System.Func<int> _passiveDefenseSource;
        private SpriteRenderer _chargeTelegraphRenderer;
        private Color _chargeTelegraphBaseColor = Color.white;

        // spec_codex_13: buffer reutilizavel para as queries de combate deste controller
        // (ContactFilter2D + NonAlloc), evitando alocacao por ataque. Tamanho fixo — convencao
        // compartilhada com SpellCastService (mesmo tamanho de buffer entre os pontos de query).
        internal const int CombatQueryBufferSize = 32;
        private readonly Collider2D[] _combatQueryBuffer = new Collider2D[CombatQueryBufferSize];
        private readonly System.Collections.Generic.HashSet<EnemyHealth> _combatQuerySeenBuffer =
            new System.Collections.Generic.HashSet<EnemyHealth>();
        private ContactFilter2D _enemyContactFilter;
        private bool _enemyContactFilterInitialized;

        // fable_08 / spec_codex_13: ContactFilter2D configurado por LayerMask("Enemy"), com
        // fallback para NoFilter (sem mask) quando o layer ainda nao existe — nao quebra o
        // comportamento atual antes do humano rodar CindarsHope/Inicializar Projeto.
        private ContactFilter2D EnemyContactFilter
        {
            get
            {
                if (!_enemyContactFilterInitialized)
                {
                    var mask = CindarsHope.Core.Physics.GameplayLayerNames.GetMaskSafe(
                        CindarsHope.Core.Physics.GameplayLayerNames.Enemy);
                    _enemyContactFilter = mask.value != 0 ? new ContactFilter2D() : ContactFilter2D.noFilter;
                    if (mask.value != 0)
                    {
                        _enemyContactFilter.SetLayerMask(mask);
                    }
                    _enemyContactFilter.useTriggers = true;
                    _enemyContactFilterInitialized = true;
                }
                return _enemyContactFilter;
            }
        }

        private void Start()
        {
            if (_interactionSystem == null)
            {
                _interactionSystem = GetComponent<InteractionSystem>();
            }

            var bootstrap = GameBootstrap.Instance;
            if (bootstrap != null)
            {
                // arch: Core|Equipment (spec_arch_core_equipment_cycle_reduction_v35) — EquipmentManager
                // resolvido via EquipmentManager.Instance (self-registro, molde Craft/Economy/Skills).
                if (_equipmentManager == null) _equipmentManager = EquipmentManager.Instance;
                if (_staminaManager == null) _staminaManager = bootstrap.StaminaManager as StaminaManager;
                if (_manaManager == null) _manaManager = bootstrap.ManaManager as ManaManager;
                // arch: quebra do par mutuo Core|Inventory (2026-07-15) — bootstrap.InventoryManager /
                // bootstrap.ItemDatabase agora retornam a porta IInventoryRuntime / ScriptableObject
                // (Core parou de nomear CindarsHope.Inventory); cast local para o tipo concreto,
                // permitido pois Combat ja referencia CindarsHope.Inventory.
                if (_inventoryManager == null) _inventoryManager = bootstrap.InventoryManager as InventoryManager;
                if (_itemDatabase == null) _itemDatabase = bootstrap.ItemDatabase as ItemDatabaseSO;
                if (_weaponDatabase == null) _weaponDatabase = bootstrap.WeaponDatabase;
                if (_spellDatabase == null) _spellDatabase = bootstrap.SpellDatabase;
                if (_statusEffectDatabase == null) _statusEffectDatabase = bootstrap.StatusEffectDatabase;
            }

            // SPEC 14A-FIX9: create a runtime unarmed fallback if the inspector field is null.
            // Otherwise pressing attack with empty slot would hard-error with NoUnarmedFallback.
            if (_unarmedFallback == null)
            {
                _unarmedFallback = ScriptableObject.CreateInstance<UnarmedAttackDataSO>();
                _unarmedFallback.Id = "unarmed_default_runtime";
                _unarmedFallback.DisplayName = "Punch";
                _unarmedFallback.BaseDamage = 3;
                _unarmedFallback.BaseCooldownSeconds = 0.4f;
                _unarmedFallback.StaminaCost = 5f;
                _unarmedFallback.Range = 0.6f;
                _unarmedFallback.ArcDegrees = 120f;
                _unarmedFallback.DamageType = DamageType.Physical;
                Debug.Log("PlayerAttackController: created runtime UnarmedAttackDataSO fallback (no asset wired).", this);
            }

            // SPEC_05: Initialize item resolver with current databases
            RefreshItemResolver();
            _currentActionContext = new CombatActionContext();

            // F02: provider de stats derivados (DerivedStatsCalculator WAVE 05, antes Ã³rfÃ£o).
            // Base de Attack = ForÃ§a do player; equipment dict entra quando F03 criar o registry.
            var progression = bootstrap != null ? bootstrap.PlayerProgressionManager as CindarsHope.Player.Progression.PlayerProgressionManager : null;
            // arch: quebra do par mutuo Combat|Skills (2026-07-15) — porta ISkillTreeRuntime em vez
            // do tipo concreto SkillTreeManager.
            var skillTree = DomainManagerRegistry.Get<ISkillTreeRuntime>();
            _statsProvider = new PlayerCombatStatsProvider(
                () => progression != null ? progression.Strength : 0,
                () => skillTree != null ? skillTree.GetAllActivePassiveModifiers() : null);
            _statsProvider.ConfigureCombatEquipment(
                ResolvePassiveWeapon,
                IsPassiveSlotBroken,
                IsPassiveSlotShield,
                IsPassiveSlotEmpty);
            _passiveDefenseSource = () => (_statsProvider?.Current.Defense??0)+(_equipmentManager?.CurrentProtection.Defense??0);
            PlayerDamageReceiver.DefenseSource = _passiveDefenseSource;

            // F03: scaling por atributo da arma.
            _statsProvider.AttributeSource = attributeType =>
            {
                if (progression == null) return 0;
                switch (attributeType)
                {
                    // arch: quebra do ciclo Core|Player (spec_arch_core_player_cycle_reduction_v37) —
                    // PlayerAttributeType agora vive em CindarsHope.Foundation (already imported).
                    case PlayerAttributeType.Strength: return progression.Strength;
                    case PlayerAttributeType.Dexterity: return progression.Dexterity;
                    case PlayerAttributeType.Intelligence: return progression.Intelligence;
                    case PlayerAttributeType.Willpower: return progression.Willpower;
                    case PlayerAttributeType.Constitution: return progression.Constitution;
                    case PlayerAttributeType.Breath: return progression.Breath;
                    default: return 0;
                }
            };

            if (_playerController != null)
            {
                _chargeTelegraphRenderer = _playerController.GetComponent<SpriteRenderer>();
                if (_chargeTelegraphRenderer != null)
                {
                    _chargeTelegraphBaseColor = _chargeTelegraphRenderer.color;
                }
            }

            // SPEC_07: Initialize attack services
            RefreshServices();

            // fable_08: rotina de cast time/interrupt fica no GameObject do player (mesmo telegraph
            // renderer da carga). Anexa ao PlayerController quando houver; senÃ£o neste GameObject.
            var routineHost = _playerController != null ? _playerController.gameObject : gameObject;
            _spellCastRoutine = routineHost.GetComponent<CindarsHope.Combat.Magic.SpellCastRoutine>();
            if (_spellCastRoutine == null)
            {
                _spellCastRoutine = routineHost.AddComponent<CindarsHope.Combat.Magic.SpellCastRoutine>();
            }
            _spellCastRoutine.Configure(_chargeTelegraphRenderer);

            _rangedKitingRuntime = routineHost.GetComponent<RangedKitingRuntime>();
            if (_rangedKitingRuntime == null)
                _rangedKitingRuntime = routineHost.AddComponent<RangedKitingRuntime>();
            _rangedKitingRuntime.Configure(
                _playerController,
                () => _statsProvider?.KitingMoveSpeedBonus ?? 0f,
                ResolveNearestRangedThreat,
                ResolveLiveRangedThreat);
        }

        private void OnDestroy()
        {
            if (ReferenceEquals(PlayerDamageReceiver.DefenseSource, _passiveDefenseSource))
                PlayerDamageReceiver.DefenseSource = null;
            _statsProvider?.Dispose();
        }

        private void OnEnable()
        {
            GameEventBus.Subscribe<EquipmentSlotChangedEvent>(OnEquipmentSlotChanged);
            GameEventBus.Subscribe<GameLoadedEvent>(OnSpellLoadoutRestored);
        }

        private void OnDisable()
        {
            GameEventBus.Unsubscribe<EquipmentSlotChangedEvent>(OnEquipmentSlotChanged);
            GameEventBus.Unsubscribe<GameLoadedEvent>(OnSpellLoadoutRestored);
        }

        // SPEC 14A-FIX9: log every equip/unequip so we can see what the UI flow really stored.
        private void OnSpellLoadoutRestored(GameLoadedEvent evt)=>SyncEquipmentSpells();
        private void SyncEquipmentSpells()
        {
            var book=CindarsHope.Magic.PlayerSpellbook.Instance;
            if(book==null || _itemResolver==null || _equipmentManager==null || _itemDatabase==null)return;
            if (_spellCastService != null) _spellCastService.Spellbook = book;
            book.ClearAllEquipmentGrants();
            Add(EquipmentSlot.RightHand);Add(EquipmentSlot.LeftHand);Add(EquipmentSlot.Focus);
            void Add(EquipmentSlot slot)
            {
                var id=_equipmentManager.GetEquippedItem(slot);
                if(string.IsNullOrEmpty(id) || !_itemDatabase.TryGetById(ItemInstanceIdUtility.GetItemId(id),out var item) || string.IsNullOrEmpty(item.SpellId))return;
                var spell=_itemResolver.ResolveEquippedSpell(item);
                if(spell!=null)book.SetEquipmentGrantedSpell(spell.Id);
            }
        }

        private void OnEquipmentSlotChanged(EquipmentSlotChangedEvent evt)
        {
            SyncEquipmentSpells();
            CombatLog.Log($"CombatLog: EquipmentSlotChanged. Slot={evt.Slot}, ItemInstanceId='{evt.ItemInstanceId ?? "<null>"}'", this);
        }

        // arch: quebra do par mutuo Player|SceneManagement (2026-07-15) — aceita MonoBehaviour (o
        // CaveSceneRuntimeReferenceInstaller so tem bootstrap.StaminaManager como MonoBehaviour); cast
        // para o tipo concreto aqui dentro.
        public void RebindStaminaManager(MonoBehaviour staminaManagerRef)
        {
            _staminaManager = staminaManagerRef as StaminaManager;
            // SPEC_07B: Refresh services to pick up updated stamina manager
            RefreshServices();
        }

        // SPEC 14A-FIX10: explicit rebind so the installer can supply combat databases at runtime
        // without depending on serialized inspector references that get wiped on scene re-save.
        public void RebindCombatData(ItemDatabaseSO itemDatabase, WeaponDatabaseSO weaponDatabase)
        {
            if (itemDatabase != null) _itemDatabase = itemDatabase;
            if (weaponDatabase != null) _weaponDatabase = weaponDatabase;
            string itemDbName = _itemDatabase != null ? _itemDatabase.name : "null";
            string weaponDbName = _weaponDatabase != null ? _weaponDatabase.name : "null";
            Debug.Log($"PlayerAttackController.RebindCombatData. ItemDb={itemDbName}, WeaponDb={weaponDbName}.", this);

            // SPEC_05B: Refresh resolver with updated databases
            RefreshItemResolver();
            // SPEC_07: Refresh services after resolver update
            RefreshServices();
        }

        public void RebindCombatData(ItemDatabaseSO itemDatabase, WeaponDatabaseSO weaponDatabase, SpellDatabaseSO spellDatabase)
        {
            RebindCombatData(itemDatabase, weaponDatabase);
            if (spellDatabase != null) _spellDatabase = spellDatabase;
            string spellDbName = _spellDatabase != null ? _spellDatabase.name : "null";
            Debug.Log($"PlayerAttackController.RebindCombatData (with spell). SpellDb={spellDbName}.", this);

            // SPEC_05B: Refresh resolver with updated spell database
            RefreshItemResolver();
            // SPEC_07: Refresh services after resolver update
            RefreshServices();
        }

        // SPEC_05B: Recreate EquippedItemResolver with current database references.
        // Called on Start and after any RebindCombatData to ensure resolver uses latest databases.
        private void RefreshItemResolver()
        {
            _itemResolver = new EquippedItemResolver(_itemDatabase, _weaponDatabase, _spellDatabase, _knownWeapons);
        }

        // SPEC_07: Recreate attack services after resolver or database rebind.
        private void RefreshServices()
        {
            _bowArrowService = new BowArrowAttackService(_equipmentManager, _inventoryManager, _staminaManager, _itemDatabase, _itemResolver, _knockbackForce, _statusEffectDatabase);
            _bowArrowService.SourceCasterRuntimeId = gameObject.GetEntityId().GetHashCode();
            _spellCastService = new SpellCastService(_manaManager, _equipmentManager, _itemResolver, _knockbackForce, _statusEffectDatabase);
            // F02: serviÃ§os consomem o mesmo provider (dano derivado em projÃ©teis).
            if (_bowArrowService != null) _bowArrowService.StatsProvider = _statsProvider;
            if (_spellCastService != null)
            {
                _spellCastService.StatsProvider = _statsProvider;
                // fable_08: alvos de SelfRestore + spellbook (fable_07).
                _spellCastService.PlayerManager = GameBootstrap.Instance?.PlayerManager as PlayerManager;
                _spellCastService.StaminaManager = _staminaManager;
                _spellCastService.Spellbook = CindarsHope.Magic.PlayerSpellbook.Instance;
                SyncEquipmentSpells();
                // fable_08 EMENDA 6.6-A: auto-target via QUERY de Physics2D (inimigos no raio),
                // Consulta apenas colisores dentro do raio e devolve posicoes de EnemyHealth.
                _spellCastService.EnemyPositionQuery = QueryEnemyPositions;
            }
        }

        // fable_08: posicoes de inimigos vivos dentro do raio, para auto-target/area.
        // spec_codex_13: ContactFilter2D (mask "Enemy" com fallback NoFilter) + buffer
        // pre-alocado reutilizavel (OverlapCircle NonAlloc) — sem List/HashSet novos por chamada.
        private readonly System.Collections.Generic.List<UnityEngine.Vector2> _enemyPositionQueryResult =
            new System.Collections.Generic.List<UnityEngine.Vector2>();

        private System.Collections.Generic.IReadOnlyList<UnityEngine.Vector2> QueryEnemyPositions(UnityEngine.Vector2 center, float radius)
        {
            _enemyPositionQueryResult.Clear();
            _combatQuerySeenBuffer.Clear();
            int count = Physics2D.OverlapCircle(center, Mathf.Max(0.1f, radius), EnemyContactFilter, _combatQueryBuffer);
            for (int i = 0; i < count; i++)
            {
                var col = _combatQueryBuffer[i];
                if (col == null) continue;
                var enemy = col.GetComponentInParent<EnemyHealth>() ?? col.GetComponent<EnemyHealth>();
                if (enemy == null || enemy.IsDead || !_combatQuerySeenBuffer.Add(enemy)) continue;
                _enemyPositionQueryResult.Add(enemy.transform.position);
            }
            return _enemyPositionQueryResult;
        }

        private RangedKitingRuntime.ThreatSnapshot? ResolveNearestRangedThreat(Vector2 center)
        {
            _combatQuerySeenBuffer.Clear();
            int count = Physics2D.OverlapCircle(center, RangedKitingRuntime.ThreatSearchRadius, EnemyContactFilter, _combatQueryBuffer);
            EnemyHealth best = null;
            float bestDistance = float.PositiveInfinity;
            for (int i = 0; i < count; i++)
            {
                var collider = _combatQueryBuffer[i];
                if (collider == null) continue;
                var enemy = collider.GetComponentInParent<EnemyHealth>() ?? collider.GetComponent<EnemyHealth>();
                if (enemy == null || enemy.IsDead || !_combatQuerySeenBuffer.Add(enemy)) continue;

                float distance = ((Vector2)enemy.transform.position - center).sqrMagnitude;
                if (best == null || distance < bestDistance
                    || (Mathf.Approximately(distance, bestDistance)
                        && string.CompareOrdinal(enemy.EnemyInstanceId, best.EnemyInstanceId) < 0))
                {
                    best = enemy;
                    bestDistance = distance;
                }
            }

            return best != null
                ? new RangedKitingRuntime.ThreatSnapshot(best.EnemyInstanceId, best.transform.position)
                : (RangedKitingRuntime.ThreatSnapshot?)null;
        }

        private RangedKitingRuntime.ThreatSnapshot? ResolveLiveRangedThreat(string enemyInstanceId)
        {
            if (string.IsNullOrEmpty(enemyInstanceId)) return null;
            _combatQuerySeenBuffer.Clear();
            int count = Physics2D.OverlapCircle(transform.position, RangedKitingRuntime.ThreatSearchRadius, EnemyContactFilter, _combatQueryBuffer);
            for (int i = 0; i < count; i++)
            {
                var collider = _combatQueryBuffer[i];
                if (collider == null) continue;
                var enemy = collider.GetComponentInParent<EnemyHealth>() ?? collider.GetComponent<EnemyHealth>();
                if (enemy == null || enemy.IsDead || !_combatQuerySeenBuffer.Add(enemy)) continue;
                if (string.Equals(enemy.EnemyInstanceId, enemyInstanceId, System.StringComparison.Ordinal))
                    return new RangedKitingRuntime.ThreatSnapshot(enemy.EnemyInstanceId, enemy.transform.position);
            }
            return null;
        }

        private WeaponDataSO ResolvePassiveWeapon(EquipmentSlot slot)
        {
            string itemId = _equipmentManager != null ? _equipmentManager.GetEquippedItem(slot) : null;
            if (string.IsNullOrEmpty(itemId) || _itemResolver == null) return null;
            return _itemResolver.ResolveEquippedWeapon(slot, itemId, out _);
        }

        private bool IsPassiveSlotBroken(EquipmentSlot slot)
        {
            string itemId = _equipmentManager != null ? _equipmentManager.GetEquippedItem(slot) : null;
            return !string.IsNullOrEmpty(itemId) && _equipmentManager.IsItemBroken(itemId);
        }

        private bool IsPassiveSlotShield(EquipmentSlot slot)
        {
            if(slot==EquipmentSlot.LeftHand && !string.IsNullOrEmpty(_equipmentManager?.GetEquippedItem(EquipmentSlot.Shield)))return true;
            string itemId = _equipmentManager != null ? _equipmentManager.GetEquippedItem(slot) : null;
            return !string.IsNullOrEmpty(itemId)
                && _itemDatabase != null
                && _itemDatabase.TryGetById(ItemInstanceIdUtility.GetItemId(itemId), out var item)
                && item != null
                && item.Category == ItemCategory.Shield;
        }

        private bool IsPassiveSlotEmpty(EquipmentSlot slot)
            => _equipmentManager == null || (string.IsNullOrEmpty(_equipmentManager.GetEquippedItem(slot)) && (slot!=EquipmentSlot.LeftHand || string.IsNullOrEmpty(_equipmentManager.GetEquippedItem(EquipmentSlot.Shield))));

        private void Update()
        {
            var keyReader = KeyReader;
            bool modalOpen = GameBootstrap.Instance?.ModalManager?.HasActiveModal == true;

            // SPEC 14A-FIX13: J removido como ataque. Q = mao esquerda (tool), E = mao direita
            // (weapon, ou interagir se ha InteractionCandidate).
            if (keyReader.GetKeyDown(KeyCode.Q) || keyReader.GetKeyDown(KeyCode.E))
            {
                string key = keyReader.GetKeyDown(KeyCode.Q) ? "Q" : "E";
                CombatLog.Log($"CombatLog: PlayerAttackInputReceived. Key={key}, ModalOpen={modalOpen}", this);
            }

            if (modalOpen)
            {
                if (keyReader.GetKeyDown(KeyCode.Q) || keyReader.GetKeyDown(KeyCode.E))
                    CombatLog.Log("CombatLog: PlayerAttackBlocked. Reason=ModalActive", this);
                _leftCharge.Cancel();
                _rightCharge.Cancel();
                UpdateChargeTelegraph();
                UpdateDodgeState();
                return;
            }

            // F01: Stun no player bloqueia ataques.
            if (PlayerStatusReceiver.Instance != null && PlayerStatusReceiver.Instance.IsActionBlocked)
            {
                if (keyReader.GetKeyDown(KeyCode.Q) || keyReader.GetKeyDown(KeyCode.E))
                    CombatLog.Log("CombatLog: PlayerAttackBlocked. Reason=PlayerStunned", this);
                _leftCharge.Cancel();
                _rightCharge.Cancel();
                UpdateChargeTelegraph();
                UpdateDodgeState();
                return;
            }

            // F02: tap=light, hold=heavy, hold longo=charged (release no KeyUp).
            if (TouchGameplayInput.Pressed(TouchGameplayInput.Command.Attack) || keyReader.GetKeyDown(KeyCode.X)) UseTouchHand(false);
            if (TouchGameplayInput.Pressed(TouchGameplayInput.Command.Magic) || keyReader.GetKeyDown(KeyCode.G)) UseTouchHand(true);
            if (keyReader.GetKeyDown(KeyCode.Q))
            {
                _leftCharge.Begin(Time.time);
                // fable_82: sinaliza windup ao EnemyBrain para evasao reativa.
                GameEventBus.Publish(new CindarsHope.Core.Events.PlayerAttackWindupEvent((UnityEngine.Vector2)transform.position));
            }

            if (keyReader.GetKeyUp(KeyCode.Q) && _leftCharge.IsCharging)
            {
                float heldSeconds = _leftCharge.HoldSeconds(Time.time);
                var weight = _leftCharge.Release(Time.time);
                TryAttackLeftHand(weight, heldSeconds);
            }

            if (keyReader.GetKeyDown(KeyCode.E))
            {
                if (_interactionSystem != null && _interactionSystem.HasCandidate)
                {
                    // RegressÃ£o protegida: E com candidato continua interagindo (charge nÃ£o inicia).
                    CombatLog.Log("CombatLog: PlayerAttackBlocked. Reason=InteractionCandidatePresent (E used for interact)", this);
                }
                else
                {
                    _rightCharge.Begin(Time.time);
                    // fable_82: sinaliza windup ao EnemyBrain para evasao reativa.
                    GameEventBus.Publish(new CindarsHope.Core.Events.PlayerAttackWindupEvent((UnityEngine.Vector2)transform.position));
                }
            }

            if (keyReader.GetKeyUp(KeyCode.E) && _rightCharge.IsCharging)
            {
                float heldSeconds = _rightCharge.HoldSeconds(Time.time);
                var weight = _rightCharge.Release(Time.time);
                TryAttackRightHand(weight, heldSeconds);
            }

            UpdateChargeTelegraph();

            if (keyReader.GetKeyDown(KeyCode.Space))
            {
                if (_playerController != null && _playerController.MoveInput.sqrMagnitude > 0.1f)
                {
                    UpdateDodgeState();
                    return;
                }

                TryDodge();
            }

            UpdateDodgeState();
        }

        private void TryAttackLeftHand(AttackWeight weight = AttackWeight.Light, float heldSeconds = -1f)
        {
            var equippedItemId = _equipmentManager != null ? _equipmentManager.GetEquippedItem(EquipmentSlot.LeftHand) : null;
            AttackWithSlot(EquipmentSlot.LeftHand, equippedItemId, weight, heldSeconds);
        }

        private void TryAttackRightHand(AttackWeight weight = AttackWeight.Light, float heldSeconds = -1f)
        {
            var equippedItemId = _equipmentManager != null ? _equipmentManager.GetEquippedItem(EquipmentSlot.RightHand) : null;
            AttackWithSlot(EquipmentSlot.RightHand, equippedItemId, weight, heldSeconds);
        }

        // F02: telegraph simples de carga â€” tinta o sprite conforme o peso acumulado.
        private void UpdateChargeTelegraph()
        {
            if (_chargeTelegraphRenderer == null)
            {
                return;
            }

            var hold = Mathf.Max(_leftCharge.HoldSeconds(Time.time), _rightCharge.HoldSeconds(Time.time));
            if (hold < AttackChargeRules.HeavyThresholdSeconds)
            {
                _chargeTelegraphRenderer.color = _chargeTelegraphBaseColor;
                return;
            }

            var weight = AttackChargeRules.ResolveWeight(hold);
            var tint = weight >= AttackWeight.ChargedShort
                ? new Color(1f, 0.6f, 0.2f)
                : new Color(1f, 0.85f, 0.5f);
            _chargeTelegraphRenderer.color = Color.Lerp(_chargeTelegraphBaseColor, tint, 0.6f);
        }

        // SPEC_05: Delegated to EquippedItemResolver; kept here as wrapper for external callers
        // Full resolution chain itemInstanceId -> ItemDataSO -> WeaponDataSO with explicit logging.
        // Returns null when nothing is equipped (caller will use unarmed fallback).
        // Returns null + sets error when SOMETHING is equipped but doesn't resolve.
        // SPEC_05B: Added null guard for resolver safety.
        private WeaponDataSO ResolveEquippedWeapon(EquipmentSlot slot, string equippedItemId, out string error)
        {
            error = null;
            if (_itemResolver == null)
            {
                Debug.LogError($"CombatLog: PlayerAttackBlocked. Reason=ItemResolverNull, Slot={slot}", this);
                return null;
            }
            return _itemResolver.ResolveEquippedWeapon(slot, equippedItemId, out error);
        }

        private WeaponDataSO LookupWeapon(string weaponId)
        {
            if (_itemResolver == null)
            {
                Debug.LogError($"CombatLog: PlayerAttackBlocked. Reason=ItemResolverNull", this);
                return null;
            }
            return _itemResolver.LookupWeapon(weaponId);
        }

        private void TryDodge()
        {
            // Pass hasEnoughStamina=true here; actual stamina check (spend) happens below.
            // If stamina spend fails, BeginDodge is not called so dodge state is never set.
            if (!_attackCore.CanDodge(Time.time, _dodgeCooldownSeconds*(1+(_equipmentManager?.CurrentProtection.DodgePenalty??0f)), hasEnoughStamina: true))
                return;

            float discount=_equipmentManager?.AccessoryRouter?.GetModifier(CindarsHope.Equipment.AccessoryEffectType.DashDodgeStaminaReductionPercent)??0f;
            float dodgeCost=DodgeCostModifierProvider.StaminaCost(discount,DodgeCostModifierProvider.ResolveCurrent());
            if (_staminaManager != null && !_staminaManager.TrySpendExactStamina(dodgeCost))
                return;

            _attackCore.BeginDodge(Time.time, _dodgeDurationSeconds);

            Vector2 direction = _playerController?.MoveInput ?? Vector2.right;
            if (direction.sqrMagnitude < 0.01f)
                direction = _playerController?.LastFacingDirection ?? Vector2.right;

            var nextPosition = (Vector2)transform.position + direction.normalized * _dodgeDistance*(1-(_equipmentManager?.CurrentProtection.DodgePenalty??0f));
            if (_playerController != null)
            {
                _playerController.GetComponent<Rigidbody2D>().MovePosition(nextPosition);
            }

            GameEventBus.Publish(new PlayerDodgeStartedEvent());
        }

        private void UpdateDodgeState()
        {
            if (_attackCore.UpdateDodge(Time.time))
            {
                GameEventBus.Publish(new PlayerDodgeEndedEvent());
            }
        }

        // SPEC 14A-FIX8: removed GetWeaponAsset (Resources.Load fallback); resolution now goes
        // through ItemDatabase + WeaponDatabase + _knownWeapons (LookupWeapon).

        private WeaponDataSO ConvertUnarmedToWeapon(UnarmedAttackDataSO unarmed)
        {
            var weapon = ScriptableObject.CreateInstance<WeaponDataSO>();
            weapon.Id = unarmed.Id;
            weapon.DisplayName = unarmed.DisplayName;
            weapon.BaseDamage = unarmed.BaseDamage;
            weapon.BaseCooldownSeconds = unarmed.BaseCooldownSeconds;
            weapon.StaminaCost = unarmed.StaminaCost;
            weapon.Range = unarmed.Range;
            weapon.ArcDegrees = unarmed.ArcDegrees;
            weapon.DamageType = unarmed.DamageType;
            return weapon;
        }
    }
}
