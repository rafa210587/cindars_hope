using System;
using System.Collections.Generic;
using System.Globalization;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Inventory;
using CindarsHope.Localization;
using CindarsHope.Skills;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;
using static CindarsHope.UI.Shop.ShopPanelLayoutUtility;

namespace CindarsHope.UI.Skills
{
    internal sealed class SkillTreeLearningView
    {
        private static readonly Color Deep=new Color32(16,29,24,255),Ink=new Color32(29,42,35,255),Paper=new Color32(243,235,209,255),
            Moss=new Color32(53,74,56,255),Amber=new Color32(235,195,129,255),Muted=new Color32(188,199,177,255),
            Learned=new Color32(168,216,165,255),Blocked=new Color32(250,174,151,255);
        private readonly LedgerMasthead _header;
        private readonly GameObject _root;
        private readonly RectTransform _panel,_tabs,_choiceArea;
        private readonly Image _crest,_card,_selectedIcon,_ledger;
        private readonly Text _caption,_title,_points,_listTitle,_type,_name,_rank,_quote,_feedback,_confirmLabel,_slotsLabel,_backLabel;
        private readonly List<Button> _treeButtons=new List<Button>(),_nodeButtons=new List<Button>();
        private readonly List<Text> _nodeRanks=new List<Text>();
        private readonly ScrollRect _list,_details;
        private readonly Button _confirm,_slots,_back;
        private readonly GameObject _slotsPanel;
        private readonly Text _slotsHelp;
        private readonly Button[] _equip=new Button[4];
        private readonly Text[] _equipText=new Text[4];
        private readonly Action<int> _selectTree,_selectNode;
        private readonly Action<string> _chooseVariant;
        private GameObject _previousFocus,_inputHost;
        private Vector2 _size;
        private bool _wide,_pickerOpen;
        internal bool Writing {get;private set;}
        private readonly RectTransform _tabStrip;
        private readonly ScrollRect _tabScroll;
        private readonly Button _picker,_notes;
        private readonly Text _pickerText,_noteText;

        private string _visibleNode;
        private static string T(string pt,string en)=>LocalizationService.Text(pt,en);
        private static string Name(SkillNodeDataSO node)=>LocalizationService.Display(node.DisplayName);

