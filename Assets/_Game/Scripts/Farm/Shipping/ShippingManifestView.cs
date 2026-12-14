using System;
using System.Collections.Generic;
using CindarsHope.Inventory.Data;
using CindarsHope.Localization;
using CindarsHope.UI;
using CindarsHope.UI.Shop;
using UnityEngine;
using UnityEngine.Events;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace CindarsHope.Farm.Shipping
{
    internal sealed class ShippingManifestView
    {
        private static readonly Color Deep=new Color32(21,32,27,255), Surface=new Color32(29,42,35,255),
            Edge=new Color32(101,115,86,255), Ink=new Color32(238,231,214,255), Muted=new Color32(197,202,186,255),
            Amber=new Color32(242,214,157,255);
        private readonly GameObject _root;
        private readonly RectTransform _manifest;
        private readonly Text _pendingCaption,_remaining,_pending,_added,_total,_day,_status;
        private readonly Dropdown _goods;
        private readonly ScrollRect _pendingScroll;
        private readonly Button _pendingToggle;
        private bool _expanded;
        private int _pendingCount;
        private readonly InputField _quantity;
        private readonly Button _all,_confirm,_cancel;
        private readonly Action<string> _withdraw;
        private readonly Selectable[] _controls;
        private GameObject _previousFocus,_inputHost;
        private Vector2Int _viewport;

        internal ShippingManifestView(Transform host,Action<int> chooseItem,Action<string> withdraw,
            Action all,Action<string> edit,Action confirm,Action close)
        {
            _withdraw=withdraw;
            _root=new GameObject("ShippingManifestCanvas",typeof(RectTransform),typeof(Canvas),typeof(GraphicRaycaster));
            UnityEngine.SceneManagement.SceneManager.MoveGameObjectToScene(_root,host.gameObject.scene);
            _root.SetActive(false);
            var canvas=_root.GetComponent<Canvas>();
            canvas.renderMode=RenderMode.ScreenSpaceOverlay;canvas.sortingOrder=5100;
            var shade=ShopPanelLayoutUtility.MakePlate(_root.transform,"Shade",new Color32(7,16,13,204));
            shade.raycastTarget=true; ShopPanelLayoutUtility.Place(shade.rectTransform,0,0,1,1);
            var panel=Box("Manifest",shade.transform,0,0,540,602,Surface);
            _manifest=panel; VaalaraChrome.Panel(panel.GetComponent<Image>());
            panel.anchorMin=panel.anchorMax=panel.pivot=new Vector2(.5f,.5f);panel.anchoredPosition=Vector2.zero;
            var head=Box("HeadingSurface",panel,0,0,540,90,Surface);
            VaalaraChrome.Header(head.GetComponent<Image>());
            Label(panel,"Location",T("FAZENDA","FARM"),24,13,330,20,10,Amber,true);
            Label(panel,"Title",L("title"),24,32,435,44,32,Ink);
            var cross=Control(panel,"CloseDialog","×",472,23,44,44,()=>close());
            VaalaraChrome.Close((Image)cross.targetGraphic);
            var art=Rect("ShippingBinArt",panel,24,108,66,52).gameObject.AddComponent<Image>();
            art.sprite=LedgerSurface.Illustration("shipping")??host.GetComponentInChildren<SpriteRenderer>()?.sprite;
            art.preserveAspect=true; art.raycastTarget=false;art.enabled=art.sprite!=null;
            Label(panel,"FarmManifest",T("Manifesto da fazenda","Farm manifest"),105,103,409,30,23,Ink);
            _day=Label(panel,"PaymentDay","",105,133,409,24,14,Muted);
            Box("Rule",panel,24,170,492,1,Edge);

            Label(panel,"BagTitle",T("Mercadoria","Merchandise"),24,181,330,24,16,Ink,true);
            _goods=DefaultControls.CreateDropdown(new DefaultControls.Resources()).GetComponent<Dropdown>();
            _goods.name="Merchandise";
            _goods.transform.SetParent(panel,false);
            var select=(RectTransform)_goods.transform;
            select.anchorMin=select.anchorMax=select.pivot=Vector2.up;
            select.anchoredPosition=new Vector2(24,-209);select.sizeDelta=new Vector2(492,47);
            VaalaraChrome.Button((Image)_goods.targetGraphic);
            foreach(var caption in _goods.GetComponentsInChildren<Text>(true))
            {
                caption.font=CindarsHope.Core.VaalaraType.Body; caption.color=Ink;caption.fontSize=16;
            }
            _goods.template.GetComponent<Image>().color=Surface;
            var toggle=_goods.itemText.GetComponentInParent<Toggle>(true);
            if(toggle!=null && toggle.targetGraphic!=null) toggle.targetGraphic.color=Deep;
            var arrow=_goods.transform.Find("Arrow").GetComponent<Image>();
            arrow.enabled=false;
            Label(_goods.transform,"ArrowGlyph","⌄",452,0,34,44,18,Ink,false,TextAnchor.MiddleCenter);
            _goods.onValueChanged.AddListener(index=>chooseItem(index));

            Label(panel,"QuantityTitle",L("quantity"),24,276,380,24,16,Ink,true);
            var field=Box("QuantityInput",panel,24,303,119,44,Deep);
            LedgerSurface.Border(field.GetComponent<Image>(),Edge);
            _quantity=field.gameObject.AddComponent<InputField>(); _quantity.contentType=InputField.ContentType.IntegerNumber;
            _quantity.characterLimit=10;_quantity.textComponent=Label(field,"Quantity","",3,0,113,44,16,Ink,false,TextAnchor.MiddleCenter);
            _quantity.targetGraphic=field.GetComponent<Image>(); _quantity.onValueChanged.AddListener(value=>edit(value));
            _all=Control(panel,"All",L("all"),151,303,68,44,()=>all());

            var receipt=Box("Receipt",panel,24,365,492,144,new Color32(22,35,28,255));
            LedgerSurface.Border(receipt.GetComponent<Image>(),Edge);
            Label(receipt,"RemainingLabel",L("remaining"),15,8,252,25,15,Ink);
            _remaining=Label(receipt,"Remaining","",274,8,203,25,16,Ink,true,TextAnchor.MiddleRight);
            Label(receipt,"PendingLabel",T("Já na caixa","Already in the bin"),15,34,252,25,15,Ink);
            _pending=Label(receipt,"PendingGold","",274,34,203,25,16,Ink,true,TextAnchor.MiddleRight);
            Label(receipt,"AddedLabel",T("Este envio","This shipment"),15,60,252,25,15,Ink);
            _added=Label(receipt,"AddedGold","",274,60,203,25,16,Ink,true,TextAnchor.MiddleRight);
            Box("Rule",receipt,15,94,462,1,Edge);
            Label(receipt,"TotalLabel",T("Total previsto amanhã","Expected tomorrow"),15,100,273,38,19,Amber,true);
            _total=Label(receipt,"TotalGold","",289,100,188,38,19,Amber,true,TextAnchor.MiddleRight);

            _status=Label(panel,"Status","",24,510,492,30,14,Amber);
            _cancel=Control(panel,"Cancel",T("Cancelar","Cancel"),253,539,100,44,()=>close());
            _confirm=Control(panel,"Confirm",L("confirm"),361,539,155,44,()=>confirm(),true);
            _pendingToggle=Control(panel,"PackedItems","",24,587,492,36,TogglePacked);
            _pendingToggle.targetGraphic.color=Color.clear;
            _pendingCaption=_pendingToggle.GetComponentInChildren<Text>();
            _pendingCaption.alignment=TextAnchor.MiddleLeft;
            _pendingScroll=ShopPanelLayoutUtility.Scroll(panel,"PendingShipments",false);
            var list=(RectTransform)_pendingScroll.transform;
            list.anchorMin=list.anchorMax=list.pivot=Vector2.up;list.anchoredPosition=new Vector2(24,-626);list.sizeDelta=new Vector2(492,90);
            _controls=new Selectable[]{_goods,_quantity,_all,_cancel,_confirm,_pendingToggle};
        }

        internal void SetOptions(List<string> items,List<KeyValuePair<string,string>> pending)
        {
            _goods.ClearOptions(); _goods.AddOptions(items);
            _goods.interactable=items.Count>0;
            if(items.Count==0) _goods.captionText.text=L("empty");
            _pendingCount=pending.Count;
            for(int i=_pendingScroll.content.childCount-1;i>=0;i--)
            {
                var child=_pendingScroll.content.GetChild(i);
                child.SetParent(null,false);
                child.gameObject.SetActive(false);
                UnityEngine.Object.Destroy(child.gameObject);
            }
            for(int i=0;i<pending.Count;i++)
            {
                string id=pending[i].Key;
                Control(_pendingScroll.content,"Return"+i,T("Retirar · ","Withdraw · ")+pending[i].Value,0,40*i,482,38,()=>_withdraw(id));
            }
            _pendingScroll.content.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,Mathf.Max(80,pending.Count*40));
            _expanded=false;
            UpdatePacked();
        }

        private void TogglePacked(){_expanded=!_expanded;UpdatePacked();}
        private void UpdatePacked()
        {
            _pendingCaption.text=(_expanded?"▾ ":"▸ ")+T("Mercadorias já na caixa","Merchandise already in the bin")+" ("+_pendingCount+")";
            _pendingToggle.interactable=_pendingCount>0;
            _pendingScroll.gameObject.SetActive(_expanded);
            _viewport=Vector2Int.zero;
            UpdateLayout();
        }

        internal void UpdateLayout()
        {
            var viewport=new Vector2Int(Screen.width,Screen.height);
            if(_viewport==viewport)return;
            _viewport=viewport;
            float height=_expanded?732:643;
            _manifest.sizeDelta=new Vector2(540,height);
            _manifest.localScale=Vector3.one*Mathf.Min(1f,(viewport.x-16f)/540,(viewport.y-16f)/height);
        }

        internal void Show()
        {
            UpdateLayout(); _previousFocus=EventSystem.current?.currentSelectedGameObject;
            if(_inputHost!=null)_inputHost.SetActive(EventSystem.current==null);
            _root.SetActive(true);
            if(EventSystem.current==null)
            {
                _inputHost=new GameObject("ManifestEventSystem",typeof(EventSystem),typeof(StandaloneInputModule));
                _inputHost.transform.SetParent(_root.transform,false);
            }
            EventSystem.current?.SetSelectedGameObject(_cancel.gameObject);
        }

        internal void Hide()
        {
            if(_root==null)return;
            if(EventSystem.current?.currentSelectedGameObject!=null && EventSystem.current.currentSelectedGameObject.transform.IsChildOf(_root.transform))
                EventSystem.current.SetSelectedGameObject(null);
            _root.SetActive(false);
            if(_previousFocus!=null && _previousFocus.activeInHierarchy) EventSystem.current?.SetSelectedGameObject(_previousFocus);
            _previousFocus=null;
        }

        internal void Dispose(){if(_root!=null) UnityEngine.Object.Destroy(_root);}
        internal void SetQuantity(int value)=>_quantity.SetTextWithoutNotify(value>0?value.ToString():"");
        internal void ShowStatus(string message)=>_status.text=message;

        internal void Render(ItemDataSO item,int index,int count,int eligible,int inBag,int quantity,int? total,ShippingManifestPreview? preview)
        {
            bool valid=preview.HasValue;
            _goods.SetValueWithoutNotify(index);
            if(count==0)_goods.captionText.text=L("empty");
            _quantity.interactable=eligible>0;
            _all.interactable=eligible>0&&quantity!=eligible;_confirm.interactable=valid;
            KeepFocusWithinManifest();
            _remaining.text=valid?preview.Value.RemainingQuantity+T(" un."," units"):"—";
            _pending.text=total.HasValue?string.Format(L("coins"),total.Value-(valid?preview.Value.AddedGold:0)):"—";
            _added.text=valid?"+"+string.Format(L("coins"),preview.Value.AddedGold):"—";
            _total.text=total.HasValue?string.Format(L("coins"),total.Value):"—";
            _day.text=valid?string.Format(L("day"),preview.Value.PaymentDay):L("tomorrow");
            _status.text=item!=null&&!valid?(quantity<1||quantity>eligible?string.Format(L("range"),eligible):L("unavailable")):"";
        }

        private void KeepFocusWithinManifest()
        {
            Selectable first=null,last=null;
            foreach(var control in _controls)
            {
                if(!control.interactable)continue;
                if(first==null)first=control;
                if(last!=null)Connect(last,control);
                last=control;
            }
            Connect(last,first);
            var selected=EventSystem.current?.currentSelectedGameObject?.GetComponent<Selectable>();
            if(selected!=null&&!selected.interactable&&selected.transform.IsChildOf(_root.transform))
                EventSystem.current.SetSelectedGameObject(_cancel.gameObject);
        }
        private static void Connect(Selectable from,Selectable to)
        {
            var a=from.navigation;a.mode=Navigation.Mode.Explicit;a.selectOnDown=a.selectOnRight=to;from.navigation=a;
            var b=to.navigation;b.mode=Navigation.Mode.Explicit;b.selectOnUp=b.selectOnLeft=from;to.navigation=b;
        }
        private static string L(string key)=>LocalizationService.Get("ui.shipping."+key);
        private static string T(string pt,string en)=>LocalizationService.Text(pt,en);
        private static RectTransform Rect(string name,Transform parent,float x,float y,float w,float h)
        {
            var r=new GameObject(name,typeof(RectTransform)).GetComponent<RectTransform>();
            r.SetParent(parent,false);r.anchorMin=r.anchorMax=r.pivot=Vector2.up;r.anchoredPosition=new Vector2(x,-y);r.sizeDelta=new Vector2(w,h);return r;
        }
        private static RectTransform Box(string name,Transform parent,float x,float y,float w,float h,Color color)
        {
            var r=Rect(name,parent,x,y,w,h);r.gameObject.AddComponent<Image>().color=color;return r;
        }
        private static Text Label(Transform parent,string name,string value,float x,float y,float w,float h,int size,Color tint,bool bold=false,TextAnchor align=TextAnchor.MiddleLeft)
        {
            var text=Rect(name,parent,x,y,w,h).gameObject.AddComponent<Text>();
            text.font=size>=19?CindarsHope.Core.VaalaraType.Heading:CindarsHope.Core.VaalaraType.Body;
            text.fontSize=size;text.fontStyle=bold?FontStyle.Bold:FontStyle.Normal;text.alignment=align;text.color=tint;text.raycastTarget=false;text.text=value;return text;
        }
        private static Button Control(Transform parent,string name,string value,float x,float y,float w,float h,UnityAction click,bool primary=false)
        {
            var r=Box(name,parent,x,y,w,h,Color.white);var image=r.GetComponent<Image>();
            if(primary)VaalaraChrome.Primary(image);else VaalaraChrome.Button(image);
            var button=r.gameObject.AddComponent<Button>();button.targetGraphic=image;button.onClick.AddListener(click);
            Label(r,"Caption",value,2,0,w-4,h,16,primary?Deep:Ink,primary,TextAnchor.MiddleCenter);return button;
        }
    }
}
