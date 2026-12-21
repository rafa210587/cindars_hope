using System.Collections.Generic;
using System.Globalization;
using CindarsHope.Combat;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Equipment;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Localization;
using CindarsHope.Player;
using CindarsHope.Player.Progression;
using CindarsHope.UI.Equipment;
using UnityEngine;
using static CindarsHope.UI.VaalaraPanelStyle;

namespace CindarsHope.UI.Character
{
    public sealed partial class CharacterEquipmentPanelController
    {
        private bool _showCombatStats;
        private Vector2 _statsScroll;
        private readonly List<(string Label, string Value)> _combatRows = new List<(string, string)>();

        private bool _statsDirty;
        private int _weaponRowStart;
        private int _statTab, _slotPicker=-1;
        private readonly List<(int Tab,string Label,string Value)> _metrics=new();
        private Sprite _portrait;
        private Texture2D _landscape;
        private readonly List<(EquipmentSlot Slot, string Name, Sprite Icon, int Start, int End)> _hands = new();
        private readonly List<(string Label, int Current, int Max, Color Color)> _vitals = new();
        private string _className;
        private int _level;
        private void MarkCombatStatsDirty<T>(T change) => _statsDirty = _showCombatStats;
        private void LoadSheetArtwork()
        {
            if (_portrait == null) _portrait = Resources.Load<Sprite>("PlayerSprites/idle/down/seq_0001");
            if (_landscape == null) _landscape = Resources.Load<Texture2D>("Title/DuskRoad");
        }
        internal static void ShowBattleStats()=>_instance?.OpenCombatStats();
        private void OpenCombatStats()
        {
            _statsScroll = Vector2.zero;
            _showCombatStats = true;
            _statTab=0; _slotPicker=-1;
            RefreshCombatStats();
        }

