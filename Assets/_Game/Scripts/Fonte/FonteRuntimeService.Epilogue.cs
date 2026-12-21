using System;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Cave.Runtime;
using CindarsHope.Combat.Magic;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.MainProgression;
using CindarsHope.MainProgression.Runtime;
using CindarsHope.Player;
using CindarsHope.Save;
using CindarsHope.World.Scenes;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace CindarsHope.Fonte
{
    public partial class FonteRuntimeService
    {
        public const string IthryndorGateId="ending_ithryndor";
        public const int FountainFloor=101;
        public int LastEpilogueDay {get;private set;}
        public bool BranchDone {get;private set;}
        public bool EncounterRequested {get;private set;}
        public bool SealNextTrap {get;private set;}
        public int Corruption {get;private set;}
        private int _exposureRemaining;
        private string _exposureFloor;
        private float _nextExposure;
        private bool _claiming;
        private bool _travelToEncounter;
        private CindarsHope.Combat.EnemyHealth _dragon;
        private int _encounterHp;
        public void BindEncounter(CindarsHope.Combat.EnemyHealth dragon)
        {
            _dragon=dragon;
            if (_encounterHp>0) dragon.RestoreHp(_encounterHp);
            _encounterHp=dragon.CurrentHp;
        }
        private void EnterEpilogueScene(Scene scene, LoadSceneMode mode)
        {
            if (scene.name!=SceneNames.CaveRuntime) { _exposureFloor=null;_exposureRemaining=0;return; }
            if (!_travelToEncounter) return;
            _travelToEncounter=false;
            CaveRunManager.Instance?.EnterLevel(FountainFloor);
        }
        public IthryndorBranch Branch => _progression?.FinalChoiceState==FinalChoiceStatus.Resolved
            ? EndgameGate.BranchForEnding(_progression.PostGameWorldState):IthryndorBranch.None;
        public bool CanClaimEpilogue => Branch!=IthryndorBranch.None && LastEpilogueDay!=CurrentDay;

        private void SubscribeEpilogue()
        {
            SceneManager.sceneLoaded+=EnterEpilogueScene;
            GameEventBus.Subscribe<CaveBossDefeatedEvent>(AfterBoss);
            GameEventBus.Subscribe<CaveLevelEnteredEvent>(AfterFloor);
            GameEventBus.Subscribe<EndgameEncounterChangedEvent>(OnFinalEncounter);
        }
        private void UnsubscribeEpilogue()
        {
            SceneManager.sceneLoaded-=EnterEpilogueScene;
            GameEventBus.Unsubscribe<CaveBossDefeatedEvent>(AfterBoss);
            GameEventBus.Unsubscribe<CaveLevelEnteredEvent>(AfterFloor);
            GameEventBus.Unsubscribe<EndgameEncounterChangedEvent>(OnFinalEncounter);
        }

        // Corvus can grant Hope after the Archivist falls, including after a surface save/load.
        internal void ResumeFinalQuestion()
        {
            if (_progression.FinalChoiceState != FinalChoiceStatus.Unavailable ||
                _progression.Level101AccessState != Level101AccessStatus.Unlocked ||
                !_progression.IsFragmentIntegrated(MainFragmentType.Hope)) return;

            var victories = CaveRunStateCache.Cached?.BossDefeatStates;
            if (victories == null) return;
            bool Defeated(string id) => victories.TryGetValue(id, out var state) &&
                state != null && state.IsDefeated && state.BossGateId == id &&
                state.CaveLevel == (id == EndgameEncounterCatalog.ElderBossId ? 100 : FountainFloor);
            if (!Defeated(EndgameEncounterCatalog.ElderBossId)) return;
            for (int i = 0; i < EndgameEncounterCatalog.Count - 1; i++)
                if (!Defeated(EndgameEncounterCatalog.At(i).BossId)) return;

            new EndgameSequenceController().Resume(Defeated);
        }

        private void OnFinalEncounter(EndgameEncounterChangedEvent encounter)
        {
            if (encounter.BossId != EndgameEncounterCatalog.IthryndorBossId ||
                EndgameEncounterCatalog.At(encounter.Index)?.BossId != encounter.BossId ||
                _progression.FinalChoiceState != FinalChoiceStatus.Unavailable ||
                _progression.Level101AccessState != Level101AccessStatus.Unlocked ||
                !_progression.IsFragmentIntegrated(MainFragmentType.Hope)) return;

            _progression.FinalChoiceState = FinalChoiceStatus.Available;
            RefreshUnlocks();
        }

        public bool MeetIthryndor()
        {
            if(BranchDone || Branch==IthryndorBranch.None)return false;
            if(Branch==IthryndorBranch.AllyNoFight){BranchDone=true;return true;}
            bool previous=EncounterRequested; EncounterRequested=true;
            _travelToEncounter=true;
            var travel=SceneTransitionRouter.Execute(new SceneTransitionRequest(SceneManager.GetActiveScene().name,SceneNames.CaveRuntime,"cave_from_farm",IthryndorGateId));
            if(travel.Succeeded)return true;
            EncounterRequested=previous;
            _travelToEncounter=false;
            return false;
        }

        private void AfterBoss(CaveBossDefeatedEvent e)
        {
            if(EncounterRequested && e.CaveLevel==FountainFloor && e.BossGateId==IthryndorGateId)
            {BranchDone=true;EncounterRequested=false;_encounterHp=0;_dragon=null;}
        }

        public bool ClaimEpilogue()
        {
            if(_claiming||!CanClaimEpilogue)return false;
            var boot=GameBootstrap.Instance;
            var bag=boot?.InventoryManager as InventoryManager;
            var mana=boot?.ManaManager as ManaManager;
            var branch=Branch;
            if(branch==IthryndorBranch.AllyNoFight && (bag==null || mana==null))return false;
            if(branch==IthryndorBranch.FullFourPhase && bag==null)return false;
            _claiming=true;
            int oldDay=LastEpilogueDay;
            LastEpilogueDay=CurrentDay;
            try
            {
                if(branch==IthryndorBranch.CeremonialPartial)
                {
                    var barrier=PlayerBarrierState.ActiveInstance;
                    int existing=barrier!=null && barrier.IsActive(Time.time)?barrier.RemainingAbsorb:0;
                    PlayerBarrierState.Cast((int)Math.Min(int.MaxValue,(long)existing+30),float.PositiveInfinity,Time.time,"anya_seal");
                    SealNextTrap=true;
                    return true;
                }
                string item=branch==IthryndorBranch.AllyNoFight?LivingWaterItemId:"item_material_bromecian_alloy";
                var origin=new[] {new ItemOriginLot(ItemOriginKind.Earned,1)};
                if(!bag.TryAddItemWithLots(item,1,origin,false).Success){LastEpilogueDay=oldDay;return false;}
                if(branch==IthryndorBranch.AllyNoFight)mana.RestoreMana(mana.MaxMana);
                else if(Corruption<int.MaxValue)Corruption++;
                bag.PublishCommittedInventoryChange(item,1);
                return true;
            }
            finally{_claiming=false;}
        }

        public bool TryConsumeTrapSeal()
        {
            if(!SealNextTrap||Branch!=IthryndorBranch.CeremonialPartial)return false;
            SealNextTrap=false;return true;
        }

        private void AfterFloor(CaveLevelEnteredEvent e)
        {
            string floor=e.CaveRunSeed+"/"+e.CaveLevel;
            if(_exposureFloor==floor)return;
            _exposureFloor=floor;
            _exposureRemaining=Branch==IthryndorBranch.FullFourPhase?2*Math.Min(6,Corruption):0;
            _nextExposure=Time.time+1;
        }

        private void Update()
        {
            if(_dragon!=null && !BranchDone)_encounterHp=_dragon.CurrentHp;
            if(_exposureRemaining<=0 || SceneManager.GetActiveScene().name!=SceneNames.CaveRuntime || Time.time<_nextExposure)return;
            if(!(GameBootstrap.Instance?.PlayerManager is PlayerManager player) || player.CurrentHP<=0)return;
            if(CindarsHope.Combat.PlayerDamageReceiver.IsInSpawnGrace){_nextExposure=Time.time+1;return;}
            _nextExposure=Time.time+1;_exposureRemaining--;
            CindarsHope.Combat.PlayerDamageReceiver.ApplyDamage(player,1,"fonte_corruption");
        }

        public void CaptureEpilogue(FonteSaveData data)
        {
            data.LastEpilogueDay=LastEpilogueDay;data.IthryndorBranchDone=BranchDone;
            data.IthryndorEncounterRequested=EncounterRequested;data.SealNextTrap=SealNextTrap;
            var barrier=PlayerBarrierState.ActiveInstance;
            data.FountainSealBarrier=barrier?.SourceSpellId=="anya_seal" && barrier.IsActive(Time.time)?barrier.RemainingAbsorb:0;
            data.IthryndorHp=_dragon!=null && !BranchDone?_dragon.CurrentHp:_encounterHp;
            data.FonteCorruption=Corruption;data.ExposureFloor=_exposureFloor;data.ExposureRemaining=_exposureRemaining;
        }
        public void RestoreEpilogue(FonteSaveData data)
        {
            LastEpilogueDay=data?.LastEpilogueDay??0;BranchDone=data?.IthryndorBranchDone??false;
            EncounterRequested=!BranchDone && (data?.IthryndorEncounterRequested??false);
            if(data?.FountainSealBarrier>0) PlayerBarrierState.Cast(data.FountainSealBarrier,float.PositiveInfinity,Time.time,"anya_seal");
            else if(PlayerBarrierState.ActiveInstance?.SourceSpellId=="anya_seal")PlayerBarrierState.Clear();
            _dragon=null;_encounterHp=Math.Max(0,data?.IthryndorHp??0);_travelToEncounter=false;
            SealNextTrap=data?.SealNextTrap??false;Corruption=Math.Max(0,data?.FonteCorruption??0);
            _exposureFloor=data?.ExposureFloor;_exposureRemaining=Mathf.Clamp(data?.ExposureRemaining??0,0,12);
            _nextExposure=Time.time+1;
        }
    }
}
