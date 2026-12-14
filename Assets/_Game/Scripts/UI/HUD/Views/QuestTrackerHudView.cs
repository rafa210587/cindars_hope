using CindarsHope.Core;
using CindarsHope.Core.Events;
using CindarsHope.Localization;
using CindarsHope.Quests.Runtime;
using CindarsHope.UI.Quests.Runtime;
using UnityEngine;
using UnityEngine.UI;

namespace CindarsHope.UI.HUD.Views
{
    [DisallowMultipleComponent]
    public sealed class QuestTrackerHudView : MonoBehaviour
    {
        private RectTransform _card;
        private Text _title;
        private Text _nextObjective;
        private string _questId;
        private bool _modalOpen;

        public void Initialize(GameplayHudViewModel viewModel)
        {
            if (_card != null) return;
            var font = GameplayHudTextOverlay.ResolveBuiltinFont();
            var card = new GameObject("TrackedQuest", typeof(RectTransform), typeof(Image));
            _card = (RectTransform)card.transform;
            _card.SetParent(transform, false);
            _card.anchorMin = _card.anchorMax = _card.pivot = Vector2.one;

            _card.sizeDelta = new Vector2(385f, 100f);
            var background = card.GetComponent<Image>();
            background.color = new Color32(24, 39, 32, 236);
            background.raycastTarget = false;

            _title = CreateLabel("Title", font, 24, FontStyle.Bold, new Color32(247, 212, 144, 255));
            _nextObjective = CreateLabel("Objective", font, 21, FontStyle.Normal, new Color32(248, 238, 213, 255));
            Refresh();
        }

        private Text CreateLabel(string label, Font font, int size, FontStyle style, Color color)
        {
            var child = new GameObject(label, typeof(RectTransform), typeof(Text));
            var rect = (RectTransform)child.transform;
            rect.SetParent(_card, false);
            rect.anchorMin = new Vector2(0f, 1f);
            rect.anchorMax = rect.pivot = Vector2.one;
            rect.sizeDelta = new Vector2(-30f, 32f);
            rect.anchoredPosition = new Vector2(-15f, -10f);
            var text = child.GetComponent<Text>();
            text.font = font;
            text.fontSize = size;
            text.fontStyle = style;
            text.color = color;
            text.supportRichText = false;
            text.raycastTarget = false;
            return text;
        }

        private void OnEnable()
        {
            GameEventBus.Subscribe<QuestTrackingChangedEvent>(OnTrackingChanged);
            GameEventBus.Subscribe<QuestObjectiveProgressedEvent>(OnProgressed);
            GameEventBus.Subscribe<QuestReadyToCompleteEvent>(OnReady);
            LocalizationService.LanguageChanged += Refresh;
            Refresh();
        }

        private void OnDisable()
        {
            GameEventBus.Unsubscribe<QuestTrackingChangedEvent>(OnTrackingChanged);
            GameEventBus.Unsubscribe<QuestObjectiveProgressedEvent>(OnProgressed);
            GameEventBus.Unsubscribe<QuestReadyToCompleteEvent>(OnReady);
            LocalizationService.LanguageChanged -= Refresh;
        }

        private void OnTrackingChanged(QuestTrackingChangedEvent evt) => Refresh();

        private void OnProgressed(QuestObjectiveProgressedEvent evt)
        {
            if (evt.QuestId == _questId) Refresh();
        }

        private void OnReady(QuestReadyToCompleteEvent evt)
        {
            if (evt.QuestId == _questId) Refresh();
        }

        public void PositionBelowClock(float rightPixels,float topPixels,float canvasScale)
        {
            if(_card==null || canvasScale<=0)return;
            _card.anchoredPosition=new Vector2(-rightPixels,-topPixels)/canvasScale;
        }

        private void Refresh()
        {
            if (_card == null) return;
            var tracked = QuestRuntimeBootstrap.QuestService?.GetTrackedQuest();
            _questId = tracked?.QuestId;
            UpdateVisibility();
            if (tracked == null) return;
            var registry = QuestRuntimeBootstrap.QuestRegistry;
            _title.text = QuestJournalText.Title(registry, tracked);
            _nextObjective.text = QuestJournalText.NextObjective(registry, tracked);
            float titleHeight = Mathf.Ceil(_title.preferredHeight);
            float objectiveHeight = Mathf.Ceil(_nextObjective.preferredHeight);
            _title.rectTransform.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical, titleHeight);
            _nextObjective.rectTransform.anchoredPosition = new Vector2(-15f, -14f - titleHeight);
            _nextObjective.rectTransform.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical, objectiveHeight);
            _card.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical, 26f + titleHeight + objectiveHeight);
        }

        public void SetModalOpen(bool modalOpen)
        {
            if (_modalOpen == modalOpen) return;
            _modalOpen = modalOpen;
            UpdateVisibility();
        }

        private void UpdateVisibility()
        {
            if (_card != null) _card.gameObject.SetActive(!_modalOpen && _questId != null);
        }
    }
}
