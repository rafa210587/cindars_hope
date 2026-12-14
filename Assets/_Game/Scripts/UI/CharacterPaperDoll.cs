using CindarsHope.Equipment;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Player;
using CindarsHope.Player.Progression;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Localization;
using CindarsHope.UI.Equipment;
using UnityEngine;
using static CindarsHope.UI.VaalaraPanelStyle;

namespace CindarsHope.UI
{
    internal static class CharacterPaperDoll
    {
        internal static float Width => Narrow ? 396 : 1040;
        internal static float Height => Narrow ? 760 : 672;
        internal static float Scale(float height) => Mathf.Min((Screen.width-16f)/Width, (Screen.height-16f)/height, 1f);
        internal static Rect Stage => Narrow ? new Rect(15,105,353,201) : new Rect(25,117,465,256);
        internal static Rect Sidebar => Narrow ? new Rect(15,457,353,246) : new Rect(506,117,493,479);
        private static readonly EquipmentSlot[] Left = { EquipmentSlot.Accessory, EquipmentSlot.Chest, EquipmentSlot.RightHand, EquipmentSlot.Ring1 };
        private static readonly EquipmentSlot[] Right = { EquipmentSlot.Focus, EquipmentSlot.Shield, EquipmentSlot.LeftHand, EquipmentSlot.Ring2 };
        private static readonly int[] LeftSymbols = {0,1,2,3}, RightSymbols = {4,8,6,7};
        // Pixel masks for empty sockets follow the shape of the corresponding wearable.
        private static readonly string[] Masks = {"3c,7e,ff,ff,99,81,81,00","66,ff,ff,7e,7e,7e,7e,00","03,07,0e,1c,b8,70,78,88","18,3c,66,c3,c3,66,3c,00",
            "81,42,24,18,3c,7e,3c,18","7e,7e,7e,66,66,66,66,00","7e,ff,ff,ff,7e,3c,18,00","18,3c,66,c3,c3,66,3c,00","38,38,38,38,3c,3e,7f,00"};
        private static Texture2D[] _symbols;
        private static Sprite _body;
        private static Texture2D _scene, _vignette;
        private static float _nextSummaryRefresh;
        private static string _summaryHand, _summaryFocus, _summaryAmmo, _summaryLocale;
        private static string _lightDamage, _interval, _magicLabel, _magicValue, _manaCost;

