using System;
using CindarsHope.Inventory;
using CindarsHope.Inventory.Data;
using CindarsHope.Localization;
using UnityEngine;
using UnityEngine.UI;

namespace CindarsHope.UI.Shop
{
    [DisallowMultipleComponent]
    public sealed class SellPanelItem : MonoBehaviour
    {
        [SerializeField] private Text _itemNameText;
        [SerializeField] private Text _priceText;
        [SerializeField] private Text _amountText;
        [SerializeField] private Button _sellButton;
        [SerializeField] private InputField _amountInput;
        private Button _minusButton,_allButton;
        private Text _allLabel,_position;
        private Text _plusLabel, _minusLabel;
        private Image _plate;
        private int _eligible, _inStack;
        private Action<int,int> _changed;
        private string _protectedReason;
        internal int Index { get; private set; }
        internal string ItemId {get; private set;}
        internal string ItemName { get; private set; }
        internal bool CanChoose => _eligible>0;
        internal void FocusQuantity() => _sellButton.Select();
        private readonly Image[] _edges=new Image[4];
        private static string T(string pt,string en) => LocalizationService.Text(pt,en);

        public void Bind(InventorySlot slot,ItemDataSO item,int eligible,string reason,Action<int,int> changed,int? firstPrice=null)
        {
            Index=slot.SlotIndex;ItemId=slot.ItemId;
            ItemName=ItemDisplayNameFormatter.GetFullName(item);
            _inStack=slot.Amount;
            _eligible=eligible;
            _protectedReason=reason;
            _changed=changed;
            _plate=GetComponent<Image>();
            LedgerSurface.Border(_plate,new Color32(107,111,80,255));
            _edges[0]=transform.Find("TopRule").GetComponent<Image>();
            _edges[1]=transform.Find("BottomRule").GetComponent<Image>();
            _edges[2]=transform.Find("LeftRule").GetComponent<Image>();
            _edges[3]=transform.Find("RightRule").GetComponent<Image>();
            var icon=ShopPanelLayoutUtility.MakePlate(transform,"ItemIcon",Color.white);
            icon.sprite=InventoryItemPresentation.Icon(item);
            icon.preserveAspect=true;
            icon.enabled=icon.sprite!=null;
            ShopPanelLayoutUtility.Place(icon.rectTransform,.018f,.33f,.068f,.72f);
            _position=ShopPanelLayoutUtility.MakeLabel(transform,"StackPosition",11,SellPanel.Cream);
            _position.text=T("Espaço ","Slot ")+(Index+1)+" · ×"+slot.Amount;
            ShopPanelLayoutUtility.Place(_position.rectTransform,.082f,.73f,.63f,.97f);
            ShopPanelLayoutUtility.Place(_itemNameText.rectTransform,.082f,.48f,.63f,.76f);
            _itemNameText.fontStyle=FontStyle.Bold;
            _itemNameText.text=ItemName;
            _itemNameText.color=SellPanel.Cream;
            _itemNameText.alignment=TextAnchor.MiddleLeft;
            ShopPanelLayoutUtility.Place(_amountText.rectTransform,.082f,.045f,.666f,.265f);
            _amountText.alignment=TextAnchor.MiddleLeft;
            _amountText.color=SellPanel.Wheat;
            _priceText.gameObject.SetActive(firstPrice.HasValue);
            _priceText.text=LedgerSurface.Coins(firstPrice??0)+T(" pela primeira unidade"," for the first unit");
            _priceText.font=CindarsHope.Core.VaalaraType.Body;
            _priceText.color=SellPanel.Cream;_priceText.alignment=TextAnchor.MiddleLeft;
            ShopPanelLayoutUtility.Place(_priceText.rectTransform,.082f,.253f,.65f,.49f);

            var minusPlate=ShopPanelLayoutUtility.MakePlate(transform,"Decrease",Color.white);
            minusPlate.raycastTarget=true;
            _minusButton=minusPlate.gameObject.AddComponent<Button>();
            _minusButton.targetGraphic=minusPlate;
            _minusLabel=ShopPanelLayoutUtility.MakeLabel(minusPlate.transform,"Label",19,SellPanel.Cream);
            _plusLabel=_sellButton.GetComponentInChildren<Text>(true);
            _minusLabel.text="−";
            _plusLabel.text="+";
            _minusLabel.alignment=_plusLabel.alignment=TextAnchor.MiddleCenter;
            ShopPanelLayoutUtility.Place(_minusLabel.rectTransform,0,0,1,1);
            ShopPanelLayoutUtility.Place(_plusLabel.rectTransform,0,0,1,1);
            _allButton=ShopPanelLayoutUtility.Control(transform,"All",new Color(.16f,.24f,.19f),SellPanel.Cream,out _allLabel,()=>SetAmount(_eligible));
            _allLabel.text=T("Tudo","All");
            ShopPanelLayoutUtility.Place(minusPlate.rectTransform,.585f,.25f,.66f,.74f);
            ShopPanelLayoutUtility.Place((RectTransform)_amountInput.transform,.665f,.25f,.76f,.74f);
            ShopPanelLayoutUtility.Place((RectTransform)_sellButton.transform,.765f,.25f,.84f,.74f);
            ShopPanelLayoutUtility.Place((RectTransform)_allButton.transform,.845f,.25f,.985f,.74f);
            minusPlate.color=_sellButton.targetGraphic.color=new Color(.19f,.28f,.21f);
            _plusLabel.color=_amountInput.textComponent.color=SellPanel.Cream;
            _amountInput.targetGraphic.color=new Color(.12f,.20f,.15f);
            _amountInput.contentType=InputField.ContentType.IntegerNumber;
            _amountInput.textComponent.alignment=TextAnchor.MiddleCenter;
            _amountInput.onEndEdit.AddListener(FinishEditing);
            _amountInput.onValueChanged.AddListener(EditAmount);
            _minusButton.onClick.AddListener(()=>SetAmount(CurrentAmount()-1));
            _sellButton.onClick.AddListener(()=>SetAmount(CurrentAmount()+1));
            SetState(0);
        }

