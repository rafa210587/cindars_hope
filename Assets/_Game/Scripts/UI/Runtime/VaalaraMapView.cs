using System;
using CindarsHope.Core;
using CindarsHope.Foundation;
using CindarsHope.Localization;
using CindarsHope.Save;
using CindarsHope.UI.Map;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;
using static CindarsHope.UI.Shop.ShopPanelLayoutUtility;
using Object = UnityEngine.Object;

namespace CindarsHope.UI.Runtime
{
    internal sealed class VaalaraMapView
    {
        private static readonly Color Forest=new Color32(29,42,35,255), Dark=new Color32(28,50,42,255),
            Moss=new Color32(41,66,55,255), Paper=new Color32(236,224,189,255), Ink=new Color32(38,61,48,255),
            Muted=new Color32(85,91,72,255), Gold=new Color32(239,194,110,255), Cream=new Color32(247,238,209,255),
            Sea=new Color32(98,221,212,255), Rose=new Color32(248,140,112,255);
        private readonly VaalaraMapPanel _owner;
        private readonly Canvas _canvas;
        private readonly RectTransform _header,_chartPage,_spine,_book,_surface,_frame,_notes,_marks;
        private readonly GameObject _root;
        private readonly RawImage _terrain;
        private readonly Text _region,_title,_place,_questHeading,_quest,_next,_targetKind,_pinHeading,_pinInfo,_pinHint;
        private readonly Button _close,_player,_objective,_dest,_clear,_mark;
        private readonly Text _positionHeading,_position;
        private readonly RectTransform _firstRule,_secondRule;
        private readonly Button _inspect;
        private readonly ScrollRect _landmarkList,_pages;
        private readonly Text _routesHeading,_walkHeading;
        private readonly System.Collections.Generic.List<Button> _walkButtons=new System.Collections.Generic.List<Button>();
        private readonly Button _road,_cave;
        private readonly Scrollbar _pageBar;
        private float _bodyHeader;
        private bool _inspecting;
        private string _inspection;
        private readonly Button _farmTab,_townTab;
        private readonly Texture _farmMap,_townMap;
        private Vector2Int _screen;
        private GameObject _oldFocus,_events;
        internal bool SizeChanged => _screen.x!=Screen.width || _screen.y!=Screen.height;

