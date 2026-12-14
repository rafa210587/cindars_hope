using CindarsHope.Localization;
using UnityEngine;
using UnityEngine.UI;

namespace CindarsHope.UI.Shop
{
    public static class ShopPanelLayoutUtility
    {
        internal static Button Control(Transform parent,string name,Color plateColor,Color ink,out Text label,System.Action action)
        {
            var plate=MakePlate(parent,name,plateColor);
            VaalaraChrome.Button(plate);
            plate.raycastTarget=true;
            var button=plate.gameObject.AddComponent<Button>(); button.targetGraphic=plate;
            label=MakeLabel(plate.transform,"Label",16,ink);
            label.alignment=TextAnchor.MiddleCenter;
            Place(label.rectTransform,0,0,1,1);
            button.onClick.AddListener(()=>action());
            return button;
        }

        internal static ScrollRect Scroll(Transform parent,string name,bool rows)
        {
            var plate=MakePlate(parent,name,new Color32(16,29,24,255));
            plate.raycastTarget=true;
            plate.gameObject.AddComponent<RectMask2D>();
            var scroll=plate.gameObject.AddComponent<ScrollRect>();
            scroll.viewport=plate.rectTransform; scroll.horizontal=false; scroll.movementType=ScrollRect.MovementType.Clamped;
            scroll.scrollSensitivity=36;
            var content=(RectTransform)new GameObject("Content",typeof(RectTransform)).transform;
            content.SetParent(plate.transform,false);
            content.anchorMin=new Vector2(0,1);content.anchorMax=Vector2.one;content.pivot=new Vector2(.5f,1);
            content.anchoredPosition=Vector2.zero;content.sizeDelta=new Vector2(-8,0);
            scroll.content=content;
            if(rows)
            {
                var group=content.gameObject.AddComponent<VerticalLayoutGroup>();
                group.childControlWidth=true; group.childForceExpandWidth=true;
                group.childControlHeight=false; group.childForceExpandHeight=false;group.spacing=5;group.padding=new RectOffset(2,2,5,5);
                content.gameObject.AddComponent<ContentSizeFitter>().verticalFit=ContentSizeFitter.FitMode.PreferredSize;
            }
            return scroll;
        }

        internal static Text MakeLabel(Transform parent,string name,int size,Color color)
        {
            var obj=new GameObject(name,typeof(RectTransform),typeof(Text));
            obj.transform.SetParent(parent,false);
            var text=obj.GetComponent<Text>();
            text.font=CindarsHope.Core.VaalaraType.Body;
            text.fontSize=size;
            text.color=color;
            text.alignment=TextAnchor.MiddleLeft;
            text.raycastTarget=false;
            return text;
        }

        internal static Image MakePlate(Transform parent,string name,Color color)
        {
            var obj=new GameObject(name,typeof(RectTransform),typeof(Image));
            obj.transform.SetParent(parent,false);
            var plate=obj.GetComponent<Image>();
            plate.color=color;
            plate.raycastTarget=false;
            return plate;
        }

        internal static void Place(RectTransform rect,float left,float bottom,float right,float top)
        {
            if (rect == null) return;
            rect.anchorMin = new Vector2(left,bottom);
            rect.anchorMax = new Vector2(right,top);
            rect.offsetMin = Vector2.zero;
            rect.offsetMax = Vector2.zero;
        }

        private const float MinPanelWidth = 720f;
        private const float MaxPanelWidth = 1100f;
        private const float WidthFraction = 0.75f;
        private const float HeightFraction = 0.80f;

        public static Text EnsureResponsiveLayout(RectTransform panel, Transform itemsContainer, Text detailsText)
        {
            if (panel != null)
            {
                var targetW = Mathf.Clamp(Screen.width * WidthFraction, MinPanelWidth, MaxPanelWidth);
                var targetH = Mathf.Max(Screen.height * HeightFraction, 480f);
                panel.sizeDelta = new Vector2(targetW, targetH);
            }

            if (itemsContainer is RectTransform content && content.GetComponentInParent<ScrollRect>(true) == null)
            {
                WrapItemsInScrollViewport(content, panel);
            }

            return detailsText != null ? detailsText : CreateDetailsText(panel);
        }

        public static void ConfigureFeedback(Text feedback)
        {
            if (feedback == null) return;
            var rect = feedback.rectTransform;
            rect.anchorMin = new Vector2(0, 0);
            rect.anchorMax = new Vector2(1, 0);
            rect.pivot = new Vector2(0.5f, 0);
            rect.anchoredPosition = new Vector2(0, 56);
            rect.sizeDelta = new Vector2(-40, 62);
            feedback.horizontalOverflow = HorizontalWrapMode.Wrap;
            feedback.verticalOverflow = VerticalWrapMode.Overflow;
            feedback.alignment = TextAnchor.UpperLeft;
        }

        private static void WrapItemsInScrollViewport(RectTransform content, RectTransform panel)
        {
            var listW = panel != null ? panel.sizeDelta.x - 40f : 480f;
            var listH = panel != null ? panel.sizeDelta.y - 300f : 280f;
            var parent = content.parent;
            var viewportObject = new GameObject("ItemsScroll_Runtime", typeof(RectTransform), typeof(CanvasRenderer), typeof(Image), typeof(RectMask2D), typeof(ScrollRect));
            viewportObject.transform.SetParent(parent, false);
            var viewport = viewportObject.GetComponent<RectTransform>();
            viewport.anchoredPosition = new Vector2(0f, 82f);
            viewport.sizeDelta = new Vector2(listW, listH);
            viewportObject.GetComponent<Image>().color = new Color(0.06f, 0.07f, 0.09f, 0.75f);

            content.SetParent(viewport, false);
            content.anchorMin = new Vector2(0f, 1f);
            content.anchorMax = new Vector2(1f, 1f);
            content.pivot = new Vector2(0.5f, 1f);
            content.anchoredPosition = Vector2.zero;
            content.sizeDelta = Vector2.zero;
            var fitter = content.GetComponent<ContentSizeFitter>() ?? content.gameObject.AddComponent<ContentSizeFitter>();
            fitter.verticalFit = ContentSizeFitter.FitMode.PreferredSize;

            var scroll = viewportObject.GetComponent<ScrollRect>();
            scroll.viewport = viewport;
            scroll.content = content;
            scroll.horizontal = false;
            scroll.vertical = true;
            scroll.movementType = ScrollRect.MovementType.Clamped;
            scroll.scrollSensitivity = 24f;
        }

        private static Text CreateDetailsText(RectTransform panel)
        {
            if (panel == null)
            {
                return null;
            }

            var detailsObject = new GameObject("Details_Runtime", typeof(RectTransform), typeof(CanvasRenderer), typeof(Text));
            detailsObject.transform.SetParent(panel, false);
            var rect = detailsObject.GetComponent<RectTransform>();
            rect.anchorMin = new Vector2(0, 0);
            rect.anchorMax = new Vector2(1, 0);
            rect.pivot = new Vector2(0.5f, 0);
            rect.anchoredPosition = new Vector2(0f, 125f);
            rect.sizeDelta = new Vector2(-40f, 100f);
            var details = detailsObject.GetComponent<Text>();
            details.font = CindarsHope.Core.VaalaraType.Body;
            details.fontSize = 14;
            details.alignment = TextAnchor.UpperLeft;
            details.color = Color.white;
            details.text = LocalizationService.Display("Selecione um item para ver detalhes.");
            return details;
        }
    }
}
