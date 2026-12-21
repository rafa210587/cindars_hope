using static CindarsHope.UI.VaalaraPanelStyle;
using System;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Equipment;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.UI.Inventory;
using CindarsHope.UI.Modal;
using CindarsHope.UI.Routing;
using CindarsHope.Skills.Runtime;
using UnityEngine;

namespace CindarsHope.UI
{
    [DisallowMultipleComponent]
    public partial class InventoryPanelController : MonoBehaviour
    {
        private enum PanelMode
        {
            Slots,
            Actions,
            DestroyConfirm,
            MoveMergeDestination,
            EquipmentSelection,
            EquipmentReview
        }

        private static InventoryPanelController _instance;

        private InventoryManager _inventoryManager;
        private EquipmentManager _equipmentManager;
        private SalvageRuntimeService _salvageRuntime;
        // arch: Core|UI (2026-07-15) — tipado como IModalRuntime (porta) porque so consome
        // PushModal/TryPopModal, resolvidos via GameBootstrap.Instance.ModalManager.
        private IModalRuntime _modalManager;
        private PanelMode _mode;
        private bool _isOpen;
        private int _selectedSlotIndex;
        private int _selectedActionIndex;
        private int _moveMergeSourceSlotIndex = -1;
        private string _message = string.Empty;
        private EquipmentSlot _targetEquipmentSlot = EquipmentSlot.None;
        private Action<bool, string> _onEquipmentSelectionClosed;
        private readonly string[] _actions = { "Use", "Equip", "Drop", "Destroy", "Salvage", "Mover/Mesclar", "Split", "Cancel" };

        public static void Install(Transform owner)
        {
            if (_instance != null)
            {
                return;
            }

            var go = new GameObject("InventoryPanelController");
            go.transform.SetParent(owner);
            if (owner == null) DontDestroyOnLoad(go);
            _instance = go.AddComponent<InventoryPanelController>();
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
            GameEventBus.Subscribe<InventoryPanelOpenedEvent>(OnInventoryOpenRequested);
            GameEventBus.Subscribe<ModalCloseRequestedEvent>(OnModalCloseRequested);
        }

        private void OnDisable()
        {
            GameEventBus.Unsubscribe<InventoryPanelOpenedEvent>(OnInventoryOpenRequested);
            GameEventBus.Unsubscribe<ModalCloseRequestedEvent>(OnModalCloseRequested);
            if (_isOpen)
            {
                ClosePanel();
            }
        }

        private void Update()
        {
            if(_gearNotebook)return;
            ResolveInventoryManager();

            if (!GameplayInputRouter.IsActive && GameplayInputRouter.Keys.GetKeyDown(KeyCode.I))
            {
                Toggle();
            }

            if (!_isOpen)
            {
                return;
            }

            if (!GameplayInputRouter.IsActive && GameplayInputRouter.Keys.GetKeyDown(KeyCode.Escape))
            {
                CloseOrBack();
                return;
            }

            if (_mode == PanelMode.Slots && !_gearNotebook && GameplayInputRouter.Keys.GetKeyDown(KeyCode.Tab))
            {
                SetGearTab(!_gearTab);
                return;
            }
            if (_gearTab && _mode == PanelMode.Slots)
            {
                if (!_gearNotebook) UpdateRepairFocus();
                return;
            }
            if ((_mode == PanelMode.EquipmentSelection || _mode == PanelMode.Actions || _mode == PanelMode.Slots) && TryFocusGridWithArrows()) return;
            switch (_mode)
            {
                case PanelMode.Slots:
                    UpdateSlotNavigation();
                    break;
                case PanelMode.Actions:
                    UpdateActionNavigation();
                    break;
                case PanelMode.DestroyConfirm:
                    UpdateDestroyConfirmation();
                    break;
                case PanelMode.MoveMergeDestination:
                    UpdateMoveMergeDestinationNavigation();
                    break;
                case PanelMode.EquipmentReview:
                    UpdateEquipmentReview();
                    break;
                case PanelMode.EquipmentSelection:
                    UpdateEquipmentSelectionNavigation();
                    break;
            }
        }

        private void OnInventoryOpenRequested(InventoryPanelOpenedEvent _)
        {
            if (!_isOpen) Toggle();
        }

        private void OnModalCloseRequested(ModalCloseRequestedEvent evt)
        {
            if (_gearNotebook || !evt.Targets(ModalType.Inventory)) return;
            if (_isOpen) CloseOrBack();
        }