        internal VaalaraMapView(VaalaraMapPanel owner)
        {
            _owner=owner;
            _root=new GameObject("VaalaraMapCanvas",typeof(RectTransform),typeof(Canvas),typeof(GraphicRaycaster));
            UnityEngine.SceneManagement.SceneManager.MoveGameObjectToScene(_root,owner.gameObject.scene);
            _canvas=_root.GetComponent<Canvas>();
            _canvas.renderMode=RenderMode.ScreenSpaceOverlay; _canvas.sortingOrder=5120;
            var shade=MakePlate(_root.transform,"Shade",new Color32(7,16,13,204));
            shade.raycastTarget=true;Place(shade.rectTransform,0,0,1,1);
            _book=MakePlate(shade.transform,"Atlas",Forest).rectTransform;
            VaalaraChrome.Panel(_book.GetComponent<Image>());
            _header=MakePlate(_book,"Header",Color.white).rectTransform;
            VaalaraChrome.Header(_header.GetComponent<Image>());
            _chartPage=MakePlate(_book,"ChartPage",Dark).rectTransform;
            _region=Label(_book,"Region",11,Gold,true);
            _title=Heading(_book,"Heading",32,Cream);_title.fontStyle=FontStyle.Normal;
            _close=Button(_book,"Close",Moss,Cream,owner.Close);
            VaalaraChrome.Close(_close.GetComponent<Image>());
            var glyph=_close.GetComponentInChildren<Text>();glyph.resizeTextForBestFit=false;glyph.fontSize=24;glyph.rectTransform.anchoredPosition=Vector2.up*3;
            MakeSymbol(_close.transform,"Keyboard focus",6,Gold,new Vector2(.5f,.5f),52);
            _frame=MakePlate(_book,"MapFrame",new Color32(172,151,109,255)).rectTransform;
            _place=Heading(_book,"Place",23,Cream);
            _farmTab=Button(_book,"FarmTab",Moss,Cream,()=>owner.Browse(SceneNames.Farm));
            _townTab=Button(_book,"TownTab",Moss,Cream,()=>owner.Browse(SceneNames.Town));
            _farmMap=Resources.Load<Texture2D>("VaalaraAtlas/Farm");
            _townMap=Resources.Load<Texture2D>("VaalaraAtlas/Town");
            _surface=MakePlate(_frame,"MapSurface",new Color32(72,89,67,255)).rectTransform;
            _surface.GetComponent<Image>().raycastTarget=true;
            _surface.gameObject.AddComponent<RectMask2D>();
            _surface.gameObject.AddComponent<VaalaraMapSurface>().SelectPoint=owner.PlaceDestination;
            _terrain=new GameObject("Terrain",typeof(RectTransform),typeof(RawImage)).GetComponent<RawImage>();
            _terrain.transform.SetParent(_surface,false);Place(_terrain.rectTransform,0,0,1,1);_terrain.raycastTarget=false;
            for (int col=0;col<10;col++)
            {
                var label=Label(_surface,"Column"+col,10,Cream,true);
                label.alignment=TextAnchor.UpperCenter;label.text=(col+1).ToString();
                Place(label.rectTransform,col/10f,.91f,(col+1)/10f,1);
            }
            for (int row=0;row<8;row++)
            {
                var label=Label(_surface,"Row"+row,10,Cream,true);
                label.alignment=TextAnchor.MiddleLeft;label.text=" "+(char)('A'+row);
                Place(label.rectTransform,0,1-(row+1)/8f,.1f,1-row/8f);
            }
            _marks=new GameObject("Markers",typeof(RectTransform)).GetComponent<RectTransform>();
            _marks.SetParent(_surface,false);Place(_marks,0,0,1,1);
            _notes=MakePlate(_book,"FieldNotes",Paper).rectTransform;
            _spine=MakePlate(_notes,"Binding",new Color32(167,150,107,255)).rectTransform;
            _positionHeading=Label(_notes,"PositionHeading",11,Muted,true);
            _position=Heading(_notes,"PositionText",20,Ink);
            _firstRule=MakePlate(_notes,"SectionRule",new Color32(175,166,132,255)).rectTransform;
            _secondRule=MakePlate(_notes,"SectionRule",new Color32(175,166,132,255)).rectTransform;
            _questHeading=Label(_notes,"QuestHeading",11,Muted,true);
            _quest=Heading(_notes,"QuestTitle",20,Ink);
            _next=Label(_notes,"NextObjective",14,Ink);
            _targetKind=Label(_notes,"ObjectiveLocation",13,Muted,true);
            _objective=Button(_notes,"FocusObjective",Forest,Cream,owner.FocusObjective);
            _pinHeading=Label(_notes,"DestinationHeading",11,Muted,true);
            _pinInfo=Heading(_notes,"DestinationText",20,Ink);
            _pinHint=Label(_notes,"DestinationHint",14,Muted);
            _dest=Button(_notes,"FocusDestination",Moss,Cream,owner.FocusDestination);
            _clear=Button(_notes,"ClearDestination",Moss,Cream,owner.Clear);
            _mark=Button(_notes,"MarkDestination",Forest,Cream,owner.ToggleMark);
            _player=Button(_notes,"FocusPlayer",Moss,Cream,owner.FocusPlayer);
            MakeSymbol(_positionHeading.transform,"Icon",0,Sea,new Vector2(0,.5f),12);
            MakeSymbol(_questHeading.transform,"Icon",1,Gold,new Vector2(0,.5f),12);
            MakeSymbol(_pinHeading.transform,"Icon",2,Rose,new Vector2(0,.5f),13);
            _inspect=Button(_book,"InspectMap",Dark,Cream,()=>{_inspecting=!_inspecting;_inspection=null;Render();});
            _inspect.GetComponent<Image>().color=Color.clear;
            _inspect.GetComponentInChildren<Text>().alignment=TextAnchor.MiddleLeft;
            _landmarkList=Scroll(_book,"MapPlaces",true);
            _walkHeading=Heading(_book,"Walk destination heading",22,Gold);
            _routesHeading=Heading(_book,"Routes",22,Gold);
            _routesHeading.fontStyle=_walkHeading.fontStyle=FontStyle.Normal;
            _road=Button(_book,"RoadRoute",Moss,Cream,()=>owner.Travel(false));
            _cave=Button(_book,"CaveRoute",Moss,Cream,()=>owner.Travel(true));
            AlignLink(_road);AlignLink(_cave);
            _pages=Scroll(_book,"Atlas pages",false);_pages.GetComponent<Image>().color=Color.clear;
            foreach(var c in new Component[]{_chartPage,_frame,_place,_farmTab,_townTab,_notes,_inspect,_landmarkList,_walkHeading,_routesHeading,_road,_cave})c.transform.SetParent(_pages.content,false);
            var track=MakePlate(_book,"Scroll track",new Color32(37,40,37,255));track.raycastTarget=true;
            _pageBar=track.gameObject.AddComponent<Scrollbar>();var thumb=MakePlate(track.transform,"Thumb",new Color32(133,137,128,255));
            thumb.raycastTarget=true;_pageBar.targetGraphic=thumb;_pageBar.handleRect=thumb.rectTransform;
            _pageBar.direction=Scrollbar.Direction.BottomToTop;
            thumb.rectTransform.anchorMin=Vector2.zero;thumb.rectTransform.anchorMax=Vector2.one;
            thumb.rectTransform.offsetMin=new Vector2(2,0);thumb.rectTransform.offsetMax=new Vector2(-2,0);
            track.gameObject.AddComponent<RectMask2D>();_pages.verticalScrollbar=_pageBar;
            _root.SetActive(false);
        }

