using System.Collections.Generic;
using System.Linq;
using CindarsHope.Core;
using CindarsHope.Craft;
using CindarsHope.Craft.Data;
using CindarsHope.Craft.Events;
using CindarsHope.Foundation;
using CindarsHope.Skills.Runtime;
using CindarsHope.UI.Modal;
using UnityEngine;
using CindarsHope.Localization;
using CindarsHope.Core.Bootstrap;
using CindarsHope.UI.Shop;

namespace CindarsHope.UI.Crafting
{
    [DisallowMultipleComponent]
    public sealed class CraftingModal : MonoBehaviour, ICraftingStationModal
    {
        [SerializeField] private CraftingRuntime _runtime;
        [SerializeField] private ModalManager _modalManager;
        [SerializeField] private KeyCode _pocketCraftKey = KeyCode.C;

        private readonly List<RecipeDataSO> _recipes = new List<RecipeDataSO>();
        private CraftingStation _station;
        private int _selectedRecipeIndex;
        private WorkshopView _view;
        private CraftBatchPreview _preview;
        private int _quantity=1;
        private long _seenRevision;
        private bool _reviewRequired,_wasBusy;
        private int _remainingSeconds=-1;
        private int _openedFrame;
        private bool _isOpen;
        private string _feedback = string.Empty;
        private LivingForgeBenefitChoice _livingForgeChoice;
        private int _selectedCommonMaterialIndex;
        public bool IsOpen => _isOpen;

        private void Start()
        {
            // A new farm scene references its local bootstrap in the serialized scene. During
            // a campaign revisit Unity disposes of that duplicate and keeps the previous one.
            var campaign=GameBootstrap.Instance;
            if (campaign!=null && campaign.TryGetComponent<CraftingRuntime>(out var active))
            {
                _runtime=active;
                _modalManager=campaign.ModalManager as ModalManager;
            }
        }

        private void OnEnable()
        {
            LocalizationService.LanguageChanged+=OnLanguageChanged;
            GameEventBus.Subscribe<CindarsHope.Core.Events.ModalCloseRequestedEvent>(OnCloseRequested);
            GameEventBus.Subscribe<OpenCraftingStationRequestedEvent>(HandleOpenStationRequested);
        }

        private void OnDisable()
        {
            LocalizationService.LanguageChanged-=OnLanguageChanged;
            GameEventBus.Unsubscribe<CindarsHope.Core.Events.ModalCloseRequestedEvent>(OnCloseRequested);
            GameEventBus.Unsubscribe<OpenCraftingStationRequestedEvent>(HandleOpenStationRequested);
            Close();
        }

        // Estação física pediu para abrir o craft (apertou E numa forja/alambique/tear…). Resolve a estação
        // pelo id+tipo no runtime e abre o craft filtrado por aquele WorkshopType.
        private void HandleOpenStationRequested(OpenCraftingStationRequestedEvent evt)
        {
            if (_runtime == null || _isOpen)
            {
                return;
            }

            Open(_runtime.GetOrCreateStation(evt.StationInstanceId, evt.WorkshopType),evt.StationArt);
        }

        private void Update()
        {
            if (!_isOpen)
            {
                if (global::UnityEngine.Input.GetKeyDown(_pocketCraftKey) && (_modalManager == null || !_modalManager.HasActiveModal))
                {
                    Open(_runtime != null ? _runtime.GetPocketStation() : null);
                }

                return;
            }

            if (global::UnityEngine.Input.GetKeyDown(KeyCode.Escape) || (_modalManager!=null && _modalManager.CurrentModal!=ModalType.Crafting))
            { Close(); return; }
            if (Time.frameCount!=_openedFrame && _view.AllowsShortcuts)
            {
                if (Input.GetKeyDown(KeyCode.W) && _recipes.Count>0) SelectRecipe((_selectedRecipeIndex+_recipes.Count-1)%_recipes.Count);
                else if (Input.GetKeyDown(KeyCode.S) && _recipes.Count>0) SelectRecipe((_selectedRecipeIndex+1)%_recipes.Count);
                else if (Input.GetKeyDown(KeyCode.Q)) {CycleLivingForgeChoice();Refresh();}
                else if (Input.GetKeyDown(KeyCode.R)) {CycleLivingForgeMaterial();Refresh();}
                else if (Input.GetKeyDown(KeyCode.E)) _view.SubmitFocused();
            }
            _view.UpdateLayout();
            if (_runtime.InventoryManager.Revision!=_seenRevision)
            {
                _reviewRequired=true;
                _seenRevision=_runtime.InventoryManager.Revision;
                Draw();
            }
            if (_wasBusy!=_station.IsBusy || (_station.HasCompletedOutput && _remainingSeconds!=0)) Refresh();
            int seconds=_station.HasActiveJob?Mathf.CeilToInt(_station.Job.RemainingSeconds):0;
            if (seconds!=_remainingSeconds) { _remainingSeconds=seconds; Draw(); }
        }

