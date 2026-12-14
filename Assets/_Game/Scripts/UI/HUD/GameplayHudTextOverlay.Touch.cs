using CindarsHope.Core;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Gameplay.Input;
using CindarsHope.Localization;
using CindarsHope.Skills;
using CindarsHope.Skills.Runtime.Effects;
using UnityEngine;
using UnityEngine.SceneManagement;
using static CindarsHope.UI.Title.CampaignMenuGui;

namespace CindarsHope.UI.HUD
{
    public sealed partial class GameplayHudTextOverlay
    {
        private int _stickFinger = -1, _guardFinger = -1, _skillFinger = -1, _skillSlot = -1;
        private GUIStyle _touchLabel;
        private Vector2 _stickThumb;
        private GameplayFeedbackService _touchFeedback;
        private bool _touchPreview;
        private bool TouchDeckVisible => _touchPreview || Application.isMobilePlatform || UnityEngine.Input.touchSupported;
        private static bool InCave => SceneManager.GetActiveScene().name == SceneNames.CaveRuntime;
        private static string SlotId(int slot) => SkillTreeManager.Instance?.State?.GetActiveSlotSkillActionId(slot);
        private static bool HasSlots => !string.IsNullOrEmpty(SlotId(0)) || !string.IsNullOrEmpty(SlotId(1))
                                     || !string.IsNullOrEmpty(SlotId(2)) || !string.IsNullOrEmpty(SlotId(3));
        private static float ControlsHeight => InCave ? (HasSlots?147:100) : 91;
        private static float DeckHeight => ControlsHeight+29;

        private struct DeckLayout
        {
            internal Rect Deck, Stick;
            private float _actionLeft, _actionWidth;
            internal DeckLayout(float w, float h, float bottom)
            {
                Deck = new Rect(0,h-bottom-ControlsHeight,w,ControlsHeight);
                float safeLeft=Screen.safeArea.xMin*w/Screen.width;
                float safeRight=(Screen.width-Screen.safeArea.xMax)*w/Screen.width;
                float left=Mathf.Max(9,safeLeft),right=Mathf.Max(9,safeRight);
                Stick = new Rect(left,Deck.center.y-41,82,82);
                _actionWidth = Mathf.Min(345,w-left-right-90);
                _actionLeft = w-right-_actionWidth;
            }

            internal Rect Action(int i)
            {
                if(!InCave) return new Rect(_actionLeft+_actionWidth-98,Deck.center.y-22,98,44);
                float width=(_actionWidth-6)/3;
                return new Rect(_actionLeft+(i%3)*(width+3),Deck.y+4+(i/3)*47,width,44);
            }
            internal Rect Slot(int i)
            {
                float width=(_actionWidth-9)/4;
                return new Rect(_actionLeft+i*(width+3),Deck.y+98,width,44);
            }
        }

        private void ReadTouchDeck()
        {
            if(!TouchDeckVisible || Blocked || GameplayInputBlocker.IsBlocked || _expanded)
            {
                ClearTouchDeck();
                return;
            }
            for(int i=0;i<UnityEngine.Input.touchCount;i++)
            {
                var touch=UnityEngine.Input.GetTouch(i);
                RouteScreenTouch(touch.fingerId,touch.phase,touch.position);
            }
            TouchGameplayInput.FlushDeckPresses();
        }

        private void RouteScreenTouch(int finger,TouchPhase phase,Vector2 screenPosition)
        {
            if(Blocked || GameplayInputBlocker.IsBlocked || _expanded) return;
            const float scale=1f;
            var layout=new DeckLayout(Screen.width/scale,Screen.height/scale,54);
            var position=new Vector2(screenPosition.x,Screen.height-screenPosition.y)/scale;
            HandleTouch(layout,finger,phase,position);
        }

        private void HandleTouch(DeckLayout layout,int finger,TouchPhase phase,Vector2 pos)
        {
            if(phase==TouchPhase.Ended || phase==TouchPhase.Canceled)
            {
                if(finger==_stickFinger){_stickFinger=-1;_stickThumb=Vector2.zero;TouchGameplayInput.Direction=Vector2.zero;}
                if(finger==_guardFinger){_guardFinger=-1;TouchGameplayInput.GuardHeld=false;}
                if(finger==_skillFinger)
                {
                    var skills=ActiveSkillExecutionController.Instance;
                    if(phase==TouchPhase.Ended)skills?.ReleaseChargedSlot();
                    else skills?.CancelChargedSlot(_skillSlot);
                    _skillFinger=_skillSlot=-1;
                }
                return;
            }
            if(phase==TouchPhase.Began && _stickFinger<0 && (pos-layout.Stick.center).sqrMagnitude<=layout.Stick.width*layout.Stick.width*.25f) _stickFinger=finger;
            if(finger==_stickFinger)
            {
                var direction=pos-layout.Stick.center;
                _stickThumb=Vector2.ClampMagnitude(direction,layout.Stick.width*.28f);
                TouchGameplayInput.Direction=direction.sqrMagnitude<36 ? Vector2.zero : new Vector2(direction.x,-direction.y).normalized;
                return;
            }
            if(phase!=TouchPhase.Began) return;
            if(layout.Action(0).Contains(pos)) TouchGameplayInput.QueueDeckPress(TouchGameplayInput.Command.Interact);
            else if(InCave)
            {
                if(layout.Action(1).Contains(pos)) TouchGameplayInput.QueueDeckPress(TouchGameplayInput.Command.Attack);
                else if(layout.Action(2).Contains(pos)) TouchGameplayInput.QueueDeckPress(TouchGameplayInput.Command.Magic);
                else if(layout.Action(3).Contains(pos) && _guardFinger<0){_guardFinger=finger;TouchGameplayInput.GuardHeld=true;}
                else if(layout.Action(4).Contains(pos)) TouchGameplayInput.QueueDeckPress(TouchGameplayInput.Command.Dash);
                else if(layout.Action(5).Contains(pos)) GameEventBus.Publish(new SkillTreeOpenedEvent());
                else if(_skillFinger<0)
                {
                    for(int i=0;i<4;i++)
                    {
                        if(!layout.Slot(i).Contains(pos) || string.IsNullOrEmpty(SlotId(i))) continue;
                        var skills=ActiveSkillExecutionController.Instance;
                        if(skills==null || skills.IsChargingSkill) break;
                        skills.BeginChargedSlot(i);
                        if(skills.IsChargingSkill){_skillFinger=finger;_skillSlot=i;}
                        break;
                    }
                }
            }
        }