        private static string T(string key)=>LocalizationService.Get("ui.map."+key);
        private static string NameOf(string scene,int floor)
        {
            switch(scene)
            {
                case SceneNames.Farm:return T("place.farm");
                case SceneNames.Town:return T("place.town");
                case SceneNames.CaveEntrance:return T("place.cave_entrance");
                case SceneNames.HomeInterior:return T("place.house");
                case SceneNames.CaveRuntime:return T("cave")+(floor>0?"  ·  "+string.Format(T("floor"),floor):"");
                default:return T("interior");
            }
        }
        private static Text Label(Transform parent,string name,int size,Color color,bool bold=false)
        {
            var t=MakeLabel(parent,name,size,color);
            t.font=VaalaraType.Body;t.supportRichText=false;t.fontStyle=bold?FontStyle.Bold:FontStyle.Normal;
            t.resizeTextForBestFit=true;t.resizeTextMinSize=Math.Max(9,size-4);t.resizeTextMaxSize=size;
            return t;
        }
        private static Text Heading(Transform parent,string name,int size,Color color)
        {
            var t=Label(parent,name,size,color,true);t.font=VaalaraType.Heading;return t;
        }
        private static Button Button(Transform parent,string name,Color bg,Color fg,Action act)
        {
            var b=Control(parent,name,bg,fg,out var t,act);
            t.font=VaalaraType.Body;t.fontStyle=FontStyle.Normal;t.resizeTextForBestFit=true;t.resizeTextMinSize=10;t.resizeTextMaxSize=15;
            VaalaraChrome.Button(b.GetComponent<Image>());
            return b;
        }
        private static void AlignLink(Button b)
        {
            var label=b.GetComponentInChildren<Text>();
            label.alignment=TextAnchor.MiddleLeft;
            label.rectTransform.offsetMin=new Vector2(14,2);label.rectTransform.offsetMax=new Vector2(0,2);
        }
        private static void Caption(Button b,string text)=>b.GetComponentInChildren<Text>(true).text=text;

