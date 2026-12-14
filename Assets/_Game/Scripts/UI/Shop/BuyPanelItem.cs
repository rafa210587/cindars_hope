using CindarsHope.Localization;
using System;
using CindarsHope.Inventory.Data;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace CindarsHope.UI.Shop
{
    [DisallowMultipleComponent]
    public sealed class BuyPanelItem : MonoBehaviour, IPointerEnterHandler, ISelectHandler
    {
        [SerializeField] private Text _itemNameText;
        [SerializeField] private Text _priceText;
        [SerializeField] private Text _stockText;
        [SerializeField] private Button _buyButton;
        [SerializeField] private InputField _amountInput;

        private ItemDataSO _itemData;
        private int _currentStock;
        private int _unitPrice;
        private bool _finiteStock;
        private Action<ItemDataSO, int, int> _onFocused;

        public string ItemId => _itemData?.Id;
        private Button _inspect;
        private Image _itemIcon,_selectionEdge;
        private int _lotSize=1;
        public void Initialize(ItemDataSO item,int stock,int price,Action<ItemDataSO,int,int> focus,Action<ItemDataSO,int,int> inspect,bool finite,int lotSize=1)
        {
            _lotSize=lotSize;
            _itemData=item; _unitPrice=price; _currentStock=stock; _finiteStock=finite; _onFocused=focus;
            // Old scene templates contain per-row order controls. The order form is now shared by the selected offer.
            if (_buyButton!=null) Destroy(_buyButton.gameObject);
            if (_amountInput!=null) Destroy(_amountInput.gameObject);
            _inspect=GetComponent<Button>() ?? gameObject.AddComponent<Button>();
            _inspect.targetGraphic=GetComponent<Image>();
            LedgerSurface.Border((Image)_inspect.targetGraphic,new Color32(83,99,77,255));
            _selectionEdge=ShopPanelLayoutUtility.MakePlate(transform,"Selected",new Color32(212,183,115,255));
            ShopPanelLayoutUtility.Place(_selectionEdge.rectTransform,0,0,0,1);
            _selectionEdge.rectTransform.offsetMax=new Vector2(3,0);
            _inspect.onClick.AddListener(()=>inspect(_itemData,_unitPrice,_currentStock));
            var image=new GameObject("ItemIcon",typeof(RectTransform),typeof(Image));
            image.transform.SetParent(transform,false);
            _itemIcon=image.GetComponent<Image>();
            _itemIcon.preserveAspect=true;
            _itemIcon.raycastTarget=false;
            _itemIcon.sprite=InventoryItemPresentation.Icon(item);
            _itemIcon.enabled=_itemIcon.sprite!=null;
            UpdatePriceDisplay();
            UpdateStockDisplay();
            SetSelection(false,false);
        }

        internal void LayoutCard(float unit)
        {
            void Position(Text label,float x1,float y1,float x2,float y2,int size)
            {
                if (label==null) return;
                ShopPanelLayoutUtility.Place(label.rectTransform,x1,y1,x2,y2);
                label.font=CindarsHope.Core.VaalaraType.Body;
                label.fontSize=Mathf.RoundToInt(size*unit);
                label.color=new Color32(219,223,200,255);
                label.alignment=TextAnchor.MiddleLeft;
            }
            ShopPanelLayoutUtility.Place(_itemIcon.rectTransform,.025f,.17f,.21f,.83f);
            Position(_itemNameText,.245f,.43f,.98f,.96f,15);
            Position(_priceText,.245f,.06f,.98f,.45f,13);
            Position(_stockText,.028f,.01f,.23f,.29f,10);
            _itemNameText.fontStyle=FontStyle.Bold;
            _itemNameText.resizeTextForBestFit=true;
            _itemNameText.resizeTextMinSize=Mathf.RoundToInt(10*unit);
            _itemNameText.resizeTextMaxSize=Mathf.RoundToInt(14*unit);
            if(_priceText!=null)_priceText.color=new Color32(216,194,142,255);
        }

        public void SetSelection(bool selected,bool pinned)
        {
            if (_itemNameText == null) return;
            var plate=GetComponent<Image>();
            if (plate != null) plate.color=selected ? new Color32(59,61,41,255) : new Color32(30,48,37,255);
            if (_selectionEdge!=null) _selectionEdge.enabled=selected;
            _itemNameText.text = (pinned ? "◆ " : "") + ItemDisplayNameFormatter.GetFullName(_itemData);
            _itemNameText.color = pinned ? new Color(1f,.84f,.49f) : new Color(.95f,.91f,.78f);
        }

        public void SelectForNavigation()
        {
            var control = _inspect;
            if (control != null && EventSystem.current != null) control.Select();
            Focus();
        }

        public void OnPointerEnter(PointerEventData eventData)
        {
            Focus();
        }

        public void OnSelect(BaseEventData eventData)
        {
            Focus();
        }

        public void Focus()
        {
            _onFocused?.Invoke(_itemData, _unitPrice, _currentStock);
        }

        public void SetStock(int stock)
        {
            _currentStock = stock;
            UpdateStockDisplay();
        }

        private void UpdatePriceDisplay()
        {
            if (_priceText != null)
            {
                _priceText.text = LedgerSurface.Coins(_unitPrice);
            }
        }

        private void UpdateStockDisplay()
        {
            if (_stockText != null)
            {
                _stockText.text = _lotSize>1?"×"+_lotSize:"";
            }

        }
    }
}
