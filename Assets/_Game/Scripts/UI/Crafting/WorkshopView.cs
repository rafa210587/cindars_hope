using System;
using CindarsHope.Farm.Processing;
using System.Collections.Generic;
using System.Globalization;
using CindarsHope.Craft;
using CindarsHope.Craft.Data;
using CindarsHope.Inventory;
using CindarsHope.Localization;
using CindarsHope.Skills.Runtime;
using CindarsHope.UI.Shop;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;
using static CindarsHope.UI.Shop.ShopPanelLayoutUtility;

namespace CindarsHope.UI.Crafting
{
    internal sealed class WorkshopView
    {
        private static readonly Color Ink=new Color32(29,42,35,255), Deep=new Color32(16,29,24,255),
            Cream=new Color32(244,236,211,255), Muted=new Color32(184,198,176,255), Gold=new Color32(232,194,128,255),
            Moss=new Color32(51,72,56,255), Short=new Color32(253,168,139,255);
        private static string T(string pt,string en)=>LocalizationService.Text(pt,en);
        private readonly LedgerMasthead _header;
        private readonly GameObject _root;
        private readonly RectTransform _panel;
        private readonly Image _art,_productIcon,_productCard,_stationBanner,_detail;
        private readonly Text _title,_caption,_recipesTitle,_resultTitle,_product,_quantityLabel,_cost,_feedback,_state;
        private readonly ScrollRect _recipeList,_materialList,_stationList;
        private readonly List<Image> _recipeRows=new List<Image>();
        private readonly List<Image> _selectedRecipes=new List<Image>();
        private readonly List<Text> _recipeStates=new List<Text>();
        private IReadOnlyList<RecipeDataSO> _listedRecipes;
        private long _recipeVersion=-1;
        private int _lastLevel=-1;
        private bool _lastBusy;
        private CraftingRuntime _layoutRuntime;
        private CraftingStation _layoutStation;
        private readonly List<MaterialRow> _materials=new List<MaterialRow>();
        private readonly RectTransform _tableHead;
        private readonly Text[] _columns=new Text[5];
        private readonly Text[] _facts=new Text[3];
        private readonly InputField _field;
        private readonly List<Button> _stationTabs=new List<Button>();
        private readonly Action<WorkshopType> _switch;
        private readonly Button _upgrade;
        private readonly Text _upgradeLabel;
        private readonly Button _plus,_minus,_confirm,_back,_jobAction,_power,_common;
        private readonly Text _confirmLabel,_backLabel,_jobLabel,_powerLabel,_commonLabel;
        private readonly Action<int> _choose,_quantityChanged;
        private GameObject _previousFocus,_localEvents,_lastStationFocus;
        private int _quantity,_materialCount;
        private bool _collecting;
        private Vector2 _lastSize;
        private sealed class MaterialRow
        {
            internal Image Plate,Icon;
            internal Text Name;
            internal readonly Text[] Numbers=new Text[4];
        }