        private static void MakeSymbol(Transform parent,string name,int kind,Color color,Vector2 uv,float size)
        {
            var mark=new GameObject(name,typeof(RectTransform),typeof(CanvasRenderer),typeof(VaalaraMapSymbol)).GetComponent<VaalaraMapSymbol>();
            mark.transform.SetParent(parent,false);
            var rect=mark.rectTransform;
            rect.anchorMin=rect.anchorMax=uv;rect.sizeDelta=new Vector2(size,size);
            rect.anchoredPosition=kind==2 && parent.name=="Markers"?new Vector2(size*.5f,size*.5f):Vector2.zero;
            mark.Kind=kind;mark.color=color;mark.raycastTarget=false;
        }

        internal void Show()
        {
            _inspecting=false;_inspection=null;
            _pages.verticalNormalizedPosition=1;
            _oldFocus=EventSystem.current?.currentSelectedGameObject;
            if (_events!=null) _events.SetActive(EventSystem.current==null);
            _root.SetActive(true);
            if(EventSystem.current==null)
            {
                _events=new GameObject("MapEventSystem",typeof(EventSystem),typeof(StandaloneInputModule));
                _events.transform.SetParent(_root.transform,false);
            }
            _close.Select();
        }
        internal void Hide()
        {
            _terrain.texture=null; _root.SetActive(false);
            if (_oldFocus!=null && _oldFocus.activeInHierarchy) EventSystem.current?.SetSelectedGameObject(_oldFocus);
            _oldFocus=null;
        }
        internal void Dispose() {if (_root!=null) Object.Destroy(_root);}

        private void Box(Component c,float x,float y,float w,float h)
        {
            if(_pages!=null && c.transform.parent==_pages.content)y-=_bodyHeader;
            var r=(RectTransform)c.transform;r.anchorMin=r.anchorMax=r.pivot=new Vector2(0,1);
            r.anchoredPosition=new Vector2(x,-y);r.sizeDelta=new Vector2(w,h);
        }

