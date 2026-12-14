using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.UI.Equipment;
using System.Collections.Generic;
using UnityEngine;
using static CindarsHope.UI.VaalaraPanelStyle;

namespace CindarsHope.UI
{
    public partial class InventoryPanelController
    {
        private bool _fromSheetSelector;
        private Vector2 _selectorScroll;
        internal static bool ReviewSheetChoice(EquipmentSlot target,int index,System.Action<bool,string> closed)
        {
            if(!OpenForEquipmentSelection(target,closed))return false;
            _instance.ReviewEquipment(index,target);
            if(_instance._mode!=PanelMode.EquipmentReview)return false;
            _instance._fromSheetSelector=true;
            _instance._selectorScroll=Vector2.zero;
            return true;
        }

        private bool _reviewChanged;
        private Vector2 _characterScroll=new Vector2(0,420);
        private int _characterPage;
        private Rect _firstCandidateButton;
        private const int CandidatesPerPage = 2;

        internal static void InspectCharacterCandidate(int index)
        {
            var bag=_instance;
            if(bag==null || !bag._isOpen || bag._mode!=PanelMode.EquipmentSelection || !bag.IsCompatibleSlot(index,bag._targetEquipmentSlot))return;
            int ordinal=0;
            for(int i=0;i<index;i++)if(bag.IsCompatibleSlot(i,bag._targetEquipmentSlot))ordinal++;
            bag._characterPage=ordinal/CandidatesPerPage;
            bag._selectedSlotIndex=index;
            bag.FocusComparison(index);
        }

