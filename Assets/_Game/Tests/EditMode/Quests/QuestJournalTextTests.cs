using System.Linq;
using CindarsHope.Localization;
using CindarsHope.Quests;
using CindarsHope.Quests.Runtime;
using CindarsHope.Quests.Save;
using CindarsHope.UI.Quests.Runtime;
using NUnit.Framework;

namespace CindarsHope.Tests.EditMode.Quests
{
    public sealed class QuestJournalTextTests
    {
        private QuestRegistry _registry;
        private QuestStateRecord _supplies;
        private string _previousLanguage;

        [SetUp]
        public void Setup()
        {
            _previousLanguage=LocalizationService.Language;
            _registry=new QuestRegistry();
            _supplies=new QuestStateRecord { QuestId=QuestRuntimeIds.SupplyQuestId,State=(int)QuestStateStatus.Active,Discovered=true };
            foreach(var obj in _registry.GetObjectives(_supplies.QuestId))
            {
                _supplies.KnownObjectiveIds.Add(obj.ObjectiveId);
                _supplies.ObjectiveStates.Add(new QuestObjectiveStateRecord {ObjectiveId=obj.ObjectiveId,CurrentProgress=1,RequiredProgress=2});
            }
            _supplies.ObjectiveStates[0].IsCompleted=true;
        }

        [TearDown]
        public void RestoreLanguage() => LocalizationService.SetLanguage(_previousLanguage);

        [TestCase("pt-BR","Suprimentos para Cindar","Coletar Pedra","50 de ouro")]
        [TestCase("en","Supplies for Cindar","Collect Stone","50 gold")]
        public void JournalAndHudUseLocalizedActualProgressAndReward(string language,string title,string next,string gold)
        {
            LocalizationService.SetLanguage(language);
            Assert.That(QuestJournalText.Title(_registry,_supplies),Is.EqualTo(title));
            Assert.That(QuestJournalText.NextObjective(_registry,_supplies),Does.Contain(next).IgnoreCase);
            Assert.That(QuestJournalText.NextObjective(_registry,_supplies),Does.Contain("1/2"));
            Assert.That(QuestJournalText.Rewards(_registry,_supplies),Does.Contain(gold));
        }

        [Test]
        public void UnknownObjectivesStayOffBothSurfaces()
        {
            _supplies.ObjectiveStates[1].IsKnown=false;
            Assert.That(QuestJournalText.Objectives(_supplies).Count(),Is.EqualTo(1));
            Assert.That(QuestJournalText.NextObjective(_registry,_supplies),Is.EqualTo(QuestJournalText.Status(_supplies)));
        }

        [Test]
        public void ReadyQuestDirectsThePlayerToItsGiver()
        {
            LocalizationService.SetLanguage("en");
            _supplies.State=(int)QuestStateStatus.ReadyToComplete;
            _supplies.ObjectiveStates[1].IsCompleted=true;
            Assert.That(QuestJournalText.NextObjective(_registry,_supplies),Is.EqualTo("Return to Thalindra"));
        }
    }
}