        private static bool InGatheringGrove(MapLocation place)=>place!=null && place.IsArea &&
            (place.LabelKey=="ui.map.place.grove" || place.LabelKey=="ui.map.place.rocks");
        private static string Grid(Rect bounds,Vector2 point)
        {
            if(bounds.width<=0||bounds.height<=0)return "";
            var uv=Rect.PointToNormalized(bounds,point);
            return " · "+(char)('A'+Mathf.Clamp(Mathf.FloorToInt((1-uv.y)*8),0,7))+(1+Mathf.Clamp(Mathf.FloorToInt(uv.x*10),0,9));
        }
        private void Tab(Button b,string title,bool active)
        {
            if(active)VaalaraChrome.Primary(b.GetComponent<Image>());else VaalaraChrome.Button(b.GetComponent<Image>());
            var text=b.GetComponentInChildren<Text>();
            text.text=title;text.color=active?Ink:Cream;
        }
        internal void Render()
        {
            _screen=new Vector2Int(Screen.width,Screen.height);
            bool wide=Screen.width>=700 && Screen.width>Screen.height;
            _canvas.scaleFactor=wide?Mathf.Clamp(Mathf.Min(Screen.width/1100f,Screen.height/710f),.55f,1f):
                Mathf.Clamp(Mathf.Min(Screen.width/380f,Screen.height/710f),.48f,1f);
            float w=Mathf.Min(wide?1050:560,Screen.width/_canvas.scaleFactor-(wide?34:16));
            float totalWidth=w, gutter=wide?12:16;
            w-=gutter;
            float header=wide?100:91, left=wide?(w-16)*2/3:w, margin=wide?16:9;
            _bodyHeader=header;
            float mw=left-2*margin,mh=mw*2/3,chartY=header+(wide?60:48);
            float ny=wide?header:chartY+mh+9,nx=wide?left:0,nw=w-nx,nh=wide?chartY+mh+margin-ny:285;
            float h=Screen.height/_canvas.scaleFactor*(wide?.84f:.92f);
            _book.sizeDelta=new Vector2(totalWidth,h);
            Box(_pages,1,header,w-1,h-header-2);Box(_pageBar,w,header+4,gutter-2,h-header-8);
            _pages.content.sizeDelta=new Vector2(0,0);
            Box(_header,1,1,totalWidth-2,header-1);Box(_chartPage,1,header,left-1,chartY+mh+margin-header);
            Box(_region,wide?24:15,wide?22:16,totalWidth-95,18);Box(_title,wide?24:15,wide?42:36,totalWidth-95,42);
            Box(_close,totalWidth-(wide?68:59),header*.5f-22,44,44); Caption(_close,"×");
            Box(_place,margin,header+6,left-202,wide?46:34);
            Box(_farmTab,left-margin-(wide?196:155),header+9,wide?75:57,32);Box(_townTab,left-margin-(wide?115:93),header+9,wide?115:93,32);
            _place.resizeTextMaxSize=wide?23:19;
            _farmTab.GetComponentInChildren<Text>().resizeTextMaxSize=_townTab.GetComponentInChildren<Text>().resizeTextMaxSize=wide?15:13;
            Tab(_farmTab,NameOf(SceneNames.Farm,0),_owner.ViewedScene==SceneNames.Farm);
            Tab(_townTab,NameOf(SceneNames.Town,0),_owner.ViewedScene==SceneNames.Town);
            Box(_frame,margin,chartY,mw,mh);
            Box(_surface,2,2,mw-4,mh-4);
            Box(_notes,nx,ny,nw-1,nh);
            if(wide)Box(_spine,0,0,3,nh);else Box(_spine,0,0,nw-1,3);
            float pad=wide?18:12,iw=nw-2*pad,y=wide?16:12;
            void Row(Component component,float height){Box(component,pad,y,iw,height);y+=height;}
            void IconHeading(Text heading,string value){Box(heading,pad+6,y,iw-6,16);heading.text="     "+value.ToUpperInvariant();y+=18;}
            void Rule(RectTransform rect){y+=wide?6:5;Box(rect,pad,y,iw,1);y+=9;}
            _region.text="VAALARA";_title.text=T("title");_place.text=NameOf(_owner.ViewedScene,_owner.ViewedFloor);
            foreach(var text in new[]{_position,_quest,_pinInfo})text.resizeTextMaxSize=wide?20:16;
            IconHeading(_positionHeading,T("you"));Row(_position,wide?25:24);
            _position.text=NameOf(_owner.Chart.SceneId,_owner.Chart.Floor)+Grid(_owner.Chart.Bounds,_owner.PlayerPosition);
            _player.gameObject.SetActive(!_owner.IsLocal);
            if(!_owner.IsLocal){Box(_player,pad+iw-91,y-25,91,25);Caption(_player,T("here"));}
            Rule(_firstRule);
            IconHeading(_questHeading,T("quest"));Row(_quest,wide?27:24);
            bool quest=!string.IsNullOrEmpty(_owner.QuestTitle);
            var objective=_owner.Objective;
            _quest.text=quest?_owner.QuestTitle:T("noquest");
            _next.text=quest?_owner.NextObjective:"";Row(_next,wide?25:22);
            _targetKind.text=quest?(objective==null?T("unknown"):(objective.IsArea?T("area")+" · ":"")+(InGatheringGrove(objective)?LocalizationService.Text("Bosque de coleta","Gathering grove"):LocalizationService.Get(objective.LabelKey))):"";
            Row(_targetKind,wide?23:24);
            bool remote=objective!=null&&objective.SceneName!=_owner.ViewedScene;
            _objective.gameObject.SetActive(remote);
            if(remote){Box(_objective,pad,y,118,28);Caption(_objective,T("show"));y+=30;}
            Rule(_secondRule);
            var wp=VaalaraMapWaypoint.Current;
            IconHeading(_pinHeading,LocalizationService.Text("Seu destino","Your destination"));
            Row(_pinInfo,wide?26:23);
            var wb=wp!=null && wp.SceneName==_owner.Chart.SceneId&&wp.CaveFloor==_owner.Chart.Floor?_owner.Chart.Bounds:VaalaraMapProjection.BoundsFor(wp?.SceneName);
            _pinInfo.text=wp==null?LocalizationService.Text("Nenhum destino marcado","No destination marked"):NameOf(wp.SceneName,wp.CaveFloor)+Grid(wb,new Vector2(wp.X,wp.Y));
            Box(_mark,pad,y+3,wp==null?128:104,34);Box(_clear,pad+110,y+3,60,34);y+=37;
            _mark.interactable=_owner.ViewedBounds.width>0;
            Caption(_mark,_owner.Placing?LocalizationService.Text("Cancelar","Cancel"):wp==null?T("mark"):LocalizationService.Text("Mudar destino","Move marker"));
            _clear.gameObject.SetActive(wp!=null);Caption(_clear,LocalizationService.Text("Limpar","Clear"));
            bool other=wp!=null&&(wp.SceneName!=_owner.ViewedScene||wp.CaveFloor!=_owner.ViewedFloor);
            _dest.gameObject.SetActive(other);Box(_dest,pad+213,y-37,Mathf.Max(55,iw-213),34);Caption(_dest,T("show"));
            _pinHint.text=_owner.Placing?LocalizationService.Text("Toque no mapa ou use as setas e Enter.","Tap the map or use the arrows and Enter."):"";Row(_pinHint,_owner.Placing?27:0);
            if(!wide)
            {
                nh=y+8;Box(_notes,nx,ny,nw-1,nh);

            }
            Box(_inspect,wide?18:10,ny+nh+8,w-(wide?36:20),40);
            Caption(_inspect,(_inspecting?"▾   ":"▸   ")+LocalizationService.Text("Inspecionar peças do mapa","Inspect map features")+(_inspection==null?"":" · "+LocalizationService.Get(_inspection)));
            _inspect.interactable=VaalaraMapProjection.Landmarks(_owner.ViewedScene).Count>0;
            _landmarkList.gameObject.SetActive(_inspecting && _inspect.interactable);
            if(_landmarkList.gameObject.activeSelf)
            {
                var locations=VaalaraMapProjection.Landmarks(_owner.ViewedScene);
                float listHeight=Mathf.Min(wide?200:165,35*locations.Count);
                Box(_landmarkList,1,ny+nh-listHeight,wide?left-2:w-2,listHeight);
                for(int i=_landmarkList.content.childCount-1;i>=0;i--){var old=_landmarkList.content.GetChild(i).gameObject;old.SetActive(false);Object.Destroy(old);}
                foreach(var location in locations)
                {
                    var button=Button(_landmarkList.content,location.LabelKey,Moss,Cream,()=>
                    {
                        _inspection=location.LabelKey;_inspecting=false;
                        _owner.InspectLandmark(location.WorldPosition);
                    });
                    Caption(button,LocalizationService.Get(location.LabelKey));
                    ((RectTransform)button.transform).SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,32);
                }
            }
            float routeY=ny+nh+59;
            Box(_routesHeading,wide?22:10,routeY,w-40,31);_routesHeading.text=LocalizationService.Text("Rotas","Routes");
            bool fromFarm=_owner.Chart.SceneId==SceneNames.Farm;
            Box(_road,wide?22:10,routeY+34,fromFarm?(w-26)*.5f:w-20,46);
            _cave.gameObject.SetActive(fromFarm);Box(_cave,w*.5f+3,routeY+34,(w-26)*.5f,46);
            Caption(_road,fromFarm || _owner.InTownHouse?NameOf(SceneNames.Town,0):NameOf(SceneNames.Farm,0));Caption(_cave,T("cave"));
            float gx=wide?22:10, groupWidth=w-gx*2, walkY=routeY+95;
            int columns=Mathf.Max(1,Mathf.FloorToInt((groupWidth+7)/152));
            var walk=_owner.WalkDestinations;
            _walkHeading.gameObject.SetActive(walk.Count>0);
            _walkHeading.text=LocalizationService.Text("Caminhar até","Walk to");
            Box(_walkHeading,gx,walkY,groupWidth,30);
            float buttonWidth=(groupWidth-(columns-1)*7)/columns;
            for(int i=0;i<walk.Count;i++)
            {
                if(i==_walkButtons.Count)
                {
                    int index=i;
                    var link=Button(_pages.content,"Walk",Moss,Cream,()=>_owner.StartWalking(_owner.WalkDestinations[index]));
                    AlignLink(link);_walkButtons.Add(link);
                }
                var control=_walkButtons[i];control.gameObject.SetActive(true);control.name="WalkTo_"+walk[i].Id;
                control.interactable=walk[i].Available;Caption(control,walk[i].Label);
                Box(control,gx+(i%columns)*(buttonWidth+7),walkY+36+(i/columns)*51,buttonWidth,44);
            }
            for(int i=walk.Count;i<_walkButtons.Count;i++)_walkButtons[i].gameObject.SetActive(false);
            _pages.content.sizeDelta=new Vector2(0,walkY+36+Mathf.CeilToInt(walk.Count/(float)columns)*51+16-header);
            _terrain.texture=_owner.ViewedScene==SceneNames.Farm && _farmMap!=null
                ?_farmMap:_owner.IsLocal?_owner.Chart.Artwork:_owner.ViewedScene==SceneNames.Town?_townMap:null;
            _terrain.enabled=_terrain.texture!=null;
            DrawPoints(wide);
        }

