using System.Collections.Generic;
using System.Globalization;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Inventory.Data;
using CindarsHope.Localization;
using CindarsHope.Player.Progression;
using CindarsHope.UI.Equipment;
using UnityEngine;
using static CindarsHope.UI.VaalaraPanelStyle;

namespace CindarsHope.UI
{
    public partial class InventoryPanelController
    {
        private int _pinIndex = -1, _liveIndex = -1;
        private string _pinInstance, _liveInstance, _liveBaseline;
        private EquipmentSlot _pinTarget;
        private EquipmentSlot _comparisonSlot;
        private IReadOnlyList<CharacterSwapStat> _liveRows;
        private long _liveRevision;
        private string _liveLanguage;
        private Vector2 _lastGridPointer, _lastPhysicalPointer, _liveScroll;
        private bool _incompatibleHover;

        private void ClearPin()
        {
            _pinIndex = _liveIndex = -1;
            _pinTarget = EquipmentSlot.None;
            _comparisonSlot = EquipmentSlot.None;
            _pinInstance = _liveInstance = null;
            _liveRows = null;
            _incompatibleHover = false;
            _liveScroll = Vector2.zero;
        }

        private void PinEquipped(EquipmentSlot target)
        {
            ClearPin();
            _pinTarget = target;
            _pinInstance = _equipmentManager.GetEquippedItem(target);
        }

        private void PinInventory(int index)
        {
            ClearPin();
            if (!_inventoryManager.TryGetSlot(index, out var slot) || slot.IsEmpty
                || !_inventoryManager.TryGetItemData(slot.ItemId, out var item) || !item.IsEquippable) return;
            _pinTarget = EquipmentSlotRules.ResolveEquipmentSlot(item);
            if (slot.IsEquipped && System.Enum.TryParse(slot.EquipmentBindingId.Replace("equipment-slot:", ""), out EquipmentSlot actual))
                _pinTarget = actual;
            if (_pinTarget == EquipmentSlot.None) return;
            _pinIndex = index;
            _pinInstance = slot.EffectiveItemInstanceId;
        }

        private void FocusComparison(int index)
        {
            if (_pinTarget == EquipmentSlot.None) return;
            if (_pinIndex >= 0 && (!_inventoryManager.TryGetSlot(_pinIndex, out var pin)
                || pin.EffectiveItemInstanceId != _pinInstance || pin.IsEmpty)) { ClearPin(); return; }
            if (_pinIndex < 0 && _mode == PanelMode.EquipmentSelection)
                _pinInstance = _equipmentManager.GetEquippedItem(_pinTarget);
            if (!_inventoryManager.TryGetSlot(index, out var other) || other.IsEmpty || index == _pinIndex
                || (_pinIndex < 0 && other.EffectiveItemInstanceId == _pinInstance))
            {
                _liveRows = null; _liveIndex = -1; _incompatibleHover = false;
                return;
            }
            if (_liveIndex == index && _liveInstance == other.EffectiveItemInstanceId && _liveBaseline == _pinInstance && _liveRevision == _inventoryManager.Revision
                && _liveLanguage == LocalizationService.Language) return;
            _liveRevision = _inventoryManager.Revision;
            _liveLanguage = LocalizationService.Language;
            _liveInstance = other.EffectiveItemInstanceId;
            _liveBaseline = _pinInstance;
            _liveIndex = index;
            _liveScroll = Vector2.zero;
            _liveRows = null;
            ItemDataSO pinned = null;
            if (!string.IsNullOrWhiteSpace(_pinInstance))
                _inventoryManager.TryGetItemData(ItemInstanceIdUtility.GetItemId(_pinInstance), out pinned);
            bool picker = _mode == PanelMode.EquipmentSelection;
            _inventoryManager.TryGetItemData(other.ItemId, out var candidate);
            _comparisonSlot = _pinTarget;
            bool fits = pinned == null ? EquipmentSlotRules.IsCompatibleWithEquipmentSlot(candidate, _pinTarget)
                : EquipmentSlotRules.TryComparisonSlot(pinned, candidate, _pinTarget, out _comparisonSlot);
            _incompatibleHover = !fits || (picker && (_comparisonSlot != _pinTarget || other.IsEquipped))
                || !_equipmentManager.CanReplace(_comparisonSlot, other.EffectiveItemInstanceId);
            if (_incompatibleHover) return;
            _liveRows = CharacterSwapProjection.Build(_comparisonSlot, other.EffectiveItemInstanceId, candidate, _equipmentManager,
                _inventoryManager, GameBootstrap.Instance?.WeaponDatabase, GameBootstrap.Instance?.PlayerProgressionManager as PlayerProgressionManager,
                baselineInstanceId: _pinInstance, baseline: pinned);
        }

