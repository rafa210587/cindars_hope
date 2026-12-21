using CindarsHope.Localization;
using System;
using System.Collections.Generic;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Dialogue;
using CindarsHope.Foundation;
using UnityEngine;
using UnityEngine.UI;

namespace CindarsHope.UI.Dialogue
{
    // arch: quebra do par mutuo NPC|UI (2026-07-15) — implementa CindarsHope.NPC.INpcDialoguePresenter
    // para que NpcController/NpcManager/NpcShopController consumam via porta, sem nomear este tipo
    // concreto. `using CindarsHope.NPC;` removido (não era usado no corpo do arquivo).
    [DisallowMultipleComponent]
    public class DialogueModal : MonoBehaviour, CindarsHope.NPC.INpcDialoguePresenter
    {
        [SerializeField] private CanvasGroup _canvasGroup;
        [SerializeField] private Text _dialogueText;
        [SerializeField] private Button _continueButton;
        [SerializeField] private Transform _choicesContainer;
        [SerializeField] private GameObject _choiceButtonPrefab;

        private IModalRuntime _modalManager;
        private bool _isShowing = false;
        private ScrollRect _speechScroll;
        private ScrollRect _choiceScroll;
        private List<Button> _choiceButtons = new();
        private int _selectedChoiceIndex = -1;
        private DialogueChoice _selectedChoice = null;
        public event Action OnClose;
        public event Action<DialogueChoice> OnChoiceSelected;

        private Text _speaker, _details, _mood;
        private Image _face, _stage, _stageShade, _bubble, _affinityTrack, _affinityFill;
        // Cena de conversa: fundo do local, retrato com feição e fala em balão (paridade com o protótipo).
        private const float StageHeight = 290f;
        private static readonly Color SpeechInk = new Color32(43,36,26,255);
        private static Image StageImage(Transform parent,string name)
        {
            var go=new GameObject(name,typeof(RectTransform),typeof(Image));
            go.transform.SetParent(parent,false);
            var image=go.GetComponent<Image>();image.raycastTarget=false;
            return image;
        }
        private CindarsHope.UI.Npc.NpcInteractionPortraitHud _portraitHud;

        private Text _title, _place;
        private RectTransform _header;
        private Button _close, _notes;
        private bool _writing;
        private int _choiceCount;
        private Vector2 _panelSize;
        private static string T(string pt,string en) => LocalizationService.Text(pt,en);
        private static void Position(RectTransform rect,float x,float y,float w,float h)
        {
            rect.anchorMin=rect.anchorMax=rect.pivot=new Vector2(0,1);
            rect.anchoredPosition=new Vector2(x,-y);
            rect.sizeDelta=new Vector2(Mathf.Max(1,w),Mathf.Max(1,h));
        }
        private static Button Action(Transform parent,string name,UnityEngine.Events.UnityAction click)
        {
            var go=new GameObject(name,typeof(RectTransform),typeof(Image),typeof(Button));
            go.transform.SetParent(parent,false);
            var button=go.GetComponent<Button>();
            button.targetGraphic=go.GetComponent<Image>();
            VaalaraActionCard.Heading(go.transform,"Label","",16);
            VaalaraActionCard.ButtonStyle(button);
            button.onClick.AddListener(click);
            return button;
        }

