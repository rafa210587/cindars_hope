using static CindarsHope.UI.VaalaraPanelStyle;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Player.Progression;
using CindarsHope.UI.Modal;
using CindarsHope.UI.Routing;
using UnityEngine;

namespace CindarsHope.UI.Character
{
    [DisallowMultipleComponent]
    public sealed partial class CharacterEquipmentPanelController : MonoBehaviour
    {
        private enum PanelMode
        {
            Attributes,
            Equipment
        }

        // Attribute rows: Strength, Dexterity, Intelligence, Willpower, Constitution, Breath
        private const int AttributeCount = 6;
        private static readonly EquipmentSlot[] EquipmentSlots =
        {
            EquipmentSlot.Chest,
            EquipmentSlot.RightHand,
            EquipmentSlot.LeftHand,
            EquipmentSlot.Accessory,
            EquipmentSlot.Head,
            EquipmentSlot.Legs,
            EquipmentSlot.Boots,
            EquipmentSlot.Ring1,
            EquipmentSlot.Ring2,
            EquipmentSlot.Focus,
            EquipmentSlot.Shield,
            EquipmentSlot.Ammunition,
        };
        private static readonly PlayerAttributeType[] AttributeTypes =
        {
            PlayerAttributeType.Strength,
            PlayerAttributeType.Dexterity,
            PlayerAttributeType.Intelligence,
            PlayerAttributeType.Willpower,
            PlayerAttributeType.Constitution,
            PlayerAttributeType.Breath,
        };
        private static CharacterEquipmentPanelController _instance;
        private bool _isOpen;
        private bool _closeFocused;
        private PanelMode _mode;
        private string _feedback = string.Empty;
        private int _selectedIndex;

        public static void Install(Transform owner)
        {
            if (_instance != null)
            {
                return;
            }

            var go = new GameObject("CharacterEquipmentPanelController");
            go.transform.SetParent(owner);
            if (owner == null) DontDestroyOnLoad(go);
            _instance = go.AddComponent<CharacterEquipmentPanelController>();
        }

        private void Awake()
        {
            if (_instance != null && _instance != this)
            {
                Destroy(gameObject);
                return;
            }

            _instance = this;
            if (transform.parent == null) DontDestroyOnLoad(gameObject);
        }

        private void OnEnable()
        {
            GameEventBus.Subscribe<EquipmentPanelOpenedEvent>(OnEquipmentOpenRequested);
            GameEventBus.Subscribe<EquipmentSlotChangedEvent>(MarkCombatStatsDirty);
            GameEventBus.Subscribe<HPChangedEvent>(MarkCombatStatsDirty);
            GameEventBus.Subscribe<StaminaChangedEvent>(MarkCombatStatsDirty);
            GameEventBus.Subscribe<ManaChangedEvent>(MarkCombatStatsDirty);
            GameEventBus.Subscribe<PlayerResistancesChangedEvent>(MarkCombatStatsDirty);
            GameEventBus.Subscribe<ModalCloseRequestedEvent>(OnModalCloseRequested);
        }

        private void OnDisable()
        {
            GameEventBus.Unsubscribe<EquipmentPanelOpenedEvent>(OnEquipmentOpenRequested);
            GameEventBus.Unsubscribe<EquipmentSlotChangedEvent>(MarkCombatStatsDirty);
            GameEventBus.Unsubscribe<HPChangedEvent>(MarkCombatStatsDirty);
            GameEventBus.Unsubscribe<StaminaChangedEvent>(MarkCombatStatsDirty);
            GameEventBus.Unsubscribe<ManaChangedEvent>(MarkCombatStatsDirty);
            GameEventBus.Unsubscribe<PlayerResistancesChangedEvent>(MarkCombatStatsDirty);
            GameEventBus.Unsubscribe<ModalCloseRequestedEvent>(OnModalCloseRequested);
            if (_isOpen)
            {
                Close();
            }
        }

