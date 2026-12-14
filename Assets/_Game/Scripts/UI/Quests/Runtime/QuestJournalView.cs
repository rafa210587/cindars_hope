using System;
using System.Collections.Generic;
using System.Linq;
using CindarsHope.Core;
using CindarsHope.Foundation;
using CindarsHope.Localization;
using CindarsHope.NPC;
using CindarsHope.Quests;
using CindarsHope.Quests.Runtime;
using CindarsHope.Quests.Save;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;
using static CindarsHope.UI.Quests.Runtime.QuestJournalText;
using static CindarsHope.UI.Shop.ShopPanelLayoutUtility;
using Object = UnityEngine.Object;

namespace CindarsHope.UI.Quests.Runtime
{
    internal sealed class QuestJournalView
    {
        private static readonly Color Forest=new Color32(32,46,38,255), Amber=new Color32(207,175,112,255),
            Cream=new Color32(241,233,210,255), Ink=new Color32(35,57,45,255), Sub=new Color32(69,72,55,255),
            Green=new Color32(63,104,67,255), Ochre=new Color32(114,79,38,255), Rule=new Color32(183,170,134,255);
        private readonly GameObject _root;
        private readonly RectTransform _book,_header,_index,_paper,_spine,_footer;
        private readonly Canvas _canvas;
        private readonly Text _masthead,_heading;
        private readonly Button _active,_completed,_close,_picker;
        private readonly ScrollRect _list,_page;
        private readonly Action<string> _select;
        private readonly Action _track;
        private static Texture2D _wash;
        private GameObject _previousFocus,_eventHost;
        private bool _wide,_picking;
        private float _pageWidth;
        private Vector2Int _screen;
        private string _lastId;

