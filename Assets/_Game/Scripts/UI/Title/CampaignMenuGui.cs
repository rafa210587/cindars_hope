using CindarsHope.Core;
using CindarsHope.Localization;
using CindarsHope.UI.SystemTab;
using UnityEngine;

namespace CindarsHope.UI.Title
{
    internal static class CampaignMenuGui
    {
        internal static readonly Color Forest = new Color32(29,42,35,255);
        internal static readonly Color Shade = new Color32(7,16,13,204);
        internal static readonly Color Ink = new Color32(238,231,214,255);
        internal static readonly Color Gold = new Color32(237,200,119,255);
        internal static readonly Color Rule = new Color32(70,82,73,255);
        internal static string T(string pt,string en) => LocalizationService.Text(pt,en);
        private static GUIStyle _label, _button;

        internal static void Plate(Rect rect,Color color)
        {
            var old=GUI.color; GUI.color=color; GUI.DrawTexture(rect,Texture2D.whiteTexture); GUI.color=old;
        }

        internal static void Label(Rect rect,string value,int size,Color color,bool heading=false, bool emphasis=false, bool bold=false)
        {
            _label ??= new GUIStyle {wordWrap=true,alignment=TextAnchor.MiddleLeft};
            _label.font=heading?VaalaraType.Heading:VaalaraType.Body;
            _label.fontSize=size; _label.fontStyle=bold?FontStyle.Bold:emphasis?FontStyle.Italic:FontStyle.Normal;
            _label.normal.textColor=color;
            GUI.Label(rect,value,_label);
        }

        internal static bool Action(Rect rect,string title,bool primary=false,bool framed=true)
        {
            bool hover=rect.Contains(Event.current.mousePosition);
            bool close = title == "×" || title=="←";
            if (close) VaalaraChrome.DrawClose(rect);
            else if (primary) VaalaraChrome.DrawPrimary(rect);
            else if (framed) VaalaraChrome.DrawButton(rect);
            else if (hover) Plate(rect,new Color32(104,118,85,50));
            _button ??= new GUIStyle {alignment=TextAnchor.MiddleLeft,padding=new RectOffset(12,10,0,0)};
            _button.font=framed?VaalaraType.Body:VaalaraType.Heading;
            _button.fontSize=close?25:framed?15:18;
            _button.fontStyle=primary?FontStyle.Bold:FontStyle.Normal;
            _button.alignment=close?TextAnchor.MiddleCenter:TextAnchor.MiddleLeft;
            _button.padding.left=close?0:13;_button.padding.right=close?0:10;
            _button.normal.textColor=primary?Forest:Ink;
            _button.hover.textColor=_button.normal.textColor;_button.active.textColor=_button.normal.textColor;
            return GUI.Button(rect,title,_button);
        }

        // IMGUI has no letter-spacing property. Keep the browser wordmark's -.065em tracking.
        internal static void Wordmark(Rect rect,string word,int size,Color ink,bool italic)
        {
            _label ??= new GUIStyle {alignment=TextAnchor.MiddleLeft};
            _label.font=VaalaraType.Heading;
            _label.fontSize=size;
            _label.fontStyle=italic?FontStyle.Italic:FontStyle.Normal;
            _label.normal.textColor=ink;
            float left=rect.x;
            foreach(char glyph in word)
            {
                string value=glyph.ToString();
                GUI.Label(new Rect(left,rect.y,rect.width,rect.height),value,_label);
                left+=_label.CalcSize(new GUIContent(value)).x-size*.065f;
            }
        }

        internal static void Confirmation(float w,float h,string tag,string title,string message,string action,System.Action confirm,System.Action cancel)
        {
            Plate(new Rect(0,0,w,h),Shade);
            float width=Mathf.Min(665,w-20),height=Mathf.Min(width<500?322:282,h-12);
            var r=new Rect((w-width)/2,(h-height)/2,width,height);
            VaalaraChrome.DrawPanel(r);VaalaraChrome.DrawHeader(new Rect(r.x,r.y,width,98));
            Label(new Rect(r.x+24,r.y+17,width-100,22),tag,10,Gold);
            Label(new Rect(r.x+24,r.y+43,width-100,40),title,32,Ink,true);
            if(Action(new Rect(r.xMax-69,r.y+29,44,44),"×")){cancel();return;}
            var body=new GUIStyle(GUI.skin.label){font=VaalaraType.Body,fontSize=15,wordWrap=true,alignment=TextAnchor.UpperLeft};
            body.normal.textColor=Ink;
            GUI.Label(new Rect(r.x+24,r.y+116,width-48,height-230),message,body);
            if(Action(new Rect(r.x+24,r.yMax-113,width-48,44),action)){confirm();return;}
            if(Action(new Rect(r.x+24,r.yMax-69,width-48,44),T("Cancelar","Cancel")))cancel();
        }
        internal static Rect Sheet(float width,float height,string tag,string title)
        {
            Plate(new Rect(0,0,Screen.width,Screen.height),Shade);
            var sheet=new Rect((Screen.width-width)/2,(Screen.height-height)/2,width,height);
            VaalaraChrome.DrawPanel(sheet);
            VaalaraChrome.DrawHeader(new Rect(sheet.x,sheet.y,width,98));
            Label(new Rect(sheet.x+25,sheet.y+17,width-78,22),tag,10,Gold);
            Label(new Rect(sheet.x+25,sheet.y+43,width-78,40),title,32,Ink,true);
            Plate(new Rect(sheet.x+1,sheet.y+97,width-2,1),Rule);
            return sheet;
        }

