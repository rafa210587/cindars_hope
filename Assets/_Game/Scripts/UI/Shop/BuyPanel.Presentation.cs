using static CindarsHope.UI.Shop.ShopPanelLayoutUtility;
using System.Collections.Generic;
using System.Globalization;
using System.Text;
using CindarsHope.Economy;
using CindarsHope.Foundation;
using CindarsHope.Inventory.Data;
using CindarsHope.Localization;
using CindarsHope.NPC;
using CindarsHope.UI.Equipment;
using UnityEngine;
using UnityEngine.UI;

namespace CindarsHope.UI.Shop
{
    public partial class BuyPanel
    {
        private static readonly Color Parchment = new Color(.96f,.93f,.82f);
        private static readonly Color Amber = new Color(.94f,.78f,.49f);
        private LedgerMasthead _header;
        private Image _banner, _portrait, _detailPaper, _coin;
        private Text _receiptLabels,_pageLabel;
        private Button _pageButton, _switchMarket;
        private Text _switchLabel;
        private Image _pinUnderline;
        private ScrollRect _statScroll;
        private IReadOnlyList<CharacterSwapStat> _shownStats;
        private readonly List<Text[]> _statCells=new List<Text[]>();
        private Text _quoteLabel,_quantityCaption,_purchaseLabel;
        private InputField _orderQuantity;
        private Button _purchase;
        private int RequestedAmount => int.TryParse(_orderQuantity?.text,out var number) ? number : 0;
        private Text _shopCaption, _stockHeading, _comparisonHeading, _pinLabel;
        private Button _pinButton, _cycleSlot;
        private OfferCard _referenceCard,_offerCard;
        private Vector2 _lastCanvasSize;
        private string _portraitNpc;

        private sealed class OfferCard
        {
            internal RectTransform Rect;
            internal Image Icon;
            internal Text Kind,Name;
        }

        private static OfferCard MakeOfferCard(Transform parent,string name)
        {
            var plate=MakePlate(parent,name,new Color(.17f,.26f,.21f));
            var icon=MakePlate(plate.transform,"Icon",Color.white);
            icon.preserveAspect=true;
            Place(icon.rectTransform,.025f,.16f,.215f,.84f);
            var kind=MakeLabel(plate.transform,"Kind",12,Amber);
            Place(kind.rectTransform,.24f,.57f,.98f,.94f);
            var item=MakeLabel(plate.transform,"Name",15,Parchment);
            item.resizeTextForBestFit=true;
            item.resizeTextMinSize=12;
            item.resizeTextMaxSize=15;
            Place(item.rectTransform,.24f,.03f,.98f,.63f);
            return new OfferCard {Rect=plate.rectTransform,Icon=icon,Kind=kind,Name=item};
        }

