using UnityEngine;
using UnityEngine.UI;

namespace CindarsHope.UI
{
    /// <summary>Shared nine-sliced dialog surfaces from prototipo/estilo.css, in CSS pixels.</summary>
    internal static class VaalaraChrome
    {
        private enum Surface { Panel, Header, Button, Close, Primary }
        private static readonly Sprite[] Sprites = new Sprite[5];
        private static Sprite _shadow;
        private const int Cap = 10;

        internal static void Panel(Image image)
        {
            Apply(image, Surface.Panel);
            if(image==null || image.transform.Find("Dialog penumbra")!=null)return;
            var go=new GameObject("Dialog penumbra",typeof(RectTransform),typeof(Image),typeof(LayoutElement));
            var rt=(RectTransform)go.transform;
            rt.SetParent(image.transform,false);rt.SetAsFirstSibling();
            rt.anchorMin=Vector2.zero;rt.anchorMax=Vector2.one;
            rt.offsetMin=new Vector2(-64,-88);rt.offsetMax=new Vector2(64,48);
            go.GetComponent<LayoutElement>().ignoreLayout=true;
            var shadow=go.GetComponent<Image>();shadow.sprite=Shadow();shadow.type=Image.Type.Sliced;
            shadow.raycastTarget=false;
        }
        internal static void Header(Image image) => Apply(image, Surface.Header);
        internal static void Button(Image image) => Apply(image, Surface.Button);
        internal static void Close(Image image) => Apply(image, Surface.Close);
        internal static void Primary(Image image) => Apply(image, Surface.Primary);
        internal static void DrawPanel(Rect rect)
        {
            if(Event.current.type!=EventType.Repaint)return;
            DrawSlices(new Rect(rect.x-64,rect.y-48,rect.width+128,rect.height+136),Shadow());
            Draw(rect, Surface.Panel);
        }
        internal static void DrawHeader(Rect rect) => Draw(rect, Surface.Header);
        internal static void DrawButton(Rect rect) => Draw(rect, Surface.Button);
        internal static void DrawClose(Rect rect) => Draw(rect, Surface.Close);
        internal static void DrawPrimary(Rect rect) => Draw(rect, Surface.Primary);

        private static float _thumbOffset;
        internal static Vector2 BeginScroll(Rect viewport,Vector2 offset,Rect content)
        {
            float overflow=Mathf.Max(0,content.height-viewport.height);
            if(overflow>0 && viewport.height>0)
            {
                var track=new Rect(viewport.xMax-12,viewport.y,12,viewport.height);
                float height=Mathf.Clamp(viewport.height*viewport.height/content.height,24,viewport.height);
                float travel=track.height-height;
                offset.y=Mathf.Clamp(offset.y,0,overflow);
                var thumb=new Rect(track.x+2,track.y+travel*offset.y/overflow,8,height);
                var evt=Event.current;
                int id=GUIUtility.GetControlID(FocusType.Passive,track);
                if(evt.type==EventType.MouseDown && evt.button==0 && track.Contains(evt.mousePosition))
                {
                    GUIUtility.hotControl=id;
                    _thumbOffset=thumb.Contains(evt.mousePosition)?evt.mousePosition.y-thumb.y:height*.5f;
                }
                if(GUIUtility.hotControl==id)
                {
                    if(evt.type==EventType.MouseDown || evt.type==EventType.MouseDrag)
                    {
                        offset.y=Mathf.Clamp01((evt.mousePosition.y-track.y-_thumbOffset)/Mathf.Max(1,travel))*overflow;
                        evt.Use();
                    }
                    else if(evt.type==EventType.MouseUp){GUIUtility.hotControl=0;evt.Use();}
                }
                if(evt.type==EventType.Repaint)
                {
                    GUI.DrawTexture(track,Texture2D.whiteTexture,ScaleMode.StretchToFill,true,0,new Color32(32,34,32,255),0,0);
                    GUI.DrawTexture(thumb,Texture2D.whiteTexture,ScaleMode.StretchToFill,true,0,new Color32(154,155,152,255),0,5);
                }
                viewport.width-=12;
            }
            return GUI.BeginScrollView(viewport,offset,content,false,false,GUIStyle.none,GUIStyle.none);
        }

        private static void Apply(Image image, Surface surface)
        {
            if (image == null) return;
            image.sprite = Get(surface);
            image.color = Color.white;
            image.type = surface == Surface.Close ? Image.Type.Simple : Image.Type.Sliced;
        }

