using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Localization;
using CindarsHope.UI.Quests.Runtime;
using CindarsHope.UI.Runtime;
using CindarsHope.UI.Runtime.Screens;
using CindarsHope.UI.Title;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.UI;
using static CindarsHope.UI.Title.CampaignMenuGui;

namespace CindarsHope.UI.HUD
{
    [DisallowMultipleComponent]
    [DefaultExecutionOrder(-120)]
    public sealed partial class GameplayHudTextOverlay : MonoBehaviour
    {
        private const int MinutesPerPhase=720;
        private bool _vitalsSeeded,_hasPrompt,_expanded;
        private string _prompt;
        private string _houseId;
        private int _hp,_maxHp,_mana,_maxMana,_stamina,_maxStamina,_hunger,_maxHunger,_gold;
        private Views.QuestTrackerHudView _questTracker;
        private Canvas _hudCanvas;
        private HudUnderlay _underlay;
        private bool _paintingUnderlay;
        private static readonly Color Glass=new Color32(20,34,30,234);
        private static readonly string[] DockKeys={"I","K","U","J","C","M"};
        private static readonly string[] DockPt={"Inventário","Personagem","Habilidades","Missões","Produção de bolso","Mapa de viagem"};
        private static readonly string[] DockEn={"Inventory","Character","Skills","Quests","Pocket crafting","Map"};
        public void Build()
        {
            var canvas=gameObject.AddComponent<Canvas>();_hudCanvas=canvas;canvas.renderMode=RenderMode.ScreenSpaceOverlay;canvas.sortingOrder=5000;
            var scaler=gameObject.AddComponent<CanvasScaler>();
            scaler.uiScaleMode=CanvasScaler.ScaleMode.ScaleWithScreenSize;scaler.referenceResolution=new Vector2(1920,1080);scaler.matchWidthOrHeight=.5f;
            _questTracker=gameObject.AddComponent<Views.QuestTrackerHudView>();
            _questTracker.Initialize(GameplayHudCanvasController.Instance?.ViewModel);
            _underlay=new HudUnderlay(transform);
            SeedFromManagers();
        }
        internal static Font ResolveBuiltinFont()=>VaalaraType.Body;
        private void Update()
        {
            ReadTouchDeck();
            if(!Blocked && Input.GetKeyDown(KeyCode.C))
                GameEventBus.Publish(new CindarsHope.Craft.Events.OpenCraftingStationRequestedEvent(CindarsHope.Craft.CraftingRuntime.PocketStationId,CindarsHope.Craft.Data.WorkshopType.None));
            if(!_vitalsSeeded)SeedFromManagers();
            _questTracker?.SetModalOpen(Blocked);
            bool small=Screen.width<660; const float scale=1f;
            if(_hudCanvas!=null)_questTracker?.PositionBelowClock((small?8:19)*scale,(small?119:130)*scale,_hudCanvas.scaleFactor);
        }
        private static bool Blocked=>GameBootstrap.Instance?.ModalManager?.HasActiveModal==true;
        private void OnGUI()
        {
            if(_questTracker==null || _underlay==null)return;
            bool modal=Blocked;
            bool behind=modal && GameBootstrap.Instance.ModalManager.CurrentModal!=ModalType.CampaignTitle;
            _underlay.SetVisible(behind);
            if(modal && (!behind || Event.current.type!=EventType.Repaint))return;
            bool small=Screen.width<660;
            const float scale=1f;
            var previous=GUI.matrix;int depth=GUI.depth;
            GUI.depth=90;GUI.matrix=Matrix4x4.Scale(new Vector3(scale,scale,1));
            try{
                _paintingUnderlay=behind;
                if(behind)_underlay.Begin(scale);
                Draw(Screen.width/scale,Screen.height/scale,small);
                if(behind)_underlay.End();
            }
            finally{_paintingUnderlay=false;GUI.matrix=previous;GUI.depth=depth;}
        }
        private void Draw(float w,float h,bool small)
        {
            var game=GameBootstrap.Instance;
            if(game==null)return;
            float top=small?51:62,bottom=54;
            Plate(new Rect(0,0,w,top),new Color32(18,28,25,255));
            Label(new Rect(small?12:38,0,52,top),"✥",small?26:38,Gold,true);
            Label(new Rect(small?42:76,2,190,top-4),"Cindar’s Hope",small?19:24,Ink,true,true);
            if(Hotspot(new Rect(10,5,208,top-10)))CampaignTitleView.Instance?.Open(true);
            if(w>760){
                Plate(new Rect(266,top/2-10,1,20),Rule);
                Label(new Rect(286,0,170,top),T("P R O T Ó T I P O   J O G Á V E L","P L A Y A B L E   P R O T O T Y P E"),9,new Color32(161,173,158,255));
            }
            if(!small){
                Label(new Rect(w-280,4,138,top-8),T("Ir direto para  ↗","Jump to  ↗"),13,Ink);
                if(Hotspot(new Rect(w-280,4,128,top-8))) {CampaignTitleView.Instance?.OpenJourneysFromGame();}
                Label(new Rect(w-147,4,90,top-8),T("Anotações","Notes"),13,Ink);
                if(Hotspot(new Rect(w-147,4,90,top-8))) VaalaraFieldNotes.OpenNotebook();
            }
            Label(new Rect(w-50,4,40,top-8),"☰",18,Ink);
            if(Hotspot(new Rect(w-62,4,58,top-8)))GameEventBus.Publish(new PauseOpenedEvent());
            string scene=SceneManager.GetActiveScene().name;
            var place=scene==SceneNames.Farm?T("Fazenda","Farm"):scene==SceneNames.Town?
                (string.IsNullOrEmpty(_houseId)?"Cindar’s Hope":LocalizationService.Get("world.house."+_houseId)):
                scene==SceneNames.CaveRuntime?Map.VaalaraMapProjection.CaveFloorLabel(CindarsHope.Cave.Runtime.CaveRunManager.Instance?.CurrentCaveLevel??0):T("Interior","Interior");
            float x=small?8:20,y=top+16;
            float regionWidth=Mathf.Clamp(place.Length*12+30,119,Mathf.Min(w-163,318));
            Panel(new Rect(x,y,regionWidth,55));
            Label(new Rect(x+12,y+3,138,18),"DORNÉCIA",10,Gold);
            Label(new Rect(x+12,y+19,regionWidth-17,32),place,small?19:24,Ink,true);
            var clock=game.GameTimeManager;
            var isDay=clock==null||clock.CurrentPhase==GamePhaseChangedEvent.GamePhase.Day;
            int hour=6,minute=0;
            if(clock!=null)ComputeHourMinute(clock,isDay,out hour,out minute);
            var calendar=new Rect(w-x-119,y,119,53);
            var date=CindarsHope.World.Calendar.GameDate.FromAbsoluteDay(game.TimeManager?.CurrentDay??1);
            string season=LocalizationService.Display(CindarsHope.UI.Calendar.CalendarDisplayNames.SeasonName(date.CurrentSeason));
            Panel(calendar);
            Label(new Rect(calendar.x+12,y+4,105,19),T("Dia ","Day ")+date.DayInSeason+T(" de "," of ")+season,13,Ink);
            Label(new Rect(calendar.x+12,y+21,82,29),$"{hour:00}h{minute:00}",19,Gold,true);
            if(Hotspot(calendar))VaalaraFieldNotes.OpenCalendar();
            int level=(game.PlayerProgressionManager as CindarsHope.Player.Progression.PlayerProgressionManager)?.Level??1;
            float touchHeight = TouchDeckVisible ? DeckHeight : 0;
            float vh=h-bottom-touchHeight-(small?61:67);
            float width=216;
            Panel(new Rect(x,vh,width,54));
            Label(new Rect(x+9,vh+1,150,17),T("NÍVEL ","LEVEL ")+level,11,Gold);
            float step=(width-18)/3;
            Meter(0,T("Vida","Health"),_hp,_maxHp,new Color32(215,98,83,255));
            Meter(1,T("Vigor","Stamina"),_stamina,_maxStamina,new Color32(176,177,93,255));
            Meter(2,T("Mana","Mana"),_mana,_maxMana,new Color32(109,174,195,255));
            if(!TouchDeckVisible)
            {
                string hint=_hasPrompt&&!string.IsNullOrWhiteSpace(_prompt)?LocalizationService.Display(_prompt):T("Interagir","Interact");
                float pw=Mathf.Clamp(50+hint.Length*7,96,Mathf.Max(96,w-width-3*x));
                var prompt=new Rect(w-x-pw,vh+12,pw,42);Panel(prompt);
                Plate(new Rect(prompt.x+11,prompt.y+10,20,22),Ink);
                Label(new Rect(prompt.x+17,prompt.y,18,prompt.height),"E",12,Forest);
                Label(new Rect(prompt.x+37,prompt.y,pw-40,prompt.height),hint,14,Ink);
                if(Hotspot(prompt))CindarsHope.Gameplay.Input.TouchGameplayInput.Press(CindarsHope.Gameplay.Input.TouchGameplayInput.Command.Interact);
            }
            if(TouchDeckVisible && !_paintingUnderlay) DrawTouchDeck(w,h,bottom);
            Plate(new Rect(0,h-bottom,w,bottom),Forest);
            Plate(new Rect(0,h-bottom,w,1),Rule);
            bool compactDock = small || w < 1020;
            if(compactDock&&Action(new Rect(x,h-bottom+2,191,bottom-4),T("Menus do jogo","Game menus"),false,false))_expanded=!_expanded;
            if(!compactDock||_expanded)
            {
                var captions=LocalizationService.IsEnglish?DockEn:DockPt;
                float left = x;
                if(compactDock)Panel(new Rect(x,h-bottom-221,215,221));
                for(int i=0;i<DockKeys.Length;i++)
                {
                    float span = i==4 || i==5 ? 158 : 113;
                    var btn=compactDock?new Rect(x,h-bottom-219+i*36,215,35):new Rect(left,h-bottom+5,span-3,bottom-11);
                    left+=span;
                    Plate(new Rect(btn.x+8,btn.center.y-10,22,20),new Color32(52,64,57,255));
                    Label(new Rect(btn.x+15,btn.center.y-10,16,20),DockKeys[i],12,new Color32(217,204,170,255));
                    Label(new Rect(btn.x+35,btn.y,btn.width-35,btn.height),captions[i],13,Ink);
                    if(!Hotspot(btn))continue;
                    _expanded=false;
                    switch(i)
                    {
                        case 0:GameEventBus.Publish(new InventoryPanelOpenedEvent());break;
                        case 1:GameEventBus.Publish(new EquipmentPanelOpenedEvent());break;
                        case 2:GameEventBus.Publish(new SkillTreeOpenedEvent());break;
                        case 3:QuestLogPanelController.Instance?.Open();break;
                        case 4:GameEventBus.Publish(new CindarsHope.Craft.Events.OpenCraftingStationRequestedEvent(CindarsHope.Craft.CraftingRuntime.PocketStationId,CindarsHope.Craft.Data.WorkshopType.None));break;
                        case 5:VaalaraMapPanel.Instance?.Open();break;
                    }
                }
            }
            Label(new Rect(w-80,h-bottom,74,bottom),"◈  "+_gold,17,Gold,true);
            void Meter(int i,string name,int value,int max,Color tone)
            {
                float px=x+9+i*step;
                Label(new Rect(px,vh+16,step,22),name+" "+value,small?10:11,Ink);
                Plate(new Rect(px,vh+39,step-6,4),Rule);
                Plate(new Rect(px,vh+39,(step-6)*(max>0?Mathf.Clamp01((float)value/max):0),4),tone);
            }
        }
        private bool Hotspot(Rect rect) => !_paintingUnderlay && GUI.Button(rect,GUIContent.none,GUIStyle.none);
        private void Plate(Rect rect,Color color)
        {
            if(_paintingUnderlay)_underlay.Plate(rect,color); else CampaignMenuGui.Plate(rect,color);
        }
        private void Label(Rect rect,string value,int size,Color color,bool heading=false,bool bold=false)
        {
            if(_paintingUnderlay)_underlay.Label(rect,value,size,color,heading,bold);
            else CampaignMenuGui.Label(rect,value,size,color,heading,bold:bold);
        }
        private bool Action(Rect rect,string value,bool primary,bool framed)
        {
            if(!_paintingUnderlay)return CampaignMenuGui.Action(rect,value,primary,framed);
            _underlay.Label(rect,value,15,Ink,false);
            return false;
        }
        private void Panel(Rect rect)
        {
            Plate(rect,Rule);
            Plate(new Rect(rect.x+1,rect.y+1,rect.width-2,rect.height-2),Glass);
        }
        private void OnEnable()
        {
            SceneManager.sceneLoaded+=ClearDepartedHouse;
            GameEventBus.Subscribe<TownInteriorContextChangedEvent>(OnHouseChanged);
            GameEventBus.Subscribe<HPChangedEvent>(OnHpChanged);
            GameEventBus.Subscribe<StaminaChangedEvent>(OnStaminaChanged);
            GameEventBus.Subscribe<ManaChangedEvent>(OnManaChanged);
            GameEventBus.Subscribe<HungerChangedEvent>(OnHungerChanged);
            GameEventBus.Subscribe<GoldChangedEvent>(OnGoldChanged);
            GameEventBus.Subscribe<InteractionPromptChangedEvent>(OnInteractionPromptChanged);
        }