        private void LayoutDialogue(int count)
        {
            if (!(transform is RectTransform panel) || _dialogueText==null) return;
            _choiceCount=count;
            VaalaraActionCard.Fit(panel,760,113+StageHeight+12+71*Mathf.Max(1,count)+71,true);
            var canvas=panel.GetComponentInParent<Canvas>();
            panel.localScale=Vector3.one/Mathf.Max(.01f,canvas!=null?canvas.scaleFactor:1f);
            _panelSize=panel.rect.size;
            float w=_panelSize.x,h=_panelSize.y;
            if (_speaker==null)
            {
                var header=new GameObject("Header",typeof(RectTransform),typeof(Image));
                header.transform.SetParent(panel,false);
                header.transform.SetAsFirstSibling();
                _header=(RectTransform)header.transform;
                VaalaraChrome.Header(header.GetComponent<Image>());
                _title=VaalaraActionCard.Heading(_header,"Residents","",32);
                _place=VaalaraActionCard.Heading(_header,"Region","",12);
                _place.font=VaalaraType.Body;_place.fontStyle=FontStyle.Bold;_place.color=new Color32(237,200,119,255);
                // A cena fica logo abaixo do cabeçalho; fala e escolhas, criadas antes, desenham por cima.
                _stage=StageImage(panel,"TalkStage");
                _stage.gameObject.AddComponent<RectMask2D>();
                _stage.transform.SetSiblingIndex(header.transform.GetSiblingIndex()+1);
                _stageShade=StageImage(_stage.transform,"StageShade");_stageShade.color=new Color32(9,17,14,210);
                _face=StageImage(_stage.transform,"Portrait");_face.preserveAspect=true;
                _bubble=StageImage(panel,"SpeechBubble");_bubble.color=new Color32(241,230,200,255);
                _bubble.transform.SetSiblingIndex(_stage.transform.GetSiblingIndex()+1);
                _speaker=VaalaraActionCard.Heading(panel,"Speaker","",24);
                _speaker.horizontalOverflow=HorizontalWrapMode.Overflow;
                _mood=VaalaraActionCard.Heading(panel,"Mood","",11);
                _mood.font=VaalaraType.Body;_mood.fontStyle=FontStyle.Bold;
                _affinityTrack=StageImage(panel,"AffinityTrack");_affinityTrack.color=new Color32(255,255,255,46);
                _affinityFill=StageImage(_affinityTrack.transform,"AffinityFill");
                _details=VaalaraActionCard.Heading(panel,"Role","",12);
                _details.font=VaalaraType.Body;_details.color=new Color32(184,195,177,255);
                _details.horizontalOverflow=HorizontalWrapMode.Wrap;_details.verticalOverflow=VerticalWrapMode.Truncate;
                _close=Action(_header,"Close",Hide);
                VaalaraChrome.Close((Image)_close.targetGraphic);
                var closeText=_close.GetComponentInChildren<Text>();closeText.text="×";closeText.alignment=TextAnchor.MiddleCenter;
                closeText.rectTransform.offsetMin=closeText.rectTransform.offsetMax=Vector2.zero;
                _notes=Action(panel,"Notes",OpenNotes);
            }
            _title.text=T("Moradores","Residents");
            var scene=UnityEngine.SceneManagement.SceneManager.GetActiveScene().name;
            var save=GameBootstrap.Instance?.SaveManager as CindarsHope.Save.SaveManager;
            bool journey=save?.IsInTestJourney==true;
            _place.text=(journey?T("CÓPIA DE TESTE · ","TEST COPY · "):"VAALARA · ")+(save?.IsInsideTownInterior==true?T("Interior","Interior"):Runtime.Screens.VaalaraFieldNotes.SceneLabel(scene)).ToUpperInvariant();
            _notes.GetComponentInChildren<Text>().text=T("Anotar esta situação","Note this situation");
            Position(_header,0,0,w,99);Position(_place.rectTransform,24,16,w-110,22);Position(_title.rectTransform,24,40,w-110,42);
            Position((RectTransform)_close.transform,w-69,29,44,44);
            _speaker.text="";_details.text="";_mood.text="";_face.enabled=false;
            _stage.sprite=null;_stage.color=new Color32(13,21,18,255);
            const float top=113;
            float stageW=w-48,stageH=Mathf.Clamp(h*.5f,200,StageHeight);
            float faceW=Mathf.Min(250,stageW*.36f),x=24+faceW+12,col=Mathf.Max(120,stageW-faceW-28);
            Position(_stage.rectTransform,24,top,stageW,stageH);
            Position(_stageShade.rectTransform,faceW*.8f,0,stageW-faceW*.8f,stageH);
            Position(_face.rectTransform,6,10,faceW,stageH-10);
            Position(_speaker.rectTransform,x,top+16,col,34);
            Position(_mood.rectTransform,x,top+54,104,18);
            Position(_affinityTrack.rectTransform,x+108,top+59,Mathf.Max(20,col-108),8);
            float bubbleTop=top+82,bubbleH=Mathf.Max(56,stageH-82-46);
            Position(_bubble.rectTransform,x,bubbleTop,col,bubbleH);
            Position(_details.rectTransform,x,top+stageH-40,col,32);
            _portraitHud=panel.parent?.GetComponentInChildren<CindarsHope.UI.Npc.NpcInteractionPortraitHud>(true);
            _portraitHud?.ShowInDialogue(_speaker,_details,_face,_stage,_mood,_affinityFill);
            // Fala sem NPC (placas, avisos): sem cena, a fala ocupa a área inteira.
            bool staged=_portraitHud!=null && _portraitHud.HasActiveNpc;
            _stage.enabled=_stageShade.enabled=_bubble.enabled=_affinityTrack.enabled=_affinityFill.enabled=staged;
            _dialogueText.font=VaalaraType.Body;_dialogueText.fontSize=16;_dialogueText.alignment=TextAnchor.UpperLeft;
            _dialogueText.color=staged?SpeechInk:(Color)new Color32(238,231,214,255);
            float split=top+stageH+12;
            if(_speechScroll!=null)
            {
                if(staged)Position(_speechScroll.viewport,x+12,bubbleTop+10,col-24,bubbleH-20);
                else Position(_speechScroll.viewport,24,top,stageW,stageH);
            }
            if(_choiceScroll!=null)Position(_choiceScroll.viewport,24,split,w-48,h-split-71);
            if(_continueButton!=null)
            {
                Position((RectTransform)_continueButton.transform,24,split,w-48,Mathf.Min(64,h-split-71));
                VaalaraActionCard.ButtonStyle(_continueButton);
            }
            Position((RectTransform)_notes.transform,24,h-69,w-48,44);
            if(_choiceButtonPrefab!=null)VaalaraActionCard.ButtonStyle(_choiceButtonPrefab.GetComponent<Button>());
        }

