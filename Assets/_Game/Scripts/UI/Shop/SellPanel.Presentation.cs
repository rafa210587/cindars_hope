using System;
using CindarsHope.Economy;
using CindarsHope.NPC;
using UnityEngine;
using UnityEngine.UI;

namespace CindarsHope.UI.Shop
{
    public sealed partial class SellPanel
    {
        internal static readonly Color Cream=new Color(.96f,.93f,.82f);
        internal static readonly Color Wheat=new Color(.94f,.78f,.49f);
        internal static readonly Color Ink=new Color32(29,42,35,255);
        private LedgerMasthead _header;
        private Image _banner,_portrait,_receiptSurface,_coin;
        private Text _merchant,_caption,_stockHeading,_receiptHeading,_confirmLabel,_summary;
        private Button _confirm,_clear;
        private Text _clearLabel,_linePayouts,_summaryValues;
        private ScrollRect _receiptScroll,_listScroll;
        private Vector2 _lastSize;
        private ScrollRect _salePage;
        private RectTransform _saleFields;
        private Scrollbar _saleBar,_stockBar;

        private void EnsureView()
        {
            if(_confirm!=null) return;
            _header=new LedgerMasthead((RectTransform)transform,1010,"Mercado","Market","CINDAR’S HOPE","CINDAR’S HOPE",Back);
            _header.AddBackdrop();
            _banner=ShopPanelLayoutUtility.MakePlate(transform,"MerchantBackdrop",Color.white);
            _receiptSurface=LedgerSurface.Document(transform,"SaleDocument",new Color32(25,40,30,255),new Color32(137,120,73,255),new Color32(186,157,96,255),3);
            _receiptSurface.rectTransform.SetAsFirstSibling();
            _portrait=ShopPanelLayoutUtility.MakePlate(transform,"MerchantPortrait",Color.white);
            _portrait.preserveAspect=true;
            _coin=ShopPanelLayoutUtility.MakePlate(transform,"WalletCoin",Color.white);
            _coin.sprite=LedgerSurface.Illustration("coin"); _coin.preserveAspect=true;
            LedgerSurface.Border(_portrait,new Color32(195,164,107,255));
            LedgerSurface.Border(_banner,new Color32(135,121,88,255));
            _caption=ShopPanelLayoutUtility.MakeLabel(transform,"MarketCaption",14,Wheat);
            _merchant=ShopPanelLayoutUtility.MakeLabel(transform,"Merchant",25,Cream);_merchant.font=CindarsHope.Core.VaalaraType.Heading;
            _merchant.fontStyle=FontStyle.Bold;
            _stockHeading=ShopPanelLayoutUtility.MakeLabel(transform,"BackpackHeading",16,Wheat);_stockHeading.font=CindarsHope.Core.VaalaraType.Heading;
            _receiptHeading=ShopPanelLayoutUtility.MakeLabel(transform,"SaleHeading",16,Wheat);_receiptHeading.font=CindarsHope.Core.VaalaraType.Heading;
            _summary=ShopPanelLayoutUtility.MakeLabel(transform,"Payout",17,Cream);
            _summaryValues=ShopPanelLayoutUtility.MakeLabel(transform,"PayoutValues",16,Wheat);_summaryValues.fontStyle=FontStyle.Bold;_summaryValues.alignment=TextAnchor.MiddleRight;
            var plate=ShopPanelLayoutUtility.MakePlate(transform,"ConfirmSale",Wheat);
            VaalaraChrome.Primary(plate);
            plate.raycastTarget=true;
            _confirm=plate.gameObject.AddComponent<Button>();
            _confirm.targetGraphic=plate;
            _confirm.onClick.AddListener(Confirm);
            _clear=ShopPanelLayoutUtility.Control(transform,"ClearSale",new Color(.14f,.22f,.18f),Cream,out _clearLabel,()=>
            {
                _quantities.Clear();
                RefreshQuote();
            });
            _confirmLabel=ShopPanelLayoutUtility.MakeLabel(plate.transform,"Label",16,Ink);
            _confirmLabel.fontStyle=FontStyle.Bold;
            _confirmLabel.alignment=TextAnchor.MiddleCenter;
            ShopPanelLayoutUtility.Place(_confirmLabel.rectTransform,0,0,1,1);
            _listScroll=_itemsContainer.GetComponentInParent<ScrollRect>(true);
            var receipt=ShopPanelLayoutUtility.MakePlate(transform,"ReceiptScroll",new Color(.09f,.17f,.13f));
            receipt.color=Color.clear;
            receipt.raycastTarget=true;
            receipt.gameObject.AddComponent<RectMask2D>();
            _receiptScroll=receipt.gameObject.AddComponent<ScrollRect>();
            _receiptScroll.viewport=receipt.rectTransform;
            _receiptScroll.horizontal=false;
            _receiptScroll.movementType=ScrollRect.MovementType.Clamped;
            var content=_detailsText.rectTransform;
            content.SetParent(receipt.transform,false);
            content.anchorMin=new Vector2(0,1);content.anchorMax=Vector2.one;
            content.pivot=new Vector2(.5f,1);content.anchoredPosition=Vector2.zero;content.sizeDelta=new Vector2(-12,0);
            _detailsText.alignment=TextAnchor.UpperLeft;
            _detailsText.horizontalOverflow=HorizontalWrapMode.Wrap;
            _detailsText.verticalOverflow=VerticalWrapMode.Overflow;
            _detailsText.supportRichText=true;
            _detailsText.color=Cream;
            _detailsText.lineSpacing=1.08f;
            var fit=content.gameObject.GetComponent<ContentSizeFitter>()??content.gameObject.AddComponent<ContentSizeFitter>();
            fit.verticalFit=ContentSizeFitter.FitMode.PreferredSize;
            _linePayouts=ShopPanelLayoutUtility.MakeLabel(content,"LineValues",14,Wheat);
            _linePayouts.alignment=TextAnchor.UpperRight;_linePayouts.supportRichText=true;_linePayouts.lineSpacing=1.08f;
            ShopPanelLayoutUtility.Place(_linePayouts.rectTransform,.55f,0,.997f,1);
            _receiptScroll.content=content;
            _salePage=ShopPanelLayoutUtility.Scroll(transform,"SalePage",false);
            _salePage.GetComponent<Image>().color=Color.clear;
            ShopPanelLayoutUtility.Place((RectTransform)_salePage.transform,0,0,1,1);
            _saleFields=(RectTransform)new GameObject("SaleFields",typeof(RectTransform)).transform;
            _saleFields.SetParent(_salePage.content,false);
            _saleFields.anchorMin=new Vector2(0,1);_saleFields.anchorMax=Vector2.one;_saleFields.pivot=new Vector2(.5f,1);
            for(int i=transform.childCount-1;i>=0;i--)
            {
                var child=transform.GetChild(i);
                if(child==_salePage.transform || child.name=="DialogHeader" || child.name.StartsWith("Backdrop"))continue;
                child.SetParent(_saleFields,false);child.SetAsFirstSibling();
            }
            _saleBar=BuyPanel.MarketBar(transform,"PageScrollbar");_salePage.verticalScrollbar=_saleBar;
            _stockBar=BuyPanel.MarketBar(_saleFields,"StockScrollbar");_listScroll.verticalScrollbar=_stockBar;
        }

