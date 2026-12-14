using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Localization;
using UnityEngine;

namespace CindarsHope.SceneManagement
{
    public sealed class PrototypeTownRoadMark : MonoBehaviour
    {
        private Transform _player;
        private UnityEngine.Camera _camera;
        private GUIStyle _label;
        public void Configure(Transform player,UnityEngine.Camera camera){_player=player;_camera=camera;}
        private void OnGUI()
        {
            if(_player==null || _camera==null || GameBootstrap.Instance?.ModalManager?.HasActiveModal==true)return;
            if(Vector2.Distance(_player.position,transform.position)>4.25f)return;
            var screen=_camera.WorldToScreenPoint(transform.position);
            float px=_camera.pixelHeight/(2*_camera.orthographicSize)*(160f/1536)/1.75f;
            float x=screen.x,y=Screen.height-screen.y-8*px,scale=1.22f*px;
            var center=new Vector2(x,y-3*scale);
            var previous=GUI.matrix;
            GUIUtility.RotateAroundPivot(45,center);
            float side=6.2f*scale,inside=3.7f*scale;
            GUI.DrawTexture(new Rect(center.x-side*.5f,center.y-side*.5f,side,side),Texture2D.whiteTexture,ScaleMode.StretchToFill,true,0,new Color32(58,53,39,255),0,0);
            GUI.DrawTexture(new Rect(center.x-inside*.5f,center.y-inside*.5f,inside,inside),Texture2D.whiteTexture,ScaleMode.StretchToFill,true,0,new Color32(255,241,188,255),0,0);
            GUI.matrix=previous;
            if(_camera.pixelWidth<600 && _camera.pixelHeight>_camera.pixelWidth)return;
            _label??=new GUIStyle{font=VaalaraType.Body,fontStyle=FontStyle.Bold,alignment=TextAnchor.MiddleCenter};
            _label.fontSize=Mathf.RoundToInt(12*scale);_label.normal.textColor=new Color32(255,242,199,255);
            var name=new GUIContent(LocalizationService.Text("Estrada da fazenda","Farm road"));
            float width=_label.CalcSize(name).x+15*scale;
            var plate=new Rect(x-width*.5f,y-58*scale,width,19*scale);
            GUI.DrawTexture(plate,Texture2D.whiteTexture,ScaleMode.StretchToFill,true,0,new Color32(23,32,28,229),0,0);
            GUI.Label(plate,name,_label);
        }
    }
}
