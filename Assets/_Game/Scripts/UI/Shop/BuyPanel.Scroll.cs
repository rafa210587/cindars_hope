using CindarsHope.Core.Bootstrap;
using CindarsHope.Save;
using UnityEngine;
using UnityEngine.UI;
using static CindarsHope.UI.Shop.ShopPanelLayoutUtility;

namespace CindarsHope.UI.Shop
{
    public partial class BuyPanel
    {
        private ScrollRect _marketPage;
        private RectTransform _pageFields;
        private Scrollbar _pageBar, _stockBar;
        private Button _returnToOffers;
        private Text _returnLabel;

        internal static Scrollbar MarketBar(Transform parent, string name)
        {
            var track=MakePlate(parent,name,new Color32(36,41,36,255));
            track.raycastTarget=true;
            var fill=MakePlate(track.transform,"Handle",new Color32(143,148,138,255));
            Place(fill.rectTransform,0,0,1,1);
            var bar=track.gameObject.AddComponent<Scrollbar>();
            bar.handleRect=fill.rectTransform;
            bar.targetGraphic=fill;
            bar.direction=Scrollbar.Direction.BottomToTop;
            return bar;
        }

        private void LayoutMarketPage(RectTransform panel, bool wide, float unit)
        {
            if (_marketPage==null)
            {
                _marketPage=Scroll(panel,"MarketPage",false);
                _marketPage.GetComponent<Image>().color=Color.clear;
                Place((RectTransform)_marketPage.transform,0,0,1,1);
                _marketPage.content.sizeDelta=Vector2.zero;
                _pageFields=(RectTransform)new GameObject("MarketFields",typeof(RectTransform)).transform;
                _pageFields.SetParent(_marketPage.content,false);
                _pageFields.anchorMin=new Vector2(0,1);_pageFields.anchorMax=Vector2.one;
                _pageFields.pivot=new Vector2(.5f,1);
                for(int i=panel.childCount-1;i>=0;i--)
                {
                    var child=panel.GetChild(i);
                    if(child==_marketPage.transform || child.name=="DialogHeader" || child.name.StartsWith("Backdrop"))continue;
                    child.SetParent(_pageFields,false);
                    child.SetAsFirstSibling();
                }
                _pageBar=MarketBar(panel,"PageScrollbar");
                _stockBar=MarketBar(_pageFields,"StockScrollbar");
                _marketPage.verticalScrollbar=_pageBar;
                var stock=_itemsContainer.GetComponentInParent<ScrollRect>(true);
                stock.verticalScrollbar=_stockBar;
                _returnToOffers=Control(_pageFields,"AllOffers",Color.clear,Parchment,out _returnLabel,()=>
                {
                    _selectionLocked=false;_purchaseSelection=null;_pinnedItem=null;
                    _marketPage.verticalNormalizedPosition=1;
                    if(_displayedItems.Count>0)_displayedItems[0].SelectForNavigation();
                });
                _returnToOffers.targetGraphic.color=Color.clear;
                _returnLabel.alignment=TextAnchor.MiddleLeft;
            }
            float h=panel.rect.height;
            _pageFields.sizeDelta=new Vector2(0,h);
            _marketPage.content.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,h+(_switchTab!=null?132:66)*unit);
            _marketPage.content.SetSizeWithCurrentAnchors(RectTransform.Axis.Horizontal,panel.rect.width);
            _marketPage.scrollSensitivity=40*unit;
            var stockScroll=_itemsContainer.GetComponentInParent<ScrollRect>(true);
            if(wide){stockScroll.horizontalScrollbar=null;stockScroll.verticalScrollbar=_stockBar;}
            else{stockScroll.verticalScrollbar=null;stockScroll.horizontalScrollbar=_stockBar;}
            _stockBar.direction=wide?Scrollbar.Direction.BottomToTop:Scrollbar.Direction.LeftToRight;
            Place((RectTransform)_pageBar.transform,wide?.986f:.967f,.006f,wide?.997f:.99f,.992f);
            Place((RectTransform)_stockBar.transform,wide?.446f:.042f,wide?.056f:.754f,wide?.458f:.925f,wide?.78f:.772f);
            _returnToOffers.gameObject.SetActive(!wide);
            _returnLabel.text=T("Ver todas as ofertas","View all offers");
            _returnLabel.fontSize=Mathf.RoundToInt(12*unit);
            Place((RectTransform)_returnToOffers.transform,.067f,.699f,.85f,.743f);
            var save=GameBootstrap.Instance?.SaveManager as SaveManager;
            _header.SetLocation((save?.IsInTestJourney==true?T("CÓPIA DE TESTE · ","TEST COPY · "):"")+
                (save?.IsInsideTownInterior==true?T("INTERIOR","INTERIOR"):"CINDAR’S HOPE"));
        }
    }
}
