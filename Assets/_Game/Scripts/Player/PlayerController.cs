using System.Collections.Generic;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Gameplay.Input;
using CindarsHope.Player.Data;
using CindarsHope.Player.InputRouting;
using CindarsHope.Player.Movement;
using UnityEngine;
// PR-010 keeps the legacy keyboard fallback so movement works without changing
// Packages/ProjectSettings. PlayerInputActions.inputactions is the contract for
// a future PR that installs/enables the Input System package and migrates input.
#if ENABLE_INPUT_SYSTEM
using UnityEngine.InputSystem;
#endif

namespace CindarsHope.Player
{
    [DisallowMultipleComponent]
    public class PlayerController : MonoBehaviour, IPlayerFacingSource
    {
        private List<Vector2> _atlasPath;
        private int _atlasStep;
        private System.Action _atlasArrival;
        private float _atlasStall;
        private Vector2 _atlasPrevious;
        public string AtlasRouteFailure {get;private set;}
        public bool IsWalkingFromAtlas => _atlasPath!=null;

        public bool WalkFromAtlas(Vector2 target, Rect bounds, float reach, System.Action onArrival,Collider2D destinationZone=null)
        {
            CancelAtlasWalk();
            if(_rigidbody==null)return false;
            AtlasRouteFailure=null;
            _atlasPath=AtlasWalkPath.Find(_rigidbody,bounds,target,reach,destinationZone,out var nearest);
            if(_atlasPath==null)
            {
                var mask=new ContactFilter2D{useTriggers=false};
                var obstacles=new RaycastHit2D[12];
                int count=Physics2D.Linecast(nearest,target,mask,obstacles);
                string barrier="none";
                for(int i=0;i<count;i++)
                {
                    if(obstacles[i].rigidbody==_rigidbody)continue;
                    barrier=obstacles[i].collider.name;break;
                }
                AtlasRouteFailure=$"target {target}, approach {nearest}, first solid {barrier}, zone {destinationZone?.name}";
                return false;
            }
            _atlasPrevious=_rigidbody.position;_atlasArrival=onArrival;
            return true;
        }

        public void CancelAtlasWalk()
        {
            _atlasPath=null;_atlasStep=0;_atlasStall=0;_atlasArrival=null;
        }

        private Vector2 AtlasDirection()
        {
            var position=_rigidbody.position;
            while(_atlasStep<_atlasPath.Count && Vector2.Distance(position,_atlasPath[_atlasStep])<.045f)_atlasStep++;
            if(_atlasStep==_atlasPath.Count)
            {
                var arrived=_atlasArrival;CancelAtlasWalk();arrived?.Invoke();return Vector2.zero;
            }
            if(Vector2.Distance(position,_atlasPrevious)<.002f)_atlasStall+=Time.fixedDeltaTime;
            else _atlasStall=0;
            _atlasPrevious=position;
            if(_atlasStall>1.25f)
            {
                CancelAtlasWalk();
                GameEventBus.Publish(new PlayerActionFeedbackEvent(CindarsHope.Localization.LocalizationService.Text(
                    "A passagem está ocupada.","The passage is occupied.")));
                return Vector2.zero;
            }
            var delta=_atlasPath[_atlasStep]-position;
            return Vector2.ClampMagnitude(delta/Mathf.Max(.001f,CurrentMoveSpeed*Time.fixedDeltaTime),1);
        }

        private const float DefaultMoveSpeed = 5f;
        private const float StepEventDistance = 1f;

        [SerializeField] private PlayerDataSO _playerData;
        [SerializeField] private Rigidbody2D _rigidbody;
        [SerializeField] private CindarsHope.Core.Data.PlayerNeedsBalanceSO _playerNeedsBalance;

#if ENABLE_INPUT_SYSTEM
        private InputAction _moveAction;
#endif
        private float _distanceSinceLastStep;
        private bool _loggedMissingPlayerData;
        private bool _loggedMissingRigidbody;
        private Vector2 _lastFacingDirection = Vector2.right;
        private IPlayerKeyReader _keyReader;
        private readonly HashSet<string> _townInteriorLockTokens = new HashSet<string>();

        // fable_47: a velocidade é o produto de fatores nomeados (composer), não um mutável
        // disputado. Os 5 escritores (displacement/dash/block/exhausted/status) usam SetFactor/
        // ClearFactor no composer abaixo; nada mais escreve direto.
        private readonly PlayerSpeedComposer _speedComposer = new PlayerSpeedComposer();
        private bool _loggedLegacySpeedSetter;

