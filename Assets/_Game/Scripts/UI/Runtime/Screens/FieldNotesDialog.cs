using System;
using CindarsHope.Core;
using CindarsHope.Localization;
using UnityEngine;

namespace CindarsHope.UI.Runtime.Screens
{
    internal static class FieldNotesDialog
    {
        internal static readonly Color Paper=new Color32(238,228,201,255), Ink=new Color32(37,52,41,255), Gold=new Color32(238,201,129,255);
        private static GUIStyle _heading,_eyebrow,_body,_section,_action,_close,_input;
        private static GUIStyle Style(Font font,int size,Color text,bool bold)
        {
            var style=new GUIStyle(GUI.skin.label){font=font,fontSize=size,fontStyle=bold?FontStyle.Bold:FontStyle.Normal,wordWrap=true};
            style.normal.textColor=text;
            return style;
        }
        internal static void Plate(Rect r,Color color)
        {
            var old=GUI.color;GUI.color=color;GUI.DrawTexture(r,Texture2D.whiteTexture);GUI.color=old;
        }
        internal static void Draw(string title,ref Vector2 scroll,Action contents,Action close,int preferredHeight=540,string tag="VAALARA",bool back=false)
        {
            if(_heading==null)
            {
                _heading=Style(VaalaraType.Heading,32,Paper,false);
                _eyebrow=Style(VaalaraType.Body,10,Gold,true);
                _body=Style(VaalaraType.Body,15,new Color32(210,216,200,255),false);
                _section=Style(VaalaraType.Heading,22,Gold,false);
                _action=new GUIStyle{font=VaalaraType.Body,fontSize=15,alignment=TextAnchor.MiddleLeft,wordWrap=true,padding=new RectOffset(12,12,7,7),margin=new RectOffset(0,0,2,2)};
                _action.normal.textColor=Paper;_action.hover.textColor=Color.white;_action.active.textColor=Gold;
                _close=new GUIStyle(_action){alignment=TextAnchor.MiddleCenter,padding=new RectOffset(),fontSize=25};
                _input=new GUIStyle(_action){alignment=TextAnchor.UpperLeft,fontSize=16,richText=false,padding=new RectOffset(10,10,8,8)};
            }
            bool small=Screen.width<=760;
            float margin=small?8:20,pad=small?14:24,header=small?81:99;
            float w=Mathf.Min(665,Screen.width-2*margin),h=Mathf.Min(preferredHeight,Screen.height*(small?.92f:.84f));
            var rect=new Rect((Screen.width-w)*.5f,(Screen.height-h)*.5f,w,h);
            Plate(new Rect(0,0,Screen.width,Screen.height),new Color32(7,16,13,204));
            VaalaraChrome.DrawPanel(rect);
            GUI.BeginGroup(rect);
            VaalaraChrome.DrawHeader(new Rect(1,1,w-2,header));
            GUI.Label(new Rect(pad,small?10:19,w-100,20),tag.ToUpperInvariant(),_eyebrow);
            GUI.Label(new Rect(pad,small?31:40,w-100,42),title,_heading);
            var cross=new Rect(w-44-pad,(header-44)/2,44,44);
            VaalaraChrome.DrawClose(cross);
            if(GUI.Button(cross,back?"←":"×",_close))close();
            GUILayout.BeginArea(new Rect(pad,header+(small?14:18),w-2*pad,h-header-(small?28:42)));
            scroll=GUILayout.BeginScrollView(scroll);
            contents();GUILayout.EndScrollView();GUILayout.EndArea();
            GUI.EndGroup();
        }
        internal static void Line(string text){if(!string.IsNullOrWhiteSpace(text))GUILayout.Label(LocalizationService.Display(text),_body);}
        internal static void Literal(string text){GUILayout.Label(text,_body);}
        internal static string Write(string value)
        {
            var rect=GUILayoutUtility.GetRect(64,90,GUILayout.ExpandWidth(true));
            GUI.DrawTexture(rect,Texture2D.whiteTexture,ScaleMode.StretchToFill,true,0,new Color32(97,112,92,255),0,4);
            var inner=new Rect(rect.x+1,rect.y+1,rect.width-2,rect.height-2);
            GUI.DrawTexture(inner,Texture2D.whiteTexture,ScaleMode.StretchToFill,true,0,new Color32(21,32,27,255),0,3);
            GUI.SetNextControlName("NotebookText");
            string edited=GUI.TextArea(inner,value,1600,_input);
            if(string.IsNullOrEmpty(edited)&&GUI.GetNameOfFocusedControl()!="NotebookText")
                GUI.Label(inner,LocalizationService.Text("O que você mudaria nessa situação?","What would you change about this situation?"),_input);
            return edited;
        }
        internal static void Section(string text){GUILayout.Space(7);GUILayout.Label(text,_section);}
        internal static bool Action(string text)
        {
            var content=new GUIContent(text);
            var rect=GUILayoutUtility.GetRect(content,_action,GUILayout.MinHeight(44),GUILayout.ExpandWidth(true));
            VaalaraChrome.DrawButton(rect);
            return GUI.Button(rect,content,_action);
        }
    }
}