        private void EnsureStorefront()
        {
            if (_pinButton!=null) return;
            _header=new LedgerMasthead((RectTransform)transform,1010,"Mercado","Market","CINDAR’S HOPE","CINDAR’S HOPE",OnBackClicked);
            _header.AddBackdrop();
            _banner=MakePlate(transform,"MerchantBackground",Color.white);
            _portrait=MakePlate(transform,"MerchantPortrait",Color.white);
            _detailPaper=LedgerSurface.Document(transform,"OfferDocument",new Color32(25,41,31,255),new Color32(131,117,82,255),new Color32(183,157,101,255),2);
            _detailPaper.rectTransform.SetAsFirstSibling();
            _statScroll=Scroll(transform,"ComparisonTable",false);
            _statScroll.GetComponent<Image>().color=Color.clear;
            _statScroll.gameObject.SetActive(false);
            _portrait.preserveAspect=true;
            _coin=ShopPanelLayoutUtility.MakePlate(transform,"WalletCoin",Color.white);
            _coin.sprite=LedgerSurface.Illustration("coin"); _coin.preserveAspect=true;
            LedgerSurface.Border(_portrait,new Color32(195,164,107,255));
            LedgerSurface.Border(_banner,new Color32(135,121,88,255));
            _heading=MakeLabel(transform,"MerchantName",25,Parchment);_heading.font=CindarsHope.Core.VaalaraType.Heading;
            _heading.fontStyle=FontStyle.Bold;
            _shopCaption=MakeLabel(transform,"ShopCaption",14,Amber);
            _switchMarket=Control(transform,"SellFromBackpack",Color.white,Parchment,out _switchLabel,()=>_switchTab?.Invoke());
            _pageButton=Control(transform,"ArmoryPage",Color.white,Parchment,out _pageLabel,NextArmoryPage);
            _stockHeading=MakeLabel(transform,"OffersHeading",16,Amber);_stockHeading.font=CindarsHope.Core.VaalaraType.Heading;
            _comparisonHeading=MakeLabel(transform,"ComparisonHeading",16,Amber);_comparisonHeading.font=CindarsHope.Core.VaalaraType.Heading;
            _quoteLabel=MakeLabel(transform,"PurchaseQuote",16,Parchment);
            _quoteLabel.fontStyle=FontStyle.Bold;
            _quoteLabel.alignment=TextAnchor.MiddleRight;
            _receiptLabels=MakeLabel(transform,"ReceiptLabels",14,Parchment);
            _quantityCaption=MakeLabel(transform,"OrderQuantityLabel",14,Amber);
            var input=MakePlate(transform,"OrderQuantity",new Color32(20,34,27,255));
            input.raycastTarget=true;
            _orderQuantity=input.gameObject.AddComponent<InputField>();
            _orderQuantity.targetGraphic=input;
            _orderQuantity.textComponent=MakeLabel(input.transform,"Value",16,Parchment);
            Place(_orderQuantity.textComponent.rectTransform,0,0,1,1);
            _orderQuantity.textComponent.alignment=TextAnchor.MiddleCenter;
            _orderQuantity.contentType=InputField.ContentType.IntegerNumber;
            _orderQuantity.SetTextWithoutNotify("1");
            _orderQuantity.onValueChanged.AddListener(_=>{if (_selectedItem!=null) UpdateQuote(_selectedItem,_selectedStock);});
            _purchase=Control(transform,"PurchaseOffer",Amber,new Color32(27,40,28,255),out _purchaseLabel,()=>
            {
                if(_selectedItem!=null) OnItemBuyClicked(_selectedItem.Id,RequestedAmount);
            });
            VaalaraChrome.Primary((Image)_purchase.targetGraphic);
            _purchaseLabel.fontStyle=FontStyle.Bold;
            _referenceCard=MakeOfferCard(transform,"ReferenceCard");
            _offerCard=MakeOfferCard(transform,"OfferCard");
            _cycleSlot=_referenceCard.Rect.gameObject.AddComponent<Button>();
            _cycleSlot.targetGraphic=_referenceCard.Rect.GetComponent<Image>();
            _cycleSlot.targetGraphic.raycastTarget=true;
            _cycleSlot.onClick.AddListener(() =>
            {
                if(_compatibleSlots.Count<2) return;
                _comparisonSlotIndex++;
                ShowItemDetails(_selectedItem,_selectedPrice,_selectedStock);
            });
            var plate=MakePlate(transform,"PinOffer",new Color(.25f,.32f,.22f));
            plate.raycastTarget=true;
            _pinButton=plate.gameObject.AddComponent<Button>();
            _pinButton.targetGraphic=plate;
            _pinButton.onClick.AddListener(ToggleReference);
            _pinLabel=MakeLabel(plate.transform,"PinLabel",16,Parchment);
            _pinLabel.alignment=TextAnchor.MiddleLeft;
            Place(_pinLabel.rectTransform,0,0,1,1);
            _pinUnderline=MakePlate(plate.transform,"Underline",new Color32(219,200,145,255));
            var rule=_pinUnderline.rectTransform;
            rule.anchorMin=rule.anchorMax=new Vector2(0,.5f);
            rule.pivot=new Vector2(0,1);
            rule.anchoredPosition=new Vector2(0,-7);
        }