        private void ActivateBagCell(int index)
        {
            if (_pinTarget != EquipmentSlot.None && index != _pinIndex)
            {
                FocusComparison(index);
                if (_liveRows != null) { _mode = PanelMode.Slots; return; }
            }
            _selectedSlotIndex = index;
            PinInventory(index);
            _mode = _inventoryManager.TryGetSlot(index, out var slot) && !slot.IsEmpty ? PanelMode.Actions : PanelMode.Slots;
            _selectedActionIndex = FindFirstEnabledActionIndex();
            _message = _pinTarget != EquipmentSlot.None
                ? T("Peça fixada. Passe o cursor ou toque em outra peça para comparar.", "Item pinned. Hover over or tap another item to compare.") : string.Empty;
        }

        private bool DrawPinnedPreview(Rect area)
        {
            bool picker = _mode == PanelMode.EquipmentSelection;
            if (!picker && _mode != PanelMode.Slots && _mode != PanelMode.Actions) return false;
            if (picker && _pinTarget == EquipmentSlot.None) PinEquipped(_targetEquipmentSlot);
            if (!picker && (_pinTarget == EquipmentSlot.None || _liveIndex < 0)) return false;
            if (_liveIndex >= 0) FocusComparison(_liveIndex);
            float x = area.x + 10, y = area.y + 7, w = area.width - 20;
            string pinnedName = string.IsNullOrEmpty(_pinInstance) ? T("Vazio", "Empty") : ResolveDisplayName(ItemInstanceIdUtility.GetItemId(_pinInstance));
            Text(new Rect(x, y, w, 19), T("PEÇA FIXADA", "PINNED ITEM") + "  ·  " + EquipmentLabel((_liveRows != null ? _comparisonSlot : _pinTarget).ToString()), 12, Amber, true);
            bool hasPin = !string.IsNullOrEmpty(_pinInstance);
            if (hasPin) DrawIcon(new Rect(x, y + 20, 32, 32), ItemInstanceIdUtility.GetItemId(_pinInstance));
            Text(new Rect(x + (hasPin ? 39 : 0), y + 18, w - (hasPin ? 39 : 0), 35), pinnedName, 17, Ink, true);
            if (_liveRows != null)
            {
                Text(new Rect(x, y + 55, w, 20), T("COMPARAR COM", "COMPARE WITH"), 12, Muted, true);
                string otherId = ItemInstanceIdUtility.GetItemId(_liveInstance);
                DrawIcon(new Rect(x, y + 75, 32, 32), otherId);
                Text(new Rect(x + 39, y + 75, w - 39, 32), ResolveDisplayName(otherId), 17, Ink, true);
                var bounds = new Rect(x, y + 113, w, area.height - 199);
                if (_liveRows.Count == 0)
                    Text(bounds, T("Nenhuma diferença numérica registrada.", "No tracked numerical difference."), 14, Muted);
                else
                {
                    const float step = 48;
                    float content = w - (_liveRows.Count * step > bounds.height ? 19 : 0);
                    _liveScroll = GUI.BeginScrollView(bounds, _liveScroll, new Rect(0, 0, content, _liveRows.Count * step));
                    for (int i = 0; i < _liveRows.Count; i++)
                    {
                        var row = _liveRows[i];
                        Text(new Rect(1, i * step, content - 4, 23), row.Label, 14, Ink);
                        Text(new Rect(1, i * step + 23, content - 4, 21), StatValues(row), 15, StatColor(row), true);
                    }
                    GUI.EndScrollView();
                }
                bool mayEquip = IsCompatibleSlot(_liveIndex, _comparisonSlot);
                if (Button(new Rect(x, area.yMax - 70, w, 32), mayEquip ? T("Revisar troca", "Review change") : T("Já equipado", "Already equipped"), mayEquip))
                { ReviewEquipment(_liveIndex, _comparisonSlot); return true; }
                if (Button(new Rect(x, area.yMax - 35, w, 30), picker ? T("Fixar esta peça", "Pin this item") : T("Selecionar esta peça", "Select this item")))
                {
                    int selected = _liveIndex;
                    if (picker)
                    {
                        PinInventory(selected);
                        _pinTarget = _targetEquipmentSlot;
                    }
                    else { ClearPin(); ActivateBagCell(selected); }
                }
            }
            else
            {
                Text(new Rect(x, y + 59, w, 76), _incompatibleHover
                    ? T("Escolha uma peça de mesma função e encaixe para comparar.", "Choose an item with the same role that fits this slot.")
                    : T("Passe o cursor, use as setas ou toque em outra peça para comparar.", "Hover, use the arrows, or tap another item to compare."), 16, Muted);
                if (picker && _incompatibleHover && IsCompatibleSlot(_liveIndex, _pinTarget)
                    && Button(new Rect(x, area.yMax - 85, w, 35), T("Revisar troca de função", "Review role change"))) ReviewEquipment(_liveIndex, _pinTarget);
                if (picker && Button(new Rect(x, area.yMax - 46, w, 35), T("Voltar à ficha", "Back to sheet"))) CloseOrBack();
            }
            return true;
        }

