using static CindarsHope.UI.VaalaraPanelStyle;
using CindarsHope.Inventory;
using CindarsHope.Inventory.Data;
using CindarsHope.Localization;
using UnityEngine;

namespace CindarsHope.UI
{
    public partial class InventoryPanelController
    {
        private static int GridColumns => Narrow ? 2 : 3;
        private readonly System.Collections.Generic.List<int> _visibleSlots = new();
        private bool _showEmpty,_moreActions,_quickbarPicker;

        private void BuildSlotIndex()
        {
            _visibleSlots.Clear();
            for (int i=0; i<GetCapacity(); i++)
            {
                if (_showEmpty || _mode==PanelMode.MoveMergeDestination || _mode==PanelMode.EquipmentSelection ||
                    (_inventoryManager!=null && _inventoryManager.TryGetSlot(i,out var slot) && slot!=null && !slot.IsEmpty))
                    _visibleSlots.Add(i);
            }
        }

        private int NavigateVisibleSlots(int step)
        {
            BuildSlotIndex();
            if (_visibleSlots.Count==0) return 0;
            var at=_visibleSlots.IndexOf(_selectedSlotIndex);
            return _visibleSlots[Mathf.Clamp(at+step,0,_visibleSlots.Count-1)];
        }

        private const int GridRows = 2;
        private static int PageSize => GridColumns * GridRows;

        private void OnGUI()
        {
            if (!_isOpen || _gearNotebook) return;
            ResolveInventoryManager();
            ResolveEquipmentManager();
            var oldMatrix = GUI.matrix;
            var screenEventPoint = Event.current.mousePosition;
            const float wideWidth = 720, wideHeight = 670, narrowWidth = 396, narrowHeight = 676;
            float w = Narrow ? narrowWidth : wideWidth, h = Narrow ? narrowHeight : wideHeight;
            if(_gearTab && !Narrow)h=568;
            bool character = _onEquipmentSelectionClosed != null && (_mode == PanelMode.EquipmentSelection || _mode == PanelMode.EquipmentReview);
            if (character) { w = CharacterPaperDoll.Width; h = CharacterPaperDoll.Height; }
            if (_mode==PanelMode.DestroyConfirm) {w=Narrow?narrowWidth:472;h=Narrow?378:398;}
            float scale = Mathf.Min((Screen.width - 16f) / w, (Screen.height - 16f) / h, 1f);
            if (scale <= 0) return;
            var oldDepth = GUI.depth;
            GUI.depth = -200;
            Fill(new Rect(0, 0, Screen.width, Screen.height), new Color(.02f,.055f,.04f,.75f));
            GUI.matrix = Matrix4x4.TRS(new Vector3((Screen.width - w * scale) / 2, (Screen.height - h * scale) / 2), Quaternion.identity, new Vector3(scale, scale, 1));
            try
            {
                VaalaraChrome.DrawPanel(new Rect(0,0,w,h));

                if (character) { DrawCharacterPicker(w,h,screenEventPoint); return; }
                if (_mode == PanelMode.EquipmentReview) { DrawEquipmentReview(w, h); return; }
                if (_mode == PanelMode.DestroyConfirm) { DrawDiscard(w, h); return; }
                if(Header(w,_mode==PanelMode.EquipmentSelection?T("Escolher equipamento","Choose equipment"):T("Inventário","Inventory"),closeFocused:_gearTab))
                {
                    if (_mode == PanelMode.EquipmentSelection) CompleteEquipmentSelection(false, T("Seleção cancelada.", "Selection cancelled."));
                    else ClosePanel();
                    return;
                }

                if (_mode!=PanelMode.EquipmentSelection)
                {
                    float rightInset=Narrow || _gearTab?24:40;
                    float tabW=(w-24-rightInset-8)*.5f;
                    var frame=new Rect(24,116,2*tabW+8,52);
                    Fill(frame,Edge);Fill(new Rect(frame.x+1,frame.y+1,frame.width-2,frame.height-2),new Color32(23,37,30,255));
                    if(Button(new Rect(28,120,tabW,44),T("Mochila","Backpack"),true,!_gearTab)){_gearTab=false;_quickbarPicker=false;}
                    if(Button(new Rect(29+tabW,120,tabW-1,44),T("Equipamento e reparo","Equipment and repair"),true,_gearTab))
                    {_gearTab=true;_gearChoicesOpen=false;_gearScroll=Vector2.zero;_quickbarPicker=false;}
                    if(_gearTab){DrawBagGear(w,h);return;}
                }
                float gridTop=_mode==PanelMode.EquipmentSelection ? 109 : 195;
                float bodyWidth=w-(Narrow?48:64);
                DrawGrid(new Rect(24, gridTop, bodyWidth, 215), screenEventPoint);
                DrawDetails(new Rect(24,gridTop+228,bodyWidth,h-gridTop-238));
                if (!string.IsNullOrEmpty(_message))
                    Text(new Rect(20, h - 55, w - 40, 45), Feedback(_message), 14, Amber);
            }
            finally { GUI.matrix = oldMatrix; GUI.depth = oldDepth; }
        }