        private void Toggle()
        {
            if (_isOpen)
            {
                if (_mode == PanelMode.EquipmentReview) { CancelEquipmentReview(); return; }
                if (_mode == PanelMode.EquipmentSelection)
                {
                    CompleteEquipmentSelection(false, T("Seleção cancelada.", "Selection cancelled."));
                    return;
                }

                ClosePanel();
                return;
            }

            ResolveModalManager();
            if (_modalManager != null && !_modalManager.PushModal(ModalType.Inventory))
            {
                return;
            }

            _isOpen = true;
            _mode = PanelMode.Slots;
            _selectedActionIndex = 0;
            _message = string.Empty;
        }

        public static bool OpenForEquipmentSelection(EquipmentSlot targetSlot, Action<bool, string> onClosed)
        {
            return _instance != null
                && targetSlot != EquipmentSlot.None
                && _instance.OpenEquipmentSelection(targetSlot, onClosed);
        }

        private bool OpenEquipmentSelection(EquipmentSlot targetSlot, Action<bool, string> onClosed)
        {
            ResolveInventoryManager();
            ResolveEquipmentManager();
            ResolveModalManager();
            if (_inventoryManager == null || _equipmentManager == null || _modalManager == null)
            {
                Debug.LogError(
                    $"Scene '{gameObject.scene.path}' GameObject '{gameObject.name}' component '{nameof(InventoryPanelController)}' cannot open selection for slot '{targetSlot}': required manager missing.",
                    this);
                return false;
            }

            if (_isOpen)
            {
                ClosePanel();
            }

            if (!_modalManager.PushModal(ModalType.Inventory))
            {
                return false;
            }

            _fromSheetSelector = false;
            _reviewChanged = false;
            _characterPage = 0;
            _targetEquipmentSlot = targetSlot;
            _onEquipmentSelectionClosed = onClosed;
            PinEquipped(targetSlot);
            _selectedSlotIndex = FindFirstCompatibleSlotIndex(targetSlot);
            _message = IsCompatibleSlot(_selectedSlotIndex, targetSlot)
                ? T("Escolha uma peça para comparar.", "Choose equipment to compare.")
                : T("Nenhuma peça disponível para este espaço.", "No available equipment for this slot.");
            _mode = PanelMode.EquipmentSelection;
            _isOpen = true;
            return true;
        }

        private void CloseOrBack()
        {
            if (_gearChoicesOpen) { _gearChoicesOpen = false; return; }
            if (_quickbarPicker) { _quickbarPicker = false; return; }
            if (_mode == PanelMode.EquipmentReview) { CancelEquipmentReview(); return; }
            if (_mode == PanelMode.EquipmentSelection)
            {
                CompleteEquipmentSelection(false, T("Seleção cancelada.", "Selection cancelled."));
                return;
            }

            if (_mode == PanelMode.MoveMergeDestination)
            {
                _moveMergeSourceSlotIndex = -1;
                _mode = PanelMode.Slots;
                _selectedActionIndex = 0;
                _message = "Movimentacao cancelada.";
                return;
            }

            if (_mode == PanelMode.Slots)
            {
                ClosePanel();
                return;
            }

            _mode = PanelMode.Slots;
            _selectedActionIndex = 0;
        }

