using System.Collections.Generic;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Equipment;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Inventory.Data;
using CindarsHope.NPC;
using CindarsHope.NPC.Services;
using CindarsHope.Player;
using CindarsHope.UI.Routing;
using UnityEngine;
using static CindarsHope.UI.VaalaraPanelStyle;

namespace CindarsHope.UI
{
    public partial class InventoryPanelController
    {
        private bool _gearTab, _gearChoicesOpen, _gearNotebook;
        private Vector2 _gearScroll;
        internal int LastGearCardCount { get; private set; }
        private readonly List<(int index, EquipmentSlot slot,string instance,string label)> _gearChoices=new();
        private readonly HashSet<string> _gearOwnership=new();
        internal string FocusedRepair { get; private set; }
        private int _repairPrice, _repairIntegrity;

        private void SetGearTab(bool open)
        {
            _gearTab = open;
            _gearChoicesOpen = _quickbarPicker = false;
            _gearScroll = Vector2.zero;
            FocusedRepair = null;
        }

        private void UpdateRepairFocus()
        {
            var keys = GameplayInputRouter.Keys;
            bool choose = keys.GetKeyDown(KeyCode.R);
            bool confirm = keys.GetKeyDown(KeyCode.Return) && FocusedRepair != null;
            if (!choose && !confirm) return;
            ResolveEquipmentManager();
            if (!AtSmith() || _inventoryManager == null || _equipmentManager == null)
            {
                FocusedRepair = null;
                return;
            }
            var options = new List<string>();
            foreach (var slot in _inventoryManager.Slots)
            {
                if (slot == null || slot.IsEmpty ||
                    !_inventoryManager.TryGetItemData(slot.ItemId, out var data) || string.IsNullOrEmpty(data.WeaponId)) continue;
                var durability = _equipmentManager.GetItemDurability(slot.EffectiveItemInstanceId);
                if (durability != null && durability.CurrentDurability < durability.MaxDurability)
                    options.Add(slot.EffectiveItemInstanceId);
            }
            int index = options.IndexOf(FocusedRepair);
            if (options.Count == 0 || (!choose && index < 0)) { FocusedRepair = null; return; }
            string id = options[choose ? (index + 1) % options.Count : index];
            if (!_inventoryManager.TryGetItemData(ItemInstanceIdUtility.GetItemId(id), out var item)) return;
            if (choose)
            {
                var durability = _equipmentManager.GetItemDurability(id);
                FocusedRepair = id;
                _repairIntegrity = durability.CurrentDurability;
                _repairPrice = SmithCost(item.BaseValue, durability);
                _gearScroll = Vector2.zero;
                return;
            }
            CommitSmithRepair(GameBootstrap.Instance?.PlayerManager as PlayerManager,
                id, item.BaseValue, _repairIntegrity, _repairPrice);
            FocusedRepair = null;
        }

