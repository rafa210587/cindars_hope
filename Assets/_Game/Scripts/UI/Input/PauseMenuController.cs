using System;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Core.Time;
using CindarsHope.Foundation;
using CindarsHope.Localization;
using CindarsHope.UI.SystemTab;
using UnityEngine;
using UnityEngine.UI;
using UnityEngine.EventSystems;
using CindarsHope.UI.Title;
using CindarsHope.UI.Runtime.Screens;
namespace CindarsHope.UI.Routing
{
    [DisallowMultipleComponent]
    public sealed class PauseMenuController : MonoBehaviour
    {
        private IModalRuntime _modal;
        private IDisposable _pause;
        private GameObject _view;
        private SystemTabController _system;
        private GameObject _resumeButton;
        private GameObject _previousSelection;
        private EventSystem _ownedEventSystem;
        public bool IsOpen => _pause != null;
        public static void Install(Transform host)
        {
            if (host != null && host.GetComponent<PauseMenuController>() == null)
                host.gameObject.AddComponent<PauseMenuController>();
        }
        private void OnEnable()
        {
            GameEventBus.Subscribe<PauseOpenedEvent>(OnOpen);
            GameEventBus.Subscribe<ModalCloseRequestedEvent>(OnClose);
        }
        private void OnDisable()
        {
            GameEventBus.Unsubscribe<PauseOpenedEvent>(OnOpen);
            GameEventBus.Unsubscribe<ModalCloseRequestedEvent>(OnClose);
            Close();
        }
        private void OnOpen(PauseOpenedEvent evt) => Open(GameBootstrap.Instance?.ModalManager);
        private void OnClose(ModalCloseRequestedEvent evt) { if (evt.Targets(ModalType.Pause) && IsOpen) { if(_page==Page.Pause) Close(); else if(_page==Page.Tools){_tools.Back();if(!_tools.IsOpen)SwitchPage(Page.Pause);} else SwitchPage(Page.Pause); } }
        public bool Open(IModalRuntime modal)
        {
            if (IsOpen) return true;
            if (modal == null || !modal.PushModal(ModalType.Pause)) return false;
            _modal = modal;
            _pause = GameTimeScaleCoordinator.AcquirePause();
            if (_system == null) _system = GetComponent<SystemTabController>() ?? gameObject.AddComponent<SystemTabController>();
            if (_view == null) BuildView();
            _page=Page.Pause; CapturePreview();
            _previousSelection = EventSystem.current?.currentSelectedGameObject;
            if (_ownedEventSystem != null)
                _ownedEventSystem.gameObject.SetActive(EventSystem.current == null || EventSystem.current == _ownedEventSystem);
            _refreshLabels?.Invoke();
            _view.SetActive(true);
            if (EventSystem.current == null)
            {
                var input = new GameObject("PauseEventSystem", typeof(EventSystem), typeof(StandaloneInputModule));
                input.transform.SetParent(_view.transform, false);
                _ownedEventSystem = input.GetComponent<EventSystem>();
            }
            EventSystem.current?.SetSelectedGameObject(_resumeButton);
            return true;
        }
        public void Close()
        {
            if (!IsOpen) return;
            if(_page==Page.Load || _page==Page.Backup)_system.CancelConfirm();
            var selected = EventSystem.current?.currentSelectedGameObject;
            if (selected != null && _view != null && selected.transform.IsChildOf(_view.transform))
                EventSystem.current.SetSelectedGameObject(null);
            if (_view != null) _view.SetActive(false);
            _tools?.Close();
            ReleasePreview();
            if (_previousSelection != null && _previousSelection.activeInHierarchy)
                EventSystem.current?.SetSelectedGameObject(_previousSelection);
            _previousSelection = null;
            _modal?.TryPopIfCurrent(ModalType.Pause);
            _modal = null;
            _pause.Dispose();
            _pause = null;
        }
        private enum Page {Pause,Settings,Controls,Load,Backup,Error,Tools}
        private Page _page;
        private Action _refreshLabels;
        private GameObject _languageButton;
        private RawImage _preview;
        private RenderTexture _photo;
        private RectTransform _panel,_card,_body;
        private VaalaraPlaytestPanels _tools;
        private Canvas _canvas;
        private Vector2Int _lastScreen;
        private readonly System.Collections.Generic.List<System.Action<bool>> _positions = new System.Collections.Generic.List<System.Action<bool>>();
        private static string T(string pt,string en)=>LocalizationService.Text(pt,en);
        private void BuildView()
        {
            _view = new GameObject("PauseCanvas",typeof(RectTransform),typeof(Canvas),typeof(GraphicRaycaster));
            _view.transform.SetParent(transform,false);
            _canvas=_view.GetComponent<Canvas>();_canvas.renderMode=RenderMode.ScreenSpaceOverlay;_canvas.sortingOrder=5100;
            var shade=Element("Backdrop",_view.transform);
            shade.anchorMin=Vector2.zero;shade.anchorMax=Vector2.one;shade.sizeDelta=Vector2.zero;
            shade.gameObject.AddComponent<Image>().color=CampaignMenuGui.Shade;
            _panel=Element("Menu",_view.transform);
            VaalaraChrome.Panel(_panel.gameObject.AddComponent<Image>());
            var line=Element("Header",_panel);VaalaraChrome.Header(line.gameObject.AddComponent<Image>());
            Place(line,0,0,800,98,0,0,376,80);
            ALabel(_panel,()=>SceneName().ToUpperInvariant(),10,false,true,25,21,250,20,18,8,200,20);
            ALabel(_panel,()=>T("Jogo pausado","Game paused"),32,true,false,25,43,390,40,18,29,280,38);
            CreateButton(_panel,"Close",()=>"×",Close,false,731,29,44,44,324,19,36,36);
            var viewport=Element("Viewport",_panel);
            viewport.anchorMin=Vector2.zero;viewport.anchorMax=Vector2.one;
            viewport.offsetMin=new Vector2(1,1);viewport.offsetMax=new Vector2(-1,-98);
            viewport.gameObject.AddComponent<RectMask2D>();
            var hit=viewport.gameObject.AddComponent<Image>();hit.color=Color.clear;
            _body=Element("Content",viewport);
            _body.anchorMin=new Vector2(0,1);_body.anchorMax=new Vector2(1,1);_body.pivot=new Vector2(.5f,1);
            var scroll=viewport.gameObject.AddComponent<ScrollRect>();scroll.horizontal=false;scroll.vertical=true;
            scroll.viewport=viewport;scroll.content=_body;scroll.scrollSensitivity=32;scroll.movementType=ScrollRect.MovementType.Clamped;
            _card=Element("CampaignPreview",_body);
            _card.gameObject.AddComponent<Image>().color=new Color32(22,34,27,255);
            Place(_card,25,117,240,286,12,79,352,111);
            _preview=Element("Landscape",_card).gameObject.AddComponent<RawImage>();
            _preview.raycastTarget=false;
            Place(_preview.rectTransform,1,1,238,123,2,2,138,107);
            ALabel(_card,()=>TestJourney?.IsInTestJourney==true?T("CÓPIA DE TESTE","TEST COPY"):T("CAMPANHA","CAMPAIGN"),12,false,true,13,137,210,21,149,5,195,18);
            ALabel(_card,()=>SceneName(),24,true,false,11,157,217,33,149,24,192,26);
            ALabel(_card,()=>T("Dia ","Day ")+(GameBootstrap.Instance?.TimeManager?.CurrentDay??1),14,false,false,11,192,214,25,149,51,170,20);
            _resumeButton=CreateButton(_card,"Resume",()=>T("Retomar jogo","Resume game"),Close,true,13,228,214,46,149,76,188,28);
            ALabel(_body,()=>T("Campanha","Campaign"),21,true,true,287,111,480,30,16,197,341,26);
            CreateButton(_body,"Save",()=>T("Salvar agora","Save now"),()=>{
                var ok=_system.RequestSave();
                GameEventBus.Publish(new NotificationToastRequestedEvent(ok?T("Partida salva","Game saved"):T("Não foi possível salvar.","Could not save.")));
            },false,287,148,235,45,16,225,168,36);
            CreateButton(_body,"Journal",()=>T("Diário de missões","Quest journal"),()=>{Close();CindarsHope.UI.Quests.Runtime.QuestLogPanelController.Instance?.Open();},false,530,148,231,45,192,225,169,36);
            CreateButton(_body,"Bestiary",()=>T("Bestiário","Bestiary"),()=>{Close();VaalaraFieldNotes.OpenBestiary();},false,287,201,235,45,16,267,168,36);
            CreateButton(_body,"Calendar",()=>T("Calendário","Calendar"),()=>{Close();VaalaraFieldNotes.OpenCalendar();},false,530,201,231,45,192,267,169,36);
            ALabel(_body,()=>T("Preferências","Preferences"),21,true,true,287,260,470,32,16,315,341,26);
            CreateButton(_body,"Controls",()=>T("Controles","Controls"),()=>SwitchPage(Page.Controls),false,287,297,235,45,16,345,168,36);
            CreateButton(_body,"Settings",()=>T("Som e tela","Sound and display"),()=>SwitchPage(Page.Settings),false,530,297,231,45,192,345,169,36);
            _languageButton=CreateButton(_body,"Language",()=>LocalizationService.Get("ui.settings.language"),ToggleLanguage,false,287,350,235,45,16,387,168,36);
            CreateButton(_body,"Title",()=>TestJourney?.IsInTestJourney==true?T("Voltar à campanha","Return to campaign"):T("Voltar ao título","Return to title"),()=>{if(TestJourney?.IsInTestJourney==true){TestJourney.ReturnFromTestJourney(ok=>{if(ok)Close();});}else{Close();CampaignTitleView.Instance?.Open(true);}},false,530,638,231,45,192,654,169,36);
            ALabel(_body,()=>T("Playtest","Playtest"),22,true,true,287,402,470,34,16,432,341,28);
            CreateButton(_body,"Journeys",()=>T("Ir direto para…","Jump to…"),()=>OpenTools(false),false,287,442,235,45,16,466,168,36);
            CreateButton(_body,"Map",()=>T("Mapa de viagem","Travel map"),()=>{Close();CindarsHope.UI.Runtime.VaalaraMapPanel.Instance?.Open();},false,530,442,231,45,192,466,169,36);
            CreateButton(_body,"Animations",()=>T("Comparar animações","Compare animations"),()=>OpenTools(true),false,287,495,235,45,16,507,168,36);
            CreateButton(_body,"Powers",()=>T("Golpes e poderes","Moves and powers"),()=>{Close();GameEventBus.Publish(new SkillTreeOpenedEvent());},false,530,495,231,45,192,507,169,36);
            CreateButton(_body,"Notes",()=>T("Anotações","Notes"),()=>{Close();VaalaraFieldNotes.OpenNotebook();},false,287,548,235,45,16,548,168,36);
            ALabel(_body,()=>T("Partida","Game"),22,true,true,287,597,470,34,16,616,341,28);
            CreateButton(_body,"Load",()=>T("Carregar partida","Load game"),OpenLoadConfirmation,false,287,638,235,45,16,654,168,36);
            Layout();
        }