        // fable_47: auto-registro (sem global search) para o PlayerVitalsApplier (F18) empurrar
        // o fator DerivedMoveSpeed no composer pelo mesmo evento de invalidação de equipamento.
        private static PlayerController _activeInstance;

        public Vector2 MoveInput { get; private set; }

        /// <summary>Per-instance keyboard source for controlled PlayMode input; null restores the default.</summary>
        public IPlayerKeyReader KeyReader
        {
            get => _keyReader ?? UnityLegacyPlayerKeyReader.Instance;
            set => _keyReader = value;
        }

        /// <summary>fable_47: O caminho de velocidade. Os sistemas devem usar este composer.</summary>
        public PlayerSpeedComposer SpeedComposer => _speedComposer;

        /// <summary>fable_47: instância ativa para empurrar o fator derivado (F18) sem FindObjectOfType.</summary>
        public static PlayerController ActiveInstance => _activeInstance;

        /// <summary>Velocidade base configurada (PlayerDataSO ou fallback) — referência do fator derivado.</summary>
        public float BaseMoveSpeed => GetMoveSpeed();
        public float CurrentMoveSpeed => GetMoveSpeed() * Mathf.Max(0f, SpeedMultiplier) * GetHungerMoveSpeedModifier() * (CindarsHope.Equipment.EquipmentManager.Instance?.CurrentProtection.MovementFactor??1f);
        public CindarsHope.Core.Data.PlayerNeedsBalanceSO NeedsBalance => _playerNeedsBalance;

        /// <summary>
        /// Velocidade efetiva (produto dos fatores). Setter mantido por compatibilidade:
        /// escreve o fator <see cref="SpeedFactorKind.Legacy"/> (1 → limpa) e emite warning DEV,
        /// pois todo escritor canônico deve usar o composer. Sem call sites externos restantes
        /// após a migração fable_47.
        /// </summary>
        public float SpeedMultiplier
        {
            get => _speedComposer.Value;
            set
            {
                if (!_loggedLegacySpeedSetter)
                {
                    Debug.LogWarning($"{nameof(PlayerController)} on '{name}': SpeedMultiplier setter legado usado (fable_47). " +
                        "Use SpeedComposer.SetFactor/ClearFactor. Valor roteado para o fator Legacy.");
                    _loggedLegacySpeedSetter = true;
                }

                if (Mathf.Approximately(value, 1f))
                {
                    _speedComposer.ClearFactor(SpeedFactorKind.Legacy);
                }
                else
                {
                    _speedComposer.SetFactor(SpeedFactorKind.Legacy, value);
                }
            }
        }

        public bool IsBeingDisplaced { get; set; }

        /// <summary>
        /// Trava o movimento (sem translacao nem mudanca de facing). Usado, por ex., pelo
        /// PlayerWalkAnimator durante o tiro de arco: o player para para atirar. Setado por
        /// componente no MESMO GameObject (permitido). Sempre limpar ao fim da acao.
        /// </summary>
        public bool MovementLocked { get; set; }

        public Vector2 LastFacingDirection => _lastFacingDirection;
        float IPlayerFacingSource.FacingX => _lastFacingDirection.x;
        float IPlayerFacingSource.FacingY => _lastFacingDirection.y;

        private void Awake()
        {
            AssignRigidbodyIfNeeded();

#if ENABLE_INPUT_SYSTEM
            _moveAction = new InputAction("Move", InputActionType.Value, expectedControlType: "Vector2");
            _moveAction.AddCompositeBinding("2DVector")
                .With("Up", "<Keyboard>/w")
                .With("Down", "<Keyboard>/s")
                .With("Left", "<Keyboard>/a")
                .With("Right", "<Keyboard>/d");
            _moveAction.AddCompositeBinding("2DVector")
                .With("Up", "<Keyboard>/upArrow")
                .With("Down", "<Keyboard>/downArrow")
                .With("Left", "<Keyboard>/leftArrow")
                .With("Right", "<Keyboard>/rightArrow");
#endif
        }

        private void OnEnable()
        {
#if ENABLE_INPUT_SYSTEM
            _moveAction?.Enable();
#endif
            _activeInstance = this;
            GameEventBus.Subscribe<TownInteriorPlayerLockEvent>(OnTownInteriorPlayerLock);
            GameEventBus.Subscribe<TownInteriorPlayerPlacementRequestedEvent>(OnTownInteriorPlayerPlacementRequested);
            GameEventBus.Subscribe<PlayerRespawnedEvent>(OnPlayerRespawned);
            // fable_47: aplica imediatamente o fator derivado já calculado (caso o applier
            // tenha rodado antes deste controller existir, ex.: troca de cena).
            PlayerVitalsApplier.Instance?.ReapplyDerivedMoveSpeed();
        }