        private void OpenMerchant(ShopDataSO shop)
        {
            NpcVisualRegistry.TryGet(shop.NpcId,out var npc);
            _portrait.sprite=LedgerSurface.Illustration(shop.NpcId) ?? (npc!=null ? npc.GetPortrait(NpcExpression.Neutral) : null);
            _portrait.enabled=_portrait.sprite!=null;
            _banner.sprite=LedgerSurface.Illustration("counter");
            _banner.enabled=_banner.sprite!=null;
            string name=npc!=null?npc.DisplayName:shop.DisplayName;
            _merchant.text=(name??"").Split(new[]{" - "},StringSplitOptions.None)[0];
            _caption.text=LedgerSurface.Schedule(shop.NpcId);
            _stockHeading.text=T("Vender da mochila","Sell from backpack");
            _clearLabel.text=T("Limpar seleção","Clear selection");
            _receiptHeading.text=T("Resumo da venda","Sale summary");
            _confirmLabel.text=T("Confirmar venda","Confirm sale");
            _backButton.GetComponentInChildren<Text>(true).text=_switchTab!=null?T("Ver mercadorias","View merchandise"):T("Voltar","Back");
        }

        private void LateUpdate()
        {
            if(_shop!=null && transform.parent is RectTransform canvas && canvas.rect.size!=_lastSize){Layout();RefreshQuote();}
        }

