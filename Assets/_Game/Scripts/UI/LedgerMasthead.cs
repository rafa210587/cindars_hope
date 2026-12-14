using System;
using CindarsHope.Core;
using CindarsHope.Localization;
using UnityEngine;
using UnityEngine.UI;
using static CindarsHope.UI.Shop.ShopPanelLayoutUtility;

namespace CindarsHope.UI
{
    // The header sits above the body so existing lists retain their viewport and keyboard focus.
    internal sealed class LedgerMasthead
    {
        private readonly RectTransform _body, _bar;
        private readonly Text _location, _title, _cross;
        private readonly Button _close;
        private readonly string _pt, _en, _placePt, _placeEn;
        private readonly float _maxWidth;

        public LedgerMasthead(RectTransform body, float maxWidth, string pt, string en, string placePt, string placeEn, Action close)
        {
            _body = body;
            _maxWidth = maxWidth;
            _pt = pt;
            _en = en;
            _placePt = placePt;
            _placeEn = placeEn;
            _bar = MakePlate(body, "DialogHeader", new Color32(36,52,42,255)).rectTransform;
            VaalaraChrome.Panel(_body.GetComponent<Image>());
            VaalaraChrome.Header(_bar.GetComponent<Image>());
            _bar.anchorMin = new Vector2(0,1);
            _bar.anchorMax = Vector2.one;
            _bar.pivot = new Vector2(.5f,0);
            _bar.anchoredPosition = Vector2.zero;
            _location = MakeLabel(_bar,"Region",11,new Color32(230,202,140,255));
            _location.fontStyle = FontStyle.Bold;
            _title = MakeLabel(_bar,"DialogTitle",32,new Color32(239,234,216,255));
            _title.font = VaalaraType.Heading;
            _close = Control(_bar,"CloseDialog",new Color32(54,72,58,255),_title.color,out _cross,close);
            VaalaraChrome.Close((Image)_close.targetGraphic);
            _cross.text = "×";
            var rule = MakePlate(_bar,"Rule",new Color32(76,90,74,255)).rectTransform;
            rule.anchorMin = Vector2.zero;
            rule.anchorMax = Vector2.right;
            rule.pivot = new Vector2(.5f,0);
            rule.sizeDelta = new Vector2(0,1);
        }

        public void SetLocation(string place) => _location.text=place;

        public void AddBackdrop()
        {
            void Shade(string name,Vector2 min,Vector2 max,Vector2 pivot,Vector2 size)
            {
                var image=MakePlate(_body,name,new Color32(7,16,13,204));
                image.raycastTarget=true;
                var rect=image.rectTransform;
                rect.SetAsFirstSibling();
                rect.anchorMin=min; rect.anchorMax=max; rect.pivot=pivot;
                rect.anchoredPosition=Vector2.zero;
                rect.sizeDelta=size;
            }
            Shade("BackdropLeft",Vector2.zero,Vector2.up,new Vector2(1,.5f),new Vector2(16000,0));
            Shade("BackdropRight",Vector2.right,Vector2.one,new Vector2(0,.5f),new Vector2(16000,0));
            Shade("BackdropTop",new Vector2(.5f,1),new Vector2(.5f,1),new Vector2(.5f,0),new Vector2(32000,16000));
            Shade("BackdropBottom",new Vector2(.5f,0),new Vector2(.5f,0),new Vector2(.5f,1),new Vector2(32000,16000));
        }

        public void Layout(bool skillBook=false,bool market=false,bool chest=false)
        {
            var unit = 1f / Mathf.Max(.01f,_body.GetComponentInParent<Canvas>().rootCanvas.scaleFactor);
            bool compact = Screen.width < 740;
            float header = (chest?(compact?99:120):compact ? (skillBook||market?91:72) : 98) * unit;
            _bar.sizeDelta = new Vector2(0,header);
            _body.sizeDelta = new Vector2(Mathf.Min(_maxWidth,Screen.width - (compact ? 16 : 40))*unit,
                Mathf.Max(260,Mathf.Min(850,Screen.height * (compact && !skillBook ? .92f : .84f)))*unit - header);
            _body.anchoredPosition = new Vector2(0,-header*.5f);
            float inset = (compact ? 16 : 24)*unit;
            void Align(Text label, float bottom, float top)
            {
                var r=label.rectTransform;
                Place(r,0,bottom,1,top);
                r.offsetMin=new Vector2(inset,0);
                r.offsetMax=new Vector2(-66*unit,0);
            }
            Align(_location,.54f,.82f);
            Align(_title,.10f,.60f);
            _title.fontSize = Mathf.RoundToInt((compact && !skillBook && !market ? 25 : 32)*unit);
            _location.fontSize = Mathf.RoundToInt(11*unit);
            _cross.fontSize = Mathf.RoundToInt(24*unit);
            _location.text = LocalizationService.Text(_placePt,_placeEn);
            _title.text = LocalizationService.Text(_pt,_en);
            var closeRect = (RectTransform)_close.transform;
            closeRect.anchorMin=closeRect.anchorMax=new Vector2(1,.5f);
            closeRect.anchoredPosition=new Vector2(-inset-20*unit,0);
            closeRect.sizeDelta = Vector2.one*42*unit;
        }
    }
}