        private void DrawBagGear(float width,float height)
        {
            if(_inventoryManager==null||_equipmentManager==null)return;
            float left=24,top=183,inside=width-48;
            _gearChoices.Clear(); _gearOwnership.Clear();
            for(int i=0;i<GetCapacity();i++)
            {
                if(!_inventoryManager.TryGetSlot(i,out var stack)||stack.IsEmpty ||
                    !_inventoryManager.TryGetItemData(stack.ItemId,out var item))continue;
                _gearOwnership.Add(stack.EffectiveItemInstanceId);
                if(stack.IsEquipped)continue;
                foreach(EquipmentSlot target in System.Enum.GetValues(typeof(EquipmentSlot)))
                {
                    if(target==EquipmentSlot.None || !EquipmentSlotRules.IsCompatibleWithEquipmentSlot(item,target) ||
                        !_equipmentManager.CanReplace(target,stack.EffectiveItemInstanceId))continue;
                    _gearChoices.Add((i,target,stack.EffectiveItemInstanceId,(target==EquipmentSlot.RightHand?T("Principal","Main hand"):target==EquipmentSlot.LeftHand?T("Secundária","Off hand"):EquipmentLabel(target.ToString()))+" · "+ResolveDisplayName(item.Id)));
                }
            }
            foreach(EquipmentSlot target in System.Enum.GetValues(typeof(EquipmentSlot)))
            {
                string instance=_equipmentManager.GetEquippedItem(target);
                if(string.IsNullOrEmpty(instance))continue;
                _gearOwnership.Add(instance);
                _gearChoices.Add((-1,target,instance,T("Retirar · ","Remove · ")+EquipmentLabel(target.ToString())+" · "+ResolveDisplayName(ItemInstanceIdUtility.GetItemId(instance))));
            }
            float choicesHeight=_gearChoicesOpen?_gearChoices.Count*42:0;
            string primary=_equipmentManager.GetEquippedItem(EquipmentSlot.RightHand);
            string primaryName=ResolveDisplayName(ItemInstanceIdUtility.GetItemId(primary??string.Empty));
            bool hasPrimary=!string.IsNullOrEmpty(primary);
            int integrity=hasPrimary?Mathf.RoundToInt(100*(_equipmentManager.GetItemDurability(primary)?.DurabilityPercent??1f)):0;
            int columns=Narrow?1:2;
            bool secondaryOption=hasPrimary && _inventoryManager.TryGetItemData(ItemInstanceIdUtility.GetItemId(primary),out var mainItem) &&
                !string.IsNullOrEmpty(mainItem.WeaponId) && GameBootstrap.Instance?.WeaponDatabase!=null &&
                GameBootstrap.Instance.WeaponDatabase.TryGetById(mainItem.WeaponId,out var weapon) && !weapon.RequiresTwoHands;
            int cards=hasPrimary?(secondaryOption?2:1):0;
            foreach(var choice in _gearChoices)if(choice.index>=0)cards++;
            LastGearCardCount=cards;
            float content=229+choicesHeight+Mathf.CeilToInt((float)cards/columns)*69;
            foreach(string id in _gearOwnership)
                if(_equipmentManager.GetItemDurability(id) is { } d && d.CurrentDurability<d.MaxDurability)content+=62;
            _gearScroll=VaalaraChrome.BeginScroll(new Rect(left,top,inside+19,height-top-12),_gearScroll,new Rect(0,0,inside,content));
            try
            {
                Fill(new Rect(0,0,inside,108+choicesHeight),Edge);
                Fill(new Rect(1,1,inside-2,106+choicesHeight),new Color32(26,40,32,255));
                string title = AtSmith() ? T("R · Selecionar reparo", "R · Select repair") : T("Comparar equipamento","Compare equipment");
                if (FocusedRepair != null)
                    title = ResolveDisplayName(ItemInstanceIdUtility.GetItemId(FocusedRepair)) + " · " + _repairPrice +
                        T(" moedas · Enter para reparar", " coins · Enter to repair");
                Text(new Rect(12,8,inside-24,36),title,FocusedRepair == null ? 16 : 13,Amber,true);
                var select=new Rect(12,46,inside-24,44);
                VaalaraChrome.DrawButton(select);
                Text(new Rect(select.x+12,select.y,select.width-48,select.height),T("Escolher uma troca…","Choose a swap…"),14,Ink,true);
                Text(new Rect(select.xMax-24,select.y,20,select.height),"▾",14,Ink);
                if(GUI.Button(select,GUIContent.none,GUIStyle.none)){FocusedRepair=null;_gearChoicesOpen=!_gearChoicesOpen;}
                float y=95;
                if(_gearChoicesOpen)
                    foreach(var choice in _gearChoices)
                    {
                        var r=new Rect(12,y,inside-24,38);VaalaraChrome.DrawButton(r);
                        Text(new Rect(20,y,r.width-16,38),choice.label,14,Ink);
                        if(GUI.Button(r,GUIContent.none,GUIStyle.none)){_gearChoicesOpen=false;ReviewEquipment(choice.index,choice.slot);return;}y+=42;
                    }
                y=120+choicesHeight;
                Text(new Rect(0,y,inside,34),hasPrimary?T("Principal: ","Main hand: ")+primaryName+" · "+integrity+T(" de integridade"," integrity"):T("Mão principal vazia","Main hand empty"),15,Ink);
                y+=42;
                int card=0;
                bool Card(string title,string detail,bool enabled)
                {
                    float width=(inside-(columns-1)*7)/columns;
                    var r=new Rect((card%columns)*(width+7),y+(card/columns)*69,width,63);card++;
                    VaalaraChrome.DrawButton(r);Text(new Rect(r.x+14,r.y+6,width-28,24),title,15,enabled?Ink:Muted);
                    Text(new Rect(r.x+14,r.y+33,width-28,20),detail,12,enabled?Muted:Amber);
                    return enabled && GUI.Button(r,GUIContent.none,GUIStyle.none);
                }
                if(hasPrimary)
                {
                    Card(T("Principal · ","Main hand · ")+primaryName,T("Equipada","Equipped"),false);
                    if(secondaryOption)Card(T("Secundária · ","Off hand · ")+primaryName,T("Equipada na principal","Equipped in main hand"),false);
                }
                foreach(var choice in _gearChoices)
                {
                    if(choice.index<0)continue;
                    var owned=_equipmentManager.GetItemDurability(choice.instance);
                    string integrityText=T("Integridade ","Integrity ")+(owned?.CurrentDurability??100)+"/"+(owned?.MaxDurability??100);
                    if(Card(choice.label,integrityText,true)){ReviewEquipment(choice.index,choice.slot);return;}
                }
                y+=Mathf.CeilToInt((float)card/columns)*69+15;
                bool atSmith=AtSmith();
                var wallet=GameBootstrap.Instance?.PlayerManager as PlayerManager;
                foreach(var id in _gearOwnership)
                {
                    var durability=_equipmentManager.GetItemDurability(id);
                    if(durability==null || durability.CurrentDurability>=durability.MaxDurability ||
                        !_inventoryManager.TryGetItemData(ItemInstanceIdUtility.GetItemId(id),out var item) || string.IsNullOrEmpty(item.WeaponId))continue;
                    int cost=SmithCost(item.BaseValue,durability);
                    Text(new Rect(12,y,inside*.60f,30),ResolveDisplayName(item.Id)+" · "+durability.CurrentDurability+"/"+durability.MaxDurability,15,Ink,true);
                    Text(new Rect(12,y+27,inside*.60f,22),atSmith?cost+T(" moedas"," coins"):T("Visite o balcão da ferraria.","Visit the smith’s counter."),13,Muted);
                    if(Button(new Rect(inside*.63f,y+2,inside*.37f-12,43),T("Reparar","Repair"),atSmith && wallet!=null && wallet.CurrentGold>=cost))
                    {
                        FocusedRepair = null;
                        CommitSmithRepair(wallet,id,item.BaseValue,durability.CurrentDurability,cost);
                    }
                    y+=62;
                }
                var notes=new Rect(0,y,inside,43);
                VaalaraChrome.DrawButton(notes);
                Text(new Rect(14,y,inside-28,43),T("Anotar esta situação","Note this situation"),14,Ink);
                if(GUI.Button(notes,GUIContent.none,GUIStyle.none))
                    _gearNotebook=Runtime.Screens.VaalaraFieldNotes.OpenInventoryNote(()=>_gearNotebook=false);
            }
            finally{GUI.EndScrollView();}
        }