        private void BuildStorefront(ShopDataSO shop)
        {
            EnsureStorefront();
            var panel=(RectTransform)transform;
            if (!(panel.parent is RectTransform canvas)) return;
            _lastCanvasSize=canvas.rect.size;
            bool wide = Screen.width >= 800 && Screen.width >= Screen.height;
            float unit = 1f / Mathf.Max(.01f,GetComponentInParent<Canvas>().rootCanvas.scaleFactor);
            panel.localScale=Vector3.one;
            _header.Layout(market:true);
            LayoutMarketPage(panel,wide,unit);
            if (TryGetComponent<Image>(out var background)) background.color=Color.white;
            if (_portraitNpc!=shop.NpcId || _portrait.sprite==null)
            {
                _portraitNpc=shop.NpcId;
                NpcVisualRegistry.TryGet(shop.NpcId,out var npc);
                _portrait.sprite=LedgerSurface.Illustration(shop.NpcId) ?? (npc!=null ? npc.GetPortrait(NpcExpression.Neutral) : null);
                _portrait.enabled=_portrait.sprite!=null;
                _banner.sprite=LedgerSurface.Illustration("counter");
                _banner.enabled=_banner.sprite!=null;
                string name=npc!=null ? npc.DisplayName : shop.DisplayName;
                if (!string.IsNullOrEmpty(name)) name=name.Split(new[]{" - "},System.StringSplitOptions.None)[0];
                _heading.text=name??"";
            }
            float headerBottom=wide?.80f:.874f;
            Place(_banner.rectTransform,.025f,headerBottom,.960f,wide?.968f:.98f);
            Place(_coin.rectTransform,wide?.847f:.736f,headerBottom+.036f,wide?.875f:.815f,.942f);
            _banner.color=Color.white;
            Place(_portrait.rectTransform,.04f,headerBottom+.024f,wide?.109f:.164f,wide?.946f:.965f);
            float titleLeft=(_portrait.enabled||_banner.enabled)?(wide?.122f:.181f):.035f;
            Place(_shopCaption.rectTransform,titleLeft,wide?headerBottom+.024f:.879f,.74f,wide?.875f:.914f);
            Place(_heading.rectTransform,titleLeft,wide?.868f:.902f,.66f,wide?.945f:.984f);
            _shopCaption.text=LedgerSurface.Schedule(shop.NpcId);
            _heading.resizeTextForBestFit=true; _heading.resizeTextMinSize=16; _heading.resizeTextMaxSize=27;
            if (_goldDisplay!=null)
            {
                Place(_goldDisplay.rectTransform,wide?.878f:.817f,headerBottom,.957f,.954f);
                _goldDisplay.transform.SetAsLastSibling();
                _goldDisplay.font=CindarsHope.Core.VaalaraType.Heading;
                _goldDisplay.alignment=TextAnchor.MiddleLeft;
                _goldDisplay.color=Amber;_goldDisplay.horizontalOverflow=HorizontalWrapMode.Overflow;
            }
            if(_goldDisplay!=null && _playerManager!=null) UpdateGoldDisplay();
            bool switchable=_switchTab!=null;
            _switchMarket.gameObject.SetActive(switchable);
            _switchLabel.text=T("Vender da mochila","Sell from backpack");
            Place((RectTransform)_switchMarket.transform,.025f,wide?-.125f:-.036f,.94f,wide?-.026f:.063f);
            _pageButton.gameObject.SetActive(_pageCount>1);
            _pageLabel.text=T("Outras armas","Other weapons")+"  ·  "+(_armoryPage+1)+"/"+_pageCount;
            Place((RectTransform)_pageButton.transform,.025f,switchable?(wide?-.236f:-.14f):-.125f,.94f,switchable?(wide?-.135f:-.046f):-.026f);
            _stockHeading.gameObject.SetActive(false);
            _comparisonHeading.gameObject.SetActive(false);
            _stockHeading.text=T("Mercadorias","Merchandise");
            _comparisonHeading.text=T("Comparação","Comparison");
            Place(_stockHeading.rectTransform,.03f,wide?.747f:.805f,.49f,headerBottom);
            Place(_comparisonHeading.rectTransform,wide?.515f:.03f,wide?.747f:.497f,.976f,wide?headerBottom:.55f);
            var list=_itemsContainer==null?null:_itemsContainer.GetComponentInParent<ScrollRect>(true);
            if(list!=null)
            {
                Place((RectTransform)list.transform,wide?.025f:.040f,wide?.056f:.781f,wide?.445f:.925f,wide?.782f:.866f);
                if(list.TryGetComponent<Image>(out var image)) image.color=Color.clear;
            }
            float left=wide?.485f:.063f;
            float detailTop=wide?.782f:.752f;
            float footer=wide?0f:.084f;
            Place(_detailPaper.rectTransform,wide?.471f:.025f,.009f+footer,.960f,detailTop);
            Place(_offerCard.Rect,left,wide?.645f:.601f,wide?.947f:.904f,wide?.761f:.687f);
            Place(_referenceCard.Rect,left,wide?.532f:.505f,wide?.947f:.904f,wide?.638f:.596f);
            _referenceCard.Rect.GetComponent<Image>().color=Color.clear;
            _offerCard.Rect.GetComponent<Image>().color=Color.clear;
            Place(_offerCard.Icon.rectTransform,0,.08f,.135f,.93f);
            Place(_offerCard.Name.rectTransform,.16f,.38f,.98f,1);
            Place(_offerCard.Kind.rectTransform,.16f,.02f,.98f,.42f);
            _offerCard.Name.font=CindarsHope.Core.VaalaraType.Heading;
            _offerCard.Name.fontStyle=FontStyle.Bold;
            _offerCard.Icon.color=Color.white;
            Place(_referenceCard.Icon.rectTransform,0,.06f,.051f,.48f);
            Place(_referenceCard.Kind.rectTransform,0,.54f,.98f,.94f);
            Place(_referenceCard.Name.rectTransform,.06f,.05f,.99f,.52f);
            if(_detailScroll!=null)
            {
                Place((RectTransform)_detailScroll.transform,left,wide?.245f:.294f,wide?.947f:.904f,wide?.535f:.507f);
                Place((RectTransform)_statScroll.transform,left,wide?.245f:.294f,wide?.947f:.904f,wide?.535f:.507f);
                _detailsText.supportRichText=true; _detailsText.fontSize=wide?14:13;
                _detailsText.lineSpacing=1.1f; _detailsText.color=Parchment;
            }
            _quantityCaption.text=T("Quantidade","Quantity");
            Place((RectTransform)_pinButton.transform,left,wide?.18f:.258f,wide?.945f:.9f,wide?.247f:.298f);
            Place(_quantityCaption.rectTransform,wide?.752f:.55f,.182f+footer,wide?.875f:.80f,.244f+footer);
            Place((RectTransform)_orderQuantity.transform,wide?.879f:.81f,.188f+footer,.945f,.243f+footer);
            Place(_receiptLabels.rectTransform,left,.112f+footer,wide?.72f:.47f,.183f+footer);
            Place(_quoteLabel.rectTransform,wide?.727f:.48f,.112f+footer,.945f,.183f+footer);
            Place((RectTransform)_purchase.transform,left,.020f+footer,.945f,.100f+footer);
            if(_feedbackText!=null) Place(_feedbackText.rectTransform,.03f,wide?.102f:.005f,wide?.495f:.49f,wide?.143f:.08f);
            if(_backButton!=null) _backButton.gameObject.SetActive(false);
            // Rasterize at the physical display resolution instead of stretching low-resolution glyphs.
            int Size(int points) => Mathf.RoundToInt(points*unit);
            _purchaseLabel.fontSize=Size(16);
            _quantityCaption.fontSize=Size(14);
            _orderQuantity.textComponent.fontSize=Size(16);
            _shopCaption.fontSize=Size(11);_shopCaption.fontStyle=FontStyle.Bold;
            _heading.resizeTextMinSize=Size(wide?16:14);
            _heading.resizeTextMaxSize=Size(wide?27:18);
            _heading.fontSize=Size(25);
            _stockHeading.fontSize=_comparisonHeading.fontSize=_quoteLabel.fontSize=_pinLabel.fontSize=Size(16);
            if (_detailsText!=null) _detailsText.fontSize=Size(wide?16:15);
            if (_feedbackText!=null) _feedbackText.fontSize=Size(14);
            if (_goldDisplay!=null) _goldDisplay.fontSize=Size(17);
            foreach (var card in new[]{_referenceCard,_offerCard})
            {
                card.Kind.fontSize=Size(12);
                card.Name.resizeTextMinSize=Size(12);
                card.Name.resizeTextMaxSize=Size(15);
                card.Name.fontSize=Size(15);
            }
            _offerCard.Name.resizeTextMaxSize=Size(wide?22:19);
            _offerCard.Name.fontSize=_offerCard.Name.resizeTextMaxSize;
            _pinLabel.fontSize=Size(13);
            _quoteLabel.fontSize=_receiptLabels.fontSize=Size(14);
            _pinLabel.color=new Color32(219,200,145,255);
            if(_pinUnderline!=null){_pinUnderline.rectTransform.sizeDelta=new Vector2(_pinLabel.preferredWidth,unit);_pinUnderline.rectTransform.anchoredPosition=new Vector2(0,-8*unit);}
            _pinButton.targetGraphic.color=Color.clear;
            LayoutMerchandise(unit,2);
            if(_statScroll.gameObject.activeSelf && _shownStats!=null) ShowComparisonTable(_shownStats,LocalizationService.IsEnglish?CultureInfo.InvariantCulture:CultureInfo.GetCultureInfo("pt-BR"));
        }