        private static string LocationCaption()
        {
            switch (UnityEngine.SceneManagement.SceneManager.GetActiveScene().name)
            {
                case "FarmScene": return T("FAZENDA","FARM");
                case "TownScene": return "CINDAR’S HOPE";
                default: return "VAALARA";
            }
        }

        private void DrawGrid(Rect area, Vector2 screenEventPoint)
        {
            int cap = GetCapacity();
            _selectedSlotIndex = Mathf.Clamp(_selectedSlotIndex, 0, Mathf.Max(0, cap - 1));
            BuildSlotIndex();
            int position=_visibleSlots.IndexOf(_selectedSlotIndex);
            if (position<0 && _visibleSlots.Count>0) _selectedSlotIndex=_visibleSlots[0];
            int page = Mathf.Max(0,position) / PageSize, pages = Mathf.Max(1, Mathf.CeilToInt(_visibleSlots.Count / (float)PageSize));
            if (_mode!=PanelMode.MoveMergeDestination && _mode!=PanelMode.EquipmentSelection)
            {
                var link=new Rect(area.xMax-(pages>1?220:116),area.y,105,26);
                var label=_showEmpty?T("Ocultar vazios","Hide empty"):T("Mostrar vazios","Show empty");
                Text(link,label,14,Amber,false,TextAnchor.MiddleRight);
                if(GUI.Button(link,GUIContent.none,GUIStyle.none))_showEmpty=!_showEmpty;
            }
            Text(new Rect(area.x,area.y,area.width-(pages>1?229:114),28),GetFilledSlotCount()+" / "+cap+" "+T("espaços ocupados","slots used"),14,Ink,true);
            if (pages>1 && Button(new Rect(area.xMax - 108, area.y, 27, 27), "‹", page > 0)) ChangePage(page - 1);
            if(pages>1) Text(new Rect(area.xMax - 82, area.y, 54, 27), (page + 1) + " / " + pages, 14, Ink, align: TextAnchor.MiddleCenter);
            if (pages>1 && Button(new Rect(area.xMax - 26, area.y, 26, 27), "›", page + 1 < pages)) ChangePage(page + 1);
            float gap = 5, cellW = (area.width - (GridColumns - 1) * gap) / GridColumns;
            float cellH = (area.height - 36 - (GridRows - 1) * gap) / GridRows;
            var mouse = global::UnityEngine.Input.mousePosition;
            var physical = new Vector2(mouse.x, Screen.height - mouse.y);
            bool moved = physical != _lastPhysicalPointer;
            _lastPhysicalPointer = physical;
            bool isPointerEvent = Event.current.isMouse;
            Vector2 pointer = GUI.matrix.inverse.MultiplyPoint3x4(isPointerEvent ? screenEventPoint : physical);
            bool checkHover = (moved || (isPointerEvent && pointer != _lastGridPointer))
                && _pinTarget != CindarsHope.Foundation.EquipmentSlot.None;
            if (checkHover) _lastGridPointer = pointer;
            for (int offset = 0; offset < PageSize; offset++)
            {
                var visibleIndex = page * PageSize + offset;
                if (visibleIndex >= _visibleSlots.Count) break;
                int index=_visibleSlots[visibleIndex];
                var r = new Rect(area.x + (offset % GridColumns) * (cellW + gap), area.y + 36 + (offset / GridColumns) * (cellH + gap), cellW, cellH);
                InventorySlot slot = null;
                _inventoryManager?.TryGetSlot(index, out slot);
                bool selected = index == _selectedSlotIndex;
                bool available = _mode != PanelMode.EquipmentSelection || IsCompatibleSlot(index, _targetEquipmentSlot);
                Fill(r, selected ? Amber : Edge);
                Fill(new Rect(r.x + 1, r.y + 1, r.width - 2, r.height - 2), selected ? new Color32(50,59,45,255) : new Color32(28,44,34,255));
                float side = Narrow ? 32 : 40;
                float tx=r.x+side+15, tw=r.xMax-tx-5;
                Text(new Rect(tx,r.y+6,tw,18),T("Esp. ","Slot ")+(index+1),11,Muted);
                if (slot != null && !slot.IsEmpty)
                {
                    DrawIcon(new Rect(r.x+7,r.center.y-side*.5f,side,side),slot.ItemId);
                    Text(new Rect(tx,r.y+22,tw,r.height-44),ResolveDisplayName(slot.ItemId),14,Ink,true);
                    Text(new Rect(tx,r.yMax-23,tw,20),"×"+slot.Amount,14,Amber,true);
                }
                if(selected)Fill(new Rect(r.x,r.y,3,r.height),Amber);
                if (checkHover && r.Contains(pointer)) FocusComparison(index);
                if (_pinIndex == index) Fill(new Rect(r.x + 1, r.yMax - 4, r.width - 2, 3), Amber);
                if (!available) Fill(r, new Color(.04f, .07f, .06f, .64f));
                if (available && GUI.Button(r, GUIContent.none, GUIStyle.none))
                {
                    _message = string.Empty;
                    if (_mode == PanelMode.MoveMergeDestination || _mode == PanelMode.EquipmentSelection) _selectedSlotIndex = index;
                    if (_mode == PanelMode.EquipmentSelection) FocusComparison(index);
                    else if (_mode == PanelMode.MoveMergeDestination) ExecuteMoveMergeToSelectedSlot();
                    else ActivateBagCell(index);
                    return;
                }
            }
        }

