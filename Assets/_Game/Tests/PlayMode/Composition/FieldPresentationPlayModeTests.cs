using System;
using System.Collections;
using System.IO;
using System.Linq;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Fonte;
using CindarsHope.Foundation;
using CindarsHope.Localization;
using CindarsHope.NPC;
using CindarsHope.Save;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;
using UnityEngine.UI;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed class FieldPresentationPlayModeTests
    {
        private static IEnumerator Load(string sceneName)
        {
            var directory=Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",Guid.NewGuid().ToString("N"));
            void Isolate(Scene scene,LoadSceneMode mode) =>
                (GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(directory);
            SceneManager.sceneLoaded+=Isolate;
            try { yield return SceneManager.LoadSceneAsync(sceneName); }
            finally { SceneManager.sceneLoaded-=Isolate; }
            yield return null;
            yield return null;
        }

        private static IEnumerator Capture(string file)
        {
            var dir=Environment.GetEnvironmentVariable("CINDARS_SHEET_CAPTURE_DIR");
            if(!string.IsNullOrEmpty(dir))
                yield return BuyPanelComparisonPlayModeTests.CaptureStore(dir,file);
        }

        [UnityTest]
        public IEnumerator ResidentDialogueUsesTheSpeakerAndCanContinue()
        {
            yield return Load("TownScene");
            var scene=SceneManager.GetActiveScene();
            var modal=scene.GetRootGameObjects().SelectMany(r=>r.GetComponentsInChildren<CindarsHope.UI.Dialogue.DialogueModal>(true)).Single();
            var clock=GameBootstrap.Instance.GameTimeManager;
            int phase=(int)clock.CurrentPhase;float timer=clock.PhaseTimer;
            try
            {
                clock.RestorePhaseState((int)GamePhaseChangedEvent.GamePhase.Day,0);
                clock.RestorePhaseState((int)GamePhaseChangedEvent.GamePhase.Day,clock.CurrentPhaseDurationSeconds/3f);
                const string interior="House_Residential_2";
                var roots=scene.GetRootGameObjects().ToDictionary(root=>root.name);
                var owner=roots["PrototypeTown"].transform.Find("HouseVisits").GetComponent<CindarsHope.SceneManagement.TownInteriorVisitController>();
                var door=roots["TownHouses"].transform.Find(interior+"/Door").GetComponent<CindarsHope.World.HouseDoorInteractable>();
                var player=CindarsHope.Player.PlayerController.ActiveInstance.gameObject;
                var body=player.GetComponent<Rigidbody2D>();
                for(int i=0;i<40;i++)yield return null;
                body.position=(Vector2)door.transform.position+Vector2.down*1.2f;Physics2D.SyncTransforms();
                if(!door.IsOpen)door.Interact(player);
                for(int i=0;i<180 && door.IsAnimating;i++)yield return null;
                Assert.That(door.IsOpen,Is.True);
                door.Interact(player);
                float until=Time.realtimeSinceStartup+12;
                while((owner.IsTransitioning || !owner.TryGetPresentedInterior(interior,out _)) && Time.realtimeSinceStartup<until)yield return null;
                Assert.That(owner.TryGetPresentedInterior(interior,out _),Is.True);
                NpcShopController renko=null;
                for(int i=0;i<240 && renko==null;i++)
                {
                    yield return null;
                    renko=Resources.FindObjectsOfTypeAll<NpcShopController>().FirstOrDefault(n=>n.isActiveAndEnabled &&
                        n.gameObject.scene.IsValid() && n.name.IndexOf("Renko",StringComparison.OrdinalIgnoreCase)>=0 && n.CanInteract(player));
                }
                Assert.That(renko,Is.Not.Null);
                renko.Interact(player);
                yield return null;
                Assert.That(GameBootstrap.Instance.ModalManager.CurrentModal,Is.EqualTo(ModalType.Dialogue));
                var speaker=modal.GetComponentsInChildren<Text>().Single(t=>t.name=="Speaker");
                Assert.That(speaker.text,Does.Contain("Renko"));
                Assert.That(modal.GetComponentsInChildren<Text>().Single(t=>t.name=="Residents").font,Is.SameAs(VaalaraType.Heading));
                Assert.That(modal.GetComponentsInChildren<Button>().Count(button=>button.isActiveAndEnabled),Is.GreaterThanOrEqualTo(5));
                yield return Capture("conversa.png");
                modal.GetComponentsInChildren<Button>().Single(b=>b.GetComponentsInChildren<Text>().Any(t=>
                    t.text.StartsWith("Consultar o comércio",StringComparison.OrdinalIgnoreCase) ||
                    t.text.StartsWith("Browse the shop",StringComparison.OrdinalIgnoreCase))).onClick.Invoke();
                yield return null;
                var runtime=GameBootstrap.Instance.ModalManager;
                Assert.AreEqual(ModalType.Buy,runtime.CurrentModal);
                var buy=scene.GetRootGameObjects().SelectMany(root=>root.GetComponentsInChildren<CindarsHope.UI.Shop.BuyPanel>(true)).Single(b=>b.isActiveAndEnabled);
                buy.GetComponentsInChildren<Button>().Single(b=>b.name=="SellFromBackpack").onClick.Invoke();
                Assert.AreEqual(ModalType.Sell,runtime.CurrentModal);
                var sell=scene.GetRootGameObjects().SelectMany(root=>root.GetComponentsInChildren<CindarsHope.UI.Shop.SellPanel>(true)).Single(b=>b.isActiveAndEnabled);
                sell.GetComponentsInChildren<Button>().Single(b=>b.GetComponentsInChildren<Text>().Any(t=>t.text=="Ver mercadorias" || t.text=="View merchandise")).onClick.Invoke();
                Assert.AreEqual(ModalType.Buy,runtime.CurrentModal);
                buy.GetComponentsInChildren<Button>().Single(b=>b.name=="CloseDialog").onClick.Invoke();
                Assert.AreEqual(ModalType.Dialogue,runtime.CurrentModal);

                modal.GetComponentsInChildren<Button>().Single(b=>b.name=="Close").onClick.Invoke();
                var next=modal.GetComponentsInChildren<Button>().FirstOrDefault(b=>b.name=="ContinueButton");
                if(next!=null)next.onClick.Invoke();
                Assert.That(modal.gameObject.activeSelf,Is.False);
            }
            finally
            {
                if (modal.gameObject.activeSelf) modal.Hide();
                clock.RestorePhaseState(phase,timer);
            }
        }

        [UnityTest]
        public IEnumerator CheckpointAndSystemConfirmationUseTheirModalAndKeepCampaignOnCancel()
        {
            yield return Load(SceneNames.Farm);
            var boot=GameBootstrap.Instance;
            var save=(SaveManager)boot.SaveManager;
            var title=CindarsHope.UI.Title.CampaignTitleView.Instance;
            Assert.That(save.SaveGame(),Is.True);
            var before=File.ReadAllBytes(save.SaveFilePath);
            var lang=LocalizationService.Language;
            try
            {
                LocalizationService.SetLanguage("pt-BR");
                title.Open();title.OpenNewCampaignConfirmation();
                Assert.That(boot.ModalManager.CurrentModal,Is.EqualTo(ModalType.SystemConfirm));
                yield return Capture("confirmacao-sistema.png");
                title.CancelNewCampaign();
                Assert.That(boot.ModalManager.CurrentModal,Is.EqualTo(ModalType.CampaignTitle));
                title.Close();
                Assert.That(File.ReadAllBytes(save.SaveFilePath),Is.EqualTo(before));
                GameEventBus.Publish(new PauseOpenedEvent());
                var pause=Resources.FindObjectsOfTypeAll<CindarsHope.UI.Routing.PauseMenuController>().Single(c=>c.IsOpen);
                pause.OpenLoadConfirmation();
                Assert.That(boot.ModalManager.CurrentModal,Is.EqualTo(ModalType.SystemConfirm));
                yield return Capture("confirmacao-carregar.png");
                pause.SendMessage("CancelLoad");
                Assert.That(boot.ModalManager.CurrentModal,Is.EqualTo(ModalType.Pause));
                // Exercise the real rolling backup in this test's temporary slot.
                File.WriteAllBytes(save.SaveFilePath+".backup",before);
                File.WriteAllText(save.SaveFilePath,"");
                pause.OpenLoadConfirmation();
                pause.SendMessage("ConfirmLoad");
                Assert.That(boot.ModalManager.CurrentModal,Is.EqualTo(ModalType.SystemConfirm));
                yield return Capture("confirmacao-backup.png");
                pause.SendMessage("ConfirmLoad");
                Assert.That(pause.IsOpen,Is.False);
                Assert.That(File.ReadAllBytes(save.SaveFilePath),Is.EqualTo(before));
            }
            finally
            {
                if(title.IsOpen)title.Close();
                foreach(var pause in Resources.FindObjectsOfTypeAll<CindarsHope.UI.Routing.PauseMenuController>())if(pause.IsOpen)pause.Close();
                LocalizationService.SetLanguage(lang);
            }
            yield return Load(SceneNames.CaveRuntime);
            var run=CindarsHope.Cave.Runtime.CaveRunManager.Instance;
            var portal=SceneManager.GetActiveScene().GetRootGameObjects().SelectMany(r=>r.GetComponentsInChildren<CindarsHope.Cave.CaveExitPortal>(true))
                .First(p=>p.InteractionPrompt=="Voltar / Sair");
            var origin=run.CurrentCaveLevel;
            var player=CindarsHope.Player.PlayerController.ActiveInstance.gameObject;
            portal.Interact(player);
            var sheet=run.GetComponent<CindarsHope.Cave.Runtime.CaveCheckpointSelectionUI>();
            try
            {
                Assert.That(boot.ModalManager.CurrentModal,Is.EqualTo(ModalType.CaveCheckpoint));
                Assert.That(sheet.IsSelectionActive,Is.True);
                yield return Capture("marcos-caverna.png");
                sheet.SendMessage("CancelSelection");
                Assert.That(run.CurrentCaveLevel,Is.EqualTo(origin));
                Assert.That(boot.ModalManager.HasActiveModal,Is.False);
                portal.Interact(player);sheet.SendMessage("ConfirmSelection");
                float end=Time.realtimeSinceStartup+20;
                while(SceneManager.GetActiveScene().name!=SceneNames.Farm && Time.realtimeSinceStartup<end)yield return null;
                Assert.That(SceneManager.GetActiveScene().name,Is.EqualTo(SceneNames.Farm));
            }
            finally {if(sheet!=null && sheet.IsSelectionActive)sheet.SendMessage("CancelSelection");}
        }

        [UnityTest]
        public IEnumerator FieldMenuAndRecoveryInFarm()
        {
            yield return Load("FarmScene");
            var player=((Component)GameBootstrap.Instance.PlayerManager).gameObject;
            var source=SceneManager.GetActiveScene().GetRootGameObjects().SelectMany(o=>o.GetComponentsInChildren<FonteInteractable>(true)).First();
            source.Interact(player);
            try
            {
                Assert.That(GameBootstrap.Instance.ModalManager.CurrentModal,Is.EqualTo(ModalType.AnyaFountain));
                yield return Capture("fonte-abertura.png");
            }
            finally { source.Interact(player); }
            GameEventBus.Publish(new DeathDecisionReadyEvent("FarmScene",0));
            try
            {
                yield return null;
                Assert.That(GameBootstrap.Instance.ModalManager.CurrentModal,Is.EqualTo(ModalType.Death));
                var title=Resources.FindObjectsOfTypeAll<Text>().Single(t=>t.isActiveAndEnabled && t.name=="Title" && t.GetComponentInParent<Canvas>().name=="DeathScreenRoot");
                Assert.That(title.font,Is.SameAs(VaalaraType.Heading));
                yield return Capture("recuperacao.png");
                var root=title.GetComponentInParent<Canvas>();
                root.GetComponentsInChildren<Button>().Single(b=>b.name=="NotesButton").onClick.Invoke();
                Assert.That(root.gameObject.activeSelf,Is.False);
                Assert.That(GameBootstrap.Instance.ModalManager.CurrentModal,Is.EqualTo(ModalType.Death));
                var notebook=GameBootstrap.Instance.GetComponent<CindarsHope.UI.Runtime.Screens.VaalaraFieldNotes>();
                notebook.SendMessage("EndNotes");
                Assert.That(root.gameObject.activeSelf,Is.True);
                Assert.That(GameBootstrap.Instance.ModalManager.CurrentModal,Is.EqualTo(ModalType.Death));
            }
            finally { GameEventBus.Publish(new DeathReviveCompletedEvent()); }
        }
    }
}