        private void OpenNotes()
        {
            _writing=Runtime.Screens.VaalaraFieldNotes.OpenDialogueNote(()=>{_writing=false;if (_canvasGroup!=null){_canvasGroup.alpha=1;_canvasGroup.interactable=true;_canvasGroup.blocksRaycasts=true;}});
            if(_writing && _canvasGroup!=null){_canvasGroup.alpha=0;_canvasGroup.interactable=false;_canvasGroup.blocksRaycasts=false;}
        }

        private void OnEnable()
        {
            if (_continueButton != null)
            {
                _continueButton.onClick.AddListener(OnContinueClicked);
            }
        }

        private void OnDisable()
        {
            _portraitHud?.ReleaseDialogue();
            if (_continueButton != null)
            {
                _continueButton.onClick.RemoveListener(OnContinueClicked);
            }
        }

        private void Update()
        {
            if (!_isShowing || _writing)
                return;

            if (((RectTransform)transform).rect.size!=_panelSize) LayoutDialogue(_choiceCount);
            var keys = Player.PlayerController.ActiveInstance?.KeyReader ?? Player.InputRouting.UnityLegacyPlayerKeyReader.Instance;
            if (keys.GetKeyDown(KeyCode.Escape)) { Hide(); return; }
            if (_speechScroll != null && global::UnityEngine.Input.GetKeyDown(KeyCode.PageDown))
                _speechScroll.verticalNormalizedPosition = Mathf.Clamp01(_speechScroll.verticalNormalizedPosition - 0.25f);
            if (_speechScroll != null && global::UnityEngine.Input.GetKeyDown(KeyCode.PageUp))
                _speechScroll.verticalNormalizedPosition = Mathf.Clamp01(_speechScroll.verticalNormalizedPosition + 0.25f);

            var confirm = keys.GetKeyDown(KeyCode.Return)
                || global::UnityEngine.Input.GetKeyDown(KeyCode.Space)
                || global::UnityEngine.Input.GetKeyDown(KeyCode.E);

            if (_choiceButtons.Count > 0 && (global::UnityEngine.Input.GetKeyDown(KeyCode.W) || global::UnityEngine.Input.GetKeyDown(KeyCode.UpArrow)))
            {
                SelectPreviousChoice();
            }
            else if (_choiceButtons.Count > 0 && (global::UnityEngine.Input.GetKeyDown(KeyCode.S) || global::UnityEngine.Input.GetKeyDown(KeyCode.DownArrow)))
            {
                SelectNextChoice();
            }
            else if (_choiceButtons.Count > 0 && confirm)
            {
                ConfirmChoice();
            }
            else if (_choiceButtons.Count == 0
                && confirm)
            {
                Hide();
            }
        }