        internal static void Settings(Rect page,SystemTabController settings)
        {
            float x=page.x+25,w=page.width-50,y=page.y+128;
            Label(new Rect(x+10,y,w-20,27),T("Idioma","Language"),15,Ink);y+=29;
            var select=new Rect(x,y,w,44);
            var options=new Rect(x,y+44,w,76);
            if(Event.current.type==EventType.MouseDown && !select.Contains(Event.current.mousePosition) &&
                !options.Contains(Event.current.mousePosition)) _languageOptions=false;
            if(Action(select,T("Português   ▾","English   ▾"))) _languageOptions=!_languageOptions;
            bool previous=GUI.enabled;
            if(_languageOptions) GUI.enabled=false;
            y+=53;
            bool muted=GameAudioSettings.MasterVolume==0;
            if(Action(new Rect(x,y,w,44),muted?T("Ativar som","Enable sound"):T("Desativar som","Mute sound")))
            {
                if(!muted)_lastVolume=GameAudioSettings.MasterVolume;
                settings.SetMasterVolume(muted?_lastVolume:0);
            }
            y+=48;
            Volume(T("Geral","Master"),GameAudioSettings.MasterVolume,settings.SetMasterVolume);
            Volume(T("Efeitos","Effects"),GameAudioSettings.SfxVolume,settings.SetSfxVolume);
            Volume(T("Música","Music"),GameAudioSettings.MusicVolume,settings.SetMusicVolume);
            if(Action(new Rect(x,y,w,44),T("Alternar tela cheia","Toggle fullscreen")))settings.SetFullscreen(!Screen.fullScreen);
            GUI.enabled=previous;
            if(_languageOptions)
            {
                Plate(options,Forest);
                if(Action(new Rect(options.x,options.y,w,38),"Português"))
                { LocalizationService.SetLanguage("pt-BR"); _languageOptions=false; }
                if(Action(new Rect(options.x,options.y+38,w,38),"English"))
                { LocalizationService.SetLanguage("en"); _languageOptions=false; }
            }
            void Volume(string name,int current,System.Action<int> set)
            {
                Label(new Rect(x,y,w,25),name+" · "+current+"%",15,Ink);
                var track=new Rect(x+2,y+41,w-4,7);
                Plate(track,Rule);Plate(new Rect(track.x,track.y,track.width*current/100f,track.height),new Color32(144,198,255,255));
                var thumb=new Rect(track.x+track.width*current/100f-7,track.y-4,15,15);
                GUI.DrawTexture(thumb,Texture2D.whiteTexture,ScaleMode.StretchToFill,true,0,new Color32(144,198,255,255),0,8);
                var updated=Mathf.RoundToInt(GUI.HorizontalSlider(new Rect(x,y+31,w,28),current,0,100,GUIStyle.none,GUIStyle.none));
                if(updated!=current)set(updated);
                y+=74;
            }
        }
        private static bool _languageOptions;
        internal static void CloseLanguageOptions() => _languageOptions=false;
        private static int _lastVolume=80;
        private static Vector2 _controlScroll;

        internal static void Controls(Rect page)
        {
            string[] keys={T("WASD / setas","WASD / arrows"),"E","X",T("Q / espaço / Shift","Q / space / Shift"),"1 – 4","G / H",T("Roda do mouse","Mouse wheel"),"I","K","U","J","C","M","Esc"};
            string[] names={T("Caminhar","Move"),T("Interagir ou usar a mão direita","Interact or use right hand"),T("Ataque leve","Light attack"),T("Usar mão esquerda / esquiva / guarda","Use left hand / dodge / guard"),T("Ativar habilidade equipada","Activate equipped skill"),T("Conjurar magia preparada / consumir alimento","Cast prepared spell / eat food"),T("Aproximar ou afastar a câmera","Zoom in or out"),T("Inventário","Inventory"),T("Personagem","Character"),T("Habilidades","Skills"),T("Missões","Quests"),T("Produção de bolso","Pocket crafting"),T("Mapa de viagem","Travel map"),T("Fechar painel ou pausar","Close panel or pause")};
            var view=new Rect(page.x+25,page.y+111,page.width-50,Mathf.Max(1,page.height-133));
            _controlScroll=VaalaraChrome.BeginScroll(view,_controlScroll,new Rect(0,0,view.width-18,keys.Length*37));
            for(int i=0;i<keys.Length;i++)
            {
                float y=i*37, keyWidth=keys[i].Length*8+15;
                float desc=keyWidth+12;
                Plate(new Rect(0,y+36,view.width-12,1),new Color32(57,71,59,255));
                Plate(new Rect(0,y+7,keyWidth,20),new Color32(53,66,55,255));
                Label(new Rect(6,y+4,keyWidth-7,25),keys[i],12,new Color32(240,221,175,255));
                Label(new Rect(desc,y,view.width-desc-12,36),names[i],15,Ink);
            }
            GUI.EndScrollView();
        }
    }
}