        private void LayoutMerchandise(float unit,int columns)
        {
            if (!(_itemsContainer is RectTransform content)) return;
            if (content.TryGetComponent<LayoutGroup>(out var layout)) layout.enabled=false;
            if (content.TryGetComponent<ContentSizeFitter>(out var fit)) fit.enabled=false;
            float gap=5*unit;
            bool strip=Screen.width<=660;
            float height=(strip?54:60)*unit;
            int count=_displayedItems.Count;
            var scroll=content.GetComponentInParent<ScrollRect>(true);
            scroll.horizontal=strip; scroll.vertical=!strip;
            content.anchorMin=new Vector2(0,1);
            content.anchorMax=strip?new Vector2(0,1):Vector2.one;
            content.pivot=new Vector2(0,1); content.anchoredPosition=Vector2.zero;
            if(strip)
            {
                float width=138*unit;
                content.sizeDelta=new Vector2(count*(width+gap),height+gap*2);
                for(int i=0;i<count;i++)
                {
                    var card=_displayedItems[i];
                    var rect=(RectTransform)card.transform;
                    rect.anchorMin=rect.anchorMax=new Vector2(0,1); rect.pivot=new Vector2(0,1);
                    rect.anchoredPosition=new Vector2(i*(width+gap),-gap);
                    rect.sizeDelta=new Vector2(width,height);
                    card.LayoutCard(unit);
                }
                return;
            }
            content.sizeDelta=new Vector2(0,content.sizeDelta.y);
            content.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,Mathf.CeilToInt(count/(float)columns)*(height+gap)+gap);
            for (int i=0;i<count;i++)
            {
                var card=_displayedItems[i];
                var rect=(RectTransform)card.transform;
                int col=i%columns, row=i/columns;
                rect.anchorMin=new Vector2(col/(float)columns,1);
                rect.anchorMax=new Vector2((col+1)/(float)columns,1);
                float top= -row*(height+gap);
                rect.offsetMin=new Vector2(gap*.5f,top-height);
                rect.offsetMax=new Vector2(-gap*.5f,top);
                card.LayoutCard(unit);
            }
        }

