using CindarsHope.Localization;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Equipment;
using CindarsHope.Foundation;
using CindarsHope.Player.Progression;
using CindarsHope.UI.Equipment;
using System.Globalization;
using System.Text;
using System;
using System.Collections.Generic;
using CindarsHope.Core.Data;
using CindarsHope.Economy;
using CindarsHope.Inventory;
using CindarsHope.Inventory.Data;
using CindarsHope.Player;
using UnityEngine;
using UnityEngine.UI;

namespace CindarsHope.UI.Shop
{
    // arch: quebra do par mutuo NPC|UI (2026-07-15) — implementa CindarsHope.NPC.INpcBuyPanel para
    // que NpcShopController/NpcShopTransactionFacade consumam via porta, sem nomear este tipo
    // concreto.
    [DisallowMultipleComponent]
    public partial class BuyPanel : MonoBehaviour, CindarsHope.NPC.INpcBuyPanel, CindarsHope.NPC.IMarketTab
    {
        [SerializeField] private CanvasGroup _canvasGroup;
        [SerializeField] private Transform _itemsContainer;
        [SerializeField] private BuyPanelItem _itemPrefab;
        [SerializeField] private Text _goldDisplay;
        [SerializeField] private Text _feedbackText;
        [SerializeField] private Text _detailsText;
        [SerializeField] private Button _backButton;

        private ShopManager _shopManager;
        private PlayerManager _playerManager;
        private InventoryManager _inventoryManager;
        private ItemDatabaseSO _itemDatabase;
        private CindarsHope.Foundation.IModalRuntime _modalManager;
        private string _shopId;
        private ItemDataSO _selectedItem;
        private string _purchaseSelection;
        private int _selectedPrice;
        private ItemDataSO _pinnedItem;
        private int _selectedStock;
        private int _comparisonSlotIndex;
        private readonly List<EquipmentSlot> _compatibleSlots = new List<EquipmentSlot>();
        private static readonly EquipmentSlot[] SlotOrder =
        {
            EquipmentSlot.RightHand,EquipmentSlot.LeftHand,EquipmentSlot.Chest,EquipmentSlot.Head,
            EquipmentSlot.Legs,EquipmentSlot.Boots,EquipmentSlot.Ring1,EquipmentSlot.Ring2,EquipmentSlot.Accessory
        };
        private bool _selectionLocked;
        private ShopDataSO _shownShop;
        private int _armoryPage,_pageCount;
        private ScrollRect _detailScroll;
        private Text _heading;
        private readonly List<BuyPanelItem> _displayedItems = new List<BuyPanelItem>();

        private Action _switchTab;
        public void BindTabSwitch(Action switchTab) => _switchTab=switchTab;
        public event Action OnBackPressed;

        private void OnEnable()
        {
            if (_backButton != null)
            {
                _backButton.onClick.AddListener(OnBackClicked);
            }
        }

        private void OnDisable()
        {
            if (_backButton != null)
            {
                _backButton.onClick.RemoveAllListeners();
            }

            ClearItems();
        }

        public void Initialize(ShopManager shopManager, PlayerManager playerManager, InventoryManager inventoryManager, ItemDatabaseSO itemDatabase, CindarsHope.Foundation.IModalRuntime modalManager)
        {
            _shopManager = shopManager;
            _playerManager = playerManager;
            _inventoryManager = inventoryManager;
            _itemDatabase = itemDatabase;
            _modalManager = modalManager;
            _detailsText = ShopPanelLayoutUtility.EnsureResponsiveLayout(transform as RectTransform, _itemsContainer, _detailsText);
            PrepareDetailScroll();
            ShopPanelLayoutUtility.ConfigureFeedback(_feedbackText);
            HideVisualOnly();
        }

        public bool IsInitializedWith(ShopManager shopManager, PlayerManager playerManager, InventoryManager inventoryManager, ItemDatabaseSO itemDatabase, CindarsHope.Foundation.IModalRuntime modalManager)
        {
            return _shopManager == shopManager
                && _playerManager == playerManager
                && _inventoryManager == inventoryManager
                && _itemDatabase == itemDatabase
                && _modalManager == modalManager;
        }

