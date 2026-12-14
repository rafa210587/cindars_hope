using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using CindarsHope.Foundation;
using CindarsHope.Localization;
using NUnit.Framework;
using UnityEngine;

namespace CindarsHope.Skills.Tests
{
    public sealed class SkillUpgradePreviewTests
    {
        private GameObject _host;
        private SkillTreeManager _manager;
        private Dictionary<string,SkillNodeDataSO> _nodes;
        private SkillNodeDataSO _first,_second;
        private string _language;
        private const BindingFlags Private=BindingFlags.Instance|BindingFlags.NonPublic;

        [SetUp]
        public void SetUp()
        {
            _language=LocalizationService.Language;
            LocalizationService.SetLanguage("en");
            _host=new GameObject("skill-upgrade-preview");
            _host.SetActive(false);
            _manager=_host.AddComponent<SkillTreeManager>();
            _first=ScriptableObject.CreateInstance<SkillNodeDataSO>();
            _first.SkillNodeId="first"; _first.TreeId="melee"; _first.DisplayName="First skill";
            _first.PassiveModifiers.Add(new SkillPassiveModifier(SkillModifierType.MeleeAttackFlat,2,"first","melee"));
            _second=ScriptableObject.CreateInstance<SkillNodeDataSO>();
            _second.SkillNodeId="second"; _second.TreeId="melee";
            _nodes=new Dictionary<string,SkillNodeDataSO> {{"first",_first},{"second",_second}};
            Install("_nodeIndex",_nodes);
            Install("_state",new SkillTreeState(4));
            Install("_purchaseService",new SkillPurchaseService(_nodes.Values));
            Install("_aggregator",new SkillEffectAggregator(_nodes));
        }

        private void Install(string field,object value) => typeof(SkillTreeManager).GetField(field,Private).SetValue(_manager,value);

        [TearDown]
        public void TearDown()
        {
            LocalizationService.SetLanguage(_language);
            Object.DestroyImmediate(_host);
            Object.DestroyImmediate(_first);
            Object.DestroyImmediate(_second);
        }

        [Test]
        public void FirstPurchaseAndRankUp_PreviewMatchesPointsEffectsAndSavedSpend()
        {
            _first.SkillPointCost=2;
            var initial=_manager.PreviewUpgrade("first",1);
            Assert.That(initial.CanConfirm,Is.True,initial.FailureReason);
            Assert.That(initial.Effects.Single().Before,Is.EqualTo("0"));
            Assert.That(initial.Effects.Single().After,Is.EqualTo("2"));
            Assert.That(initial.Cost,Is.EqualTo(2));
            Assert.That(_manager.State.AvailableSkillPoints,Is.EqualTo(4));
            Assert.That(_manager.TryConfirmUpgrade(initial,1,out _),Is.True);
            Assert.That(_manager.State.AvailableSkillPoints,Is.EqualTo(initial.PointsAfter));
            Assert.That(_manager.TryConfirmUpgrade(initial,1,out _),Is.False);
            var upgrade=_manager.PreviewUpgrade("first",1);
            Assert.That(upgrade.Effects.Single().After,Is.EqualTo("4"));
            Assert.That(upgrade.Cost,Is.EqualTo(1));
            Assert.That(_manager.TryConfirmUpgrade(upgrade,1,out _),Is.True);
            Assert.That(_manager.GetAllActivePassiveModifiers().Single().Value,Is.EqualTo(4));
            var saved=_manager.CaptureSaveData().NodeRanks.Single();
            Assert.That(saved.Rank,Is.EqualTo(2));
            Assert.That(saved.SpentPoints,Is.EqualTo(3));
        }

        [Test]
        public void UnmetRequirementsIncludeEveryGate_AndRejectSpendingAfterTheBalanceChanges()
        {
            _second.SkillPointCost=5;
            _second.MinimumPlayerLevel=3;
            _second.RequiredPurchasedNodesInTree=2;
            _second.PrerequisiteNodeIds.Add("first");
            _second.CapstoneVariants.Add("kanthor");
            _second.Tier=2;
            var blocked=_manager.PreviewUpgrade("second",1);
            Assert.That(blocked.Requirements.Count(x=>!x.Met),Is.EqualTo(6));
            Assert.That(blocked.Requirements.Any(x=>x.Label.Contains("First skill")),Is.True);
            Assert.That(_manager.TryConfirmUpgrade(blocked,1,out _),Is.False);
            var valid=_manager.PreviewUpgrade("first",1);
            _manager.State.AddSkillPoints(1);
            Assert.That(_manager.TryConfirmUpgrade(valid,1,out _),Is.False);
            Assert.That(_manager.GetRank("first"),Is.Zero);
        }

        [Test]
        public void TemporaryRankCapShowsNextRankCostAndMissingTreeInvestment_AuthoredMaxEndsProgression()
        {
            _manager.State.Purchase("first",1,"melee");
            _manager.State.RankUp("first","melee");
            _manager.State.SetAvailablePoints(0);
            var capped=_manager.PreviewUpgrade("first",1);
            Assert.That(capped.IsCapReached,Is.True);
            Assert.That(capped.IsMaxRank,Is.False);
            Assert.That(capped.NextRank,Is.EqualTo(3));
            Assert.That(capped.Effects.Single().After,Is.EqualTo("6"));
            Assert.That(capped.Cost,Is.EqualTo(1));
            Assert.That(capped.Requirements.Count(x=>!x.Met),Is.EqualTo(2));
            Assert.That(capped.Requirements.Any(x=>x.Label.Contains("2 / 5") && x.Label.Contains("need 3")),Is.True);
            _first.AuthoredMaxRank=2;
            var max=_manager.PreviewUpgrade("first",1);
            Assert.That(max.NextRank,Is.EqualTo(2));
            Assert.That(max.IsMaxRank,Is.True);
            Assert.That(max.Cost,Is.Zero);
        }

        [Test]
        public void ExclusiveSpecializationUsesSelectedVariantRealPriceRules()
        {
            _nodes.Remove("second");
            _second.SkillNodeId=MarketSkillModifierProvider.NodeId;
            _second.CapstoneVariants.Add(MarketSkillModifierProvider.BuyVariantId);
            _second.CapstoneVariants.Add(MarketSkillModifierProvider.SellVariantId);
            _nodes.Add(_second.Id,_second);
            Install("_purchaseService",new SkillPurchaseService(_nodes.Values));
            var preview=_manager.PreviewUpgrade(_second.Id,1,MarketSkillModifierProvider.SellVariantId);
            Assert.That(preview.Effects.Single().Label,Is.EqualTo("Sale price bonus"));
            Assert.That(preview.Effects.Single().After,Is.EqualTo("5%"));
            Assert.That(_manager.TryConfirmUpgrade(preview,1,out _),Is.True);
            Assert.That(_manager.GetChosenVariant(_second.Id),Is.EqualTo("sell"));
            var next=_manager.PreviewUpgrade(_second.Id,1);
            Assert.That(next.Effects.Single().After,Is.EqualTo("10%"));
        }
    }
}
