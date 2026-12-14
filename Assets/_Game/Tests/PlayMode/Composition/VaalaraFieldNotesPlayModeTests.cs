using System;
using System.Collections;
using System.IO;
using System.Linq;
using CindarsHope.Combat.Bestiary;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Enemy;
using CindarsHope.Foundation;
using CindarsHope.Localization;
using CindarsHope.Quests.Runtime;
using CindarsHope.Save;
using CindarsHope.UI.Quests.Runtime;
using CindarsHope.UI.Runtime.Screens;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed class VaalaraFieldNotesPlayModeTests
    {
        [UnityTest]
        public IEnumerator OpenCalendarBestiaryAndQuestOffer()
        {
            string path=Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",Guid.NewGuid().ToString("N"));
            void Isolate(Scene scene,LoadSceneMode mode)=>(GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(path);
            SceneManager.sceneLoaded+=Isolate;
            try{yield return SceneManager.LoadSceneAsync("FarmScene");}
            finally{SceneManager.sceneLoaded-=Isolate;}
            yield return null;
            var boot=GameBootstrap.Instance;
            var previous=LocalizationService.Language;
            for(int i=0;i<120 && QuestRuntimeBootstrap.QuestService==null;i++)yield return null;
            var priorQuests=QuestRuntimeBootstrap.CaptureSaveData();
            var evidence=Environment.GetEnvironmentVariable("CINDARS_SHEET_CAPTURE_DIR");
            try
            {
                LocalizationService.SetLanguage("pt-BR");
                Assert.IsTrue(VaalaraFieldNotes.OpenCalendar());
                Assert.IsFalse(VaalaraFieldNotes.OpenBestiary());
                Assert.AreEqual(ModalType.FieldCalendar,boot.ModalManager.CurrentModal);
                if(!string.IsNullOrEmpty(evidence))
                    yield return BuyPanelComparisonPlayModeTests.CaptureStore(evidence,"calendario-desktop.png");
                var fieldNotes=boot.GetComponent<VaalaraFieldNotes>();
                var binding=System.Reflection.BindingFlags.NonPublic|System.Reflection.BindingFlags.Instance;
                string noteKey="Vaalara.Test.Notebook."+Guid.NewGuid().ToString("N");
                var keyField=typeof(VaalaraFieldNotes).GetField("_notebookKey",binding);
                var formerKey=keyField.GetValue(fieldNotes);
                keyField.SetValue(fieldNotes,noteKey);
                Assert.IsTrue(VaalaraFieldNotes.OpenNotebook());
                Assert.AreEqual(ModalType.FieldCalendar,boot.ModalManager.CurrentModal);
                if(!string.IsNullOrEmpty(evidence))
                    yield return BuyPanelComparisonPlayModeTests.CaptureStore(evidence,"anotacoes-desktop.png");
                try
                {
                    typeof(VaalaraFieldNotes).GetField("_draft",binding).SetValue(fieldNotes,"Observação de teste");
                    fieldNotes.SendMessage("SaveDraft");
                    Assert.That(PlayerPrefs.GetString(noteKey),Does.Contain("Observação de teste").And.Contain("calendar"));
                }
                finally
                {
                    PlayerPrefs.DeleteKey(noteKey);PlayerPrefs.Save();
                    keyField.SetValue(fieldNotes,formerKey);
                    typeof(VaalaraFieldNotes).GetField("_notebook",binding).SetValue(fieldNotes,null);
                }
                fieldNotes.SendMessage("EndNotes");
                boot.GetComponent<CalendarDayDetailScreenView>().Close(ModalType.FieldCalendar);
                Assert.IsTrue(VaalaraFieldNotes.OpenNotebook());
                Assert.AreEqual(ModalType.FieldNotebook,boot.ModalManager.CurrentModal);
                fieldNotes.SendMessage("EndNotes");
                var catalogEntry=CanonicalBestiaryCatalog.All.First(x=>!x.IsBoss && x.SpoilerTier==0);
                Assert.IsTrue(VaalaraFieldNotes.OpenBestiary());
                var bestiary=boot.GetComponent<BestiaryScreenView>();
                if(!string.IsNullOrEmpty(evidence))
                    yield return BuyPanelComparisonPlayModeTests.CaptureStore(evidence,"bestiario-desktop.png");
                BestiaryManager.Instance.Knowledge.RecordSighting(catalogEntry.EnemyId);
                Assert.IsTrue(bestiary.SelectEntry(catalogEntry.EnemyId));
                Assert.IsNotNull(bestiary.ActiveFicha);
                if(!string.IsNullOrEmpty(evidence))
                    yield return BuyPanelComparisonPlayModeTests.CaptureStore(evidence,"bestiario-ficha.png");
                bestiary.Close(ModalType.FieldBestiary);
                QuestRuntimeBootstrap.RestoreFromSaveData(new QuestStateSectionSaveData());
                GameEventBus.Publish(new QuestGiverInteractedEvent(QuestRuntimeIds.ThalindraId,QuestRuntimeIds.SupplyQuestId,QuestGiverInteractionMode.Offer));
                Assert.AreEqual(ModalType.QuestOffer,boot.ModalManager.CurrentModal);
                var accept=Resources.FindObjectsOfTypeAll<UnityEngine.UI.Button>().Single(button=>button.isActiveAndEnabled && button.name=="AcceptQuest");
                Assert.That(accept.interactable,Is.True);
                Assert.That(accept.GetComponentInChildren<UnityEngine.UI.Text>().text,Does.Contain(" · "));
                if(!string.IsNullOrEmpty(evidence))
                    yield return BuyPanelComparisonPlayModeTests.CaptureStore(evidence,"oferta-missao-desktop.png");
                QuestOfferPanelController.Instance.SendMessage("DeclineQuest");
                Assert.IsFalse(boot.ModalManager.HasActiveModal);
                var clock=boot.GameTimeManager;
                float originalTimer=clock.PhaseTimer;var originalPhase=clock.CurrentPhase;int originalDay=clock.CurrentDay;
                int ticks=0,transitions=0;
                void Tick(GameTimeTickEvent evt)=>ticks++;
                void Phase(GamePhaseChangedEvent evt)=>transitions++;
                GameEventBus.Subscribe<GameTimeTickEvent>(Tick);GameEventBus.Subscribe<GamePhaseChangedEvent>(Phase);
                try
                {
                    GameEventBus.Publish(new CalendarWaitHourRequestedEvent());
                    Assert.AreEqual(originalTimer,clock.PhaseTimer);
                    Assert.IsTrue(VaalaraFieldNotes.OpenCalendar());
                    clock.RestorePhaseState((int)GamePhaseChangedEvent.GamePhase.Day,0);
                    clock.RestorePhaseState((int)clock.CurrentPhase,clock.CurrentPhaseDurationSeconds*23/24);
                    GameEventBus.Publish(new CalendarWaitHourRequestedEvent());
                    Assert.AreEqual(GamePhaseChangedEvent.GamePhase.Night,clock.CurrentPhase);
                    Assert.AreEqual(1f/24,clock.CurrentPhaseNormalized,.001);
                    Assert.AreEqual(originalDay,clock.CurrentDay);
                    clock.RestorePhaseState((int)clock.CurrentPhase,clock.CurrentPhaseDurationSeconds*23/24);
                    GameEventBus.Publish(new CalendarWaitHourRequestedEvent());
                    Assert.AreEqual(GamePhaseChangedEvent.GamePhase.Day,clock.CurrentPhase);
                    Assert.AreEqual(1f/24,clock.CurrentPhaseNormalized,.001);
                    Assert.AreEqual(originalDay+1,clock.CurrentDay);
                    Assert.AreEqual(2,transitions);Assert.Greater(ticks,0);
                    float held=clock.PhaseTimer;
                    yield return null;
                    Assert.AreEqual(held,clock.PhaseTimer);
                }
                finally
                {
                    GameEventBus.Unsubscribe<GameTimeTickEvent>(Tick);GameEventBus.Unsubscribe<GamePhaseChangedEvent>(Phase);
                    boot.GetComponent<CalendarDayDetailScreenView>().Close(ModalType.FieldCalendar);
                    boot.TimeManager.SetCurrentDay(originalDay);clock.RestorePhaseState((int)originalPhase,originalTimer);
                }
            }
            finally
            {
                if(boot.ModalManager.CurrentModal==ModalType.QuestOffer)QuestOfferPanelController.Instance.SendMessage("DeclineQuest");
                if(boot.ModalManager.CurrentModal==ModalType.FieldCalendar)boot.GetComponent<CalendarDayDetailScreenView>().Close(ModalType.FieldCalendar);
                if(boot.ModalManager.CurrentModal==ModalType.FieldBestiary)boot.GetComponent<BestiaryScreenView>().Close(ModalType.FieldBestiary);
                QuestRuntimeBootstrap.RestoreFromSaveData(priorQuests);
                LocalizationService.SetLanguage(previous);
            }
        }
    }
}
