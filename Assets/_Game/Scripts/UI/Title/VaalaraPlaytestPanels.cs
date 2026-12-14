using System;
using System.IO;
using System.Collections.Generic;
using CindarsHope.UI.Map;
using CindarsHope.Foundation;
using CindarsHope.Inventory.Data;
using CindarsHope.Skills;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Inventory;
using CindarsHope.Localization;
using UnityEngine;
using UnityEngine.Video;
using static CindarsHope.UI.Title.CampaignMenuGui;

namespace CindarsHope.UI.Title
{
    internal sealed class VaalaraPlaytestPanels
    {
        private enum Page { None, Journeys, Movies, Farm, Town, Backpack, Catalog, Powers }
        private readonly GameObject _host;
        private readonly Action _closeOwner;
        private readonly Func<bool> _fromTitle;
        private VideoPlayer _player;
        private Page _page;
        private bool _fromJourney, _chooseClip, _chooseSpeed, _play;
        private int _clip, _rate;
        private string _query="", _error;
        private Vector2 _scroll, _choices;
        private Texture2D _map;
        private MapLocation _place;
        private bool _sections;
        private string _catalogQuery="";
        private readonly float[] _jumps=new float[9];
        private readonly List<ItemDataSO> _items=new(), _filteredItems=new();
        private string _lastFilter;
        private GUIStyle _searchStyle;
        private readonly struct Clip
        {
            internal readonly string Id, Pt, En, HintPt, HintEn;
            internal Clip(string id,string pt,string en,string hp,string he)
            {Id=id;Pt=pt;En=en;HintPt=hp;HintEn=he;}
            internal string Name=>T(Pt,En);
            internal string Hint=>T(HintPt,HintEn);
        }
        private static readonly Clip[] Clips={
            new("escudos","Guarda com escudo","Shield guard","Acompanhe a guarda do personagem e a resposta do inimigo.","Watch the guard and the enemy’s response."),
            new("sopro","Sopro em área","Area breath","O aviso marca onde o sopro pode atingir.","The warning marks the reach of the breath."),
            new("nova","Nova de gelo","Ice nova","Observe a expansão do gelo ao redor do conjurador.","Watch the ice expand around the caster."),
            new("cao","Ataque do cão de brasas","Ember hound attack","Compare a preparação da criatura e o avanço.","Compare the wind-up and lunge."),
            new("morcego","Investida do morcego","Bat charge","Observe as asas no instante da investida.","Watch the wings during the charge."),
            new("besouro","Mordida do besouro","Beetle bite","À esquerda, a mordida anterior. À direita, as mandíbulas fecham no contato.","Previous bite on the left. On the right, the jaws close on impact."),
            new("moradores","Moradores de Dornécia","Dornecia residents","Compare os gestos e o apoio dos pés dos moradores.","Compare gestures and foot placement."),
            new("gato","Gato de Eiran","Eiran’s cat","Observe o apoio das patas durante a caminhada e o repouso.","Watch the paws during walking and rest."),
            new("praca","Contornar a fonte","Around the fountain","Percurso pela borda sul, lateral e parte de trás da fonte.","A route around the southern rim, side and back of the fountain."),
            new("amb-fazenda","Fazenda · braseiro","Farm · brazier","O braseiro acompanha a boca da forja.","The brazier follows the mouth of the forge."),
            new("amb-cidade","Cidade · fonte","Town · fountain","A espuma acompanha os jatos na bacia de pedra.","Foam follows the jets in the stone basin."),
            new("amb-estalagem","Estalagem · janela","Inn · window","Luz e cortina se movem junto à janela.","The light and curtain move by the window."),
            new("amb-caverna","Caverna · infiltração","Cave · seepage","As gotas caem e se desfazem no mesmo ponto do piso.","Droplets fall and break on the same spot."),
            new("rega","Rega","Watering","Veja quando o bico inclina e onde as gotas atingem o chão.","Watch the spout tilt and the drops hit the ground."),
            new("esquiva","Esquiva","Dodge","Observe o apoio do pé e a saída lateral.","Watch the foot placement and lateral step."),
            new("enxada","Enxada","Hoe","Acompanhe as mãos e o arco da ferramenta.","Follow the hands and the arc of the hoe."),
            new("semear","Semeadura","Sowing","Observe a flexão dos joelhos e a mão que solta a semente.","Watch the knees bend and the hand release the seed."),
            new("conjurar","Conjuração","Casting","Acompanhe a preparação e a abertura dos braços.","Follow the wind-up and opening of the arms."),
            new("guardar","Guarda","Guard","Observe a posição do escudo durante a defesa.","Watch the shield during the block.")
        };
        private static readonly float[] Rates={1f,.5f,.25f};
        private string RateName(int i)=>i==0?T("Velocidade normal","Normal speed"):i==1?T("Meia velocidade","Half speed"):T("Um quarto da velocidade","Quarter speed");
        internal bool IsOpen=>_page!=Page.None;
        internal VaalaraPlaytestPanels(GameObject host, Action closeOwner=null, Func<bool> fromTitle=null)
        {_host=host;_closeOwner=closeOwner;_fromTitle=fromTitle;}
        internal void OpenJourneys(){Close();_page=Page.Journeys;_query="";_scroll=Vector2.zero;}
        internal void OpenAnimations(){Close();_page=Page.Movies;_scroll=Vector2.zero;_clip=0;_rate=0;LoadMovie();}
        internal void Close()
        {
            ReleaseMovie();_page=Page.None;_fromJourney=false;_chooseClip=false;_chooseSpeed=false;_sections=false;_map=null;_place=null;_items.Clear();_filteredItems.Clear();_lastFilter=null;
        }
        internal void Back()
        {
            if(_sections){_sections=false;return;}
            if(_chooseClip || _chooseSpeed){_chooseClip=_chooseSpeed=false;return;}
            if(_fromJourney || _page==Page.Farm || _page==Page.Town || _page==Page.Backpack || _page==Page.Powers || _page==Page.Catalog){OpenJourneys();return;}
            Close();
        }
        private void ReleaseMovie()
        {
            if(!_player)return;
            _player.prepareCompleted-=Prepared;_player.errorReceived-=Failed;
            _player.Stop();UnityEngine.Object.Destroy(_player);_player=null;
        }
        private void SelectClip(int index)
        {
            if(index<0 || index>=Clips.Length)return;
            _clip=index;
            LoadMovie();
        }
        private void LoadMovie()
        {
            _error=null;_play=true;
            if(!_player)
            {
                _player=_host.AddComponent<VideoPlayer>();
                _player.playOnAwake=false;_player.audioOutputMode=VideoAudioOutputMode.None;
                _player.renderMode=VideoRenderMode.APIOnly;_player.timeUpdateMode=VideoTimeUpdateMode.UnscaledGameTime;
                _player.isLooping=true;_player.source=VideoSource.Url;
                _player.prepareCompleted+=Prepared;_player.errorReceived+=Failed;
            }
            else _player.Stop();
            _player.url=Path.Combine(Application.streamingAssetsPath,"VaalaraComparisons",Clips[_clip].Id+".mp4").Replace('\\','/');
            _player.Prepare();
        }
        private void Prepared(VideoPlayer player){player.playbackSpeed=Rates[_rate];if(_play)player.Play();}
        private void Failed(VideoPlayer player,string message){_error=T("Não foi possível carregar o clipe.","The clip could not be loaded.");}
        internal void Draw()
        {
            if(!IsOpen)return;
            var matrix=GUI.matrix;int depth=GUI.depth;bool enabled=GUI.enabled;
            GUI.matrix=Matrix4x4.identity;GUI.depth=-1800;GUI.enabled=true;
            try
            {
                string title=_page==Page.Movies?T("Comparar animações","Compare animations"):_page==Page.Journeys?T("Escolher jornada","Choose a journey"):_page==Page.Farm?T("Fazenda","Farm"):_page==Page.Town?"Cindar’s Hope":_page==Page.Powers?T("Golpes e poderes","Moves and powers"):_page==Page.Catalog?T("Catálogo","Catalog"):T("Inventário","Inventory");
                bool narrow=Screen.width<700;
                float w=Mathf.Min(_page==Page.Movies?930:665,Screen.width-16);
                float h=_page==Page.Movies && narrow?Mathf.Min(Screen.height*.92f,w*.40f+237):Mathf.Min(Screen.height*(narrow?.92f:.84f),820);
                Plate(new Rect(0,0,Screen.width,Screen.height),Shade);
                var page=new Rect((Screen.width-w)/2,(Screen.height-h)/2,w,h);
                VaalaraChrome.DrawPanel(page);
                float head=narrow?91:99,pad=narrow?15:25;
                VaalaraChrome.DrawHeader(new Rect(page.x,page.y,w,head));
                Label(new Rect(page.x+pad,page.y+20,w-91,22),"CINDAR’S HOPE",11,Gold);
                Label(new Rect(page.x+pad,page.y+38,w-91,43),title,32,Ink,true);
                if(Action(new Rect(page.xMax-pad-44,page.y+(head-44)/2,44,44),"×")){Back();return;}
                var body=new Rect(page.x+pad,page.y+head+16,w-2*pad,h-head-30);
                if(_page==Page.Movies)Movies(body);
                else if(_page==Page.Journeys)Journeys(body);
                else if(_page==Page.Backpack)Backpack(body);
                else if(_page==Page.Catalog)Catalog(body);
                else if(_page==Page.Powers)Powers(body);
                else if(_map)Map(body);
            }
            finally{GUI.matrix=matrix;GUI.depth=depth;GUI.enabled=enabled;}
        }
        private void Movies(Rect b)
        {
            float aspect=_player && _player.texture ? _player.texture.width/(float)_player.texture.height : 1.53f;
            float movieHeight=Mathf.Min(Screen.height*.60f,b.width/aspect);
            float contentHeight=movieHeight+138;
            _scroll=GUI.BeginScrollView(b,_scroll,new Rect(0,0,b.width,contentHeight),false,false,GUIStyle.none,GUIStyle.none);
            try{MovieControls(new Rect(0,0,b.width,contentHeight),movieHeight);}
            finally{GUI.EndScrollView();}
        }
        private void MovieControls(Rect b,float movieHeight)
        {
            float split=b.width*.55f;
            if(Action(new Rect(b.x,b.y,split-4,43),Clips[_clip].Name+"  ▾")){_chooseClip=!_chooseClip;_chooseSpeed=false;_choices=Vector2.zero;}
            if(Action(new Rect(b.x+split+4,b.y,b.width-split-4,43),RateName(_rate)+"  ▾")){_chooseSpeed=!_chooseSpeed;_chooseClip=false;_choices=Vector2.zero;}
            float start=b.y+58;
            var picture=new Rect(b.x,start,b.width,movieHeight);
            Plate(picture,new Color32(18,31,24,255));
            if(_player && _player.texture)GUI.DrawTexture(picture,_player.texture,ScaleMode.ScaleToFit);
            else Label(new Rect(picture.x+12,picture.center.y-16,picture.width-24,32),_error??T("Carregando…","Loading…"),15,Ink);
            var bar=new Rect(b.x,picture.yMax,b.width,46);Plate(bar,new Color32(24,38,31,255));
            bool wasEnabled=GUI.enabled;GUI.enabled=wasEnabled && !_chooseClip && !_chooseSpeed;
            if(_player && _player.isPrepared)
            {
                if(Action(new Rect(bar.x+4,bar.y+4,85,37),_play?T("Pausar","Pause"):T("Reproduzir","Play")))
                {_play=!_play;if(_play)_player.Play();else _player.Pause();}
                double pos=_player.time;
                if(_player.canSetTime && _player.length>0)
                {
                    float t=GUI.HorizontalSlider(new Rect(bar.x+100,bar.y+16,bar.width-169,20),(float)pos,0,(float)_player.length);
                    if(Mathf.Abs(t-(float)pos)>.02f){_play=false;_player.Pause();_player.time=t;}
                }
                Label(new Rect(bar.xMax-60,bar.y+4,57,37),pos.ToString("0.0")+" s",14,Ink);
            }
            GUI.enabled=wasEnabled;
            Label(new Rect(b.x,bar.yMax+2,b.width,34),Clips[_clip].Hint,12,Ink);
            if(!_chooseClip&&!_chooseSpeed)return;
            int count=_chooseClip?Clips.Length:Rates.Length;
            var list=new Rect(b.x,start,b.width,Mathf.Min(b.yMax-start,count*39+4));
            Plate(list,Forest);
            _choices=VaalaraChrome.BeginScroll(list,_choices,new Rect(0,0,list.width-18,count*39));
            for(int i=0;i<count;i++)if(Action(new Rect(1,i*39,list.width-20,37),_chooseClip?Clips[i].Name:RateName(i)))
            {
                if(_chooseClip)SelectClip(i);
                else{_rate=i;if(_player && _player.isPrepared)_player.playbackSpeed=Rates[i];}
                _chooseClip=_chooseSpeed=false;break;
            }
            GUI.EndScrollView();
        }
        private void Map(Rect b)
        {
            if(_place!=null)
            {
                Label(new Rect(b.x,b.y,b.width,31),LocalizationService.Get(_place.LabelKey),20,Gold,true);
                b.yMin+=33;
            }
            float scale=Mathf.Min(b.width/_map.width,b.height/_map.height);
            var picture=new Rect(b.center-new Vector2(_map.width,_map.height)*scale/2,new Vector2(_map.width,_map.height)*scale);
            GUI.DrawTexture(picture,_map);
            if(_place==null)return;
            var bounds=VaalaraMapProjection.BoundsFor(_place.SceneName);
            float x=picture.x+Mathf.InverseLerp(bounds.xMin,bounds.xMax,_place.WorldPosition.x)*picture.width;
            float y=picture.yMax-Mathf.InverseLerp(bounds.yMin,bounds.yMax,_place.WorldPosition.y)*picture.height;
            Plate(new Rect(x-6,y-6,12,12),Forest);Plate(new Rect(x-4,y-4,8,8),Gold);
        }
        private void Search(Rect rect,string key,string hint,ref string text)
        {
            VaalaraChrome.DrawButton(rect);
            GUI.SetNextControlName(key);
            var style=_searchStyle??=new GUIStyle(GUI.skin.textField){font=CindarsHope.Core.VaalaraType.Body,fontSize=14,padding=new RectOffset(10,6,7,5)};
            style.normal.background=null;style.focused.background=null;style.normal.textColor=Ink;style.focused.textColor=Ink;
            text=GUI.TextField(rect,text,style);
            if(text.Length==0 && GUI.GetNameOfFocusedControl()!=key)Label(new Rect(rect.x+10,rect.y,rect.width-14,rect.height),hint,14,Ink);
        }
        private void Journeys(Rect b)
        {
            float width=(b.width-8)*.5f;
            Search(new Rect(b.x,b.y,width,44),"JourneySearch",T("Buscar jornada","Search journeys"),ref _query);
            if(Action(new Rect(b.x+width+8,b.y,width,44),T("Ir para uma seção…","Jump to section…")+"  ▾"))_sections=!_sections;
            var view=new Rect(b.x,b.y+54,b.width,b.height-54);
            _scroll=VaalaraChrome.BeginScroll(view,_scroll,new Rect(0,0,view.width-18,Mathf.Max(view.height,view.width<500?3400:2300)));
            float avail=view.width-18,y=0;
            var save=GameBootstrap.Instance?.SaveManager as CindarsHope.Save.SaveManager;
            void Launch(string scene=null,MapLocation place=null,Type target=null,Action open=null,bool interact=true,bool resume=false,int floor=0,Action setup=null)
                =>VaalaraJourneyLaunch.Begin(save,_fromTitle?.Invoke()==true,resume,_closeOwner??Close,scene,place,target,open,interact,floor,setup);
            bool Hits(string name)=>name.IndexOf(_query,StringComparison.CurrentCultureIgnoreCase)>=0;
            void Open(Page dest,MapLocation place=null)
            {
                if(dest==Page.Movies){OpenAnimations();_fromJourney=true;return;}
                _page=dest;_place=place;_scroll=Vector2.zero;_catalogQuery="";
                if(dest==Page.Catalog)
                {
                    _items.Clear();if(GameBootstrap.Instance?.ItemDatabase is ItemDatabaseSO db)_items.AddRange(db.All);
                }
                if(dest==Page.Farm||dest==Page.Town)_map=Resources.Load<Texture2D>("VaalaraAtlas/"+(dest==Page.Farm?"Farm":"Town"));
            }
            Label(new Rect(1,y,avail,40),T("Abra uma situação em uma cópia da campanha. Use “Voltar à campanha” para retomar de onde parou.","Open a situation in a copy of your campaign. Choose “Return to campaign” to pick up where you left off."),14,Ink);y+=43;
            void Entry(string label,Page dest,string hint="")
            {
                if(!Hits(label))return;
                float height=hint.Length>0?62:44;var r=new Rect(0,y,avail,height);
                VaalaraChrome.DrawButton(r);Label(new Rect(13,y+3,avail-24,36),label,15,Ink);
                if(hint.Length>0)Label(new Rect(13,y+35,avail-24,22),hint,12,Ink);
                if(GUI.Button(r,GUIContent.none,GUIStyle.none))Open(dest);
                y+=height+5;
            }
            Entry(T("Procurar no catálogo","Browse catalog"),Page.Catalog,T("Itens da campanha por nome ou ID.","Campaign items by name or ID."));
            Entry(T("Comparar animações","Compare animations"),Page.Movies);Entry(T("Golpes e poderes","Moves and powers"),Page.Powers);
            if(save?.IsInTestJourney==true)
            {
                if(Action(new Rect(0,y,avail,43),T("Voltar à campanha","Return to campaign")))
                    save.ReturnFromTestJourney(ok=>{if(ok)(_closeOwner??Close)();});
                y+=48;
            }
            if(save?.HasLastTestJourney==true)
            {
                if(Action(new Rect(0,y,avail,43),T("Retomar a última cópia de teste","Resume last test copy")))Launch(resume:true);
                y+=48;
            }
            var labels=new[]{T("Fazenda","Farm"),"Cindar’s Hope",T("Interior","Interior"),T("Caverna","Cave"),T("Personagem","Character"),T("Biomas da caverna","Cave biomes"),T("Vida em Dornécia","Life in Dornecia"),T("Marcos da aventura","Adventure milestones"),T("Marcas e altares","Marks and altars")};
            for(int g=0;g<labels.Length;g++)
            {
                _jumps[g]=y;
                var region=g==0?SceneNames.Farm:SceneNames.Town;
                int cols=Mathf.Max(2,Mathf.FloorToInt(avail/145));
                float tile=(avail-(cols-1)*7)/cols;
                int index=0;
                void Tile(string name,Action activate)
                {
                    if(!Hits(labels[g])&&!Hits(name))return;
                    if(index==0){Label(new Rect(0,y+4,avail,34),labels[g],20,Gold,true);y+=43;}
                    var r=new Rect((index%cols)*(tile+7),y+(index/cols)*58,tile,52);
                    if(Action(r,name))activate();
                    index++;
                }
                if(g<2)
                {
                    Tile(T("Explorar ","Explore ")+labels[g],()=>Launch(region));
                    if(g==0)
                    {
                        Tile(T("Canteiros","Farm plots"),()=>Launch(region,target:typeof(CindarsHope.Farm.FarmPlot),interact:false));
                        Tile(T("Criação de animais","Animal husbandry"),()=>Launch(region,target:typeof(CindarsHope.Farm.Animals.AnimalReleaseHandler),interact:false));
                        Tile(T("Pesca","Fishing"),()=>Launch(region,target:typeof(CindarsHope.World.FishingSpot),interact:false));
                        Tile(T("Porta da casa","Farmhouse door"),()=>Launch(region,target:typeof(CindarsHope.World.HouseDoorInteractable)));
                        Tile(T("Baú","Chest"),()=>Launch(region,target:typeof(CindarsHope.World.FarmHouseChestInteractable)));
                        Tile(T("Oficina","Workshop"),()=>Launch(region,target:typeof(CindarsHope.Craft.CraftingPoint)));
                        Tile(T("Descanso","Rest"),()=>Launch(region,target:typeof(CindarsHope.World.BedInteractable),interact:false));
                        Tile(T("Caixa de remessas","Shipping box"),()=>Launch(region,target:typeof(CindarsHope.Farm.Shipping.ShippingBinInteractable)));
                    }
                    else
                    {
                        Tile(T("Mercado","Market"),()=>Launch(region,target:typeof(CindarsHope.NPC.NpcShopController)));
                        Tile(T("Moradores","Residents"),()=>Launch(region,target:typeof(CindarsHope.NPC.NpcController)));
                        Tile(T("Missões","Quests"),()=>Launch(region,open:()=>CindarsHope.UI.Quests.Runtime.QuestLogPanelController.Instance?.Open()));
                    }
                    foreach(var point in VaalaraMapProjection.Landmarks(region))
                    {
                        if(g==0&&point.LabelKey.EndsWith(".shipping",StringComparison.Ordinal))continue;
                        Tile(LocalizationService.Get(point.LabelKey),()=>Launch(region,point));
                    }
                }
                else if(g==2)
                {
                    void Home(string id,string pt,string en,int hour)=>Tile(T(pt,en),()=>Launch(SceneNames.Town,setup:()=>VaalaraJourneyPresets.Clock(0,hour),open:()=>VaalaraJourneyPresets.Interior(id)));
                    Home("House_Residential_2","Armazém de Renko","Renko’s store",10);Home("House_CarvalhoTorto","Carvalho Torto","Crooked Oak",20);Home("House_GateKeeper","Posto do Guardião","Guardian’s station",10);
                    Tile(T("Portas e endereços","Doors and addresses"),()=>Launch(SceneNames.Town,target:typeof(CindarsHope.World.Scenes.TownInteriorThreshold),interact:false));
                }
                else if(g==3)
                    Tile(T("Explorar a caverna","Explore the cave"),()=>Launch(SceneNames.Farm,target:typeof(CindarsHope.Cave.Runtime.CaveEntranceInteractable)));
                else if(g==4)
                {
                    Tile(T("Inventário","Inventory"),()=>Launch(open:()=>CindarsHope.Core.GameEventBus.Publish(new CindarsHope.Core.Events.InventoryPanelOpenedEvent())));
                    Tile(T("Personagem","Character"),()=>Launch(open:()=>CindarsHope.Core.GameEventBus.Publish(new CindarsHope.Core.Events.EquipmentPanelOpenedEvent())));
                    Tile(T("Habilidades","Skills"),()=>Launch(open:()=>CindarsHope.Core.GameEventBus.Publish(new CindarsHope.Core.Events.SkillTreeOpenedEvent())));
                    Tile(T("Bestiário","Bestiary"),()=>Launch(open:()=>CindarsHope.UI.Runtime.Screens.VaalaraFieldNotes.OpenBestiary()));
                    Tile(T("Calendário","Calendar"),()=>Launch(open:()=>CindarsHope.UI.Runtime.Screens.VaalaraFieldNotes.OpenCalendar()));
                }
                else if(g==5)
                {
                    void Biome(int floor,string pt,string en)=>Tile(T(pt,en),()=>Launch(SceneNames.Farm,target:typeof(CindarsHope.Cave.Runtime.CaveEntranceInteractable),floor:floor));
                    foreach(var biome in VaalaraMapProjection.CaveRegions)Biome(biome.start,biome.pt,biome.en);
                }
                else if(g==6)
                {
                    void Give(string id,int count)=>(GameBootstrap.Instance.InventoryManager as InventoryManager)?.TryAddItem(id,count);
                    Tile(T("Primeiro plantio","First planting"),()=>Launch(SceneNames.Farm,target:typeof(CindarsHope.Farm.FarmPlot),interact:false,setup:()=>Give("item_seed_wheat",1)));
                    Tile(T("Pesca no píer","Fishing at the pier"),()=>Launch(SceneNames.Farm,target:typeof(CindarsHope.World.FishingSpot),interact:false));
                    Tile(T("Oficina e processamento","Workshop and processing"),()=>Launch(SceneNames.Farm,target:typeof(CindarsHope.Craft.CraftingPoint),setup:()=>{Give("item_material_iron_ore",6);Give("item_animal_goat_milk",6);Give("item_crop_brigandini_grape",6);}));
                    Tile(T("Colheita e remessa","Harvest and shipping"),()=>Launch(SceneNames.Farm,target:typeof(CindarsHope.Farm.FarmPlot),interact:false,setup:VaalaraJourneyPresets.Harvest));
                    Tile(T("Construção da estufa","Greenhouse construction"),()=>Launch(SceneNames.Farm,setup:()=>{Give("item_material_wood",10);(GameBootstrap.Instance.PlayerManager as CindarsHope.Player.PlayerManager)?.AddGold(100);}));
                    Tile(T("Suprimentos para Cindar","Supplies for Cindar"),()=>Launch(SceneNames.Town,setup:()=>{Give("item_material_wood",2);Give("item_material_stone",2);},open:()=>CindarsHope.UI.Quests.Runtime.QuestLogPanelController.Instance?.Open()));
                }
                else if(g==7)
                {
                    Tile(T("Grimório e quatro habilidades","Grimoire and four skills"),()=>Launch(SceneNames.Farm,target:typeof(CindarsHope.Cave.Runtime.CaveEntranceInteractable),floor:26,setup:VaalaraJourneyPresets.Magic,open:()=>CindarsHope.Core.GameEventBus.Publish(new CindarsHope.Core.Events.SkillTreeOpenedEvent())));
                    Tile(T("Caverna · primeiro encontro","Cave · first encounter"),()=>Launch(SceneNames.Farm,target:typeof(CindarsHope.Cave.Runtime.CaveEntranceInteractable),floor:1));
                    Tile(T("Acessórios e relíquias","Accessories and relics"),()=>Launch(SceneNames.Town,setup:()=>
                    {
                        if(GameBootstrap.Instance.ItemDatabase is ItemDatabaseSO catalog && GameBootstrap.Instance.InventoryManager is InventoryManager bag)
                            foreach(var item in catalog.All)if(item!=null && CindarsHope.Equipment.AccessoryCatalog.ResolveFromInstanceId(item.Id)!=null)bag.TryAddItem(item.Id,1);
                    },open:()=>CindarsHope.Core.GameEventBus.Publish(new CindarsHope.Core.Events.InventoryPanelOpenedEvent())));
                }
                else
                {
                    Tile(T("Oferenda da colheita","Harvest offering"),()=>Launch(SceneNames.Farm,target:typeof(CindarsHope.Fonte.FonteInteractable),setup:()=>VaalaraJourneyPresets.Give("item_crop_wheat",2)));
                    Tile(T("Noite de Alihana","Alihana’s night"),()=>Launch(SceneNames.Farm,target:typeof(CindarsHope.Fonte.FonteInteractable),setup:()=>VaalaraJourneyPresets.Clock(7,21)));
                }
                y+=Mathf.CeilToInt(index/(float)cols)*58;
            }
            GUI.EndScrollView();
            if(_sections)
            {
                float x=b.x+width+8;
                Plate(new Rect(x,b.y+45,width,labels.Length*41),Forest);
                for(int i=0;i<labels.Length;i++)
                    if(Action(new Rect(x,b.y+45+i*41,width,40),labels[i])){_query="";_scroll.y=_jumps[i];_sections=false;}
            }
        }
        private void Catalog(Rect b)
        {
            Search(new Rect(b.x,b.y,b.width,42),"CatalogSearch",T("Buscar por nome ou ID","Search name or ID"),ref _catalogQuery);
            b.yMin+=48;
            if(_lastFilter!=_catalogQuery)
            {
                _lastFilter=_catalogQuery;_filteredItems.Clear();
                foreach(var item in _items)if(item!=null && Matches(item))_filteredItems.Add(item);
                _scroll=Vector2.zero;
            }
            float content=_filteredItems.Count*50;
            _scroll=VaalaraChrome.BeginScroll(b,_scroll,new Rect(0,0,b.width-18,Mathf.Max(content,b.height-1)));
            int first=Mathf.Max(0,(int)(_scroll.y/50));
            int end=Mathf.Min(_filteredItems.Count,first+Mathf.CeilToInt(b.height/50)+1);
            float y=first*50;
            for(int i=first;i<end;i++)
            {
                var item=_filteredItems[i];
                var r=new Rect(0,y,b.width-20,47);VaalaraChrome.DrawButton(r);
                VaalaraPanelStyle.Icon(new Rect(7,y+5,37,37),InventoryItemPresentation.Icon(item));
                Label(new Rect(49,y+2,r.width-54,25),InventoryItemPresentation.Name(item,LocalizationService.IsEnglish),15,Ink);
                Label(new Rect(49,y+25,r.width-54,18),item.Id,11,Gold);y+=50;
            }
            GUI.EndScrollView();
            bool Matches(ItemDataSO item)=>_catalogQuery.Length==0 || item.Id.IndexOf(_catalogQuery,StringComparison.OrdinalIgnoreCase)>=0 ||
                InventoryItemPresentation.Name(item,LocalizationService.IsEnglish).IndexOf(_catalogQuery,StringComparison.CurrentCultureIgnoreCase)>=0;
        }
        private void Powers(Rect b)
        {
            var manager=SkillTreeManager.Instance;
            if(manager==null)return;
            float height=0;
            foreach(var tree in manager.TreeIndex.Values)height+=40+tree.Nodes.Count*44;
            _scroll=VaalaraChrome.BeginScroll(b,_scroll,new Rect(0,0,b.width-18,height));
            float y=0;
            foreach(var tree in manager.TreeIndex.Values)
            {
                Label(new Rect(0,y,b.width-20,36),LocalizationService.Display(tree.DisplayName),20,Gold,true);y+=40;
                foreach(var node in tree.Nodes)
                {
                    var r=new Rect(0,y,b.width-20,41);VaalaraChrome.DrawButton(r);
                    Label(new Rect(10,y,r.width-77,41),LocalizationService.Display(node.DisplayName),14,Ink);
                    Label(new Rect(r.xMax-65,y,61,41),manager.GetRank(node.SkillNodeId)+" / "+node.AuthoredMaxRank,14,Gold);y+=44;
                }
            }
            GUI.EndScrollView();
        }
        private void Backpack(Rect b)
        {
            var bag=GameBootstrap.Instance?.InventoryManager as InventoryManager;
            if(bag==null)return;
            int count=0;
            for(int i=0;i<bag.Capacity;i++)if(bag.TryGetSlot(i,out var slot)&&slot!=null&&!slot.IsEmpty)count++;
            if(count==0){Label(b,T("Mochila vazia","Backpack empty"),16,Ink);return;}
            _scroll=VaalaraChrome.BeginScroll(b,_scroll,new Rect(0,0,b.width-18,count*50));
            int row=0;
            for(int i=0;i<bag.Capacity;i++)
            {
                if(!bag.TryGetSlot(i,out var slot)||slot==null||slot.IsEmpty||!bag.TryGetItemData(slot.ItemId,out var item))continue;
                var rect=new Rect(1,row++*50,b.width-20,47);VaalaraChrome.DrawButton(rect);
                VaalaraPanelStyle.Icon(new Rect(rect.x+5,rect.y+4,39,39),InventoryItemPresentation.Icon(item));
                Label(new Rect(rect.x+50,rect.y,rect.width-54,47),InventoryItemPresentation.Name(item,LocalizationService.IsEnglish)+" ×"+slot.Amount,15,Ink);
            }
            GUI.EndScrollView();
        }
    }
}
