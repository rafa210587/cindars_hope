using System;
using CindarsHope.Core;
using CindarsHope.Dialogue;
using CindarsHope.Localization;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;
using static CindarsHope.Core.VaalaraActionCard;

namespace CindarsHope.Cave.Runtime
{
    // CaveScene has no authored town dialogue canvas. Keep its controls scoped to the conversation.
    internal sealed class CaveStoryDialogue : IDisposable
    {
        private GameObject _root;
        private GameObject _previousFocus;

        internal void Show(string speaker, string greeting, DialogueChoice choice, Action<string> select, Action close)
        {
            _root = new GameObject("CaveStoryDialogue", typeof(RectTransform), typeof(Canvas), typeof(GraphicRaycaster));
            var canvas = _root.GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            canvas.sortingOrder = 5100;
            _previousFocus = EventSystem.current?.currentSelectedGameObject;
            if (EventSystem.current == null)
            {
                var events = new GameObject("DialogueEventSystem", typeof(EventSystem), typeof(StandaloneInputModule));
                events.transform.SetParent(_root.transform, false);
            }

            var panel = new GameObject("Conversation", typeof(RectTransform), typeof(Image)).GetComponent<RectTransform>();
            panel.SetParent(_root.transform, false);
            Fit(panel, 640, 310, true);
            SetArea(Heading(panel, "Speaker", speaker, 26).rectTransform, 0, .78f, 1, .96f, 28);
            SetArea(Heading(panel, "Greeting", greeting, 17).rectTransform, 0, .46f, 1, .78f, 28);
            var leave = Option(panel, "Close", LocalizationService.Text("Até logo", "Farewell"), .07f, close);
            var first = choice == null ? leave : Option(panel, choice.ChoiceId,
                choice.Label + "  ·  " + choice.Description, .27f, () => select(choice.ChoiceId));
            first.Select();
        }

        private static Button Option(Transform panel, string id, string label, float bottom, Action click)
        {
            var go = new GameObject(id, typeof(RectTransform), typeof(Image), typeof(Button));
            go.transform.SetParent(panel, false);
            SetArea((RectTransform)go.transform, 0, bottom, 1, bottom + .17f, 24);
            var button = go.GetComponent<Button>();
            button.targetGraphic = go.GetComponent<Image>();
            Heading(go.transform, "Label", label, 16);
            ButtonStyle(button);
            button.onClick.AddListener(() => click());
            return button;
        }

        public void Dispose()
        {
            if (_root == null) return;
            _root.SetActive(false);
            UnityEngine.Object.Destroy(_root);
            if (_previousFocus != null && _previousFocus.activeInHierarchy)
                EventSystem.current?.SetSelectedGameObject(_previousFocus);
        }
    }
}