        public void Show(string shopId)
        {
            if (_shopManager == null)
            {
                Debug.LogError($"{GetDiagnosticContext()} cannot show shopId '{shopId}': field '_shopManager' is null.", this);
                return;
            }

            if (!_shopManager.TryGetSession(shopId, out var session))
            {
                Debug.LogError($"{GetDiagnosticContext()} cannot show shopId '{shopId}': no initialized ShopSession exists. IsInitialized={_shopManager.IsInitialized}. {_shopManager.GetDiagnosticSummary()}", this);
                return;
            }

            if (_modalManager != null && !_modalManager.PushModal(CindarsHope.Foundation.ModalType.Buy))
            {
                Debug.LogWarning("BuyPanel rejected because another interactive modal is active.", this);
                return;
            }

            _shopId = shopId;
            _armoryPage=0;
            if(_marketPage!=null)_marketPage.verticalNormalizedPosition=1;
            ClearItems();
            PopulateItems(session);
            SetPanelVisible(true);
            _shownShop = session.ShopData;
            StyleStore(_shownShop);
            Canvas.ForceUpdateCanvases();
            SetFeedback(string.Empty);
            if (_displayedItems.Count > 0)
            {
                _displayedItems[0].SelectForNavigation();
            }
            else
            {
                SetDetails("Selecione um item para ver detalhes.");
            }

            UpdateGoldDisplay();
        }

        public void Hide()
        {
            HideVisualOnly();
            _modalManager?.TryPopIfCurrent(CindarsHope.Foundation.ModalType.Buy);
        }

        public void HideVisualOnly()
        {
            _switchTab=null;
            SetPanelVisible(false);
            ClearItems();
        }

        private void PopulateItems(ShopSession session)
        {
            if (_itemPrefab == null || _itemsContainer == null)
            {
                Debug.LogWarning("BuyPanel: ItemPrefab or ItemsContainer not assigned");
                SetFeedback("Erro ao carregar itens.");
                return;
            }

            if (session.ShopData.Items == null || session.ShopData.Items.Length == 0)
            {
                Debug.LogWarning($"BuyPanel: Shop '{session.ShopData.Id}' has no items configured");
                SetFeedback("Sem itens disponiveis.");
                return;
            }

            var visibleArms=new List<ShopItemEntry>();
            var supplies=new List<ShopItemEntry>();
            foreach(var entry in session.ShopData.Items)
            {
                if(!ShopManager.IsOfferAvailable(entry,_inventoryManager))continue;
                if(!entry.ArmoryOffer) supplies.Add(entry);
                else if(session.GetItemStock(entry.ItemId)>0)visibleArms.Add(entry);
            }
            _pageCount=(visibleArms.Count+3)/4;
            _armoryPage=_pageCount>0?_armoryPage%_pageCount:0;
            var visible=new List<ShopItemEntry>();
            for(int i=_armoryPage*4;i<Mathf.Min(visibleArms.Count,(_armoryPage+1)*4);i++) visible.Add(visibleArms[i]);
            visible.AddRange(supplies);
            foreach (var entry in visible)
            {
                if (entry == null || string.IsNullOrWhiteSpace(entry.ItemId))
                {
                    continue;
                }

                if (!_itemDatabase.TryGetById(entry.ItemId, out var itemData) || itemData == null)
                {
                    Debug.LogWarning($"BuyPanel: Item '{entry.ItemId}' not found in database for shop '{session.ShopData.Id}'");
                    continue;
                }

                var unitPrice = ShopManager.CalculateBuyPrice(itemData, entry, session.ShopData);
                var item = Instantiate(_itemPrefab, _itemsContainer);
                item.gameObject.SetActive(true);
                item.Initialize(itemData, session.GetItemStock(entry.ItemId), unitPrice, PreviewFocusedOffer, InspectItem,entry.IsFiniteStock,entry.LotSize);
                _displayedItems.Add(item);
            }

            if (_displayedItems.Count == 0)
            {
                Debug.LogWarning($"BuyPanel: No valid items found for shop '{session.ShopData.Id}'. Check ShopDataSO.Items and ItemDatabaseSO.");
                SetFeedback("Sem itens disponiveis para compra.");
            }
        }