        private void OnDisable()
        {
#if ENABLE_INPUT_SYSTEM
            _moveAction?.Disable();
#endif
            CancelAtlasWalk();
            MoveInput = Vector2.zero;
            GameEventBus.Unsubscribe<TownInteriorPlayerLockEvent>(OnTownInteriorPlayerLock);
            GameEventBus.Unsubscribe<TownInteriorPlayerPlacementRequestedEvent>(OnTownInteriorPlayerPlacementRequested);
            GameEventBus.Unsubscribe<PlayerRespawnedEvent>(OnPlayerRespawned);
            _townInteriorLockTokens.Clear();
            if (_activeInstance == this)
            {
                _activeInstance = null;
            }
        }

        private void Reset()
        {
            AssignRigidbodyIfNeeded();
        }

        private void OnValidate()
        {
            AssignRigidbodyIfNeeded();
        }

        private void Update()
        {
            var manual=ReadMoveInput();
            if(IsWalkingFromAtlas && (manual.sqrMagnitude>.0001f || MovementLocked || GameplayInputBlocker.IsBlocked ||
                _townInteriorLockTokens.Count>0 || GameBootstrap.Instance?.ModalManager?.HasActiveModal==true ||
                KeyReader.GetKeyDown(KeyCode.Escape)))CancelAtlasWalk();
            if(!IsWalkingFromAtlas)MoveInput=manual;
            if (MoveInput.sqrMagnitude > 1f)
            {
                MoveInput = MoveInput.normalized;
            }

            if (MoveInput.sqrMagnitude > 0.01f)
            {
                _lastFacingDirection = MoveInput;
            }
        }

        private void FixedUpdate()
        {
            if (_rigidbody == null)
            {
                LogMissingRigidbodyOnce();
                return;
            }

            if (IsBeingDisplaced || _townInteriorLockTokens.Count > 0) return;

            if(IsWalkingFromAtlas)
            {
                MoveInput=AtlasDirection();
                if(MoveInput.sqrMagnitude>.01f)_lastFacingDirection=MoveInput.normalized;
            }
            var previousPosition = _rigidbody.position;
            var movement = MoveInput * CurrentMoveSpeed * Time.fixedDeltaTime;
            var nextPosition = previousPosition + movement;

            _rigidbody.MovePosition(nextPosition);
            TrackStepDistance(previousPosition, nextPosition);
        }

        private Vector2 ReadMoveInput()
        {
            if (MovementLocked || _townInteriorLockTokens.Count > 0)
            {
                return Vector2.zero;
            }

            if (GameplayInputBlocker.IsBlocked)
            {
                return Vector2.zero;
            }

            var modalManager = GameBootstrap.Instance?.ModalManager;
            if (modalManager != null && modalManager.HasActiveModal)
            {
                return Vector2.zero;
            }

            if (TouchGameplayInput.Direction.sqrMagnitude > 0f)
                return TouchGameplayInput.Direction;
#if ENABLE_INPUT_SYSTEM
            if (_keyReader != null)
            {
                return ReadKeyboardMoveInput(_keyReader);
            }
            return _moveAction != null ? _moveAction.ReadValue<Vector2>() : Vector2.zero;
#else
            return ReadKeyboardMoveInput(KeyReader);
#endif
        }

        internal static Vector2 ReadKeyboardMoveInput(IPlayerKeyReader keyReader)
        {
            var x = 0f;
            var y = 0f;

            if (keyReader.GetKey(KeyCode.A) || keyReader.GetKey(KeyCode.LeftArrow))
            {
                x -= 1f;
            }

            if (keyReader.GetKey(KeyCode.D) || keyReader.GetKey(KeyCode.RightArrow))
            {
                x += 1f;
            }

            if (keyReader.GetKey(KeyCode.S) || keyReader.GetKey(KeyCode.DownArrow))
            {
                y -= 1f;
            }

            if (keyReader.GetKey(KeyCode.W) || keyReader.GetKey(KeyCode.UpArrow))
            {
                y += 1f;
            }

            return new Vector2(x, y);
        }

        private void OnTownInteriorPlayerLock(TownInteriorPlayerLockEvent evt)
        {
            if (string.IsNullOrWhiteSpace(evt.OperationId)) return;
            if (evt.Locked) _townInteriorLockTokens.Add(evt.OperationId);
            else _townInteriorLockTokens.Remove(evt.OperationId);
            if (_townInteriorLockTokens.Count > 0) MoveInput = Vector2.zero;
        }