        internal WorkshopView(Transform host,Action<int> choose,Action<int> quantityChanged,Action confirm,Action back,
            Action cancel,Action collect,Action benefit,Action common,Action<WorkshopType> switchStation,Action upgrade)
        {
            _choose=choose;_quantityChanged=quantityChanged;_switch=switchStation;
            _root=new GameObject("WorkshopCanvas",typeof(RectTransform),typeof(Canvas),typeof(GraphicRaycaster));
            UnityEngine.SceneManagement.SceneManager.MoveGameObjectToScene(_root,host.gameObject.scene);
            var canvas=_root.GetComponent<Canvas>();
            canvas.renderMode=RenderMode.ScreenSpaceOverlay;canvas.sortingOrder=5100;
            var shade=MakePlate(_root.transform,"Backdrop",new Color32(7,16,13,204));
            shade.raycastTarget=true;Place(shade.rectTransform,0,0,1,1);
            _panel=MakePlate(shade.transform,"Workshop",Ink).rectTransform;
            _header=new LedgerMasthead(_panel,960,"Oficina","Workshop","FAZENDA","FARM",back);
            _stationBanner=LedgerSurface.Document(_panel,"StationBanner",new Color32(59,55,40,255),new Color32(149,130,90,255),new Color32(180,154,92,255),2);
            _detail=LedgerSurface.Document(_panel,"RecipeDocument",new Color32(28,44,34,255),new Color32(90,104,79,255),new Color32(170,147,91,255),3);
            _art=MakePlate(_panel,"StationArt",Color.white);_art.preserveAspect=true;
            _caption=MakeLabel(_panel,"WorkshopCaption",13,Gold);
            _title=MakeLabel(_panel,"WorkshopName",27,Cream);_title.font=CindarsHope.Core.VaalaraType.Heading;_title.fontStyle=FontStyle.Bold;
            _recipesTitle=MakeLabel(_panel,"RecipesTitle",17,Gold);_recipesTitle.font=CindarsHope.Core.VaalaraType.Heading;
            _recipeList=Scroll(_panel,"Recipes",true);
            _productCard=MakePlate(_panel,"Output",Moss);
            _resultTitle=MakeLabel(_productCard.transform,"OutputTitle",13,Gold);
            _product=MakeLabel(_productCard.transform,"OutputName",19,Cream);_product.font=CindarsHope.Core.VaalaraType.Heading;_product.fontStyle=FontStyle.Bold;
            _productIcon=MakePlate(_productCard.transform,"OutputIcon",Color.white);_productIcon.preserveAspect=true;
            Place(_productIcon.rectTransform,.025f,.14f,.16f,.86f);
            Place(_resultTitle.rectTransform,.185f,.56f,.98f,.95f);
            Place(_product.rectTransform,.185f,.04f,.98f,.60f);
            _quantityLabel=MakeLabel(_panel,"QuantityLabel",16,Cream);
            _minus=Control(_panel,"Decrease",Moss,Cream,out var minus,()=>_quantityChanged(Math.Max(1,_quantity-1)));
            _plus=Control(_panel,"Increase",Moss,Cream,out var plus,()=>_quantityChanged(_quantity==int.MaxValue?int.MaxValue:_quantity+1));
            minus.text="−"; plus.text="+";
            var input=MakePlate(_panel,"BatchQuantity",new Color32(26,39,30,255)); LedgerSurface.Border(input,new Color32(138,125,86,255));input.raycastTarget=true;
            _field=input.gameObject.AddComponent<InputField>();_field.targetGraphic=input;
            _field.textComponent=MakeLabel(input.transform,"Value",17,Cream);
            _field.textComponent.alignment=TextAnchor.MiddleCenter;Place(_field.textComponent.rectTransform,0,0,1,1);
            _field.contentType=InputField.ContentType.IntegerNumber;
            _field.onValueChanged.AddListener(s=>_quantityChanged(int.TryParse(s,out var amount)?Math.Max(0,amount):0));
            _field.onEndEdit.AddListener(s=>_field.SetTextWithoutNotify(_quantity.ToString()));
            _tableHead=MakePlate(_panel,"MaterialHead",new Color(.12f,.20f,.16f)).rectTransform;
            for(int i=0;i<_columns.Length;i++)
            {
                _columns[i]=MakeLabel(_tableHead,"Column"+i,14,Gold);
                _columns[i].fontStyle=FontStyle.Bold;
                if(i==0) Place(_columns[i].rectTransform,.025f,0,.39f,1);
                else { Cell(_columns[i].rectTransform,i-1);_columns[i].alignment=TextAnchor.MiddleCenter; }
            }
            _materialList=Scroll(_panel,"Materials",true);
            _cost=MakeLabel(_panel,"TimeAndStamina",15,Muted);
            for(int i=0;i<_facts.Length;i++) _facts[i]=MakeLabel(_panel,"Fact"+i,15,Cream);
            _state=MakeLabel(_panel,"Job",15,Cream);
            _feedback=MakeLabel(_panel,"Feedback",14,Gold);
            _confirm=Control(_panel,"ConfirmBatch",Gold,Ink,out _confirmLabel,confirm);
            VaalaraChrome.Primary((Image)_confirm.targetGraphic);
            _productCard.color=_recipeList.GetComponent<Image>().color=_materialList.GetComponent<Image>().color=Color.clear;
            _confirmLabel.fontStyle=FontStyle.Bold;
            _back=Control(_panel,"CancelSelection",Moss,Cream,out _backLabel,()=>_choose(-1));
            _jobAction=Control(_panel,"JobAction",Moss,Cream,out _jobLabel,()=>{if(_collecting)collect();else cancel();});
            _power=Control(_panel,"LivingForge",Moss,Cream,out _powerLabel,benefit);
            _common=Control(_panel,"ForgeMaterial",Moss,Cream,out _commonLabel,common);
            _stationList=Scroll(_panel,"Stations",false);_stationList.GetComponent<Image>().color=Color.clear;
            _upgrade=Control(_stationList.content,"UpgradeWorkshop",Moss,Cream,out _upgradeLabel,upgrade);
            _root.SetActive(false);
        }

