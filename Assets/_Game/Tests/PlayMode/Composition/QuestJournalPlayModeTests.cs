using System;
using System.Collections;
using System.IO;
using System.Linq;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Inventory;
using CindarsHope.Localization;
using CindarsHope.Quests.Runtime;
using CindarsHope.Save;
using CindarsHope.UI.Quests.Runtime;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;
using UnityEngine.UI;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed class QuestJournalPlayModeTests
    {
        [UnityTest]
        public IEnumerator InspectAndTrackSupplyQuestInFarmScene()
        {
            var directory = Path.Combine(Application.temporaryCachePath, "town-interior-save-tests", Guid.NewGuid().ToString("N"));
            void Isolate(Scene scene, LoadSceneMode mode) =>
                (GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(directory);
            SceneManager.sceneLoaded += Isolate;
            try { yield return SceneManager.LoadSceneAsync("FarmScene"); }
            finally { SceneManager.sceneLoaded -= Isolate; }
            for (int i = 0; i < 120 && QuestRuntimeBootstrap.QuestService == null; i++) yield return null;

            var service = QuestRuntimeBootstrap.QuestService;
            var panel = QuestLogPanelController.Instance;
            Assert.That(service, Is.Not.Null);
            Assert.That(panel, Is.Not.Null);
            string language = LocalizationService.Language;
            const string supplies = QuestRuntimeIds.SupplyQuestId;
            const string spring = CindarsHope.Gameplay.Narrative.NarrativeIds.MainQuestHookId;
            var inventory = (InventoryManager)GameBootstrap.Instance.InventoryManager;
            var priorQuests=QuestRuntimeBootstrap.CaptureSaveData();
            var priorBag=inventory.CaptureSaveData();
            try
            {
                QuestRuntimeBootstrap.RestoreFromSaveData(new QuestStateSectionSaveData());
                LocalizationService.SetLanguage("pt-BR");
                inventory.Clear();
                if (service.GetQuestState(spring) == null) Assert.That(service.AcceptQuest(spring));
                if (service.GetQuestState(supplies) == null) Assert.That(service.AcceptQuest(supplies));
                Assert.That(inventory.TryAddItem("item_material_wood", 2).Success);
                Assert.That(inventory.TryAddItem("item_material_stone", 1).Success);
                service.CheckObjectiveProgress(supplies);
                Assert.AreEqual(1, service.GetQuestState(supplies).ObjectiveStates.Count(o => o.IsCompleted));

                panel.Open();
                yield return null;
                Button ButtonNamed(string name) => Resources.FindObjectsOfTypeAll<Button>().Single(b =>
                    b.gameObject.activeInHierarchy && b.name == name && b.GetComponentInParent<Canvas>().rootCanvas.name == "QuestJournalCanvas");

                ButtonNamed(supplies).onClick.Invoke();
                yield return null;
                if (!service.GetQuestState(supplies).Tracked) ButtonNamed("TrackQuest").onClick.Invoke();
                yield return null;
                Assert.That(service.GetQuestState(supplies).Tracked);
                ButtonNamed(spring).onClick.Invoke();
                yield return null;
                Assert.That(service.GetQuestState(supplies).Tracked, "Inspecting another quest must preserve tracking.");
                ButtonNamed(supplies).onClick.Invoke();
                yield return null;
                string output = Environment.GetEnvironmentVariable("CINDARS_SHEET_CAPTURE_DIR");
                if (!string.IsNullOrEmpty(output))
                {
                    yield return BuyPanelComparisonPlayModeTests.CaptureStore(output, "diario-desktop.png");
#if UNITY_EDITOR
                    using (new CharacterSheetPlayModeTests.PortraitGameView(412,780))
                    {
                        for (int i = 0; i < 120 && Screen.width != 412; i++) yield return null;
                        yield return BuyPanelComparisonPlayModeTests.CaptureStore(output, "diario-retrato.png");
                    }
#endif
                }
                panel.Close();
                Assert.That(panel.IsOpen, Is.False);
                yield return null;
                var trackedObjective = Resources.FindObjectsOfTypeAll<Text>().Single(t =>
                    t.gameObject.activeInHierarchy && t.name == "Objective" && t.transform.parent.name == "TrackedQuest");
                Assert.That(trackedObjective.text, Does.Contain("1/2"));
                LocalizationService.SetLanguage("en");
                panel.Open();
                yield return null;
                Assert.That(service.GetQuestState(supplies).Tracked);
                Assert.That(QuestRuntimeBootstrap.CaptureSaveData().QuestStates.Single(q => q.QuestId == supplies).Tracked);
                ButtonNamed(spring).onClick.Invoke();
                yield return null;
                ButtonNamed("TrackQuest").onClick.Invoke();
                Assert.That(service.GetQuestState(spring).Tracked);
                Assert.That(service.GetQuestState(supplies).Tracked, Is.False);
                Assert.That(inventory.TryAddItem("item_material_stone", 1).Success);
                service.CheckObjectiveProgress(supplies);
                ButtonNamed(supplies).onClick.Invoke();
                Assert.That(ButtonNamed("DeliverQuest").interactable);
                ButtonNamed("DeliverQuest").onClick.Invoke();
                yield return null;
                ButtonNamed("CompletedQuests").onClick.Invoke();
                yield return null;
                ButtonNamed(supplies).onClick.Invoke();
                Assert.That(panel.SelectedQuestId, Is.EqualTo(supplies));
                Assert.That(service.GetQuestState(spring).Tracked);
            }
            finally
            {
                if (panel.IsOpen) panel.Close();
                inventory.RestoreFromSaveData(priorBag);
                QuestRuntimeBootstrap.RestoreFromSaveData(priorQuests);
                LocalizationService.SetLanguage(language);
            }
        }
    }
}