        private void Layout()
        {
            var panel=(RectTransform)transform;
            if (!(panel.parent is RectTransform parent)) return;
            _lastSize=parent.rect.size;
            bool wide=Screen.width>=800 && Screen.width>=Screen.height;
            float unit=1f/Mathf.Max(.01f,GetComponentInParent<Canvas>().rootCanvas.scaleFactor);
            int S(int n)=>Mathf.RoundToInt(n*unit);
            _header.Layout(market:true);
            var save=CindarsHope.Core.Bootstrap.GameBootstrap.Instance?.SaveManager as CindarsHope.Save.SaveManager;
            _header.SetLocation((save?.IsInTestJourney==true?T("CÓPIA DE TESTE · ","TEST COPY · "):"")+
                (save?.IsInsideTownInterior==true?"INTERIOR":"CINDAR’S HOPE"));
            if(TryGetComponent<Image>(out var surface)) surface.color=Color.white;
            float h=wide?.80f:.85f, art=wide?.109f:.185f;
            ShopPanelLayoutUtility.Place(_receiptSurface.rectTransform,wide?.606f:.025f,wide?.207f:.015f,.96f,wide?.738f:.525f);
            ShopPanelLayoutUtility.Place(_banner.rectTransform,.025f,h,.960f,.968f);
            _banner.color=Color.white;
            ShopPanelLayoutUtility.Place(_portrait.rectTransform,.04f,h+.024f,art,.946f);
            float left=(_portrait.enabled||_banner.enabled)?art+.013f:.027f;
            ShopPanelLayoutUtility.Place(_caption.rectTransform,left,h,.72f,wide?.88f:.903f);
            ShopPanelLayoutUtility.Place(_merchant.rectTransform,left,wide?.868f:.90f,.70f,wide?.945f:.976f);
            ShopPanelLayoutUtility.Place(_coin.rectTransform,wide?.847f:.741f,h+.036f,wide?.875f:.815f,.942f);
            ShopPanelLayoutUtility.Place(_goldDisplay.rectTransform,wide?.88f:.815f,h,.952f,.954f);
            _goldDisplay.transform.SetAsLastSibling();
            _goldDisplay.font=CindarsHope.Core.VaalaraType.Heading;
            _goldDisplay.color=Wheat;_goldDisplay.horizontalOverflow=HorizontalWrapMode.Overflow;
            _goldDisplay.alignment=TextAnchor.MiddleLeft;
            ShopPanelLayoutUtility.Place(_stockHeading.rectTransform,.03f,wide?.738f:.799f,wide?.59f:.976f,h);
            ShopPanelLayoutUtility.Place(_receiptHeading.rectTransform,wide?.623f:.045f,wide?.655f:.468f,.961f,wide?.735f:.521f);
            if(_listScroll!=null)
            {
                ShopPanelLayoutUtility.Place((RectTransform)_listScroll.transform,.025f,wide?.132f:.525f,wide?.596f:.976f,wide?.737f:.797f);
                if(_listScroll.TryGetComponent<Image>(out var listPlate)) listPlate.color=Color.clear;
            }
            ShopPanelLayoutUtility.Place((RectTransform)_receiptScroll.transform,wide?.621f:.04f,wide?.436f:.225f,.961f,wide?.65f:.465f);
            ShopPanelLayoutUtility.Place(_summary.rectTransform,wide?.621f:.04f,wide?.350f:.145f,wide?.839f:.61f,wide?.431f:.219f);
            ShopPanelLayoutUtility.Place(_summaryValues.rectTransform,wide?.832f:.61f,wide?.350f:.145f,.946f,wide?.431f:.219f);
            ShopPanelLayoutUtility.Place(_feedbackText.rectTransform,.03f,wide?.025f:.086f,wide?.50f:.976f,wide?.12f:.122f);
            _feedbackText.color=Cream;
            ShopPanelLayoutUtility.Place((RectTransform)_backButton.transform,wide?.026f:.025f,.024f,wide?.24f:.29f,wide?.096f:.083f);
            _backButton.targetGraphic.color=new Color(.23f,.31f,.24f);
            ShopPanelLayoutUtility.Place((RectTransform)_confirm.transform,wide?.621f:.31f,wide?.269f:.084f,.961f,wide?.344f:.137f);
            ShopPanelLayoutUtility.Place((RectTransform)_clear.transform,wide?.621f:.31f,wide?.20f:.022f,.961f,wide?.261f:.078f);
            _clearLabel.fontSize=S(14);
            _caption.fontSize=S(11);_caption.fontStyle=FontStyle.Bold;
            _merchant.fontSize=S(wide?26:22);
            _stockHeading.fontSize=_receiptHeading.fontSize=S(wide?22:17);
            _detailsText.fontSize=_linePayouts.fontSize=S(14);
            _summaryValues.fontSize=_summary.fontSize=S(14);_goldDisplay.fontSize=S(17);
            _feedbackText.fontSize=S(13);
            _confirmLabel.fontSize=_backButton.GetComponentInChildren<Text>(true).fontSize=S(16);
            foreach(var row in _rows) row.SetPhysicalSize(unit);
            LayoutSalePage(wide,unit);
        }