        private static bool AtSmith()
        {
            var player=PlayerController.ActiveInstance;
            var focus = player?.GetComponent<CindarsHope.Interaction.InteractionSystem>()?.GetCurrentInteractable();
            var merchant = focus is SceneManagement.PrototypeTownCounter counter
                ? NPC.Schedule.NpcScheduleService.Instance?.PresentedMerchant(counter.MerchantId)
                : focus as NpcShopController;
            var npc=merchant?.NpcData?.NpcId;
            return (npc=="npc_brumdar" || npc=="npc_shop_weapons_armor") &&
                CindarsHope.NPC.Schedule.NpcScheduleService.Instance?.IsAvailable(npc)==true;
        }

        internal static int SmithCost(int baseValue,DurabilityData durability)
        {
            float price=(baseValue>0?baseValue:35)*.25f*(1f-durability.DurabilityPercent)*(1f-NpcRepairDiscountState.PendingDiscountFraction);
            return Mathf.Max(1,Mathf.CeilToInt(price-.000001f));
        }

        private bool CommitSmithRepair(PlayerManager wallet,string instance,int value,int quotedDurability,int quotedCost)
        {
            var durability=_equipmentManager.GetItemDurability(instance);
            if(!AtSmith() || wallet==null || durability==null || durability.CurrentDurability!=quotedDurability || durability.CurrentDurability>=durability.MaxDurability ||
                SmithCost(value,durability)!=quotedCost || !wallet.TryStageGoldMutation(-quotedCost,out var debit))return false;
            _equipmentManager.DurabilityTracker.FullRepairEquipment(instance);
            if(durability.CurrentDurability!=durability.MaxDurability){wallet.TryRollbackGoldMutation(debit);return false;}
            NpcRepairDiscountState.Reset();
            return wallet.TryCommitGoldMutation(debit);
        }
    }
}
