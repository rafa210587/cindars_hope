using System;
using System.Collections.Generic;
using System.Text;
using CindarsHope.Core;
using CindarsHope.Core.Data;
using CindarsHope.Core.Events;
using CindarsHope.Economy;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Inventory.Data;
using CindarsHope.Localization;
using CindarsHope.NPC;
using CindarsHope.Player;
using UnityEngine;
using UnityEngine.UI;

namespace CindarsHope.UI.Shop
{
    [DisallowMultipleComponent]
    public sealed partial class SellPanel : MonoBehaviour, INpcSellPanel, IMarketTab
    {
        [SerializeField] private CanvasGroup _canvasGroup;
        [SerializeField] private Transform _itemsContainer;
        [SerializeField] private SellPanelItem _itemPrefab;
        [SerializeField] private Text _goldDisplay;
        [SerializeField] private Text _feedbackText;
        [SerializeField] private Text _detailsText;
        [SerializeField] private Button _backButton;

        private ShopManager _shopManager;
        private PlayerManager _playerManager;
        private InventoryManager _inventoryManager;
        private ItemDatabaseSO _itemDatabase;
        private IModalRuntime _modalManager;
        private string _shopId;
        private ShopDataSO _shop;
        private readonly List<SellPanelItem> _rows=new List<SellPanelItem>();
        private readonly Dictionary<int,int> _quantities=new Dictionary<int,int>();
        private ShopBatchSellQuote _quote;
        private int _quotedWallet;
        private bool _isSelling;
        private Action _switchTab;
        public void BindTabSwitch(Action switchTab) => _switchTab=switchTab;
        public event Action OnBackPressed;
        private static string T(string pt,string en)=>LocalizationService.Text(pt,en);

        private void OnEnable()
        {
            GameEventBus.Subscribe<InventoryChangedEvent>(OnInventoryChanged);
            GameEventBus.Subscribe<GoldChangedEvent>(OnGoldChanged);
            GameEventBus.Subscribe<SkillTreeRespecCompletedEvent>(OnSkillsChanged);
            GameEventBus.Subscribe<SkillDerivedStatsChangedEvent>(OnStatsChanged);
            GameEventBus.Subscribe<SkillNodePurchasedEvent>(OnNodePurchased);
            if (_backButton!=null) _backButton.onClick.AddListener(SwitchMarketOrBack);
        }

        private void OnDisable()
        {
            GameEventBus.Unsubscribe<InventoryChangedEvent>(OnInventoryChanged);
            GameEventBus.Unsubscribe<GoldChangedEvent>(OnGoldChanged);
            GameEventBus.Unsubscribe<SkillTreeRespecCompletedEvent>(OnSkillsChanged);
            GameEventBus.Unsubscribe<SkillDerivedStatsChangedEvent>(OnStatsChanged);
            GameEventBus.Unsubscribe<SkillNodePurchasedEvent>(OnNodePurchased);
            if (_backButton!=null) _backButton.onClick.RemoveListener(SwitchMarketOrBack);
            ClearRows();
        }

        public void Initialize(ShopManager shopManager,PlayerManager playerManager,InventoryManager inventoryManager,ItemDatabaseSO itemDatabase,IModalRuntime modalManager)
        {
            _shopManager=shopManager;
            _playerManager=playerManager;
            _inventoryManager=inventoryManager;
            _itemDatabase=itemDatabase;
            _modalManager=modalManager;
            _detailsText=ShopPanelLayoutUtility.EnsureResponsiveLayout((RectTransform)transform,_itemsContainer,_detailsText);
            ShopPanelLayoutUtility.ConfigureFeedback(_feedbackText);
            HideVisualOnly();
        }

        public bool IsInitializedWith(ShopManager shopManager,PlayerManager playerManager,InventoryManager inventoryManager,ItemDatabaseSO itemDatabase,IModalRuntime modalManager)
            => _shopManager==shopManager && _playerManager==playerManager && _inventoryManager==inventoryManager && _itemDatabase==itemDatabase && _modalManager==modalManager;

        public void Show(string shopId)
        {
            if (_shopManager==null || !_shopManager.TryGetSession(shopId,out var session)) return;
            if (_modalManager!=null && !_modalManager.PushModal(ModalType.Sell)) return;
            _shopId=shopId;
            _shop=session.ShopData;
            gameObject.SetActive(true);
            if(_canvasGroup!=null) { _canvasGroup.alpha=1;_canvasGroup.interactable=true;_canvasGroup.blocksRaycasts=true; }
            EnsureView();
            OpenMerchant(_shop);
            ResetSelection("");
            _salePage.verticalNormalizedPosition=1;
            var first=_rows.Find(row=>row.CanChoose);
            if(first!=null) first.FocusQuantity();
            else _backButton.Select();
        }

        public void Hide()
        {
            HideVisualOnly();
            _modalManager?.TryPopIfCurrent(ModalType.Sell);
        }

        public void HideVisualOnly()
        {
            _switchTab=null;
            _shop=null;
            gameObject.SetActive(false);
            ClearRows();
        }

        private void SwitchMarketOrBack() { if(_switchTab!=null) _switchTab(); else Back(); }
        private void Back() { Hide(); OnBackPressed?.Invoke(); }

        private void ClearRows()
        {
            foreach(var row in _rows)
            {
                if(row==null) continue;
                row.gameObject.SetActive(false);
                Destroy(row.gameObject);
            }
            _rows.Clear();
            _quantities.Clear();
            _quote=null;
        }

