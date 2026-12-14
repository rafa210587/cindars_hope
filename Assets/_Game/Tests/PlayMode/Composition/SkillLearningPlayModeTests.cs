using System;
using System.Collections;
using System.IO;
using System.Linq;
using System.Reflection;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Localization;
using CindarsHope.Player.Progression;
using CindarsHope.Save;
using CindarsHope.Skills;
using CindarsHope.UI.Skills;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;
using UnityEngine.UI;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed class SkillLearningPlayModeTests
    {
        [UnityTest]
        public IEnumerator InspectTrainAndReviewLockedSkillInFarmScene()
        {
            var directory=Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",Guid.NewGuid().ToString("N"));
            void Isolate(Scene scene, LoadSceneMode mode) =>
                (GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(directory);
            SceneManager.sceneLoaded+=Isolate;
            try { yield return SceneManager.LoadSceneAsync("FarmScene"); }
            finally { SceneManager.sceneLoaded-=Isolate; }
            yield return null;
            var lang=LocalizationService.Language;
            var progression=(PlayerProgressionManager)GameBootstrap.Instance.PlayerProgressionManager;
            var manager=SkillTreeManager.Instance;
            var originalPoints=progression.CaptureSaveData();var originalSkills=manager.CaptureSaveData();
            try
            {
                LocalizationService.SetLanguage("pt-BR");
                var demo=progression.CaptureSaveData();demo.Level=30;demo.CurrentXp=0;demo.TotalXp=0;demo.UnspentSkillPoints=16;
                progression.RestoreFromSaveData(demo);manager.RestoreFromSaveData(new SkillTreeSaveData(),progression.Level);
                GameEventBus.Publish(new SkillTreeOpenedEvent());
                yield return null;
                var controller=(SkillTreeGameplayPanelController)typeof(SkillTreeGameplayPanelController)
                    .GetField("_instance",BindingFlags.Static|BindingFlags.NonPublic).GetValue(null);
                var view=typeof(SkillTreeGameplayPanelController).GetField("_view",BindingFlags.Instance|BindingFlags.NonPublic).GetValue(controller);
                var root=(GameObject)view.GetType().GetField("_root",BindingFlags.NonPublic|BindingFlags.Instance).GetValue(view);
                Button Control(string id)
                {
                    var buttons=root.GetComponentsInChildren<Button>();
                    var target=buttons.FirstOrDefault(b=>b.name==id);
                    if(target==null && id.Contains("_"))
                    {
                        var picker=buttons.FirstOrDefault(b=>b.name=="ChooseSkill");
                        picker?.onClick.Invoke();
                        target=root.GetComponentsInChildren<Button>().FirstOrDefault(b=>b.name==id);
                    }
                    Assert.That(target,Is.Not.Null,"Missing skill control "+id);
                    return target;
                }
                Control("crafting").onClick.Invoke();
                Control("crafting_fast_hands").onClick.Invoke();
                var before=progression.UnspentSkillPoints;
                Assert.IsTrue(Control("ConfirmUpgrade").interactable);
                Control("Back").onClick.Invoke();
                Assert.AreEqual(before,progression.UnspentSkillPoints);
                GameEventBus.Publish(new SkillTreeOpenedEvent());
                Control("crafting").onClick.Invoke();
                Control("crafting_fast_hands").onClick.Invoke();
                Control("ConfirmUpgrade").onClick.Invoke();
                Assert.AreEqual(1,manager.GetRank("crafting_fast_hands"));
                Assert.AreEqual(before-1,progression.UnspentSkillPoints);
                string capture=Environment.GetEnvironmentVariable("CINDARS_SHEET_CAPTURE_DIR");
                if(!string.IsNullOrEmpty(capture))
                {
                    Control("melee").onClick.Invoke();Control("melee_iron_grip").onClick.Invoke();Control("ConfirmUpgrade").onClick.Invoke();
                    Assert.That(manager.GetRank("melee_iron_grip"),Is.EqualTo(1));
                    Assert.That(progression.UnspentSkillPoints,Is.EqualTo(14));
                    before--;
                    yield return BuyPanelComparisonPlayModeTests.CaptureStore(capture,"habilidades-desktop.png");
#if UNITY_EDITOR
                    using(new CharacterSheetPlayModeTests.PortraitGameView())
                    {
                        for(int i=0;i<120 && Screen.width!=412;i++)yield return null;
                        yield return BuyPanelComparisonPlayModeTests.CaptureStore(capture,"habilidades-retrato.png");
                    }
#endif
                }
                Control("crafting").onClick.Invoke();Control("crafting_station_focus").onClick.Invoke();
                Assert.IsFalse(Control("ConfirmUpgrade").interactable);
                if(!string.IsNullOrEmpty(capture))
                    yield return BuyPanelComparisonPlayModeTests.CaptureStore(capture,"habilidades-bloqueada.png");
                LocalizationService.SetLanguage("en");
                Control("crafting_fast_hands").onClick.Invoke();
                Assert.IsTrue(Control("ConfirmUpgrade").interactable);
                Control("ConfirmUpgrade").onClick.Invoke();
                Assert.AreEqual(2,manager.GetRank("crafting_fast_hands"));
                Assert.AreEqual(before-2,progression.UnspentSkillPoints);
                Control("Back").onClick.Invoke();
            }
            finally {
                var open=typeof(SkillTreeGameplayPanelController).GetField("_instance",BindingFlags.Static|BindingFlags.NonPublic)?.GetValue(null) as SkillTreeGameplayPanelController;
                if(GameBootstrap.Instance.ModalManager.CurrentModal==CindarsHope.Foundation.ModalType.SkillTree)open?.SendMessage("Close");
                progression.RestoreFromSaveData(originalPoints);manager.RestoreFromSaveData(originalSkills,progression.Level);
                LocalizationService.SetLanguage(lang);
            }
        }
    }
}
