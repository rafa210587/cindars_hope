using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.MainProgression;
using CindarsHope.World.Altars;
using System.Linq;
using UnityEngine;

namespace CindarsHope.Fonte
{
    /// <summary>
    /// Host runtime do estado da Fonte de Anya (FonteAnyaSection WAVE 10, antes órfão) e da
    /// MainProgressionSection (fragmentos). Recarga de Água Viva no DayStarted; concessão
    /// 1×/dia gated pelo FonteFunctionUnlockService. F10 chamará IntegrateFragment.
    /// </summary>
    [DisallowMultipleComponent]
    public partial class FonteRuntimeService : MonoBehaviour
    {
        public const string LivingWaterItemId = "item_consumable_agua_viva";

        private static FonteRuntimeService _instance;

        private readonly FonteFunctionUnlockService _unlockService = new FonteFunctionUnlockService();
        private readonly MainProgressionService _progressionService = new MainProgressionService();
        private FonteAnyaSection _section = new FonteAnyaSection();
        private MainProgressionSection _progression = new MainProgressionSection();
        private int _lastGrantDay = -1;
        private int _currentDay = 1;
        private readonly GodMarkService _marks=new GodMarkService();
        public GodMarkService Marks=>_marks;
        public string PaidRecoveryCorpseId { get; private set; }
        public void RestorePaidRecovery(string id)=>PaidRecoveryCorpseId=id;
        public int RecoveryFee(Player.Death.Corpse corpse)=>corpse?.CorpseId==PaidRecoveryCorpseId?0:
            City.Services.CityServiceRuntimeBootstrap.FlagService?.IsSet("service_unlock_zrix_rescue_discount")==true?30:50;
        public bool RecoverBelongings()
        {
            var boot=GameBootstrap.Instance;
            if(!(boot?.CorpseRecoveryManager is Player.Death.CorpseRecoveryManager manager)||!manager.HasActiveCorpse||
                !(boot.PlayerManager is Player.PlayerManager wallet))return false;
            var corpse=manager.ActiveCorpse;int fee=RecoveryFee(corpse),gold=corpse.GoldAmount,items=corpse.GetTotalRecoverableItems();
            if((long)wallet.CurrentGold+gold<fee || (gold>0&&!wallet.CanCreditGoldChecked(gold)))return false;
            manager.RecoverCorpse();
            if(gold==corpse.GoldAmount && items==corpse.GetTotalRecoverableItems() && manager.HasActiveCorpse)return false;
            if(fee>0&&!wallet.TrySpendGold(fee))return false;
            PaidRecoveryCorpseId=corpse.CorpseId;return true;
        }
        private static Inventory.InventoryManager Inventory=>GameBootstrap.Instance?.InventoryManager as Inventory.InventoryManager;
        private static string Crop()=>Inventory?.Slots.FirstOrDefault(s=>s!=null&&!s.IsEmpty&&s.ItemId.StartsWith("item_crop_",System.StringComparison.Ordinal))?.ItemId;
        private static bool OfferCrop(){var id=Crop();return id!=null && Inventory.RemoveItem(id,1);}

        public static FonteRuntimeService Instance => _instance;

        public FonteAnyaSection Section => _section;
        public MainProgressionSection Progression => _progression;
        public int LastGrantDay => _lastGrantDay;
        public int CurrentDay => GameBootstrap.Instance?.GameTimeManager?.CurrentDay??_currentDay;

        public static bool CanGrantToday(int lastGrantDay, int today)
        {
            return lastGrantDay != today;
        }

        /// <summary>Integra um fragmento (chamado por reward de quest — F10) e destrava funções.</summary>
        public bool IntegrateFragment(MainFragmentType fragmentType)
        {
            var result = _progressionService.TryIntegrateFragment(_progression, fragmentType, CurrentDay, false);
            if (!result.Success)
            {
                Debug.LogWarning($"FonteRuntimeService: fragmento {fragmentType} recusado ({result.FailureReason}).");
                return false;
            }

            RefreshUnlocks();
            return true;
        }

