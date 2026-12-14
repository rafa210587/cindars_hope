using System;
using System.Collections.Generic;
using CindarsHope.Localization;
using UnityEngine;

namespace CindarsHope.Skills
{
    public readonly struct SkillUpgradeRequirement
    {
        public string Label {get;}
        public bool Met {get;}
        internal SkillUpgradeRequirement(string label,bool met) { Label=label; Met=met; }
    }

    public readonly struct SkillUpgradeEffect
    {
        public string Label {get;}
        public string Before {get;}
        public string After {get;}
        internal SkillUpgradeEffect(string label,string before,string after) { Label=label; Before=before; After=after; }
    }

    public sealed class SkillUpgradePreview
    {
        internal SkillTreeManager Owner;
        internal string NodeId, Variant;
        internal SkillTreeState SourceState;
        public int CurrentRank {get; internal set;}
        public int NextRank {get; internal set;}
        public int RankCap {get; internal set;}
        public int AuthoredMaxRank {get; internal set;}
        public int Cost {get; internal set;}
        public int PointsBefore {get; internal set;}
        public int PointsAfter => CanConfirm ? PointsBefore-Cost : PointsBefore;
        public bool CanConfirm {get; internal set;}
        public bool IsMaxRank => CurrentRank>0 && CurrentRank>=AuthoredMaxRank;
        public bool IsCapReached => CurrentRank>0 && CurrentRank>=RankCap;
        public string FailureReason {get; internal set;}
        public IReadOnlyList<SkillUpgradeRequirement> Requirements {get; internal set;} = Array.Empty<SkillUpgradeRequirement>();
        public IReadOnlyList<SkillUpgradeEffect> Effects {get; internal set;} = Array.Empty<SkillUpgradeEffect>();

        internal bool Matches(SkillUpgradePreview current)
        {
            if (!CanConfirm || !current.CanConfirm || SourceState != current.SourceState || CurrentRank != current.CurrentRank
                || Cost != current.Cost || RankCap != current.RankCap || PointsBefore != current.PointsBefore
                || Requirements.Count != current.Requirements.Count || Effects.Count != current.Effects.Count) return false;
            for (int i=0;i<Requirements.Count;i++)
                if (!Requirements[i].Equals(current.Requirements[i])) return false;
            for (int i=0;i<Effects.Count;i++)
                if (!Effects[i].Equals(current.Effects[i])) return false;
            return true;
        }
    }