        private void OnTownInteriorPlayerPlacementRequested(TownInteriorPlayerPlacementRequestedEvent evt)
        {
            var facing = new Vector2(evt.FacingX, evt.FacingY);
            var canPlace = !string.IsNullOrWhiteSpace(evt.OperationId) &&
                _townInteriorLockTokens.Contains(evt.OperationId) &&
                IsFinite(evt.WorldX) && IsFinite(evt.WorldY) && IsFinite(evt.FacingX) && IsFinite(evt.FacingY);
            AssignRigidbodyIfNeeded();
            if (!canPlace || _rigidbody == null)
            {
                GameEventBus.Publish(new TownInteriorPlayerPlacementCompletedEvent(evt.OperationId, false));
                return;
            }

            var destination = new Vector2(evt.WorldX, evt.WorldY);
            _rigidbody.position = destination;
            // The camera and scene transaction consume Transform in this same frame.
            // With Rigidbody interpolation, position alone can leave the visual pose at
            // the previous location until the next physics/render update. Synchronize the
            // teleport before acknowledging it, without changing normal movement settings.
            transform.position = new Vector3(destination.x, destination.y, transform.position.z);
            if (facing.sqrMagnitude > 0.0001f) _lastFacingDirection = facing.normalized;
            MoveInput = Vector2.zero;
            _distanceSinceLastStep = 0f;
            Physics2D.SyncTransforms();
            GameEventBus.Publish(new TownInteriorPlayerPlacementCompletedEvent(evt.OperationId, true));
        }

        private void OnPlayerRespawned(PlayerRespawnedEvent evt)
        {
            if (!IsFinite(evt.Position.x) || !IsFinite(evt.Position.y)) return;
            AssignRigidbodyIfNeeded();
            if (_rigidbody != null)
            {
                _rigidbody.linearVelocity = Vector2.zero;
                _rigidbody.position = evt.Position;
            }
            transform.position = new Vector3(evt.Position.x, evt.Position.y, transform.position.z);
            MoveInput = Vector2.zero;
            _distanceSinceLastStep = 0f;
            Physics2D.SyncTransforms();
        }

        private static bool IsFinite(float value) => !float.IsNaN(value) && !float.IsInfinity(value);

        private float GetMoveSpeed()
        {
            if (_playerData != null)
            {
                return Mathf.Max(0.1f, _playerData.MoveSpeed);
            }

            if (!_loggedMissingPlayerData)
            {
                Debug.LogWarning($"{nameof(PlayerController)} on '{name}' has no PlayerDataSO assigned. Using fallback move speed {DefaultMoveSpeed}.");
                _loggedMissingPlayerData = true;
            }

            return DefaultMoveSpeed;
        }

        private float GetHungerMoveSpeedModifier()
        {
            var hungerManager = GameBootstrap.Instance != null ? GameBootstrap.Instance.HungerManager as HungerManager : null;
            if (hungerManager == null)
            {
                return 1f;
            }

            if (_playerNeedsBalance != null)
            {
                return Mathf.Max(0f, _playerNeedsBalance.GetMoveSpeedModifier(hungerManager.CurrentHunger));
            }

            return hungerManager.CurrentHunger > 0 && hungerManager.CurrentHunger < 10 ? 0.85f : 1f;
        }

        private void TrackStepDistance(Vector2 previousPosition, Vector2 nextPosition)
        {
            var delta = Vector2.Distance(previousPosition, nextPosition);
            if (delta <= 0f)
            {
                return;
            }

            _distanceSinceLastStep += delta;
            if (_distanceSinceLastStep < StepEventDistance)
            {
                return;
            }

            var publishedDistance = _distanceSinceLastStep;
            _distanceSinceLastStep = 0f;
            GameEventBus.Publish(new PlayerStepEvent(nextPosition, publishedDistance));
        }

        private void AssignRigidbodyIfNeeded()
        {
            if (_rigidbody == null)
            {
                _rigidbody = GetComponent<Rigidbody2D>();
            }
        }

        private void LogMissingRigidbodyOnce()
        {
            if (_loggedMissingRigidbody)
            {
                return;
            }

            Debug.LogError($"{nameof(PlayerController)} on '{name}' requires a Rigidbody2D assigned on the same GameObject.");
            _loggedMissingRigidbody = true;
        }
    }
}