        private void LateUpdate()
        {
            if (_shownShop!=null && transform.parent is RectTransform canvas && canvas.rect.size!=_lastCanvasSize)
                BuildStorefront(_shownShop);
        }

        private void ShowPair(ItemDataSO baseline, ItemDataSO offer, bool pinned, EquipmentSlot slot=EquipmentSlot.None)
        {
            if (_referenceCard==null) return;
            void Set(OfferCard card, ItemDataSO item,string kind)
            {
                card.Kind.text=kind;
                card.Name.text=item!=null?ItemDisplayNameFormatter.GetFullName(item):T("Nenhuma peça","No item");
                card.Icon.enabled=item!=null;
                if(item!=null) card.Icon.sprite=InventoryItemPresentation.Icon(item);
            }
            string position=slot switch
            {
                EquipmentSlot.RightHand=>T("Mão principal","Main hand"), EquipmentSlot.LeftHand=>T("Mão secundária","Off hand"),
                EquipmentSlot.Ring1=>T("Anel 1","Ring 1"), EquipmentSlot.Ring2=>T("Anel 2","Ring 2"),
                EquipmentSlot.Chest=>T("Tronco","Chest"),EquipmentSlot.Head=>T("Cabeça","Head"),
                EquipmentSlot.Boots=>T("Pés","Feet"),EquipmentSlot.Legs=>T("Pernas","Legs"),
                EquipmentSlot.Accessory=>T("Acessório","Accessory"),_=>""
            };
            _cycleSlot.interactable=!pinned && _compatibleSlots.Count>1;
            // Preserve the reference card's contrast even when it has no alternate slot.
            var colors=_cycleSlot.colors; colors.disabledColor=Color.white; _cycleSlot.colors=colors;
            Set(_referenceCard,baseline,pinned?T("Peça fixada","Pinned piece"):position+(_cycleSlot.interactable?" ↔":""));
            _referenceCard.Name.text=baseline!=null?(pinned?T("Referência · ","Reference · "):T("Em uso · ","Equipped · "))+ItemDisplayNameFormatter.GetFullName(baseline):T("Espaço livre","Empty slot");
            Set(_offerCard,offer,T("Quantidade ×","Quantity ×")+((long)RequestedAmount*(_shownShop?.GetEntry(offer?.Id)?.LotSize??1)));
        }