        internal static EquipmentSlot Draw(EquipmentManager equipment, InventoryManager inventory, EquipmentSlot selected, bool interactive)
        {
            var area = Stage;
            if (!_body) _body = Resources.Load<Sprite>("PlayerSprites/idle/down/seq_0001");
            if (!_scene) _scene = Resources.Load<Texture2D>("Title/DuskRoad");
            Fill(area, Edge);
            var inside = new Rect(area.x + 2, area.y + 2, area.width - 4, area.height - 4);
            if (_scene) GUI.DrawTexture(inside, _scene, ScaleMode.ScaleAndCrop);
            // The reference darkens the lower edge of the road behind the level and sockets.
            if (!_vignette)
            {
                _vignette=new Texture2D(1,64,TextureFormat.RGBA32,false){hideFlags=HideFlags.HideAndDontSave,wrapMode=TextureWrapMode.Clamp};
                for(int stripe=0;stripe<64;stripe++)
                    _vignette.SetPixel(0,63-stripe,new Color(.07f,.14f,.10f,Mathf.Lerp(.20f,.94f,Mathf.Pow(stripe/63f,2))));
                _vignette.Apply(false,true);
            }
            GUI.DrawTexture(inside,_vignette);
            float tileW=Narrow?113:134, tileH=Narrow?35:46, margin=Narrow?8:13;
            float startY=area.y+margin, gap=Narrow?3:4;
            float size=Narrow?113:144;
            float figureY=startY+tileH*1.85f;
            Icon(new Rect(area.center.x-size/2,figureY-size/2,size,size),_body);
            var boot=GameBootstrap.Instance;
            var progress=boot?.PlayerProgressionManager as PlayerProgressionManager;
            float standingY=startY+3*tileH+(Narrow?-2:3);
            if(progress!=null)
            {
                Text(new Rect(area.center.x-60,standingY,120,22),T("Nível ","Level ")+progress.Level,16,Ink,true,TextAnchor.MiddleCenter);
                Text(new Rect(area.center.x-58,standingY+20,116,14),progress.CurrentXp+" / "+progress.XpToNextLevel+" XP",10,Ink,false,TextAnchor.MiddleCenter);
            }
            EquipmentSlot clicked=EquipmentSlot.None;
            for(int i=0;i<4;i++)
            {
                float y=startY+i*(tileH+gap);
                if(Socket(new Rect(area.x+margin,y,tileW,tileH),Left[i],LeftSymbols[i],equipment,inventory,selected,interactive))clicked=Left[i];
                if(Socket(new Rect(area.xMax-margin-tileW,y,tileW,tileH),Right[i],RightSymbols[i],equipment,inventory,selected,interactive))clicked=Right[i];
            }
            if(Socket(new Rect(area.center.x-tileW/2,area.yMax-margin-29,tileW,29),EquipmentSlot.Ammunition,5,equipment,inventory,selected,interactive))clicked=EquipmentSlot.Ammunition;
            var summary=new Rect(area.x,area.yMax,area.width,Narrow?139:205);
            Fill(summary,Edge);
            Fill(new Rect(summary.x+1,summary.y,summary.width-2,summary.height-1),new Color32(26,43,33,255));
            float sy=summary.y+7;
            void Meter(string label,int amount,int maximum,Color tone)
            {
                float start=summary.x+(Narrow?47:64),end=Narrow?summary.center.x-48:summary.xMax-77;
                Text(new Rect(summary.x+10,sy,54,20),label,12,Ink);
                Fill(new Rect(start,sy+9,end-start,4),Deep);
                Fill(new Rect(start,sy+9,(end-start)*Mathf.Clamp01(amount/(float)Mathf.Max(1,maximum)),4),tone);
                Text(new Rect(end+2,sy,Narrow?46:66,20),amount+" / "+maximum,Narrow?10:11,Ink,false,TextAnchor.MiddleRight);
                sy+=Narrow?18:24;
            }
            if(boot?.PlayerManager is PlayerManager player) Meter(T("Vida","Health"),player.CurrentHP,player.MaxHP,new Color32(193,136,116,255));
            if(boot?.StaminaManager is StaminaManager stamina) Meter(T("Vigor","Stamina"),stamina.CurrentStamina,stamina.MaxStamina,new Color32(172,197,136,255));
            if(boot?.ManaManager is ManaManager mana) Meter("Mana",mana.CurrentMana,mana.MaxMana,new Color32(150,191,204,255));
            Fill(new Rect(summary.x+10,sy+2,summary.width-20,1),Edge);
            var hunger=boot?.HungerManager as HungerManager;
            var conditions=CindarsHope.Player.Conditions.PlayerConditionService.Instance;
            var barrier=CindarsHope.Combat.Magic.PlayerBarrierState.ActiveInstance;
            int absorb=barrier!=null&&barrier.IsActive(Time.time)?barrier.RemainingAbsorb:0;
            float third=(summary.width-20)/3;
            var satiety=T("Saciedade ","Satiety ")+(hunger!=null?hunger.CurrentHunger+"/"+hunger.MaxHunger:"—");
            var fatigue=T("Fadiga ","Fatigue ")+(conditions!=null?Mathf.RoundToInt(conditions.CurrentFatigue)+"/100":"—");
            var protection=T("Barreira ","Barrier ")+absorb;
            if(Narrow)
            {
                Text(new Rect(summary.center.x+6,summary.y+4,third*1.46f,20),satiety+"  "+fatigue,10,Muted);
                Text(new Rect(summary.center.x+6,summary.y+23,third,18),protection,10,Muted);
            }
            else
            {
                Text(new Rect(summary.x+10,sy+5,third,24),satiety,11,Muted);
                Text(new Rect(summary.x+10+third,sy+5,third,24),fatigue,11,Muted,false,TextAnchor.MiddleCenter);
                Text(new Rect(summary.x+10+2*third,sy+5,third,24),protection,11,Muted,false,TextAnchor.MiddleRight);
            }
            {
                float tw=(summary.width-20)/3;
                void Stat(int column,string label,string amount,string detail,string iconId)
                {
                    float x=summary.x+10+tw*column,y=sy+(Narrow?6:34);
                    if(column>0)Fill(new Rect(x-4,y,1,65),Edge);
                    if(inventory!=null && inventory.TryGetItemData(ItemInstanceIdUtility.GetItemId(iconId),out var iconItem))
                        Icon(new Rect(x+tw-25,y+9,21,21),InventoryItemPresentation.Icon(iconItem));
                    Text(new Rect(x+3,y,tw-27,20),label,Narrow?11:12,Muted);
                    Text(new Rect(x+3,y+19,tw-8,29),amount,23,Amber,true);
                    Text(new Rect(x+3,y+45,tw-8,18),detail,Narrow?10:11,Muted);
                }
                var hand=equipment?.GetEquippedItem(EquipmentSlot.RightHand);
                var focus=equipment?.GetEquippedItem(EquipmentSlot.Focus);
                var ammo=equipment?.GetEquippedItem(EquipmentSlot.Ammunition);
                if(Time.unscaledTime>=_nextSummaryRefresh || hand!=_summaryHand || focus!=_summaryFocus || ammo!=_summaryAmmo || LocalizationService.Language!=_summaryLocale)
                {
                    _nextSummaryRefresh=Time.unscaledTime+.5f;
                    _summaryHand=hand;_summaryFocus=focus;_summaryAmmo=ammo;_summaryLocale=LocalizationService.Language;
                    _lightDamage=_interval=_magicValue=_manaCost="—";
                    _magicLabel=T("Dano mágico","Spell damage");
                    void Read(EquipmentSlot slot,string id)
                    {
                        if(string.IsNullOrEmpty(id) || inventory==null || !inventory.TryGetItemData(ItemInstanceIdUtility.GetItemId(id),out var item))return;
                        foreach(var row in CharacterSwapProjection.Build(slot,id,item,equipment,inventory,boot?.WeaponDatabase,progress))
                        {
                            if(!row.BeforeAvailable)continue;
                            var value=row.Before.ToString("0.##",LocalizationService.IsEnglish?System.Globalization.CultureInfo.InvariantCulture:System.Globalization.CultureInfo.GetCultureInfo("pt-BR"));
                            switch(row.Key)
                            {
                                case "light": case "shot": _lightDamage=value;break;
                                case "interval": _interval=value+" s";break;
                                case "spell": _magicLabel=row.Label;_magicValue=value;break;
                                case "mana": _manaCost=value;break;
                            }
                        }
                    }
                    Read(EquipmentSlot.RightHand,hand);
                    Read(EquipmentSlot.Focus,focus);
                    foreach(var row in CharacterSwapProjection.PreparedSpellStats())
                    {
                        var value=row.Before.ToString("0.##",LocalizationService.IsEnglish?System.Globalization.CultureInfo.InvariantCulture:System.Globalization.CultureInfo.GetCultureInfo("pt-BR"));
                        if(row.Key=="spell"){_magicLabel=row.Label;_magicValue=value;}
                        if(row.Key=="mana")_manaCost=value;
                    }
                }
                Stat(0,T("Golpe leve","Light attack"),_lightDamage,_interval+T(" por golpe"," per hit"),hand??"item_weapon_sword_iron");
                Stat(1,T("Proteção","Defense"),CindarsHope.Combat.PlayerDamageReceiver.DefenseSource?.Invoke().ToString()??"—",
                    Mathf.RoundToInt((equipment?.CurrentProtection.PhysicalResistance??0)*100)+"%"+T(" res. física"," phys. resist."),equipment?.GetEquippedItem(EquipmentSlot.Shield)??"item_shield_buckler");
                Stat(2,_magicLabel,_magicValue,_manaCost+" mana",focus??"item_essence_arcane");
            }
            return clicked;
        }

