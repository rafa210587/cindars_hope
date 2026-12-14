using CindarsHope.Core.Bootstrap;
using CindarsHope.Equipment;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Localization;
using CindarsHope.Player;
using CindarsHope.Player.Progression;
using UnityEngine;
using static CindarsHope.UI.VaalaraPanelStyle;

namespace CindarsHope.UI.Character
{
    public sealed partial class CharacterEquipmentPanelController
    {
        private static string SlotLabel(EquipmentSlot slot) => InventoryPanelController.EquipmentLabel(slot.ToString());

        private static string AttributeLabel(int index)
        {
            switch (AttributeTypes[index])
            {
                case PlayerAttributeType.Strength: return T("Força", "Strength");
                case PlayerAttributeType.Dexterity: return T("Destreza", "Dexterity");
                case PlayerAttributeType.Intelligence: return T("Inteligência", "Intelligence");
                case PlayerAttributeType.Willpower: return T("Vontade", "Willpower");
                case PlayerAttributeType.Constitution: return T("Constituição", "Constitution");
                default: return T("Fôlego", "Breath");
            }
        }

        private static int AttributeValue(PlayerProgressionManager p, int index)
        {
            switch (AttributeTypes[index])
            {
                case PlayerAttributeType.Strength: return p.Strength;
                case PlayerAttributeType.Dexterity: return p.Dexterity;
                case PlayerAttributeType.Intelligence: return p.Intelligence;
                case PlayerAttributeType.Willpower: return p.Willpower;
                case PlayerAttributeType.Constitution: return p.Constitution;
                default: return p.Breath;
            }
        }

        private void OnGUI()
        {
            if (!_isOpen) return;
            float w = CharacterPaperDoll.Width, h = _showCombatStats && Narrow ? 656 : CharacterPaperDoll.Height;
            float scale = CharacterPaperDoll.Scale(h);
            if (scale <= 0) return;
            var matrix = GUI.matrix;
            var depth = GUI.depth;
            GUI.depth = -200;
            Fill(new Rect(0, 0, Screen.width, Screen.height), new Color(.02f,.055f,.04f,.75f));
            GUI.matrix = Matrix4x4.TRS(new Vector3((Screen.width - w * scale) / 2, (Screen.height - h * scale) / 2), Quaternion.identity, new Vector3(scale, scale, 1));
            try
            {
                VaalaraChrome.DrawPanel(new Rect(0,0,w,h));
                if(Header(w,T("Personagem","Character"),closeFocused:_closeFocused)){ Close();return; }
                LoadSheetArtwork();
                if (_showCombatStats) { DrawCombatStats(w, h); return; }
                var progression = GameBootstrap.Instance?.PlayerProgressionManager as PlayerProgressionManager;
                var equipment = EquipmentManager.Instance;
                var inventory = GameBootstrap.Instance?.InventoryManager as InventoryManager;
                var selected = _mode == PanelMode.Equipment ? EquipmentSlots[_selectedIndex] : EquipmentSlot.None;
                var stage = CharacterPaperDoll.Stage;
                float top = stage.y;
                float cardsY = stage.yMax + (Narrow ? 151 : 221);
                int candidateRows = Mathf.Max(1, Mathf.CeilToInt(_pieces.Count / 2f));
                float cardsHeight = 179 + candidateRows * 53 + (_chooseSocket ? _swapChoices.Count * 43 : 0);
                float attributesY = Narrow ? cardsY + cardsHeight + 10 : top;
                float attributesHeight = _mode == PanelMode.Attributes ? 350 : 62;
                float bottom = Mathf.Max(cardsY + cardsHeight, attributesY + attributesHeight) + 12;
                var port = new Rect(0, top, w - 8, h - top - 10);
                _sheetScroll = VaalaraChrome.BeginScroll(port, _sheetScroll, new Rect(0, top, w - 29, bottom + 76 + PreparationHeight - top));
                try
                {
                    var hit = CharacterPaperDoll.Draw(equipment, inventory, selected, true);
                    if (hit != EquipmentSlot.None)
                    {
                        _mode = PanelMode.Equipment;
                        _selectedIndex = System.Array.IndexOf(EquipmentSlots, hit);
                        OpenEquipmentSelection(hit);
                        return;
                    }
                    var status = new Rect(stage.xMax-140,stage.yMax+(Narrow?34:172),130,25);
                    Text(status,T("Ver atributos ↗","View stats ↗"),13,Amber,false,TextAnchor.MiddleRight);
                    if(GUI.Button(status,GUIContent.none,GUIStyle.none))OpenCombatStats();
                    DrawEquippedCards(new Rect(stage.x, cardsY, stage.width, cardsHeight),equipment,inventory);
                    var side = Narrow ? new Rect(stage.x,attributesY,stage.width,attributesHeight) :
                        new Rect(CharacterPaperDoll.Sidebar.x,attributesY,CharacterPaperDoll.Sidebar.width,attributesHeight);
                    Fill(side,Edge);
                    Fill(new Rect(side.x+1,side.y+1,side.width-2,side.height-2),new Color32(23,37,30,255));
                    int points=progression?.UnspentAttributePoints??0;
                    string title=(_mode==PanelMode.Attributes?"▾  ":"▸  ")+T("Distribuir atributos","Allocate attributes")+" · "+points+
                        (points==1?T(" ponto"," point"):T(" pontos"," points"));
                    var toggle = new Rect(side.x+10,side.y,side.width-20,58);
                    Text(toggle,title,15,Amber,true);
                    if(GUI.Button(toggle,GUIContent.none,GUIStyle.none))
                        SetSection(_mode==PanelMode.Attributes?PanelMode.Equipment:PanelMode.Attributes);
                    if(_mode==PanelMode.Attributes) DrawAttributeRows(new Rect(side.x+9,side.y+49,side.width-18,side.height-54),progression);
                    var expander = new Rect(stage.x,bottom,Narrow?stage.width:974,54);
                    Fill(expander,Edge);Fill(new Rect(expander.x+1,expander.y+1,expander.width-2,expander.height-2),Deep);
                    Text(new Rect(expander.x+12,expander.y,expander.width-22,expander.height),"▸  "+T("Atributos do personagem","Character attributes"),15,Amber,true);
                    if(GUI.Button(expander,GUIContent.none,GUIStyle.none))OpenCombatStats();
                    DrawPreparation(new Rect(expander.x,expander.yMax+15,expander.width,PreparationHeight));
                    if(!string.IsNullOrEmpty(_feedback))Text(new Rect(expander.center.x,bottom,expander.width/2-10,expander.height),_feedback,13,Muted,false,TextAnchor.MiddleRight);
                }
                finally { GUI.EndScrollView(); }
            }
            finally { GUI.matrix = matrix; GUI.depth = depth; }
        }