        private void NextArmoryPage()
        {
            if(_pageCount<2 || !_shopManager.TryGetSession(_shopId,out var session))return;
            _armoryPage=(_armoryPage+1)%_pageCount;
            RebuildOffers(session);
        }

        private void RebuildOffers(ShopSession session)
        {
            var pinned=_pinnedItem;
            ClearItems();
            _pinnedItem=pinned;
            PopulateItems(session);
            BuildStorefront(session.ShopData);
            if(_displayedItems.Count>0)_displayedItems[0].SelectForNavigation();
        }

        private void OnItemBuyClicked(string itemId, int amount)
        {
            if (!_shopManager.TryGetSession(_shopId, out var current) || !_itemDatabase.TryGetById(itemId,out var offer)) return;
            if (_purchaseSelection != itemId || _selectedItem != offer)
            {
                int price = ShopManager.CalculateBuyPrice(offer,current.ShopData.GetEntry(itemId),current.ShopData);
                InspectItem(offer,price,current.GetItemStock(itemId));
                SetFeedback(T("Confira o total e pressione Comprar para confirmar.","Check the total, then press Buy to confirm."));
                return;
            }
            if (amount <= 0)
            {
                SetFeedback(T("Informe uma quantidade válida.","Enter a valid quantity."));
                return;
            }
            var result = _shopManager.TryBuyItem(_shopId, itemId, amount, _playerManager, _inventoryManager);
            SetFeedback(result.Message);
            if (!result.Success)
            {
                return;
            }

            UpdateGoldDisplay();
            if(current.ShopData.GetEntry(itemId)?.ArmoryOffer==true){RebuildOffers(current);return;}
            RefreshItemStock();
            if (_selectedItem != null && _shopManager.TryGetSession(_shopId, out var session))
                ShowItemDetails(_selectedItem, _selectedPrice, session.GetItemStock(_selectedItem.Id));
        }

        private void SetFeedback(string message)
        {
            if (_feedbackText != null)
            {
                _feedbackText.text = LocalizationService.Display(message ?? string.Empty);
            }
        }

        private static string T(string portuguese,string english) => LocalizationService.Text(portuguese,english);

        private void PreviewFocusedOffer(ItemDataSO item,int price,int stock)
        {
            if (_selectionLocked && _pinnedItem == null && _selectedItem != item) return;
            if (_pinnedItem != null && _selectedItem != null && _selectedItem != _pinnedItem &&
                !EquipmentSlotRules.TryComparisonSlot(_pinnedItem,item,EquipmentSlot.None,out _)) return;
            ShowItemDetails(item,price,stock);
        }

        private void InspectItem(ItemDataSO item,int price,int stock)
        {
            _purchaseSelection = item.Id;
            _selectionLocked = true;
            SetFeedback(string.Empty);
            ShowItemDetails(item,price,stock);
        }

        private void ToggleReference()
        {
            if (_selectedItem == null || (_pinnedItem == null && !_selectedItem.IsEquippable)) return;
            _pinnedItem = _pinnedItem == null ? _selectedItem : null;
            _comparisonSlotIndex=0;
            _selectionLocked = true;
            if (_shopManager.TryGetSession(_shopId,out var session))
                ShowItemDetails(_selectedItem,_selectedPrice,session.GetItemStock(_selectedItem.Id));
        }

