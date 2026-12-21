using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Localization;
using CindarsHope.Player;
using CindarsHope.Quests.Runtime;
using CindarsHope.Save;
using CindarsHope.UI.Map;
using CindarsHope.UI.Quests.Runtime;
using UnityEngine;
using UnityEngine.SceneManagement;
using System.Linq;
using CindarsHope.Interaction;
using CindarsHope.SceneManagement;
using CindarsHope.Cave;
using CindarsHope.Cave.Runtime;

namespace CindarsHope.UI.Runtime
{
    public sealed class VaalaraMapPanel : MonoBehaviour
    {
        public static VaalaraMapPanel Instance { get; private set; }
        public bool IsOpen { get; private set; }
        internal string ViewedScene { get; private set; }
        internal int ViewedFloor { get; private set; }
        internal string QuestTitle { get; private set; }
        internal string NextObjective { get; private set; }
        internal MapLocation Objective { get; private set; }
        internal Vector2 PlayerPosition { get; private set; }
        internal Vector2? Selected { get; private set; }
        internal bool Placing { get; private set; }
        internal readonly VaalaraMapChart Chart = new VaalaraMapChart();
        internal bool IsLocal => ViewedScene == Chart.SceneId && ViewedFloor == Chart.Floor;
        internal Rect ViewedBounds => IsLocal ? Chart.Bounds : VaalaraMapProjection.BoundsFor(ViewedScene);
        private VaalaraMapView _view;
        internal System.Collections.Generic.List<AtlasWalkDestination> WalkDestinations {get;private set;}
        internal void StartWalking(AtlasWalkDestination choice)
        {
            var actor=PlayerController.ActiveInstance;
            if(actor==null || !choice.Available)return;
            var bounds=Chart.Bounds;
            Close();
            if(!choice.Begin(actor,bounds))
                GameEventBus.Publish(new PlayerActionFeedbackEvent(LocalizationService.Text("Não há passagem até esse destino.","No path to this destination.")));
        }

        public static void Install(Transform owner)
        {
            if (Instance != null) return;
            var host = new GameObject("VaalaraMapPanel");
            if (owner != null) host.transform.SetParent(owner,false);
            else DontDestroyOnLoad(host);
            host.AddComponent<VaalaraMapPanel>();
        }

        private void Awake() => Instance=this;
        private void OnEnable()
        {
            GameEventBus.Subscribe<NewGameStartedEvent>(NewGame);
            GameEventBus.Subscribe<QuestTrackingChangedEvent>(QuestChanged);
            GameEventBus.Subscribe<QuestObjectiveProgressedEvent>(QuestChanged);
            GameEventBus.Subscribe<QuestReadyToCompleteEvent>(QuestChanged);
            GameEventBus.Subscribe<QuestCompletedEvent>(QuestChanged);
            LocalizationService.LanguageChanged += RefreshQuest;
            SceneManager.activeSceneChanged += SceneChanged;
        }
        private void OnDisable()
        {
            GameEventBus.Unsubscribe<NewGameStartedEvent>(NewGame);
            GameEventBus.Unsubscribe<QuestTrackingChangedEvent>(QuestChanged);
            GameEventBus.Unsubscribe<QuestObjectiveProgressedEvent>(QuestChanged);
            GameEventBus.Unsubscribe<QuestReadyToCompleteEvent>(QuestChanged);
            GameEventBus.Unsubscribe<QuestCompletedEvent>(QuestChanged);
            LocalizationService.LanguageChanged -= RefreshQuest;
            SceneManager.activeSceneChanged -= SceneChanged;
            Close();
        }
        private void OnDestroy() { _view?.Dispose(); if (Instance==this) Instance=null; }
        private void NewGame(NewGameStartedEvent evt) { Close(); VaalaraMapWaypoint.Clear(); }
        private void SceneChanged(Scene before,Scene after) => Close();
        private void QuestChanged<T>(T evt) => RefreshQuest();

        public void Open()
        {
            var player = PlayerController.ActiveInstance;
            var manager=GameBootstrap.Instance?.ModalManager;
            if (IsOpen || player==null || manager==null || manager.HasActiveModal || !manager.PushModal(ModalType.WorldMap)) return;
            IsOpen=true;
            PlayerPosition=player.transform.position;
            Chart.Capture(SceneManager.GetActiveScene(),PlayerPosition);
            ViewedScene=Chart.SceneId; ViewedFloor=Chart.Floor;
            Selected=null; Placing=false;
            _view ??= new VaalaraMapView(this);
            _view.Show();
            RefreshQuest();
        }

        public void Close()
        {
            if (!IsOpen) return;
            IsOpen=false;
            _view.Hide();
            Chart.Release();
            GameBootstrap.Instance?.ModalManager?.TryPopModal(ModalType.WorldMap,out _);
        }

        private void RefreshQuest()
        {
            if (!IsOpen) return;
            var record=QuestRuntimeBootstrap.QuestService?.GetTrackedQuest();
            var registry=QuestRuntimeBootstrap.QuestRegistry;
            QuestTitle=record==null ? null : QuestJournalText.Title(registry,record);
            NextObjective=record==null ? null : QuestJournalText.NextObjective(registry,record);
            if(record!=null)
            {
                var step=QuestJournalText.Objectives(record).FirstOrDefault(o=>!o.IsCompleted);
                var definition=step==null?null:registry.GetObjectives(record.QuestId).FirstOrDefault(o=>o.ObjectiveId==step.ObjectiveId);
                if(definition?.ObjectiveType==CindarsHope.Quests.QuestObjectiveType.CollectItem)
                    NextObjective=QuestJournalText.Target(definition.TargetId)+" · "+step.CurrentProgress+"/"+step.RequiredProgress;
            }
            Objective=record==null ? null : VaalaraMapProjection.ResolveTracked();
            WalkDestinations=AtlasWalkDestination.For(SceneManager.GetActiveScene(),PlayerPosition);
            _view.Render();
        }