    public partial class SkillTreeManager
    {
        public SkillUpgradePreview PreviewUpgrade(string nodeId,int playerLevel,string variant=null)
        {
            var preview=new SkillUpgradePreview {Owner=this,NodeId=nodeId,Variant=variant,SourceState=_state,
                PointsBefore=_progressionManager!=null ? _progressionManager.UnspentSkillPoints : _state?.AvailableSkillPoints ?? 0};
            if (_state==null || _purchaseService==null || nodeId==null || !_nodeIndex.TryGetValue(nodeId,out var node))
            { preview.FailureReason=T("Habilidade indisponível.","Skill unavailable."); return preview; }
            int level=_progressionManager!=null ? _progressionManager.Level : playerLevel;
            var budget=_state.Copy();
            budget.SetAvailablePoints(preview.PointsBefore);
            int rank=preview.CurrentRank=budget.GetRank(nodeId);
            preview.RankCap=_purchaseService.GetEffectiveRankCap(node,budget);
            preview.AuthoredMaxRank=Mathf.Clamp(node.AuthoredMaxRank<=0 ? 5 : node.AuthoredMaxRank,1,5);
            preview.NextRank=preview.IsMaxRank ? rank : rank+1;
            preview.Cost=preview.IsMaxRank ? 0 : rank==0 ? node.SkillPointCost : 1;
            var requirements=new List<SkillUpgradeRequirement>();
            void Row(string label,bool ok) => requirements.Add(new SkillUpgradeRequirement(label,ok));
            if (node.NotYetExecutable) Row(T("Execução da habilidade indisponível","Skill execution unavailable"),false);
            if (rank==0)
            {
                if(node.MinimumPlayerLevel>1) Row(T("Nível do personagem","Character level")+"  "+level+" / "+node.MinimumPlayerLevel,level>=node.MinimumPlayerLevel);
                foreach(var id in node.PrerequisiteNodeIds)
                {
                    _nodeIndex.TryGetValue(id,out var prereq);
                    string name=prereq!=null ? LocalizationService.Display(prereq.DisplayName) : T("Habilidade prévia indisponível","Prerequisite unavailable");
                    Row(T("Aprender ","Learn ")+name,budget.IsPurchased(id));
                }
                int tier=Mathf.Clamp(node.Tier,SkillTierRules.MinTier,SkillTierRules.MaxTier);
                int spent=budget.PointsSpentInTree(node.TreeId);
                if (tier>1) Row(T("Pontos gastos na árvore","Points spent in tree")+"  "+spent+" / "+SkillTierRules.TierPointThresholds[tier],SkillTierRules.IsTierUnlocked(tier,spent));
                if (node.RequiredPurchasedNodesInTree>0)
                {
                    int learned=budget.CountPurchasedInTree(node.TreeId);
                    Row(T("Habilidades aprendidas na árvore","Skills learned in tree")+"  "+learned+" / "+node.RequiredPurchasedNodesInTree,learned>=node.RequiredPurchasedNodesInTree);
                }
                if (node.CapstoneVariants!=null && node.CapstoneVariants.Count>0)
                    Row(T("Escolher uma especialização exclusiva","Choose an exclusive specialization"),node.CapstoneVariants.Contains(variant));
            }
            if(preview.IsMaxRank) Row(T("Nível máximo alcançado","Maximum rank reached"),true);
            else if(preview.IsCapReached)
            {
                int spent=budget.PointsSpentInTree(node.TreeId);
                int tier=Math.Min(SkillTierRules.MaxTier,SkillTierRules.DeepestUnlockedTier(spent)+1);
                int needed=SkillTierRules.TierPointThresholds[tier];
                Row(T("Investimento na árvore","Tree investment")+"  "+spent+" / "+needed+"  ·  "+T("faltam ","need ")+(needed-spent),false);
            }
            if (!preview.IsMaxRank) Row(T("Pontos de habilidade","Skill points")+"  "+preview.PointsBefore+" / "+preview.Cost,preview.PointsBefore>=preview.Cost);

            preview.Requirements=requirements.AsReadOnly();
            preview.CanConfirm=rank>0 ? _purchaseService.ValidateRankUp(nodeId,budget,out _) : _purchaseService.ValidatePurchase(nodeId,budget,level,variant,out _);
            if (!preview.CanConfirm)
            {
                preview.FailureReason=preview.IsMaxRank ? T("Nível máximo alcançado.","Maximum rank reached.") : T("Confira os requisitos.","Check the requirements.");
                foreach(var row in requirements) if(!row.Met) { preview.FailureReason=row.Label; break; }
            }
            if (rank>0) variant=budget.GetChosenVariant(nodeId);
            SkillActionSO action=null;
            if (!string.IsNullOrEmpty(node.UnlockedSkillActionId)) _actionIndex.TryGetValue(node.UnlockedSkillActionId,out action);
            preview.Effects=SkillUpgradeEffects.Build(node,action,rank,preview.NextRank,variant);
            return preview;
        }

        public bool TryConfirmUpgrade(SkillUpgradePreview preview,int playerLevel,out string feedback)
        {
            feedback=T("A árvore mudou. Revise a habilidade.","The skill tree changed. Review the skill.");
            if (preview==null || preview.Owner!=this) return false;
            if (!preview.CanConfirm) { feedback=preview.FailureReason; return false; }
            if (!preview.Matches(PreviewUpgrade(preview.NodeId,playerLevel,preview.Variant))) return false;
            int level=_progressionManager!=null ? _progressionManager.Level : playerLevel;
            return preview.CurrentRank==0 ? TryPurchaseNode(preview.NodeId,level,preview.Variant,out feedback) : TryRankUpNode(preview.NodeId,out feedback);
        }

        private static string T(string pt,string en) => LocalizationService.Text(pt,en);
    }
}