        private void ChangePage(int page)
        {
            if (_visibleSlots.Count>0) _selectedSlotIndex = _visibleSlots[Mathf.Clamp(page*PageSize,0,_visibleSlots.Count-1)];
            if (_mode == PanelMode.Actions) _mode = PanelMode.Slots;
            _message = string.Empty;
        }

        private void DrawDetails(Rect area)
        {
            Fill(area,Edge);
            Fill(new Rect(area.x+1,area.y+1,area.width-2,area.height-2),new Color32(23,37,30,255));
            if (DrawPinnedPreview(area)) return;
            float x = area.x + 14, y = area.y + 12, w = area.width - 28;
            if (_mode==PanelMode.MoveMergeDestination || _mode==PanelMode.EquipmentSelection) Text(new Rect(x, y, w, 20), T("ESPAÇO", "SLOT") + " " + (_selectedSlotIndex + 1).ToString("00"), 13, Amber, true);
            if (_mode == PanelMode.MoveMergeDestination || _mode == PanelMode.EquipmentSelection)
            {
                string prompt = _mode == PanelMode.EquipmentSelection
                    ? T("Escolha um item para ", "Select an item for ") + EquipmentLabel(_targetEquipmentSlot.ToString())
                    : T("Escolha o destino da pilha do espaço ", "Choose a destination for the stack in slot ") + (_moveMergeSourceSlotIndex + 1);
                Text(new Rect(x, y + 25, w, 64), prompt, 17, Ink, true);
                if (Button(new Rect(x, y + 106, w, 36), T("Voltar", "Back"))) CloseOrBack();
                return;
            }
            if (_inventoryManager == null || !_inventoryManager.TryGetSlot(_selectedSlotIndex, out var slot) || slot.IsEmpty)
            {
                Text(new Rect(x, y + 34, w, 40), T("Espaço vazio", "Empty slot"), 20, Muted);
                return;
            }
            Fill(new Rect(area.x,area.y,area.width,2),Edge);
            DrawIcon(new Rect(x,y+6,42,42),slot.ItemId);
            string name=ResolveDisplayName(slot.ItemId)+" × "+slot.Amount;
            if(slot.IsEquipped) name+="  ·  "+T("Equipado","Equipped");
            Text(new Rect(x+53,y+5,w-53,46),name,22,Amber,true);
            float colW=(w-6)/2,step=_moreActions || Narrow?34:48;
            float top=y+55;
            void ActionButton(int index,int col,int row)
            {
                var rect=new Rect(x+col*(colW+6),top+row*step,colW,step-4);
                if (Button(rect,ActionLabel(index),IsActionEnabled(index),_mode==PanelMode.Actions && _selectedActionIndex==index,index==3))
                {
                    _selectedActionIndex=index;
                    ExecuteSelectedAction();
                }
            }
            var bar=CindarsHope.Core.Bootstrap.GameBootstrap.Instance?.SaveManager?.HotbarState;
            if(_quickbarPicker && bar!=null)
            {
                for(int i=0;i<CindarsHope.Foundation.HotbarState.SlotCount;i++)
                {
                    var item=bar.GetSlotItemId(i);
                    string caption=(i+1)+" · "+(string.IsNullOrEmpty(item)?T("Livre","Empty"):ResolveDisplayName(item));
                    if(Button(new Rect(x+(i%2)*(colW+6),top+(i/2)*33,colW,30),caption))
                    {
                        BindQuickbarSlot(i);
                        return;
                    }
                }
                if(Button(new Rect(x,top+100,colW,32),T("Cancelar","Cancel")))_quickbarPicker=false;
                return;
            }
            ActionButton(6,0,0);
            ActionButton(5,1,0);
            bool use=IsActionEnabled(0),equip=IsActionEnabled(1);
            if(Button(new Rect(x,top+step,colW,step-4),T("Atribuir à barra rápida…","Assign to quickbar…"),bar!=null))_quickbarPicker=true;
            if(use || equip) ActionButton(use ? 0 : 1,1,1);
            if(Button(new Rect(x+colW+6,top+(use||equip?2:1)*step,colW,step-4),_moreActions?T("Menos ações","Fewer actions"):T("Mais ações…","More actions…")))
                _moreActions=!_moreActions;
            bool navigationNeedsMore=_mode==PanelMode.Actions && (_selectedActionIndex==2 || _selectedActionIndex==4 || (use && equip && _selectedActionIndex==1));
            if(_moreActions || navigationNeedsMore)
            {
                ActionButton(2,0,2);
                ActionButton(4,1,use||equip?3:2);
                if(use && equip) ActionButton(1,0,3);
            }
            var discard=new Rect(x,Mathf.Min(area.yMax-39,top+3*step),colW,34);
            bool canDiscard=CanDiscard(slot);
            Text(discard,canDiscard?T("Descartar pilha…","Discard stack…"):T("Pilha protegida","Protected stack"),15,canDiscard?Alert:Muted);
            if(canDiscard && GUI.Button(discard,GUIContent.none,GUIStyle.none))
            {
                _selectedActionIndex=3;
                ExecuteSelectedAction();
            }
        }

