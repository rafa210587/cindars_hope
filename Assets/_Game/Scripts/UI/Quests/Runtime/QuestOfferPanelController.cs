using System.Linq;
using CindarsHope.Localization;
using CindarsHope.Quests.Save;
using CindarsHope.UI.Runtime.Screens;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Quests;
using CindarsHope.Quests.Rewards;
using CindarsHope.Quests.Runtime;
using CindarsHope.UI.Modal;
using UnityEngine;

namespace CindarsHope.UI.Quests.Runtime
{
    /// <summary>Shows a quest giver’s available entry in the playable journal.</summary>
    public class QuestOfferPanelController : MonoBehaviour
    {
        /// <summary>Static instance to avoid FindObjectOfType at runtime.</summary>
        public static QuestOfferPanelController Instance { get; private set; }

        public static QuestOfferPanelController Install(Transform owner)
        {
            if (Instance != null)
            {
                return Instance;
            }

            var go = new GameObject("QuestOfferPanelController");
            if (owner != null) go.transform.SetParent(owner, false);
            else DontDestroyOnLoad(go);
            return go.AddComponent<QuestOfferPanelController>();
        }

        private bool _isOpen;
        private string _pendingQuestId;

        private QuestJournalView _view;
        private string _selected;
        private bool _archive;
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
            _view?.Dispose();
            if (Instance == this) Instance = null;
        }

        private void OnEnable()
        {
            GameEventBus.Subscribe<QuestGiverInteractedEvent>(OnQuestGiverInteracted);
        }

        private void OnDisable()
        {
            GameEventBus.Unsubscribe<QuestGiverInteractedEvent>(OnQuestGiverInteracted);
            if(_isOpen)DeclineQuest();
        }

        private void OnQuestGiverInteracted(QuestGiverInteractedEvent evt)
        {
            _pendingQuestId = evt.QuestId;

            if (evt.Mode == QuestGiverInteractionMode.Offer)
            {
                var modals=GameBootstrap.Instance?.ModalManager;
                if(modals!=null&&!modals.PushModal(ModalType.QuestOffer))return;
                _isOpen = true;
                _selected=evt.QuestId;_archive=false;
                _view??=new QuestJournalView(transform,id=>{_selected=id;Refresh();},archive=>{_archive=archive;_selected=archive?null:_pendingQuestId;Refresh();},()=>{},DeclineQuest);
                _view.Show();Refresh();
            }
            else if (evt.Mode == QuestGiverInteractionMode.TurnIn)
            {
                HandleTurnIn(evt.QuestId);
            }
            else
            {
                Debug.Log($"[QuestOfferPanelController] NPC '{evt.NpcId}' has no quest available.");
            }
        }

        private void Refresh()
        {
            var registry=QuestRuntimeBootstrap.QuestRegistry;
            var service=QuestRuntimeBootstrap.QuestService;
            if(registry==null || service==null)return;
            var entries=service.GetActiveQuests().Where(r=>QuestJournalText.Visible(registry,r)).ToList();
            var archive=service.GetCompletedQuests().Where(r=>QuestJournalText.Visible(registry,r)).ToList();
            if(CanAccept(service,_pendingQuestId) && !entries.Any(r=>r.QuestId==_pendingQuestId)&& registry.TryGetQuest(_pendingQuestId,out _))
                entries.Add(QuestJournalText.Offer(registry,_pendingQuestId,true));
            foreach(var def in registry.GetAllQuests())
            {
                if(def.IsHidden || def.PrerequisiteQuestIds==null || !def.PrerequisiteQuestIds.Contains(_pendingQuestId) ||
                    entries.Any(r=>r.QuestId==def.QuestId) || service.HasQuestState(def.QuestId))continue;
                entries.Add(QuestJournalText.Offer(registry,def.QuestId,service.ArePrerequisitesComplete(def.QuestId)));
            }
            var shown=_archive?archive:entries;
            var selected=shown.FirstOrDefault(e=>e.QuestId==_selected)??shown.FirstOrDefault();
            _selected=selected?.QuestId;
            bool available=selected!=null && selected.QuestId==_pendingQuestId && selected.State==(int)QuestStateStatus.Available && service.ArePrerequisitesComplete(_pendingQuestId);
            _view.Render(registry,shown,selected,_archive,entries.Count,archive.Count,false,available?AcceptQuest:null);

        }

        private void HandleTurnIn(string questId)
        {
            var service = QuestRuntimeBootstrap.QuestService;
            if (service == null)
            {
                Debug.LogWarning("[QuestOfferPanelController] QuestService null — cannot turn in.");
                return;
            }

            var result = service.TurnIn(questId);
            if (result.Succeeded && !result.WasAlreadyCompleted)
                Debug.Log($"[QuestOfferPanelController] Turn-in SUCCESS: {questId} +{result.GoldGiven}g");
            else if (result.WasAlreadyCompleted)
                Debug.Log($"[QuestOfferPanelController] Quest already completed: {questId}");
            else
                Debug.LogWarning($"[QuestOfferPanelController] Turn-in FAILED: {result.FailureReason}");
        }

        private static bool CanAccept(QuestService service,string id)
        {
            var record=service.GetQuestState(id);
            return service.ArePrerequisitesComplete(id) && (record==null || (QuestStateStatus)record.State is
                QuestStateStatus.Unknown or QuestStateStatus.Available or QuestStateStatus.Discovered or QuestStateStatus.Blocked);
        }

        private void AcceptQuest()
        {
            if (string.IsNullOrEmpty(_pendingQuestId)) return;

            var service = QuestRuntimeBootstrap.QuestService;
            if (service == null)
            {
                Debug.LogWarning("[QuestOfferPanelController] QuestService null — cannot accept.");
                return;
            }

            if(!CanAccept(service,_pendingQuestId)) {Refresh();return;}
            bool accepted = service.AcceptQuest(_pendingQuestId);
            if (accepted)
                Debug.Log($"[QuestOfferPanelController] Quest accepted: {_pendingQuestId}");

            GameBootstrap.Instance?.ModalManager?.TryPopModal(ModalType.QuestOffer, out _);
            _isOpen = false;
            _view?.Hide();
        }

        private void DeclineQuest()
        {
            GameBootstrap.Instance?.ModalManager?.TryPopModal(ModalType.QuestOffer, out _);
            _isOpen = false;
            _view?.Hide();
        }

        private void Update()
        {
            if(_isOpen&&Input.GetKeyDown(KeyCode.Escape))DeclineQuest();
            else if(_isOpen&&_view.LayoutChanged())Refresh();
        }
    }
}
