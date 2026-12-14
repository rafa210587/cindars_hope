using UnityEngine;
using CindarsHope.UI;
using UnityEngine.UI;

namespace CindarsHope.Core
{
    /// <summary>Responsive centered card used by the prototype's action dialogs.</summary>
    public sealed class VaalaraActionCard : MonoBehaviour
    {
        private RectTransform _rect;
        private Vector2 _ideal;
        private Vector2 _lastParentSize;
        private GameObject _shade;
        private static readonly Color Ink = new Color32(238,231,214,255);
        public static readonly Color Forest = new Color32(29,42,35,255);
        public static readonly Color ActionColor = new Color32(38,53,43,255);
        public static readonly Color FocusColor = new Color32(65,85,64,255);

        public static void Fit(RectTransform panel,float width,float height,bool backdrop=false)
        {
            if (panel == null || !(panel.parent is RectTransform)) return;
            var card=panel.GetComponent<VaalaraActionCard>() ?? panel.gameObject.AddComponent<VaalaraActionCard>();
            card._rect=panel;
            card._ideal=new Vector2(width,height);
            card.Resize(true);
            var image=panel.GetComponent<Image>();
            if(image!=null)
            {
                VaalaraChrome.Panel(image);
            }
            if(backdrop && card._shade==null)
            {
                card._shade=new GameObject("DialogShade",typeof(RectTransform),typeof(Image));
                var rect=(RectTransform)card._shade.transform;
                rect.SetParent(panel.parent,false);
                rect.SetSiblingIndex(panel.GetSiblingIndex());
                SetArea(rect,0,0,1,1);
                card._shade.GetComponent<Image>().color=new Color32(7,16,13,204);
                card._shade.SetActive(card.isActiveAndEnabled);
            }
        }

        private void OnEnable() { if(_shade!=null) _shade.SetActive(true); }
        private void OnDisable() { if(_shade!=null) _shade.SetActive(false); }
        private void OnDestroy() { if(_shade!=null) Destroy(_shade); }
        private void LateUpdate() => Resize(false);

        private void Resize(bool force)
        {
            if (_rect==null || !(_rect.parent is RectTransform parent)) return;
            Vector2 size=parent.rect.size;
            if (!force && size==_lastParentSize) return;
            _lastParentSize=size;
            _rect.anchorMin=_rect.anchorMax=_rect.pivot=new Vector2(.5f,.5f);
            _rect.anchoredPosition=Vector2.zero;
            _rect.sizeDelta=new Vector2(Mathf.Min(_ideal.x,Mathf.Max(1,size.x-20)),
                Mathf.Min(_ideal.y,Mathf.Max(1,size.y*.86f)));
        }

        public static void ButtonStyle(Button button)
        {
            if (button==null) return;
            if(button.targetGraphic is Image fill) VaalaraChrome.Button(fill);
            var text=button.GetComponentInChildren<Text>(true);
            if (text==null) return;
            text.font=VaalaraType.Body;
            text.fontSize=16;
            text.color=Ink;
            text.alignment=TextAnchor.MiddleLeft;
            text.raycastTarget=false;
            var rect=text.rectTransform;
            rect.anchorMin=Vector2.zero;rect.anchorMax=Vector2.one;
            rect.offsetMin=new Vector2(14,0);rect.offsetMax=new Vector2(-12,0);
        }

        public static void SetArea(RectTransform rect,float left,float bottom,float right,float top,int inset=0)
        {
            rect.anchorMin=new Vector2(left,bottom);rect.anchorMax=new Vector2(right,top);
            rect.offsetMin=new Vector2(inset,0);rect.offsetMax=new Vector2(-inset,0);
        }

        public static Text Heading(Transform parent,string id,string value,int fontSize)
        {
            var go=new GameObject(id,typeof(RectTransform),typeof(Text));
            go.transform.SetParent(parent,false);
            var text=go.GetComponent<Text>();
            text.font=VaalaraType.Heading;text.color=Ink;text.fontSize=fontSize;
            text.alignment=TextAnchor.MiddleLeft;text.raycastTarget=false;text.text=value;
            return text;
        }
    }
}