        private void ClearTouchDeck()
        {
            if(_skillFinger>=0) ActiveSkillExecutionController.Instance?.CancelChargedSlot(_skillSlot);
            _stickFinger=_guardFinger=_skillFinger=_skillSlot=-1;
            _stickThumb=Vector2.zero;
            TouchGameplayInput.Clear();
        }
        private void OnApplicationFocus(bool focused){if(!focused) ClearTouchDeck();}
        private void OnApplicationPause(bool paused){if(paused) ClearTouchDeck();}

        private void DrawTouchDeck(float w,float h,float bottom)
        {
            var layout=new DeckLayout(w,h,bottom);
            if(_touchFeedback==null && GameplayHudCanvasController.Instance!=null)
                _touchFeedback=GameplayHudCanvasController.Instance.GetComponent<GameplayFeedbackService>();
            string notice=_touchFeedback?.CurrentMessage?.Text;
            var status=new Rect(0,layout.Deck.y-29,w,29);
            Plate(status,string.IsNullOrEmpty(notice)?new Color32(23,37,30,255):new Color32(239,219,164,255));
            if(!string.IsNullOrEmpty(notice))
            {
                _touchLabel??=new GUIStyle{wordWrap=true,alignment=TextAnchor.MiddleCenter,clipping=TextClipping.Clip};
                _touchLabel.font=VaalaraType.Body;_touchLabel.fontSize=14;_touchLabel.normal.textColor=Forest;
                GUI.Label(status,LocalizationService.Display(notice),_touchLabel);
            }
            Plate(layout.Deck,Forest);
            Plate(new Rect(layout.Deck.x,layout.Deck.y,w,1),Rule);
            Round(layout.Stick,new Color32(130,133,104,255));
            var inside=layout.Stick;inside.xMin+=2;inside.yMin+=2;inside.xMax-=2;inside.yMax-=2;
            Round(inside,new Color32(38,55,43,255));
            var middle=layout.Stick.center;
            for(int ring=12;ring>0;ring--)
            {
                float r=ring*2.65f;
                Round(new Rect(middle.x-r,middle.y-r,2*r,2*r),Color.Lerp(new Color32(90,98,72,255),new Color32(50,66,54,255),ring/12f));
            }
            var center=layout.Stick.center+_stickThumb;
            Round(new Rect(center.x-17,center.y-15,34,34),new Color32(16,26,21,140));
            Round(new Rect(center.x-16,center.y-16,32,32),new Color32(208,183,134,255));
            Round(new Rect(center.x-14,center.y-14,28,28),new Color32(115,107,76,255));
            TouchButton(layout.Action(0),_hasPrompt ? LocalizationService.Display(_prompt) : T("Interagir","Interact"),false,14,true);
            if(!InCave)return;
            TouchButton(layout.Action(1),T("Atacar","Attack"));
            TouchButton(layout.Action(2),T("Magia","Magic"));
            TouchButton(layout.Action(3),T("Guarda","Guard"),TouchGameplayInput.GuardHeld);
            TouchButton(layout.Action(4),"Dash");
            TouchButton(layout.Action(5),T("Golpes","Moves"));
            if(!HasSlots)return;
            for(int i=0;i<4;i++)
            {
                string id=SlotId(i),name="—";
                var manager=SkillTreeManager.Instance;
                if(!string.IsNullOrEmpty(id))
                {
                    if(manager.NodeIndex.TryGetValue(id,out var node))name=LocalizationService.Display(node.DisplayName);
                    else if(manager.ActionIndex.TryGetValue(id,out var action))name=LocalizationService.Display(action.DisplayName);
                    else name=T("Habilidade ","Skill ")+(i+1);
                }
                TouchButton(layout.Slot(i),name,_skillSlot==i,12);
            }
        }

        private void TouchButton(Rect rect,string caption,bool held=false,int size=14,bool frame=false)
        {
            if(frame || held)
            {
                GUI.DrawTexture(rect,Texture2D.whiteTexture,ScaleMode.StretchToFill,true,0,held?Gold:Rule,0,4);
                var fill=new Rect(rect.x+1,rect.y+1,rect.width-2,rect.height-2);
                GUI.DrawTexture(fill,Texture2D.whiteTexture,ScaleMode.StretchToFill,true,0,held?Gold:Glass,0,3);
            }
            _touchLabel??=new GUIStyle{wordWrap=true,alignment=TextAnchor.MiddleCenter,clipping=TextClipping.Clip,padding=new RectOffset(3,3,0,0)};
            _touchLabel.font=VaalaraType.Body;_touchLabel.fontSize=size;_touchLabel.normal.textColor=held?Forest:Ink;
            GUI.Label(rect,caption,_touchLabel);
        }
        private static void Round(Rect rect,Color color) =>
            GUI.DrawTexture(rect,Texture2D.whiteTexture,ScaleMode.StretchToFill,true,0,color,0,rect.width/2);
    }
}