        private static Sprite Get(Surface surface)
        {
            int i = (int)surface;
            if (Sprites[i] != null) return Sprites[i];
            int width = surface == Surface.Header ? 128 : 36, height = 36;
            int radius = surface == Surface.Close ? 18 : surface == Surface.Panel ? 9 :
                surface == Surface.Header ? 8 : surface == Surface.Primary ? 2 : 5;
            Color fill = new Color32(29,42,35,255), edge = new Color32(124,129,98,255);
            if (surface == Surface.Button) { fill = new Color32(38,53,43,255); edge = new Color32(87,99,79,255); }
            if (surface == Surface.Close) { fill = new Color32(35,49,39,255); edge = new Color32(70,82,73,255); }
            if (surface == Surface.Primary) { fill = new Color32(232,206,148,255); edge = new Color32(241,219,169,255); }
            var pixels = new Color32[width * height];
            for (int y = 0; y < height; y++)
            for (int x = 0; x < width; x++)
            {
                float px = x + .5f, py = y + .5f;
                float cx = Mathf.Abs(px - width*.5f) - width*.5f + radius;
                float cy = Mathf.Abs(py - height*.5f) - height*.5f + radius;
                if (surface == Surface.Header && py < height*.5f) cy = radius - py;
                float d = Mathf.Min(Mathf.Max(cx,cy),0) + new Vector2(Mathf.Max(cx,0), Mathf.Max(cy,0)).magnitude - radius;
                Color baseColor = fill;
                if (surface == Surface.Header)
                {
                    baseColor = Color.Lerp(new Color32(44,60,47,255),new Color32(32,45,37,255),px/width);
                    if (py < radius) d = -Mathf.Min(px,width-px,py);
                    edge = py < 1 ? new Color32(70,82,73,255) : new Color32(124,129,98,255);
                }
                Color color = Color.Lerp(baseColor, edge, Mathf.Clamp01(d + 1.5f));
                color.a = Mathf.Clamp01(.5f - d);
                pixels[y*width+x] = color;
            }
            var tex = new Texture2D(width,height,TextureFormat.RGBA32,false) {
                name = "Vaalara " + surface, hideFlags = HideFlags.HideAndDontSave,
                wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Point
            };
            tex.SetPixels32(pixels); tex.Apply(false,true);
            var sprite = Sprite.Create(tex,new Rect(0,0,width,height),new Vector2(.5f,.5f),100,0,
                SpriteMeshType.FullRect,new Vector4(Cap,Cap,Cap,Cap));
            sprite.hideFlags = HideFlags.HideAndDontSave;
            return Sprites[i] = sprite;
        }

        private static void Draw(Rect rect, Surface surface)
        {
            if (Event.current.type != EventType.Repaint || rect.width <= 0 || rect.height <= 0) return;
            var sprite=Get(surface);
            if (surface == Surface.Close) { GUI.DrawTexture(rect,sprite.texture); return; }
            DrawSlices(rect,sprite);
        }

        private static Sprite Shadow()
        {
            if(_shadow!=null)return _shadow;
            const int w=160,h=168;
            var pixels=new Color32[w*h];
            for(int y=0;y<h;y++)
            for(int x=0;x<w;x++)
            {
                // Interior is punched out so the same surface works as a non-interactive uGUI child.
                if(x>=64 && x<w-64 && y>=88 && y<h-48)continue;
                float dx=Mathf.Max(64-x,Mathf.Max(0,x-(w-64)));
                float dy=Mathf.Max(64-y,Mathf.Max(0,y-(h-72)));
                float amount=.45f*Mathf.Exp(-(dx*dx+dy*dy)/(2*29*29));
                pixels[y*w+x]=new Color(0,0,0,amount);
            }
            var tex=new Texture2D(w,h,TextureFormat.RGBA32,false) {name="Vaalara modal shadow",
                hideFlags=HideFlags.HideAndDontSave,filterMode=FilterMode.Bilinear,wrapMode=TextureWrapMode.Clamp};
            tex.SetPixels32(pixels);tex.Apply(false,true);
            _shadow=Sprite.Create(tex,new Rect(0,0,w,h),new Vector2(.5f,.5f),100,0,SpriteMeshType.FullRect,new Vector4(64,88,64,48));
            _shadow.hideFlags=HideFlags.HideAndDontSave;
            return _shadow;
        }

        private static void DrawSlices(Rect rect,Sprite sprite)
        {
            var texture=sprite.texture;
            Vector4 border=sprite.border;
            float left=Mathf.Min(border.x,rect.width*.5f),right=Mathf.Min(border.z,rect.width*.5f);
            float top=Mathf.Min(border.w,rect.height*.5f),bottom=Mathf.Min(border.y,rect.height*.5f);
            float l=border.x/texture.width,r=border.z/texture.width,t=border.w/texture.height,b=border.y/texture.height;
            for (int row = 0; row < 3; row++)
            for (int col = 0; col < 3; col++)
            {
                var dest = new Rect(rect.x + (col == 0 ? 0 : col == 1 ? left : rect.width-right),
                    rect.y + (row == 0 ? 0 : row == 1 ? top : rect.height-bottom),
                    col == 1 ? rect.width-left-right : col==0?left:right, row == 1 ? rect.height-top-bottom : row==0?top:bottom);
                var uv = new Rect(col == 0 ? 0 : col == 1 ? l : 1-r, row == 0 ? 1-t : row == 1 ? b : 0,
                    col == 1 ? 1-l-r : col==0?l:r,row == 1 ? 1-t-b : row==0?t:b);
                GUI.DrawTextureWithTexCoords(dest,texture,uv,true);
            }
        }
    }
}