        private int CurrentAmount() => int.TryParse(_amountInput.text,out var value) ? Mathf.Clamp(value,0,_eligible) : 0;
        private void FinishEditing(string _) => _amountInput.SetTextWithoutNotify(CurrentAmount().ToString());
        private void EditAmount(string input)
        {
            int value=CurrentAmount();
            if (!string.IsNullOrEmpty(input)) _amountInput.SetTextWithoutNotify(value.ToString());
            _changed(Index,value);
        }

        private void SetAmount(int value)
        {
            value=Mathf.Clamp(value,0,_eligible);
            _amountInput.SetTextWithoutNotify(value.ToString());
            _changed(Index,value);
        }

        internal void SetState(int chosen,int bagRemaining=-1)
        {
            if (!_amountInput.isFocused || _amountInput.text.Length>0) _amountInput.SetTextWithoutNotify(chosen.ToString());
            _amountInput.interactable=_eligible>0;
            _minusButton.interactable=chosen>0;
            _sellButton.interactable=_allButton.interactable=chosen<_eligible;
            var border=chosen>0?new Color32(220,195,128,255):new Color32(107,111,80,255);
            foreach(var edge in _edges)edge.color=border;
            _edges[2].rectTransform.sizeDelta=new Vector2(chosen>0?3:1,0);
            _plate.color=chosen>0?new Color32(48,59,43,255):new Color32(36,52,43,255);
            _amountText.text=_eligible==0?_protectedReason:
                T("Fica na pilha ","Left in stack ")+(_inStack-chosen)+(bagRemaining>=0?T(" · na mochila "," · in backpack ")+bagRemaining:"");
            if (_eligible>0 && _eligible<_inStack)
                _amountText.text+="  ·  "+T("Retido ","Held ")+(_inStack-_eligible);
        }

        internal void SetPhysicalSize(float unit)
        {
            int S(int n)=>Mathf.RoundToInt(n*unit);
            ((RectTransform)transform).SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,S(91));
            _itemNameText.fontSize=S(16);
            _position.fontSize=S(11);_priceText.fontSize=S(12);
            _amountText.fontSize=S(11);
            _minusLabel.fontSize=_plusLabel.fontSize=S(19);
            _amountInput.textComponent.fontSize=S(16);
            _allLabel.fontSize=S(13);
        }
    }
}