        private bool _chooseSocket;
        private readonly System.Collections.Generic.List<(int index,EquipmentSlot target,string label)> _swapChoices=new();
        internal static void OpenAttributeChoices()
        {
            if(_instance==null)return;
            _instance.SetSection(PanelMode.Attributes);
        }
        internal static void ReopenSwapPicker()
        {
            if(_instance==null)return;
            _instance._chooseSocket=true;
            var stage=CharacterPaperDoll.Stage;
            _instance._sheetScroll.y=stage.height+(Narrow?151:221)+59+Mathf.CeilToInt(_instance._pieces.Count/2f)*53;
        }
        private void SelectSwapChoice(EquipmentSlot target,int index)
        {
            _chooseSocket=false;
            Close();
            InventoryPanelController.ReviewSheetChoice(target,index,HandleEquipmentSelectionClosed);
        }
        private Vector2 _sheetScroll;
        private readonly System.Collections.Generic.List<(int Index,EquipmentSlot Target)> _pieces=new();

        private void DrawEquippedCards(Rect area, EquipmentManager equipment, InventoryManager inventory)
        {
            if(inventory==null || equipment==null)return;
            _pieces.Clear();
            for(int i=0;i<inventory.Capacity;i++)
            {
                if(!inventory.TryGetSlot(i,out var stack)||stack==null||stack.IsEmpty||stack.IsEquipped||!inventory.TryGetItemData(stack.ItemId,out var item))continue;
                var natural=EquipmentSlotRules.ResolveEquipmentSlot(item);
                if(natural!=EquipmentSlot.None && EquipmentSlotRules.IsCompatibleWithEquipmentSlot(item,natural) && equipment.CanReplace(natural,stack.EffectiveItemInstanceId))
                {_pieces.Add((i,natural));continue;}
                foreach(var slot in EquipmentSlots)
                    if(EquipmentSlotRules.IsCompatibleWithEquipmentSlot(item,slot)&&equipment.CanReplace(slot,stack.EffectiveItemInstanceId))
                    {_pieces.Add((i,slot));break;}
            }
            _swapChoices.Clear();
            foreach (var slot in EquipmentSlots)
            {
                string equipped=equipment.GetEquippedItem(slot);
                if(!string.IsNullOrEmpty(equipped))
                    _swapChoices.Add((-1,slot,T("Retirar · ","Remove · ")+SlotLabel(slot)));
                foreach(var piece in _pieces)
                {
                    inventory.TryGetSlot(piece.Index,out var stack);
                    if(!inventory.TryGetItemData(stack.ItemId,out var item) || !EquipmentSlotRules.IsCompatibleWithEquipmentSlot(item,slot)
                        || !equipment.CanReplace(slot,stack.EffectiveItemInstanceId))continue;
                    _swapChoices.Add((piece.Index,slot,SlotLabel(slot)+" · "+InventoryItemPresentation.Name(item,LocalizationService.IsEnglish)));
                }
            }
            float pickerY=59+Mathf.Max(1,Mathf.CeilToInt(_pieces.Count/2f))*53+6;
            float contentHeight=pickerY+108+(_chooseSocket?_swapChoices.Count*43:0);
            float width=area.width,cw=(width-6)/2;
            GUI.BeginGroup(new Rect(area.x,area.y,width,contentHeight));
            try
            {
                Text(new Rect(0,0,width,26),T("Comparar peças","Compare pieces"),20,Amber,true);
                Text(new Rect(0,28,width,30),T("Fixe uma peça. Passe o cursor, foque ou toque em outra compatível.","Pin an item. Hover, focus or tap another compatible item."),13,Muted);
                for(int n=0;n<_pieces.Count;n++)
                {
                    var entry=_pieces[n];
                    inventory.TryGetSlot(entry.Index,out var stack);
                    inventory.TryGetItemData(stack.ItemId,out var item);
                    var tile=new Rect((n%2)*(cw+6),59+(n/2)*53,cw,49);
                    Fill(tile,Edge);Fill(new Rect(tile.x+1,tile.y+1,cw-2,47),new Color32(29,46,35,255));
                    Icon(new Rect(tile.x+8,tile.y+7,32,32),InventoryItemPresentation.Icon(item));
                    Text(new Rect(tile.x+46,tile.y+3,cw-51,25),InventoryItemPresentation.Name(item,LocalizationService.IsEnglish),13,Ink,true);
                    Text(new Rect(tile.x+46,tile.y+26,cw-51,18),T("Mochila","Backpack"),12,Muted);
                    if(GUI.Button(tile,GUIContent.none,GUIStyle.none)){OpenEquipmentSelection(entry.Target);InventoryPanelController.InspectCharacterCandidate(entry.Index);return;}
                }
                if(_pieces.Count==0)Text(new Rect(0,61,width,50),T("Nenhuma peça compatível na mochila.","No compatible equipment in the backpack."),14,Muted);
                float boxHeight=94+(_chooseSocket?_swapChoices.Count*43:0);
                Fill(new Rect(0,pickerY,width,boxHeight),Edge);Fill(new Rect(1,pickerY+1,width-2,boxHeight-2),new Color32(23,37,30,255));
                Text(new Rect(13,pickerY+8,width-26,27),T("Trocar equipamento","Change equipment"),15,Amber,true);
                var selector=new Rect(13,pickerY+39,width-26,44);
                VaalaraChrome.DrawButton(selector);
                Text(new Rect(24,selector.y,selector.width-34,44),T("Escolher uma troca…","Choose an equipment change…"),15,Ink,true);
                Text(new Rect(selector.xMax-27,selector.y,21,44),_chooseSocket?"▴":"▾",15,Ink);
                if(GUI.Button(selector,GUIContent.none,GUIStyle.none))_chooseSocket=!_chooseSocket;
                if(_chooseSocket)
                    for(int i=0;i<_swapChoices.Count;i++)
                    {
                        var choice=_swapChoices[i];var rect=new Rect(13,pickerY+86+i*43,width-26,40);
                        VaalaraChrome.DrawButton(rect);Text(new Rect(rect.x+10,rect.y,rect.width-20,40),choice.label,14,Ink);
                        if(GUI.Button(rect,GUIContent.none,GUIStyle.none)){SelectSwapChoice(choice.target,choice.index);return;}
                    }
            }
            finally{GUI.EndGroup();}
        }

