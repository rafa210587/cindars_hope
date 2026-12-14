using CindarsHope.Localization;
using CindarsHope.Core;
using CindarsHope.Core.Events;
using CindarsHope.NPC;
using CindarsHope.NPC.Events;
using CindarsHope.NPC.Friendship;
using UnityEngine;
using UnityEngine.UI;

namespace CindarsHope.UI.Npc
{
    /// <summary>
    /// Painel lateral mostrado ao conversar com um NPC: retrato (placeholder tintado por feição),
    /// nome, raça e papel, e uma barra de afinidade vermelho→amarelo→verde (opinião -100..+100).
    ///
    /// Self-wiring por eventos: aparece em <see cref="NpcInteractionStartedEvent"/>, some em
    /// <see cref="NpcInteractionEndedEvent"/>, e atualiza ao vivo em <see cref="NpcOpinionChangedEvent"/>.
    /// Lê o nome/raça/papel do <see cref="NpcTownRosterRegistry"/> e a opinião do
    /// <see cref="FriendshipService"/>. A feição vem do <see cref="NpcExpressionResolver"/> (puro).
    /// Display-only: não bloqueia raycasts (não rouba cliques do diálogo).
    /// </summary>
    [DisallowMultipleComponent]
    public sealed class NpcInteractionPortraitHud : MonoBehaviour
    {
        [SerializeField] private CanvasGroup _panel;
        [SerializeField] private Image _portrait;       // placeholder; trocar por sprite por NPC/feição depois
        [SerializeField] private Image _portraitBackground;
        [SerializeField] private Text _nameText;
        [SerializeField] private Text _raceText;
        [SerializeField] private Text _roleText;
        [SerializeField] private Text _expressionCaption;
        [SerializeField] private Image _affinityFill;   // Image.type = Filled (Horizontal)

        // Tons de placeholder por feição (até existirem sprites de rosto reais).
        private static readonly Color HatredTint = new Color(0.62f, 0.14f, 0.14f);
        private static readonly Color DisdainTint = new Color(0.40f, 0.45f, 0.55f);
        private static readonly Color NormalTint = new Color(0.70f, 0.70f, 0.72f);
        private static readonly Color HappinessTint = new Color(0.95f, 0.80f, 0.35f);
        private static readonly Color LoveTint = new Color(0.95f, 0.52f, 0.66f);

        // Gradiente da barra: vermelho (ódio) → amarelo (neutro) → verde (amor).
        private static readonly Color BarRed = new Color(0.85f, 0.20f, 0.20f);
        private static readonly Color BarYellow = new Color(0.95f, 0.85f, 0.25f);
        private static readonly Color BarGreen = new Color(0.35f, 0.80f, 0.35f);

        private string _activeNpcId;
        private NpcDataSO _activeNpcData;
        private bool _hasExpressionOverride;
        private NpcExpression _overrideExpression;
        private int _currentOpinion;

        private Text _inlineName, _inlineDetails, _inlineMood;
        private Image _inlineFace, _inlineBackground, _inlineAffinity;
        private Sprite _backgroundSprite;
        private NpcExpression _currentExpression = NpcExpression.Neutral;
        private float _currentAffinity = .5f;

        /// <summary>
        /// Empresta ao diálogo a cena de conversa: fundo do local, retrato com a feição atual,
        /// rótulo da feição e barra de afinidade. Os campos opcionais podem ser nulos.
        /// </summary>
        internal void ShowInDialogue(Text speaker, Text details, Image face,
            Image background = null, Text mood = null, Image affinity = null)
        {
            _inlineName=speaker; _inlineDetails=details; _inlineFace=face;
            _inlineBackground=background; _inlineMood=mood; _inlineAffinity=affinity;
            RefreshInline();
        }

        /// <summary>Há uma conversa com NPC em andamento para alimentar a cena.</summary>
        internal bool HasActiveNpc => !string.IsNullOrEmpty(_activeNpcId);

        internal void ReleaseDialogue()
        {
            _inlineName=null; _inlineDetails=null; _inlineFace=null;
            _inlineBackground=null; _inlineMood=null; _inlineAffinity=null;
            if (!string.IsNullOrEmpty(_activeNpcId)) ShowPanel();
        }

        [System.Serializable] private sealed class Activity { public string id,pt,en; }
        [System.Serializable] private sealed class Activities { public Activity[] residents; }
        private static Activities _activities;