        private void RefreshCombatStats()
        {
            _statsDirty = false;
            _combatRows.Clear();
            _metrics.Clear();
            _hands.Clear();
            _vitals.Clear();

            var boot = GameBootstrap.Instance;
            var mover = PlayerController.ActiveInstance;
            var attack = mover != null ? mover.GetComponent<PlayerAttackController>() : null;
            var culture = LocalizationService.IsEnglish ? CultureInfo.InvariantCulture : CultureInfo.GetCultureInfo("pt-BR");
            string Number(float n) => n.ToString("0.##", culture);

            var progression = boot?.PlayerProgressionManager as PlayerProgressionManager;
            _level = progression?.Level ?? 0;
            _className = LocalizationService.Get(InferredClassRuntime.CurrentProfile.TitleId);
            void Vital(string label, int current, int max, Color color)
            {
                _vitals.Add((label, current, max, color));
                _combatRows.Add((label, current + " / " + max));
            }
            if (boot?.PlayerManager is PlayerManager player)
                Vital(T("Vida", "Health"), player.CurrentHP, player.MaxHP, new Color32(226, 128, 104, 255));
            if (boot?.ManaManager is ManaManager mana)
                Vital("Mana", mana.CurrentMana, mana.MaxMana, new Color32(117, 180, 219, 255));
            if (boot?.StaminaManager is StaminaManager stamina)
                Vital(T("Vigor", "Stamina"), stamina.CurrentStamina, stamina.MaxStamina, new Color32(167, 196, 123, 255));
            if (mover != null)
                _combatRows.Add((T("Velocidade de movimento", "Movement speed"), Number(mover.CurrentMoveSpeed) + " u/s"));
            if (PlayerDamageReceiver.DefenseSource != null)
                _combatRows.Add((T("Defesa", "Defense"), Number(PlayerDamageReceiver.DefenseSource())));
            if (attack != null && attack.FlatSpellDamageBonus.HasValue)
                _combatRows.Add((T("Bônus fixo de dano mágico", "Flat spell damage bonus"), Number(attack.FlatSpellDamageBonus.Value)));
            string Resistance(DamageType type) => Number(ResistanceProvider.Source?.Invoke(type) ?? 0);
            _combatRows.Add((T("Resistência ao fogo", "Fire resistance"), Resistance(DamageType.Fire)));
            _combatRows.Add((T("Resistência ao gelo", "Ice resistance"), Resistance(DamageType.Ice)));
            _combatRows.Add((T("Resistência a toxinas", "Toxic resistance"), Resistance(DamageType.Toxic)));

            if(EquipmentManager.Instance!=null)
            {
                var profile=EquipmentManager.Instance.CurrentProtection;
                _combatRows.Add((T("Resistência física","Physical resistance"),Number(profile.PhysicalResistance*100)+"%"));
                _combatRows.Add((T("Absorção da guarda","Guard absorption"),Number(50+profile.GuardBonus*100)+"%"));
                _combatRows.Add((T("Regeneração de vigor","Stamina regeneration"),Number(profile.RegenFactor*100)+"%"));
            }
            _weaponRowStart = _combatRows.Count;
            var equipment = EquipmentManager.Instance;
            var inventory = boot?.InventoryManager as InventoryManager;
            if (equipment == null || inventory == null) return;
            foreach (var hand in new[] { EquipmentSlot.RightHand, EquipmentSlot.LeftHand, EquipmentSlot.Focus, EquipmentSlot.Ammunition })
            {
                var id = equipment.GetEquippedItem(hand);
                if (string.IsNullOrEmpty(id) || !inventory.TryGetItemData(ItemInstanceIdUtility.GetItemId(id), out var item)) continue;
                var rows = CharacterSwapProjection.Build(hand, id, item, equipment, inventory, boot.WeaponDatabase,
                    boot.PlayerProgressionManager as PlayerProgressionManager);
                int start = _combatRows.Count;
                foreach (var row in rows)
                    if (row.BeforeAvailable && !row.IsDurability)
                        _combatRows.Add((row.Label, Number(row.Before) + (row.Unit.Length == 0 ? "" : " " + row.Unit)));
                _hands.Add((hand, InventoryItemPresentation.Name(item, LocalizationService.IsEnglish), InventoryItemPresentation.Icon(item), start, _combatRows.Count));
            }
            void Metric(int tab,string label,string value)=>_metrics.Add((tab,label,value));
            foreach(var hand in _hands)
                for(int i=hand.Start;i<hand.End;i++)
                {
                    var row=_combatRows[i];int split=row.Label.IndexOf(" · ",System.StringComparison.Ordinal);
                    if(hand.Slot==EquipmentSlot.Ammunition)continue;
                    string caption=split>=0?row.Label.Substring(split+3):row.Label;
                    if(caption==T("Dano da arma · golpe leve","Weapon damage · light hit"))caption=T("Dano leve bruto","Raw light damage");
                    if(caption==T("Dano da arma · golpe pesado","Weapon damage · heavy hit"))caption=T("Dano pesado bruto","Raw heavy damage");
                    if(caption==T("Intervalo de ataques","Attack interval"))caption=T("Intervalo entre golpes leves","Light attack interval");
                    if(caption==T("Alcance da arma","Weapon reach"))caption=T("Alcance do golpe","Attack reach");
                    Metric(hand.Slot==EquipmentSlot.Focus?1:0,caption,row.Value);
                }
            if(string.IsNullOrEmpty(equipment.GetEquippedItem(EquipmentSlot.Focus)))
                foreach(var row in CharacterSwapProjection.PreparedSpellStats())
                    Metric(1,row.Label,Number(row.Before)+(string.IsNullOrEmpty(row.Unit)?"":" "+row.Unit));
            _metrics.Insert(Mathf.Min(2,_metrics.Count),(0,T("Chance básica de crítico","Base critical chance"),Number(PlayerCombatStatsProvider.BaseCritChance*100)+"%"));
            var weapon=equipment.GetEquippedItem(EquipmentSlot.RightHand);
            var wear=string.IsNullOrEmpty(weapon)?null:equipment.DurabilityTracker?.GetDurability(weapon);
            if(wear!=null)
            {
                Metric(0,T("Integridade da arma","Weapon durability"),wear.CurrentDurability.ToString());
                Metric(0,T("Integridade máxima da arma","Maximum weapon durability"),wear.MaxDurability.ToString());
            }
            foreach(var vital in _vitals)Metric(2,vital.Label,vital.Current+" / "+vital.Max);
            for(int i=_vitals.Count;i<_weaponRowStart;i++)
            {
                var row=_combatRows[i];
                int tab=row.Label==T("Velocidade de movimento","Movement speed")?4:row.Label==T("Regeneração de vigor","Stamina regeneration")?2:
                    row.Label==T("Bônus fixo de dano mágico","Flat spell damage bonus")?1:3;
                Metric(tab,row.Label,row.Value);
            }
            float dodgeDiscount=equipment.AccessoryRouter?.GetModifier(AccessoryEffectType.DashDodgeStaminaReductionPercent)??0f;
            Metric(4,T("Vigor por esquiva","Dodge stamina cost"),Number(DodgeCostModifierProvider.StaminaCost(dodgeDiscount,DodgeCostModifierProvider.ResolveCurrent())));
            Metric(5,T("Bônus de ouro","Gold bonus"),Number((equipment.AccessoryRouter?.GetModifier(AccessoryEffectType.GoldGainPercent)??0)*100)+"%");
            var barrier=CindarsHope.Combat.Magic.PlayerBarrierState.ActiveInstance;
            if(barrier!=null && barrier.IsActive(Time.time))Metric(6,T("Barreira","Barrier"),barrier.RemainingAbsorb.ToString());
            if(boot.StatusEffectManager is CindarsHope.Player.StatusEffectManager effects)
                foreach(var pair in effects.ActiveEffects)
                {
                    string label=LocalizationService.Display(pair.Key.Replace('_',' '));
                    if(boot.StatusEffectDatabase!=null && boot.StatusEffectDatabase.TryGetById(pair.Key,out var entry))
                        label=LocalizationService.Display(entry.DisplayName);
                    float seconds=effects.GetEffectRemainingSeconds(pair.Key);
                    if(inventory.TryGetItemData(pair.Key,out var food) && food.FoodBuffHours>0)
                        Metric(6,InventoryItemPresentation.Name(food,LocalizationService.IsEnglish),
                            Mathf.CeilToInt(seconds/(boot.GameTimeManager.CurrentPhaseDurationSeconds/12f))+" h");
                    else Metric(6,label,Number(seconds)+" s");
                }
        }