        private void OnDisable()
        {
            SceneManager.sceneLoaded-=ClearDepartedHouse;
            GameEventBus.Unsubscribe<TownInteriorContextChangedEvent>(OnHouseChanged);
            _underlay?.SetVisible(false);
            ClearTouchDeck();
            GameEventBus.Unsubscribe<HPChangedEvent>(OnHpChanged);
            GameEventBus.Unsubscribe<StaminaChangedEvent>(OnStaminaChanged);
            GameEventBus.Unsubscribe<ManaChangedEvent>(OnManaChanged);
            GameEventBus.Unsubscribe<HungerChangedEvent>(OnHungerChanged);
            GameEventBus.Unsubscribe<GoldChangedEvent>(OnGoldChanged);
            GameEventBus.Unsubscribe<InteractionPromptChangedEvent>(OnInteractionPromptChanged);
        }

        private void OnHouseChanged(TownInteriorContextChangedEvent evt) => _houseId=evt.IsInside?evt.HouseId:null;

        private void ClearDepartedHouse(Scene scene,LoadSceneMode mode)
        {
            if(mode==LoadSceneMode.Single)_houseId=null;
        }

        private void SeedFromManagers()
        {
            var bootstrap = GameBootstrap.Instance;
            if (bootstrap == null)
            {
                return;
            }

            // arch: quebra do par mutuo Core|Player (2026-07-15) — bootstrap.PlayerManager/
            // StaminaManager/ManaManager/HungerManager agora retornam MonoBehaviour; cast local para
            // os tipos concretos.
            var player = bootstrap.PlayerManager as CindarsHope.Player.PlayerManager;
            if (player != null)
            {
                _hp = player.CurrentHP;
                _maxHp = player.MaxHP;
                _gold = player.CurrentGold;
                _vitalsSeeded = true;
            }

            var stamina = bootstrap.StaminaManager as CindarsHope.Player.StaminaManager;
            if (stamina != null)
            {
                _stamina = stamina.CurrentStamina;
                _maxStamina = stamina.MaxStamina;
            }

            var mana = bootstrap.ManaManager as CindarsHope.Player.ManaManager;
            if (mana != null)
            {
                _mana = mana.CurrentMana;
                _maxMana = mana.MaxMana;
            }

            var hunger = bootstrap.HungerManager as CindarsHope.Player.HungerManager;
            if (hunger != null)
            {
                _hunger = hunger.CurrentHunger;
                _maxHunger = hunger.MaxHunger;
            }
        }