        private void DrawCharacterPicker(float w, float h, Vector2 screenPoint)
        {
            bool review = _mode == PanelMode.EquipmentReview;
            var target = review ? _reviewTarget : _targetEquipmentSlot;
            if(Header(w,T("Personagem","Character")))
            {
                if (review) CancelEquipmentReview(); else CloseOrBack();
                return;
            }
            if(review && _fromSheetSelector){DrawSheetSwap(w,h);return;}
            Rect stage=CharacterPaperDoll.Stage;
            float detailsY=stage.yMax+(Narrow?151:221);
            var side=new Rect(stage.x,detailsY,stage.width,Narrow?337:374);
            float end=side.yMax+64;
            // Pinning a worn item brings its comparisons into the visible area, as on the web sheet.
            var port=new Rect(0,stage.y,w-8,h-stage.y-10);
            Matrix4x4 panelToScreen=GUI.matrix;
            _characterScroll=VaalaraChrome.BeginScroll(port,_characterScroll,new Rect(0,stage.y,w-29,end-stage.y));
            try
            {
            var picked=CharacterPaperDoll.Draw(_equipmentManager,_inventoryManager,target,!review);
            if(!review && picked!=EquipmentSlot.None && picked!=target)
            {
                _targetEquipmentSlot=target=picked;
                _characterPage=0;
                PinEquipped(target);
                _selectedSlotIndex=FindFirstCompatibleSlotIndex(target);
            }
            if(!Narrow)
            {
                var attributes=CharacterPaperDoll.Sidebar;
                int points=(CindarsHope.Core.Bootstrap.GameBootstrap.Instance?.PlayerProgressionManager as CindarsHope.Player.Progression.PlayerProgressionManager)?.UnspentAttributePoints??0;
                Fill(new Rect(attributes.x,attributes.y,attributes.width,58),Edge);
                Fill(new Rect(attributes.x+1,attributes.y+1,attributes.width-2,56),Deep);
                Text(new Rect(attributes.x+12,attributes.y,attributes.width-24,58),"▸  "+T("Distribuir atributos","Allocate attributes")+" · "+points+
                    (points==1?T(" ponto"," point"):T(" pontos"," points")),15,Amber,true);
                if(GUI.Button(new Rect(attributes.x,attributes.y,attributes.width,58),GUIContent.none,GUIStyle.none))
                {
                    CompleteEquipmentSelection(false,string.Empty);
                    Character.CharacterEquipmentPanelController.OpenAttributeChoices();return;
                }
            }
            float x = side.x, y = side.y, sw = side.width;
            Text(new Rect(x,y,sw,22), T("Comparar peças","Compare pieces"), 20, Amber, true);
            string current = review ? _previousInstance : _equipmentManager.GetEquippedItem(target);
            string pinnedName=string.IsNullOrEmpty(current)?T("Vazio","Empty"):ResolveDisplayName(ItemInstanceIdUtility.GetItemId(current));
            Text(new Rect(x,y+29,sw,25),T("Fixada · ","Pinned · ")+pinnedName+" · "+EquipmentLabel(target.ToString()),13,Muted);
            if(!review && Button(new Rect(side.xMax-87,y,87,26),T("Desafixar","Unpin"))){CloseOrBack();return;}
            int compatible = 0;
            if (!review)
            {

                for (int i=0;i<GetCapacity();i++) if (IsCompatibleSlot(i,target)) compatible++;
                int last = Mathf.Max(0,(compatible-1)/CandidatesPerPage);
                _characterPage = Mathf.Clamp(_characterPage,0,last);
                if (last > 0)
                {
                    if (Button(new Rect(side.xMax-72,y+28,33,26),"‹",_characterPage>0)) _characterPage--;
                    if (Button(new Rect(side.xMax-34,y+28,33,26),"›",_characterPage<last)) _characterPage++;
                }
                var mouse = global::UnityEngine.Input.mousePosition;
                var physical = new Vector2(mouse.x,Screen.height-mouse.y);
                bool moved = physical != _lastPhysicalPointer;
                _lastPhysicalPointer = physical;
                bool native = Event.current.isMouse;
                Vector2 pointer = (Vector2)panelToScreen.inverse.MultiplyPoint3x4(native ? screenPoint : physical) + _characterScroll;
                bool inspect = moved || (native && pointer != _lastGridPointer);
                if (inspect) _lastGridPointer = pointer;
                int ordinal = 0;
                for (int i=0;i<GetCapacity();i++)
                {
                    if (!IsCompatibleSlot(i,target)) continue;
                    int position = ordinal++;
                    if (position/CandidatesPerPage != _characterPage) continue;
                    int col = position % CandidatesPerPage;
                    float cw=(sw-5)/2;
                    var tile = new Rect(x + col*(cw+5),y+59,cw,48);
                    if (col==0) _firstCandidateButton=new Rect(panelToScreen.MultiplyPoint3x4(tile.position-_characterScroll),tile.size*panelToScreen.m00);
                    _inventoryManager.TryGetSlot(i,out var slot);
                    Fill(tile, _liveIndex==i ? Amber : Edge);
                    Fill(new Rect(tile.x+1,tile.y+1,tile.width-2,tile.height-2), _liveIndex==i ? Selection : Deep);
                    DrawIcon(new Rect(tile.x+5,tile.y+5,36,36),slot.ItemId);
                    Text(new Rect(tile.x+45,tile.y+2,cw-50,24),ResolveDisplayName(slot.ItemId),13,Ink,true);
                    Text(new Rect(tile.x+45,tile.y+26,cw-50,18),T("Mochila","Backpack"),12,Muted);
                    if ((inspect && tile.Contains(pointer)) || GUI.Button(tile,GUIContent.none,GUIStyle.none))
                    { _selectedSlotIndex=i; FocusComparison(i); }
                }
                if (compatible == 0)
                    Text(new Rect(x,y+60,sw,49),T("Nenhuma peça da mochila cabe neste espaço.","No item in your inventory fits this slot."),15,Muted);
            }

            if (!review && _liveIndex >= 0) FocusComparison(_liveIndex);
            var rows = review ? _preview : _liveRows;
            float top=y+(review?56:118);
            float halfCard=(sw-5)/2;
            DrawCharacterItem(new Rect(x,top,halfCard,47),current,T("Fixada · Equipada","Pinned · Equipped"));
            string other=review?_candidateInstance:null;
            if(!review && _liveIndex>=0 && _inventoryManager.TryGetSlot(_liveIndex,out var live))other=live.EffectiveItemInstanceId;
            DrawCharacterItem(new Rect(x+halfCard+5,top,halfCard,47),other,T("Em comparação · Mochila","Comparing · Backpack"));
            Text(new Rect(x,top+50,sw,21),_reviewChanged?T("O equipamento mudou. Confira novamente.","Equipment changed. Review again."):EquipmentLabel(target.ToString()),13,_reviewChanged?Alert:Muted);
            var changes=new Rect(x,top+75,sw,side.yMax-top-75);
            DrawCharacterChanges(changes,rows,review);
            float controlsX=Narrow?15:side.x, by=side.yMax+8, half=(side.width-6)/2;
            if (review)
            {
                if(Button(new Rect(controlsX,by,half,39),T("Cancelar","Cancel"),focus:!_confirmSwapFocused)) CancelEquipmentReview();
                if(Button(new Rect(controlsX+6+half,by,half,39),T("Confirmar","Confirm"),focus:_confirmSwapFocused)) ConfirmEquipmentReview();
            }
            else
            {
                if(Button(new Rect(controlsX,by,half,39),T("Retirar peça","Remove item"),!string.IsNullOrEmpty(current))) ReviewEquipment(-1,target);
                bool canReview = _liveIndex >= 0 && IsCompatibleSlot(_liveIndex,target);
                if(Button(new Rect(controlsX+6+half,by,half,39),T("Revisar troca","Review change"),canReview,canReview)) ReviewEquipment(_liveIndex,target);
            }
            }
            finally { GUI.EndScrollView(); }
        }

