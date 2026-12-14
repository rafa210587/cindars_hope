using CindarsHope.UI.Runtime.Screens;
using CindarsHope.Localization;
using System;
using System.Collections.Generic;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Core.Time;
using CindarsHope.Foundation;
using CindarsHope.Player.Death;
using CindarsHope.UI.Modal;
using CindarsHope.UI.Runtime;
using UnityEngine;
using UnityEngine.UI;

namespace CindarsHope.UI.Death
{
    /// <summary>
    /// Canvas-based death screen "Voce Morreu" (replaces the IMGUI DeathScreenController).
    ///
    /// Responsibilities (SURFACE ONLY — no death/penalty/corpse rule lives here):
    /// - opens only after DeathDecisionReadyEvent (penalties have committed);
    /// - publishes the contract (DeathScreenOpenedEvent / DeathScreenClosedEvent);
    /// - reads the corpse snapshot from CorpseRecoveryManager (authoritative source);
    /// - projects the eligible tear count supplied by the death decision owner;
    /// - PAUSES the game (Time.timeScale=0 + ModalManager.Death) while open; Esc does NOT close.
    ///
    /// Death no longer auto-respawns (DeathSystemBootstrap only creates the corpse). The player
    /// chooses on this screen:
    /// - "Usar Lagrima da Deusa (reviver aqui)" — enabled only if count &gt; 0: consumes 1, heals
    ///   to full HP, dismisses, unpauses. Player is alive IN PLACE.
    /// - "Respawnar na Fonte da Anya" — always enabled: starts the (possibly cross-scene) respawn
    ///   via AnyaFountainRespawnFlow, dismisses, unpauses.
    /// The dismiss path is observable via <see cref="DeathScreenDismissed"/> for EditMode contract
    /// tests. Item-id + tear count are exposed as testable static helpers.
    /// </summary>
    [DisallowMultipleComponent]
    public sealed class DeathScreenCanvasController : MonoBehaviour
    {
        public static DeathScreenCanvasController Instance { get; private set; }

        /// <summary>Stable id of the revive consumable (catalog: CanonicalItemCatalog AddSpecials).</summary>
        public const string GoddessTearItemId = DeathRevivalDecision.GoddessTearItemId;
        private int _eligibleTearCount;

        // Cached cross-event state (subscription order is not guaranteed).
        private int _lastResolvedCaveLevel = -1;
        private int _lastXpLost;

        private bool _isShowing;
        private IDisposable _pauseToken;
        private DeathScreenViewModel _viewModel;
        private readonly UiFocusController _focus = new();

        // Canvas refs (built lazily, programmatic — WI-23 fallback, no prefab/scene).
        private Canvas _canvas;
        private GameObject _root;
        private UnityEngine.EventSystems.EventSystem _input;
        private Text _titleText;
        private Text _bodyText,_region;
        private Button _reviveButton;
        private Text _reviveLabel;
        private Button _respawnButton;

        /// <summary>
        /// Raised when the screen is dismissed by the player. The MonoBehaviour itself
        /// publishes DeathScreenClosedEvent; a test can subscribe to verify the action fires
        /// the dismiss path exactly once without re-triggering respawn.
        /// </summary>
        public event Action DeathScreenDismissed;

        public static void Install(Transform owner)
        {
            if (Instance != null) return;

            var go = new GameObject("DeathScreenCanvas");
            go.transform.SetParent(owner);
            if (owner == null) DontDestroyOnLoad(go);
            go.AddComponent<DeathScreenCanvasController>();
        }

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }

            Instance = this;
        }

        private void OnEnable()
        {
            GameEventBus.Subscribe<DeathDecisionReadyEvent>(OnDecisionReady);
            GameEventBus.Subscribe<DeathReviveCompletedEvent>(OnReviveCompleted);
            GameEventBus.Subscribe<CavePlayerDeathResolvedEvent>(OnCaveDeathResolved);
            GameEventBus.Subscribe<XpResetToLevelStartEvent>(OnXpReset);
        }

        private void OnDisable()
        {
            GameEventBus.Unsubscribe<DeathDecisionReadyEvent>(OnDecisionReady);
            GameEventBus.Unsubscribe<DeathReviveCompletedEvent>(OnReviveCompleted);
            GameEventBus.Unsubscribe<CavePlayerDeathResolvedEvent>(OnCaveDeathResolved);
            GameEventBus.Unsubscribe<XpResetToLevelStartEvent>(OnXpReset);
            Dismiss();
        }

        private void OnDestroy()
        {
            if (Instance == this)
            {
                Instance = null;
            }
        }

        // ---- Cross-event caching (no UI side effect) ----

        private void OnCaveDeathResolved(CavePlayerDeathResolvedEvent evt)
        {
            _lastResolvedCaveLevel = evt.CaveLevel;
        }

        private void OnXpReset(XpResetToLevelStartEvent evt)
        {
            _lastXpLost = evt.XpLost;
        }

        // ---- Triggers (preserved) ----

        private void OnDecisionReady(DeathDecisionReadyEvent evt)
        {
            _eligibleTearCount = evt.TearCount;
            OnPlayerDied(new PlayerDiedEvent { SceneName = evt.SceneName });
        }

        private void OnReviveCompleted(DeathReviveCompletedEvent evt) => Dismiss();

        private void OnPlayerDied(PlayerDiedEvent evt)
        {
            if (_isShowing) return;

            if (IsCaveScene(evt.SceneName))
            {
                ShowCave(ResolveCaveLevel());
                return;
            }

            Show(DeathScreenViewModel.ForOverworldDeath(evt.SceneName));
        }

        private void ShowCave(int caveLevel)
        {
            var corpse = BuildCorpseSnapshot();
            Show(DeathScreenViewModel.ForCaveDeath(caveLevel, corpse, _lastXpLost));
        }

        private int ResolveCaveLevel()
        {
            return _lastResolvedCaveLevel > 0 ? _lastResolvedCaveLevel : 0;
        }

        private static bool IsCaveScene(string sceneName)
        {
            return !string.IsNullOrEmpty(sceneName) && sceneName.Contains("Cave");
        }

        /// <summary>
        /// Reads the authoritative corpse snapshot from CorpseRecoveryManager. Returns null
        /// when there is no active corpse (overworld death, or nothing was lost).
        /// </summary>
        private DeathScreenViewModel.CorpseSnapshot? BuildCorpseSnapshot()
        {
            var manager = ResolveCorpseRecoveryManager();
            if (manager == null || !manager.HasActiveCorpse)
            {
                return null;
            }

            var corpse = manager.ActiveCorpse;
            int itemCount = corpse.GetTotalRecoverableItems();
            int gold = corpse.GetTotalRecoverableGold();
            return new DeathScreenViewModel.CorpseSnapshot(itemCount, gold, corpse.CaveLevel);
        }

        private static CorpseRecoveryManager ResolveCorpseRecoveryManager()
        {
            var bootstrap = GameBootstrap.Instance;
            // arch: quebra do par mutuo Core|Player (2026-07-15) — bootstrap.CorpseRecoveryManager
            // agora retorna object (Core nao nomeia mais CindarsHope.Player); cast local para o tipo
            // concreto.
            return bootstrap != null ? bootstrap.CorpseRecoveryManager as CorpseRecoveryManager : null;
        }

        // ---- Show / dismiss (contract preserved) ----

        private void Show(DeathScreenViewModel viewModel)
        {
            if (_isShowing) return;

            // Count belongs to the resolved death choice, including tears moved to its corpse.
            _viewModel = viewModel.WithGoddessTearCount(_eligibleTearCount);
            _isShowing = true;

            PauseGame();
            PushModal();
            BuildOrRefreshCanvas();
            SetupFocus();

            GameEventBus.Publish(new DeathScreenOpenedEvent());
        }

        private void Dismiss()
        {
            if (!_isShowing) return;

            _isShowing = false;
            HideCanvas();
            PopModal();
            UnpauseGame();

            // Reset cached penalty data for the next death.
            _lastResolvedCaveLevel = -1;
            _lastXpLost = 0;

            DeathScreenDismissed?.Invoke();
            GameEventBus.Publish(new DeathScreenClosedEvent());
        }

        // ---- Pause (Time.timeScale + ModalManager) ----

        private void PauseGame()
        {
            _pauseToken ??= GameTimeScaleCoordinator.AcquirePause();
        }

        private void UnpauseGame()
        {
            _pauseToken?.Dispose();
            _pauseToken = null;
        }

        /// <summary>
        /// Requests the authoritative choice; only a successful completion dismisses the screen.
        /// </summary>
        private void OnReviveWithTear()
        {
            if (!_isShowing) return;
            GameEventBus.Publish(new DeathReviveRequestedEvent());
        }

        /// <summary>
        /// Acao do botao "Respawnar na Fonte da Anya": inicia o fluxo (possivelmente cross-cena) e
        /// fecha a tela. Anti-softlock: sempre disponivel.
        /// </summary>
        private void OnRespawnAtFountain()
        {
            if (!_isShowing) return;

            // Fecha/despausa ANTES de carregar a cena (a transicao destroi a cena atual). O fluxo
            // completa o teleporte/restauracao quando a cena da Fonte termina de carregar.
            Dismiss();

            var flow = AnyaFountainRespawnFlow.Instance;
            if (flow != null)
            {
                flow.Respawn();
            }
            else
            {
                // Fallback extremo: o flow ainda nao nasceu. Revive no lugar para nao travar.
                var bootstrap = GameBootstrap.Instance;
                var playerManager = bootstrap != null ? bootstrap.PlayerManager as CindarsHope.Player.PlayerManager : null;
                if (playerManager != null)
                {
                    playerManager.SetHP(playerManager.MaxHP);
                }
                Debug.LogWarning("[DeathScreen] AnyaFountainRespawnFlow ausente; revivendo no lugar (anti-softlock).");
            }
        }

        private void PushModal()
        {
            var modalManager = GameBootstrap.Instance != null ? GameBootstrap.Instance.ModalManager : null;
            modalManager?.PushModal(ModalType.Death);
        }

        private void PopModal()
        {
            var modalManager = GameBootstrap.Instance != null ? GameBootstrap.Instance.ModalManager : null;
            modalManager?.TryPopIfCurrent(ModalType.Death);
        }

        // ---- Keyboard navigation ----

        private void SetupFocus()
        {
            // Focus order: somente as acoes HABILITADAS sao selecionaveis. O revive so entra na
            // ordem se houver Lagrima da Deusa; a Fonte esta sempre presente (anti-softlock).
            var ids = new List<string>(2);
            if (_viewModel != null && _viewModel.CanReviveWithTear)
            {
                ids.Add(DeathScreenViewModel.ReviveActionId);
            }
            ids.Add(DeathScreenViewModel.RespawnActionId);

            _focus.SetElements(ids);
            RefreshFocusVisuals();
        }

        private void Update()
        {
            if (!_isShowing || _root==null || !_root.activeSelf) return;

            if (Input.GetKeyDown(KeyCode.DownArrow) || Input.GetKeyDown(KeyCode.RightArrow))
            {
                _focus.Apply(UiFocusController.FocusInput.Next);
                RefreshFocusVisuals();
            }
            else if (Input.GetKeyDown(KeyCode.UpArrow) || Input.GetKeyDown(KeyCode.LeftArrow))
            {
                _focus.Apply(UiFocusController.FocusInput.Previous);
                RefreshFocusVisuals();
            }
            else if (Input.GetKeyDown(KeyCode.Return) || Input.GetKeyDown(KeyCode.KeypadEnter))
            {
                ActivateFocusedAction();
            }
            // Esc intentionally does NOT close: death requires an explicit choice.
        }

        private void ActivateFocusedAction()
        {
            if (_focus.IsFocused(DeathScreenViewModel.ReviveActionId))
            {
                OnReviveWithTear();
            }
            else
            {
                OnRespawnAtFountain();
            }
        }

        // ---- Canvas construction (programmatic — WI-23 fallback pattern) ----

        private void BuildOrRefreshCanvas()
        {
            if (_root == null)
            {
                BuildCanvas();
            }

            if (_titleText != null)
            {
                _titleText.text = LocalizationService.Text("Recuperação","Recovery");
            }

            if (_bodyText != null)
            {
                bool cave=_viewModel.Cause==DeathCause.Cave;
                VaalaraActionCard.Fit((RectTransform)_bodyText.transform.parent,665,cave?535:375);
                _region.text=VaalaraFieldNotes.SceneLabel(UnityEngine.SceneManagement.SceneManager.GetActiveScene().name).ToUpperInvariant();
                _bodyText.text = cave?LocalizationService.Display(ComposeBodyText(_viewModel)):
                    LocalizationService.Text("Derrota · escolha seu retorno","Defeat · choose your return");
            }

            // O canvas e construido uma vez e reusado: refaz o estado do botao de revive a cada show
            // (a contagem de Lagrima da Deusa muda entre mortes).
            RefreshReviveButton();

            if (_root != null)
            {
                if (_input!=null)
                    _input.gameObject.SetActive(UnityEngine.EventSystems.EventSystem.current==null || UnityEngine.EventSystems.EventSystem.current==_input);
                _root.SetActive(true);
                if(UnityEngine.EventSystems.EventSystem.current==null)
                {
                    var host=new GameObject("RecoveryEventSystem",typeof(UnityEngine.EventSystems.EventSystem),typeof(UnityEngine.EventSystems.StandaloneInputModule));
                    host.transform.SetParent(_root.transform,false);
                    _input=host.GetComponent<UnityEngine.EventSystems.EventSystem>();
                }
            }
        }

        private void RefreshReviveButton()
        {
            if (_viewModel == null) return;

            bool canRevive = _viewModel.CanReviveWithTear;

            if (_reviveLabel != null)
            {
                _reviveLabel.text = LocalizationService.Text("Usar Lágrima da Deusa","Use Goddess Tear")+"\n"+
                    (canRevive?LocalizationService.Text("Disponíveis: ","Available: ")+_viewModel.GoddessTearCount:LocalizationService.Text("Nenhuma lágrima disponível","No tear available"));
                _reviveLabel.color = canRevive ? Color.white : new Color(0.6f, 0.6f, 0.6f, 1f);
            }

            if (_reviveButton != null)
            {
                _reviveButton.interactable = canRevive;
                var image = _reviveButton.GetComponent<Image>();
                if (image != null)
                {
                    image.color = canRevive
                        ? VaalaraActionCard.ActionColor
                        : new Color32(44,54,46,255);
                }
            }
        }

        private void HideCanvas()
        {
            if (_root != null)
            {
                _root.SetActive(false);
            }
        }

        private void BuildCanvas()
        {
            _root = new GameObject("DeathScreenRoot");
            _root.transform.SetParent(transform, false);

            _canvas = _root.AddComponent<Canvas>();
            _canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            _canvas.sortingOrder = 900;
            _root.AddComponent<CanvasScaler>();
            _root.AddComponent<GraphicRaycaster>();

            var shade=CreateChild(_root.transform,"Shade");
            shade.AddComponent<Image>().color=new Color32(7,16,13,204);
            StretchFull((RectTransform)shade.transform);
            var panel = CreateChild(_root.transform, "Panel");
            var panelImage = panel.AddComponent<Image>();
            panelImage.color = VaalaraActionCard.Forest;
            VaalaraActionCard.Fit((RectTransform)panel.transform,665,375);
            var head=CreateChild(panel.transform,"DialogHeader");
            var headerRect=(RectTransform)head.transform;
            headerRect.anchorMin=new Vector2(0,1);headerRect.anchorMax=Vector2.one;
            headerRect.pivot=new Vector2(.5f,1);headerRect.sizeDelta=new Vector2(0,98);
            VaalaraChrome.Header(head.AddComponent<Image>());
            var region=_region=VaalaraActionCard.Heading(head.transform,"Region","VAALARA",11);
            region.font=VaalaraType.Body; region.fontStyle=FontStyle.Bold;
            region.color=new Color32(237,200,119,255);
            VaalaraActionCard.SetArea(region.rectTransform,0,.57f,1,.82f,25);

            // Titulo "Voce Morreu" em destaque no topo.
            var titleGo = CreateChild(head.transform, "Title");
            _titleText = titleGo.AddComponent<Text>();
            _titleText.alignment = TextAnchor.MiddleLeft;
            _titleText.font = VaalaraType.Heading;
            _titleText.fontSize = 32;
            _titleText.fontStyle = FontStyle.Normal;
            _titleText.color = new Color32(238,231,214,255);
            _titleText.text = LocalizationService.Text("Recuperação","Recovery");
            var titleRect = titleGo.GetComponent<RectTransform>();
            titleRect.anchorMin = new Vector2(0.1f, 0.74f);
            titleRect.anchorMax = new Vector2(0.9f, 0.92f);
            titleRect.offsetMin = Vector2.zero;
            titleRect.offsetMax = Vector2.zero;
            VaalaraActionCard.SetArea(titleRect,0,.14f,1,.58f,25);

            var bodyGo = CreateChild(panel.transform, "Body");
            _bodyText = bodyGo.AddComponent<Text>();
            _bodyText.alignment = TextAnchor.UpperLeft;
            _bodyText.font = VaalaraType.Body;
            _bodyText.fontSize=16;
            _bodyText.color = new Color32(210,216,200,255);
            var bodyRect = bodyGo.GetComponent<RectTransform>();
            bodyRect.anchorMin = new Vector2(0.1f, 0.40f);
            bodyRect.anchorMax = new Vector2(0.9f, 0.72f);
            bodyRect.offsetMin = Vector2.zero;
            bodyRect.offsetMax = Vector2.zero;
            bodyRect.anchorMin=new Vector2(0,.59f);bodyRect.anchorMax=Vector2.one;bodyRect.offsetMin=new Vector2(25,0);bodyRect.offsetMax=new Vector2(-25,-117);

            // Botao 1: Usar Lagrima da Deusa (reviver aqui). Interatividade/label sao ajustados por
            // RefreshReviveButton a cada show (dependem da contagem).
            _reviveButton = CreateButton(panel.transform, "ReviveButton",
                new Vector2(0.037f,.42f), new Vector2(.963f,.59f),
                "Usar Lagrima da Deusa (reviver aqui)", true, OnReviveWithTear, out _reviveLabel);

            // Botao 2: Respawnar na Fonte da Anya (sempre habilitado).
            _respawnButton = CreateButton(panel.transform, "RespawnButton",
                new Vector2(.037f,.229f), new Vector2(.963f,.399f),
                LocalizationService.Text("Despertar na Fonte","Awaken at the Fountain"), true, OnRespawnAtFountain, out _);
            CreateButton(panel.transform,"NotesButton",new Vector2(.037f,.062f),new Vector2(.963f,.182f),
                LocalizationService.Text("Anotar esta situação","Note this situation"),true,()=>
                {
                    if(VaalaraFieldNotes.OpenRecoveryNote(()=>{if(_isShowing && _root!=null)_root.SetActive(true);}))
                        _root.SetActive(false);
                },out _);
        }

        private Button CreateButton(
            Transform parent, string name, Vector2 anchorMin, Vector2 anchorMax,
            string label, bool interactable, Action onClick, out Text labelText)
        {
            var go = CreateChild(parent, name);
            var image = go.AddComponent<Image>();
            image.color = interactable
                ? VaalaraActionCard.ActionColor
                : new Color32(44,54,46,255);

            var rect = go.GetComponent<RectTransform>();
            rect.anchorMin = anchorMin;
            rect.anchorMax = anchorMax;
            rect.offsetMin = Vector2.zero;
            rect.offsetMax = Vector2.zero;

            var button = go.AddComponent<Button>();
            button.targetGraphic=image;
            button.interactable = interactable;
            if (onClick != null)
            {
                button.onClick.AddListener(() => onClick());
            }

            var textGo = CreateChild(go.transform, "Label");
            labelText = textGo.AddComponent<Text>();
            labelText.alignment = TextAnchor.MiddleCenter;
            labelText.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            labelText.color = interactable ? Color.white : new Color(0.6f, 0.6f, 0.6f, 1f);
            labelText.text = LocalizationService.Display(label);
            StretchFull(textGo.GetComponent<RectTransform>());

            VaalaraActionCard.ButtonStyle(button);
            return button;
        }

        private void RefreshFocusVisuals()
        {
            if (_respawnButton != null)
            {
                bool respawnFocused = _focus.IsFocused(DeathScreenViewModel.RespawnActionId);
                ApplyFocusColor(_respawnButton, respawnFocused, enabled: true);
            }

            if (_reviveButton != null)
            {
                bool reviveFocused = _focus.IsFocused(DeathScreenViewModel.ReviveActionId);
                bool reviveEnabled = _viewModel != null && _viewModel.CanReviveWithTear;
                ApplyFocusColor(_reviveButton, reviveFocused && reviveEnabled, reviveEnabled);
            }
        }

        private static void ApplyFocusColor(Button button, bool focused, bool enabled)
        {
            var image = button.GetComponent<Image>();
            if (image == null) return;

            if (!enabled)
            {
                image.color = new Color32(215,215,215,210);
                return;
            }

            image.color = focused
                ? new Color(1.18f,1.18f,1.12f,1)
                : Color.white;
        }

        private static GameObject CreateChild(Transform parent, string name)
        {
            var go = new GameObject(name, typeof(RectTransform));
            go.transform.SetParent(parent, false);
            return go;
        }

        private static void StretchFull(RectTransform rect)
        {
            rect.anchorMin = Vector2.zero;
            rect.anchorMax = Vector2.one;
            rect.offsetMin = Vector2.zero;
            rect.offsetMax = Vector2.zero;
        }

        /// <summary>
        /// Pure text composition from the projection. Static so it is EditMode-testable.
        /// </summary>
        public static string ComposeBodyText(DeathScreenViewModel vm)
        {
            if (vm == null) return string.Empty;

            var sb = new System.Text.StringBuilder();
            sb.AppendLine(vm.Headline);
            sb.AppendLine();
            sb.AppendLine($"Local: {vm.LocationLabel}");

            if (vm.HasCorpse)
            {
                sb.AppendLine();
                sb.AppendLine($"Corpo: {vm.CorpseItemCount} itens + {vm.CorpseGold} ouro deixados");
                if (vm.CorpseCaveLevel > 0)
                {
                    sb.AppendLine($"Nivel do corpo: {vm.CorpseCaveLevel}");
                }
                sb.AppendLine(vm.RecoveryInstruction);
            }
            else
            {
                sb.AppendLine();
                sb.AppendLine(vm.RecoveryInstruction);
            }

            if (vm.HasXpLoss)
            {
                sb.AppendLine();
                sb.AppendLine($"XP perdido: {vm.XpLost}");
            }

            return sb.ToString();
        }
    }
}