        internal SkillTreeLearningView(Transform host,Action<int> tree,Action<int> node,Action<string> variant,Action confirm,
            Action close,Action slots,Action<int> assign)
        {
            _selectTree=tree;_selectNode=node;_chooseVariant=variant;
            _root=new GameObject("SkillLearningCanvas",typeof(RectTransform),typeof(Canvas),typeof(GraphicRaycaster));
            if(host.gameObject.scene.IsValid())UnityEngine.SceneManagement.SceneManager.MoveGameObjectToScene(_root,host.gameObject.scene);
            var canvas=_root.GetComponent<Canvas>();canvas.renderMode=RenderMode.ScreenSpaceOverlay;canvas.sortingOrder=5100;
            var shade=MakePlate(_root.transform,"Shade",new Color(.035f,.07f,.05f,.70f));
            shade.raycastTarget=true;Place(shade.rectTransform,0,0,1,1);
            _panel=MakePlate(shade.transform,"SkillBook",Ink).rectTransform;
            _header=new LedgerMasthead(_panel,965,"Habilidades","Skills","VAALARA","VAALARA",close);
            _crest=MakePlate(_panel,"TreeCrest",Color.white);_crest.preserveAspect=true;
            _caption=MakeLabel(_panel,"Caption",13,Amber);
            _title=MakeLabel(_panel,"Title",27,Paper);_title.font=CindarsHope.Core.VaalaraType.Heading;_title.fontStyle=FontStyle.Bold;
            _points=MakeLabel(_panel,"AvailablePoints",17,Amber);_points.font=CindarsHope.Core.VaalaraType.Heading;_points.alignment=TextAnchor.MiddleRight;
            _tabs=MakePlate(_panel,"Trees",Deep).rectTransform;
            _tabs.gameObject.AddComponent<RectMask2D>();
            _tabScroll=_tabs.gameObject.AddComponent<ScrollRect>();_tabScroll.viewport=_tabs;_tabScroll.vertical=false;
            _tabScroll.movementType=ScrollRect.MovementType.Clamped;
            _tabStrip=MakePlate(_tabs,"TabStrip",Deep).rectTransform;_tabScroll.content=_tabStrip;
            _picker=Control(_panel,"ChooseSkill",Ink,Paper,out _pickerText,()=>{_pickerOpen=!_pickerOpen;RefreshPicker();});
            VaalaraChrome.Button((Image)_picker.targetGraphic);
            _notes=Control(_panel,"Notes",Ink,Paper,out _noteText,OpenNotes);
            VaalaraChrome.Button((Image)_notes.targetGraphic);
            _listTitle=MakeLabel(_panel,"ListHeading",16,Amber);
            _list=Scroll(_panel,"Nodes",true);
            _ledger=MakePlate(_panel,"TrainingLedger",new Color32(124,120,82,255));
            var paper=MakePlate(_ledger.transform,"WritingSurface",new Color32(32,49,39,255));
            Place(paper.rectTransform,0,0,1,1);paper.rectTransform.offsetMin=new Vector2(1,1);paper.rectTransform.offsetMax=new Vector2(-1,-3);
            _card=MakePlate(_panel,"ChosenSkill",new Color32(32,49,39,255));
            _selectedIcon=MakePlate(_card.transform,"Icon",Color.white);_selectedIcon.preserveAspect=true;
            Place(_selectedIcon.rectTransform,.009f,.33f,.077f,.93f);
            _type=MakeLabel(_card.transform,"Kind",13,Amber);Place(_type.rectTransform,.09f,.67f,.98f,.98f);
            _name=MakeLabel(_card.transform,"Name",20,Paper);_name.font=CindarsHope.Core.VaalaraType.Heading;_name.fontStyle=FontStyle.Bold;Place(_name.rectTransform,.09f,.31f,.98f,.72f);
            _rank=MakeLabel(_card.transform,"Rank",14,Paper);Place(_rank.rectTransform,.012f,.005f,.98f,.30f);
            _details=Scroll(_panel,"EffectsAndRequirements",true);
            _choiceArea=MakePlate(_panel,"Variants",Deep).rectTransform;
            _quote=MakeLabel(_panel,"CostAndBalance",17,Paper);_quote.fontStyle=FontStyle.Bold;
            _feedback=MakeLabel(_panel,"Feedback",13,Amber);
            _back=Control(_panel,"Back",Moss,Paper,out _backLabel,close);
            _slots=Control(_panel,"Shortcuts",Moss,Paper,out _slotsLabel,slots);
            _confirm=Control(_panel,"ConfirmUpgrade",Amber,Ink,out _confirmLabel,confirm);_confirmLabel.fontStyle=FontStyle.Bold;
            VaalaraChrome.Primary((Image)_confirm.targetGraphic);
            VaalaraChrome.Button((Image)_slots.targetGraphic);VaalaraChrome.Button((Image)_back.targetGraphic);
            var cover=MakePlate(_panel,"ActiveAbilities",Ink);cover.raycastTarget=true;_slotsPanel=cover.gameObject;
            Place(cover.rectTransform,.02f,.15f,.98f,.82f);
            _slotsHelp=MakeLabel(cover.transform,"Heading",17,Amber);Place(_slotsHelp.rectTransform,.025f,.81f,.975f,.985f);
            for(int i=0;i<4;i++)
            {
                int idx=i;
                _equip[i]=Control(cover.transform,"Slot"+(i+1),Moss,Paper,out _equipText[i],()=>assign(idx));
                Place((RectTransform)_equip[i].transform,.025f,.62f-i*.175f,.975f,.77f-i*.175f);
            }
            _slotsPanel.SetActive(false);
            _root.SetActive(false);
        }