        internal void SetStationArt(WorkshopType type,Sprite fallback=null)
        {
            _art.sprite=LedgerSurface.Illustration(type==WorkshopType.Forge?"forge":"workbench")??fallback;
            _art.enabled=_art.sprite!=null;
        }

        private void Stations(CraftingRuntime runtime,CraftingStation current)
        {
            _layoutRuntime=runtime;_layoutStation=current;
            bool shared=runtime.IsFarmWorkshop(current);
            var stations=runtime.WorkshopStations;
            bool wide=Screen.width>700;
            int shown=0;
            for(int i=0;i<stations.Count;i++)
            {
                var entry=stations[i];
                if(i>=_stationTabs.Count)
                {
                    var tab=Control(_stationList.content,"Station_"+entry.StationId,Moss,Cream,out var title,()=>_switch(entry.StationType));
                    title.fontSize=wide?14:12;
                    _stationTabs.Add(tab);
                }
                var button=_stationTabs[i];
                button.gameObject.SetActive(shared && current.StationType!=entry.StationType);
                if(!button.gameObject.activeSelf)continue;
                var text=button.GetComponentInChildren<Text>();text.alignment=TextAnchor.MiddleLeft;
                text.text="   "+T(entry.Portuguese,entry.English)+(wide?"\n   <size=11>"+T("Escolher estação","Choose station")+"</size>":"");
                float x=(shown%2)*.505f,y=1f-(shown/2+1)/3f;
                Place((RectTransform)button.transform,x,y+.016f,x+.495f,y+1f/3f-.016f);
                shown++;
            }
            _stationList.gameObject.SetActive(shared);
            float unit=1f/Mathf.Max(.01f,_root.GetComponent<Canvas>().scaleFactor);
            _stationList.content.sizeDelta=new Vector2(0,3*(wide?67:49)*unit);
            Place((RectTransform)_stationList.transform,.026f,.012f,.958f,wide?.157f:.193f);
            _upgrade.gameObject.SetActive(shared && runtime.UpgradePrice(current)>0);
            if(!_upgrade.gameObject.activeSelf)return;
            _upgradeLabel.text=T("Ampliar","Upgrade")+" · "+runtime.UpgradePrice(current)+"g + "+runtime.UpgradeMaterialAmount+" "+T("madeiras","wood");
            _upgradeLabel.fontSize=wide?14:12;
            Place((RectTransform)_upgrade.transform,0,.016f,1,.317f);
        }

        private static void Cell(RectTransform rect,int i)=>Place(rect,.39f+i*.15f,0,.54f+i*.15f,1);