        private void DrawSheetSwap(float w,float h)
        {
            float top=Narrow?91:99,x=Narrow?15:25,width=Narrow?w-46:w-65,inner=width-26;
            int count=0;
            foreach(var row in _preview)if(!row.IsDurability && ChangeGroup(row)!=3)count++;
            float cardHeight=220+Mathf.Max(1,count)*76;
            float prepHeight=Character.CharacterEquipmentPanelController.PreparationHeight;
            var viewport=new Rect(x,top,w-x-7,h-top-4);
            _selectorScroll=VaalaraChrome.BeginScroll(viewport,_selectorScroll,new Rect(0,0,width,cardHeight+104+prepHeight));
            try
            {
                void Frame(Rect r){Fill(r,Edge);Fill(new Rect(r.x+1,r.y+1,r.width-2,r.height-2),new Color32(24,39,31,255));}
                Frame(new Rect(0,0,width,cardHeight));
                Text(new Rect(13,13,inner,30),T("Trocar equipamento","Change equipment"),15,Amber,true);
                string before=string.IsNullOrEmpty(_previousInstance)?T("Vazio","Empty"):ResolveDisplayName(ItemInstanceIdUtility.GetItemId(_previousInstance));
                string after=string.IsNullOrEmpty(_candidateInstance)?T("Vazio","Empty"):ResolveDisplayName(ItemInstanceIdUtility.GetItemId(_candidateInstance));
                var choose=new Rect(13,46,inner,43);VaalaraChrome.DrawButton(choose);
                Text(new Rect(choose.x+12,choose.y,inner-35,43),EquipmentLabel(_reviewTarget.ToString())+" · "+after,14,Ink,true);
                Text(new Rect(choose.xMax-21,choose.y,17,43),"▾",14,Muted);
                if(GUI.Button(choose,GUIContent.none,GUIStyle.none)){CancelEquipmentReview();Character.CharacterEquipmentPanelController.ReopenSwapPicker();return;}
                var tile=new Rect(13,98,inner,53);
                Fill(tile,new Color32(34,53,42,255));Fill(new Rect(tile.x,tile.y,2,tile.height),Amber);
                var icon=_candidateInstance??_previousInstance;
                if(icon!=null)DrawIcon(new Rect(22,108,31,31),ItemInstanceIdUtility.GetItemId(icon));
                Text(new Rect(66,100,inner-62,22),EquipmentLabel(_reviewTarget.ToString()),12,Muted);
                Text(new Rect(66,120,inner-62,26),before+" → "+after,15,Ink,true);
                float y=158;
                var culture=CindarsHope.Localization.LocalizationService.IsEnglish?System.Globalization.CultureInfo.InvariantCulture:System.Globalization.CultureInfo.GetCultureInfo("pt-BR");
                foreach(var row in _preview)
                {
                    int group=ChangeGroup(row);if(row.IsDurability || group==3)continue;
                    Fill(new Rect(13,y,inner,69),new Color32(34,53,42,255));
                    Text(new Rect(24,y+2,inner-20,24),row.Label,14,Ink,true);
                    string Value(float n)=>n.ToString("0.##",culture)+row.Unit;
                    void Column(int col,string title,string value,Color color)
                    {
                        float cell=(inner-18)/3,cx=23+col*cell;
                        var align=col==2?TextAnchor.MiddleRight:TextAnchor.MiddleLeft;
                        Text(new Rect(cx,y+25,cell,18),title,11,Muted,false,align);
                        Text(new Rect(cx,y+42,cell,23),value,16,color,true,align);
                    }
                    Column(0,T("Atual","Current"),row.BeforeAvailable?Value(row.Before):"—",Ink);
                    Column(1,T("Após troca","After swap"),row.AfterAvailable?Value(row.After):"—",Ink);
                    float delta=row.After-row.Before;
                    Column(2,group==0?T("Ganho","Gain"):T("Perda","Loss"),row.AfterAvailable&&row.BeforeAvailable?(delta>0?"+":"")+Value(delta):"—",group==0?new Color32(168,214,162,255):Alert);
                    y+=76;
                }
                if(count==0)Text(new Rect(24,y,inner-20,68),T("Sem mudança nos atributos.","No stat changes."),14,Muted);
                float half=(inner-8)/2;
                if(Button(new Rect(13,cardHeight-55,half,43),T("Cancelar","Cancel"))){CancelEquipmentReview();return;}
                if(Button(new Rect(21+half,cardHeight-55,half,43),T("Confirmar troca","Confirm swap"),true,true)){ConfirmEquipmentReview();return;}
                var fold=new Rect(0,cardHeight+16,width,65);Frame(fold);
                Text(new Rect(13,fold.y,inner,65),"▸  "+T("Atributos do personagem","Character Attributes"),15,Amber,true);
                if(GUI.Button(fold,GUIContent.none,GUIStyle.none))
                {
                    CancelEquipmentReview();Character.CharacterEquipmentPanelController.ShowBattleStats();return;
                }
                Character.CharacterEquipmentPanelController.DrawPreparation(new Rect(0,cardHeight+97,width,prepHeight));
            }
            finally{GUI.EndScrollView();}
        }