        private void DrawDiscard(float w, float h)
        {
            if(Header(w,T("Descartar esta pilha?","Discard this stack?"),true)){CloseOrBack();return;}
            float x=Narrow?15:24, width=w-2*x, top=Narrow?105:117;
            var card=new Rect(x,top,width,78);
            Fill(card,Edge);Fill(new Rect(x+1,top+1,width-2,76),new Color32(23,37,31,255));
            DrawIcon(new Rect(x+13,top+15,49,49),_discardItem);
            Text(new Rect(x+74,top+14,width-151,21),T("Espaço ","Slot ")+(_discardSlot+1),13,Muted);
            Text(new Rect(x+74,top+32,width-145,35),ResolveDisplayName(_discardItem),22,Amber);
            Text(new Rect(x+width-66,top+15,52,50),"×"+_discardAmount,24,Amber,true,TextAnchor.MiddleRight);
            float receipt=card.yMax+12;
            Fill(new Rect(x,receipt,width,1),Edge);
            void Line(float y,string label,int value)
            {
                Text(new Rect(x,y,width-55,25),label,15,Ink);
                Text(new Rect(x+width-51,y,50,25),value.ToString(),15,Ink,true,TextAnchor.MiddleRight);
            }
            Line(receipt+11,T("Quantidade descartada","Quantity discarded"),_discardAmount);
            Line(receipt+38,T("Fica na mochila","Left in your backpack"),_discardRemaining);
            Fill(new Rect(x,receipt+75,width,1),Edge);
            Text(new Rect(x,receipt+81,width,33),T("Esta pilha será removida permanentemente.","This stack will be permanently removed."),15,Muted);
            float half=(width-8)/2;
            if(Button(new Rect(x,h-59,half,44),T("Manter na mochila","Keep in backpack"),focus:!_discardFocused)){CloseOrBack();return;}
            var discard=new Rect(x+half+8,h-59,half,44);
            Fill(discard,_discardFocused?Amber:new Color32(158,113,92,255));
            Fill(new Rect(discard.x+1,discard.y+1,discard.width-2,discard.height-2),new Color32(71,52,45,255));
            Text(discard,T("Descartar ×","Discard ×")+_discardAmount,15,Ink,false,TextAnchor.MiddleCenter);
            if(GUI.Button(discard,GUIContent.none,GUIStyle.none))ConfirmDiscard();
        }