        private void DrawPoints(bool wide)
        {
            for(int i=_marks.childCount-1;i>=0;i--)
            {
                var old=_marks.GetChild(i).gameObject;old.SetActive(false);Object.Destroy(old);
            }
            var bounds=_owner.ViewedBounds;
            if(bounds.width<=0||bounds.height<=0)
            {
                var region=Label(_marks,"UnknownChart",21,Cream,true);
                region.text=NameOf(_owner.ViewedScene,_owner.ViewedFloor);region.alignment=TextAnchor.MiddleCenter;
                Place(region.rectTransform,.08f,.34f,.92f,.66f);
                return;
            }
            var objective=_owner.Objective;
            bool showObjective=objective!=null && objective.SceneName==_owner.ViewedScene && objective.HasPosition;
            var objectivePosition=showObjective?(InGatheringGrove(objective)?CindarsHope.Farm.PrototypeFarmSpace.Grove:objective.WorldPosition):Vector2.zero;
            if (showObjective && objective.IsArea)
            {
                float diameter=Mathf.Clamp(_surface.rect.width*.115f,39,78);
                MakeSymbol(_marks,"SearchArea",4,Gold,Rect.PointToNormalized(bounds,objectivePosition),diameter);
            }
            if (showObjective)
                MakeSymbol(_marks,"ObjectiveMarker",1,Gold,Rect.PointToNormalized(bounds,objectivePosition),24);
            var waypoint=VaalaraMapWaypoint.Current;
            if(waypoint!=null && waypoint.SceneName==_owner.ViewedScene && waypoint.CaveFloor==_owner.ViewedFloor)
                MakeSymbol(_marks,"DestinationMarker",2,Rose,Rect.PointToNormalized(bounds,new Vector2(waypoint.X,waypoint.Y)),23);
            if(_owner.IsLocal)
                MakeSymbol(_marks,"PlayerMarker",0,Sea,Rect.PointToNormalized(bounds,_owner.PlayerPosition),wide?20:17);
            if(_owner.Selected.HasValue)
                MakeSymbol(_marks,"SelectedMarker",3,Cream,_owner.Selected.Value,wide?38:28);
        }
    }
}