        private void OnHpChanged(HPChangedEvent evt)
        {
            _hp = evt.CurrentHP;
            _maxHp = evt.MaxHP;
            _vitalsSeeded = true;
        }

        private void OnStaminaChanged(StaminaChangedEvent evt)
        {
            _stamina = evt.CurrentStamina;
            _maxStamina = evt.MaxStamina;
        }

        private void OnManaChanged(ManaChangedEvent evt)
        {
            _mana = evt.CurrentMana;
            _maxMana = evt.MaxMana;
        }

        private void OnHungerChanged(HungerChangedEvent evt)
        {
            _hunger = evt.CurrentValue;
            _maxHunger = evt.MaxValue;
        }

        private void OnGoldChanged(GoldChangedEvent evt)
        {
            _gold = evt.NewTotal;
        }

        private void OnInteractionPromptChanged(InteractionPromptChangedEvent evt)
        {
            _hasPrompt = evt.HasCandidate;
            _prompt = evt.Prompt ?? string.Empty;
        }

        private static void ComputeHourMinute(GameTimeManager gameTime, bool isDay, out int hour, out int minute)
        {
            var t = Mathf.Clamp01(gameTime.CurrentPhaseNormalized);
            var phaseStartHour = isDay ? 6 : 18;
            var totalMinutes = phaseStartHour * 60 + Mathf.FloorToInt(t * MinutesPerPhase);
            totalMinutes %= 24 * 60;
            hour = totalMinutes / 60;
            minute = totalMinutes % 60;
        }


    }
}
