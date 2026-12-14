using System;
using System.Collections;
using System.IO;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Save;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed class VaalaraJourneyIsolationPlayModeTests
    {
        [UnityTest]
        public IEnumerator JourneyAutosaveAndReloadPreserveCampaignFileAndUnsavedInventory()
        {
            string dir = Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",Guid.NewGuid().ToString("N"));
            void Isolate(Scene _, LoadSceneMode mode) =>
                (GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(dir);
            SceneManager.sceneLoaded += Isolate;
            try { yield return SceneManager.LoadSceneAsync(SceneNames.Farm); }
            finally { SceneManager.sceneLoaded -= Isolate; }
            yield return null;
            var save = (SaveManager)GameBootstrap.Instance.SaveManager;
            save.ConfigureTemporarySaveDirectoryForValidation(dir);
            var bag = (InventoryManager)GameBootstrap.Instance.InventoryManager;
            var originalBag = bag.CaptureSaveData();
            const string arrow = "item_ammo_arrow_wood";
            Assert.That(save.IsInTestJourney, Is.False);
            Assert.That(save.SaveGame(), Is.True);
            var campaignPath = save.SaveFilePath;
            var originalFile = File.ReadAllBytes(campaignPath);
            try
            {
                bag.Initialize(GameBootstrap.Instance.ItemDatabase as CindarsHope.Inventory.Data.ItemDatabaseSO);
                bag.Clear(false);
                Assert.That(bag.AddItem(arrow,1), Is.True,"isolation fixture needs a free slot and the campaign item database");
                int campaignCount = bag.GetAmount(arrow);
                Assert.That(save.BeginTestJourney(false,false,null), Is.True);
                Assert.That(save.IsInTestJourney, Is.True);
                Assert.That(save.SaveFilePath, Is.Not.EqualTo(campaignPath));
                Assert.That(bag.AddItem(arrow,2), Is.True);
                save.RequestAutosave();
                Assert.That(save.ReturnFromTestJourney(), Is.True);
                Assert.That(save.IsInTestJourney, Is.False);
                Assert.That(save.SaveFilePath, Is.EqualTo(campaignPath));
                Assert.That(File.ReadAllBytes(campaignPath), Is.EqualTo(originalFile));
                Assert.That(bag.GetAmount(arrow), Is.EqualTo(campaignCount));
                Assert.That(save.BeginTestJourney(false,true,null), Is.True);
                Assert.That(bag.GetAmount(arrow), Is.EqualTo(campaignCount+2));
                Assert.That(save.ReturnFromTestJourney(), Is.True);
                Assert.That(bag.GetAmount(arrow), Is.EqualTo(campaignCount));
            }
            finally
            {
                if (save.IsInTestJourney) save.ReturnFromTestJourney();
                bag.RestoreFromSaveData(originalBag);
            }
        }
        [UnityTest]
        public IEnumerator OpenPlayableTownFromFarmAndReturnToSamePosition()
        {
            string dir=Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",Guid.NewGuid().ToString("N"));
            void Isolate(Scene _,LoadSceneMode mode)=>(GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(dir);
            SceneManager.sceneLoaded+=Isolate;
            try{yield return SceneManager.LoadSceneAsync(SceneNames.Farm);}
            finally{SceneManager.sceneLoaded-=Isolate;}
            yield return null;
            var save=(SaveManager)GameBootstrap.Instance.SaveManager;
            save.ConfigureTemporarySaveDirectoryForValidation(dir);
            CindarsHope.UI.Title.CampaignTitleView.Instance?.Close();
            var origin=(Vector2)CindarsHope.Player.PlayerController.ActiveInstance.transform.position;
            Assert.That(save.SaveGame(),Is.True);
            var path=save.SaveFilePath;
            var original=File.ReadAllBytes(path);
            bool panelOpened=false,returned=false;
            var launch=typeof(CindarsHope.UI.Title.CampaignTitleView).Assembly.GetType("CindarsHope.UI.Title.VaalaraJourneyLaunch")
                .GetMethod("Begin",System.Reflection.BindingFlags.NonPublic|System.Reflection.BindingFlags.Static);
            try
            {
                Action open=()=>{panelOpened=true;CindarsHope.Core.GameEventBus.Publish(new CindarsHope.Core.Events.EquipmentPanelOpenedEvent());};
                launch.Invoke(null,new object[]{save,false,false,(Action)(()=>{}),SceneNames.Town,null,null,open,true,0,null});
                float deadline=Time.realtimeSinceStartup+45;
                while(!panelOpened && Time.realtimeSinceStartup<deadline)yield return null;
                Assert.That(panelOpened,Is.True);
                Assert.That(SceneManager.GetActiveScene().name,Is.EqualTo(SceneNames.Town));
                Assert.That(GameBootstrap.Instance.ModalManager.CurrentModal,Is.EqualTo(ModalType.CharacterEquipment));
                CindarsHope.Core.GameEventBus.Publish(new CindarsHope.Core.Events.ModalCloseRequestedEvent(ModalType.CharacterEquipment));
                Assert.That(save.ReturnFromTestJourney(ok=>returned=ok),Is.True);
                deadline=Time.realtimeSinceStartup+45;
                while(!returned && Time.realtimeSinceStartup<deadline)yield return null;
                Assert.That(returned,Is.True);
                Assert.That(SceneManager.GetActiveScene().name,Is.EqualTo(SceneNames.Farm));
                Assert.That(Vector2.Distance(origin,CindarsHope.Player.PlayerController.ActiveInstance.transform.position),Is.LessThan(.1f));
                Assert.That(File.ReadAllBytes(path),Is.EqualTo(original));
            }
            finally{if(save.IsInTestJourney)save.ReturnFromTestJourney();}
        }
    }
}
