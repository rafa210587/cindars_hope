using System;
using System.Collections.Generic;
using System.Linq;
using CindarsHope.Localization;
using CindarsHope.Quests;
using CindarsHope.Quests.Log;
using CindarsHope.Quests.Rewards;
using CindarsHope.Quests.Runtime;
using CindarsHope.Quests.Save;

namespace CindarsHope.UI.Quests.Runtime
{
    public static class QuestJournalText
    {
        internal static string L(string key) => LocalizationService.Get("ui.journal." + key);
        internal static string F(string key, params object[] args) => string.Format(L(key), args);

        internal static QuestStateRecord Offer(QuestRegistry registry,string id,bool unlocked)
        {
            var record=new QuestStateRecord { QuestId=id,Discovered=true,State=(int)(unlocked?QuestStateStatus.Available:QuestStateStatus.Blocked) };
            var bag=CindarsHope.Core.Bootstrap.GameBootstrap.Instance?.InventoryManager as CindarsHope.Inventory.InventoryManager;
            foreach(var goal in registry.GetObjectives(id))
            {
                int held=(goal.ObjectiveType==QuestObjectiveType.CollectItem || goal.ObjectiveType==QuestObjectiveType.DeliverItem)?(bag?.GetAmount(goal.TargetId)??0):0;
                int count=Math.Min(goal.RequiredAmount,held);
                record.ObjectiveStates.Add(new QuestObjectiveStateRecord { ObjectiveId=goal.ObjectiveId,CurrentProgress=count,RequiredProgress=goal.RequiredAmount,IsCompleted=count>=goal.RequiredAmount,IsKnown=true });
            }
            return record;
        }

        internal static bool Visible(QuestRegistry registry, QuestStateRecord record)
        {
            return record != null && registry != null && registry.TryGetQuest(record.QuestId, out var def)
                && (record.Discovered || !(def.IsHidden || def.Category == QuestCategory.Hidden))
                && QuestAntiSpoilerGuard.IsSafeToShow(record.QuestId, 0);
        }

        public static string Title(QuestRegistry registry, QuestStateRecord record)
        {
            if (!Visible(registry, record)) return L("hidden");
            registry.TryGetQuest(record.QuestId, out var def);
            if (record.QuestId == QuestRuntimeIds.SupplyQuestId) return L("supply.title");
            if (record.QuestId == QuestMainActsIds.Act2Quest04GateOfFrost) return L("frost_gate.title");
            if (record.IsDynamicInstance)
            {
                var objective = registry.GetObjectives(record.QuestId).FirstOrDefault();
                return objective == null ? L("contract") : Objective(objective);
            }
            return Content(def.DisplayNameKey, def.DisplayName) ?? L("entry");
        }

        internal static string Summary(QuestRegistry registry, QuestStateRecord record)
        {
            if (!Visible(registry,record) || record.IsDynamicInstance) return "";
            registry.TryGetQuest(record.QuestId, out var def);
            if (record.QuestId == QuestRuntimeIds.SupplyQuestId) return L("supply.desc");
            if (def.Description?.StartsWith("PLACEHOLDER_LORE:") == true) return L("hook.desc");
            return Content(def.DescriptionKey, def.Description) ?? "";
        }

        private static string Content(string key, string fallback) =>
            LocalizationService.TryGet(key,out var text) ? text : LocalizationService.Display(fallback);

        internal static IEnumerable<QuestObjectiveStateRecord> Objectives(QuestStateRecord record) =>
            record.ObjectiveStates.Where(o => o.IsKnown && (record.KnownObjectiveIds == null ||
                record.KnownObjectiveIds.Count == 0 || record.KnownObjectiveIds.Contains(o.ObjectiveId)));

        internal static string Status(QuestStateRecord record) => (QuestStateStatus)record.State==QuestStateStatus.Available ? LocalizationService.Text("Disponível","Available") : (QuestStateStatus)record.State==QuestStateStatus.Blocked ? LocalizationService.Text("Bloqueada","Locked") : L((QuestStateStatus)record.State switch
        {
            QuestStateStatus.Completed => "finished",
            QuestStateStatus.ReadyToComplete => "ready",
            QuestStateStatus.Waiting => "waiting",
            _ => "pending"
        });

