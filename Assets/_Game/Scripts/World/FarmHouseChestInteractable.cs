using System;
using System.Collections.Generic;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Core.Time;
using CindarsHope.Foundation;
using CindarsHope.Interaction;
using CindarsHope.Inventory;
using CindarsHope.Localization;
using CindarsHope.UI;
using UnityEngine;

namespace CindarsHope.World
{
    public class FarmHouseChestInteractable : MonoBehaviour, IInteractable
    {
        private readonly Dictionary<int,int> _deposits=new Dictionary<int,int>();
        private readonly Dictionary<int,int> _withdrawals=new Dictionary<int,int>();
        private HouseChestView _view;
        private InventoryManager _inventory;
        private IModalRuntime _modal;
        private IDisposable _pause;
        private ChestTransferPreview _preview;
        private long _bagRevision,_chestRevision;
        private string _status;
        private static string T(string pt,string en)=>LocalizationService.Text(pt,en);
        public string InteractionPrompt => T("Abrir baú da casa","Open farmhouse chest");

        public bool CanInteract(GameObject interactor)
        {
            var boot=GameBootstrap.Instance;
            return boot?.InventoryManager is InventoryManager && boot.ModalManager!=null && !boot.ModalManager.HasActiveModal;
        }

        public void Interact(GameObject interactor)
        {
            if (!CanInteract(interactor)) return;
            var boot=GameBootstrap.Instance;
            if(!boot.ModalManager.PushModal(ModalType.HouseChest)) return;
            _modal=boot.ModalManager;
            _pause=GameTimeScaleCoordinator.AcquirePause();
            _inventory=(InventoryManager)boot.InventoryManager;
            _view??=new HouseChestView(transform,Change,Confirm,()=>Reset(""),Close);
            GameEventBus.Subscribe<ModalCloseRequestedEvent>(OnCloseRequested);
            LocalizationService.LanguageChanged+=OnLanguageChanged;
            _view.Show();
            Reset("");
        }

        private void Reset(string message)
        {
            _deposits.Clear();
            _withdrawals.Clear();
            _status=message;
            _bagRevision=_inventory.Revision;
            _chestRevision=_inventory.HouseChestRevision;
            _view.Populate(_inventory);
            Refresh();
        }

        private void Change(bool fromChest,int index,int amount)
        {
            if(!IsCurrent()) return;
            var selection=fromChest?_withdrawals:_deposits;
            if(amount>0) selection[index]=amount;
            else selection.Remove(index);
            _status="";
            Refresh();
        }

        private void Refresh()
        {
            _preview=null;
            if(!_inventory.TryPreviewChestTransfer(_deposits,_withdrawals,out _preview,out var reason))
            {
                switch(reason)
                {
                    case ChestTransferFailure.BackpackFull: _status=T("A mochila não comporta essa transferência.","The backpack has no room for this transfer."); break;
                    case ChestTransferFailure.ChestFull: _status=T("O baú atingiria o limite de tipos.","The chest would exceed its item-type limit."); break;
                    case ChestTransferFailure.ProtectedItem: _status=T("Essa pilha está protegida.","That stack is protected."); break;
                    case ChestTransferFailure.InvalidSelection: _status=T("Revise as quantidades selecionadas.","Review the selected quantities."); break;
                }
            }
            _view.Render(_inventory,_deposits,_withdrawals,_preview,_status);
        }

        private void Confirm()
        {
            if(!IsCurrent() || _preview==null) return;
            bool applied=_inventory.TryConfirmChestTransfer(_preview);
            Reset(applied?T("Transferência concluída.","Transfer complete."):T("Os itens mudaram. Revise as pilhas.","Items changed. Review the stacks."));
        }

        private bool IsCurrent()
        {
            if(_modal==null) return false;
            if(_bagRevision==_inventory.Revision && _chestRevision==_inventory.HouseChestRevision) return true;
            Reset(T("Os itens mudaram. Revise as pilhas.","Items changed. Review the stacks."));
            return false;
        }

        private void LateUpdate()
        {
            if(_modal==null) return;
            if(_modal.CurrentModal!=ModalType.HouseChest || Input.GetButtonDown("Cancel")) { Close(); return; }
            IsCurrent();
            _view.UpdateLayout();
        }

        private void OnLanguageChanged()
        {
            _view.Populate(_inventory);
            Refresh();
        }

        private void OnCloseRequested(ModalCloseRequestedEvent evt)
        {
            if(evt.Targets(ModalType.HouseChest)) Close();
        }

        private void OnDisable()=>Close();
        private void OnDestroy()=>_view?.Dispose();

        private void Close()
        {
            if(_modal==null) return;
            LocalizationService.LanguageChanged-=OnLanguageChanged;
            GameEventBus.Unsubscribe<ModalCloseRequestedEvent>(OnCloseRequested);
            _view.Hide();
            _deposits.Clear(); _withdrawals.Clear(); _preview=null;
            _modal.TryPopIfCurrent(ModalType.HouseChest);
            _modal=null;
            _pause?.Dispose();
            _pause=null;
        }
    }
}