        private void RefreshInline()
        {
            if (_inlineName==null || string.IsNullOrEmpty(_activeNpcId)) return;
            _inlineName.text=_nameText!=null?_nameText.text:_activeNpcId;
            var friendship=CindarsHope.NPC.Friendship.FriendshipService.Instance;
            string bond=friendship==null?"":LocalizationService.Text("Amizade nível ","Friendship level ")+friendship.GetLevel(_activeNpcId)+
                " · "+friendship.GetPoints(_activeNpcId)+LocalizationService.Text(" pontos"," points");
            if(_activities==null && Resources.Load<TextAsset>("ResidentActivities") is TextAsset source)
                _activities=JsonUtility.FromJson<Activities>(source.text);
            var activity=_activities?.residents==null?null:System.Array.Find(_activities.residents,row=>row.id==_activeNpcId);
            string doing=activity!=null && !_hasExpressionOverride?LocalizationService.Text(activity.pt,activity.en):_expressionCaption?.text;
            if(_inlineDetails!=null)
                _inlineDetails.text=string.IsNullOrEmpty(bond)?doing:string.IsNullOrEmpty(doing)?bond:bond+"  ·  "+doing;
            if(_inlineFace!=null)
            {
                _inlineFace.sprite=_portrait!=null?_portrait.sprite:null;
                _inlineFace.color=Color.white;
                _inlineFace.enabled=_inlineFace.sprite!=null;
            }
            if(_inlineBackground!=null)
            {
                _inlineBackground.sprite=_backgroundSprite;
                _inlineBackground.color=_backgroundSprite!=null?Color.white:new Color32(13,21,18,255);
            }
            if(_inlineMood!=null)
            {
                _inlineMood.text=LocalizationService.Display(NpcExpressionResolver.LabelPtBr(_currentExpression)).ToUpperInvariant();
                _inlineMood.color=MoodColorFor(_currentExpression);
            }
            if(_inlineAffinity!=null)
            {
                var rect=_inlineAffinity.rectTransform;
                rect.anchorMin=Vector2.zero;rect.anchorMax=new Vector2(Mathf.Clamp01(_currentAffinity),1);
                rect.offsetMin=rect.offsetMax=Vector2.zero;
                _inlineAffinity.color=BarColorFor(_currentAffinity);
            }
            if (_panel!=null) _panel.alpha=0;
        }

        private void OnEnable()
        {
            GameEventBus.Subscribe<NpcInteractionStartedEvent>(OnInteractionStarted);
            GameEventBus.Subscribe<NpcInteractionEndedEvent>(OnInteractionEnded);
            GameEventBus.Subscribe<NpcOpinionChangedEvent>(OnOpinionChanged);
            GameEventBus.Subscribe<NpcExpressionOverrideEvent>(OnExpressionOverride);
            HidePanel();
        }

        private void OnDisable()
        {
            GameEventBus.Unsubscribe<NpcInteractionStartedEvent>(OnInteractionStarted);
            GameEventBus.Unsubscribe<NpcInteractionEndedEvent>(OnInteractionEnded);
            GameEventBus.Unsubscribe<NpcOpinionChangedEvent>(OnOpinionChanged);
            GameEventBus.Unsubscribe<NpcExpressionOverrideEvent>(OnExpressionOverride);
        }

        private void OnInteractionStarted(NpcInteractionStartedEvent evt)
        {
            if (string.IsNullOrEmpty(evt.NpcId))
            {
                return;
            }

            _activeNpcId = evt.NpcId;
            _hasExpressionOverride = false;
            NpcVisualRegistry.TryGet(evt.NpcId, out _activeNpcData);

            // Sem fundo mapeado (ex.: Padre Corvus), a cena usa o da praça.
            var bgName = NpcPortraitBackgroundCatalog.BackgroundFor(evt.NpcId) ?? NpcPortraitBackgroundCatalog.FallbackBackground;
            var bgSprite = Resources.Load<Sprite>("NpcPortraitBackgrounds/" + bgName);
            _backgroundSprite = bgSprite;
            if (_portraitBackground != null)
            {
                _portraitBackground.sprite = bgSprite;
                _portraitBackground.preserveAspect = false;
                _portraitBackground.enabled = bgSprite != null;
            }

            string displayName = evt.NpcId;
            string race = "—";
            string role = "—";
            if (NpcTownRosterRegistry.TryGet(evt.NpcId, out var entry) && entry != null)
            {
                if (!string.IsNullOrEmpty(entry.DisplayName)) displayName = entry.DisplayName;
                if (!string.IsNullOrEmpty(entry.Race)) race = entry.Race;
                if (!string.IsNullOrEmpty(entry.Role)) role = entry.Role;
            }

            if (_nameText != null) _nameText.text = LocalizationService.Display(displayName);
            if (_raceText != null) _raceText.text = LocalizationService.Display(race);
            if (_roleText != null) _roleText.text = LocalizationService.Display(role);

            int opinion = FriendshipService.Instance != null ? FriendshipService.Instance.GetOpinion(evt.NpcId) : 0;
            ApplyOpinionVisuals(opinion);
            ShowPanel();
            RefreshInline();
        }