        private bool BindQuickbarSlot(int index)
        {
            var bar=CindarsHope.Core.Bootstrap.GameBootstrap.Instance?.SaveManager?.HotbarState;
            if(bar==null || !TryGetSelectedItem(out var id,out _) || !bar.SetSlot(index,id))return false;
            _quickbarPicker=false;
            _message=T("Barra rápida","Quickbar")+" · "+(index+1)+" · "+ResolveDisplayName(id);
            return true;
        }

        private string ActionLabel(int i)
        {
            switch (_actions[i])
            {
                case "Use": return T("Usar", "Use");
                case "Equip": return GetEquipActionLabel() == "Equipar" ? T("Equipar", "Equip") : T("Desequipar", "Unequip");
                case "Drop": return T("Deixar no chão", "Drop on ground");
                case "Destroy": return T("Descartar…", "Discard…");
                case "Salvage": return T("Reciclar", "Salvage");
                case "Mover/Mesclar": return T("Mover / trocar / unir…", "Move / swap / merge…");
                case "Split": return T("Dividir pilha", "Split stack");
                default: return T("Voltar", "Back");
            }
        }

        private string ResolveDisplayName(string id)
        {
            if (_inventoryManager != null && _inventoryManager.TryGetItemData(id, out var item))
                return InventoryItemPresentation.Name(item, LocalizationService.IsEnglish);
            return InventoryItemPresentation.TryName(id, LocalizationService.IsEnglish, out var known)
                ? known : T("Item desconhecido", "Unknown item");
        }

        private void DrawIcon(Rect rect, string id)
        {
            if (_inventoryManager == null || !_inventoryManager.TryGetItemData(id, out var data)) return;
            var sprite = InventoryItemPresentation.Icon(data);
            if (sprite == null) return;
            Icon(rect, sprite);
        }

