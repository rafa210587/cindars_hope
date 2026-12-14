using CindarsHope.Foundation;
using System.Linq;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Localization;
using CindarsHope.Quests.Runtime;
using CindarsHope.UI.Modal;
using UnityEngine;

namespace CindarsHope.UI.Quests.Runtime
{
    public class QuestLogPanelController : MonoBehaviour
    {
        public static QuestLogPanelController Instance { get; private set; }
        public bool IsOpen { get; private set; }
        public string SelectedQuestId { get; private set; }

        private QuestJournalView _view;
        private bool _archive;

        public static QuestLogPanelController Install(Transform owner)
        {
            if (Instance != null) return Instance;
            var go = new GameObject("QuestLogPanelController");
            if (owner != null) go.transform.SetParent(owner,false);
            else DontDestroyOnLoad(go);
            var panel=go.AddComponent<QuestLogPanelController>();
            go.AddComponent<QuestLogRuntimeBinder>();
            return panel;
        }

        private void Awake()
        {
            if (Instance!=null && Instance!=this) { Destroy(gameObject);return; }
            Instance=this;
        }

        private void OnEnable()
        {
            GameEventBus.Subscribe<QuestAcceptedEvent>(Changed);
            GameEventBus.Subscribe<QuestObjectiveProgressedEvent>(Changed);
            GameEventBus.Subscribe<QuestCompletedEvent>(Changed);
            GameEventBus.Subscribe<QuestReadyToCompleteEvent>(Changed);
            GameEventBus.Subscribe<QuestTrackingChangedEvent>(Changed);
            LocalizationService.LanguageChanged+=Refresh;
        }

        private void OnDisable()
        {
            GameEventBus.Unsubscribe<QuestAcceptedEvent>(Changed);
            GameEventBus.Unsubscribe<QuestObjectiveProgressedEvent>(Changed);
            GameEventBus.Unsubscribe<QuestCompletedEvent>(Changed);
            GameEventBus.Unsubscribe<QuestReadyToCompleteEvent>(Changed);
            GameEventBus.Unsubscribe<QuestTrackingChangedEvent>(Changed);
            LocalizationService.LanguageChanged-=Refresh;
            if(IsOpen) Close();
        }

        private void OnDestroy()
        {
            _view?.Dispose();
            if(Instance==this) Instance=null;
        }

        private void Changed<T>(T evt) => Refresh();

        public void Open()
        {
            if(IsOpen) return;
            var manager=GameBootstrap.Instance?.ModalManager;
            if(manager!=null && !manager.PushModal(ModalType.QuestLog)) return;
            IsOpen=true;
            _view ??= new QuestJournalView(transform,SelectQuest,ChooseArchive,ToggleTracking,Close);
            _view.Show();
            Refresh();
        }

        public void Close()
        {
            if(!IsOpen) return;
            IsOpen=false;
            _view?.Hide();
            GameBootstrap.Instance?.ModalManager?.TryPopModal(ModalType.QuestLog,out _);
        }

        private void SelectQuest(string id)
        {
            SelectedQuestId=id;
            Refresh();
        }

        private void ChooseArchive(bool completed)
        {
            if(_archive==completed) return;
            _archive=completed;
            SelectedQuestId=null;
            _view.ResetList();
            Refresh();
        }

        private void ToggleTracking()
        {
            var service=QuestRuntimeBootstrap.QuestService;
            if(SelectedQuestId==null || service==null || !service.CanTrackQuest(SelectedQuestId)) return;
            string id=service.GetTrackedQuest()?.QuestId==SelectedQuestId ? null : SelectedQuestId;
            GameEventBus.Publish(new QuestTrackingRequestedEvent(id));
        }

        private static readonly string[] CivicQuests={QuestRuntimeIds.SupplyQuestId,QuestRuntimeIds.ToolsQuestId,QuestRuntimeIds.CaveQuestId};

        private void Refresh()
        {
            if(!IsOpen || _view==null) return;
            var service=QuestRuntimeBootstrap.QuestService;
            var registry=QuestRuntimeBootstrap.QuestRegistry;
            var active=service?.GetActiveQuests().Where(r=>QuestJournalText.Visible(registry,r)).ToList();
            var complete=service?.GetCompletedQuests().Where(r=>QuestJournalText.Visible(registry,r)).ToList();
            if(active!=null)foreach(string id in CivicQuests)
            {
                if(!service.HasQuestState(id) && registry.TryGetQuest(id,out _))
                    active.Add(QuestJournalText.Offer(registry,id,service.ArePrerequisitesComplete(id)));
            }
            var entries=_archive ? complete : active;
            var selected=entries?.FirstOrDefault(r=>r.QuestId==SelectedQuestId)
                         ?? entries?.FirstOrDefault(r=>r.Tracked) ?? entries?.FirstOrDefault();
            SelectedQuestId=selected?.QuestId;
            _view.Render(registry,entries,selected,_archive,active?.Count??0,complete?.Count??0,
                selected!=null && service.CanTrackQuest(selected.QuestId),
                selected?.State==(int)CindarsHope.Quests.QuestStateStatus.Available ? ()=>service.AcceptQuest(selected.QuestId) : null,
                selected!=null && !_archive && CivicQuests.Contains(selected.QuestId) && service.HasQuestState(selected.QuestId)
                    ? ()=>GameEventBus.Publish(new QuestGiverInteractedEvent(registry.GetGiverId(selected.QuestId),selected.QuestId,QuestGiverInteractionMode.TurnIn)) : null,
                selected!=null && service.CanTurnIn(selected.QuestId));
        }

        private void Update()
        {
            if(!IsOpen) return;
            if(Input.GetKeyDown(KeyCode.Escape)) { Close();return; }
            if(_view.LayoutChanged()) Refresh();
        }
    }
}