        /// <summary>Reavalia destravas a partir dos fragmentos integrados (honesto — service WAVE 10 decide).</summary>
        public void RefreshUnlocks()
        {
            _unlockService.TryUnlock(_section, FonteFunction.ReturnPoint, _progression);

            var water = _unlockService.TryUnlock(_section, FonteFunction.LimitedLivingWater, _progression);
            if (water.Success && !_section.LivingWater.Unlocked)
            {
                _section.LivingWater.Unlocked = true;
                _section.LivingWater.CurrentCharges = _section.LivingWater.MaxCharges;
                _section.LivingWater.InventoryItemId = LivingWaterItemId;
            }

            var respec = _unlockService.TryUnlock(_section, FonteFunction.Respec, _progression);
            if (respec.Success)
            {
                _section.Respec.Unlocked = true;
            }
        }

        /// <summary>Coleta 1 frasco de Água Viva (1×/dia, consome carga). Idempotente por dia.</summary>
        public FonteUseResult TryCollectLivingWater() => UseLivingWater(true);
        public FonteUseResult TryDrinkLivingWater() => UseLivingWater(false);

        private FonteUseResult UseLivingWater(bool bottle)
        {
            int today=CurrentDay;
            if (!CanGrantToday(_lastGrantDay, today))
            {
                return FonteUseResult.Fail("ALREADY_GRANTED_TODAY");
            }

            var result = _unlockService.EvaluateUseRequest(_section, new FonteUseRequest
            {
                RequestedFunction = FonteFunction.LimitedLivingWater,
                CurrentDay = today,
                AvailableLivingWaterCharges = _section.LivingWater.CurrentCharges
            });

            if (!result.Success)
            {
                return result;
            }

            // arch: quebra do par mutuo Core|Inventory (2026-07-15) — cast local para o tipo concreto
            // (GameBootstrap.InventoryManager agora retorna a porta IInventoryRuntime).
            var boot=GameBootstrap.Instance;
            var inventory=Inventory;
            var player=boot?.PlayerManager as Player.PlayerManager;
            var stamina=boot?.StaminaManager as Player.StaminaManager;
            var mana=boot?.ManaManager as Player.ManaManager;
            if(!bottle && (player==null || stamina==null || mana==null))return FonteUseResult.Fail("PLAYER_UNAVAILABLE");
            int previousDay=_lastGrantDay;
            _lastGrantDay=today;
            _section.LivingWater.CurrentCharges-=result.LivingWaterChargesConsumed;
            if (bottle && (inventory == null || !inventory.AddItem(LivingWaterItemId, 1)))
            {
                _lastGrantDay=previousDay;
                _section.LivingWater.CurrentCharges+=result.LivingWaterChargesConsumed;
                return FonteUseResult.Fail("INVENTORY_UNAVAILABLE_OR_FULL");
            }
            if (!bottle)
            {
                player.RestoreHP(player.MaxHP);stamina.AddStamina(stamina.MaxStamina);mana.RestoreMana(mana.MaxMana);
            }

            _section.LastUseRecords.Add(new FonteUseRecord
            {
                Function = FonteFunction.LimitedLivingWater,
                UsedAtDay = today
            });

            // fable_37 (CA pico): ponto ÚNICO nomeado do bônus de Água Viva por pico de Lua Pálida (F17).
            // Lê WorldEventHooks (resolução do dia); sem pico de Pálida => 0 (neutro). A Fonte não conhece
            // o WorldEventService. O bônus não consome cargas (é dádiva do pico) e respeita o inventário.
            var extraAguaViva = World.Events.WorldEventHooks.GetExtraAguaViva();
            if (bottle && extraAguaViva > 0 && inventory.AddItem(LivingWaterItemId, extraAguaViva))
            {
                GameEventBus.Publish(new PlayerActionFeedbackEvent(
                    $"A Lua Pálida abençoa a Fonte: +{extraAguaViva} Água Viva."));
            }

            GameEventBus.Publish(new PlayerActionFeedbackEvent(bottle
                ?Localization.LocalizationService.Text("Você recolheu um frasco de água viva.","You filled a bottle of living water.")
                :Localization.LocalizationService.Text("A água viva restaurou seus vitais.","Living water restored your vitals.")));
            return result;
        }