        private void DrawAttributeRows(Rect area, PlayerProgressionManager p)
        {
            Text(new Rect(area.x, area.y, area.width, 32), T("Atributos", "Attributes"), 22, Ink, true);
            if (p == null) return;
            Text(new Rect(area.x, area.y + 34, area.width, 25), T("Pontos de atributo", "Attribute points") + "  " + p.UnspentAttributePoints + "   ·   " + T("Pontos de habilidade", "Skill points") + "  " + p.UnspentSkillPoints, 14, Muted);
            float rowH = (area.height - 60) / AttributeCount;
            for (int i = 0; i < AttributeCount; i++)
            {
                Rect row = new Rect(area.x, area.y + 60 + i * rowH, area.width, rowH - 3);
                bool focus = _mode == PanelMode.Attributes && _selectedIndex == i;
                Fill(row, focus ? Selection : Deep);
                if (focus) Fill(new Rect(row.x, row.y, 3, row.height), Amber);
                Text(new Rect(row.x + 12, row.y, row.width - 104, row.height), AttributeLabel(i), 16, Ink);
                Text(new Rect(row.xMax - 96, row.y, 45, row.height), AttributeValue(p, i).ToString(), 19, Amber, true, TextAnchor.MiddleRight);
                if (Button(new Rect(row.xMax - 37, row.y + 3, 34, row.height - 6), "+", p.UnspentAttributePoints > 0))
                {
                    _mode = PanelMode.Attributes;
                    _selectedIndex = i;
                    ExecuteSelectedAction();
                }
            }
        }

    }
}