        internal static string Target(string id)
        {
            if (string.IsNullOrEmpty(id)) return "";
            if (id==QuestRuntimeIds.ThalindraId) return LocalizationService.Text("Thalindra Véu-de-Lua","Thalindra Moonveil");
            if (InventoryItemPresentation.TryName(id,LocalizationService.IsEnglish,out var itemName)) return itemName;
            if (LocalizationService.TryGet("ui.journal."+id,out var name)) return name;
            if (id=="item_accessory_charm_no_hit") return L("charm");
            if (id.StartsWith("item_essence_", StringComparison.Ordinal)) return F("essence",Target(id.Substring("item_essence_".Length)));
            foreach (string prefix in new[] {"npc_", "cave_level_", "enemy_", "item_material_", "item_essence_", "item_"})
                if (id.StartsWith(prefix,StringComparison.Ordinal)) { id=id.Substring(prefix.Length);break; }
            if (id.Length==0) return "";
            return LocalizationService.Display(char.ToUpperInvariant(id[0])+id.Substring(1).Replace('_',' '));
        }

        internal static string Objective(QuestObjective obj)
        {
            if (obj == null) return L("objective");
            if (LocalizationService.TryGet(obj.HintTextKey,out var hint)) return hint;
            var target=Target(obj.TargetId);
            return obj.ObjectiveType switch
            {
                QuestObjectiveType.TalkToNpc => F("talk",target),
                QuestObjectiveType.SellItem => F("sell",obj.TargetId=="any" ? L("any_sale") : target),
                QuestObjectiveType.DefeatEnemy or QuestObjectiveType.DefeatBoss => F("defeat",obj.TargetId=="any"? L("any_enemy") : target),
                QuestObjectiveType.ReachCaveDepth => F("depth",target),
                QuestObjectiveType.CollectItem => F("collect",target),
                QuestObjectiveType.DeliverItem => F("deliver_item",target),
                QuestObjectiveType.CompleteCaveRun => F("nohit",target),
                _ => string.IsNullOrEmpty(target) ? L("objective") : target
            };
        }

        public static string NextObjective(QuestRegistry registry,QuestStateRecord record)
        {
            if (!Visible(registry,record)) return "";
            var next=Objectives(record).FirstOrDefault(o=>!o.IsCompleted);
            if (next!=null)
            {
                var obj=registry.GetObjectives(record.QuestId).FirstOrDefault(o=>o.ObjectiveId==next.ObjectiveId);
                return $"{Objective(obj)}  {next.CurrentProgress}/{next.RequiredProgress}";
            }
            if ((QuestStateStatus)record.State!=QuestStateStatus.ReadyToComplete) return Status(record);
            string giver=registry.GetGiverId(record.QuestId);
            return !record.IsDynamicInstance && !string.IsNullOrEmpty(giver) ? F("deliver",Target(giver)) : L("turnin");
        }

        internal static IEnumerable<string> Rewards(QuestRegistry registry,QuestStateRecord record)
        {
            bool story=false, hidden=false, tangible=false;
            foreach (var reward in registry.GetRewards(record.QuestId))
            {
                if (reward.SpoilerTier>0 || !string.IsNullOrEmpty(reward.VisibilityPolicyId)) {hidden=true;continue;}
                switch (reward.RewardType)
                {
                    case QuestRewardType.Gold: tangible=true;yield return F("gold",reward.Quantity);break;
                    case QuestRewardType.Item: yield return $"{reward.Quantity} × {Target(reward.TargetId)}";break;
                    case QuestRewardType.SkillPoint: yield return reward.Quantity==1?L("point"):F("skill",reward.Quantity);break;
                    case QuestRewardType.QuestFlagGrant:
                        if (reward.GrantedFlagId?.StartsWith("map_segment_")==true) yield return L("map");
                        else if (reward.GrantedFlagId?.StartsWith("title_no_hit_")==true) yield return L("nohit_title");
                        else story=true;
                        break;
                    default: if (!string.IsNullOrEmpty(reward.TargetId)) yield return Target(reward.TargetId);break;
                }
            }
            if(record.InstanceRewardXp>0) yield return F("xp",record.InstanceRewardXp);
            var finale=QuestMainActsIds.FinaleForQuest(record.QuestId);
            if(finale!=null)
            {
                yield return L("point");
                if(finale.IntegratesFragment) yield return L("fragment."+finale.Fragment);
            }
            if(story && !tangible) yield return L("story");
            if(hidden) yield return L("hidden");
        }
    }
}