        private void UpdateQuote(ItemDataSO item,int stock)
        {
            if (_quoteLabel == null || _shownShop == null || _playerManager == null) return;
            bool chooseQuantity=_shownShop.GetEntry(item.Id)?.ArmoryOffer!=true;
            _quantityCaption.gameObject.SetActive(chooseQuantity);
            _orderQuantity.gameObject.SetActive(chooseQuantity);
            int quantity = RequestedAmount;
            if(_offerCard!=null) _offerCard.Kind.text=T("Quantidade ×","Quantity ×")+((long)quantity*(_shownShop.GetEntry(item.Id)?.LotSize??1));
            _receiptLabels.text=T("Preço","Price")+"\n"+T("Saldo após a compra","Gold after purchase");
            _purchaseLabel.text=T("Comprar","Buy");
            _purchase.interactable=false;
            var entry = _shownShop.GetEntry(item.Id);
            if (quantity <= 0 || entry.IsFiniteStock && quantity > stock)
            {
                _quoteLabel.text = quantity<=0 ? T("Informe uma quantidade válida.","Enter a valid quantity.")
                    : T("Estoque disponível: ","Available stock: ")+stock;
                return;
            }
            int total = ShopManager.CalculateBuyPrice(item,entry,_shownShop,quantity);
            int remainder = _playerManager.CurrentGold-total;
            _purchase.interactable=remainder>=0 && _inventoryManager!=null && entry.TryGetItemQuantity(quantity,out int delivered) && _inventoryManager.CanAddItem(item.Id,delivered);
            _purchaseLabel.text=T("Comprar · ","Buy · ")+ItemDisplayNameFormatter.GetFullName(item);
            _quoteLabel.text=LedgerSurface.Coins(total)+"\n"+(remainder>=0?LedgerSurface.Coins(remainder):T("Faltam ","Short by ")+LedgerSurface.Coins(-remainder));
        }

        private void UpdateReferenceButton(ItemDataSO item)
        {
            if (_pinButton==null) return;
            _pinButton.interactable=_pinnedItem!=null || item.IsEquippable;
            _pinLabel.text=_pinnedItem!=null?T("Peça fixada · examine outra","Piece pinned · inspect another"):T("Fixar para comparar com outra peça","Pin to compare with another piece");
            _pinUnderline.rectTransform.sizeDelta=new Vector2(_pinLabel.preferredWidth,1f/Mathf.Max(.01f,GetComponentInParent<Canvas>().scaleFactor));
        }