        private void ShowItemDetails(ItemDataSO itemData,int unitPrice,int stock)
        {
            if (_selectedItem!=itemData)
            {
                _comparisonSlotIndex=0;
                _orderQuantity?.SetTextWithoutNotify("1");
            }
            _selectedItem = itemData;
            _selectedPrice = unitPrice;
            _selectedStock = stock;
            if (itemData == null) return;
            var text = new StringBuilder();
            foreach (var row in _displayedItems) row.SetSelection(row.ItemId == itemData.Id,_pinnedItem != null && _pinnedItem.Id == row.ItemId);
            UpdateQuote(itemData,stock);
            UpdateReferenceButton(itemData);
            _compatibleSlots.Clear();
            _statScroll.gameObject.SetActive(false);
            _detailScroll.gameObject.SetActive(true);
            if (itemData.IsEquippable)
                AppendComparison(text,itemData);
            else
            {
                ShowPair(null,itemData,false);
                text.Append(T("Preço por unidade","Unit price")).Append("  ").Append(unitPrice).Append("g  ·  ")
                    .Append(T("Estoque ","Stock ")).Append(stock).AppendLine();
            }
            text.AppendLine().Append(T("Categoria: ","Category: ")).Append(LocalizationService.Display(itemData.Category.ToString()));
            text.Append(T("  ·  Valor base: ","  ·  Base value: ")).Append(itemData.BaseValue).Append("g");
            if (!string.IsNullOrWhiteSpace(itemData.Description))
                text.AppendLine().Append(LocalizationService.Display(itemData.Description));
            var display = _detailsText != null ? _detailsText : _feedbackText;
            if (display != null) display.text = text.ToString();
            if (_detailScroll != null) _detailScroll.verticalNormalizedPosition = 1f;
        }

        private void AppendComparison(StringBuilder text,ItemDataSO item)
        {
            var gear = EquipmentManager.Instance;
            // The reference item itself always shows what equipping it would change.
            ItemDataSO baseline = _pinnedItem == item ? null : _pinnedItem;
            string baselineId = baseline?.Id;
            EquipmentSlot slot = EquipmentSlot.None;
            if (baseline != null)
            {
                if (!EquipmentSlotRules.TryComparisonSlot(baseline,item,EquipmentSlot.None,out slot))
                {
                    ShowPair(baseline,item,true);
                    text.Append(T("Escolha uma peça com a mesma função e encaixe.",
                        "Choose an item with the same role and a shared equipment slot."));
                    return;
                }
            }
            else
            {
                if (gear != null && _inventoryManager != null)
                    foreach (var candidateSlot in SlotOrder)
                    {
                        string heldId=ItemInstanceIdUtility.GetItemId(gear.GetEquippedItem(candidateSlot));
                        if (!_inventoryManager.TryGetItemData(heldId,out var worn)
                            || !EquipmentSlotRules.TryComparisonSlot(worn,item,candidateSlot,out var shared) || shared!=candidateSlot) continue;
                        _compatibleSlots.Add(candidateSlot);
                    }
                if (_compatibleSlots.Count>0)
                {
                    slot=_compatibleSlots[_comparisonSlotIndex % _compatibleSlots.Count];
                    _inventoryManager.TryGetItemData(ItemInstanceIdUtility.GetItemId(gear.GetEquippedItem(slot)),out baseline);
                }
                if (baseline == null) slot = EquipmentSlotRules.ResolveEquipmentSlot(item);
            }
            ShowPair(baseline,item,baselineId != null,slot);
            if (baseline == null && gear != null && !string.IsNullOrEmpty(gear.GetEquippedItem(slot)))
            {
                text.Append(T("Nenhuma peça equipada com a mesma função e encaixe.","No equipped item shares this role and slot."));
                return;
            }
            if (gear == null || !gear.CanReplace(slot,item.Id))
            {
                text.Append(T("Equipamento indisponível neste encaixe.", "This item cannot currently be equipped in that slot."));
                return;
            }
            var bootstrap = GameBootstrap.Instance;
            var rows = CharacterSwapProjection.Build(slot,item.Id,item,gear,_inventoryManager,bootstrap?.WeaponDatabase,
                bootstrap?.PlayerProgressionManager as PlayerProgressionManager,baselineInstanceId:baselineId,baseline:baseline,
                purchasePreview:baselineId==null ? EquipmentPurchasePreview.OfferAgainstEquipped : EquipmentPurchasePreview.OfferAgainstOffer);
            var culture = LocalizationService.IsEnglish ? CultureInfo.InvariantCulture : CultureInfo.GetCultureInfo("pt-BR");
            ShowComparisonTable(rows,culture);
            if (!_statScroll.gameObject.activeSelf) text.AppendLine(T("Sem mudança nos atributos.","No attribute changes."));
        }