        private void DrawCombatStats(float width,float height)
        {
            if (_statsDirty) RefreshCombatStats();
            var boot=GameBootstrap.Instance;
            var equipment=EquipmentManager.Instance;
            var skills=CindarsHope.Skills.SkillTreeManager.Instance;
            var book=CindarsHope.Magic.PlayerSpellbook.Instance;
            float left=Narrow?14:25, available=width-left-(Narrow?20:40), inset=13;
            float top=Narrow?88:99;
            string[] tabs={T("Ataque","Attack"),T("Magia","Magic"),T("Vitais","Vitals"),T("Defesa","Defense"),T("Mobilidade","Mobility"),T("Comércio","Trade"),T("Efeitos","Effects")};
            float[] tabWidths={65,59,52,63,93,81,62};
            int cols=Narrow?2:5,count=0;
            foreach(var row in _metrics)if(row.Tab==_statTab)count++;
            float cardHeight=(Narrow?143:116)+Mathf.Max(1,Mathf.CeilToInt(count/(float)cols))*60;
            float inner=available-2*inset;
            var viewport=new Rect(left,top,available+18,height-top-2);
            float dropdownH=PreparationOptionsHeight();
            _statsScroll=GUI.BeginScrollView(viewport,_statsScroll,new Rect(0,0,available,cardHeight+340+dropdownH),false,false,GUIStyle.none,GUIStyle.none);
            try
            {
                Outline(new Rect(0,0,available,cardHeight));
                var fold=new Rect(inset,4,inner,45);
                Text(fold,"▾  "+T("Atributos do personagem","Character attributes"),15,Amber,true);
                if(GUI.Button(fold,GUIContent.none,GUIStyle.none)){_showCombatStats=false;return;}
                float x=inset,y=59;
                for(int i=0;i<tabs.Length;i++)
                {
                    if(x+tabWidths[i]>available-inset){x=inset;y+=35;}
                    var tab=new Rect(x,y,tabWidths[i],32);
                    if(i==_statTab)Fill(tab,new Color32(214,191,131,255));else VaalaraChrome.DrawButton(tab);
                    Text(tab,tabs[i],14,i==_statTab?Deep:Ink,false,TextAnchor.MiddleCenter);
                    if(GUI.Button(tab,GUIContent.none,GUIStyle.none))_statTab=i;
                    x+=tabWidths[i]+4;
                }
                y+=42;Fill(new Rect(inset,y,inner,1),Edge);y+=10;
                int n=0;float cell=(inner-6*(cols-1))/cols;
                foreach(var row in _metrics)
                {
                    if(row.Tab!=_statTab)continue;
                    var r=new Rect(inset+n%cols*(cell+6),y+n/cols*60,cell,54);
                    Fill(r,new Color32(32,51,40,255));Fill(new Rect(r.x,r.y,2,r.height),new Color32(128,123,86,255));
                    Text(new Rect(r.x+10,r.y+3,cell-15,25),row.Value,20,Amber,true);
                    Text(new Rect(r.x+10,r.y+25,cell-15,27),row.Label,12,Ink);n++;
                }
                if(n==0)Text(new Rect(inset,y,inner,44),_statTab==6?T("Nenhum efeito ativo.","No active effects."):T("Nenhum dado disponível.","No data available."),14,Muted);
                DrawPreparation(new Rect(0,cardHeight+16,available,315+dropdownH));
            }
            finally{GUI.EndScrollView();}
        }