        private void LayoutSalePage(bool wide,float unit)
        {
            var panel=(RectTransform)transform;
            float height=panel.rect.height/unit;
            _saleFields.sizeDelta=new Vector2(0,panel.rect.height);
            _salePage.content.SetSizeWithCurrentAnchors(RectTransform.Axis.Horizontal,panel.rect.width);
            _salePage.scrollSensitivity=40*unit;
            ShopPanelLayoutUtility.Place((RectTransform)_saleBar.transform,wide?.986f:.968f,.005f,wide?.998f:.99f,.993f);
            void Box(RectTransform r,float left,float top,float right,float bottom)
                =>ShopPanelLayoutUtility.Place(r,left,1-bottom/height,right,1-top/height);
            float extent;
            if(wide)
            {
                ShopPanelLayoutUtility.Place((RectTransform)_listScroll.transform,.025f,0,.576f,.737f);
                ShopPanelLayoutUtility.Place((RectTransform)_stockBar.transform,.58f,0,.589f,.737f);
                extent=height+74;
            }
            else
            {
                Box(_banner.rectTransform,.04f,14,.922f,86);
                Box(_portrait.rectTransform,.063f,23,.165f,77);
                Box(_merchant.rectTransform,.18f,18,.625f,65);Box(_caption.rectTransform,.18f,61,.61f,80);
                _merchant.fontSize=Mathf.RoundToInt(18*unit);
                Box(_coin.rectTransform,.688f,34,.727f,62);Box(_goldDisplay.rectTransform,.737f,27,.912f,71);
                Box(_stockHeading.rectTransform,.04f,92,.922f,124);_stockHeading.fontSize=_receiptHeading.fontSize=Mathf.RoundToInt(21*unit);
                float listHeight=Mathf.Min(292,Mathf.Max(72,_rows.Count*111));
                float receiptTop=132+listHeight;
                Box((RectTransform)_listScroll.transform,.04f,129,.896f,129+listHeight);
                Box((RectTransform)_stockBar.transform,.902f,129,.921f,129+listHeight);
                foreach(var row in _rows)((RectTransform)row.transform).SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,106*unit);
                float linesHeight=_quote==null?46:Mathf.Clamp(_quote.Lines.Count*47,47,190);
                float totals=receiptTop+44+linesHeight;
                Box(_receiptSurface.rectTransform,.04f,receiptTop,.922f,totals+121);
                Box(_receiptHeading.rectTransform,.066f,receiptTop+6,.90f,receiptTop+39);
                Box((RectTransform)_receiptScroll.transform,.066f,receiptTop+43,.895f,totals);
                Box(_summary.rectTransform,.066f,totals+9,.58f,totals+54);
                Box(_summaryValues.rectTransform,.58f,totals+9,.895f,totals+54);
                Box((RectTransform)_confirm.transform,.066f,totals+60,.895f,totals+95);
                Box((RectTransform)_clear.transform,.066f,totals+97,.895f,totals+120);
                extent=totals+205;
            }
            Box((RectTransform)_backButton.transform,.04f,extent-66,wide?.34f:.92f,extent-24);
            Box(_feedbackText.rectTransform,wide?.4f:.04f,extent-23,.92f,extent);
            _salePage.content.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,Mathf.Max(height,extent)*unit);
            _saleBar.gameObject.SetActive(extent>height);
            _stockBar.gameObject.SetActive(_rows.Count>(wide?4:2));
        }
    }
}
