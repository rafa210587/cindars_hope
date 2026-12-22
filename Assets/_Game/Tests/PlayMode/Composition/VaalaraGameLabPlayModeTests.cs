using System;
using System.Collections;
using System.IO;
using System.Linq;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Farm.Shipping;
using CindarsHope.Foundation;
using CindarsHope.Player;
using CindarsHope.Save;
using CindarsHope.UI.Runtime;
using CindarsHope.UI.Title;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;
using UnityEngine.UI;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public abstract class GameLabPlayModeFixture
    {
        float previousVolume;

        [SetUp]
        public void SilenceSimulation()
        {
            previousVolume = AudioListener.volume;
            AudioListener.volume = 0f;
            Debug.Log($"GameLab audio=muted volume={AudioListener.volume}");
        }

        [TearDown]
        public void RestoreAudio()
        {
            float during = AudioListener.volume;
            AudioListener.volume = previousVolume;
            Debug.Log($"GameLab audio=restored volume={AudioListener.volume}");
            Assert.AreEqual(0f, during, "O áudio voltou durante a simulação");
            Assert.AreEqual(previousVolume, AudioListener.volume);
        }
    }

    public sealed class VaalaraGameLabPlayModeTests : GameLabPlayModeFixture
    {
        private static IEnumerator StartFarm()
        {
            var folder = Path.Combine(Application.temporaryCachePath, "town-interior-save-tests", Guid.NewGuid().ToString("N"));
            void Isolate(Scene scene, LoadSceneMode mode) =>
                (GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(folder);
            SceneManager.sceneLoaded += Isolate;
            try
            {
                // O bootstrap tem um limite de 120 frames para encontrar os serviços da cena.
                SceneManager.LoadScene("FarmScene", LoadSceneMode.Single);
                yield return null;
            }
            finally { SceneManager.sceneLoaded -= Isolate; }
            yield return null;
            yield return null;
            if (CampaignTitleView.Instance?.IsOpen == true) CampaignTitleView.Instance.Close();
            var save = (SaveManager)GameBootstrap.Instance.SaveManager;
            save.ConfigureTemporarySaveDirectoryForValidation(folder);
            Assert.AreEqual(Path.GetFullPath(folder), Path.GetDirectoryName(Path.GetFullPath(save.SaveFilePath)));
        }

#if UNITY_EDITOR
        [UnityTest, Order(2)]
        public IEnumerator CampaignAgent()
        {
            yield return StartFarm();
            var save = (SaveManager)GameBootstrap.Instance.SaveManager;
            var slot = save.SaveFilePath;
            var quests = CindarsHope.Quests.Runtime.QuestRuntimeBootstrap.QuestService;
            Assert.IsFalse(quests.GetCompletedQuests().Any(q => q.QuestId.StartsWith("mq_act")));
            yield return GameLabTownRoute.Run();
            Assert.IsTrue(GameLabTownRoute.Talked, GameLabTownRoute.Outcome);
            StringAssert.StartsWith("completed", GameLabTownRoute.Outcome);
            Assert.AreSame(save, GameBootstrap.Instance.SaveManager);
            Assert.AreEqual(slot, save.SaveFilePath);
            new GameLabCampaign().Run();
        }
#endif

        [UnityTest, Order(1)]
        public IEnumerator FarmAgentWalksFromSpawnAndOpensShippingManifest()
        {
            yield return StartFarm();
            var player = PlayerController.ActiveInstance;
            var body = player.GetComponent<Rigidbody2D>();
            var bin = SceneManager.GetActiveScene().GetRootGameObjects()
                .SelectMany(root => root.GetComponentsInChildren<ShippingBinInteractable>()).Single();
            var modal = GameBootstrap.Instance.ModalManager;
            var atlas = VaalaraMapPanel.Instance;
            var origin = body.position;
            var target = (Vector2)bin.transform.position;
            Assert.That(Vector2.Distance(origin, target), Is.GreaterThan(3f));
            Assert.IsTrue(bin.CanInteract(player.gameObject), "Manifesto indisponível ao iniciar.");
            float deadline = Time.realtimeSinceStartup + 45f;
            int attempts = 0;
            try
            {
                // Replanejar uma vez se o trajeto parar antes de abrir o manifesto.
                while (!modal.HasActiveModal && Time.realtimeSinceStartup < deadline)
                {
                    if (!player.IsWalkingFromAtlas)
                    {
                        if (attempts == 2) break;
                        attempts++;
                        atlas.Open();
                        yield return null;
                        var canvas = Resources.FindObjectsOfTypeAll<Canvas>()
                            .Single(c => c.name == "VaalaraMapCanvas" && c.isActiveAndEnabled);
                        var button = canvas.GetComponentsInChildren<Button>().Single(b => b.name == "WalkTo_shipping");
                        Assert.IsTrue(button.IsInteractable());
                        button.onClick.Invoke();
                        Assert.IsFalse(atlas.IsOpen);
                    }
                    yield return null;
                }

                float displacement = Vector2.Distance(origin, body.position);
                var zone = bin.GetComponents<Collider2D>().FirstOrDefault(c => c.enabled && c.isTrigger);
                float distance = Vector2.Distance(body.position, zone != null ? zone.ClosestPoint(body.position) : target);
                string trace = $"GameLab FarmScene shipping start={origin} end={body.position} " +
                    $"displacement={displacement:F2} contact={distance:F2} attempts={attempts} " +
                    $"modal={modal.CurrentModal} fixedDelta={Time.fixedDeltaTime} failure={player.AtlasRouteFailure}";
                Debug.Log(trace);
                Assert.Greater(displacement, 1f, trace);
                Assert.LessOrEqual(distance, zone != null ? .65f : 1.4f, trace);
                Assert.AreEqual(ModalType.ShippingManifest, modal.CurrentModal, trace);
            }
            finally
            {
                player.CancelAtlasWalk();
                if (atlas.IsOpen) atlas.Close();
                if (modal.CurrentModal == ModalType.ShippingManifest)
                    GameEventBus.Publish(new ModalCloseRequestedEvent(ModalType.ShippingManifest));
            }
        }
    }
}