        internal static float PreparationHeight => 315+(_instance?.PreparationOptionsHeight()??0f);
        private float PreparationOptionsHeight()
        {
            var book=CindarsHope.Magic.PlayerSpellbook.Instance;
            var boot=GameBootstrap.Instance;var skills=CindarsHope.Skills.SkillTreeManager.Instance;
            int optionCount=0;
            if(_slotPicker==4 && boot?.SpellDatabase!=null && book!=null)
            {foreach(var spellOption in boot.SpellDatabase.All)if(spellOption!=null && book.CanCast(spellOption.Id))optionCount++;}
            else if(_slotPicker>=0 && skills!=null)
            {optionCount=1;foreach(var item in skills.NodeIndex)if(skills.GetRank(item.Key)>0 && !string.IsNullOrEmpty(item.Value.UnlockedSkillActionId))optionCount++;}
            return optionCount*33;
        }
        internal static void DrawPreparation(Rect area)
        {
            if(_instance!=null)_instance.DrawPreparationControls(area);
        }
        private void CycleSpell()
        {
            var book = CindarsHope.Magic.PlayerSpellbook.Instance;
            var spells = GameBootstrap.Instance?.SpellDatabase;
            if (book == null || spells == null) return;
            string first = null, next = null;
            bool found = false;
            foreach (var entry in spells.All)
            {
                if (entry == null || !book.CanCast(entry.Id)) continue;
                first ??= entry.Id;
                if (found) { next = entry.Id; break; }
                found = entry.Id == book.PreparedSpellId;
            }
            if (first == null || !book.TryPrepare(next ?? first)) return;
            _slotPicker = -1;
            _statsDirty = true;
        }

