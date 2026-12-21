using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Gameplay.Narrative;
using CindarsHope.UI.Modal;
using UnityEngine;
using CindarsHope.UI.Title;
using CindarsHope.Localization;

namespace CindarsHope.Narrative
{
    /// <summary>
    /// fable_63 — adapter MonoBehaviour FINO da sequencia de abertura (IMGUI, padrao do
    /// QuestLogPanelController). A logica vive em <see cref="IntroSequenceModel"/> (pura/testavel).
    ///
    /// Disparo: NewGameStartedEvent (F56 — New Game pela tela de titulo) OU boot de save novo
    /// (GameLoadedEvent com WasSuccessful=false e nenhuma quest carregada — fallback sem E56).
    /// Exibida exatamente 1x por save (flag IntroSeen na familia de hints persistida).
    ///
    /// Bloqueia o gameplay enquanto ativa (PushModal(ModalType.Dialogue) — mesmo bloqueio das
    /// telas de dialogo). Avanco por E/Enter; Esc pula tudo. Ao terminar/skipar, libera o modal e
    /// sela IntroSeen. A F56 continua dona do reset; aqui so ESCUTAMOS o fluxo.
    /// </summary>
    public sealed class IntroSequenceController : MonoBehaviour
    {
        public static IntroSequenceController Instance { get; private set; }

        private IntroSequenceModel _model;
        private bool _isOpen;
        private bool _modalPushed;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
        }

        private void OnDestroy()
        {
            if (Instance == this) Instance = null;
        }

        public static void Install(Transform owner)
        {
            if (Instance != null) return;
            var go = new GameObject("IntroSequenceController");
            go.transform.SetParent(owner);
            if (owner == null) DontDestroyOnLoad(go);
            go.AddComponent<IntroSequenceController>();
        }

        private void OnEnable()
        {
            GameEventBus.Subscribe<NewGameStartedEvent>(OnNewGameStarted);
            GameEventBus.Subscribe<GameLoadedEvent>(OnGameLoaded);
        }

        private void OnDisable()
        {
            GameEventBus.Unsubscribe<NewGameStartedEvent>(OnNewGameStarted);
            GameEventBus.Unsubscribe<GameLoadedEvent>(OnGameLoaded);
            ReleaseModal();
        }

        // ─── Disparo ────────────────────────────────────────────────────────────────

        private void OnNewGameStarted(NewGameStartedEvent evt)
        {
            TryStartIntro();
        }

        // Fallback sem E56: um boot que NAO carregou save (save novo) tambem dispara a intro,
        // desde que a flag IntroSeen ainda nao esteja selada para este save.
        private void OnGameLoaded(GameLoadedEvent evt)
        {
            if (evt.WasSuccessful || CampaignTitleView.Instance?.IsOpen==true) return; // save carregado com sucesso => nao e jogo novo
            TryStartIntro();
        }

        /// <summary>
        /// Inicia a intro se ainda nao foi vista neste save. Idempotente: se a flag IntroSeen ja
        /// estiver selada (reload, save legado em progresso), nao reexibe.
        /// </summary>
        public void TryStartIntro()
        {
            if (_isOpen) return;

            var store = NarrativeRuntimeBootstrap.FlagStore;
            // Se o store ainda nao inicializou, seguimos: nao podemos checar IntroSeen, mas a intro
            // so seria perdida se o store falhasse permanentemente. Em pratica o store inicializa no
            // mesmo frame do boot. Se ja inicializado e a flag esta setada, abortamos.
            if (store != null && store.IsSet(NarrativeIds.FlagIntroSeen)) return;

            _model = new IntroSequenceModel();
            _isOpen = true;

            var mm = GameBootstrap.Instance?.ModalManager;
            if (mm != null)
            {
                _modalPushed = mm.PushModal(ModalType.Dialogue);
            }
        }

        private void Finish()
        {
            // Sela IntroSeen (1x/save) na familia de flags persistida.
            NarrativeRuntimeBootstrap.FlagStore?.Set(NarrativeIds.FlagIntroSeen);
            ReleaseModal();
            _isOpen = false;
            _model = null;
        }

        private void ReleaseModal()
        {
            if (!_modalPushed) return;
            GameBootstrap.Instance?.ModalManager?.TryPopModal(ModalType.Dialogue, out _);
            _modalPushed = false;
        }

        // ─── Input / render ───────────────────────────────────────────────────────────

        private void Update()
        {
            if (!_isOpen || _model == null) return;

            var keys = Player.PlayerController.ActiveInstance?.KeyReader ??
                Player.InputRouting.UnityLegacyPlayerKeyReader.Instance;
            if (keys.GetKeyDown(KeyCode.Escape))
            {
                _model.Skip();
            }
            else if (keys.GetKeyDown(KeyCode.E) || keys.GetKeyDown(KeyCode.Return) || keys.GetKeyDown(KeyCode.KeypadEnter))
            {
                _model.Advance();
            }

            if (_model.Finished)
            {
                Finish();
            }
        }

        private void OnGUI()
        {
            if (!_isOpen || _model?.Current == null) return;
            int depth=GUI.depth; GUI.depth=-29000;
            try
            {
                float width=Mathf.Min(665,Screen.width-16);
                var page=CampaignMenuGui.Sheet(width,Mathf.Min(366,Screen.height-12),
                    LocalizationService.Text("FAZENDA","FARM"),LocalizationService.Text("A chegada","The arrival"));
                if(CampaignMenuGui.Action(new Rect(page.xMax-69,page.y+29,44,44),"×"))
                { _model.Skip(); Finish(); return; }
                CampaignMenuGui.Label(new Rect(page.x+25,page.y+114,width-44,page.height-218),
                    LocalizationService.Get("narrative."+_model.Current.ScreenId),24,CampaignMenuGui.Ink,true);
                float actionWidth=width-48;
                string advance=_model.IsOnLastScreen?LocalizationService.Text("Chegar à fazenda","Arrive at the farm"):
                    LocalizationService.Text("Continuar","Continue");
                if(CampaignMenuGui.Action(new Rect(page.x+24,page.yMax-115,actionWidth,44),advance))
                { _model.Advance(); if(_model.Finished) Finish(); }
                else if(CampaignMenuGui.Action(new Rect(page.x+24,page.yMax-64,actionWidth,44),
                        LocalizationService.Text("Pular introdução","Skip introduction")))
                { _model.Skip();Finish(); }
            }
            finally { GUI.depth=depth; }
        }
        /// <summary>Exposto para testes/diagnostico (evita Find).</summary>
        public bool IsOpen => _isOpen;
    }
}