        /// <summary>
        /// fable_43 — restore the endgame fields of the live MainProgressionSection (level-100/101
        /// gate, final-choice status, current act and post-game world state). Called by SaveManager
        /// AFTER <see cref="RestoreFromSave"/> has rebuilt the integrated fragments. Simple types
        /// only; a legacy save (defaults) leaves the endgame not started. Safe to call with the
        /// section absent.
        /// </summary>
        public void RestoreEndgameState(
            int currentAct, int level100GateState, int level101AccessState, int finalChoiceState, string postGameWorldState)
        {
            if (_progression == null) _progression = new MainProgressionSection();
            _progression.CurrentAct = (MainAct)currentAct;
            _progression.Level100GateState = (Level100GateStatus)level100GateState;
            _progression.Level101AccessState = (Level101AccessStatus)level101AccessState;
            _progression.FinalChoiceState = (FinalChoiceStatus)finalChoiceState;
            _progression.PostGameWorldState = string.IsNullOrEmpty(postGameWorldState) ? null : postGameWorldState;
        }

        public void RestoreFromSave(int fonteState, System.Collections.Generic.List<int> unlockedFunctions,
            bool livingWaterUnlocked, int livingWaterCharges, int lastGrantDay, System.Collections.Generic.List<int> integratedFragments)
        {
            _section = new FonteAnyaSection { FonteState = (FonteState)fonteState };
            if (unlockedFunctions != null)
            {
                foreach (var fn in unlockedFunctions)
                {
                    _section.UnlockedFunctions.Add((FonteFunction)fn);
                }
            }

            _section.LivingWater.Unlocked = livingWaterUnlocked;
            _section.LivingWater.CurrentCharges = Mathf.Max(0, livingWaterCharges);
            _section.LivingWater.InventoryItemId = LivingWaterItemId;
            _lastGrantDay = lastGrantDay;

            _progression = new MainProgressionSection();
            if (integratedFragments != null)
            {
                foreach (var fragment in integratedFragments)
                {
                    _progression.FragmentStates.Add(new FragmentStateRecord
                    {
                        FragmentType = (MainFragmentType)fragment,
                        AcquisitionState = FragmentAcquisitionState.Integrated
                    });
                }
            }

            RefreshUnlocks();
        }

        private void Awake()
        {
            if (_instance != null && _instance != this)
            {
                Destroy(gameObject);
                return;
            }

            _instance = this;
            if (transform.parent == null) DontDestroyOnLoad(gameObject);
            RefreshUnlocks();
        }

        private void OnEnable()
        {
            if(_instance!=this)return;
            GodMarkRuntime.Activate(_marks,new DelegateGodMarkWorldContext{
                DayNumberSource=()=>CurrentDay,
                IsNightSource=()=>GameBootstrap.Instance?.GameTimeManager?.CurrentPhase==GamePhaseChangedEvent.GamePhase.Night,
                IsAlihanaLunarPeakSource=()=>CurrentDay%28==7 && GameBootstrap.Instance?.GameTimeManager?.CurrentPhase==GamePhaseChangedEvent.GamePhase.Night,
                HasCropOfferingSource=()=>Crop()!=null,ConsumeCropOfferingSource=OfferCrop});
            GameEventBus.Subscribe<DayStartedEvent>(OnDayStarted);
            SubscribeEpilogue();
        }

        private void OnDisable()
        {
            if(ReferenceEquals(GodMarkRuntime.Service,_marks))GodMarkRuntime.Deactivate();
            GameEventBus.Unsubscribe<DayStartedEvent>(OnDayStarted);
            UnsubscribeEpilogue();
        }

        private void OnDestroy()
        {
            if (_instance == this)
            {
                _instance = null;
            }
        }

        private void OnDayStarted(DayStartedEvent evt)
        {
            _currentDay = evt.DayNumber;

            // Recarga: +1 carga por dia até o máximo (política limitada canônica).
            if (_section.LivingWater.Unlocked && _section.LivingWater.CurrentCharges < _section.LivingWater.MaxCharges)
            {
                _section.LivingWater.CurrentCharges++;
                _section.LivingWater.LastRechargeDay = _currentDay;
            }
        }
    }

    /// <summary>Garante o host da Fonte em runtime (padrão bootstrap do projeto).</summary>
    public static class FonteRuntimeBootstrap
    {
        public static FonteRuntimeService Install(Transform owner)
        {
            var existing = Object.FindAnyObjectByType<FonteRuntimeService>();
            if (existing != null)
            {
                return existing;
            }

            var go = new GameObject("FonteRuntimeService");
            if (owner != null) go.transform.SetParent(owner, false);
            else Object.DontDestroyOnLoad(go);
            var service = go.AddComponent<FonteRuntimeService>();
            Debug.Log("[FonteRuntimeBootstrap] FonteRuntimeService instanciado via bootstrap.");
            return service;
        }
    }
}
