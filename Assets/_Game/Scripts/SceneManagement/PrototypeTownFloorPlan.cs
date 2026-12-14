using System;
using System.Linq;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Interaction;
using CindarsHope.Localization;
using CindarsHope.UI;
using UnityEngine;

namespace CindarsHope.SceneManagement
{
    public sealed class PrototypeTownFloorPlan : MonoBehaviour,IInteractable
    {
        [Serializable] public class Room
        {
            public string id,pt,en;
            public Rect area;
            public bool locked,hasWaypoint;
            public Vector2 waypoint;
        }
        [SerializeField] private string _pt,_en,_residentsPt,_residentsEn;
        [SerializeField] private Rect _floor;
        [SerializeField] private Room[] _rooms;
        [SerializeField] private PrototypeTownInteriorExit _exit;
        private GameObject _player;
        private IModalRuntime _modal;
        private Vector2 _scroll;
        private static string T(string pt,string en)=>LocalizationService.Text(pt,en);
        public string InteractionPrompt=>T("Planta da construção","Building floor plan");
        public bool CanInteract(GameObject player)=>player!=null && _player==null;
        public void Configure(string pt,string en,string residentsPt,string residentsEn,Rect floor,Room[] rooms,PrototypeTownInteriorExit exit)
        {_pt=pt;_en=en;_residentsPt=residentsPt;_residentsEn=residentsEn;_floor=floor;_rooms=rooms;_exit=exit;}
        private void OnEnable()=>GameEventBus.Subscribe<ModalCloseRequestedEvent>(OnClose);
        private void OnDisable(){GameEventBus.Unsubscribe<ModalCloseRequestedEvent>(OnClose);Close();}
        private void OnClose(ModalCloseRequestedEvent e){if(e.Targets(ModalType.TownFloorPlan))Close();}
        public void Interact(GameObject player)
        {
            _modal=GameBootstrap.Instance?.ModalManager;
            if(_modal!=null && _modal.PushModal(ModalType.TownFloorPlan)){_player=player;_scroll=Vector2.zero;}
        }
        private void Close()
        {
            if(_modal==null)return;
            _modal.TryPopIfCurrent(ModalType.TownFloorPlan);
            _modal=null;_player=null;
        }
        private void OnGUI()
        {
            if(_player==null || _modal?.CurrentModal!=ModalType.TownFloorPlan)return;
            FieldDialog.Draw(T("Interior","Interior"),"INTERIOR",850,ref _scroll,DrawContents,Close,true);
        }
        private static void Fill(Rect a,Color color)=>GUI.DrawTexture(a,Texture2D.whiteTexture,ScaleMode.StretchToFill,true,0,color,0,0);
        private void DrawContents()
        {
            var local=(Vector2)transform.parent.InverseTransformPoint(_player.transform.position);
            var dot=new Vector2(Mathf.InverseLerp(_floor.xMin,_floor.xMax,local.x),1-Mathf.InverseLerp(_floor.yMin,_floor.yMax,local.y));
            float width=Mathf.Min(615,Screen.width-(Screen.width<=760?46:70));
            var canvas=GUILayoutUtility.GetRect(width,width*326f/610f,GUILayout.ExpandWidth(true));
            Fill(canvas,new Color32(40,41,35,255));
            var inset=new Rect(canvas.x+canvas.width*8/610,canvas.y+canvas.height*8/326,canvas.width*594/610,canvas.height*310/326);
            var style=new GUIStyle(GUI.skin.label){font=VaalaraType.Heading,fontSize=15,alignment=TextAnchor.MiddleCenter,clipping=TextClipping.Clip,wordWrap=false};
            style.normal.textColor=new Color32(255,242,210,255);
            foreach(var r in _rooms)
            {
                var a=new Rect(inset.x+r.area.x*inset.width+1,inset.y+r.area.y*inset.height+1,r.area.width*inset.width-2,r.area.height*inset.height-2);
                Fill(a,r.locked?new Color32(73,60,55,255):r.area.Contains(dot)?new Color32(73,100,78,255):new Color32(101,87,62,255));
                GUI.Label(new Rect(a.x+2,a.center.y-16,a.width-4,27),T(r.pt,r.en),style);
                if(r.locked){var small=new GUIStyle(style){font=VaalaraType.Body,fontSize=11};GUI.Label(new Rect(a.x,a.center.y+3,a.width,20),T("Reservado","Reserved"),small);}
            }
            GUI.DrawTexture(new Rect(inset.x+dot.x*inset.width-5,inset.y+dot.y*inset.height-5,10,10),Texture2D.whiteTexture,ScaleMode.StretchToFill,true,0,new Color32(248,213,124,255),0,5);
            FieldDialog.Note(T(_pt,_en));
            foreach(var r in _rooms)if(r.area.Contains(dot)){FieldDialog.Note(T(r.pt,r.en));break;}
            FieldDialog.Note(T(_residentsPt,_residentsEn));
            GUILayout.Space(8);
            foreach(var r in _rooms)
            {
                if(r.area.Contains(dot))continue;
                bool enabled=GUI.enabled;GUI.enabled=enabled && !r.locked && r.hasWaypoint;
                bool go=FieldDialog.DetailRow(T("Visitar · ","Visit · ")+T(r.pt,r.en),r.locked?T("Acesso reservado.","Access restricted."):T(_pt,_en));
                GUI.enabled=enabled;
                if(go && r.hasWaypoint)
                {
                    var world=transform.parent.TransformPoint(r.waypoint);
                    var body=_player.GetComponent<Rigidbody2D>();
                    var feet=_player.GetComponents<Collider2D>().FirstOrDefault(c=>!c.isTrigger);
                    if(body==null || feet==null)return;
                    var center=world+(feet.bounds.center-_player.transform.position);
                    var obstacles=new Collider2D[24];
                    var count=Physics2D.OverlapBox(center,feet.bounds.size,0,new ContactFilter2D{useTriggers=false},obstacles);
                    if(count==obstacles.Length || obstacles.Take(count).Any(o=>o.attachedRigidbody!=body))
                    {
                        GameEventBus.Publish(new PlayerActionFeedbackEvent(T("A passagem está ocupada.","The passage is occupied.")));return;
                    }
                    _player.transform.position=world;body.position=world;
                    Physics2D.SyncTransforms();GameEventBus.Publish(new CameraSnapRequestedEvent());
                    Close();return;
                }
            }
            if(FieldDialog.DetailRow(T("Voltar para a rua","Return to the street"),T(_pt,_en)))
            {var actor=_player;Close();_exit.Interact(actor);}
        }
    }
}