        internal void Show(Sprite stationArt)
        {
            _art.sprite=stationArt;_art.enabled=stationArt!=null;
            _previousFocus=EventSystem.current?.currentSelectedGameObject;
            if(_localEvents!=null) _localEvents.SetActive(EventSystem.current==null);
            _lastSize=Vector2.zero;
            _root.SetActive(true);
            if(EventSystem.current==null)
            {
                _localEvents=new GameObject("WorkshopEventSystem",typeof(EventSystem),typeof(StandaloneInputModule));
                _localEvents.transform.SetParent(_root.transform,false);
            }
            _back.Select();
            UpdateLayout();
        }

        internal void Hide()
        {
            if(_root==null)return;
            if(EventSystem.current?.currentSelectedGameObject!=null && EventSystem.current.currentSelectedGameObject.transform.IsChildOf(_root.transform))
                EventSystem.current.SetSelectedGameObject(null);
            _root.SetActive(false);
            if(_previousFocus!=null && _previousFocus.activeInHierarchy) EventSystem.current?.SetSelectedGameObject(_previousFocus);
            _previousFocus=null;
        }

        internal void Dispose() { if(_root!=null) UnityEngine.Object.Destroy(_root); }
        internal bool AllowsShortcuts => !_field.isFocused;
        internal void SubmitFocused()
        {
            var system=EventSystem.current;
            var focused=system?.currentSelectedGameObject;
            if(focused!=null && focused.transform.IsChildOf(_root.transform))
                ExecuteEvents.Execute(focused,new BaseEventData(system),ExecuteEvents.submitHandler);
        }

        internal void Recipes(IReadOnlyList<RecipeDataSO> recipes,InventoryManager inventory)
        {
            foreach(var plate in _recipeRows) {plate.transform.SetParent(null,false);plate.gameObject.SetActive(false);UnityEngine.Object.Destroy(plate.gameObject);}
            _recipeRows.Clear();_recipeStates.Clear();_selectedRecipes.Clear();_listedRecipes=recipes;_recipeVersion=-1;
            for(int i=0;i<recipes.Count;i++)
            {
                int index=i;
                var recipe=recipes[i];
                var button=Control(_recipeList.content,recipe.Id,Moss,Cream,out var name,()=>_choose(index));
                var plate=(Image)button.targetGraphic;
                plate.sprite=null;plate.type=Image.Type.Simple;
                LedgerSurface.Border(plate,new Color32(87,101,80,255));
                var frame=MakePlate(plate.transform,"Selected",Color.clear);
                Place(frame.rectTransform,0,0,1,1);LedgerSurface.Border(frame,new Color32(198,179,121,255));
                ((RectTransform)frame.transform.Find("LeftRule")).sizeDelta=new Vector2(3,0);
                frame.gameObject.SetActive(false);_selectedRecipes.Add(frame);
                plate.rectTransform.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,56);
                var icon=MakePlate(plate.transform,"RecipeIcon",Color.white);
                icon.preserveAspect=true;
                inventory.TryGetItemData(recipe.OutputItemId,out var product);
                icon.sprite=product!=null?InventoryItemPresentation.Icon(product):null;icon.enabled=icon.sprite!=null;
                Place(icon.rectTransform,.02f,.13f,.155f,.87f);
                name.fontStyle=FontStyle.Bold;name.text=ItemDisplayNameFormatter.GetFullName(product);
                name.alignment=TextAnchor.MiddleLeft;
                Place(name.rectTransform,.18f,.38f,.98f,.96f);
                var state=MakeLabel(plate.transform,"Availability",12,Muted);
                Place(state.rectTransform,.18f,.03f,.98f,.43f);_recipeStates.Add(state);
                _recipeRows.Add(plate);
            }
            LayoutRecipeShelf(Screen.width>=800 && Screen.width>=Screen.height);
            _recipeList.normalizedPosition=new Vector2(0,1);
        }