        private void OnLanguageChanged()
        {
            if(!_isOpen) return;
            _view.Recipes(_recipes,_runtime.InventoryManager);
            _feedback="";
            Draw();
        }

        private void OnCloseRequested(CindarsHope.Core.Events.ModalCloseRequestedEvent e)
        {
            if(e.Targets(ModalType.Crafting) && _isOpen) Close();
        }

        private void OnDestroy()=>_view?.Dispose();

        public void Configure(CraftingRuntime runtime, ModalManager modalManager)
        {
            _runtime = runtime;
            _modalManager = modalManager;
        }

        public void Open(CraftingStation station,Sprite stationArt=null)
        {
            if (_runtime == null || station == null || _isOpen)
            {
                return;
            }

            if (_modalManager != null && !_modalManager.PushModal(ModalType.Crafting))
            {
                return;
            }

            _station = station;
            _recipes.Clear();
            _recipes.AddRange(_runtime.GetRecipesForStation(station.StationType).OrderBy(r=>!_runtime.PreviewBatch(station,r,1).CanStart));
            _selectedRecipeIndex = 0;
            _quantity=1;
            _feedback = string.Empty;
            ResetLivingForgeSelection();
            _isOpen = true;
            _openedFrame=Time.frameCount;
            _view??=new WorkshopView(transform,SelectRecipe,SetQuantity,ConfirmBatch,Close,CancelJob,CollectJob,
                ()=>{CycleLivingForgeChoice();Refresh();},()=>{CycleLivingForgeMaterial();Refresh();},SwitchStation,UpgradeWorkshop);
            _view.Show(stationArt);
            _view.SetStationArt(station.StationType,stationArt);
            _view.Recipes(_recipes,_runtime.InventoryManager);
            Refresh();
            GameEventBus.Publish(new CraftingStationOpenedEvent(station.StationInstanceId));
        }

        public void Close()
        {
            if (!_isOpen)
            {
                return;
            }

            var stationId = _station != null ? _station.StationInstanceId : string.Empty;
            _isOpen = false;
            _station = null;
            _preview=null;
            _view?.Hide();
            _modalManager?.TryPopModal(ModalType.Crafting, out _);
            GameEventBus.Publish(new CraftingStationClosedEvent(stationId));
        }

        private RecipeDataSO Recipe => _selectedRecipeIndex<0 || _selectedRecipeIndex>=_recipes.Count?null:_recipes[_selectedRecipeIndex];
        private static string T(string pt,string en)=>LocalizationService.Text(pt,en);

        private void SelectRecipe(int index)
        {
            if(index< -1 || index>=_recipes.Count) return;
            _selectedRecipeIndex=index;
            _quantity=1;
            _feedback="";
            ResetLivingForgeSelection();
            Refresh();
        }

        private void SwitchStation(WorkshopType type)
        {
            if(!_isOpen || !_runtime.IsFarmWorkshop(_station))return;
            foreach(var entry in _runtime.WorkshopStations)
            {
                if(entry.StationType!=type)continue;
                _station=_runtime.GetOrCreateStation(entry.StationId,type);
                _recipes.Clear(); _recipes.AddRange(_runtime.GetRecipesForStation(type).OrderBy(r=>!_runtime.PreviewBatch(_station,r,1).CanStart));
                _selectedRecipeIndex=0;_quantity=1;_feedback="";
                ResetLivingForgeSelection();
                _view.Recipes(_recipes,_runtime.InventoryManager);
                _view.SetStationArt(type);
                Refresh();return;
            }
        }

