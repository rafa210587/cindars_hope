using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Time;
using CindarsHope.Foundation;
using CindarsHope.Localization;
using CindarsHope.UI.SystemTab;
using UnityEngine;
using UnityEngine.SceneManagement;
using static CindarsHope.UI.Title.CampaignMenuGui;

namespace CindarsHope.UI.Title
{
    public sealed class CampaignTitleView : MonoBehaviour
    {
        private enum Page { Title, Settings, Controls, NewCampaign, LoadFailure }
        public static CampaignTitleView Instance {get;private set;}
        public bool IsOpen => _pause!=null;
        private System.IDisposable _pause;
        private IModalRuntime _manager;
        private TitleScreenController _campaign;
        private SystemTabController _settings;
        private Texture2D _road,_lights,_gradient,_portraitGradient;
        private VaalaraPlaytestPanels _tools;
        private Page _page;
        private bool _resume;
        private bool _hasSave;
        private bool _languageMenu;

        public static void Install(Transform owner)
        {
            if(Instance!=null || owner==null) return;
            var go=new GameObject("CampaignTitle");go.transform.SetParent(owner,false);
            go.AddComponent<CampaignTitleView>();
        }

        private static bool _showOnInitialFarm;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]
        private static void ObserveInitialScene()
        {
            _showOnInitialFarm=false;
            SceneManager.sceneLoaded-=RememberFirstScene;
            SceneManager.sceneLoaded+=RememberFirstScene;
        }

        private static void RememberFirstScene(Scene scene,LoadSceneMode mode)
        {
            SceneManager.sceneLoaded-=RememberFirstScene;
            _showOnInitialFarm=scene.buildIndex==0 && scene.name==SceneNames.Farm;
        }

        private void Awake() => Instance=this;
        private void Start()
        {
            if(!_showOnInitialFarm)return;
            _showOnInitialFarm=false;
            if(SceneManager.GetActiveScene().name==SceneNames.Farm) Open();
        }
        public void Open(bool resume=false)
        {
            if(IsOpen) return;
            var game=GameBootstrap.Instance;
            if(game?.ModalManager==null || game.ModalManager.HasActiveModal || !game.ModalManager.PushModal(ModalType.CampaignTitle)) return;
            _manager=game.ModalManager;_pause=GameTimeScaleCoordinator.AcquirePause();
            _campaign ??= gameObject.AddComponent<TitleScreenController>();
            _settings ??= gameObject.AddComponent<SystemTabController>();
            _road ??= Resources.Load<Texture2D>("Title/DuskRoad");
            _lights ??= Resources.Load<Texture2D>("Title/DuskLights");
            _gradient ??= Gradient(false);
            _portraitGradient ??= Gradient(true);
            _languageMenu=false;
            _page=Page.Title; _resume=resume;_hasSave=_campaign.ViewModel.CanContinue;
        }

