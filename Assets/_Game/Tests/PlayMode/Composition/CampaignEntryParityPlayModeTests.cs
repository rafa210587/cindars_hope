using System;
using System.Collections;
using System.IO;
using System.Linq;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Localization;
using CindarsHope.Narrative;
using CindarsHope.Save;
using CindarsHope.UI.Routing;
using CindarsHope.UI.Title;
using CindarsHope.UI.HUD;
using CindarsHope.Player;
using CindarsHope.Core;
using CindarsHope.Core.Events;
using CindarsHope.Equipment;
using CindarsHope.Foundation;
using CindarsHope.Combat;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;
using UnityEngine.UI;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed class CampaignEntryParityPlayModeTests
    {
        [UnityTest]
        public IEnumerator TouchAttackUsesLeftWeaponBeforeEmptyRightHand()
        {
            yield return SceneManager.LoadSceneAsync(SceneNames.Farm);
            yield return null;
            var equipment=EquipmentManager.Instance;
            var attack=PlayerController.ActiveInstance.GetComponent<PlayerAttackController>();
            var original=equipment.CaptureSaveData();
            string committed=null;
            void Observe(PlayerOffensiveActionCommittedEvent evt) => committed=evt.ActionId;
            GameEventBus.Subscribe<PlayerOffensiveActionCommittedEvent>(Observe);
            try
            {
                equipment.UnequipSlot(EquipmentSlot.RightHand);
                equipment.EquipItem(EquipmentSlot.LeftHand,"item_weapon_dagger_copper");
                typeof(PlayerAttackController).GetMethod("UseTouchHand",
                    System.Reflection.BindingFlags.Instance|System.Reflection.BindingFlags.NonPublic).Invoke(attack,new object[]{false});
                Assert.That(committed,Is.EqualTo("weapon_dagger_copper"));
            }
            finally
            {
                GameEventBus.Unsubscribe<PlayerOffensiveActionCommittedEvent>(Observe);
                equipment.RestoreFromSaveData(original);
            }
        }

#if UNITY_EDITOR
        [UnityTest]
        public IEnumerator CaveTouchDeck_DragAttackHoldReleaseAndPortrait()
        {
            yield return SceneManager.LoadSceneAsync(SceneNames.CaveRuntime);
            yield return null;
            yield return null;
            var player=PlayerController.ActiveInstance;
            var hud=UnityEngine.Object.FindFirstObjectByType<GameplayHudTextOverlay>();
            Assert.That(player,Is.Not.Null);
            Assert.That(hud,Is.Not.Null);
            var flags=System.Reflection.BindingFlags.Instance|System.Reflection.BindingFlags.NonPublic;
            var visible=typeof(GameplayHudTextOverlay).GetField("_touchPreview",flags);
            var route=typeof(GameplayHudTextOverlay).GetMethod("RouteScreenTouch",flags);
            var thumb=typeof(GameplayHudTextOverlay).GetField("_stickThumb",flags);
            var skills=CindarsHope.Skills.SkillTreeManager.Instance;
            var originalSkills=skills.CaptureSaveData();
            int originalLevel=(GameBootstrap.Instance.PlayerProgressionManager as CindarsHope.Player.Progression.PlayerProgressionManager)?.Level??1;
            var equipment=EquipmentManager.Instance;
            var originalEquipment=equipment.CaptureSaveData();
            var build=new CindarsHope.Skills.SkillTreeSaveData();
            string[] nodes={"ranged_marked_prey","ranged_charged_shot","ranged_bleeding_arrow","magic_fire_spark"};
            foreach(string node in nodes)build.NodeRanks.Add(new CindarsHope.Skills.SkillNodeRankEntry(node,1));
            int attacks=0;
            void Attacked(PlayerOffensiveActionCommittedEvent evt)=>attacks++;
            void Touch(int finger,TouchPhase phase,float x,float y)=>route.Invoke(hud,new object[]{finger,phase,new Vector2(x,Screen.height-y)});
            GameEventBus.Subscribe<PlayerOffensiveActionCommittedEvent>(Attacked);
            try
            {
                skills.RestoreFromSaveData(build,100);
                for(int i=0;i<nodes.Length;i++)Assert.That(skills.TryAssignActiveSlot(i,"skill_"+nodes[i]),nodes[i]);
                equipment.UnequipSlot(EquipmentSlot.RightHand);
                equipment.EquipItem(EquipmentSlot.LeftHand,"item_weapon_dagger_copper");
                visible.SetValue(hud,true);
                using(new CharacterSheetPlayModeTests.PortraitGameView())
                {
                    for(int i=0;i<120 && (Screen.width!=412 || Screen.height!=840);i++)yield return null;
                    Assert.That(Screen.height,Is.EqualTo(840));
                    Touch(3,TouchPhase.Began,50,713);
                    Touch(3,TouchPhase.Moved,61,713);
                    yield return null;
                    Assert.That(((Vector2)thumb.GetValue(hud)).x,Is.InRange(10f,12f));
                    Touch(3,TouchPhase.Moved,59,724);
                    for(int i=0;i<50 && player.MoveInput.y>=0;i++)yield return null;
                    Assert.That(player.MoveInput.x,Is.GreaterThan(0));
                    Assert.That(player.MoveInput.y,Is.LessThan(0));
                    Touch(3,TouchPhase.Moved,82,713);
                    Touch(7,TouchPhase.Began,250,665);
                    yield return null;yield return null;
                    Assert.That(attacks,Is.GreaterThan(0),"Touch attack must reach PlayerAttackController.");
                    Touch(7,TouchPhase.Ended,250,665);
                    Touch(9,TouchPhase.Began,147,713);
                    yield return null;yield return null;
                    Assert.That(player.GetComponent<CindarsHope.Player.Movement.PlayerBlockController>().IsBlocking);
                    Touch(3,TouchPhase.Moved,59,724);
                    var heldThumb=(Vector2)thumb.GetValue(hud);
                    Assert.That(heldThumb.x,Is.GreaterThan(0));
                    Assert.That(heldThumb.y,Is.GreaterThan(0));
                    Touch(9,TouchPhase.Canceled,147,713);
                    Touch(3,TouchPhase.Ended,59,724);
                    yield return null;yield return null;
                    Assert.That(player.GetComponent<CindarsHope.Player.Movement.PlayerBlockController>().IsBlocking,Is.False);
                    Assert.That(player.MoveInput,Is.EqualTo(Vector2.zero));
                    var dir=Environment.GetEnvironmentVariable("CINDARS_SHEET_CAPTURE_DIR");
                    if(!string.IsNullOrEmpty(dir))
                        yield return BuyPanelComparisonPlayModeTests.CaptureStore(dir,"hud-toque-retrato.png");
                }
            }
            finally
            {
                visible.SetValue(hud,false);
                GameEventBus.Unsubscribe<PlayerOffensiveActionCommittedEvent>(Attacked);
                equipment.RestoreFromSaveData(originalEquipment);
                skills.RestoreFromSaveData(originalSkills,originalLevel);
            }
        }
#endif

        [UnityTest]
        public IEnumerator NewCampaign_ReceivesVaalaraEquipmentAndRetainsSpentStacksAfterLoad()
        {
            // Load before the persistent death bootstrap reaches its 120-frame deadline.
            SceneManager.LoadScene(SceneNames.Farm);
            yield return null;
            yield return null;
            var game=GameBootstrap.Instance;
            var directory=Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",Guid.NewGuid().ToString("N"));
            var save=(SaveManager)game.SaveManager;
            save.ConfigureTemporarySaveDirectoryForValidation(directory);
            var menu=CampaignTitleView.Instance;
            menu.Open();
            var controller=menu.GetComponent<TitleScreenController>();
            var inv=(CindarsHope.Inventory.InventoryManager)game.InventoryManager;
            var initialBag=inv.CaptureSaveData();
            var equipment=EquipmentManager.Instance;
            var initialEquipment=equipment.CaptureSaveData();
            var initialDurability=equipment.DurabilityTracker.CaptureSaveData();
            var wallet=(PlayerManager)game.PlayerManager;
            int initialGold=wallet.CurrentGold;
            var book=CindarsHope.Magic.PlayerSpellbook.Instance;
            var initialBook=book.CaptureSaveData();
            try
            {
                menu.Close();
                controller.StartNewGame();
                yield return null;yield return null;
                Assert.That(inv.Items.Count,Is.EqualTo(5));
                Assert.That(inv.GetAmount("item_seed_wheat"),Is.EqualTo(4));
                Assert.That(inv.GetAmount("item_seed_carrot"),Is.EqualTo(2));
                Assert.That(inv.GetAmount("fertilizer_simple"),Is.EqualTo(1));
                Assert.That(inv.GetAmount("item_animal_feed"),Is.EqualTo(5));
                Assert.That(wallet.CurrentGold,Is.EqualTo(100));
                string sword = equipment.GetEquippedItem(EquipmentSlot.RightHand);
                Assert.IsTrue(CindarsHope.Inventory.ItemInstanceIdUtility.IsForItem("item_weapon_sword_iron", sword));
                Assert.AreNotEqual("item_weapon_sword_iron", sword);
                Assert.IsTrue(inv.Slots.Single(s => s.ItemId == "item_weapon_sword_iron").IsEquipped);
                Assert.That(equipment.GetEquippedItem(EquipmentSlot.LeftHand),Is.Null.Or.Empty);
                Assert.That(equipment.EquippedToolType,Is.EqualTo(CindarsHope.Tools.ToolType.Pickaxe));
                Assert.That(equipment.EquippedToolTier,Is.EqualTo(CindarsHope.Tools.ToolTier.Basic));
                CollectionAssert.AreEquivalent(new[]{"arcane_projectile","spell_minor_heal"},book.KnownSpellIds);
                Assert.That(book.PreparedSpellId,Is.EqualTo("arcane_projectile"));
                Assert.That(inv.RemoveItem("item_seed_wheat",4));
                Assert.That(save.SaveGame(),Is.True);
                Assert.That(save.LoadGame(),Is.True);
                yield return null;yield return null;
                Assert.That(inv.GetAmount("item_seed_wheat"),Is.Zero);
                Assert.That(inv.Items.Count,Is.EqualTo(4));
                Assert.AreEqual(sword, equipment.GetEquippedItem(EquipmentSlot.RightHand));
                Assert.AreEqual(sword, inv.Slots.Single(s => s.ItemId == "item_weapon_sword_iron" && s.IsEquipped).ItemInstanceId);
            }
            finally
            {
                inv.RestoreFromSaveData(initialBag);
                equipment.RestoreFromSaveData(initialEquipment);
                equipment.DurabilityTracker.LoadFromSaveData(initialDurability);
                book.RestoreFromSaveData(initialBook);
                int delta=initialGold-wallet.CurrentGold;
                if(wallet.TryStageGoldMutation(delta,out var token))wallet.TryCommitGoldMutation(token);
                if(IntroSequenceController.Instance!=null && IntroSequenceController.Instance.IsOpen)
                    typeof(IntroSequenceController).GetMethod("Finish",System.Reflection.BindingFlags.Instance|System.Reflection.BindingFlags.NonPublic)
                        .Invoke(IntroSequenceController.Instance,null);
            }
        }

        [UnityTest]
        public IEnumerator InspectEntryIntroHudAndPause()
        {
            var directory=Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",Guid.NewGuid().ToString("N"));
            void Isolate(Scene scene,LoadSceneMode mode)=>(GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(directory);
            SceneManager.sceneLoaded+=Isolate;
            try{yield return SceneManager.LoadSceneAsync("FarmScene");}
            finally{SceneManager.sceneLoaded-=Isolate;}
            for(int i=0;i<120 && CampaignTitleView.Instance==null;i++)yield return null;
            var title=CampaignTitleView.Instance;
            var pause=CindarsHope.Composition.GameRuntimeCompositionRoot.Instance.GetComponent<PauseMenuController>();
            string dir=Environment.GetEnvironmentVariable("CINDARS_SHEET_CAPTURE_DIR"),language=LocalizationService.Language;
            IEnumerator Capture(string name)
            {
                if(!string.IsNullOrEmpty(dir)) yield return BuyPanelComparisonPlayModeTests.CaptureStore(dir,name+".png");
            }
            try
            {
                LocalizationService.SetLanguage("pt-BR");
                title.Open();
                Assert.That(title.IsOpen);
                yield return Capture("inicio");
#if UNITY_EDITOR
                using(new CharacterSheetPlayModeTests.PortraitGameView())
                {
                    for(int i=0;i<120 && Screen.width!=412;i++)yield return null;
                    yield return Capture("inicio-retrato");
                    title.Close();
                    var hud=UnityEngine.Object.FindFirstObjectByType<GameplayHudTextOverlay>();
                    var flags=System.Reflection.BindingFlags.Instance|System.Reflection.BindingFlags.NonPublic;
                    var preview=typeof(GameplayHudTextOverlay).GetField("_touchPreview",flags);
                    var route=typeof(GameplayHudTextOverlay).GetMethod("RouteScreenTouch",flags);
                    var position=new Vector2(75,99.5f);
                    void Touch(TouchPhase phase)=>route.Invoke(hud,new object[]{10,phase,position});
                    preview.SetValue(hud,true);
                    try
                    {
                        Touch(TouchPhase.Began);
                        yield return null;
                        yield return null;
                        Assert.That(PlayerController.ActiveInstance.MoveInput.x,Is.GreaterThan(.8f));
                        yield return Capture("hud-toque-fazenda-retrato");
                        Touch(TouchPhase.Canceled);
                        yield return null;
                        yield return null;
                        Assert.That(PlayerController.ActiveInstance.MoveInput,Is.EqualTo(Vector2.zero));
                        Assert.That(pause.Open(GameBootstrap.Instance.ModalManager));
                        Touch(TouchPhase.Began);
                        pause.Close();
                        yield return null;
                        yield return null;
                        Assert.That(PlayerController.ActiveInstance.MoveInput,Is.EqualTo(Vector2.zero));
                    }
                    finally{Touch(TouchPhase.Ended);preview.SetValue(hud,false);}
                }
                yield return null;
#endif
                title.Close();
                yield return Capture("hud");
                Assert.That(pause.Open(GameBootstrap.Instance.ModalManager));
                yield return Capture("menu");
                var settings=pause.GetComponentsInChildren<Button>().Single(b=>b.name=="Settings");
                settings.onClick.Invoke();
                yield return Capture("som-e-tela");
                pause.Close();
                Assert.That(pause.Open(GameBootstrap.Instance.ModalManager));
                pause.GetComponentsInChildren<Button>().Single(b=>b.name=="Controls").onClick.Invoke();
                yield return Capture("controles");
                pause.Close();
                IntroSequenceController.Instance.TryStartIntro();
                Assert.That(IntroSequenceController.Instance.IsOpen);
                yield return Capture("introducao");
            }
            finally
            {
                title.Close();pause.Close();
                if(IntroSequenceController.Instance!=null && IntroSequenceController.Instance.IsOpen)
                    typeof(IntroSequenceController).GetMethod("Finish",System.Reflection.BindingFlags.Instance|System.Reflection.BindingFlags.NonPublic)
                        .Invoke(IntroSequenceController.Instance,null);
                LocalizationService.SetLanguage(language);
            }
        }
    }
}