        private void UpgradeWorkshop()
        {
            if(!_isOpen)return;
            bool success=_runtime.TryUpgradeWorkshop(_station,CindarsHope.Core.Bootstrap.GameBootstrap.Instance?.PlayerManager as CindarsHope.Player.PlayerManager);
            _feedback=success?CindarsHope.Localization.LocalizationService.Text("Oficina ampliada.","Workshop upgraded."):
                CindarsHope.Localization.LocalizationService.Text("Faltam ouro ou materiais.","Not enough gold or materials.");
            Refresh();
        }

        private void SetQuantity(int count)
        {
            _quantity=count;
            _feedback="";
            Refresh();
        }

        private void Refresh()
        {
            _reviewRequired=false;
            _seenRevision=_runtime.InventoryManager.Revision;
            _wasBusy=_station.IsBusy;
            _remainingSeconds=_station.HasActiveJob?Mathf.CeilToInt(_station.Job.RemainingSeconds):0;
            _preview=null;
            if(Recipe!=null && _quantity>0)
            {
                if (TryBuildLivingForgeSelection(_runtime.LivingForgeRank,_runtime.IsLivingForgeChargeAvailable,
                    _livingForgeChoice,_selectedCommonMaterialIndex,Recipe,_runtime.IsLivingForgeCommonIngredient,out var benefit,out string reason))
                    _preview=_runtime.PreviewBatch(_station,Recipe,_quantity,benefit);
                else _feedback=PresentFailure(reason);
            }
            Draw();
        }

        private void Draw()
        {
            var alternatives=Recipe!=null && _livingForgeChoice==LivingForgeBenefitChoice.SaveCommonMaterial ?
                CollectEligibleCommonMaterials(Recipe,_runtime.IsLivingForgeCommonIngredient):null;
            string material=alternatives!=null && alternatives.Count>0 ?
                ItemName(alternatives[Mathf.Clamp(_selectedCommonMaterialIndex,0,alternatives.Count-1)]):"";
            _view.Render(_runtime,_station,Recipe,_selectedRecipeIndex,_quantity,_preview,_feedback,_reviewRequired,_livingForgeChoice,material);
        }

        private void ConfirmBatch()
        {
            if(!_isOpen) return;
            if(_runtime.HasResearch(_station,Recipe))
            {
                var wallet=GameBootstrap.Instance?.PlayerManager as CindarsHope.Player.PlayerManager;
                _feedback=_runtime.TryStudyRecipe(_station,Recipe,wallet)?
                    LocalizationService.Text("Fórmula aprendida na bancada.","Formula learned at the workbench."):
                    LocalizationService.Text("Confira o ouro e o nível da oficina.","Check your gold and workshop level.");
                _view.Recipes(_recipes,_runtime.InventoryManager);
                Refresh();return;
            }
            if(_reviewRequired || _seenRevision!=_runtime.InventoryManager.Revision) { _feedback="";Refresh();return; }
            if(_preview==null || !_preview.CanStart) return;
            var reviewed=_preview;
            bool processing=!string.IsNullOrEmpty(Recipe.ProcessingStationId);
            bool collecting=processing && CindarsHope.Farm.Processing.FarmProcessingStationService.Instance?.HasActiveJob(Recipe.ProcessingStationId)==true;
            if(_runtime.TryConfirmBatch(reviewed,out string reason))
                _feedback=(collecting?T("Recolhido: ","Collected: "):processing || _station.HasActiveJob?T("Iniciado: ","Started: "):T("Feito: ","Crafted: "))+ItemName(reviewed.OutputItemId)+" ×"+reviewed.OutputAmount;
            else _feedback=PresentFailure(reason);
            Refresh();
        }

        private void CancelJob()
        {
            _feedback=_runtime.TryCancel(_station,out var reason)?LocalizationService.Get("ui.crafting.cancelled"):PresentFailure(reason);
            Refresh();
        }
        private void CollectJob()
        {
            _feedback=_runtime.TryCollect(_station,out var reason)?LocalizationService.Get("ui.crafting.collected"):PresentFailure(reason);
            Refresh();
        }