        private void ShowComparisonTable(IReadOnlyList<CharacterSwapStat> rows,CultureInfo culture)
        {
            _shownStats=rows;
            float unit=1f/Mathf.Max(.01f,GetComponentInParent<Canvas>().rootCanvas.scaleFactor);
            bool small=Screen.width<=660;
            float rowHeight=(small?23:27)*unit;
            int displayed=0;
            void Row(string name,string before,string after,string change,Color tone,bool header)
            {
                int i=displayed++;
                if(i==_statCells.Count)
                {
                    var plate=MakePlate(_statScroll.content,"StatRow"+i,Color.clear);
                    var rule=MakePlate(plate.transform,"Rule",new Color32(57,75,61,255));
                    Place(rule.rectTransform,0,0,1,0); rule.rectTransform.offsetMax=new Vector2(0,1);
                    var cells=new Text[4];
                    string[] ids={"Attribute","Current","Projected","Change"};
                    float[] edges={0,.46f,.60f,.775f,1};
                    for(int j=0;j<4;j++)
                    {
                        cells[j]=MakeLabel(plate.transform,ids[j],13,Parchment);
                        Place(cells[j].rectTransform,edges[j],0,edges[j+1],1);
                        cells[j].alignment=j==0?TextAnchor.MiddleLeft:TextAnchor.MiddleRight;
                    }
                    _statCells.Add(cells);
                }
                var labels=_statCells[i];
                var rect=(RectTransform)labels[0].transform.parent;
                rect.gameObject.SetActive(true);
                Place(rect,0,1,1,1);rect.offsetMin=new Vector2(1,-(i+1)*rowHeight);rect.offsetMax=new Vector2(-2,-i*rowHeight);
                string[] values={name,before,after,change};
                for(int j=0;j<4;j++)
                {
                    labels[j].text=values[j];labels[j].fontSize=Mathf.RoundToInt((header?11:small?12:13)*unit);
                    labels[j].color=header?new Color32(185,198,182,255):j==3?tone:Parchment;
                    labels[j].fontStyle=header||j==0?FontStyle.Bold:FontStyle.Normal;
                }
            }
            Row(T("Atributo","Attribute"),T("Atual","Current"),T("Se equipar","If equipped"),"Δ",Parchment,true);
            foreach(var stat in rows)
            {
                bool unchanged=stat.BeforeAvailable && stat.AfterAvailable && Mathf.Approximately(stat.Before,stat.After);
                if(unchanged)continue;
                string F(float v)=>v.ToString(stat.Decimals>0?"0."+new string('#',stat.Decimals):"0",culture)+(string.IsNullOrWhiteSpace(stat.Unit)?"":" "+stat.Unit.Trim());
                bool gain=(stat.After>stat.Before)==stat.HigherIsBetter;
                string change=unchanged?"—":stat.BeforeAvailable&&stat.AfterAvailable?(gain?T("Ganho ","Gain "):T("Perda ","Loss "))+
                    (stat.After>stat.Before?"+":"−")+F(Mathf.Abs(stat.After-stat.Before)):"—";
                string label=stat.Label;
                int handPrefix=label.IndexOf(" · ",System.StringComparison.Ordinal);
                if(handPrefix>=0 && (label.StartsWith("Direita · ")||label.StartsWith("Esquerda · ")||label.StartsWith("Right · ")||label.StartsWith("Left · ")))label=label.Substring(handPrefix+3);
                label=stat.Key=="light"?T("Dano leve bruto","Raw light damage"):stat.Key=="heavy"?T("Dano pesado bruto","Raw heavy damage"):label;
                if(label==T("Intervalo de ataques","Attack interval"))label=T("Intervalo entre golpes leves","Light attack interval");
                if(label==T("Alcance da arma","Weapon reach"))label=T("Alcance do golpe","Strike reach");
                Row(label,stat.BeforeAvailable?F(stat.Before):"—",stat.AfterAvailable?F(stat.After):"—",change,
                    unchanged?Parchment:gain?new Color32(187,220,164,255):new Color32(239,174,158,255),false);
            }
            for(int i=displayed;i<_statCells.Count;i++)_statCells[i][0].transform.parent.gameObject.SetActive(false);
            if(displayed==1){_statScroll.gameObject.SetActive(false);_detailScroll.gameObject.SetActive(true);return;}
            _statScroll.content.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,displayed*rowHeight);
            _detailScroll.gameObject.SetActive(false); _statScroll.gameObject.SetActive(true);
            _statScroll.verticalNormalizedPosition=1;
        }
    }
}