        private void OnInteractionEnded(NpcInteractionEndedEvent evt)
        {
            if (_activeNpcId == evt.NpcId)
            {
                _activeNpcId = null;
                _activeNpcData = null;
                _hasExpressionOverride = false;
                HidePanel();
            }
        }

        private void OnOpinionChanged(NpcOpinionChangedEvent evt)
        {
            if (!string.IsNullOrEmpty(_activeNpcId) && _activeNpcId == evt.NpcId)
            {
                ApplyOpinionVisuals(evt.Opinion);
            }
        }

        private void OnExpressionOverride(NpcExpressionOverrideEvent evt)
        {
            if (!string.IsNullOrEmpty(_activeNpcId) && _activeNpcId == evt.NpcId)
            {
                _hasExpressionOverride = true;
                _overrideExpression = evt.Expression;
                ApplyOpinionVisuals(_currentOpinion);
            }
        }

        private void ApplyOpinionVisuals(int opinion)
        {
            _currentOpinion = opinion;
            var expression = _hasExpressionOverride ? _overrideExpression : NpcExpressionResolver.Resolve(opinion);
            _currentExpression = expression;

            if (_portrait != null)
            {
                // Sem retrato pintado, o sprite de corpo do NPC ocupa o lugar do busto.
                var portraitSprite = _activeNpcData != null ? _activeNpcData.GetPortrait(expression) ?? _activeNpcData.BodySprite : null;
                if (portraitSprite != null)
                {
                    _portrait.sprite = portraitSprite;
                    _portrait.preserveAspect = true;
                    _portrait.color = Color.white;
                }
                else
                {
                    // Sem retrato atribuido ainda: mantem o placeholder tintado por feicao
                    // e descarta o rosto do NPC anterior.
                    _portrait.sprite = null;
                    _portrait.color = TintFor(expression);
                }
            }

            if (_expressionCaption != null)
            {
                _expressionCaption.text = LocalizationService.Display(NpcExpressionResolver.LabelPtBr(expression));
            }

            // t: -100 → 0, 0 → 0.5, +100 → 1.
            float t = Mathf.Clamp01((opinion - FriendshipState.OpinionMin) /
                                    (float)(FriendshipState.OpinionMax - FriendshipState.OpinionMin));
            _currentAffinity = t;
            if (_affinityFill != null)
            {
                _affinityFill.fillAmount = t;
                _affinityFill.color = BarColorFor(t);
            }
            RefreshInline();
        }

        private static Color TintFor(NpcExpression expression)
        {
            switch (expression)
            {
                case NpcExpression.Hatred: return HatredTint;
                case NpcExpression.Disdain: return DisdainTint;
                case NpcExpression.Happiness: return HappinessTint;
                case NpcExpression.Love: return LoveTint;
                default: return NormalTint;
            }
        }

        // Cor do rótulo de feição na cena de conversa.
        private static Color MoodColorFor(NpcExpression expression)
        {
            switch (expression)
            {
                case NpcExpression.Hatred: return new Color32(239,127,108,255);
                case NpcExpression.Disdain: return new Color32(217,181,107,255);
                case NpcExpression.Happiness: return new Color32(169,217,143,255);
                case NpcExpression.Love: return new Color32(242,167,192,255);
                default: return new Color32(201,207,191,255);
            }
        }

        private static Color BarColorFor(float t)
        {
            return t < 0.5f
                ? Color.Lerp(BarRed, BarYellow, t * 2f)
                : Color.Lerp(BarYellow, BarGreen, (t - 0.5f) * 2f);
        }

        private void LateUpdate()
        {
            if (_panel==null || string.IsNullOrEmpty(_activeNpcId))return;
            var modal=CindarsHope.Core.Bootstrap.GameBootstrap.Instance?.ModalManager;
            _panel.alpha=_inlineName==null && (modal==null || modal.CurrentModal==CindarsHope.Foundation.ModalType.None)?1:0;
        }

        private void ShowPanel()
        {
            if (_panel == null) return;
            _panel.alpha = 1f;
            _panel.interactable = false;   // display-only
            _panel.blocksRaycasts = false; // não rouba cliques do diálogo
        }

        private void HidePanel()
        {
            if (_panel == null) return;
            _panel.alpha = 0f;
            _panel.interactable = false;
            _panel.blocksRaycasts = false;
        }
    }
}
