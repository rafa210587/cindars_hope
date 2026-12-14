using System;
using System.Collections;
using System.Linq;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Player;
using CindarsHope.Player.Death;
using CindarsHope.UI.Death;
using CindarsHope.UI.HUD;
using CindarsHope.UI.Title;
using CindarsHope.World;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed class RecoveryBagPlayModeTests
    {
        [UnityTest]
        public IEnumerator VisitRecoveryBagAndConfirmOnlyOnce()
        {
            yield return SceneManager.LoadSceneAsync(SceneNames.CaveRuntime);
            yield return null;
            yield return null;
            if (CampaignTitleView.Instance?.IsOpen == true) CampaignTitleView.Instance.Close();
            var boot = GameBootstrap.Instance;
            var manager = (CorpseRecoveryManager)boot.CorpseRecoveryManager;
            var wallet = (PlayerManager)boot.PlayerManager;
            var previous = manager.ActiveCorpse;
            var gold = wallet.CurrentGold;
            var actor = SceneManager.GetActiveScene().GetRootGameObjects().Single(o => o.name == "Player");
            var corpse = new Corpse("recovery-bag-proof")
            {
                RunId = "proof", CaveLevel = 1, SceneName = SceneNames.CaveRuntime,
                Position = actor.transform.position, GoldAmount = 24, Status = CorpseStatus.Active
            };
            try
            {
                manager.SetActiveCorpseDeferred(corpse);
                GameEventBus.Publish(new CaveLevelEnteredEvent(1, "", "proof"));
                yield return null;
                var marker = SceneManager.GetActiveScene().GetRootGameObjects()
                    .Single(o => o.name == "Recovery · " + corpse.CorpseId);
                Assert.That(marker.GetComponent<SpriteRenderer>().sprite, Is.Not.Null);
                var interaction = marker.GetComponent<CorpseInteractable>();
                interaction.Interact(actor);
                Assert.That(boot.ModalManager.CurrentModal, Is.EqualTo(ModalType.CorpseRecovery));
                Assert.That(wallet.CurrentGold, Is.EqualTo(gold));
                GameEventBus.Publish(new ModalCloseRequestedEvent(ModalType.CorpseRecovery));
                Assert.That(manager.HasActiveCorpse, Is.True);
                interaction.Interact(actor);
                var dir = Environment.GetEnvironmentVariable("CINDARS_SHEET_CAPTURE_DIR");
                if (!string.IsNullOrEmpty(dir))
                    yield return BuyPanelComparisonPlayModeTests.CaptureStore(dir, "pertences.png");
                var presenter = ((MonoBehaviour)typeof(CorpseInteractable)
                    .GetField("_uiController",System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.NonPublic)
                    .GetValue(interaction)) as CorpseRecoveryUIController;
                presenter.SendMessage("ConfirmRecovery");
                presenter.SendMessage("ConfirmRecovery");
                Assert.That(wallet.CurrentGold, Is.EqualTo(gold + 24));
                Assert.That(manager.HasActiveCorpse, Is.False);
            }
            finally
            {
                GameEventBus.Publish(new ModalCloseRequestedEvent(ModalType.CorpseRecovery));
                manager.SetActiveCorpseDeferred(previous);
                wallet.SetGold(gold);
            }
        }
    }
}