        private bool TryFocusGridWithArrows()
        {
            int step = 0;
            if (global::UnityEngine.Input.GetKeyDown(KeyCode.LeftArrow)) step = -1;
            else if (global::UnityEngine.Input.GetKeyDown(KeyCode.RightArrow)) step = 1;
            else if (global::UnityEngine.Input.GetKeyDown(KeyCode.UpArrow)) step = -GridColumns;
            else if (global::UnityEngine.Input.GetKeyDown(KeyCode.DownArrow)) step = GridColumns;
            if (step == 0) return false;
            if (_mode == PanelMode.EquipmentSelection) MoveSelectionToCompatible(step);
            else
            {
                _mode = PanelMode.Slots;
                _selectedSlotIndex = NavigateVisibleSlots(step);
            }
            FocusComparison(_selectedSlotIndex);
            return true;
        }

        private static string StatValues(CharacterSwapStat row)
        {
            float delta = row.After - row.Before;
            string Format(float value) => value.ToString("F" + row.Decimals, LocalizationService.IsEnglish ? CultureInfo.InvariantCulture : CultureInfo.GetCultureInfo("pt-BR")) + row.Unit;
            return (row.BeforeAvailable ? Format(row.Before) : "—") + "  →  " + (row.AfterAvailable ? Format(row.After) : "—")
                + (row.BeforeAvailable && row.AfterAvailable && delta != 0 ? "   (" + (delta > 0 ? "+" : "") + Format(delta) + ")" : "");
        }

        private static Color StatColor(CharacterSwapStat row)
        {
            if (!row.BeforeAvailable || !row.AfterAvailable || row.Before == row.After) return Muted;
            return (row.After > row.Before) == row.HigherIsBetter ? Amber : Alert;
        }
    }
}