        internal void Browse(string scene, int floor = 0)
        {
            ViewedScene=scene; ViewedFloor=floor; Selected=null; Placing=false;
            _view.Render();
        }
        internal bool InTownHouse=>SceneManager.GetSceneByName("TownInteriorScene").isLoaded;
        internal void Travel(bool cave)
        {
            var actor=PlayerController.ActiveInstance;
            if(actor==null)return;
            var scene=SceneManager.GetActiveScene();
            var inside=SceneManager.GetSceneByName("TownInteriorScene");
            IInteractable route;
            if(inside.isLoaded)route=inside.GetRootGameObjects().SelectMany(r=>r.GetComponentsInChildren<PrototypeTownInteriorExit>()).FirstOrDefault();
            else if(cave)route=scene.GetRootGameObjects().SelectMany(r=>r.GetComponentsInChildren<CaveEntranceInteractable>()).FirstOrDefault();
            else if(scene.name==SceneNames.CaveRuntime)route=scene.GetRootGameObjects().SelectMany(r=>r.GetComponentsInChildren<CaveExitPortal>()).FirstOrDefault(p=>p.name.IndexOf("back",System.StringComparison.OrdinalIgnoreCase)>=0);
            else
            {
                string destination=scene.name==SceneNames.Farm?SceneNames.Town:SceneNames.Farm;
                route=scene.GetRootGameObjects().SelectMany(r=>r.GetComponentsInChildren<ScenePortal>()).FirstOrDefault(p=>p.TargetSceneName==destination);
            }
            if(route==null || !route.CanInteract(actor.gameObject))return;
            Close();route.Interact(actor.gameObject);
        }
        internal void FocusPlayer() => Browse(Chart.SceneId,Chart.Floor);
        internal void FocusObjective()
        {
            if (Objective!=null && !string.IsNullOrEmpty(Objective.SceneName))
                Browse(Objective.SceneName,Objective.SceneName==Chart.SceneId?Chart.Floor:0);
        }
        internal void FocusDestination()
        {
            var waypoint=VaalaraMapWaypoint.Current;
            if (waypoint!=null) Browse(waypoint.SceneName,waypoint.CaveFloor);
        }
        internal void ToggleMark()
        {
            if (ViewedBounds.width<=0) return;
            Placing=!Placing;
            Selected=null;
            _view.Render();
        }
        internal void PlaceDestination(Vector2 uv)
        {
            if (!Placing || ViewedBounds.width<=0) return;
            var point=Rect.NormalizedToPoint(ViewedBounds,uv);
            if (VaalaraMapWaypoint.Set(ViewedScene,point,ViewedFloor)) Placing=false;
            Selected=null;
            _view.Render();
        }
        internal void InspectLandmark(Vector2 position)
        {
            if(ViewedBounds.width<=0)return;
            var uv=Rect.PointToNormalized(ViewedBounds,position);
            if(Placing){PlaceDestination(uv);return;}
            Selected=uv;_view.Render();
        }
        private void MoveCursor(Vector2 delta)
        {
            var position=Selected??(IsLocal?Rect.PointToNormalized(ViewedBounds,PlayerPosition):new Vector2(.5f,.5f));
            Selected=new Vector2(Mathf.Clamp01(position.x+delta.x),Mathf.Clamp01(position.y+delta.y));
            _view.Render();
        }
        internal void Clear()
        {
            VaalaraMapWaypoint.Clear(); Selected=null; Placing=false;
            _view.Render();
        }
        private void Update()
        {
            var keys = PlayerController.ActiveInstance?.KeyReader ?? Player.InputRouting.UnityLegacyPlayerKeyReader.Instance;
            if (keys.GetKeyDown(KeyCode.M) && !Input.GetKey(KeyCode.LeftShift) && !Input.GetKey(KeyCode.RightShift))
            { if (IsOpen) Close(); else Open(); }
            else if (IsOpen && Input.GetKeyDown(KeyCode.Escape)) Close();
            else if (IsOpen && Placing && Input.GetKeyDown(KeyCode.LeftArrow)) MoveCursor(Vector2.left*.05f);
            else if (IsOpen && Placing && Input.GetKeyDown(KeyCode.RightArrow)) MoveCursor(Vector2.right*.05f);
            else if (IsOpen && Placing && Input.GetKeyDown(KeyCode.DownArrow)) MoveCursor(Vector2.down*.05f);
            else if (IsOpen && Placing && Input.GetKeyDown(KeyCode.UpArrow)) MoveCursor(Vector2.up*.05f);
            else if (IsOpen && Placing && (Input.GetKeyDown(KeyCode.Return) || Input.GetKeyDown(KeyCode.Space)))
                PlaceDestination(Selected??(IsLocal?Rect.PointToNormalized(ViewedBounds,PlayerPosition):new Vector2(.5f,.5f)));
            else if (IsOpen && _view.SizeChanged) _view.Render();
        }
    }
}