        private void StyleStore(ShopDataSO shop)
        {
            BuildStorefront(shop);
        }

        private void PrepareDetailScroll()
        {
            if (_detailsText == null || _detailScroll != null) return;
            var content = _detailsText.rectTransform;
            var viewport = new GameObject("BuyComparisonScroll",typeof(RectTransform),typeof(Image),typeof(RectMask2D),typeof(ScrollRect));
            var rect = (RectTransform)viewport.transform;
            rect.SetParent(content.parent,false);
            rect.anchorMin = content.anchorMin;
            rect.anchorMax = content.anchorMax;
            rect.pivot = content.pivot;
            rect.sizeDelta = content.sizeDelta;
            rect.anchoredPosition = content.anchoredPosition;
            viewport.GetComponent<Image>().color = new Color(.09f,.15f,.12f,.85f);
            content.SetParent(rect,false);
            content.anchorMin = new Vector2(0,1);
            content.anchorMax = Vector2.one;
            content.pivot = new Vector2(.5f,1);
            content.anchoredPosition = Vector2.zero;
            content.sizeDelta = new Vector2(-12,0);
            _detailsText.alignment = TextAnchor.UpperLeft;
            _detailsText.horizontalOverflow = HorizontalWrapMode.Wrap;
            _detailsText.verticalOverflow = VerticalWrapMode.Overflow;
            var fit = content.GetComponent<ContentSizeFitter>() ?? content.gameObject.AddComponent<ContentSizeFitter>();
            fit.verticalFit = ContentSizeFitter.FitMode.PreferredSize;
            _detailScroll = viewport.GetComponent<ScrollRect>();
            _detailScroll.viewport = rect;
            _detailScroll.content = content;
            _detailScroll.horizontal = false;
            _detailScroll.movementType = ScrollRect.MovementType.Clamped;
            _detailScroll.scrollSensitivity = 24;
        }

        private void SetDetails(string message)
        {
            var display = _detailsText != null ? _detailsText : _feedbackText;
            if (display != null)
            {
                display.text = LocalizationService.Display(message ?? string.Empty);
            }
        }

        private void UpdateGoldDisplay()
        {
            if (_goldDisplay != null && _playerManager != null)
            {
                _goldDisplay.text = LedgerSurface.Wallet(_playerManager.CurrentGold,GetComponentInParent<Canvas>());
            }
        }

        private void RefreshItemStock()
        {
            if (!_shopManager.TryGetSession(_shopId, out var session))
            {
                return;
            }

            foreach (var item in _displayedItems)
            {
                if (item != null && !string.IsNullOrWhiteSpace(item.ItemId))
                {
                    item.SetStock(session.GetItemStock(item.ItemId));
                }
            }
        }

        private void ClearItems()
        {
            _pinnedItem = null;
            _selectedItem = null;
            _purchaseSelection = null;
            _selectionLocked = false;
            foreach (var item in _displayedItems)
            {
                if (item != null)
                {
                    item.gameObject.SetActive(false);
                    Destroy(item.gameObject);
                }
            }

            _displayedItems.Clear();
        }

        private void SetPanelVisible(bool visible)
        {
            if (_canvasGroup != null)
            {
                _canvasGroup.alpha = visible ? 1f : 0f;
                _canvasGroup.interactable = visible;
                _canvasGroup.blocksRaycasts = visible;
            }

            gameObject.SetActive(visible);
        }

        private void OnBackClicked()
        {
            Hide();
            OnBackPressed?.Invoke();
        }

        private string GetDiagnosticContext()
        {
            return $"Scene '{gameObject.scene.path}' GameObject '{gameObject.name}' component '{nameof(BuyPanel)}'";
        }
    }
}
