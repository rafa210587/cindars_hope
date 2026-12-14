using System;
using System.Collections.Generic;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Core.Time;
using CindarsHope.Economy;
using CindarsHope.Foundation;
using CindarsHope.Interaction;
using CindarsHope.Inventory;
using CindarsHope.Inventory.Data;
using CindarsHope.Localization;
using CindarsHope.UI.Shop;
using UnityEngine;

namespace CindarsHope.Farm.Shipping
{
    [DisallowMultipleComponent]
    public sealed class ShippingBinInteractable : MonoBehaviour, IInteractable
    {
        [SerializeField] private string _interactionPrompt = "Consultar remessas";
        private readonly List<ItemDataSO> _items = new List<ItemDataSO>();
        private ShippingManifestView _view;
        private string _viewLanguage;
        private ShippingBinRuntimeService _bin;
        private InventoryManager _inventory;
        private IModalRuntime _modal;
        private IDisposable _pause;
        private int _index;
        private int _quantity;
        private bool _canConfirm;
        private ShippingManifestPreview _preview;

        public string InteractionPrompt => _interactionPrompt == "Depositar para envio" || _interactionPrompt == "Consultar remessas"
            ? LocalizationService.Get("ui.shipping.prompt") : LocalizationService.Display(_interactionPrompt);

        public bool CanInteract(GameObject interactor)
        {
            var bootstrap = GameBootstrap.Instance;
            return bootstrap != null && bootstrap.ModalManager != null && !bootstrap.ModalManager.HasActiveModal
                && bootstrap.InventoryManager is InventoryManager && ShippingBinRuntimeService.Instance != null;
        }

        public void Interact(GameObject interactor)
        {
            if (!CanInteract(interactor)) return;
            var bootstrap = GameBootstrap.Instance;
            if (_view == null || _viewLanguage != LocalizationService.Language)
            {
                _view?.Dispose();
                _view = new ShippingManifestView(transform, SelectItem, ReturnOne, SelectAll, EditQuantity, Confirm, Close);
                _viewLanguage = LocalizationService.Language;
            }
            if (!bootstrap.ModalManager.PushModal(ModalType.ShippingManifest)) return;
            _modal = bootstrap.ModalManager;
            _pause = GameTimeScaleCoordinator.AcquirePause();
            _inventory = bootstrap.InventoryManager as InventoryManager;
            _bin = ShippingBinRuntimeService.Instance;
            GameEventBus.Subscribe<ModalCloseRequestedEvent>(OnCloseRequested);
            CollectItems();
            _view.Show();
            SelectItem(0);
        }

        private void CollectItems()
        {
            _items.Clear();
            foreach (var entry in _inventory.Items)
            {
                if (_inventory.GetEligibleAmount(entry.Key) > 0
                    && _inventory.TryGetItemData(entry.Key, out var item) && SellableItemPolicy.IsSellableItem(item))
                    _items.Add(item);
            }
            _items.Sort((a, b) => string.Compare(ItemDisplayNameFormatter.GetFullName(a),
                ItemDisplayNameFormatter.GetFullName(b), StringComparison.CurrentCultureIgnoreCase));
            var offers=new List<string>(_items.Count);
            foreach(var item in _items)
                offers.Add(ItemDisplayNameFormatter.GetFullName(item)+" · "+_inventory.GetAmount(item.Id)+LocalizationService.Text(" na mochila"," in backpack"));
            var pending=new List<KeyValuePair<string,string>>();
            foreach(var entry in _bin.PendingEntries)
            {
                if(entry.State!=ShippingEntryState.Pending)continue;
                if(_inventory.TryGetItemData(entry.ItemId,out var data))
                    pending.Add(new KeyValuePair<string,string>(entry.ShippingEntryId,ItemDisplayNameFormatter.GetFullName(data)+" × "+entry.Quantity));
            }
            _view.SetOptions(offers,pending);
        }

        private void ReturnOne(string entryId)
        {
            if(_modal==null)return;
            if(!_bin.TryReturnOne(_inventory,entryId))
            {
                _view.ShowStatus(LocalizationService.Text("A mochila não comporta esta retirada.","There is no room in the backpack."));
                return;
            }
            CollectItems(); SelectItem(_index);
            _view.ShowStatus(LocalizationService.Text("Uma unidade voltou à mochila.","One unit returned to the backpack."));
        }

        private void OnCloseRequested(ModalCloseRequestedEvent evt)
        {
            if (evt.Targets(ModalType.ShippingManifest)) Close();
        }

        private void LateUpdate()
        {
            if (_modal == null) return;
            if (_modal.CurrentModal != ModalType.ShippingManifest || Input.GetButtonDown("Cancel")) Close();
            else _view.UpdateLayout();
        }

        private void OnDisable() => Close();
        private void OnDestroy() => _view?.Dispose();

        private void Close()
        {
            if (_modal == null) return;
            GameEventBus.Unsubscribe<ModalCloseRequestedEvent>(OnCloseRequested);
            _canConfirm = false;
            _view.Hide();
            _modal.TryPopIfCurrent(ModalType.ShippingManifest);
            _modal = null;
            _pause.Dispose();
            _pause = null;
        }

        private void SelectItem(int index)
        {
            _index = _items.Count == 0 ? 0 : Mathf.Clamp(index, 0, _items.Count - 1);
            SetQuantity(_items.Count == 0 ? 0 : 1);
        }

        private void SelectAll()
        {
            if (_modal != null && _items.Count > 0)
                SetQuantity(_inventory.GetEligibleAmount(_items[_index].Id));
        }

        private void SetQuantity(int quantity)
        {
            _view.SetQuantity(quantity);
            _quantity = quantity;
            Refresh();
        }

        private void EditQuantity(string value)
        {
            if (_modal == null) return;
            int.TryParse(value, out _quantity);
            Refresh();
        }

        private void Refresh()
        {
            var item = _items.Count > 0 ? _items[_index] : null;
            var eligible = item == null ? 0 : _inventory.GetEligibleAmount(item.Id);
            var inBag = item == null ? 0 : _inventory.GetAmount(item.Id);
            _canConfirm = item != null && _bin.TryPreviewFromInventory(_inventory, item.Id, _quantity, out _preview);
            var total = _canConfirm ? _preview.TotalGold : (int?)null;
            if (!_canConfirm && _bin.TryGetTomorrowTotal(out var pending)) total = pending;

            _view.Render(item, _index, _items.Count, eligible, inBag, _quantity, total,
                _canConfirm ? _preview : (ShippingManifestPreview?)null);
        }

        private void Confirm()
        {
            if (!_canConfirm || _modal == null) return;
            _canConfirm = false;
            var result = _bin.ConfirmPreview(_inventory, _preview);
            if (!result.Success)
            {
                var previousId = _preview.ItemId;
                CollectItems();
                SelectItem(_items.FindIndex(item => item.Id == previousId));
                _view.ShowStatus(LocalizationService.Get("ui.shipping.changed"));
                return;
            }

            var count = _preview.Quantity;
            Close();
            Farm.Runtime.FarmDailyGoalService.Instance?.ProgressHarvestGoal(1);
            GameEventBus.Publish(new PlayerActionFeedbackEvent(
                string.Format(LocalizationService.Get("ui.shipping.sent"), count), 3f));
        }
    }
}