        private void UpdateSlotNavigation()
        {
            int previousSlot = _selectedSlotIndex;
            var capacity = GetCapacity();
            if (capacity <= 0)
            {
                return;
            }

            if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.A))
            {
                _selectedSlotIndex = NavigateVisibleSlots(-1);
            }
            else if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.D))
            {
                _selectedSlotIndex = NavigateVisibleSlots(1);
            }
            else if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.W))
            {
                _selectedSlotIndex = NavigateVisibleSlots(-GridColumns);
            }
            else if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.S))
            {
                _selectedSlotIndex = NavigateVisibleSlots(GridColumns);
            }
            else if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.Return) || GameplayInputRouter.Keys.GetKeyDown(KeyCode.Space) || GameplayInputRouter.Keys.GetKeyDown(KeyCode.E))
            {
                if (_liveRows != null && _liveIndex == _selectedSlotIndex)
                    ReviewEquipment(_liveIndex, _comparisonSlot);
                else ActivateBagCell(_selectedSlotIndex);
            }
            if (_pinTarget != EquipmentSlot.None && _selectedSlotIndex != previousSlot) FocusComparison(_selectedSlotIndex);
        }

        private void UpdateActionNavigation()
        {
            if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.W))
            {
                MoveActionSelection(-1);
            }
            else if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.S))
            {
                MoveActionSelection(1);
            }
            else if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.Return) || GameplayInputRouter.Keys.GetKeyDown(KeyCode.Space) || GameplayInputRouter.Keys.GetKeyDown(KeyCode.E))
            {
                ExecuteSelectedAction();
            }
        }

        private int _discardSlot;
        private int _discardAmount;
        private int _discardRemaining;
        private string _discardItem;
        private string _discardInstance;
        private long _discardRevision;
        private bool _discardFocused;

        private bool CanDiscard(InventorySlot slot)
        {
            return slot != null && !slot.IsEmpty && !slot.IsEquipped
                && _inventoryManager.TryGetItemData(slot.ItemId, out var item)
                && !CindarsHope.Economy.SellableItemPolicy.IsEssentialTool(slot.ItemId)
                && !CindarsHope.Loot.ProtectedItemIds.IsProtected(slot.ItemId)
                && item.Category != CindarsHope.Inventory.Data.ItemCategory.Quest
                && item.Category != CindarsHope.Inventory.Data.ItemCategory.KeyItem;
        }

        private void ReviewDiscard()
        {
            if (!_inventoryManager.TryGetSlot(_selectedSlotIndex, out var slot) || !CanDiscard(slot)) return;
            _discardSlot = _selectedSlotIndex;
            _discardAmount = slot.Amount;
            _discardRemaining = _inventoryManager.GetAmount(slot.ItemId) - slot.Amount;
            _discardItem = slot.ItemId;
            _discardInstance = slot.ItemInstanceId;
            _discardRevision = _inventoryManager.Revision;
            _discardFocused = false;
            _mode = PanelMode.DestroyConfirm;
            _message = string.Empty;
        }

        private void ConfirmDiscard()
        {
            if (_mode != PanelMode.DestroyConfirm) return;
            _mode = PanelMode.Slots;
            if (_inventoryManager.Revision != _discardRevision
                || !_inventoryManager.TryGetSlot(_discardSlot, out var slot) || !CanDiscard(slot)
                || slot.ItemId != _discardItem || slot.ItemInstanceId != _discardInstance || slot.Amount != _discardAmount)
            {
                _message = T("A pilha mudou. Revise o espaço novamente.", "Stack changed. Review the slot again.");
                return;
            }
            if (_inventoryManager.DestroySlot(_discardSlot))
                _message = T("Pilha descartada.", "Stack discarded.");
        }

        private void UpdateDestroyConfirmation()
        {
            if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.A) || GameplayInputRouter.Keys.GetKeyDown(KeyCode.LeftArrow))
                _discardFocused = false;
            if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.D) || GameplayInputRouter.Keys.GetKeyDown(KeyCode.RightArrow))
                _discardFocused = true;
            if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.Return) || GameplayInputRouter.Keys.GetKeyDown(KeyCode.Space) || GameplayInputRouter.Keys.GetKeyDown(KeyCode.E))
            {
                if (_discardFocused) ConfirmDiscard();
                else CloseOrBack();
            }
        }
        private void UpdateEquipmentSelectionNavigation()
        {
            int previousSlot = _selectedSlotIndex;
            if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.A))
            {
                MoveSelectionToCompatible(-1);
            }
            else if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.D))
            {
                MoveSelectionToCompatible(1);
            }
            else if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.W))
            {
                MoveSelectionToCompatible(-GridColumns);
            }
            else if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.S))
            {
                MoveSelectionToCompatible(GridColumns);
            }
            else if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.Return) || GameplayInputRouter.Keys.GetKeyDown(KeyCode.Space) || GameplayInputRouter.Keys.GetKeyDown(KeyCode.E))
            {
                SelectEquipmentSlot(_selectedSlotIndex);
                return;
            }
            if (_selectedSlotIndex != previousSlot) FocusComparison(_selectedSlotIndex);
        }

        private void UpdateMoveMergeDestinationNavigation()
        {
            var capacity = GetCapacity();
            if (capacity <= 0)
            {
                return;
            }

            if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.A))
            {
                _selectedSlotIndex = Mathf.Max(0, _selectedSlotIndex - 1);
            }
            else if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.D))
            {
                _selectedSlotIndex = Mathf.Min(capacity - 1, _selectedSlotIndex + 1);
            }
            else if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.W))
            {
                _selectedSlotIndex = Mathf.Max(0, _selectedSlotIndex - GridColumns);
            }
            else if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.S))
            {
                _selectedSlotIndex = Mathf.Min(capacity - 1, _selectedSlotIndex + GridColumns);
            }
            else if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.Return) || GameplayInputRouter.Keys.GetKeyDown(KeyCode.Space) || GameplayInputRouter.Keys.GetKeyDown(KeyCode.E))
            {
                ExecuteMoveMergeToSelectedSlot();
            }
        }

        private void ExecuteSelectedAction()
        {
            if (_inventoryManager == null || !_inventoryManager.TryGetSlot(_selectedSlotIndex, out var slot) || slot.IsEmpty)
            {
                _message = "Slot is empty.";
                _mode = PanelMode.Slots;
                return;
            }

            if (!IsActionEnabled(_selectedActionIndex)) return;

            switch (_actions[_selectedActionIndex])
            {
                case "Use":
                    ExecuteUse();
                    break;
                case "Equip":
                    ExecuteEquipOrUnequip(slot);
                    if (_mode != PanelMode.EquipmentReview) _mode = PanelMode.Slots;
                    break;
                case "Drop":
                    ExecuteDrop();
                    break;
                case "Destroy":
                    ReviewDiscard();
                    break;
                case "Salvage":
                    ExecuteSalvage();
                    _mode = PanelMode.Slots;
                    break;
                case "Mover/Mesclar":
                    _moveMergeSourceSlotIndex = _selectedSlotIndex;
                    _mode = PanelMode.MoveMergeDestination;
                    _message = "Selecione o slot de destino (Esc cancela).";
                    break;
                case "Split":
                    _message = _inventoryManager.SplitSlot(_selectedSlotIndex)
                        ? "Stack split."
                        : "Stack cannot be split.";
                    _mode = PanelMode.Slots;
                    break;
                default:
                    _mode = PanelMode.Slots;
                    break;
            }
        }

        private void ExecuteMoveMergeToSelectedSlot()
        {
            if (_inventoryManager == null || _moveMergeSourceSlotIndex < 0)
            {
                _message = "Nenhuma pilha de origem foi selecionada.";
            }
            else if (_inventoryManager.TryMoveOrMergeSlot(_moveMergeSourceSlotIndex, _selectedSlotIndex, out var failureReason))
            {
                _message = "Pilha movida/mesclada.";
            }
            else
            {
                _message = failureReason;
            }

            _moveMergeSourceSlotIndex = -1;
            _mode = PanelMode.Slots;
            _selectedActionIndex = 0;
        }

        private void ExecuteUse()
        {
            var readiness = GetSelectedUseReadiness(out var itemId, out var useManager);
            if (readiness != InventoryItemUseBlockReason.None)
            {
                switch (readiness)
                {
                    case InventoryItemUseBlockReason.EmptySlot:
                        _message = "Slot is empty.";
                        break;
                    case InventoryItemUseBlockReason.UseSystemUnavailable:
                        _message = "Item use system not available.";
                        break;
                    default:
                        _message = "This item cannot be used.";
                        break;
                }
                _mode = PanelMode.Slots;
                return;
            }

            // Consumption can clear the selected slot synchronously; feedback uses the captured ID.
            var player = GameBootstrap.Instance?.PlayerManager?.gameObject;
            _message = useManager.TryUseItem(itemId, player)
                ? $"Used {itemId}."
                : $"Failed to use {itemId}.";
            _mode = PanelMode.Slots;
        }

        private void ExecuteDrop()
        {
            if (!TryGetSelectedItem(out _, out _))
            {
                _message = "Slot is empty.";
                _mode = PanelMode.Slots;
                return;
            }

            var player = GameBootstrap.Instance?.PlayerManager;
            var dropPosition = player != null ? player.transform.position + Vector3.right * 0.5f : transform.position;

            if (_inventoryManager.DropItem(_selectedSlotIndex, dropPosition))
            {
                _message = "Item dropped.";
            }
            else
            {
                _message = "Failed to drop item.";
            }

            _mode = PanelMode.Slots;
        }

        internal static string EquipmentLabel(string id)
        {
            switch ((id ?? "").Replace("equipment-slot:", "").ToLowerInvariant())
            {
                case "righthand": return T("Mão direita", "Right hand");
                case "lefthand": return T("Mão esquerda", "Left hand");
                case "head": return T("Cabeça", "Head");
                case "chest": return T("Armadura", "Armor");
                case "focus": return T("Foco", "Focus");
                case "shield": return T("Escudo", "Shield");
                case "ammunition": return T("Munição", "Ammunition");
                case "accessory": return T("Amuleto", "Amulet");
                case "legs": return T("Pernas", "Legs");
                case "boots": return T("Pés", "Feet");
                case "ring1": return T("Anel 1", "Ring 1");
                case "ring2": return T("Anel 2", "Ring 2");
                default: return T("Acessório", "Accessory");
            }
        }

        private int FindFirstEnabledActionIndex()
        {
            for (var index = 0; index < _actions.Length; index++)
            {
                if (IsActionEnabled(index))
                {
                    return index;
                }
            }

            return 0;
        }

        private void MoveActionSelection(int direction)
        {
            var candidate = _selectedActionIndex;
            for (var count = 0; count < _actions.Length; count++)
            {
                candidate = Mathf.Clamp(candidate + direction, 0, _actions.Length - 1);
                if (IsActionEnabled(candidate))
                {
                    _selectedActionIndex = candidate;
                    return;
                }

                if (candidate == 0 || candidate == _actions.Length - 1)
                {
                    return;
                }
            }
        }

        private bool IsActionEnabled(int actionIndex)
        {
            if (actionIndex < 0 || actionIndex >= _actions.Length) return false;
            if (_actions[actionIndex] == "Destroy") return _inventoryManager != null && _inventoryManager.TryGetSlot(_selectedSlotIndex, out var discard) && CanDiscard(discard);
            if (_actions[actionIndex] == "Use") return CanUseSelectedItem();
            if (_actions[actionIndex] == "Equip")
                return _inventoryManager != null && _inventoryManager.TryGetSlot(_selectedSlotIndex, out var slot)
                    && !slot.IsEmpty && _inventoryManager.TryGetItemData(slot.ItemId, out var item)
                    && (slot.IsEquipped || (item.IsEquippable && EquipmentSlotRules.ResolveEquipmentSlot(item) != EquipmentSlot.None));
            return true;
        }

        private bool CanUseSelectedItem()
        {
            return GetSelectedUseReadiness(out _, out _) == InventoryItemUseBlockReason.None;
        }

        private InventoryItemUseBlockReason GetSelectedUseReadiness(out string itemId, out ItemUseManager useManager)
        {
            var hasSelection = TryGetSelectedItem(out itemId, out _);
            useManager = ItemUseManager.Instance;
            var canUse = hasSelection && useManager != null && useManager.CanUseItem(itemId);
            return InventoryItemActionPolicy.EvaluateUse(hasSelection, useManager != null, canUse);
        }

        private bool TryGetSelectedItem(out string itemId, out int amount)
        {
            itemId = string.Empty;
            amount = 0;
            if (_inventoryManager == null
                || !_inventoryManager.TryGetSlot(_selectedSlotIndex, out var slot) || slot.IsEmpty)
                return false;

            itemId = slot.ItemId;
            amount = slot.Amount;
            return true;
        }

        private void ResolveInventoryManager()
        {
            if (_inventoryManager == null && GameBootstrap.Instance != null)
            {
                // arch: quebra do par mutuo Core|Inventory (2026-07-15) — cast local para o tipo
                // concreto (GameBootstrap.InventoryManager agora retorna a porta IInventoryRuntime).
                _inventoryManager = GameBootstrap.Instance.InventoryManager as InventoryManager;
            }
        }

        private void ResolveSalvageRuntime()
        {
            ResolveInventoryManager();
            if (_salvageRuntime != null || _inventoryManager == null) return;
            var recipes = DomainManagerRegistry.Get<ISalvageRecipeProvider>();
            var rng = DomainManagerRegistry.Get<CraftingPassiveRngState>();
            if (recipes != null && rng != null)
                _salvageRuntime = new SalvageRuntimeService(_inventoryManager, recipes, rng);
        }

        private void ExecuteSalvage()
        {
            ResolveSalvageRuntime();
            if (_salvageRuntime == null)
            {
                _message = "Salvage indisponivel.";
                return;
            }

            _message = _salvageRuntime.TrySalvage(
                _selectedSlotIndex, SalvageSkillModifierProvider.CurrentChance, out var reason)
                ? "Item reciclado."
                : reason;
        }

        private void ResolveEquipmentManager()
        {
            // arch: Core|Equipment (spec_arch_core_equipment_cycle_reduction_v35) — EquipmentManager
            // resolvido via EquipmentManager.Instance (self-registro, molde Craft/Economy/Skills).
            if (_equipmentManager == null)
            {
                _equipmentManager = EquipmentManager.Instance;
            }
        }

        private void ResolveModalManager()
        {
            if (_modalManager == null && GameBootstrap.Instance != null)
            {
                _modalManager = GameBootstrap.Instance.ModalManager;
            }
        }

        private void ClosePanel()
        {
            _quickbarPicker = false;
            SetGearTab(false);
            _isOpen = false;
            _onEquipmentSelectionClosed = null;
            _targetEquipmentSlot = EquipmentSlot.None;
            _preview = null;
            ClearPin();
            _modalManager?.TryPopModal(ModalType.Inventory, out _);
        }

        private int GetCapacity()
        {
            return _inventoryManager != null ? _inventoryManager.Capacity : InventoryManager.DefaultCapacity;
        }

        private int GetFilledSlotCount()
        {
            if (_inventoryManager == null)
            {
                return 0;
            }

            var count = 0;
            foreach (var slot in _inventoryManager.Slots)
            {
                if (slot != null && !slot.IsEmpty)
                {
                    count++;
                }
            }

            return count;
        }

        private string GetEquipActionLabel()
        {
            return _inventoryManager != null
                && _inventoryManager.TryGetSlot(_selectedSlotIndex, out var slot)
                && slot != null
                && slot.IsEquipped
                ? "Desequipar"
                : "Equipar";
        }

        private void ExecuteEquipOrUnequip(InventorySlot slot)
        {
            ResolveEquipmentManager();
            if (_equipmentManager == null || !_inventoryManager.TryGetItemData(slot.ItemId, out var item))
            {
                _message = "Item não equipável ou sem slot definido.";
                return;
            }

            if (slot.IsEquipped)
            {
                var binding = (slot.EquipmentBindingId ?? "").Replace("equipment-slot:", "");
                if (!System.Enum.TryParse(binding, out EquipmentSlot currentSlot))
                    currentSlot = EquipmentSlotRules.ResolveEquipmentSlot(item);
                if (_equipmentManager.GetEquippedItem(currentSlot) == slot.EffectiveItemInstanceId)
                    ReviewEquipment(-1, currentSlot);
                return;
            }

            var equipmentSlot = EquipmentSlotRules.ResolveEquipmentSlot(item);
            if (!item.IsEquippable || equipmentSlot == EquipmentSlot.None)
            {
                _message = "Item não equipável ou sem slot definido.";
                return;
            }

            ReviewEquipment(_selectedSlotIndex, equipmentSlot);
        }

        private void SelectEquipmentSlot(int slotIndex)
        {
            ReviewEquipment(slotIndex, _targetEquipmentSlot);
        }

        private bool IsCompatibleSlot(int slotIndex, EquipmentSlot equipmentSlot)
        {
            return _inventoryManager != null
                && _inventoryManager.TryGetSlot(slotIndex, out var slot)
                && slot != null
                && !slot.IsEmpty
                && _inventoryManager.TryGetItemData(slot.ItemId, out var item)
                && !slot.IsEquipped
                && _equipmentManager != null && _equipmentManager.CanReplace(equipmentSlot, slot.EffectiveItemInstanceId)
                && item != null
                && EquipmentSlotRules.IsCompatibleWithEquipmentSlot(item, equipmentSlot);
        }

        private int FindFirstCompatibleSlotIndex(EquipmentSlot equipmentSlot)
        {
            for (var index = 0; index < GetCapacity(); index++)
            {
                if (IsCompatibleSlot(index, equipmentSlot))
                {
                    return index;
                }
            }

            return 0;
        }

        private void MoveSelectionToCompatible(int direction)
        {
            var capacity = GetCapacity();
            if (capacity <= 0)
            {
                return;
            }

            var candidate = Mathf.Clamp(_selectedSlotIndex + direction, 0, capacity - 1);
            var step = direction >= 0 ? 1 : -1;
            for (; candidate >= 0 && candidate < capacity; candidate += step)
            {
                if (IsCompatibleSlot(candidate, _targetEquipmentSlot))
                {
                    _selectedSlotIndex = candidate;
                    if (_onEquipmentSelectionClosed != null)
                    {
                        int preceding=0;
                        for (int i=0;i<candidate;i++) if (IsCompatibleSlot(i,_targetEquipmentSlot)) preceding++;
                        _characterPage=preceding/CandidatesPerPage;
                    }
                    return;
                }
            }
        }

        private void CompleteEquipmentSelection(bool selected, string message)
        {
            var callback = _onEquipmentSelectionClosed;
            _onEquipmentSelectionClosed = null;
            _targetEquipmentSlot = EquipmentSlot.None;
            ClosePanel();
            callback?.Invoke(selected, message);
        }

    }
}