        internal void Show()
        {
            _previousFocus=EventSystem.current?.currentSelectedGameObject;
            if(_inputHost!=null)_inputHost.SetActive(EventSystem.current==null);
            _pickerOpen=false;_size=Vector2.zero;
            _root.SetActive(true);
            if(EventSystem.current==null)
            {
                _inputHost=new GameObject("SkillsEventSystem",typeof(EventSystem),typeof(StandaloneInputModule));
                _inputHost.transform.SetParent(_root.transform,false);
            }
            _back.Select();UpdateLayout();
        }
        internal void Hide()
        {
            if(_root==null)return;
            if(EventSystem.current?.currentSelectedGameObject!=null && EventSystem.current.currentSelectedGameObject.transform.IsChildOf(_root.transform))
                EventSystem.current.SetSelectedGameObject(null);
            _root.SetActive(false);
            if(_previousFocus!=null && _previousFocus.activeInHierarchy)EventSystem.current?.SetSelectedGameObject(_previousFocus);
            _previousFocus=null;
        }
        internal void Dispose(){if(_root!=null)UnityEngine.Object.Destroy(_root);}
        internal void SubmitFocused()
        {
            var e=EventSystem.current;
            var target=e?.currentSelectedGameObject;
            if(target!=null && target.transform.IsChildOf(_root.transform))ExecuteEvents.Execute(target,new BaseEventData(e),ExecuteEvents.submitHandler);
        }

        private static string TreeName(SkillTreeDataSO tree)=>tree.TreeId switch {
            "melee"=>T("Corpo a corpo","Melee"),"ranged"=>T("À distância","Ranged"),"magic"=>T("Magia","Magic"),
            "survival"=>T("Sobrevivência","Survival"),"crafting"=>T("Ofícios","Crafting"),_=>LocalizationService.Display(tree.DisplayName)};

        private static Sprite Icon(SkillTreeDataSO tree,SkillNodeDataSO node=null)
        {
            if(node!=null && node.Icon!=null)return node.Icon;
            if(node!=null && !string.IsNullOrEmpty(node.UnlockedSkillActionId) && SkillTreeManager.Instance.ActionIndex.TryGetValue(node.UnlockedSkillActionId,out var action) && action.Icon!=null)return action.Icon;
            string id=tree.TreeId switch {"melee"=>"item_shop_weapon_sword_iron","ranged"=>"item_weapon_bow_wood","magic"=>"item_weapon_staff_apprentice","survival"=>"item_consumable_food_bread","crafting"=>"item_weapon_hammer_iron",_=>""};
            var inventory=GameBootstrap.Instance?.InventoryManager as InventoryManager;
            return inventory!=null && inventory.TryGetItemData(id,out var item)?InventoryItemPresentation.Icon(item):null;
        }

        private static void Clear(Transform content)
        {
            for(int i=content.childCount-1;i>=0;i--)
            {
                var obj=content.GetChild(i).gameObject;
                obj.SetActive(false);obj.transform.SetParent(null,false);UnityEngine.Object.Destroy(obj);
            }
        }

        internal void Trees(IReadOnlyList<SkillTreeDataSO> trees)
        {
            Clear(_tabStrip);_treeButtons.Clear();
            for(int i=0;i<trees.Count;i++)
            {
                int index=i;
                var tree=trees[i];
                var button=Control(_tabStrip,tree.TreeId,Moss,Paper,out var label,()=>_selectTree(index));
                label.text=TreeName(tree);label.fontSize=14;
                var tabIcon=MakePlate(button.transform,"TreeIcon",Color.white);
                tabIcon.preserveAspect=true;tabIcon.sprite=Icon(tree);
                tabIcon.enabled=tabIcon.sprite!=null;
                Place(tabIcon.rectTransform,.025f,.16f,.22f,.84f);
                Place(label.rectTransform,.22f,0,.99f,1);
                _treeButtons.Add(button);
            }
            TabLayout();
        }

