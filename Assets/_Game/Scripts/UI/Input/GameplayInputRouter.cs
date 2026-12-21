using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Player;
using CindarsHope.Player.InputRouting;
using UnityEngine;

namespace CindarsHope.UI.Routing
{
    /// <summary>
    /// Central keyboard input router. Handles I/K/U/Esc and publishes UI events
    /// instead of directly invoking panels. Legacy OnGUI panels check IsActive to
    /// yield their own key handling when this router is present.
    /// </summary>
    [DefaultExecutionOrder(-1000)]
    [DisallowMultipleComponent]
    public sealed class GameplayInputRouter : MonoBehaviour
    {
        public static GameplayInputRouter Instance { get; private set; }

        // When true, legacy OnGUI singleton panels should skip their own key handling.
        public static bool IsActive => Instance != null && Instance.enabled;

        internal static IPlayerKeyReader Keys => PlayerController.ActiveInstance != null
            ? PlayerController.ActiveInstance.KeyReader : UnityLegacyPlayerKeyReader.Instance;

        private IModalRuntime _modalManager;

        public static GameplayInputRouter Install(Transform host)
        {
            if (Instance != null) return Instance;
            if (host == null) return null;
            return host.GetComponent<GameplayInputRouter>() ?? host.gameObject.AddComponent<GameplayInputRouter>();
        }

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }

            Instance = this;
        }

        private void OnDestroy()
        {
            if (Instance == this) Instance = null;
        }

        private void Update()
        {
            ResolveModalManager();

            var hasModal = _modalManager != null && _modalManager.HasActiveModal;
            var frame = new GameplayShortcutFrame(
                Keys.GetKeyDown(KeyCode.Escape),
                Keys.GetKeyDown(KeyCode.I),
                Keys.GetKeyDown(KeyCode.K),
                Keys.GetKeyDown(KeyCode.U));

            Publish(GameplayShortcutDecision.Resolve(frame, hasModal), _modalManager?.CurrentModal ?? ModalType.None);
        }

        private static void Publish(GameplayInputCommand command, ModalType targetModal)
        {
            switch (command)
            {
                case GameplayInputCommand.CloseModal:
                    GameEventBus.Publish(new ModalCloseRequestedEvent(targetModal));
                    break;
                case GameplayInputCommand.OpenPause:
                    GameEventBus.Publish(new PauseOpenedEvent());
                    break;
                case GameplayInputCommand.OpenInventory:
                    GameEventBus.Publish(new InventoryPanelOpenedEvent());
                    break;
                case GameplayInputCommand.OpenEquipment:
                    GameEventBus.Publish(new EquipmentPanelOpenedEvent());
                    break;
                case GameplayInputCommand.OpenSkillTree:
                    GameEventBus.Publish(new SkillTreeOpenedEvent());
                    break;
            }
        }

        private void ResolveModalManager()
        {
            if (_modalManager != null) return;
            var bootstrap = GameBootstrap.Instance;
            if (bootstrap != null) _modalManager = bootstrap.ModalManager;
        }
    }
}