        private static bool Socket(Rect r, EquipmentSlot slot, int symbol, EquipmentManager equipment, InventoryManager inventory, EquipmentSlot selected, bool interactive)
        {
            string instance = equipment?.GetEquippedItem(slot);
            bool equipped = !string.IsNullOrEmpty(instance);
            Fill(r, slot == selected ? Amber : equipped ? Muted : Edge);
            Fill(new Rect(r.x+1,r.y+1,r.width-2,r.height-2), slot == selected ? Selection : Deep);
            float side = Narrow ? 21 : 27;
            Rect icon = new Rect(r.x + 4, r.center.y - side/2, side, side);
            string itemName = null;
            if (equipped && inventory != null && inventory.TryGetItemData(ItemInstanceIdUtility.GetItemId(instance), out var item))
            {
                Icon(icon, InventoryItemPresentation.Icon(item));
                itemName = InventoryItemPresentation.Name(item, LocalizationService.IsEnglish);
            }
            else
            {
                string example=slot switch
                {
                    EquipmentSlot.Chest=>"item_armor_light_leather",EquipmentSlot.Accessory=>"item_acc_amulet_anya",
                    EquipmentSlot.RightHand=>"item_weapon_sword_iron",EquipmentSlot.LeftHand=>"item_weapon_dagger_copper",
                    EquipmentSlot.Ammunition=>"item_ammo_arrow_wood",EquipmentSlot.Focus=>"wand_spark",EquipmentSlot.Shield=>"item_shield_buckler",
                    EquipmentSlot.Ring1 or EquipmentSlot.Ring2=>"item_acc_ring_thoren",_=>null
                };
                if(example!=null && inventory!=null && inventory.TryGetItemData(example,out var exemplar))
                {
                    var tone=GUI.color;GUI.color=new Color(.72f,.76f,.70f,.45f);
                    Icon(icon,InventoryItemPresentation.Icon(exemplar));GUI.color=tone;
                }
                else
                {
                    EnsureSymbols();
                    float glyph=Narrow?15:21;
                    GUI.DrawTexture(new Rect(icon.center.x-glyph/2,icon.center.y-glyph/2,glyph,glyph),_symbols[symbol]);
                }
            }
            var label = InventoryPanelController.EquipmentLabel(slot.ToString());
            var caption = new Rect(icon.xMax+4, r.y+1, r.xMax-icon.xMax-6, r.height-2);
            if (itemName == null) Text(caption, label, Narrow ? 10 : 11, Muted);
            else
            {
                Text(new Rect(caption.x,caption.y,caption.width,Narrow ? 10 : 12),label,Narrow ? 9 : 10,Amber);
                caption.yMin += Narrow ? 10 : 12;
                Text(caption,itemName,Narrow ? 11 : 12,Ink,true);
            }
            return interactive && GUI.Button(r,GUIContent.none,GUIStyle.none);
        }

        private static void EnsureSymbols()
        {
            if (_symbols != null) return;
            _symbols = new Texture2D[Masks.Length];
            for (int i=0;i<Masks.Length;i++)
            {
                var texture = new Texture2D(8,8,TextureFormat.RGBA32,false) { filterMode=FilterMode.Point, hideFlags=HideFlags.HideAndDontSave };
                var rows = Masks[i].Split(',');
                for (int y=0;y<8;y++)
                {
                    int bits=System.Convert.ToByte(rows[y],16);
                    for (int x=0;x<8;x++) texture.SetPixel(x,7-y,(bits & (128>>x)) != 0 ? new Color32(133,154,138,255) : Color.clear);
                }
                texture.Apply(false,true);
                _symbols[i]=texture;
            }
        }
    }
}