        private void ResetSelection(string message)
        {
            ClearRows();
            if (_shop==null || _inventoryManager==null) return;
            foreach(var slot in _inventoryManager.Slots)
            {
                if (slot==null || slot.IsEmpty || !_itemDatabase.TryGetById(slot.ItemId,out var item)) continue;
                int eligible=SellableItemPolicy.IsSellableItem(item)?_inventoryManager.GetEligibleSlotAmount(slot.SlotIndex):0;
                string reason=slot.IsEquipped?T("Equipado","Equipped"):T("Protegido","Protected");
                var row=Instantiate(_itemPrefab,_itemsContainer);
                row.gameObject.SetActive(true);
                int? firstPrice=null;
                if(eligible>0 && _shopManager.TryQuoteSellSlots(_shopId,new Dictionary<int,int>{{slot.SlotIndex,1}},_inventoryManager,out var firstUnit))
                    firstPrice=firstUnit.TotalGold;
                row.Bind(slot,item,eligible,reason,SetQuantity,firstPrice);
                _rows.Add(row);
            }
            Layout();
            _feedbackText.text=message;
            RefreshQuote();
        }

        private void SetQuantity(int index,int amount)
        {
            if (amount>0) _quantities[index]=amount;
            else _quantities.Remove(index);
            _feedbackText.text="";
            RefreshQuote();
        }

        private void RefreshQuote()
        {
            _quote=null;
            _quotedWallet=_playerManager.CurrentGold;
            _goldDisplay.text=LedgerSurface.Wallet(_quotedWallet,GetComponentInParent<Canvas>());
            _clear.interactable=_quantities.Count>0;
            if(_quantities.Count>0) _shopManager.TryQuoteSellSlots(_shopId,_quantities,_inventoryManager,out _quote);
            var selectedByItem=new Dictionary<string,int>();
            if(_quote!=null)foreach(var line in _quote.Lines)
                selectedByItem[line.ItemId]=(selectedByItem.TryGetValue(line.ItemId,out int count)?count:0)+line.Amount;
            foreach(var row in _rows)
                row.SetState(_quantities.TryGetValue(row.Index,out int quantity)?quantity:0,
                    _inventoryManager.GetAmount(row.ItemId)-(selectedByItem.TryGetValue(row.ItemId,out int selected)?selected:0));
            bool walletFull=_quote!=null && (long)_quotedWallet+_quote.TotalGold>int.MaxValue;
            _confirm.interactable=_quote!=null && !walletFull;
            if(_salePage!=null && Screen.width<800)
                LayoutSalePage(false,1f/Mathf.Max(.01f,GetComponentInParent<Canvas>().rootCanvas.scaleFactor));
            if (_quote==null)
            {
                _linePayouts.text="";
                _detailsText.text=_rows.Count==0?T("A mochila está vazia.","Your backpack is empty."):
                    _quantities.Count==0?T("Escolha quanto vender de cada pilha.","Choose how much to sell from each stack."):
                    T("Essa seleção não pode ser vendida.","This selection cannot be sold.");
                _summary.text=T("Ouro a receber","Gold to receive");_summaryValues.text=LedgerSurface.Coins(0);
                return;
            }
            var receipt=new StringBuilder();var payouts=new StringBuilder();
            int detailSize=Mathf.RoundToInt(11f/Mathf.Max(.01f,GetComponentInParent<Canvas>().rootCanvas.scaleFactor));
            foreach(var line in _quote.Lines)
            {
                var row=_rows.Find(r=>r.Index==line.SlotIndex);
                receipt.Append("<b>").Append(row.ItemName).Append(" ×").Append(line.Amount).Append("</b>").AppendLine()
                    .Append("<size=").Append(detailSize).Append(">").Append(T("Espaço ","Slot ")).Append(line.SlotIndex+1)
                    .Append(line.LimitedAmount>0?T(" · revenda limitada"," · capped resale"):"").Append("</size>").AppendLine().AppendLine();
                payouts.Append("<b>").Append(LedgerSurface.Coins(line.PaidGold)).Append("</b>").AppendLine().AppendLine().AppendLine();
            }
            _detailsText.text=receipt.ToString().TrimEnd();_linePayouts.text=payouts.ToString().TrimEnd();
            _summary.text=T("Ouro a receber","Gold to receive")+"\n"+T("Saldo após a venda","Gold after sale");
            _summaryValues.text=LedgerSurface.Coins(_quote.TotalGold)+"\n"+(walletFull?T("Carteira cheia","Wallet full"):LedgerSurface.Coins(_quotedWallet+_quote.TotalGold));
        }

        private void Confirm()
        {
            if(_quote==null || !_confirm.interactable || _isSelling) return;
            int gold=_quote.TotalGold;
            _isSelling=true;
            bool sold;
            try { sold=_shopManager.TryConfirmSellSlots(_quote,_inventoryManager,_playerManager,_quotedWallet); }
            finally { _isSelling=false; }
            ResetSelection(sold ? T("Venda concluída. Recebeu ","Sale complete. Received ")+gold+"g." :
                T("A cotação mudou. Revise as pilhas.","The quote has changed. Review the stacks."));
        }

        private void Invalidate()
        {
            if (_isSelling || _shop==null || !isActiveAndEnabled) return;
            ResetSelection(_quantities.Count>0?T("A cotação mudou. Revise as pilhas.","The quote has changed. Review the stacks."):"");
        }
        private void OnInventoryChanged(InventoryChangedEvent _) => Invalidate();
        private void OnGoldChanged(GoldChangedEvent _) => Invalidate();
        private void OnSkillsChanged(SkillTreeRespecCompletedEvent _) => Invalidate();
        private void OnStatsChanged(SkillDerivedStatsChangedEvent _) => Invalidate();
        private void OnNodePurchased(SkillNodePurchasedEvent _) => Invalidate();
    }
}