        private static string ItemName(string id)
        {
            var inventory = GameBootstrap.Instance?.InventoryManager as CindarsHope.Inventory.InventoryManager;
            return inventory != null && inventory.TryGetItemData(id, out var item)
                ? ItemDisplayNameFormatter.GetFullName(item) : LocalizationService.Get("ui.item.unknown");
        }

        public static string PresentFailure(string reason)
        {
            string translated=reason switch
            {
                "Station is unavailable."=>"A estação está indisponível.",
                "Recipe is unavailable."=>"A receita está indisponível.",
                "Inventory system is unavailable."=>"A mochila está indisponível.",
                "Inventory has no room to return all ingredients."=>"A mochila não tem espaço para devolver todos os materiais.",
                "Craft output is unavailable." or "Craft output is unavailable for Living Forge."=>"O produto desta receita está indisponível.",
                "Non-stackable crafted output must have amount one."=>"A receita deve produzir uma peça individual por fabricação.",
                "Ingredients could not be consumed safely."=>"Os materiais mudaram. Revise a prévia.",
                "Living Forge is not unlocked."=>"A Forja Viva ainda está bloqueada.",
                "Living Forge rank one only offers Quality."=>"No primeiro nível, a Forja Viva oferece qualidade.",
                "The selected Living Forge benefit is unavailable at this rank."=>"Este benefício da Forja Viva exige outro nível.",
                "Choose one Living Forge benefit before crafting."=>"Escolha um benefício da Forja Viva.",
                "Choose one common ingredient to save."=>"Escolha o material comum a poupar.",
                "Selected common material is not required by this recipe." or "Selected ingredient is not an eligible common material."=>"O material escolhido não pode ser poupado nesta receita.",
                "This recipe has no eligible common material to save."=>"A receita não tem um material comum que possa ser poupado.",
                "Living Forge must still consume at least one selected material."=>"A Forja Viva precisa consumir ao menos uma unidade do material escolhido.",
                "Selected Living Forge output variant is unavailable."=>"A versão do item aprimorada pela Forja Viva está indisponível.",
                "Living Forge charge could not be committed safely."=>"A carga da Forja Viva não está disponível.",
                "Living Forge charge could not be committed safely. Output remains at the station."=>"A carga da Forja Viva não está disponível. A produção continua na estação.",
                "Craft output cannot gain another quality stage."=>"O produto já atingiu a qualidade máxima.",
                "Living Forge quality requires durable non-stackable gear or a consumable payload batch of at most five." or
                "Rank three quality requires durable gear or a scalable consumable payload batch of at most five."=>"A qualidade exige equipamento durável ou um lote de até cinco consumíveis compatíveis.",
                _=>null
            };
            if(translated!=null) return T(translated,reason);
            if (reason == "Workshop conditions changed. Review again.") return T("As condições da oficina mudaram. Revise a prévia.","Workshop conditions changed. Review again.");
            if (reason == "Invalid batch size.") return T("Quantidade inválida para esta receita.","Invalid batch size for this recipe.");
            if (reason == "Living Forge applies to one craft.") return T("A Forja Viva se aplica a uma fabricação por vez.","Living Forge applies to one craft at a time.");
            if (reason == "Living Forge charge is unavailable for this day.") return T("A carga de Forja Viva já foi usada ou reservada.","Today's Living Forge charge is used or reserved.");
            if (reason == "Recipe is locked.") return T("Receita bloqueada.","Recipe is locked.");
            if (reason == "Recipe has no ingredients.") return T("A receita não tem materiais configurados.","The recipe has no ingredients.");
            if (reason == "Ingredient origin could not be preserved.") return T("Estes materiais não podem ser usados neste lote.","These materials cannot be used for this batch.");
            if (reason != null && reason.StartsWith("Requires station level ")) return T("A estação precisa atingir o nível ","Required station level: ")+reason.Substring("Requires station level ".Length);
            if (reason == "Only an in-progress job can be cancelled.") return LocalizationService.Get("ui.crafting.cancel_unavailable");
            if (reason == "No completed output to collect.") return LocalizationService.Get("ui.crafting.collect_unavailable");
            if (reason != null && reason.StartsWith("Missing ingredient ")) return LocalizationService.Get("ui.crafting.material_missing");
            if (reason != null && reason.StartsWith("Inventory is full")) return LocalizationService.Get("ui.crafting.inventory_full");
            if (reason == "Not enough stamina.") return LocalizationService.Get("ui.crafting.stamina_missing");
            if (reason == "Station already has a pending job or output.") return LocalizationService.Get("ui.crafting.busy");
            return LocalizationService.Get(reason);
        }

