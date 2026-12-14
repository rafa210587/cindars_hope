using System;
using CindarsHope.UI;
using CindarsHope.Localization;
using UnityEngine;

namespace CindarsHope.Core
{
    // Layout of the prototype's shared .dialog for station and field interactions.
    internal static class FieldDialog
    {
        private static GUIStyle _heading, _eyebrow, _body, _action, _selected, _close;
        private static GUIStyle TextStyle(Font font, int size, Color color, bool bold = false)
        {
            var style = new GUIStyle(GUI.skin.label) {font=font,fontSize=size,
                fontStyle=bold?FontStyle.Bold:FontStyle.Normal,wordWrap=true,richText=false};
            style.normal.textColor=color;
            return style;
        }

        private static void Initialize()
        {
            if (_heading != null) return;
            Color cream=new Color32(238,231,214,255), amber=new Color32(237,200,119,255);
            _heading=TextStyle(VaalaraType.Heading,32,cream);
            _eyebrow=TextStyle(VaalaraType.Body,11,amber,true);
            _body=TextStyle(VaalaraType.Body,15,cream);
            _action=TextStyle(VaalaraType.Body,15,cream);
            _action.alignment=TextAnchor.MiddleLeft;
            _action.padding=new RectOffset(15,12,8,8);
            _action.margin=new RectOffset(0,0,3,4);
            _action.normal.background=null;
            _action.hover.background=null;
            _action.hover.textColor=amber;
            _action.active=_action.hover;
            _selected=new GUIStyle(_action);
            _selected.normal.background=_action.hover.background;
            _selected.normal.textColor=amber;
            _close=TextStyle(VaalaraType.Body,24,cream);
            _close.alignment=TextAnchor.MiddleCenter;
        }

        private static void Fill(Rect rect,Color color)
        {
            var old=GUI.color;
            GUI.color=color;
            GUI.DrawTexture(rect,Texture2D.whiteTexture);
            GUI.color=old;
        }

        internal static void Draw(string title, string region, float idealHeight, ref Vector2 scroll,
            Action content, Action close,bool edgeScroll=false)
        {
            Initialize();
            bool compact=edgeScroll&&Screen.width<=760;
            float w=Mathf.Min(665,Screen.width-(compact?16:20)), h=Mathf.Min(idealHeight,Screen.height*(Screen.width<=760?.92f:.84f));
            float pad=compact?15:25,header=compact?91:98,bodyTop=compact?105:116;
            var r=new Rect((Screen.width-w)/2,(Screen.height-h)/2,w,h);
            Fill(new Rect(0,0,Screen.width,Screen.height),new Color32(7,16,13,202));
            VaalaraChrome.DrawPanel(r);
            VaalaraChrome.DrawHeader(new Rect(r.x,r.y,w,header));
            GUI.BeginGroup(r);
            GUI.Label(new Rect(pad,compact?15:19,w-94,20),region,_eyebrow);
            GUI.Label(new Rect(pad,compact?36:43,w-94,40),title,_heading);
            var x=new Rect(w-pad-44,compact?23:29,44,44);
            VaalaraChrome.DrawClose(x);
            if(GUI.Button(x,new GUIContent("×",LocalizationService.Text("Fechar","Close")),_close)) close();
            Fill(new Rect(1,header-1,w-2,1),new Color32(70,82,73,255));
            GUILayout.BeginArea(new Rect(pad,bodyTop,w-2*pad,h-bodyTop-(edgeScroll?2:20)));
            scroll=edgeScroll?GUILayout.BeginScrollView(scroll,false,false,GUIStyle.none,GUIStyle.none):
                GUILayout.BeginScrollView(scroll);
            content();
            if(edgeScroll)GUILayout.Space(24);
            GUILayout.EndScrollView();
            GUILayout.EndArea();
            GUI.EndGroup();
        }

        internal static void Note(string text) => GUILayout.Label(text,_body);
        internal static bool ActionRow(string text,bool selected=false) =>
            DrawAction(text,selected);
        internal static bool DetailRow(string title,string subtitle,bool selected=false)
        {
            var area=GUILayoutUtility.GetRect(1,64,GUILayout.ExpandWidth(true));
            VaalaraChrome.DrawButton(area);
            if(selected || area.Contains(Event.current.mousePosition))Fill(new Rect(area.x+2,area.y+2,area.width-4,area.height-4),new Color32(67,87,60,130));
            GUI.Label(new Rect(area.x+14,area.y+6,area.width-28,29),title,_body);
            var detail=new GUIStyle(_body){fontSize=12};detail.normal.textColor=new Color32(185,199,177,255);
            GUI.Label(new Rect(area.x+14,area.y+35,area.width-28,22),subtitle,detail);
            return GUI.Button(area,GUIContent.none,GUIStyle.none);
        }
        private static bool DrawAction(string text,bool selected)
        {
            var style=selected?_selected:_action;
            var area=GUILayoutUtility.GetRect(new GUIContent(text),style,GUILayout.ExpandWidth(true),GUILayout.MinHeight(42));
            VaalaraChrome.DrawButton(area);
            if(selected || area.Contains(Event.current.mousePosition)) Fill(new Rect(area.x+2,area.y+2,area.width-4,area.height-4),new Color32(67,87,60,130));
            return GUI.Button(area,text,style);
        }
    }
}
