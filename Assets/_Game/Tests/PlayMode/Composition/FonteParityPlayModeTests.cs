using System;
using System.Collections;
using System.IO;
using System.Linq;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Fonte;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Localization;
using CindarsHope.MainProgression;
using CindarsHope.Player;
using CindarsHope.Player.Death;
using CindarsHope.Save;
using CindarsHope.Save.Providers;
using CindarsHope.UI.Title;
using CindarsHope.World.Altars;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed class FonteParityPlayModeTests
    {
        [UnityTest]
        public IEnumerator EndingEpilogues_KeepDailyGiftsAndDragonDefeatAcrossReentry()
        {
            if(GameBootstrap.Instance!=null){UnityEngine.Object.Destroy(GameBootstrap.Instance.gameObject);yield return null;}
            string folder=Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",Guid.NewGuid().ToString("N"));
            void Isolate(Scene scene,LoadSceneMode mode)=>(GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(folder);
            SceneManager.sceneLoaded+=Isolate;
            try
            {
                yield return SceneManager.LoadSceneAsync(SceneNames.Farm);
                yield return null;yield return null;
                if(CampaignTitleView.Instance?.IsOpen==true)CampaignTitleView.Instance.Close();
                var f=FonteRuntimeService.Instance;var provider=new FonteSectionProvider();
                var bag=(InventoryManager)GameBootstrap.Instance.InventoryManager;
                var mana=(ManaManager)GameBootstrap.Instance.ManaManager;
                bag.Clear();
                void SetEnding(string id)=>f.RestoreEndgameState(5,0,0,(int)FinalChoiceStatus.Resolved,id);
                void Reenter()
                {
                    var progression=new MainProgressionSectionProvider();
                    var fountainState=provider.Capture(null);var endingState=progression.Capture(null);
                    provider.Restore(fountainState);progression.Restore(endingState);
                }
                SetEnding("ending_protect");mana.SetMana(1);
                Assert.IsTrue(f.MeetIthryndor());Assert.IsTrue(f.ClaimEpilogue());
                Reenter();
                Assert.IsFalse(f.ClaimEpilogue());Assert.IsFalse(f.MeetIthryndor());
                Assert.AreEqual(1,bag.GetAmount(FonteRuntimeService.LivingWaterItemId));Assert.AreEqual(mana.MaxMana,mana.CurrentMana);
                GameBootstrap.Instance.TimeManager.AdvanceDay();
                Assert.IsTrue(f.ClaimEpilogue());Assert.IsFalse(f.ClaimEpilogue());
                Assert.AreEqual(2,bag.GetAmount(FonteRuntimeService.LivingWaterItemId));
                provider.Restore(new FonteSaveData());SetEnding("ending_use");
                Assert.IsTrue(f.ClaimEpilogue());Reenter();Assert.IsFalse(f.ClaimEpilogue());
                Assert.AreEqual(1,f.Corruption);Assert.AreEqual(1,bag.GetAmount("item_material_bromecian_alloy"));
                provider.Restore(new FonteSaveData());SetEnding("ending_seal");
                CindarsHope.Combat.Magic.PlayerBarrierState.Clear();
                Assert.IsTrue(f.ClaimEpilogue());Reenter();Assert.IsFalse(f.ClaimEpilogue());
                Assert.AreEqual(30,CindarsHope.Combat.Magic.PlayerBarrierState.ActiveInstance.RemainingAbsorb);
                Assert.IsTrue(f.TryConsumeTrapSeal());Reenter();Assert.IsFalse(f.TryConsumeTrapSeal());
                Assert.IsTrue(f.MeetIthryndor());
                for(int i=0;i<240 && SceneManager.GetActiveScene().name!=SceneNames.CaveRuntime;i++)yield return null;
                yield return null;yield return null;
                Assert.AreEqual(FonteRuntimeService.FountainFloor,CindarsHope.Cave.Runtime.CaveRunManager.Instance.CurrentCaveLevel);
                var dragon=SceneManager.GetActiveScene().GetRootGameObjects().SelectMany(root=>root.GetComponentsInChildren<CindarsHope.Combat.EnemyHealth>()).Single(e=>e.EnemyId=="boss_ithryndor");
                Assert.AreEqual(32,dragon.MaxHp);
                Assert.IsNotNull(dragon.GetComponent<CindarsHope.Cave.Runtime.BossBrainController>());
                dragon.TakeDamage(1000000);yield return null;
                Assert.IsTrue(f.BranchDone);
                Reenter();Assert.IsFalse(f.MeetIthryndor());Assert.IsFalse(f.ClaimEpilogue());
            }
            finally{SceneManager.sceneLoaded-=Isolate;CindarsHope.Combat.Magic.PlayerBarrierState.Clear();}
        }

        [UnityTest]
        public IEnumerator FountainActionsAndWaterShareTheDailyCharge()
        {
            var folder=Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",Guid.NewGuid().ToString("N"));
            void Isolate(Scene scene,LoadSceneMode mode)=>(GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(folder);
            SceneManager.sceneLoaded+=Isolate;
            try{yield return SceneManager.LoadSceneAsync("FarmScene");}finally{SceneManager.sceneLoaded-=Isolate;}
            yield return null;yield return null;
            if(CampaignTitleView.Instance!=null && CampaignTitleView.Instance.IsOpen)CampaignTitleView.Instance.Close();
            var boot=GameBootstrap.Instance;
            var fountain=SceneManager.GetActiveScene().GetRootGameObjects().Single(x=>x.name=="FonteAnya").GetComponentInChildren<FonteInteractable>();
            var actor=SceneManager.GetActiveScene().GetRootGameObjects().Single(x=>x.name=="Player");
            var pos=actor.GetComponent<Rigidbody2D>();pos.position=fountain.transform.position;
            var fonte=FonteRuntimeService.Instance;var provider=new FonteSectionProvider();var original=provider.Capture(null);
            var inventory=(InventoryManager)boot.InventoryManager;var backpack=inventory.CaptureSaveData();
            var player=(PlayerManager)boot.PlayerManager;
            int oldHP=player.CurrentHP,oldGold=player.CurrentGold;
            var mana=(ManaManager)boot.ManaManager;int oldMana=mana.CurrentMana;
            var stamina=(StaminaManager)boot.StaminaManager;int oldStamina=stamina.CurrentStamina;
            var recovery=(CorpseRecoveryManager)boot.CorpseRecoveryManager;
            var oldCorpse=recovery.ActiveCorpse;
            var language=LocalizationService.Language;
            try
            {
                provider.Restore(new FonteSaveData());
                LocalizationService.SetLanguage("pt-BR");fountain.Interact(actor);
                Assert.That(boot.ModalManager.CurrentModal,Is.EqualTo(ModalType.AnyaFountain));
                Assert.That(fountain.InteractionPrompt,Is.EqualTo("Fonte de Anya"));
                var dir=Environment.GetEnvironmentVariable("CINDARS_SHEET_CAPTURE_DIR");
#if UNITY_EDITOR
                if(!string.IsNullOrEmpty(dir))
                {
                    using(new CharacterSheetPlayModeTests.PortraitGameView(1280,800))
                    {
                        for(int i=0;i<120 && Screen.width!=1280;i++)yield return null;
                        yield return BuyPanelComparisonPlayModeTests.CaptureStore(dir,"fonte.png");
                        LocalizationService.SetLanguage("en");yield return null;
                        yield return BuyPanelComparisonPlayModeTests.CaptureStore(dir,"fonte-en.png");
                    }
                    LocalizationService.SetLanguage("pt-BR");
                    using(new CharacterSheetPlayModeTests.PortraitGameView(412,820))
                    {
                        for(int i=0;i<120 && Screen.width!=412;i++)yield return null;
                        yield return BuyPanelComparisonPlayModeTests.CaptureStore(dir,"fonte-retrato.png");
                    }
                }
#endif
                LocalizationService.SetLanguage("en");
                Assert.That(fountain.InteractionPrompt,Is.EqualTo("Anya’s spring"));
                var openNote=typeof(FonteInteractable).GetMethod("OpenNotes",System.Reflection.BindingFlags.Instance|System.Reflection.BindingFlags.NonPublic);
                Assert.AreEqual(true,openNote.Invoke(fountain,null));
                var notes=boot.GetComponent<CindarsHope.UI.Runtime.Screens.VaalaraFieldNotes>();
                var flags=System.Reflection.BindingFlags.Instance|System.Reflection.BindingFlags.NonPublic;
                Assert.AreEqual("fountain",notes.GetType().GetProperty("NoteContext",flags).GetValue(notes));
                notes.GetType().GetMethod("EndNotes",flags).Invoke(notes,null);
                Assert.AreEqual(ModalType.AnyaFountain,boot.ModalManager.CurrentModal);
                Assert.AreEqual(false,typeof(FonteInteractable).GetField("_writing",flags).GetValue(fountain));
                Assert.IsFalse(fonte.TryDrinkLivingWater().Success);
                Assert.IsTrue(fonte.IntegrateFragment(MainFragmentType.Water));
                player.SetHP(1);mana.SetMana(1);stamina.TrySpendStamina(Mathf.Max(0,stamina.CurrentStamina-1));
                Assert.IsTrue(fonte.TryDrinkLivingWater().Success);Assert.AreEqual(player.MaxHP,player.CurrentHP);
                Assert.AreEqual(mana.MaxMana,mana.CurrentMana);Assert.AreEqual(stamina.MaxStamina,stamina.CurrentStamina);
                Assert.IsFalse(fonte.TryCollectLivingWater().Success);
                inventory.Clear();
                Assert.IsTrue(inventory.AddItem("item_crop_carrot",1),"A fixture de oferenda precisa de um slot livre para a cenoura.");
                Assert.AreEqual(GodMarkPrayResult.Granted,GodMarkRuntime.Pray(GodMarkCatalog.ThandraNiche));
                var saved=provider.Capture(null);provider.Restore(saved);
                Assert.AreEqual(GodMarkPrayResult.AlreadyPrayedToday,GodMarkRuntime.Pray(GodMarkCatalog.ThandraNiche));
                Assert.AreEqual(GodMarkPrayResult.LoreOnly,GodMarkRuntime.Pray(GodMarkCatalog.AnyaWaters));
                var corpse=new Corpse(Guid.NewGuid().ToString("N")){Status=CorpseStatus.Active,GoldAmount=65};
                recovery.SetActiveCorpseDeferred(null);recovery.SetActiveCorpseDeferred(corpse);
                player.SetGold(0);int fee=fonte.RecoveryFee(corpse);
                Assert.IsTrue(fonte.RecoverBelongings());Assert.AreEqual(65-fee,player.CurrentGold);
                Assert.IsFalse(fonte.RecoverBelongings());
            }
            finally
            {
                if(boot.ModalManager.CurrentModal==ModalType.AnyaFountain)fountain.Interact(actor);
                recovery.SetActiveCorpseDeferred(null);recovery.SetActiveCorpseDeferred(oldCorpse);
                player.SetHP(oldHP);player.SetGold(oldGold);mana.SetMana(oldMana);
                stamina.TrySpendStamina(Mathf.Max(0,stamina.CurrentStamina-oldStamina));
                provider.Restore(original);inventory.RestoreFromSaveData(backpack);LocalizationService.SetLanguage(language);
            }
        }
    }
}