        private CindarsHope.Save.SaveManager TestJourney=>GameBootstrap.Instance?.SaveManager as CindarsHope.Save.SaveManager;
        private void OpenTools(bool animations)
        {
            _tools ??=new VaalaraPlaytestPanels(gameObject,Close);
            SwitchPage(Page.Tools);
            if(animations)_tools.OpenAnimations();else _tools.OpenJourneys();
        }
        private string SceneName()
        {
            var scene=UnityEngine.SceneManagement.SceneManager.GetActiveScene().name;
            if(scene==SceneNames.Farm)return T("Fazenda","Farm");
            if(scene==SceneNames.Town)return "Cindar’s Hope";
            return scene==SceneNames.CaveRuntime?T("Caverna","Cave"):T("Interior","Interior");
        }
        private void ToggleLanguage()
        {
            LocalizationService.SetLanguage(LocalizationService.IsEnglish?"pt-BR":"en");
            _refreshLabels?.Invoke(); EventSystem.current?.SetSelectedGameObject(_languageButton);
        }
        private void CapturePreview()
        {
            var camera=UnityEngine.Camera.main;
            if(!Application.isPlaying || camera==null)return;
            _photo=new RenderTexture(384,198,16){name="Pause landscape",filterMode=FilterMode.Point};
            _photo.Create();
            var before=camera.targetTexture;
            try{camera.targetTexture=_photo;camera.Render();_preview.texture=_photo;}
            finally{camera.targetTexture=before;}
        }
        private void ReleasePreview()
        {
            if(_photo==null)return;
            _preview.texture=null;_photo.Release();Destroy(_photo);_photo=null;
        }
        private void Update()
        {
            if (!IsOpen) return;
            if ((_page == Page.Load || _page == Page.Backup) && _modal.CurrentModal == ModalType.SystemConfirm)
            {
                if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.Escape)) { CancelLoad(); return; }
                if (GameplayInputRouter.Keys.GetKeyDown(KeyCode.Return)) { ConfirmLoad(); return; }
            }
            if (_lastScreen.x != Screen.width || _lastScreen.y != Screen.height) Layout();
        }
        private void Layout()
        {
            bool compact=Screen.width<680 || Screen.width<Screen.height;
            _lastScreen=new Vector2Int(Screen.width,Screen.height);
            float designWidth=compact?376:800;
            _canvas.scaleFactor=Mathf.Min(1,(Screen.width-16f)/designWidth);
            float maxHeight=Screen.height*(compact?.92f:.84f)/_canvas.scaleFactor;
            _panel.sizeDelta=new Vector2(designWidth,Mathf.Min(compact?715:672,maxHeight));
            ((RectTransform)_body.parent).offsetMax=new Vector2(-1,compact?-80:-98);
            _body.sizeDelta=new Vector2(0,compact?624:610);
            foreach(var position in _positions) position(compact);
        }
        private void Place(RectTransform rect,float x,float y,float w,float h,float mx,float my,float mw,float mh)
        {
            _positions.Add(compact=>{
                rect.anchorMin=rect.anchorMax=rect.pivot=new Vector2(0,1);
                float offset=rect.parent==_body ? (compact?80:98) : 0;
                rect.anchoredPosition=compact?new Vector2(mx,offset-my):new Vector2(x,offset-y);
                rect.sizeDelta=compact?new Vector2(mw,mh):new Vector2(w,h);
            });
        }
        private static RectTransform Element(string name,Transform parent)
        {
            var rect=(RectTransform)new GameObject(name,typeof(RectTransform)).transform;
            rect.SetParent(parent,false);return rect;
        }
        private Text ALabel(Transform parent,Func<string> value,int size,bool heading,bool gold,
            float x,float y,float w,float h,float mx,float my,float mw,float mh)
        {
            var label=Element("Label",parent).gameObject.AddComponent<Text>();
            label.font=heading?VaalaraType.Heading:VaalaraType.Body;label.fontSize=size;label.raycastTarget=false;
            label.color=gold?CampaignMenuGui.Gold:CampaignMenuGui.Ink;label.alignment=TextAnchor.MiddleLeft;
            _refreshLabels+=()=>label.text=value();
            Place(label.rectTransform,x,y,w,h,mx,my,mw,mh);return label;
        }
        private GameObject CreateButton(Transform parent,string name,Func<string> title,Action onClick,bool primary,
            float x,float y,float w,float h,float mx,float my,float mw,float mh)
        {
            var rect=Element(name,parent);var bg=rect.gameObject.AddComponent<Image>();
            if(name=="Close") VaalaraChrome.Close(bg); else if(primary) VaalaraChrome.Primary(bg); else VaalaraChrome.Button(bg);
            var button=rect.gameObject.AddComponent<Button>();button.targetGraphic=bg;button.onClick.AddListener(()=>onClick());
            var t=Element("Label",rect).gameObject.AddComponent<Text>();
            t.font=VaalaraType.Body;t.fontSize=16;t.raycastTarget=false;t.color=primary?CampaignMenuGui.Forest:CampaignMenuGui.Ink;
            t.alignment=TextAnchor.MiddleLeft;t.resizeTextForBestFit=true;t.resizeTextMinSize=12;t.resizeTextMaxSize=17;
            t.rectTransform.anchorMin=Vector2.zero;t.rectTransform.anchorMax=Vector2.one;
            t.rectTransform.offsetMin=new Vector2(11,1);t.rectTransform.offsetMax=new Vector2(-6,-1);
            if(name=="Close"){t.alignment=TextAnchor.MiddleCenter;t.resizeTextForBestFit=false;t.fontSize=25;t.rectTransform.offsetMin=Vector2.zero;t.rectTransform.offsetMax=Vector2.zero;}
            _refreshLabels+=()=>t.text=title();Place(rect,x,y,w,h,mx,my,mw,mh);return rect.gameObject;
        }
        public void OpenLoadConfirmation()
        {
            if(!IsOpen || _page!=Page.Pause)return;
            if(!_system.ViewModel.CanLoad){SwitchPage(Page.Error);return;}
            _modal.TryPopIfCurrent(ModalType.Pause);
            if(_system.RequestLoad())SwitchPage(Page.Load);
            else{_modal.PushModal(ModalType.Pause);SwitchPage(Page.Error);}
        }
        private void CancelLoad()
        {
            _system.CancelConfirm();_modal.PushModal(ModalType.Pause);SwitchPage(Page.Pause);
        }
        private void ConfirmLoad()
        {
            var result=_page==Page.Backup?_system.ConfirmBackupRestore():_system.ConfirmLoad();
            if(result==SystemLoadOutcome.OfferBackup){SwitchPage(Page.Backup);return;}
            if(result==SystemLoadOutcome.LoadedMainSave || result==SystemLoadOutcome.RestoredBackup){Close();return;}
            _modal.PushModal(ModalType.Pause);SwitchPage(Page.Error);
        }
        private void SwitchPage(Page page)
        {
            CampaignMenuGui.CloseLanguageOptions();
            _page=page;_view.SetActive(page==Page.Pause);
            if(page==Page.Pause){_refreshLabels?.Invoke();EventSystem.current?.SetSelectedGameObject(_resumeButton);}
        }
        private void OnGUI()
        {
            if(!IsOpen || _page==Page.Pause)return;
            if(_page==Page.Load || _page==Page.Backup)
            {
                bool backup=_page==Page.Backup;var depth=GUI.depth;GUI.depth=-28000;
                try{CampaignMenuGui.Confirmation(Screen.width,Screen.height,SceneName().ToUpperInvariant(),
                    backup?T("Restaurar cópia de segurança","Restore backup"):T("Carregar partida","Load game"),
                    backup?T("A partida principal não pôde ser carregada. Restaurar a cópia de ","The main save could not be loaded. Restore the backup from ")+_system.ViewModel.BackupDateLabel+"?":
                    T("Retomar a última partida salva? O progresso desde o último salvamento será substituído.","Resume the last saved game? This replaces progress since the last save."),
                    backup?T("Restaurar cópia","Restore backup"):T("Carregar partida","Load game"),ConfirmLoad,CancelLoad);}
                finally{GUI.depth=depth;}
                return;
            }
            if(_page==Page.Tools){_tools.Draw();if(!_tools.IsOpen)SwitchPage(Page.Pause);return;}
            var oldDepth=GUI.depth;GUI.depth=-28000;
            try
            {
                string title=_page==Page.Settings?T("Som e tela","Sound and display"):_page==Page.Controls?T("Controles","Controls"):T("Carregar partida","Load game");
                var rect=CampaignMenuGui.Sheet(Mathf.Min(665,Screen.width-16),Mathf.Min(_page==Page.Settings?560:_page==Page.Controls?656:243,Screen.height-12),SceneName().ToUpperInvariant(),title);
                if(CampaignMenuGui.Action(new Rect(rect.xMax-69,rect.y+29,44,44),"←")){SwitchPage(Page.Pause);return;}
                if(_page==Page.Settings)CampaignMenuGui.Settings(rect,_system);
                else if(_page==Page.Controls)CampaignMenuGui.Controls(rect);
                else CampaignMenuGui.Label(new Rect(rect.x+18,rect.y+94,rect.width-36,55),T("Nenhuma partida disponível para carregar.","No saved campaign is available to load."),17,CampaignMenuGui.Ink);
            }finally {GUI.depth=oldDepth;}
        }
    }
}