        private string Feedback(string raw)
        {
            if (raw.StartsWith("Used ", System.StringComparison.Ordinal) && raw.EndsWith("."))
                return T("Usado: ", "Used: ") + ResolveDisplayName(raw.Substring(5, raw.Length - 6)) + ".";
            if (raw.StartsWith("Failed to use ", System.StringComparison.Ordinal) && raw.EndsWith("."))
                return T("Falha ao usar: ", "Could not use: ") + ResolveDisplayName(raw.Substring(14, raw.Length - 15)) + ".";
            switch (raw)
            {
                case "Slot is empty.": return T("O espaço está vazio.", "Slot is empty.");
                case "This item cannot be used.": return T("Este item não pode ser usado.", "This item cannot be used.");
                case "Item use system not available.": return T("Uso de itens indisponível.", "Item use system unavailable.");
                case "Item dropped.": return T("Item deixado no chão.", "Item dropped.");
                case "Failed to drop item.": return T("Não foi possível deixar o item no chão.", "Failed to drop item.");
                case "Stack split.": return T("Pilha dividida.", "Stack split.");
                case "Stack cannot be split.": return T("Não foi possível dividir a pilha.", "Stack cannot be split.");
                case "Pilha movida/mesclada.": return T("Pilha movida ou unida.", "Stack moved or merged.");
                case "Movimentacao cancelada.": return T("Movimentação cancelada.", "Move cancelled.");
                case "Item desequipado.": return T("Item desequipado.", "Item unequipped.");
                case "Item reciclado.": return T("Item reciclado.", "Item salvaged.");
                case "Item não equipável ou sem slot definido.": return T(raw, "This item cannot be equipped.");
                case "Nenhuma pilha de origem foi selecionada.": return T(raw, "No source stack selected.");
                case "Salvage indisponivel.": return T("Reciclagem indisponível.", "Salvaging unavailable.");
                case "Não foi possível equipar o item.": return T(raw, "Could not equip item.");
                case "Selecione o slot de destino (Esc cancela).": return T("Selecione o espaço de destino.", "Choose a destination slot.");
                case "Escolha um item compativel ou pressione Esc para voltar.": return T("Escolha um item compatível.", "Choose a compatible item.");
                case "O slot de origem esta vazio.": return T("O espaço de origem está vazio.", "The source slot is empty.");
                case "Escolha um slot de destino diferente.": return T("Escolha outro espaço de destino.", "Choose a different destination slot.");
                case "Itens equipados nao podem ser movidos.": return T("Itens equipados não podem ser movidos.", "Equipped items cannot be moved.");
                case "O item de origem nao e reconhecido.": return T("Item de origem desconhecido.", "Unknown source item.");
                case "O item de destino nao e reconhecido.": return T("Item de destino desconhecido.", "Unknown destination item.");
                case "O slot de destino nao existe.": return T("O espaço de destino não existe.", "The destination slot does not exist.");
                case "A pilha de destino ja esta cheia.": return T("A pilha de destino está cheia.", "The destination stack is full.");
                case "Metodo de Salvage ainda nao foi aprendido.": return T("Aprenda reciclagem primeiro.", "Learn salvaging first.");
                case "Somente item individual, identificado e nao equipado pode ser reciclado.": return T("Recicle um item individual, identificado e desequipado.", "Choose a single identified, unequipped item.");
                case "O item nao possui receita canonica valida.": return T("Este item não tem receita de reciclagem.", "This item has no salvage recipe.");
                case "A receita precisa de ao menos dois materiais comuns elegiveis.": return T("A receita exige dois materiais comuns elegíveis.", "The recipe needs two eligible common materials.");
                case "Origem do item ainda nao pode ser transferida pelo salvage.": return T("A origem do item impede a reciclagem.", "This item's origin prevents salvaging.");
                case "Inventario sem espaco para o retorno.": return T("Falta espaço para os materiais.", "There is no room for the recovered materials.");
                case "Salvage sem retorno valido.": return T("Nenhum material pode ser recuperado.", "No materials can be recovered.");
                case "Item indisponivel para salvage.": return T("Este item não pode ser reciclado.", "This item cannot be salvaged.");
                case "Nao foi possivel preparar o RNG do salvage.":
                case "Falha ao confirmar a transacao de salvage.": return T("Não foi possível concluir a reciclagem.", "Could not complete the salvage.");
                default: return LocalizationService.Display(raw);
            }
        }
    }
}