        private void Update()
        {
            if (!GameplayInputRouter.IsActive && global::UnityEngine.Input.GetKeyDown(KeyCode.K))
            {
                Toggle(PanelMode.Attributes);
            }

            if (global::UnityEngine.Input.GetKeyDown(KeyCode.L))
            {
                Toggle(PanelMode.Equipment);
            }

            if (!_isOpen)
            {
                return;
            }
            if(_closeFocused && global::UnityEngine.Input.GetKeyDown(KeyCode.Return))
            {
                Close();
                return;
            }
            if(global::UnityEngine.Input.anyKeyDown || global::UnityEngine.Input.mouseScrollDelta.y!=0)
                if(!global::UnityEngine.Input.GetKeyDown(KeyCode.K))_closeFocused=false;

            if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.C))
            {
                if (_showCombatStats) _showCombatStats = false;
                else OpenCombatStats();
                return;
            }
            if (_showCombatStats)
            {
                if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.Tab)) CycleSpell();
                if (!GameplayInputRouter.IsActive && global::UnityEngine.Input.GetKeyDown(KeyCode.Escape)) _showCombatStats = false;
                if (global::UnityEngine.Input.GetKeyDown(KeyCode.DownArrow)) _statsScroll.y += 40;
                if (global::UnityEngine.Input.GetKeyDown(KeyCode.UpArrow)) _statsScroll.y -= 40;
                return;
            }
            if (!GameplayInputRouter.IsActive && global::UnityEngine.Input.GetKeyDown(KeyCode.Escape))
            {
                Close();
                return;
            }

            if (global::UnityEngine.Input.GetKeyDown(KeyCode.Tab))
                SetSection(_mode == PanelMode.Attributes ? PanelMode.Equipment : PanelMode.Attributes);
            UpdateKeyboardNavigation();
        }

        private void OnEquipmentOpenRequested(EquipmentPanelOpenedEvent _)
        {
            if (!_isOpen) Toggle(PanelMode.Equipment);
        }

        private void OnModalCloseRequested(ModalCloseRequestedEvent evt)
        {
            if (!evt.Targets(ModalType.CharacterEquipment)) return;
            if (_showCombatStats) _showCombatStats = false;
            else if (_isOpen) Close();
        }

        private void UpdateKeyboardNavigation()
        {
            var maxIndex = _mode == PanelMode.Attributes ? AttributeCount - 1 : EquipmentSlots.Length - 1;

            if (global::UnityEngine.Input.GetKeyDown(KeyCode.W) || global::UnityEngine.Input.GetKeyDown(KeyCode.UpArrow))
            {
                _selectedIndex = Mathf.Max(0, _selectedIndex - 1);
            }
            else if (global::UnityEngine.Input.GetKeyDown(KeyCode.S) || global::UnityEngine.Input.GetKeyDown(KeyCode.DownArrow))
            {
                _selectedIndex = Mathf.Min(maxIndex, _selectedIndex + 1);
            }
            else if (global::UnityEngine.Input.GetKeyDown(KeyCode.E) || global::UnityEngine.Input.GetKeyDown(KeyCode.Return))
            {
                ExecuteSelectedAction();
            }
        }

        private void ExecuteSelectedAction()
        {
            if (_mode == PanelMode.Equipment)
            {
                var slot = EquipmentSlots[_selectedIndex];
                OpenEquipmentSelection(slot);
                return;
            }

            var progression = GameBootstrap.Instance?.PlayerProgressionManager as PlayerProgressionManager;
            if (progression == null) return;
            _feedback = progression.TrySpendAttributePoint(AttributeTypes[_selectedIndex])
                ? AttributeLabel(_selectedIndex) + " +1"
                : T("Sem pontos de atributo disponíveis.", "No attribute points available.");
        }

        private void SetSection(PanelMode mode)
        {
            _mode = mode;
            _selectedIndex = 0;
            _feedback = string.Empty;
        }

        private void OpenEquipmentSelection(EquipmentSlot slot, bool remove = false)
        {
            Close();
            bool opened = remove ? InventoryPanelController.OpenRemovalReview(slot, HandleEquipmentSelectionClosed)
                : InventoryPanelController.OpenForEquipmentSelection(slot, HandleEquipmentSelectionClosed);
            if (!opened)
            {
                _feedback = T("Não foi possível abrir a mochila.", "Could not open inventory.");
                Debug.LogError(
                    $"Scene '{gameObject.scene.path}' GameObject '{gameObject.name}' component '{nameof(CharacterEquipmentPanelController)}' could not open inventory selection for slot '{slot}'.",
                    this);
                OpenEquipmentPanel();
            }
        }

        private void HandleEquipmentSelectionClosed(bool selected, string message)
        {
            _feedback = message;
            OpenEquipmentPanel();
        }

        private void Toggle(PanelMode mode)
        {
            if (_isOpen)
            {
                if (_mode == mode)
                {
                    Close();
                }
                else
                {
                    _mode = mode;
                    _selectedIndex = 0;
                    _feedback = string.Empty;
                }
                return;
            }

            var modal = GameBootstrap.Instance?.ModalManager;
            if (modal != null && !modal.PushModal(ModalType.CharacterEquipment))
            {
                return;
            }

            _feedback = string.Empty;
            _mode = mode;
            _selectedIndex = 0;
            _sheetScroll = Vector2.zero;
            _closeFocused=!global::UnityEngine.Input.GetMouseButton(0);
            _isOpen = true;
        }

        private void OpenEquipmentPanel()
        {
            if (_isOpen)
            {
                _mode = PanelMode.Equipment;
                return;
            }

            var modal = GameBootstrap.Instance?.ModalManager;
            if (modal != null && !modal.PushModal(ModalType.CharacterEquipment))
            {
                Debug.LogError(
                    $"Scene '{gameObject.scene.path}' GameObject '{gameObject.name}' component '{nameof(CharacterEquipmentPanelController)}' cannot reopen equipment modal after slot selection: modal stack rejected slot picker return.",
                    this);
                return;
            }

            _mode = PanelMode.Equipment;
            _sheetScroll = Vector2.zero;
            _closeFocused=false;
            _isOpen = true;
        }

        private void Close()
        {
            _showCombatStats = false;
            _isOpen = false;
            GameBootstrap.Instance?.ModalManager?.TryPopModal(ModalType.CharacterEquipment, out _);
        }
    }
}