        public void Initialize(IModalRuntime modalManager)
        {
            _modalManager = modalManager;
            Hide();
        }

        public void Show(string dialogueText)
        {
            ShowWithChoices(dialogueText, null);
        }

        public void ShowWithChoices(string dialogueText, List<DialogueChoice> choices)
        {
            var mm = _modalManager ?? GameBootstrap.Instance?.ModalManager;
            if (mm != null && !mm.PushModal(CindarsHope.Foundation.ModalType.Dialogue))
            {
                Debug.LogWarning("DialogueModal rejected because another interactive modal is active.", this);
                return;
            }

            if (_dialogueText != null)
            {
                if (_speechScroll == null) _speechScroll = WrapScroll(_dialogueText.rectTransform, "SpeechScroll");
                _dialogueText.horizontalOverflow = HorizontalWrapMode.Wrap;
                _dialogueText.verticalOverflow = VerticalWrapMode.Overflow;
                _dialogueText.text = LocalizationService.Display(dialogueText);
                _dialogueText.rectTransform.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,
                    Mathf.Max(_speechScroll.viewport.rect.height, _dialogueText.preferredHeight));
                _speechScroll.verticalNormalizedPosition = 1f;
            }

            if (_choiceScroll == null && _choicesContainer is RectTransform content)
            {
                _choiceScroll = WrapScroll(content, "ChoiceScroll");
                var layout = content.GetComponent<VerticalLayoutGroup>();
                if (layout != null) { layout.spacing=7; layout.childControlWidth=true; layout.childForceExpandWidth=true; layout.childControlHeight = true; layout.childForceExpandHeight = false; }
                var fitter = content.GetComponent<ContentSizeFitter>() ?? content.gameObject.AddComponent<ContentSizeFitter>();
                fitter.verticalFit = ContentSizeFitter.FitMode.PreferredSize;
            }
            LayoutDialogue(choices?.Count ?? 0);
            if (_speechScroll!=null)
                _dialogueText.rectTransform.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,Mathf.Max(_speechScroll.viewport.rect.height,_dialogueText.preferredHeight));
            ClearChoices();
            if (choices != null && choices.Count > 0)
            {
                ShowChoices(choices);
            }

            if (_continueButton != null)
            {
                _continueButton.gameObject.SetActive(choices == null || choices.Count == 0);
            }

            if (_canvasGroup != null)
            {
                _canvasGroup.alpha = 1f;
                _canvasGroup.interactable = true;
                _canvasGroup.blocksRaycasts = true;
            }