        public void OpenJourneysFromGame(){Open(true);if(IsOpen){_tools??=new VaalaraPlaytestPanels(gameObject,Close,()=>!_resume);_tools.OpenJourneys();}}
        public void Close()
        {
            CampaignMenuGui.CloseLanguageOptions();
            if(!IsOpen) return;
            _tools?.Close();
            if(_page==Page.NewCampaign)_manager?.TryPopIfCurrent(ModalType.SystemConfirm);
            _manager?.TryPopIfCurrent(ModalType.CampaignTitle);_manager=null;
            _pause.Dispose();_pause=null;
        }
        private void OnDisable()=>Close();
        private void OnDestroy(){if(Instance==this) Instance=null;if(_gradient!=null)Destroy(_gradient);if(_portraitGradient!=null)Destroy(_portraitGradient);}
        private static Texture2D Gradient(bool portrait)
        {
            const int n=128;
            var result=new Texture2D(n,n,TextureFormat.RGBA32,false){wrapMode=TextureWrapMode.Clamp};
            Color side=new Color32(25,26,32,255),foot=new Color32(22,21,24,255);
            var pixels=new Color32[n*n];
            for(int y=0;y<n;y++)
            for(int x=0;x<n;x++)
            {
                float u=x/(n-1f),v=y/(n-1f);
                float a=portrait?(v<.18f?Mathf.Lerp(1,.722f,v/.18f):Mathf.Lerp(.722f,0,(v-.18f)/.4f)):
                    u<.25f?1:u<.35f?Mathf.Lerp(1,.878f,(u-.25f)/.1f):
                    u<.5f?Mathf.Lerp(.878f,.376f,(u-.35f)/.15f):Mathf.Lerp(.376f,0,(u-.5f)/.18f);
                float b=portrait?0:Mathf.Lerp(.808f,0,v/.27f)*(1-a);
                var pixel=(side*a+foot*b)/Mathf.Max(.001f,a+b);pixel.a=a+b;pixels[y*n+x]=pixel;
            }
            result.SetPixels32(pixels);result.Apply(false,true);return result;
        }
        private void OnGUI()
        {
            if(!IsOpen) return;
            var depth=GUI.depth; GUI.depth=-30000;
            try
            {
                float w=Screen.width,h=Screen.height;
                bool narrow=w<=700;
                float scale=Mathf.Min(1f,Mathf.Min(w/(narrow?320:760),h/(narrow?560:510)));
                var old=GUI.matrix;
                GUI.matrix=Matrix4x4.Scale(new Vector3(scale,scale,1));
                try {Draw(w/scale,h/scale,narrow);}
                finally {GUI.matrix=old;}
            }
            finally {GUI.depth=depth;}
        }
        private void Draw(float w,float h,bool narrow)
        {
            var dark=new Color32(25,26,32,255);
            Plate(new Rect(0,0,w,h),dark);
            float vista=narrow?w:Mathf.Max(w*.73f,h);
            var photo=new Rect(w-vista,0,vista,vista);
            if(_road!=null)GUI.DrawTexture(photo,_road);
            if(_lights!=null)
            {
                int frame=Mathf.FloorToInt(Time.unscaledTime/.14f)%12;
                GUI.DrawTextureWithTexCoords(new Rect(photo.x+vista*.17578125f,vista*.361328125f,vista*.65234375f,vista*.046875f),
                    _lights,new Rect(frame/12f,0,1/12f,1));
            }
            if(narrow)
            {
                float end=h*.62f;
                GUI.DrawTexture(new Rect(0,0,w,end),_portraitGradient);
                Plate(new Rect(0,end,w,Mathf.Max(0,h-end)),dark);
            }
            else GUI.DrawTexture(new Rect(0,0,w,h),_gradient);
            float x=narrow?w*.08f:w*.064f, bw=narrow?Mathf.Min(w-2*x,420):282;
            int size=Mathf.RoundToInt(narrow?Mathf.Clamp(w*.16f,62,90):Mathf.Clamp(w*.085f,74,150));
            float extraRows=(_resume||_hasSave?42:0)+(_languageMenu?84:0);
            float y=narrow?Mathf.Max(30,h-347-size*1.68f-extraRows):Mathf.Max(27,(h-500)*.49f);
            Plate(new Rect(x,y+10,34,1),new Color32(145,125,82,255));
            Label(new Rect(x+46,y,86,21),"V A A L A R A",11,Gold);
            Plate(new Rect(x+133,y+10,34,1),new Color32(145,125,82,255));y+=25;
            Wordmark(new Rect(x,y-10,w*.76f,size*1.16f),"Cindar’s",size,new Color32(255,240,206,255),false);
            y+=size*.81f; Wordmark(new Rect(x,y-10,w*.76f,size*1.13f),"Hope",size,new Color32(233,194,123,255),true);
            y+=size*1.10f+(narrow?8:14); Plate(new Rect(x,y,bw,1),Rule);y+=13;
            bool prevEnabled=GUI.enabled; GUI.enabled=_page==Page.Title && _tools?.IsOpen!=true;
            bool primary=Action(new Rect(x,y,bw,46),_resume?T("Retomar jogo","Resume game"):_hasSave?T("Continuar campanha","Continue campaign"):T("Iniciar campanha","Start campaign"),true,false);
            Label(new Rect(x+bw-36,y,29,43),"→",22,Forest,true);
            if(primary&&_page==Page.Title)
            {
                if(_resume) Close();
                else if(_hasSave) Load();
                else Begin();
                return;
            }
            y+=48;
            if(!_resume && _hasSave) Row(T("Nova campanha","New campaign"),OpenNewCampaignConfirmation);
            var languageRect=new Rect(x+bw-122,y,110,34);
            Label(new Rect(x+13,y,100,34),T("Idioma","Language"),15,Ink);
            VaalaraChrome.DrawButton(languageRect);
            Label(new Rect(languageRect.x+10,y,100,34),LocalizationService.IsEnglish?"English  ▾":"Português  ▾",15,Ink);
            if(GUI.Button(languageRect,GUIContent.none,GUIStyle.none))_languageMenu=!_languageMenu;
            y+=42;
            if(_languageMenu){
                Row("Português",()=>{LocalizationService.SetLanguage("pt-BR");_languageMenu=false;});
                Row("English",()=>{LocalizationService.SetLanguage("en");_languageMenu=false;});
            }
            Row(T("Escolher jornada de teste","Choose test journey"),()=>{_tools??=new VaalaraPlaytestPanels(gameObject,Close,()=>!_resume);_tools.OpenJourneys();});
            Row(T("Comparar animações","Compare animations"),()=>{_tools??=new VaalaraPlaytestPanels(gameObject,Close,()=>!_resume);_tools.OpenAnimations();});
            Row(T("Controles","Controls"),()=>_page=Page.Controls);
            Row(T("Som e tela","Sound and display"),()=>_page=Page.Settings);
            if(_resume)Row(T("Sair do jogo","Quit game"),_campaign.QuitGame);
            float cx=narrow?Mathf.Max(18,w-246):w*.71f,cy=narrow?12:h-93;
            Label(new Rect(cx,cy,w-cx-14,20),"DORNÉCIA",11,Gold);
            Label(new Rect(cx,cy+18,w-cx-13,47),T("Estrada para Cindar’s Hope","Road to Cindar’s Hope"),narrow?18:28,Ink,true,true);
            GUI.enabled=prevEnabled;
            if(_tools?.IsOpen==true){_tools.Draw();return;}
            if(_page==Page.Title)return;
            if(_page==Page.NewCampaign)
            {
                Confirmation(w,h,"CINDAR’S HOPE",T("Iniciar nova campanha","Start a new campaign"),
                    T("Uma nova campanha substitui a partida principal salva neste dispositivo. As anotações ficam guardadas.","A new campaign replaces the main game saved on this device. Your notes are kept."),
                    T("Começar do primeiro dia","Start from day one"),Begin,CancelNewCampaign);
                return;
            }
            Plate(new Rect(0,0,w,h),Shade);
            float sw=Mathf.Min(665,w-20),sh=Mathf.Min(_page==Page.Settings?560:_page==Page.Controls?656:240,h-12);
            var sheet=new Rect((w-sw)/2,(h-sh)/2,sw,sh);
            VaalaraChrome.DrawPanel(sheet);
            VaalaraChrome.DrawHeader(new Rect(sheet.x,sheet.y,sw,98));
            string title=_page==Page.Controls?T("Controles","Controls"):_page==Page.Settings?T("Som e tela","Sound and display"):_page==Page.NewCampaign?T("Nova campanha","New campaign"):T("Carregar partida","Load game");
            Label(new Rect(sheet.x+25,sheet.y+19,sw-76,21),"VAALARA",12,Gold);
            Label(new Rect(sheet.x+25,sheet.y+43,sw-76,42),title,32,Ink,true);
            if(Action(new Rect(sheet.xMax-69,sheet.y+29,44,44),"×")){_page=Page.Title;return;}
            if(_page==Page.Controls) Controls(sheet);
            else if(_page==Page.Settings) Settings(sheet,_settings);
            else Label(new Rect(sheet.x+18,sheet.y+80,sw-36,64),T("Não foi possível carregar a partida.","The saved campaign could not be loaded."),16,Ink);
            void Row(string label,System.Action action)
            {
                if(Action(new Rect(x,y,bw,42),label,false,false)&&_page==Page.Title)action();
                y+=42;
            }
        }
        private void Update(){if(!IsOpen || !Input.GetKeyDown(KeyCode.Escape))return; if(_tools?.IsOpen==true)_tools.Back();else if(_languageMenu)_languageMenu=false;else if(_page==Page.NewCampaign)CancelNewCampaign();else if(_page!=Page.Title)_page=Page.Title;else if(_resume)Close();}
        public void OpenNewCampaignConfirmation()
        {
            if(!IsOpen || _page!=Page.Title || !_manager.TryPopIfCurrent(ModalType.CampaignTitle))return;
            if(!_manager.PushModal(ModalType.SystemConfirm)){_manager.PushModal(ModalType.CampaignTitle);return;}
            _page=Page.NewCampaign;
        }
        public void CancelNewCampaign()
        {
            if(!IsOpen || _page!=Page.NewCampaign)return;
            _manager.TryPopIfCurrent(ModalType.SystemConfirm);_manager.PushModal(ModalType.CampaignTitle);_page=Page.Title;
        }
        private void Begin(){Close();_campaign.StartNewGame();}
        private void Load()
        {
            if(_campaign.Continue()==SystemLoadOutcome.LoadedMainSave)Close();
            else _page=Page.LoadFailure;
        }
    }
}