        private void TabLayout()
        {
            int count=_treeButtons.Count;if(count==0)return;
            _tabStrip.anchorMin=new Vector2(0,0);_tabStrip.anchorMax=new Vector2(_wide?1:0,1);_tabStrip.pivot=new Vector2(0,.5f);
            _tabStrip.sizeDelta=new Vector2(_wide?0:count*116,0);_tabStrip.anchoredPosition=Vector2.zero;
            _tabScroll.horizontal=!_wide;
            for(int i=0;i<count;i++)
                Place((RectTransform)_treeButtons[i].transform,(float)i/count+.004f,.055f,(float)(i+1)/count-.004f,.94f);
        }

        private void OpenNotes()
        {
            Writing=CindarsHope.UI.Runtime.Screens.VaalaraFieldNotes.OpenSkillNote(()=>{Writing=false;if(_root!=null)_root.SetActive(true);});
            if(Writing)_root.SetActive(false);
        }
        private void RefreshPicker()
        {
            _picker.gameObject.SetActive(!_wide);
            _list.gameObject.SetActive(_wide || _pickerOpen);
            if(!_wide && _pickerOpen)_list.transform.SetAsLastSibling();
        }

        internal void Nodes(SkillTreeManager manager,SkillTreeDataSO tree)
        {
            Clear(_list.content);_nodeButtons.Clear();_nodeRanks.Clear();
            if(tree==null)return;
            var ordered=new List<int>(tree.Nodes.Count);
            for(int i=0;i<tree.Nodes.Count;i++){ordered.Add(i);_nodeButtons.Add(null);_nodeRanks.Add(null);}
            ordered.Sort((a,b)=>{int byTier=tree.Nodes[a].Tier.CompareTo(tree.Nodes[b].Tier);return byTier!=0?byTier:a.CompareTo(b);});
            int previousTier=-1;
            foreach(int idx in ordered)
            {
                var n=tree.Nodes[idx];
                if(n.Tier!=previousTier)
                {
                    previousTier=n.Tier;
                    var tier=MakeLabel(_list.content,"Tier",15,Amber);
                    tier.text=T("Grau ","Tier ")+n.Tier;
                    tier.font=CindarsHope.Core.VaalaraType.Heading;tier.fontStyle=FontStyle.Bold;
                    tier.rectTransform.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,24);
                }
                var button=Control(_list.content,n.SkillNodeId,Moss,Paper,out var label,()=>{_pickerOpen=false;RefreshPicker();_selectNode(idx);});
                ((RectTransform)button.transform).SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,52);
                label.text=Name(n);label.fontSize=15;label.alignment=TextAnchor.MiddleLeft;
                Place(label.rectTransform,.034f,.38f,.97f,.98f);
                var rank=MakeLabel(button.transform,"Rank",12,Muted);rank.alignment=TextAnchor.MiddleLeft;
                Place(rank.rectTransform,.034f,0,.965f,.42f);
                _nodeButtons[idx]=button;_nodeRanks[idx]=rank;
            }
            _visibleNode=null;_list.verticalNormalizedPosition=1;
        }

        internal void UpdateLayout()
        {
            var s=new Vector2(Screen.width,Screen.height);if(_size==s)return;_size=s;_wide=s.x>=800 && s.x>=s.y;
            _header.Layout(true);
            float left=_wide?.382f:.025f;
            _crest.gameObject.SetActive(false);
            Place(_caption.rectTransform,.155f,.95f,.65f,.986f);
            Place(_title.rectTransform,.025f,.905f,.50f,.987f);
            Place(_points.rectTransform,.712f,.89f,.976f,.984f);
            Place(_tabs,.021f,_wide?.805f:.776f,.979f,.889f);
            _listTitle.gameObject.SetActive(false);
            Place((RectTransform)_list.transform,.025f,_wide?.06f:.622f,_wide?.367f:.975f,_wide?.782f:.754f);
            Place(_ledger.rectTransform,left,_wide?.08f:.006f,.977f,_wide?.78f:.62f);
            Place(_card.rectTransform,left+.012f,_wide?.645f:.519f,.963f,_wide?.761f:.607f);
            Place((RectTransform)_details.transform,left+.012f,_wide?(_choiceArea.gameObject.activeSelf?.39f:.335f):(_choiceArea.gameObject.activeSelf?.32f:.255f),_wide?.947f:.912f,_wide?.64f:.515f);
            Place(_choiceArea,left+.012f,_wide?.235f:.172f,.963f,_wide?.292f:.231f);
            Place(_quote.rectTransform,left+.012f,_wide?.18f:.104f,.966f,_wide?.233f:.166f);
            Place(_feedback.rectTransform,left+.012f,_wide?.15f:.073f,.964f,_wide?.18f:.109f);
            Place((RectTransform)_back.transform,_wide?.69f:.025f,_wide?.095f:.011f,_wide?.79f:.37f,_wide?.15f:.071f);
            Place((RectTransform)_slots.transform,_wide?.727f:.54f,.904f,.976f,.983f);
            Place((RectTransform)_confirm.transform,_wide?.798f:.385f,_wide?.095f:.011f,.966f,_wide?.15f:.071f);
            _title.fontSize=_wide?21:16;_points.fontSize=_wide?18:15;_name.fontSize=_wide?22:17;
            _quote.fontSize=_wide?17:15;
            Place((RectTransform)_notes.transform,.025f,.025f,.96f,.095f);
            if(!_wide)
            {
                Place(_title.rectTransform,.035f,.885f,.49f,.985f);_title.fontSize=19;
                Place((RectTransform)_slots.transform,.50f,.885f,.925f,.976f);
                Place(_tabs,.035f,.762f,.925f,.873f);
                Place((RectTransform)_picker.transform,.035f,.678f,.925f,.75f);
                Place((RectTransform)_list.transform,.035f,.13f,.925f,.678f);
                Place(_ledger.rectTransform,.035f,.125f,.925f,.67f);
                Place(_card.rectTransform,.05f,.516f,.914f,.663f);
                Place(_quote.rectTransform,.054f,.2f,.911f,.255f);
                Place(_feedback.rectTransform,.055f,.103f,.91f,.126f);
                Place((RectTransform)_back.transform,.335f,.139f,.535f,.203f);
                Place((RectTransform)_confirm.transform,.55f,.139f,.906f,.203f);
                Place((RectTransform)_notes.transform,.035f,.024f,.925f,.095f);
                _name.fontSize=22;_rank.fontSize=14;
            }
            else
            {
                Place(_ledger.rectTransform,left,.19f,.96f,.774f);
                Place((RectTransform)_back.transform,.713f,.212f,.797f,.275f);
                Place((RectTransform)_confirm.transform,.804f,.212f,.945f,.275f);
                Place(_quote.rectTransform,left+.012f,.28f,.946f,.333f);
                Place(_feedback.rectTransform,left+.012f,.145f,.946f,.185f);
                Place((RectTransform)_list.transform,.025f,.09f,.368f,.78f);
            }
            RefreshPicker();TabLayout();
        }

        private void Heading(string first,string current="",string next="")
        {
            var panel=MakePlate(_details.content,"Heading",new Color(.12f,.20f,.16f));
            panel.rectTransform.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,26);
            void Word(string value,float min,float max)
            {
                var t=MakeLabel(panel.transform,"HeadingLabel",13,Amber);t.text=value;t.fontStyle=FontStyle.Bold;
                Place(t.rectTransform,min,0,max,1);
            }
            Word(first,.02f,.55f);Word(current,.56f,.735f);Word(next,.765f,.985f);
        }
        private void Effect(string effect,string before,string after)
        {
            var panel=MakePlate(_details.content,"Effect",new Color32(32,49,39,255));
            panel.rectTransform.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,34);
            void Word(string value,float min,float max,Color ink)
            {
                var t=MakeLabel(panel.transform,"Value",15,ink);t.text=value;t.resizeTextForBestFit=true;t.resizeTextMinSize=12;t.resizeTextMaxSize=15;
                Place(t.rectTransform,min,0,max,1);
            }
            Word(effect,.02f,.55f,Paper);Word(before,.56f,.735f,Muted);Word(after,.765f,.985f,Paper);
        }

        private void Requirement(string label,bool met)
        {
            var panel=MakePlate(_details.content,"Requirement",met?new Color(.13f,.20f,.16f):new Color(.245f,.175f,.15f));
            var txt=MakeLabel(panel.transform,"Text",14,met?Muted:Blocked);
            txt.text=(met?T("Cumprido • ","Met • "):T("Falta • ","Needed • "))+label;
            txt.alignment=TextAnchor.MiddleLeft;txt.horizontalOverflow=HorizontalWrapMode.Wrap;
            Place(txt.rectTransform,.022f,.025f,.985f,.975f);
            var width=Mathf.Max(110,_details.viewport.rect.width*.943f);
            var layout=txt.GetGenerationSettings(new Vector2(width,1000));
            float height=txt.cachedTextGeneratorForLayout.GetPreferredHeight(txt.text,layout)/txt.pixelsPerUnit;
            panel.rectTransform.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,Mathf.Max(25,height+7));
        }

        private void Variants(IReadOnlyList<string> variants,string chosen,bool owned)
        {
            Clear(_choiceArea);
            bool any=variants!=null && variants.Count>0;
            _choiceArea.gameObject.SetActive(any);if(!any)return;
            for(int i=0;i<variants.Count;i++)
            {
                string variant=variants[i];bool active=string.Equals(variant,chosen,StringComparison.OrdinalIgnoreCase);
                var button=Control(_choiceArea,variant,active?Amber:Moss,active?Ink:Paper,out var label,()=>_chooseVariant(variant));
                label.text=(active?"◆ ":"")+CultureInfo.CurrentCulture.TextInfo.ToTitleCase(variant);
                label.fontSize=15;button.interactable=!owned;
                Place((RectTransform)button.transform,(float)i/variants.Count+.005f,.04f,(float)(i+1)/variants.Count-.005f,.96f);
            }
        }

        internal void Render(SkillTreeManager manager,SkillTreeDataSO tree,SkillNodeDataSO node,int treeIndex,int nodeIndex,
            SkillUpgradePreview p,string variant,string feedback,bool review,bool slots)
        {
            _title.text=manager.State.AvailableSkillPoints+" "+T("pontos disponíveis","points available");
            _caption.text="";_noteText.text=T("Anotar esta situação","Note this situation");
            _points.text="";
            _backLabel.text=T("Cancelar","Cancel");_slotsLabel.text=slots?T("Habilidade","Ability"):T("Preparar magias e habilidades","Prepare spells and abilities");
            _slotsPanel.SetActive(slots);_confirm.gameObject.SetActive(!slots);
            _feedback.text=review?T("As condições mudaram. Revise a prévia.","Conditions changed. Review the preview."):feedback;
            if(tree==null || node==null || p==null){_confirm.interactable=false;return;}
            for(int i=0;i<_treeButtons.Count;i++)
            {
                var tab=(Image)_treeButtons[i].targetGraphic;
                if(i==treeIndex)VaalaraChrome.Primary(tab);else VaalaraChrome.Button(tab);
                _treeButtons[i].GetComponentInChildren<Text>().color=i==treeIndex?Ink:Paper;
            }
            for(int i=0;i<_nodeButtons.Count;i++)
            {
                var card=(Image)_nodeButtons[i].targetGraphic;
                VaalaraChrome.Button(card);
                card.color=i==nodeIndex?new Color(1f,.92f,.70f):Color.white;
                var n=tree.Nodes[i];
                _nodeRanks[i].text=(n.SkillCategory==SkillCategory.EquippableSkill?T("Ativa","Active"):T("Passiva","Passive"))+" · "+manager.GetRank(n.SkillNodeId)+"/"+n.AuthoredMaxRank;
            }
            if(_visibleNode!=node.SkillNodeId)
            {
                Canvas.ForceUpdateCanvases();
                float excess=_list.content.rect.height-_list.viewport.rect.height;
                if(excess>0 && nodeIndex>=0)
                {
                    var rect=(RectTransform)_nodeButtons[nodeIndex].transform;
                    float top=-rect.anchoredPosition.y-rect.rect.height*rect.pivot.y;
                    float current=(1-_list.verticalNormalizedPosition)*excess;
                    float position=Mathf.Clamp(current,top+rect.rect.height-_list.viewport.rect.height,top);
                    _list.verticalNormalizedPosition=1-Mathf.Clamp01(position/excess);
                }
                _visibleNode=node.SkillNodeId;
            }
            _listTitle.text=TreeName(tree)+T("  •  habilidades","  •  abilities");
            _crest.sprite=Icon(tree);_crest.enabled=_crest.sprite!=null;
            _selectedIcon.sprite=Icon(tree,node);_selectedIcon.enabled=_selectedIcon.sprite!=null;
            _type.text=node.IsCapstone?T("ESPECIALIZAÇÃO","SPECIALIZATION"):
                node.SkillCategory==SkillCategory.EquippableSkill?T("HABILIDADE ATIVA","ACTIVE ABILITY"):T("HABILIDADE PASSIVA","PASSIVE ABILITY");
            _type.text+=T(" · GRAU "," · TIER ")+node.Tier;
            _name.text=Name(node);_pickerText.text=Name(node)+"     ▾";
            _rank.text=T("Patente ","Rank ")+p.CurrentRank+(p.NextRank==p.CurrentRank?"":" → "+p.NextRank);
            Clear(_details.content);
            Heading(T("Efeito","Effect"),T("Atual","Current"),T("Próximo","Next"));
            foreach(var e in p.Effects)Effect(e.Label,e.Before,e.After);

            foreach(var r in p.Requirements)if(!r.Met)Requirement(r.Label,false);
            foreach(var r in p.Requirements)if(r.Met)Requirement(r.Label,true);
            _details.verticalNormalizedPosition=1;
            Variants(manager.GetCapstoneVariants(node.SkillNodeId),variant,p.CurrentRank>0);
            Place((RectTransform)_details.transform,_wide?.394f:.037f,_wide?(_choiceArea.gameObject.activeSelf?.39f:.335f):(_choiceArea.gameObject.activeSelf?.32f:.255f),_wide?.947f:.912f,_wide?.64f:.515f);
            _confirm.interactable=review || p.CanConfirm;
            _confirmLabel.text=review?T("Rever prévia","Review"):p.IsMaxRank?T("Nível máximo","Max rank"):T("Confirmar treino","Confirm training");
            _quote.text=slots?"":T("Custo · ","Cost · ")+p.Cost+(p.Cost==1?T(" ponto"," point"):T(" pontos"," points"))+"   ·   "+
                (p.CanConfirm?T("Saldo · ","Balance · ")+p.PointsBefore+" → "+p.PointsAfter:T("Saldo atual: ","Current balance: ")+p.PointsBefore);
            if(slots)
            {
                bool assign=p.CurrentRank>0 && node.SkillCategory==SkillCategory.EquippableSkill && !string.IsNullOrEmpty(node.UnlockedSkillActionId);
                _slotsHelp.text=assign?T("Equipar ","Assign ")+Name(node):T("Habilidades ativas • teclas 1–4","Active abilities • keys 1–4");
                for(int i=0;i<4;i++)
                {
                    string action=manager.State.GetActiveSlotSkillActionId(i);
                    _equip[i].interactable=assign;
                    string label=!string.IsNullOrEmpty(action) && manager.ActionIndex.TryGetValue(action,out var act)?LocalizationService.Display(act.DisplayName):T("Vazio","Empty");
                    _equipText[i].text=(i+1)+"   ·   "+label;
                }
            }
        }
    }
}