            gameObject.SetActive(true);
            _isShowing = true;
        }

        public void Hide()
        {
            _portraitHud?.ReleaseDialogue();
            if (_canvasGroup != null)
            {
                _canvasGroup.alpha = 0f;
                _canvasGroup.interactable = false;
                _canvasGroup.blocksRaycasts = false;
            }

            gameObject.SetActive(false);
            _isShowing = false;
            ClearChoices();
            var mm = _modalManager ?? GameBootstrap.Instance?.ModalManager;
            mm?.TryPopModal(CindarsHope.Foundation.ModalType.Dialogue, out _);
            OnClose?.Invoke();
        }

        private void ShowChoices(List<DialogueChoice> choices)
        {
            if (_choicesContainer == null || _choiceButtonPrefab == null)
                return;

            foreach (var choice in choices)
            {
                var buttonObj = Instantiate(_choiceButtonPrefab, _choicesContainer);
                buttonObj.SetActive(true);
                var button = buttonObj.GetComponent<Button>();
                if (button != null)
                {
                    var label = button.GetComponentInChildren<Text>();
                    button.interactable=choice.IsEnabled;
                    label.text = LocalizationService.Display(choice.Label);
                    string hint=choice.IsEnabled?choice.Description:choice.DisabledReason;
                    if(!string.IsNullOrWhiteSpace(hint))
                    {
                        var detail=VaalaraActionCard.Heading(button.transform,"Description",LocalizationService.Display(hint),12);
                        detail.font=VaalaraType.Body;
                        detail.color=choice.IsEnabled?new Color32(186,199,176,255):new Color32(182,160,100,255);
                        VaalaraActionCard.SetArea(detail.rectTransform,0,.09f,1,.5f,14);
                        VaalaraActionCard.SetArea(label.rectTransform,0,.43f,1,.91f,14);
                    }
                    label.fontSize=15;
                    label.horizontalOverflow = HorizontalWrapMode.Wrap;
                    var layout = button.GetComponent<LayoutElement>() ?? button.gameObject.AddComponent<LayoutElement>();
                    layout.minHeight = Mathf.Max(64f, label.preferredHeight + 16f);
                    _choiceButtons.Add(button);

                    var localChoice = choice;
                    button.onClick.AddListener(() => SelectChoiceByButton(localChoice));
                }
            }

            if (_choiceButtons.Count > 0)
            {
                _selectedChoiceIndex = 0;
                UpdateChoiceHighlight();
            }
        }

        private static ScrollRect WrapScroll(RectTransform content, string name)
        {
            var obj = new GameObject(name, typeof(RectTransform), typeof(Image), typeof(RectMask2D), typeof(ScrollRect));
            var viewport = (RectTransform)obj.transform;
            viewport.SetParent(content.parent, false);
            viewport.anchorMin = content.anchorMin;
            viewport.anchorMax = content.anchorMax;
            viewport.pivot = content.pivot;
            viewport.anchoredPosition = content.anchoredPosition;
            viewport.sizeDelta = content.sizeDelta;
            obj.GetComponent<Image>().color = Color.clear;
            content.SetParent(viewport, false);
            content.anchorMin = new Vector2(0, 1);
            content.anchorMax = new Vector2(1, 1);
            content.pivot = new Vector2(0.5f, 1);
            content.anchoredPosition = Vector2.zero;
            content.sizeDelta = new Vector2(0, viewport.rect.height);
            var scroll = obj.GetComponent<ScrollRect>();
            scroll.viewport = viewport;
            scroll.content = content;
            scroll.horizontal = false;
            scroll.vertical = true;
            scroll.movementType = ScrollRect.MovementType.Clamped;
            scroll.scrollSensitivity = 24;
            return scroll;
        }

        private void ClearChoices()
        {
            foreach (var button in _choiceButtons)
            {
                button.onClick.RemoveAllListeners();
                Destroy(button.gameObject);
            }
            _choiceButtons.Clear();
            _selectedChoiceIndex = -1;
            _selectedChoice = null;
        }

        private void SelectPreviousChoice()
        {
            if (_choiceButtons.Count == 0)
                return;
            _selectedChoiceIndex = (_selectedChoiceIndex - 1 + _choiceButtons.Count) % _choiceButtons.Count;
            UpdateChoiceHighlight();
        }

        private void SelectNextChoice()
        {
            if (_choiceButtons.Count == 0)
                return;
            _selectedChoiceIndex = (_selectedChoiceIndex + 1) % _choiceButtons.Count;
            UpdateChoiceHighlight();
        }

        private void ConfirmChoice()
        {
            if (_selectedChoiceIndex >= 0 && _selectedChoiceIndex < _choiceButtons.Count)
            {
                if (_choiceButtons[_selectedChoiceIndex].interactable) _choiceButtons[_selectedChoiceIndex].onClick.Invoke();
            }
        }

        private void SelectChoiceByButton(DialogueChoice choice)
        {
            _selectedChoice = choice;
            OnChoiceSelected?.Invoke(choice);
        }

        private void UpdateChoiceHighlight()
        {
            if (_choiceScroll != null && _choiceButtons.Count > 1)
                _choiceScroll.verticalNormalizedPosition = 1f - (float)_selectedChoiceIndex / (_choiceButtons.Count - 1);
            for (int i = 0; i < _choiceButtons.Count; i++)
            {
                var colors = _choiceButtons[i].colors;
                if (i == _selectedChoiceIndex)
                {
                    colors.normalColor = new Color(1.35f,1.35f,1.18f);
                }
                else
                {
                    colors.normalColor = Color.white;
                }
                _choiceButtons[i].colors = colors;
            }
        }

        private void OnContinueClicked()
        {
            Hide();
        }
    }
}
