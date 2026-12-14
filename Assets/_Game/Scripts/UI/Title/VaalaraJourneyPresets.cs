using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Farm;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Player.Progression;
using CindarsHope.Skills;
using CindarsHope.World.Scenes;
using UnityEngine;

namespace CindarsHope.UI.Title
{
    // Operations run only after journey isolation has been established.
    internal static class VaalaraJourneyPresets
    {
        internal static void Give(string id,int quantity)
        {
            if(GameBootstrap.Instance?.SaveManager is CindarsHope.Save.SaveManager save && save.IsInTestJourney &&
                GameBootstrap.Instance.InventoryManager is InventoryManager bag)bag.TryAddItem(id,quantity);
        }
        internal static void Clock(int day,int hour)
        {
            var game=GameBootstrap.Instance;
            if(!(game?.SaveManager is CindarsHope.Save.SaveManager save) || !save.IsInTestJourney)return;
            if(day>0)game.TimeManager.SetCurrentDay(day);
            bool daytime=hour>=6 && hour<18;
            var phase=daytime?GamePhaseChangedEvent.GamePhase.Day:GamePhaseChangedEvent.GamePhase.Night;
            var clock=game.GameTimeManager;
            clock.RestorePhaseState((int)phase,0);
            clock.RestorePhaseState((int)phase,clock.CurrentPhaseDurationSeconds*(daytime?(hour-6):(hour+6)%24)/12f);
            GameEventBus.Publish(new GamePhaseChangedEvent(phase,game.TimeManager.CurrentDay));
        }
        internal static void Harvest()
        {
            var registry=FarmPlotRegistry.Active;
            if(registry==null || registry.Plots.Count==0)return;
            var plot=registry.Plots[0];
            var crop=plot.CaptureSaveData();
            crop.State=FarmPlotState.ReadyToHarvest.ToString();crop.PlantedSeedId="seed_wheat";
            crop.IsWatered=true;crop.DaysGrown=crop.GrowthProgressDays=3;
            plot.RestoreFromSaveData(crop);
        }
        internal static void Interior(string id)
        {
            var request=new TownInteriorVisitRequest(System.Guid.NewGuid().ToString("N"),id,"town_entry_"+id,"town_return_"+id,false);
            var result=SceneTransitionRouter.Execute(new SceneTransitionRequest(SceneNames.Town,request,id));
            if(!result.Succeeded)VaalaraJourneyLaunch.Notify("A entrada está fechada neste horário.","The entrance is closed at this hour.");
        }
        internal static void Magic()
        {
            var game=GameBootstrap.Instance;
            var player=game.PlayerProgressionManager as PlayerProgressionManager;
            if(player==null || game.SpellDatabase==null)return;
            while(player.Level<30)
            {
                int before=player.Level;
                player.AddXp(Mathf.Max(1,player.XpToNextLevel-player.CurrentXp));
                if(before==player.Level)break;
            }
            var book=CindarsHope.Magic.PlayerSpellbook.Instance;
            foreach(var spell in game.SpellDatabase.All)
                if(spell!=null)book?.TryLearn(spell.Id,SpellSourceType.NpcTeaching);
            var tree=SkillTreeManager.Instance;
            if(tree==null)return;
            var data=tree.CaptureSaveData();
            int slot=0;
            foreach(var pair in tree.NodeIndex)
            {
                var node=pair.Value;
                if(node.TreeId!="magic" || string.IsNullOrEmpty(node.UnlockedSkillActionId) || !tree.ActionIndex.ContainsKey(node.UnlockedSkillActionId))continue;
                if(!data.PurchasedNodeIds.Contains(pair.Key))
                {
                    data.PurchasedNodeIds.Add(pair.Key);
                    data.NodeRanks.Add(new SkillNodeRankEntry{NodeId=pair.Key,Rank=1,SpentPoints=1});
                }
                if(++slot==4)break;
            }
            tree.RestoreFromSaveData(data,player.Level);
            slot=0;
            foreach(var pair in tree.NodeIndex)
            {
                var node=pair.Value;
                if(node.TreeId=="magic" && tree.GetRank(pair.Key)>0 && !string.IsNullOrEmpty(node.UnlockedSkillActionId) && tree.TryAssignActiveSlot(slot,node.UnlockedSkillActionId))
                    if(++slot==4)break;
            }
            if(player.UnspentSkillPoints<15)player.GrantSkillPoints(15-player.UnspentSkillPoints);
        }
    }
}