        private void DrawPreparationControls(Rect area)
        {
            var boot=GameBootstrap.Instance;
            var book=CindarsHope.Magic.PlayerSpellbook.Instance;var skills=CindarsHope.Skills.SkillTreeManager.Instance;
            float available=area.width,inset=12,inner=available-24,dropdownH=PreparationOptionsHeight();
            GUI.BeginGroup(area);
            try
            {
                float sy=0;
                Outline(new Rect(0,sy,available,315+dropdownH));
                Text(new Rect(inset,sy+13,inner,32),T("Magia preparada","Prepared magic") + (_showCombatStats ? " [Tab]" : ""),14,Amber);
                var prepared=book?.PreparedSpellId;
                var db=boot?.SpellDatabase;
                CindarsHope.Combat.Magic.SpellDataSO spell=null;
                if(!string.IsNullOrEmpty(prepared))db?.TryGetById(prepared,out spell);
                var choose=new Rect(inset,sy+48,inner,43);
                if(Select(choose,spell!=null?SpellName(spell):T("Vazio","Empty")))_slotPicker=_slotPicker==4?-1:4;
                Text(new Rect(inset,sy+90,inner,25),spell!=null?spell.ManaCost+" mana · "+spell.CooldownSeconds.ToString("0.##")+" s "+T("de recarga","cooldown"):"",12,Muted);
                sy+=117;
                if(_slotPicker==4 && db!=null && book!=null)
                {
                    foreach(var entry in db.All)
                    {
                        if(entry==null || !book.CanCast(entry.Id))continue;
                        if(Select(new Rect(inset,sy,inner,31),SpellName(entry))){book.TryPrepare(entry.Id);_slotPicker=-1;_statsDirty=true;}sy+=33;
                    }
                }
                Text(new Rect(inset,sy,inner,34),T("Habilidades equipadas","Equipped skills"),22,Amber,true);sy+=40;
                for(int i=0;i<4;i++)
                {
                    float col=(inner-8)/2,xx=inset+i%2*(col+8),yy=sy+i/2*86;
                    Text(new Rect(xx,yy,col,23),T("Atalho ","Shortcut ")+(i+1),14,Amber);
                    var action=skills?.State?.GetActiveSlotSkillActionId(i);
                    var name=T("Vazio","Empty");
                    if(!string.IsNullOrEmpty(action)&&skills.ActionIndex.TryGetValue(action,out var entry))name=LocalizationService.Display(entry.DisplayName);
                    if(Select(new Rect(xx,yy+24,col,42),name))_slotPicker=_slotPicker==i?-1:i;
                }
                if(_slotPicker>=0&&_slotPicker<4&&skills!=null)
                {
                    float yy=sy+164;
                    if(Select(new Rect(inset,yy,inner,31),T("Vazio","Empty"))){skills.TryClearActiveSlot(_slotPicker);_slotPicker=-1;return;}
                    foreach(var pair in skills.NodeIndex)
                    {
                        var node=pair.Value;
                        if(skills.GetRank(pair.Key)<=0 || string.IsNullOrEmpty(node.UnlockedSkillActionId) || !skills.ActionIndex.TryGetValue(node.UnlockedSkillActionId,out var entry))continue;
                        yy+=33;
                        if(Select(new Rect(inset,yy,inner,31),LocalizationService.Display(entry.DisplayName))){skills.TryAssignActiveSlot(_slotPicker,node.UnlockedSkillActionId);_slotPicker=-1;break;}
                    }
                }
            }
            finally{GUI.EndGroup();}
        }
        private static string SpellName(CindarsHope.Combat.Magic.SpellDataSO spell) =>
            spell.Id=="arcane_projectile"?T("Projétil arcano","Arcane Bolt"):LocalizationService.Display(spell.SpellName);
        private static void Outline(Rect box){Fill(box,Edge);Fill(new Rect(box.x+1,box.y+1,box.width-2,box.height-2),new Color32(23,36,29,255));}
        private static bool Select(Rect r,string name){VaalaraChrome.DrawButton(r);Text(new Rect(r.x+12,r.y,r.width-34,r.height),name,14,Ink);Text(new Rect(r.xMax-24,r.y,19,r.height),"▾",14,Muted);return GUI.Button(r,GUIContent.none,GUIStyle.none);}
    }
}