        internal QuestJournalView(Transform host,Action<string> select,Action<bool> archive,Action track,Action close)
        {
            _select=select;_track=track;
            _root=new GameObject("QuestJournalCanvas",typeof(RectTransform),typeof(Canvas),typeof(GraphicRaycaster));
            if(host.gameObject.scene.IsValid())UnityEngine.SceneManagement.SceneManager.MoveGameObjectToScene(_root,host.gameObject.scene);
            _canvas=_root.GetComponent<Canvas>();_canvas.renderMode=RenderMode.ScreenSpaceOverlay;_canvas.sortingOrder=5100;
            var shade=MakePlate(_root.transform,"Shade",new Color32(7,16,13,204));
            shade.raycastTarget=true;Place(shade.rectTransform,0,0,1,1);
            _book=MakePlate(shade.transform,"FieldJournal",Forest).rectTransform;VaalaraChrome.Panel(_book.GetComponent<Image>());
            _header=MakePlate(_book,"Header",Color.white).rectTransform;VaalaraChrome.Header(_header.GetComponent<Image>());
            var gilt=MakePlate(_header,"GiltEdge",new Color32(195,164,106,255));Place(gilt.rectTransform,.007f,.97f,.993f,1);
            _masthead=Label(_header,"Region",10,Amber,true);
            _heading=Label(_header,"Heading",32,Cream,false,true);
            _close=Control(_header,"Close",Color.white,Cream,out var cross,close);cross.text="×";cross.fontSize=24;VaalaraChrome.Close(_close.GetComponent<Image>());
            _index=MakePlate(_book,"JournalIndex",Forest).rectTransform;
            _active=Tab("ActiveQuests",()=>archive(false));_completed=Tab("CompletedQuests",()=>archive(true));
            _picker=Control(_index,"QuestPicker",Forest,Cream,out _,()=>{_picking=!_picking;RefreshPicker();});
            VaalaraChrome.Button(_picker.GetComponent<Image>());
            _list=Scroll(_index,"QuestIndex",true);SetScroll(_list,4);
            _paper=MakePlate(_book,"Parchment",Color.white).rectTransform;
            var wash=new GameObject("PaperWash",typeof(RectTransform),typeof(RawImage)).GetComponent<RawImage>();
            wash.transform.SetParent(_paper,false);Place(wash.rectTransform,0,0,1,1);wash.texture=PaperWash();wash.raycastTarget=false;
            _spine=MakePlate(_paper,"Spine",new Color32(132,119,84,255)).rectTransform;
            _page=Scroll(_paper,"QuestDetails",true);SetScroll(_page,4);
            _footer=MakePlate(_paper,"Controls",Color.clear).rectTransform;
            _root.SetActive(false);
        }
        private static Texture2D PaperWash()
        {
            if(_wash!=null)return _wash;
            _wash=new Texture2D(256,1,TextureFormat.RGBA32,false){wrapMode=TextureWrapMode.Clamp,hideFlags=HideFlags.HideAndDontSave};
            Color[] colors={new Color32(198,179,140,255),new Color32(224,211,178,255),new Color32(236,225,198,255),new Color32(231,219,189,255),new Color32(213,197,159,255)};
            float[] stops={0,.02f,.07f,.95f,1};
            for(int x=0,i=0;x<256;x++)
            {
                float t=x/255f;while(i<3&&t>stops[i+1])i++;
                _wash.SetPixel(x,0,Color.Lerp(colors[i],colors[i+1],Mathf.InverseLerp(stops[i],stops[i+1],t)));
            }
            _wash.Apply(false,true);return _wash;
        }
        private static void SetScroll(ScrollRect scroll,int spacing)
        {
            scroll.GetComponent<Image>().color=Color.clear;scroll.content.sizeDelta=Vector2.zero;
            var layout=scroll.content.GetComponent<VerticalLayoutGroup>();layout.spacing=spacing;layout.padding=new RectOffset();
        }
        private Button Tab(string name,Action action)
        {
            var b=Control(_index,name,Color.clear,Cream,out var label,action);label.fontSize=15;
            b.GetComponent<Image>().color=Color.clear;
            MakePlate(b.transform,"Underline",Amber);return b;
        }
        private static void SetTab(Button b,string title,bool selected)
        {
            var line=(RectTransform)b.transform.Find("Underline");Place(line,0,0,1,selected?.054f:.025f);
            line.GetComponent<Image>().color=selected?Amber:new Color32(86,97,73,255);
            var caption=b.GetComponentInChildren<Text>();caption.text=title;caption.color=selected?Amber:Cream;
        }
        private static void Box(Component c,float x,float y,float w,float h)
        {
            var rect=(RectTransform)c.transform;rect.anchorMin=rect.anchorMax=rect.pivot=new Vector2(0,1);
            rect.anchoredPosition=new Vector2(x,-y);rect.sizeDelta=new Vector2(w,h);
        }
        private static Text Label(Transform parent,string name,int size,Color ink,bool bold=false,bool serif=false)
        {
            var text=MakeLabel(parent,name,size,ink);text.font=serif?VaalaraType.Heading:VaalaraType.Body;
            text.fontStyle=bold?FontStyle.Bold:FontStyle.Normal;return text;
        }
        internal void Show()
        {
            _previousFocus=EventSystem.current?.currentSelectedGameObject;
            if(_eventHost!=null)_eventHost.SetActive(EventSystem.current==null);
            _root.SetActive(true);
            if(EventSystem.current==null){_eventHost=new GameObject("JournalEventSystem",typeof(EventSystem),typeof(StandaloneInputModule));_eventHost.transform.SetParent(_root.transform,false);}
            _active.Select();LayoutChanged();
        }
        internal void Hide()
        {
            _root.SetActive(false);if(_previousFocus!=null&&_previousFocus.activeInHierarchy)EventSystem.current?.SetSelectedGameObject(_previousFocus);_previousFocus=null;
        }
        internal void Dispose(){if(_root!=null)Object.Destroy(_root);}
        internal void ResetList()=>_list.verticalNormalizedPosition=1;
        internal bool LayoutChanged()
        {
            var screen=new Vector2Int(Screen.width,Screen.height);if(screen==_screen)return false;
            _screen=screen;_wide=screen.x>680;_picking=false;
            _canvas.scaleFactor=Mathf.Min(1,Mathf.Min(screen.x/315f,screen.y/480f));
            float w=Mathf.Min(900,screen.x/_canvas.scaleFactor-(_wide?40:16));
            float h=Mathf.Min(_wide?524:658,screen.y/_canvas.scaleFactor*(_wide?.84f:.92f));
            float head=_wide?100:91,nav=_wide?w*.3318f:w,navHeight=_wide?h-head-2:104;
            float pageY=_wide?head:head+navHeight,px=_wide?nav:1,pad=_wide?34:16;
            _pageWidth=w-px-pad*2-1;_book.sizeDelta=new Vector2(w,h);
            Box(_header,1,1,w-2,head);Box(_masthead,_wide?24:14,_wide?22:21,w-100,20);
            Box(_heading,_wide?24:14,42,w-95,42);Box(_close,w-(_wide?70:60),(head-44)/2,44,44);
            Box(_index,1,head,nav-1,navHeight);Box(_active,12,_wide?16:7,75,37);Box(_completed,91,_wide?16:7,94,37);
            Box(_picker,11,54,w-24,42);Box(_list,12,_wide?61:98,nav-25,_wide?navHeight-70:194);
            Box(_paper,px,pageY,w-px-1,h-pageY-2);
            if(_wide)Box(_spine,0,0,4,h-pageY-2);else Box(_spine,0,0,w-px-1,3);
            Box(_page,pad,_wide?23:16,_pageWidth,h-pageY-(_wide?45:32));RefreshPicker();return true;
        }
        private void RefreshPicker()
        {
            _picker.gameObject.SetActive(!_wide);_list.gameObject.SetActive(_wide||_picking);
            if(!_wide&&_picking){_index.SetAsLastSibling();_list.GetComponent<Image>().color=Forest;}else _paper.SetAsLastSibling();
        }
        private static void Clear(Transform content)
        {
            for(int i=content.childCount-1;i>=0;i--){var row=content.GetChild(i).gameObject;row.SetActive(false);row.transform.SetParent(null,false);Object.Destroy(row);}
        }
        private static string Group(QuestRegistry registry,QuestStateRecord record)
        {
            if(record.IsDynamicInstance)return L((QuestSource)record.Source==QuestSource.CaveContract?"cave":"board");
            if(!registry.TryGetQuest(record.QuestId,out var def))return L("entry");
            return def.Category switch
            {
                QuestCategory.Main=>LocalizationService.Text("Campanha","Campaign"),
                QuestCategory.Festival=>LocalizationService.Text("Festival","Festival"),
                QuestCategory.FarmOrder=>LocalizationService.Text("Fazenda","Farm"),
                QuestCategory.CaveContract=>L("cave"),
                _=>LocalizationService.Text("Cidade","Town")
            };
        }
        internal void Render(QuestRegistry registry,IReadOnlyList<QuestStateRecord> entries,QuestStateRecord selected,bool archive,int activeCount,int completedCount,bool canTrack,Action accept=null,Action turnIn=null,bool ready=false)
        {
            var focus=EventSystem.current?.currentSelectedGameObject;string focusId=focus!=null&&focus.transform.IsChildOf(_list.content)?focus.name:null;
            _masthead.text=L("land");_heading.text=L("title");SetTab(_active,L("active")+" "+activeCount,!archive);SetTab(_completed,L("completed")+" "+completedCount,archive);
            _picker.GetComponentInChildren<Text>().text=(selected==null?L("empty_title"):QuestJournalText.Title(registry,selected))+"   ▾";_picker.interactable=entries!=null&&entries.Count>0;
            Clear(_list.content);
            if(entries!=null)foreach(var record in entries)
            {
                string id=record.QuestId;bool chosen=id==selected?.QuestId;
                var b=Control(_list.content,id,chosen?new Color32(54,68,55,255):Color.clear,Cream,out var title,()=>{_picking=false;RefreshPicker();_select(id);});
                ((RectTransform)b.transform).SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,_wide?72:57);
                if(chosen){var edge=MakePlate(b.transform,"Ribbon",Amber);Place(edge.rectTransform,0,0,.012f,1);}
                var category=Label(b.transform,"Group",10,new Color32(196,182,147,255));category.text=Group(registry,record).ToUpperInvariant();Place(category.rectTransform,.11f,.66f,.98f,.95f);
                var mark=Label(b.transform,"Mark",13,Amber);mark.text=record.Tracked?"◆":"◇";Place(mark.rectTransform,.035f,.12f,.1f,.85f);
                title.font=VaalaraType.Heading;title.fontStyle=FontStyle.Bold;title.alignment=TextAnchor.MiddleLeft;title.text=QuestJournalText.Title(registry,record);
                title.resizeTextForBestFit=true;title.resizeTextMinSize=12;title.resizeTextMaxSize=17;Place(title.rectTransform,.11f,.28f,.98f,.73f);
                var status=Label(b.transform,"State",12,Cream);status.text=record.Tracked?L("tracked"):Status(record);Place(status.rectTransform,.11f,.07f,.98f,.34f);
                if(focusId==id)b.Select();
            }
            float old=_page.verticalNormalizedPosition;Clear(_page.content);Clear(_footer);
            if(selected==null){Line(L("empty_title"),25,true,true);Line(archive?L("empty_archive"):LocalizationService.Get("ui.quests.empty"),16);}
            else
            {
                var giver=selected.IsDynamicInstance?null:registry.GetGiverId(selected.QuestId);
                Hero(Group(registry,selected)+" · "+(selected.Tracked?L("tracked"):Status(selected)),QuestJournalText.Title(registry,selected),Target(giver),NpcPortraitLookup.Neutral(giver));
                string summary=Summary(registry,selected);if(!string.IsNullOrEmpty(summary))Line(summary,16,false,true);
                if(selected.ExpiresAtDay.HasValue)Line(F("due",selected.ExpiresAtDay.Value),14,true);
                var goals=Objectives(selected).ToList();SummaryRow("Objectives",L("objectives"),goals.Count(o=>o.IsCompleted)+" / "+goals.Count,false);
                var definitions=registry.GetObjectives(selected.QuestId);
                foreach(var goal in goals){var def=definitions.FirstOrDefault(o=>o.ObjectiveId==goal.ObjectiveId);Goal(goal,def?.ObjectiveType==QuestObjectiveType.CollectItem?Target(def.TargetId):Objective(def),def?.Optional==true,def?.TargetId);}
                if(goals.Count==0)Line(L("no_objectives"),15);
                if((QuestStateStatus)selected.State==QuestStateStatus.ReadyToComplete)Line(NextObjective(registry,selected),15,true);
                string reward=string.Join("  ·  ",Rewards(registry,selected));SummaryRow("Reward",L(archive?"earned":"reward"),string.IsNullOrEmpty(reward)?L("none"):reward,true);
                if(accept!=null)
                {
                    var button=Control(_footer,"AcceptQuest",Forest,Cream,out var text,accept);
                    text.text=LocalizationService.Text("Aceitar · ","Accept · ")+QuestJournalText.Title(registry,selected);
                    VaalaraChrome.Button(button.GetComponent<Image>());
                    Box(button,0,0,Mathf.Min(_pageWidth,Mathf.Max(125,text.preferredWidth+26)),40);
                }
                if(canTrack)
                {
                    var button=Control(_footer,"TrackQuest",Forest,Cream,out var text,_track);text.text=L(selected.Tracked?"untrack":"track");text.fontStyle=FontStyle.Bold;text.fontSize=15;
                    VaalaraChrome.Button(button.GetComponent<Image>());Box(button,0,0,Mathf.Min(_pageWidth,Mathf.Max(125,text.preferredWidth+26)),40);
                }
                if(turnIn!=null)
                {
                    var button=Control(_footer,"DeliverQuest",new Color32(215,201,167,255),Ink,out var text,turnIn);
                    text.text=LocalizationService.Text("Entregar · ","Turn in · ")+QuestJournalText.Title(registry,selected);
                    text.fontSize=15;
                    float x=_wide && canTrack ? ((RectTransform)_footer.GetChild(0)).rect.width+8 : 0;
                    Box(button,x,!_wide && canTrack?50:0,Mathf.Min(_pageWidth-x,text.preferredWidth+26),_wide?40:44);
                    var colors=button.colors;colors.disabledColor=new Color(1,1,1,.8f);button.colors=colors;
                    button.interactable=ready;
                }
            }
            LayoutRebuilder.ForceRebuildLayoutImmediate(_page.content);
            float side=_wide?34:16,top=_wide?23:16,bottom=_paper.sizeDelta.y-(_wide?21:16);
            bool controls=_footer.childCount>0;
            _footer.gameObject.SetActive(controls);
            if(controls)
            {
                float footerHeight=!_wide && _footer.childCount>1?94:44;
                float y=Mathf.Min(bottom-footerHeight,top+_page.content.rect.height+15);
                Box(_footer,side,y,_pageWidth,footerHeight);bottom=y-8;
            }
            Box(_page,side,top,_pageWidth,Mathf.Max(20,bottom-top));
            _page.verticalNormalizedPosition=selected?.QuestId==_lastId?old:1;_lastId=selected?.QuestId;
        }
        private RectTransform Row(string name,float height,Color background)
        {
            var row=MakePlate(_page.content,name,background).rectTransform;row.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,height);return row;
        }
        private void Hero(string group,string name,string who,Sprite portrait)
        {
            float width=_pageWidth-(portrait!=null?(_wide?87:70):0),size=_wide?74:58;
            var row=Row("QuestHeader",90,Color.clear);
            var kicker=Label(row,"Category",10,Sub,true);kicker.text=group.ToUpperInvariant();Box(kicker,0,0,width,17);
            var title=Label(row,"QuestTitle",_wide?33:24,Ink,true,true);title.text=name;Box(title,0,18,width,65);
            float full=title.preferredWidth;
            if(_wide && full>width && full<width*1.28f)title.fontSize=Mathf.FloorToInt(title.fontSize*(width-2)/full);
            float titleH=Mathf.Max(_wide?38:29,title.preferredHeight+2);Box(title,0,18,width,titleH);
            var by=Label(row,"Giver",14,Sub);by.text=who;Box(by,0,18+titleH,width,22);
            row.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,Mathf.Max(size+13,24+titleH+(string.IsNullOrEmpty(who)?0:22)));
            var line=MakePlate(row,"Rule",Rule);Place(line.rectTransform,0,0,1,.024f);
            if(portrait==null)return;
            var frame=MakePlate(row,"PortraitFrame",new Color32(144,122,81,255));Box(frame,width+12,(row.rect.height-size-12)*.5f,size,size+6);
            var pic=MakePlate(frame.transform,"IssuerPortrait",Color.white);pic.sprite=portrait;pic.preserveAspect=true;Place(pic.rectTransform,.024f,.024f,.976f,.976f);
        }
        private void Line(string value,int size,bool bold=false,bool serif=false)
        {
            var text=Label(_page.content,"Paragraph",size,Sub,bold,serif);text.text=value;
            text.rectTransform.SetSizeWithCurrentAnchors(RectTransform.Axis.Horizontal,_pageWidth);
            text.rectTransform.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,text.preferredHeight+8);
        }
        private void SummaryRow(string id,string heading,string value,bool reward)
        {
            var row=Row(id,reward?42:34,reward?new Color32(216,200,158,255):Color.clear);
            var title=Label(row,"Label",18,Ink,true,true);title.text=heading;Place(title.rectTransform,reward?.024f:0,0,.46f,1);
            var text=Label(row,"Value",reward?14:13,reward?Ochre:Sub,reward);text.text=value;text.alignment=TextAnchor.MiddleRight;
            text.rectTransform.SetSizeWithCurrentAnchors(RectTransform.Axis.Horizontal,_pageWidth*.51f);
            if(reward)row.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,Mathf.Max(42,text.preferredHeight+12));
            Place(text.rectTransform,.46f,0,reward?.977f:1,1);
        }
        private void Goal(QuestObjectiveStateRecord goal,string label,bool optional,string itemId)
        {
            var color=goal.IsCompleted?Green:Ochre;var row=Row(goal.ObjectiveId,44,Color.clear);
            var mark=Label(row,"Mark",16,color);mark.text=goal.IsCompleted?"✓":"◇";Box(mark,0,0,18,44);
            float x=21;
            if(!string.IsNullOrEmpty(itemId)&&CindarsHope.Core.Bootstrap.GameBootstrap.Instance?.InventoryManager is CindarsHope.Inventory.InventoryManager inventory &&
                inventory.TryGetItemData(itemId,out var data))
            {
                var pic=MakePlate(row,"Item",Color.white);pic.sprite=InventoryItemPresentation.Icon(data);pic.preserveAspect=true;Box(pic,x,8,27,27);x+=34;
            }
            var text=Label(row,"Objective",15,Ink);text.text=optional?label+" ("+L("optional")+")":label;
            Box(text,x,0,_pageWidth-x-70,44);float height=Mathf.Max(44,text.preferredHeight+9);row.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,height);Box(text,x,0,_pageWidth-x-70,height);
            var count=Label(row,"Quantity",14,Ink,true);count.alignment=TextAnchor.MiddleRight;count.text=goal.CurrentProgress+" / "+goal.RequiredProgress;Box(count,_pageWidth-69,2,68,21);
            var rest=Label(row,"Remaining",12,color);rest.alignment=TextAnchor.MiddleRight;rest.text=goal.IsCompleted?L("done"):F("needed",Math.Max(0,goal.RequiredProgress-goal.CurrentProgress));Box(rest,_pageWidth-69,22,68,18);
            var line=MakePlate(row,"Rule",Rule);Place(line.rectTransform,0,0,1,.023f);
        }
    }
}