        private void LayoutRecipeShelf(bool wide)
        {
            var content=_recipeList.content;
            _recipeList.horizontal=!wide;_recipeList.vertical=wide;
            content.GetComponent<VerticalLayoutGroup>().enabled=wide;
            content.GetComponent<ContentSizeFitter>().enabled=wide;
            content.pivot=new Vector2(0,1);content.anchorMin=new Vector2(0,1);
            content.anchorMax=wide?Vector2.one:new Vector2(0,1);
            content.anchoredPosition=Vector2.zero;
            content.sizeDelta=wide?new Vector2(-8,0):new Vector2(_recipeRows.Count*184,80);
            for(int i=0;i<_recipeRows.Count;i++)
            {
                var rect=_recipeRows[i].rectTransform;
                if(!wide)
                {
                    rect.anchorMin=rect.anchorMax=rect.pivot=new Vector2(0,1);
                    rect.anchoredPosition=new Vector2(i*184,-2);
                    rect.sizeDelta=new Vector2(179,78);
                }
                else rect.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,56);
            }
            if(wide)LayoutRebuilder.MarkLayoutForRebuild(content);
        }

        internal void UpdateLayout()
        {
            var focus=EventSystem.current!=null?EventSystem.current.currentSelectedGameObject:null;
            if(focus!=_lastStationFocus)
            {
                _lastStationFocus=focus;
                if(focus!=null && focus.transform.parent==_stationList.content)
                {
                    var viewport=_stationList.viewport;
                    var bounds=RectTransformUtility.CalculateRelativeRectTransformBounds(viewport,focus.transform);
                    float overflow=Mathf.Max(0,viewport.rect.yMin-bounds.min.y)+Mathf.Min(0,viewport.rect.yMax-bounds.max.y);
                    if(overflow!=0)_stationList.content.anchoredPosition+=new Vector2(0,overflow);
                }
            }
            var size=new Vector2(Screen.width,Screen.height);
            if(_lastSize==size)return;
            _lastSize=size;
            bool wide=size.x>=800 && size.x>=size.y;
            _header.Layout();
            LayoutRecipeShelf(wide);
            float left=wide?.386f:.045f;
            Place(_stationBanner.rectTransform,.026f,.846f,.958f,.968f);
            Place(_detail.rectTransform,wide?.372f:.024f,wide?.214f:.220f,.958f,wide?.823f:.708f);
            Place(_art.rectTransform,.035f,.861f,wide?.105f:.20f,.958f);
            float nameLeft=_art.enabled?(wide?.117f:.226f):.027f;
            Place(_caption.rectTransform,nameLeft,.853f,.975f,.902f);
            Place(_title.rectTransform,nameLeft,.897f,.976f,.96f);
            Place(_recipesTitle.rectTransform,.027f,wide?.775f:.816f,wide?.34f:.976f,.858f);
            Place((RectTransform)_recipeList.transform,.024f,wide?.171f:.711f,wide?.361f:.976f,wide?.823f:.857f);
            _recipesTitle.gameObject.SetActive(false);
            Place(_productCard.rectTransform,left,wide?.712f:.626f,.961f,wide?.817f:.702f);
            Place(_quantityLabel.rectTransform,left,wide?.625f:.556f,wide?.616f:.54f,wide?.712f:.627f);
            float q=wide?.827f:.565f,step=wide?.041f:.125f;
            float bottom=wide?.645f:.561f,top=wide?.712f:.62f;
            Place((RectTransform)_minus.transform,q,bottom,q+step*.86f,top);
            Place((RectTransform)_field.transform,q+step,bottom,q+step*1.89f,top);
            Place((RectTransform)_plus.transform,q+step*2,bottom,.959f,top);
            Place(_tableHead,left,wide?.574f:.504f,.944f,wide?.643f:.556f);
            Place((RectTransform)_materialList.transform,left,wide?.429f:.406f,.944f,wide?.574f:.505f);
            Place(_cost.rectTransform,left,wide?.289f:.29f,.946f,wide?.346f:.333f);
            for(int i=0;i<3;i++)
                Place(_facts[i].rectTransform,left+i*(.944f-left)/3,wide?.352f:.341f,left+(i+1)*(.944f-left)/3,wide?.43f:.406f);
            Place(_state.rectTransform,.028f,.163f,.976f,wide?.224f:.246f);
            Place((RectTransform)_power.transform,.027f,.161f,.485f,.218f);
            Place((RectTransform)_common.transform,.497f,.161f,.976f,.218f);
            Place(_feedback.rectTransform,left,wide?.139f:.29f,.96f,wide?.201f:.34f);
            Place((RectTransform)_back.transform,wide?.682f:.051f,wide?.231f:.232f,wide?.759f:.32f,wide?.29f:.29f);
            Place((RectTransform)_confirm.transform,wide?.77f:.333f,wide?.231f:.232f,wide?.944f:.96f,wide?.29f:.29f);
            Place((RectTransform)_jobAction.transform,wide?.77f:.333f,wide?.231f:.232f,wide?.944f:.96f,wide?.29f:.29f);
            _facts[1].alignment=TextAnchor.MiddleCenter;_facts[2].alignment=TextAnchor.MiddleRight;
            _product.fontSize=wide?21:17;
            _title.fontSize=wide?23:20;
            foreach(var row in _materials)row.Plate.rectTransform.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,wide?31:28);
            if(_layoutRuntime!=null && _layoutStation!=null)Stations(_layoutRuntime,_layoutStation);
        }

        private MaterialRow AddMaterial(int index)
        {
            var row=new MaterialRow {Plate=MakePlate(_materialList.content,"Material"+index,new Color(.15f,.23f,.18f))};
            row.Plate.rectTransform.SetSizeWithCurrentAnchors(RectTransform.Axis.Vertical,Screen.width>=800?35:28);
            row.Icon=MakePlate(row.Plate.transform,"Icon",Color.white);row.Icon.preserveAspect=true;
            Place(row.Icon.rectTransform,.012f,.18f,.075f,.82f);
            row.Name=MakeLabel(row.Plate.transform,"Name",15,Cream);
            row.Name.resizeTextForBestFit=true;row.Name.resizeTextMinSize=12;row.Name.resizeTextMaxSize=15;
            Place(row.Name.rectTransform,.086f,.03f,.383f,.97f);
            for(int i=0;i<4;i++)
            {
                row.Numbers[i]=MakeLabel(row.Plate.transform,"Value"+i,17,Cream);
                row.Numbers[i].alignment=TextAnchor.MiddleCenter;Cell(row.Numbers[i].rectTransform,i);
            }
            _materials.Add(row);return row;
        }

        internal void Render(CraftingRuntime runtime,CraftingStation station,RecipeDataSO recipe,int index,int quantity,
            CraftBatchPreview preview,string status,bool review,LivingForgeBenefitChoice benefit,string chosenMaterial)
        {
            _quantity=quantity;
            bool selected=recipe!=null;
            foreach(var control in new Component[]{_productCard,_quantityLabel,_minus,_plus,_field,_tableHead,_materialList})
                control.gameObject.SetActive(selected);
            _back.gameObject.SetActive(selected);
            Stations(runtime,station);
            if(_listedRecipes!=null && (_recipeVersion!=runtime.InventoryManager.Revision || _lastLevel!=station.StationLevel || _lastBusy!=station.IsBusy))
            {
                _recipeVersion=runtime.InventoryManager.Revision;_lastLevel=station.StationLevel;_lastBusy=station.IsBusy;
                for(int i=0;i<_recipeStates.Count;i++)
                {
                    var sample=runtime.PreviewBatch(station,_listedRecipes[i],1);
                    _recipeStates[i].text=sample.CanStart?T("Disponível","Available"):
                        !station.CanStartCraft(_listedRecipes[i],out _)?T("Indisponível","Unavailable"):T("Faltam materiais","Missing materials");
                }
            }
            _caption.text=T("Oficina nível ","Workshop level ")+station.StationLevel;
            _title.text=station.StationType switch {
                WorkshopType.Workbench=>T("Bancada","Workbench"),WorkshopType.Forge=>T("Forja","Forge"),
                WorkshopType.CookingStation=>T("Cozinha","Kitchen"),WorkshopType.Alchemy=>T("Alquimia","Alchemy"),
                WorkshopType.Carpentry=>T("Carpintaria","Carpentry"),WorkshopType.Sewing=>T("Alfaiataria","Tailoring"),_=>T("Fabricação de bolso","Pocket crafting")};
            _recipesTitle.text=T("Receitas","Recipes");
            _resultTitle.text=T("RECEITA","RECIPE");
            _quantityLabel.text=T("Fabricações","Craft count");
            _backLabel.text=T("Cancelar","Cancel");
            _columns[0].text=T("Material","Material");_columns[1].text=T("Tenho","Have");_columns[2].text=T("Preciso","Need");
            _columns[3].text=T("Falta","Short");_columns[4].text=T("Sobra","Left");
            for(int i=0;i<_recipeRows.Count;i++)
            {
                _recipeRows[i].color=i==index?new Color32(61,61,42,255):new Color32(36,50,41,255);
                _selectedRecipes[i].gameObject.SetActive(i==index);
            }
            var inv=runtime.InventoryManager;
            string output=preview?.OutputItemId??recipe?.OutputItemId;
            var item=output!=null && inv.TryGetItemData(output,out var found)?found:null;
            _productIcon.sprite=item!=null?InventoryItemPresentation.Icon(item):null;
            _productIcon.enabled=_productIcon.sprite!=null;
            _product.text=recipe==null?T("Nenhuma receita disponível","No recipes available"):
                ItemDisplayNameFormatter.GetFullName(item);
            _minus.interactable=quantity>1;_plus.interactable=recipe!=null && quantity<int.MaxValue;
            _field.interactable=recipe!=null;
            if(!_field.isFocused || _field.text.Length>0) _field.SetTextWithoutNotify(quantity.ToString());
            _materialCount=preview?.Materials.Count??0;
            for(int i=0;i<_materialCount;i++)
            {
                var m=preview.Materials[i];
                var row=i<_materials.Count?_materials[i]:AddMaterial(i);row.Plate.gameObject.SetActive(true);
                inv.TryGetItemData(m.ItemId,out var ingredient);
                row.Name.text=ItemDisplayNameFormatter.GetFullName(ingredient);
                row.Icon.sprite=ingredient!=null?InventoryItemPresentation.Icon(ingredient):null;row.Icon.enabled=row.Icon.sprite!=null;
                row.Numbers[0].text=m.Available.ToString();row.Numbers[1].text=m.Required.ToString();
                row.Numbers[2].text=m.Missing.ToString();row.Numbers[3].text=m.Remaining.ToString();
                row.Numbers[2].color=m.Missing>0?Short:Muted;
                row.Numbers[2].fontStyle=m.Missing>0?FontStyle.Bold:FontStyle.Normal;
                row.Plate.color=m.Missing>0?new Color(.28f,.19f,.15f):new Color32(29,45,35,255);
            }
            for(int i=_materialCount;i<_materials.Count;i++)_materials[i].Plate.gameObject.SetActive(false);
            string duration=preview==null?"—":preview.DurationSeconds<=0?T("Imediato","Instant"):
                preview.DurationSeconds.ToString("0.#",LocalizationService.IsEnglish?CultureInfo.InvariantCulture:CultureInfo.GetCultureInfo("pt-BR"))+"s";
            _facts[0].text=preview==null?"":T("Produção","Output")+"\n<b>×"+preview.OutputAmount+"</b>";
            _facts[1].text=preview==null?"":T("Vigor","Stamina")+"\n<b>"+preview.StaminaCost+"</b>";
            _facts[2].text=preview==null?"":T("Tempo","Time")+"\n<b>"+duration+"</b>";
            _cost.text=preview?.CanStart==true?T("Recolha o produto nesta estação.","Collect the output at this station."):"";
            _collecting=station.HasCompletedOutput;
            _jobAction.gameObject.SetActive(station.IsBusy);_confirm.gameObject.SetActive(!station.IsBusy);
            _jobLabel.text=_collecting?T("Recolher produção","Collect output"):T("Cancelar trabalho","Cancel job");
            _confirm.interactable=review || (preview?.CanStart==true);
            _confirmLabel.text=review?T("Rever prévia","Review changes"):T("Confirmar fabricação","Confirm craft");
            if(!station.IsBusy && runtime.HasResearch(station,recipe))
            {
                var wallet=CindarsHope.Core.Bootstrap.GameBootstrap.Instance?.PlayerManager as CindarsHope.Player.PlayerManager;
                _confirmLabel.text=T("Estudar fórmula","Study formula")+" · "+recipe.ResearchGold+"g";
                _confirm.interactable=wallet!=null && wallet.CurrentGold>=recipe.ResearchGold && station.StationLevel>=recipe.ResearchStationLevel;
            }
            _state.text="";
            if(station.IsBusy)
            {
                var job=station.Job;
                inv.TryGetItemData(job.OutputItemId,out var jobItem);
                _state.text=(_collecting?T("Pronto: ","Ready: "):T("Em produção: ","In progress: "))+ItemDisplayNameFormatter.GetFullName(jobItem)+" ×"+job.OutputAmount+
                    (_collecting?"":"  ·  "+Mathf.CeilToInt(job.RemainingSeconds)+"s");
            }
            bool power=runtime.LivingForgeRank>0 && !station.IsBusy && recipe!=null;
            _power.gameObject.SetActive(power);_common.gameObject.SetActive(power && benefit==LivingForgeBenefitChoice.SaveCommonMaterial);
            _power.interactable=runtime.IsLivingForgeChargeAvailable;
            _powerLabel.text=T("Forja Viva: ","Living Forge: ")+(benefit==LivingForgeBenefitChoice.Quality?T("Qualidade","Quality"):benefit==LivingForgeBenefitChoice.SaveCommonMaterial?T("Poupar material","Save material"):T("Desligada","Off"));
            _commonLabel.text=chosenMaterial;
            _feedback.text=review?T("Os materiais mudaram. Revise a prévia.","Materials changed. Review the preview."):
                !string.IsNullOrEmpty(status)?status:quantity<=0?T("Informe ao menos uma fabricação.","Enter at least one craft."):
                preview!=null && !preview.CanStart && !station.IsBusy?CraftingModal.PresentFailure(preview.FailureReason):"";
            if(!string.IsNullOrEmpty(_feedback.text))_cost.text="";
            if(!selected)
            {
                _confirm.gameObject.SetActive(false);
                _cost.text=T("Escolha uma receita para consultar os materiais.","Choose a recipe to see its ingredients.");
            }
            if(recipe!=null && !string.IsNullOrEmpty(recipe.ProcessingStationId) &&
               ProcessingRecipeCatalog.TryGetByStation(recipe.ProcessingStationId,out var process))
            {
                var job=FarmProcessingStationService.Instance?.GetJob(recipe.ProcessingStationId);
                _plus.interactable=_minus.interactable=_field.interactable=false;
                _jobAction.gameObject.SetActive(false);
                _confirm.gameObject.SetActive(true);
                _confirm.interactable=review || preview?.CanStart==true;
                _power.gameObject.SetActive(false); _common.gameObject.SetActive(false);
                _facts[2].text=T("Tempo","Time")+"\n<b>"+process.ProcessingDays+T(" dia(s)"," day(s)")+"</b>";
                _state.text=job==null?"":T("Coleta no dia ","Collect on day ")+job.FinishDay;
                _confirmLabel.text=job==null?T("Iniciar processamento","Start processing"):T("Recolher produção","Collect output");
            }

        }
    }
}
