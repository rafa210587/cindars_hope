using System;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core;
using CindarsHope.Foundation;
using CindarsHope.NPC;
using CindarsHope.NPC.Schedule;
using CindarsHope.World;
using CindarsHope.World.Scenes;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace CindarsHope.SceneManagement
{
    public sealed class PrototypeTownVisits : MonoBehaviour
    {
        [Serializable] public class Entrance
        {
            public string house,entry,exit;
            public HouseDoorInteractable door;
            public Transform threshold;
            public SpriteRenderer face;
            public Sprite[] poses;
        }
        [Serializable] public class Resident
        {
            public string npc,house,work,home;
            public bool outdoorWork;
            public NpcInteriorPresentationAdapter adapter;
        }
        [SerializeField] private TownInteriorVisitController _controller;
        [SerializeField] private Collider2D _body;
        [SerializeField] private Transform _spawn;
        [SerializeField] private Camera.CameraFollow2D _camera;
        [SerializeField] private Entrance[] _doors;
        [SerializeField] private Resident[] _residents;
        private BoxCollider2D _feet;
        private Vector2 _indoorSize,_indoorOffset;
        public Collider2D Body=>_body;
        public Transform DefaultSpawn=>_spawn;

        public void Configure(TownInteriorVisitController controller,Collider2D body,Transform spawn,Entrance[] doors,Resident[] residents,Camera.CameraFollow2D camera)
        {_controller=controller;_body=body;_spawn=spawn;_doors=doors;_residents=residents;_camera=camera;}

        public TownInteriorVisitController Activate()
        {
            if(_feet==null && _body is BoxCollider2D feet)
            {
                _feet=feet;
                _indoorSize=feet.size;_indoorOffset=feet.offset;
            }
            UseStreetFootprint(!_controller.CaptureCommitted().IsInside);
            _camera?.UsePrototypeHouseFrames();
            var portalRoot=System.Array.Find(gameObject.scene.GetRootGameObjects(),r=>r.name=="Portals");
            if(portalRoot!=null && _camera!=null)
            {
                foreach(var portal in portalRoot.GetComponentsInChildren<ScenePortal>())
                {
                    if(portal.TargetSceneName!=SceneNames.Farm)continue;
                    var mark=portal.GetComponent<PrototypeTownRoadMark>()??portal.gameObject.AddComponent<PrototypeTownRoadMark>();
                    mark.Configure(_body.transform,_camera.GetComponent<UnityEngine.Camera>());
                }
            }
            _controller.enabled=true;
            foreach(var gate in _doors)
            {
                foreach(var oldRoom in gate.door.transform.parent.GetComponentsInChildren<RoofRevealController>(true))
                    oldRoom.UseSeparateInterior();
                if(gate.face!=null && gate.poses?.Length>1)gate.door.ConfigurePresentation(gate.face,gate.poses);
                gate.door.BindVisit(()=>Visit(gate));
                var sensor=gate.threshold.gameObject.GetComponent<TownInteriorThreshold>()??gate.threshold.gameObject.AddComponent<TownInteriorThreshold>();
                sensor.Configure(gate.house,gate.entry,gate.exit,gate.door,false,Vector2.up);
                gate.threshold.gameObject.SetActive(true);
            }
            return _controller;
        }
        public string LastAdmission { get; private set; }
        private bool Visit(Entrance gate)
        {
            var request=new TownInteriorVisitRequest(Guid.NewGuid().ToString("N"),gate.house,gate.entry,gate.exit,false);
            var result=SceneTransitionRouter.Execute(new SceneTransitionRequest(gameObject.scene.name,request,gate.house));
            LastAdmission=result.ToString();
            return result.Succeeded;
        }
        private void UseStreetFootprint(bool street)
        {
            if(_feet==null)return;
            // Mundo.collision samples the sole about the actor's ground point, in original 1536x1024 space.
            var scale=_feet.transform.lossyScale;
            var streetSize=new Vector2(16f*160/(1536*1.75f*Mathf.Abs(scale.x)),
                8f*106.624f/(1024*1.75f*Mathf.Abs(scale.y)));
            _feet.size=street?streetSize:_indoorSize;
            _feet.offset=street?Vector2.zero:_indoorOffset;
            Physics2D.SyncTransforms();
        }
        private void OnContext(TownInteriorContextChangedEvent e)=>UseStreetFootprint(!e.IsInside);
        private void OnEnable()
        {
            GameEventBus.Subscribe<TownCounterUsedEvent>(OpenCounter);
            GameEventBus.Subscribe<TownInteriorContextChangedEvent>(OnContext);
        }
        private void OnDisable()
        {
            GameEventBus.Unsubscribe<TownCounterUsedEvent>(OpenCounter);
            GameEventBus.Unsubscribe<TownInteriorContextChangedEvent>(OnContext);
            UseStreetFootprint(false);
        }
        private void OpenCounter(TownCounterUsedEvent e)
        {
            foreach(var r in _residents)
            {
                if(r.npc!=e.NpcId || !r.adapter.IsPresented)continue;
                var merchant=r.adapter.GetComponent<NpcShopController>();
                if(merchant!=null)merchant.Interact(_body.gameObject);
                return;
            }
        }
        public void BindResidents()
        {
            foreach(var r in _residents)
            {
                r.adapter.BindPilot(r.npc,r.house,r.work,r.home,(house,anchor)=>
                    _controller.TryGetPresentedInterior(house,out var room)&&room.TryGetNpcAnchor(r.npc,anchor,out var target)?target:null,!r.outdoorWork);
                var shop=r.adapter.GetComponent<NpcShopController>();
                if(shop!=null)NpcScheduleService.Instance?.RegisterShopController(shop);
            }
            var schedule=NpcScheduleService.Instance;
            if(schedule!=null){schedule.SetClock(GameBootstrap.Instance?.GameTimeManager);schedule.RefreshSchedulesAfterInteriorBinding();}
        }
    }
}
