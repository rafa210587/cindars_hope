using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using UnityEngine;

namespace CindarsHope.Player.Movement
{
    // Input: double tap directional. Does not occupy active skill slots.
    // Combat Core §14: Dodge base 1.2–1.8 tiles, duration 0.28–0.45s, cooldown 0.45–0.90s, cost 40 stamina.
    [DisallowMultipleComponent]
    public sealed class PlayerDodgeController : MonoBehaviour
    {
        // BALANCE_FINAL_PENDING — top of base range per COMBAT_CORE_DIRECTION §14
        [SerializeField] private float _dodgeDistance = 1.8f;
        [SerializeField] private float _dodgeDuration = 0.32f;
        [SerializeField] private float _dodgeCooldown = 0.6f;


        [SerializeField] private DirectionalDoubleTapDetector _doubleTapDetector;
        [SerializeField] private PlayerMovementDisplacementResolver _displacementResolver;
        [SerializeField] private StaminaManager _staminaManager;

        private float _lastDodgeTime = float.MinValue;

        public bool IsDodging => _displacementResolver != null && _displacementResolver.IsDisplacing;

        private void Start()
        {
            if (_doubleTapDetector == null) _doubleTapDetector = GetComponent<DirectionalDoubleTapDetector>();
            if (_displacementResolver == null) _displacementResolver = GetComponent<PlayerMovementDisplacementResolver>();

            var bootstrap = GameBootstrap.Instance;
            if (bootstrap != null && _staminaManager == null)
                _staminaManager = bootstrap.StaminaManager as StaminaManager;
        }

        private void Update()
        {
            if (GameBootstrap.Instance?.ModalManager?.HasActiveModal == true) return;

            var direction = _doubleTapDetector != null ? _doubleTapDetector.UpdateAndCheckDoubleTap() : null;
            if (direction.HasValue) TryDodge(direction.Value);
        }

        private void TryDodge(Vector2 direction)
        {
            if (_displacementResolver == null || _displacementResolver.IsDisplacing) return;

            if (Time.time - _lastDodgeTime < _dodgeCooldown)
            {
                GameEventBus.Publish(new PlayerActionFeedbackEvent("Dodge em cooldown."));
                return;
            }

            var modifier = DirectionalMobilityModifierProvider.Resolve(
                MobilityActionKind.DodgeCommit, direction.x, direction.y);
            float costMultiplier = DodgeCostModifierProvider.ResolveCurrent(modifier.CostMultiplier);
            float discount=CindarsHope.Equipment.AccessoryEffectRouter.Active?.GetModifier(CindarsHope.Equipment.AccessoryEffectType.DashDodgeStaminaReductionPercent)??0f;
            float effectiveCost = DodgeCostModifierProvider.StaminaCost(discount,costMultiplier);
            if (_staminaManager != null && !_staminaManager.TrySpendExactStamina(effectiveCost))
            {
                GameEventBus.Publish(new PlayerActionFeedbackEvent("Stamina insuficiente para dodge."));
                return;
            }

            _lastDodgeTime = Time.time;
            float effectiveDistance = _dodgeDistance +
                CavebornCapstoneProvider.ResolveDodgeDistanceBonus();
            Debug.Log($"[PlayerDodgeController] Dodge requested direction={direction} distance={effectiveDistance} targetObject={gameObject.name}");

            if (!_displacementResolver.TryDisplace(direction, effectiveDistance, _dodgeDuration, () =>
                GameEventBus.Publish(new PlayerActionFeedbackEvent("Dodge!"))))
            {
                GameEventBus.Publish(new PlayerActionFeedbackEvent("Dodge bloqueado: movimento indisponivel."));
            }
        }
    }
}
