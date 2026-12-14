using System.Collections.Generic;
using CindarsHope.Core;
using UnityEngine;
using UnityEngine.UI;

namespace CindarsHope.UI.HUD
{
    // Canvas renders before the modal scrim. Replay the live HUD using the same coordinates and
    // strings as the interactive draw pass, so it remains visible through the shade.
    internal sealed class HudUnderlay
    {
        private readonly Canvas _canvas;
        private readonly List<Image> _plates = new List<Image>();
        private readonly List<Text> _labels = new List<Text>();
        private int _plateCount, _labelCount;
        private float _scale;

        internal HudUnderlay(Transform owner)
        {
            var go = new GameObject("HUD behind dialogs",typeof(RectTransform),typeof(Canvas));
            var root = (RectTransform)go.transform;
            root.SetParent(owner,false);
            root.anchorMin=Vector2.zero;root.anchorMax=Vector2.one;
            root.offsetMin=root.offsetMax=Vector2.zero;
            _canvas = go.GetComponent<Canvas>();
            _canvas.overrideSorting=true;
            _canvas.sortingOrder=-32700;
            SetVisible(false);
        }

        internal void SetVisible(bool visible)
        {
            if(_canvas.enabled!=visible)_canvas.enabled=visible;
        }
        internal void Begin(float scale)
        {
            _scale=scale/Mathf.Max(.01f,_canvas.rootCanvas.scaleFactor);
            _plateCount=_labelCount=0;
        }
        internal void End()
        {
            for(int i=_plateCount;i<_plates.Count;i++)_plates[i].enabled=false;
            for(int i=_labelCount;i<_labels.Count;i++)_labels[i].enabled=false;
        }
        private T Next<T>(List<T> pool,int index,Rect rect) where T:Graphic
        {
            if(index==pool.Count)
            {
                var go=new GameObject(typeof(T).Name,typeof(RectTransform));
                go.transform.SetParent(_canvas.transform,false);
                var graphic=go.AddComponent<T>();graphic.raycastTarget=false;
                graphic.rectTransform.pivot=graphic.rectTransform.anchorMin=graphic.rectTransform.anchorMax=new Vector2(0,1);
                pool.Add(graphic);
            }
            T element=pool[index];
            element.enabled=true;
            var rt=element.rectTransform;
            rt.anchoredPosition=new Vector2(rect.x,-rect.y)*_scale;
            rt.sizeDelta=rect.size*_scale;
            int order=_plateCount+_labelCount-1;
            if(rt.GetSiblingIndex()!=order)rt.SetSiblingIndex(order);
            return element;
        }
        internal void Plate(Rect rect,Color color)=>Next(_plates,_plateCount++,rect).color=color;
        internal void Label(Rect rect,string value,int size,Color color,bool heading,bool bold=false)
        {
            var label=Next(_labels,_labelCount++,rect);
            label.font=heading?VaalaraType.Heading:VaalaraType.Body;
            label.fontStyle=bold?FontStyle.Bold:FontStyle.Normal;
            label.fontSize=Mathf.Max(1,Mathf.RoundToInt(size*_scale));
            label.alignment=TextAnchor.MiddleLeft;label.color=color;label.text=value;
        }
    }
}
