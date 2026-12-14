using CindarsHope.Localization;
using UnityEngine;

namespace CindarsHope.UI
{
    internal static class VaalaraPanelStyle
    {
        internal static readonly Color Surface = new Color32(29, 42, 35, 255);
        internal static readonly Color Deep = new Color32(16, 26, 23, 255);
        internal static readonly Color Edge = new Color32(69, 86, 73, 255);
        internal static readonly Color Ink = new Color32(238, 231, 214, 255);
        internal static readonly Color Muted = new Color32(187, 196, 178, 255);
        internal static readonly Color Amber = new Color32(237, 200, 119, 255);
        internal static readonly Color Alert = new Color32(243, 180, 144, 255);
        internal static readonly Color Selection = new Color32(59, 71, 52, 255);
        private static GUIStyle _type;

        internal static string T(string pt, string en) => LocalizationService.Text(pt, en);
        internal static bool Narrow => Screen.width < Screen.height;
        internal static void Fill(Rect r, Color c)
        {
            var old = GUI.color; GUI.color = c; GUI.DrawTexture(r, Texture2D.whiteTexture); GUI.color = old;
        }

        internal static void Text(Rect r, string s, int size, Color c, bool bold = false, TextAnchor align = TextAnchor.MiddleLeft)
        {
            if (_type == null) _type = new GUIStyle(GUI.skin.label) { wordWrap = true, clipping = TextClipping.Clip, padding = new RectOffset() };
            _type.font = size>=19 ? CindarsHope.Core.VaalaraType.Heading : CindarsHope.Core.VaalaraType.Body;
            _type.fontSize = size;
            _type.fontStyle = bold ? FontStyle.Bold : FontStyle.Normal;
            _type.alignment = align;
            _type.normal.textColor = c;
            GUI.Label(r, s, _type);
        }

        internal static bool Header(float width, string title, bool back=false,bool closeFocused=false)
        {
            var rect=new Rect(0,0,width,Narrow?91:99);
            VaalaraChrome.DrawHeader(rect);
            float pad=Narrow?15:25;
            string scene=UnityEngine.SceneManagement.SceneManager.GetActiveScene().name;
            string place=scene=="FarmScene"?T("FAZENDA","FARM"):scene=="TownScene"?"CINDAR’S HOPE":"VAALARA";
            Text(new Rect(pad,Narrow?16:23,width-105,20),place,11,Amber,true);
            Text(new Rect(pad,Narrow?34:40,width-104,44),title,31,Ink);
            var close=new Rect(width-pad-44,(rect.height-44)/2,44,44);
            if(closeFocused && Event.current.type==EventType.Repaint)
            {
                var outer=new Rect(close.x-4,close.y-4,close.width+8,close.height+8);
                GUI.DrawTexture(outer,Texture2D.whiteTexture,ScaleMode.StretchToFill,true,0,Amber,2,outer.width/2);
            }
            return Button(close,back?"←":"×");
        }

        internal static bool Button(Rect r, string s, bool enabled = true, bool focus = false, bool destructive = false)
        {
            if (s=="×" || s=="←") VaalaraChrome.DrawClose(r);
            else if (focus && enabled) VaalaraChrome.DrawPrimary(r);
            else VaalaraChrome.DrawButton(r);
            Text(new Rect(r.x+3,r.y+1,r.width-6,r.height-2),s,s=="×"?21:14,
                !enabled?Muted:focus?Deep:destructive?Alert:Ink,focus,TextAnchor.MiddleCenter);
            return enabled && GUI.Button(r, GUIContent.none, GUIStyle.none);
        }

        internal static void Icon(Rect rect, Sprite sprite)
        {
            if (sprite == null) return;
            var uv = UnityEngine.Sprites.DataUtility.GetOuterUV(sprite);
            var scale = Mathf.Min(rect.width / sprite.rect.width, rect.height / sprite.rect.height);
            var size = sprite.rect.size * scale;
            GUI.DrawTextureWithTexCoords(new Rect(rect.center - size / 2, size), sprite.texture, new Rect(uv.x, uv.y, uv.z - uv.x, uv.w - uv.y));
        }

    }
}