        public static bool TryBuildLivingForgeSelection(
            int rank,
            bool chargeAvailable,
            LivingForgeBenefitChoice choice,
            int selectedCommonMaterialIndex,
            RecipeDataSO recipe,
            System.Func<string, bool> isCommonIngredient,
            out LivingForgeCraftSelection selection,
            out string failureReason)
        {
            selection = default;
            if (rank <= 0 || !chargeAvailable)
            {
                failureReason = string.Empty;
                return true;
            }

            if (choice == LivingForgeBenefitChoice.None)
            {
                failureReason = string.Empty;
                return true;
            }

            if (choice == LivingForgeBenefitChoice.Quality)
            {
                selection = new LivingForgeCraftSelection(choice);
                failureReason = string.Empty;
                return true;
            }

            if (rank == 1)
            {
                failureReason = "Living Forge rank one only offers Quality.";
                return false;
            }

            var commonMaterials = CollectEligibleCommonMaterials(recipe, isCommonIngredient);
            if (commonMaterials.Count == 0)
            {
                failureReason = "This recipe has no eligible common material to save.";
                return false;
            }

            int index = Mathf.Clamp(selectedCommonMaterialIndex, 0,
                commonMaterials.Count - 1);
            selection = new LivingForgeCraftSelection(
                LivingForgeBenefitChoice.SaveCommonMaterial, commonMaterials[index]);
            failureReason = string.Empty;
            return true;
        }

        public static List<string> CollectEligibleCommonMaterials(
            RecipeDataSO recipe,
            System.Func<string, bool> isCommonIngredient)
        {
            var result = new List<string>();
            if (recipe?.Ingredients == null || isCommonIngredient == null)
                return result;

            foreach (var ingredient in recipe.Ingredients)
            {
                if (string.IsNullOrWhiteSpace(ingredient.ItemId) || ingredient.Amount <= 1 ||
                    !isCommonIngredient(ingredient.ItemId) || result.Contains(ingredient.ItemId))
                    continue;
                result.Add(ingredient.ItemId);
            }

            return result;
        }

        private void CycleLivingForgeChoice()
        {
            if (_runtime == null || _runtime.LivingForgeRank <= 0 ||
                !_runtime.IsLivingForgeChargeAvailable)
                return;

            if (_runtime.LivingForgeRank == 1)
            {
                _livingForgeChoice = _livingForgeChoice == LivingForgeBenefitChoice.None
                    ? LivingForgeBenefitChoice.Quality
                    : LivingForgeBenefitChoice.None;
                _feedback = string.Empty;
                return;
            }

            _livingForgeChoice = _livingForgeChoice switch
            {
                LivingForgeBenefitChoice.None => LivingForgeBenefitChoice.Quality,
                LivingForgeBenefitChoice.Quality => LivingForgeBenefitChoice.SaveCommonMaterial,
                _ => LivingForgeBenefitChoice.None
            };
            _selectedCommonMaterialIndex = 0;
            _feedback = string.Empty;
        }

        private void CycleLivingForgeMaterial()
        {
            if (_runtime == null || _recipes.Count == 0 ||
                _livingForgeChoice != LivingForgeBenefitChoice.SaveCommonMaterial)
                return;

            var materials = CollectEligibleCommonMaterials(
                _recipes[_selectedRecipeIndex], _runtime.IsLivingForgeCommonIngredient);
            if (materials.Count > 0)
                _selectedCommonMaterialIndex =
                    (_selectedCommonMaterialIndex + 1) % materials.Count;
        }

        private void ResetLivingForgeSelection()
        {
            _livingForgeChoice = LivingForgeBenefitChoice.None;
            _selectedCommonMaterialIndex = 0;
        }
    }
}
