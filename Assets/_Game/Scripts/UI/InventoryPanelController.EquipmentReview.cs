using CindarsHope.UI.Routing;
using System;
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
        private EquipmentSlot _reviewTarget;
        private int _reviewIndex;
        private string _previousInstance;
        private string _candidateInstance;
        private EquipmentSlot _stowSlot;
        private string _stowInstance;
        private long _reviewRevision;
        private Vector2 _reviewScroll;
        private bool _confirmSwapFocused;
        private IReadOnlyList<CharacterSwapStat> _preview;

        public static bool OpenRemovalReview(EquipmentSlot target, Action<bool, string> closed)
        {
            if (!OpenForEquipmentSelection(target, closed)) return false;
            _instance.ReviewEquipment(-1, target);
            return true;
        }

        private void ReviewEquipment(int index, EquipmentSlot target)
        {
            string previous = _equipmentManager.GetEquippedItem(target);
            string candidate = null;
            if (index >= 0)
            {
                if (!IsCompatibleSlot(index, target) || !_inventoryManager.TryGetSlot(index, out var slot))
                {
                    _message = T("Escolha uma peça compatível e disponível.", "Choose compatible, available equipment.");
                    return;
                }
                candidate = slot.EffectiveItemInstanceId;
            }
            else if (string.IsNullOrEmpty(previous)) return;
            _reviewChanged = false;
            _reviewTarget = target;
            _reviewIndex = index;
            _previousInstance = previous;
            _candidateInstance = candidate;
            _stowSlot = _equipmentManager.DisplacedSlot(target, candidate);
            _stowInstance = _equipmentManager.GetEquippedItem(_stowSlot);
            _reviewRevision = _inventoryManager.Revision;
            _preview = ProjectReview();
            _confirmSwapFocused = false;
            _reviewScroll = Vector2.zero;
            _mode = PanelMode.EquipmentReview;
        }

        private IReadOnlyList<CharacterSwapStat> ProjectReview()
        {
            ItemDataSO candidate = null;
            if (_candidateInstance != null)
                _inventoryManager.TryGetItemData(ItemInstanceIdUtility.GetItemId(_candidateInstance), out candidate);
            return CharacterSwapProjection.Build(_reviewTarget, _candidateInstance, candidate, _equipmentManager,
                _inventoryManager, GameBootstrap.Instance?.WeaponDatabase,
                GameBootstrap.Instance?.PlayerProgressionManager as PlayerProgressionManager);
        }

        private bool IsReviewCurrent()
        {
            if (_stowSlot != _equipmentManager.DisplacedSlot(_reviewTarget,_candidateInstance)
                || _stowInstance != _equipmentManager.GetEquippedItem(_stowSlot)
                || _inventoryManager.Revision != _reviewRevision
                || _equipmentManager.GetEquippedItem(_reviewTarget) != _previousInstance) return false;
            if (_reviewIndex >= 0 && (!IsCompatibleSlot(_reviewIndex, _reviewTarget)
                || !_inventoryManager.TryGetSlot(_reviewIndex, out var slot)
                || slot.EffectiveItemInstanceId != _candidateInstance)) return false;
            var current = ProjectReview();
            if (_preview.Count != current.Count) return false;
            for (int i = 0; i < current.Count; i++)
                if (_preview[i].Before != current[i].Before || _preview[i].After != current[i].After
                    || _preview[i].BeforeAvailable != current[i].BeforeAvailable
                    || _preview[i].AfterAvailable != current[i].AfterAvailable) return false;
            return true;
        }

        private void CancelEquipmentReview()
        {
            if (_onEquipmentSelectionClosed != null && (_reviewIndex < 0 || _fromSheetSelector))
                CompleteEquipmentSelection(false, T("Equipamento mantido.", "Equipment kept."));
            else _mode = _onEquipmentSelectionClosed != null ? PanelMode.EquipmentSelection : PanelMode.Slots;
        }

        private void ConfirmEquipmentReview()
        {
            if (_mode != PanelMode.EquipmentReview) return;
            bool removing = _candidateInstance == null;
            bool current=IsReviewCurrent();
            InventoryAdditionToken staged=null;
            List<string> returned=null;
            if(current && !_inventoryManager.TryReturnUnboundEquipment(new[]{_previousInstance,_stowInstance},out staged,out returned))
            {
                _message=T("Abra espaço na mochila para guardar a peça equipada.","Make room in your bag to store the equipped item.");
                _mode=_onEquipmentSelectionClosed!=null?PanelMode.EquipmentSelection:PanelMode.Slots;
                return;
            }
            if (!current || !(removing
                ? _equipmentManager.TryUnequipSilently(_reviewTarget, _previousInstance)
                : _equipmentManager.TryReplaceSilently(_reviewTarget, _previousInstance, _candidateInstance)))
            {
                if(staged!=null)_inventoryManager.TryRollbackAddition(staged);
                _reviewChanged = true;
                _message = T("O equipamento mudou. Confira novamente.", "Equipment changed. Review again.");
                if (_onEquipmentSelectionClosed != null && removing) CompleteEquipmentSelection(false, _message);
                else _mode = _onEquipmentSelectionClosed != null ? PanelMode.EquipmentSelection : PanelMode.Slots;
                return;
            }
            if (!string.IsNullOrEmpty(_previousInstance))
                _inventoryManager.ClearEquippedBinding(_reviewTarget, ItemInstanceIdUtility.GetItemId(_previousInstance));
            if (_stowSlot != EquipmentSlot.None)
                _inventoryManager.ClearEquippedBinding(_stowSlot, ItemInstanceIdUtility.GetItemId(_stowInstance));
            if (!removing) _inventoryManager.MarkSlotEquipped(_reviewIndex, _reviewTarget);
            if (_stowSlot != EquipmentSlot.None) _equipmentManager.PublishCommittedEquip(_stowSlot, null);
            _equipmentManager.PublishCommittedEquip(_reviewTarget, _candidateInstance);
            foreach(var id in returned)_inventoryManager.PublishCommittedInventoryChange(id,1);
            var status = removing ? T("Equipamento retirado.", "Equipment removed.") : T("Equipamento atualizado.", "Equipment updated.");
            if (_onEquipmentSelectionClosed != null) CompleteEquipmentSelection(true, status);
            else { _mode = PanelMode.Slots; _message = status; }
        }

        private void UpdateEquipmentReview()
        {
            if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.LeftArrow) || GameplayInputRouter.Keys.GetKeyDown(KeyCode.A)) _confirmSwapFocused = false;
            if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.RightArrow) || GameplayInputRouter.Keys.GetKeyDown(KeyCode.D)) _confirmSwapFocused = true;
            if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.UpArrow) || GameplayInputRouter.Keys.GetKeyDown(KeyCode.W)) _reviewScroll.y -= 32;
            if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.DownArrow) || GameplayInputRouter.Keys.GetKeyDown(KeyCode.S)) _reviewScroll.y += 32;
            if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.Return) || GameplayInputRouter.Keys.GetKeyDown(KeyCode.E) || GameplayInputRouter.Keys.GetKeyDown(KeyCode.Space))
            {
                if (_confirmSwapFocused) ConfirmEquipmentReview();
                else CancelEquipmentReview();
            }
        }

        private void DrawEquipmentReview(float w, float h)
        {
            const float x = 20;
            float inner = w - 2 * x;
            Text(new Rect(x, 16, inner, 20), "VAALARA   /   " + EquipmentLabel(_reviewTarget.ToString()), 13, Amber, true);
            Text(new Rect(x, 40, inner, 40), _candidateInstance == null ? T("Retirar equipamento", "Remove equipment") :
                T("Comparar equipamento", "Compare equipment"), Narrow ? 26 : 31, Ink, true);
            float half = (inner - 8) / 2;
            DrawEquipmentCard(new Rect(x, 94, half, Narrow ? 152 : 92), T("ATUAL", "CURRENT"), _previousInstance);
            DrawEquipmentCard(new Rect(x + half + 8, 94, half, Narrow ? 152 : 92), T("APÓS A TROCA", "AFTER CHANGE"), _candidateInstance);
            float y = Narrow ? 263 : 203;
            if (!string.IsNullOrEmpty(_stowInstance))
            {
                Text(new Rect(x,y,inner,26),T("Volta à mochila · ","Returns to backpack · ")+ResolveDisplayName(ItemInstanceIdUtility.GetItemId(_stowInstance)),15,Amber,true);
                y+=30;
            }
            bool onlyDurability = _preview.Count > 0;
            for (int i = 0; i < _preview.Count; i++) onlyDurability &= _preview[i].IsDurability;
            Text(new Rect(x, y, inner, 32), onlyDurability ? T("Atributos de combate mantidos", "Combat stats unchanged") : T("Efeito da troca", "Effect of change"), 20, Ink, true);
            var viewport = new Rect(x, y + 42, inner, h - y - 122);
            if (_preview.Count == 0)
                Text(viewport, T("Sem alteração numérica registrada para esta troca.", "No tracked stat changes for this equipment."), 17, Muted, align: TextAnchor.UpperLeft);
            else
            {
                float step = Narrow ? 50 : 36;
                float contentW = viewport.width - (step * _preview.Count > viewport.height ? 20 : 0);
                _reviewScroll = GUI.BeginScrollView(viewport, _reviewScroll, new Rect(0, 0, contentW, step * _preview.Count));
                for (int i = 0; i < _preview.Count; i++)
                {
                    var row = _preview[i];
                    float top = i * step;
                    Fill(new Rect(0, top, contentW, step - 2), Deep);
                    Text(new Rect(10, top, Narrow ? contentW - 16 : contentW * .48f, Narrow ? 23 : step), row.Label, 15, Ink, true);
                    var valueRect = Narrow ? new Rect(10, top + 21, contentW - 20, 26) : new Rect(contentW * .49f, top, contentW * .51f - 12, step);
                    Text(valueRect, StatValues(row), 15, StatColor(row), true, Narrow ? TextAnchor.MiddleLeft : TextAnchor.MiddleRight);
                }
                GUI.EndScrollView();
            }
            if (Button(new Rect(x, h - 62, half, 43), T("Voltar", "Back"), focus: !_confirmSwapFocused)) { CancelEquipmentReview(); return; }
            if (Button(new Rect(x + half + 8, h - 62, half, 43), T("Confirmar", "Confirm"), focus: _confirmSwapFocused)) ConfirmEquipmentReview();
        }

        private void DrawEquipmentCard(Rect card, string caption, string instance)
        {
            Fill(card, Deep);
            Text(new Rect(card.x + 10, card.y + 5, card.width - 20, 23), caption, 13, Amber, true);
            var id = string.IsNullOrEmpty(instance) ? null : ItemInstanceIdUtility.GetItemId(instance);
            if (id != null) DrawIcon(new Rect(card.x + 10, card.y + 32, 46, 46), id);
            var label = id == null ? T("Vazio", "Empty") : ResolveDisplayName(id);
            Rect name = Narrow ? new Rect(card.x + 10, card.y + 81, card.width - 18, 62)
                : new Rect(card.x + 66, card.y + 27, card.width - 76, 60);
            Text(name, label, 18, Ink, true);
        }
    }
}