        private void DrawCharacterItem(Rect rect, string instance, string caption)
        {
            Fill(rect, Deep);
            string id = string.IsNullOrEmpty(instance) ? null : ItemInstanceIdUtility.GetItemId(instance);
            if(id!=null) DrawIcon(new Rect(rect.x+5,rect.center.y-18,36,36),id);
            Text(new Rect(rect.x+48,rect.y+1,rect.width-60,17),caption,12,Amber,true);
            Text(new Rect(rect.x+48,rect.y+17,rect.width-54,rect.height-17),id!=null ? ResolveDisplayName(id) : T("Vazio","Empty"),16,Ink,true);
        }

        private static int ChangeGroup(CharacterSwapStat row)
        {
            if (row.BeforeAvailable != row.AfterAvailable) return 2;
            if (!row.BeforeAvailable || row.Before == row.After) return 3;
            return (row.After > row.Before) == row.HigherIsBetter ? 0 : 1;
        }

        private void DrawCharacterChanges(Rect area, IReadOnlyList<CharacterSwapStat> rows, bool review)
        {
            if(rows==null || rows.Count==0)
            {
                string prompt = _incompatibleHover ? T("As peças têm funções diferentes.","These items serve different roles.") :
                    rows==null ? T("Passe o cursor ou toque na peça da mochila para comparar.","Hover over or tap an inventory item to compare.") :
                    T("Sem alteração numérica.","No numerical change.");
                Text(area,prompt,15,Muted,align:TextAnchor.UpperLeft);
                return;
            }
            int changes=0;
            foreach(var stat in rows) if(ChangeGroup(stat)!=3)changes++;
            int count=changes==0?rows.Count:changes;
            const float step=36;
            float height=30+count*step;
            float width=area.width-(height>area.height?18:0);
            var scroll=VaalaraChrome.BeginScroll(area,review?_reviewScroll:_liveScroll,new Rect(0,0,width,height));
            if(review)_reviewScroll=scroll;else _liveScroll=scroll;
            var target=review?_reviewTarget:_targetEquipmentSlot;
            var prefix=target==EquipmentSlot.RightHand?T("Direita · ","Right · "):target==EquipmentSlot.LeftHand?T("Esquerda · ","Left · "):null;
            var culture=CindarsHope.Localization.LocalizationService.IsEnglish?System.Globalization.CultureInfo.InvariantCulture:System.Globalization.CultureInfo.GetCultureInfo("pt-BR");
            float labelWidth=width*.49f, cell=(width-labelWidth)/3;
            void Cell(int column,float y,float h,string label,Color tone,bool bold=false)
            {
                float left=column==0?3:labelWidth+(column-1)*cell;
                float cw=column==0?labelWidth-4:cell-3;
                Text(new Rect(left,y,cw,h),label,Narrow?12:13,tone,bold,column==0?TextAnchor.MiddleLeft:TextAnchor.MiddleRight);
            }
            Cell(0,0,27,T("Atributo","Stat"),Muted,true);
            Cell(1,0,27,T("Atual","Current"),Muted,true);
            Cell(2,0,27,T("Após","After"),Muted,true);
            Cell(3,0,27,T("Variação","Change"),Muted,true);
            int index=0;
            foreach(var row in rows)
            {
                int group=ChangeGroup(row);
                if(group==3 && changes>0)continue;
                float y=30+index++*step;
                string label=prefix!=null && row.Label.StartsWith(prefix,System.StringComparison.Ordinal)?row.Label.Substring(prefix.Length):row.Label;
                if(row.Key=="light")label=T("Dano leve bruto","Raw light damage");
                if(row.Key=="heavy")label=T("Dano pesado bruto","Raw heavy damage");
                if(row.Key=="interval")label=T("Intervalo entre golpes leves","Light attack interval");
                string Format(float value)=>value.ToString(row.Decimals==0?"0":"0."+new string('#',row.Decimals),culture)+(string.IsNullOrEmpty(row.Unit)?"":" "+row.Unit);
                Fill(new Rect(0,y-1,width,1),Edge);
                Cell(0,y,step-1,label,Ink);
                Cell(1,y,step-1,row.BeforeAvailable?Format(row.Before):"—",Ink);
                Cell(2,y,step-1,row.AfterAvailable?Format(row.After):"—",Ink);
                float delta=row.After-row.Before;
                Cell(3,y,step-1,row.AfterAvailable && row.BeforeAvailable?(delta>0?"+":"")+Format(delta):"—",
                    group==0?new Color32(168,214,162,255):group==1?Alert:Muted,true);
            }
            GUI.EndScrollView();
        }
    }
}
