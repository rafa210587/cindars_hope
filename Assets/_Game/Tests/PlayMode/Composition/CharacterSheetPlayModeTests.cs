using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text.RegularExpressions;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Equipment;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Localization;
using CindarsHope.Save;
using CindarsHope.UI;
using CindarsHope.UI.Character;
using CindarsHope.UI.Equipment;
using NUnit.Framework;
#if UNITY_EDITOR
using UnityEditor;
#endif
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed class CharacterSheetPlayModeTests
    {
        private const BindingFlags Private = BindingFlags.Instance | BindingFlags.NonPublic;
        private static object Call(object view, string method, params object[] args) =>
            view.GetType().GetMethod(method, Private).Invoke(view, args);
        private static T State<T>(object view, string field) => (T)view.GetType().GetField(field, Private).GetValue(view);
        private static T Panel<T>() => (T)typeof(T).GetField("_instance", BindingFlags.Static | BindingFlags.NonPublic).GetValue(null);

        [UnityTest]
        public IEnumerator FarmSheet_CompareCancelSwapRemoveAndRejectStaleSelection()
        {
            if (Application.isBatchMode && GameBootstrap.Instance == null)
                LogAssert.Expect(LogType.Error, new Regex("^\\[DeathSystemBootstrap\\] GameBootstrap/PlayerManager/CorpseRecoveryManager nao ficaram prontos"));
            string directory = Path.Combine(Application.temporaryCachePath, "town-interior-save-tests", Guid.NewGuid().ToString("N"));
            void IsolateSave(Scene scene, LoadSceneMode mode)
            {
                if (scene.name == "FarmScene")
                    (GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(directory);
            }
            SceneManager.sceneLoaded += IsolateSave;
            try { yield return SceneManager.LoadSceneAsync("FarmScene", LoadSceneMode.Single); }
            finally { SceneManager.sceneLoaded -= IsolateSave; }
            yield return null;
            string language = LocalizationService.Language;
            var bootstrap = GameBootstrap.Instance;
            var inv = (InventoryManager)bootstrap.InventoryManager;
            var equip = EquipmentManager.Instance;
            var bag = Panel<InventoryPanelController>();
            var sheet = Panel<CharacterEquipmentPanelController>();
            const EquipmentSlot hand = EquipmentSlot.RightHand;
            var captures = Environment.GetEnvironmentVariable("CINDARS_SHEET_CAPTURE_DIR");
            var originalBag=inv.CaptureSaveData();var originalGear=equip.CaptureSaveData();
            var hero=bootstrap.PlayerManager as CindarsHope.Player.PlayerManager;
            var stamina=bootstrap.StaminaManager as CindarsHope.Player.StaminaManager;
            var progression=bootstrap.PlayerProgressionManager as CindarsHope.Player.Progression.PlayerProgressionManager;
            var originalProgression=progression.CaptureSaveData();
            var spellbook=CindarsHope.Magic.PlayerSpellbook.Instance;
            var originalSpells=spellbook?.CaptureSaveData();
            var effects=CindarsHope.Player.StatusEffectManager.Instance;
            const string meal="item_consumable_food_spicy_sunpepper";
            float originalMeal=effects!=null?effects.GetEffectRemainingSeconds(meal):0f;
            int originalHp=hero.CurrentHP,originalStamina=stamina.CurrentStamina;
            const string oldId = "item_weapon_axe_iron";
            const string candidateId = "item_weapon_sword_steel";
            try
            {
                LocalizationService.SetLanguage("pt-BR");
                if(!string.IsNullOrEmpty(captures))
                {
                    inv.Clear();
                    foreach(EquipmentSlot socket in Enum.GetValues(typeof(EquipmentSlot)))
                        if(socket!=EquipmentSlot.None)equip.UnequipSlot(socket);
                    var worn=new[]{("item_acc_amulet_anya",EquipmentSlot.Accessory),("item_armor_light_leather",EquipmentSlot.Chest),
                        ("item_weapon_sword_iron",EquipmentSlot.RightHand),("item_acc_ring_thoren",EquipmentSlot.Ring1)};
                    for(int i=0;i<worn.Length;i++)
                    {
                        Assert.That(inv.TryAddItem(worn[i].Item1,1).Success);
                        Assert.That(inv.TryGetSlot(i,out var stack));
                        equip.EquipItem(worn[i].Item2,stack.EffectiveItemInstanceId);
                        Assert.That(inv.MarkSlotEquipped(i,worn[i].Item2));
                    }
                    foreach(var id in new[]{"item_acc_ring_swiftcurrent","item_acc_ring_alihana","item_ammo_arrow_basic",
                        "item_weapon_staff_apprentice","item_weapon_bow_wood","item_weapon_axe_iron"})
                        Assert.That(inv.TryAddItem(id,id=="item_ammo_arrow_basic"?9:1).Success,Is.True,id);
                    var spells=spellbook.CaptureSaveData();
                    foreach(var known in new[]{"arcane_projectile","spell_minor_heal","spell_arcane_barrier"})
                        if(!spells.KnownSpellIds.Contains(known))spells.KnownSpellIds.Add(known);
                    spells.PreparedSpellId="arcane_projectile";spellbook.RestoreFromSaveData(spells);
                    Assert.That(inv.TryGetItemData(meal,out var sunpepper) && sunpepper.DamageOutputBonus>0,Is.True);
                    Assert.That(effects.TryAddEffect(meal,sunpepper.StatusDuration(bootstrap.GameTimeManager.CurrentPhaseDurationSeconds/12f)/2f),Is.True);
                    hero.RestoreState(hero.MaxHP,81,hero.CurrentGold);
                    stamina.Initialize(stamina.MaxStamina,72);
                    var demo=progression.CaptureSaveData();demo.Level=1;demo.TotalXp=0;demo.CurrentXp=27;progression.RestoreFromSaveData(demo);
                    GameEventBus.Publish(new EquipmentPanelOpenedEvent());
                    yield return Capture(captures,"ficha-pt.png");
                    Call(sheet,"OpenCombatStats");yield return Capture(captures,"combate-pt.png");
                    sheet.GetType().GetField("_showCombatStats",Private).SetValue(sheet,false);
#if UNITY_EDITOR
                    using(new PortraitGameView())
                    {
                        yield return Capture(captures,"ficha-pt-retrato.png");
                        Call(sheet,"OpenCombatStats");yield return Capture(captures,"combate-pt-retrato.png");
                        sheet.GetType().GetField("_showCombatStats",Private).SetValue(sheet,false);
                    }
#endif
                    Call(sheet,"OpenEquipmentSelection",hand,false);
                    Call(bag,"FocusComparison",9);
                    bag.GetType().GetField("_characterPage",Private).SetValue(bag,1);
                    yield return Capture(captures,"comparar-hover-pt.png");
#if UNITY_EDITOR
                    using(new PortraitGameView())yield return Capture(captures,"comparar-hover-pt-retrato.png");
#endif
                    Call(bag,"CloseOrBack");
                    Assert.That(inv.TryGetSlot(8,out var woodBow));
                    equip.EquipItem(hand,woodBow.EffectiveItemInstanceId);
                    inv.MarkSlotEquipped(8,hand);
                    LocalizationService.SetLanguage("en");
                    Call(sheet,"SelectSwapChoice",EquipmentSlot.Ring2,4);
                    var ring=State<IReadOnlyList<CharacterSwapStat>>(bag,"_preview").Single(r=>r.Label=="Dodge stamina cost");
                    Assert.That(ring.Before,Is.EqualTo(6f).Within(.001f));
                    Assert.That(ring.After,Is.EqualTo(5.4f).Within(.001f));
                    Assert.That(State<EquipmentSlot>(bag,"_reviewTarget"),Is.EqualTo(EquipmentSlot.Ring2));
                    yield return Capture(captures,"compare-en.png");
#if UNITY_EDITOR
                    using(new PortraitGameView())yield return Capture(captures,"compare-en-portrait.png");
#endif
                    Call(bag,"CancelEquipmentReview");
                    if(State<bool>(bag,"_isOpen"))Call(bag,"CloseOrBack");
                    LocalizationService.SetLanguage("pt-BR");
                    Call(sheet,"Close");
                    effects.TryRemoveEffect(meal);
                    equip.RestoreFromSaveData(originalGear);
                }
                equip.UnequipSlot(hand);
                inv.Clear();
                Assert.That(inv.TryAddItem(oldId, 1).Success, Is.True);
                Assert.That(inv.TryAddItem(candidateId, 1).Success, Is.True);
                Assert.That(inv.TryGetSlot(0, out var old), Is.True);
                Assert.That(inv.TryGetSlot(1, out var next), Is.True);
                equip.EquipItem(hand, old.EffectiveItemInstanceId);
                inv.MarkSlotEquipped(0, hand);
                GameEventBus.Publish(new EquipmentPanelOpenedEvent());
                Assert.That(State<bool>(sheet, "_isOpen"), Is.True);
                Call(sheet, "OpenCombatStats");
                var combat = State<List<(string Label,string Value)>>(sheet, "_combatRows");
                Assert.That(combat.Any(row => row.Label == "Vida"), Is.True);
                Assert.That(combat.Any(row => row.Label == "Resistência ao fogo"), Is.True);
                Assert.That(combat.Any(row => row.Label.Contains("Dano da arma")), Is.True);
                sheet.GetType().GetField("_showCombatStats", Private).SetValue(sheet, false);

                var section = State<object>(sheet, "_mode");
                Call(sheet, "SetSection", Enum.Parse(section.GetType(), "Equipment"));
                sheet.GetType().GetField("_selectedIndex", Private).SetValue(sheet, 1);
                Call(sheet, "ExecuteSelectedAction");
#if UNITY_EDITOR
                if (!string.IsNullOrEmpty(captures))
                {
                    var hover = bag.gameObject.AddComponent<CharacterGameViewPointerProbe>();
                    try
                    {
                        bag.GetType().GetField("_characterScroll",Private).SetValue(bag,new Vector2(0,420));
                        yield return null;
                        yield return new WaitForEndOfFrame();
                        hover.Arm(bag);
                        for (int frame = 0; frame < 60 && !hover.Delivered; frame++) yield return null;
                        Assert.That(hover.Delivered, Is.True, "The Game View must process the pointer event.");
                        Assert.That(State<int>(bag, "_liveIndex"), Is.EqualTo(1), "Moving over the second cell must compare it without clicking.");

                        using (new PortraitGameView())
                        {

                            Assert.That(State<int>(bag, "_liveIndex"), Is.EqualTo(1));
                        }
                    }
                    finally { UnityEngine.Object.Destroy(hover); }
                }
                else
#endif
                    Call(bag, "FocusComparison", 1);
                Assert.That(State<IReadOnlyList<CharacterSwapStat>>(bag, "_liveRows").Count, Is.GreaterThan(0));
                Call(bag, "SelectEquipmentSlot", 1);
                var preview = State<IReadOnlyList<CharacterSwapStat>>(bag, "_preview");
                Assert.That(preview.Any(row => row.After != row.Before), Is.True, "Expected a numerical weapon change");
                Assert.That(equip.GetEquippedItem(hand), Is.EqualTo(old.EffectiveItemInstanceId));
                Call(bag, "CancelEquipmentReview");
                Assert.That(old.IsEquipped, Is.True);
                Assert.That(next.IsEquipped, Is.False);
                Call(bag, "SelectEquipmentSlot", 1);
                inv.TryAddItem("item_material_wood", 1);
                Call(bag, "ConfirmEquipmentReview");
                Assert.That(equip.GetEquippedItem(hand), Is.EqualTo(old.EffectiveItemInstanceId));
                LocalizationService.SetLanguage("en");
                Call(bag, "SelectEquipmentSlot", 1);
                var committedPreview = State<IReadOnlyList<CharacterSwapStat>>(bag, "_preview");
                Call(bag, "ConfirmEquipmentReview");
                Assert.That(equip.GetEquippedItem(hand), Is.EqualTo(next.EffectiveItemInstanceId));
                Assert.That(old.IsEquipped, Is.False);
                Assert.That(next.IsEquipped, Is.True);
                Assert.That(State<bool>(sheet, "_isOpen"), Is.True);
                Call(sheet, "OpenEquipmentSelection", hand, true);
                var removal = State<IReadOnlyList<CharacterSwapStat>>(bag, "_preview");
                Assert.That(removal.Any(row => row.Before != row.After), Is.True);
                foreach (var row in committedPreview.Where(row => row.AfterAvailable))
                {
                    var current = removal.Single(after => after.Label == row.Label);
                    Assert.That(current.BeforeAvailable, Is.True);
                    Assert.That(current.Before, Is.EqualTo(row.After), row.Label);
                }
                if (!string.IsNullOrEmpty(captures)) yield return Capture(captures, "remove-en.png");
                Call(bag, "CancelEquipmentReview");
                Assert.That(next.IsEquipped, Is.True);
                Call(sheet, "OpenEquipmentSelection", hand, true);
                Call(bag, "ConfirmEquipmentReview");
                Assert.That(equip.GetEquippedItem(hand), Is.Null.Or.Empty);
                Assert.That(next.IsEquipped, Is.False);
                Assert.That(inv.GetAmount(candidateId), Is.EqualTo(1));
                Assert.That(State<bool>(sheet, "_isOpen"), Is.True);
                Call(sheet, "Close");
                GameEventBus.Publish(new InventoryPanelOpenedEvent());
                Call(bag, "ActivateBagCell", 0);
                Call(bag, "FocusComparison", 1);
                var hypothetical = State<IReadOnlyList<CharacterSwapStat>>(bag, "_liveRows");
                Assert.That(hypothetical.Any(row => row.BeforeAvailable && row.AfterAvailable && row.Before != row.After), Is.True);
                Assert.That(equip.GetEquippedItem(hand), Is.Null.Or.Empty);
                Call(bag, "FocusComparison", 2);
                Assert.That(State<IReadOnlyList<CharacterSwapStat>>(bag, "_liveRows"), Is.Null);
                Call(bag, "ActivateBagCell", 1);
                Assert.That(State<int>(bag, "_pinIndex"), Is.EqualTo(0));
                Assert.That(State<int>(bag, "_liveIndex"), Is.EqualTo(1));
                Call(bag, "ReviewEquipment", 1, hand);
                Assert.That(State<string>(bag, "_previousInstance"), Is.Null.Or.Empty);
                Call(bag, "CancelEquipmentReview");
                Assert.That(equip.GetEquippedItem(hand), Is.Null.Or.Empty);
            }
            finally
            {
                if (State<bool>(bag, "_isOpen")) Call(bag, "ClosePanel");
                if (State<bool>(sheet, "_isOpen")) Call(sheet, "Close");
                inv.RestoreFromSaveData(originalBag);
                equip.RestoreFromSaveData(originalGear);
                hero.RestoreState(hero.MaxHP,originalHp,hero.CurrentGold);
                stamina.Initialize(stamina.MaxStamina,originalStamina);
                progression.RestoreFromSaveData(originalProgression);
                if(originalSpells!=null)spellbook.RestoreFromSaveData(originalSpells);
                if(effects!=null)
                {
                    if(originalMeal>0)effects.TryAddEffect(meal,originalMeal);
                    else effects.TryRemoveEffect(meal);
                }
                LocalizationService.SetLanguage(language);
            }
        }

        private static IEnumerator Capture(string path, string filename)
        {
            yield return new WaitForSecondsRealtime(.5f);
            yield return new WaitForEndOfFrame();
            var texture = ScreenCapture.CaptureScreenshotAsTexture();
            try
            {
                Directory.CreateDirectory(path);
                File.WriteAllBytes(Path.Combine(path, filename), texture.EncodeToPNG());
            }
            finally { UnityEngine.Object.Destroy(texture); }
        }

#if UNITY_EDITOR
        // The public Screen.SetResolution API affects players. Select an actual fixed-size Game View in Editor.
        internal sealed class PortraitGameView : IDisposable
        {
            private const BindingFlags All = BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Instance;
            private readonly EditorWindow _window;
            private readonly PropertyInfo _selected;
            private readonly int _previous;
            private readonly object _group;
            private readonly int _custom;

            public PortraitGameView(int width=412, int height=840)
            {
                var editor = typeof(EditorWindow).Assembly;
                var viewType = editor.GetType("UnityEditor.GameView", true);
                _window = EditorWindow.GetWindow(viewType);
                _selected = viewType.GetProperty("selectedSizeIndex", All);
                _previous = (int)_selected.GetValue(_window);
                var type = editor.GetType("UnityEditor.GameViewSizes", true);
                var sizes = type.BaseType.GetProperty("instance", BindingFlags.Public | BindingFlags.Static).GetValue(null);
                _group = type.GetMethod("GetGroup", All).Invoke(sizes, new[] { type.GetProperty("currentGroupType", All).GetValue(sizes) });
                var sizeType = editor.GetType("UnityEditor.GameViewSize", true);
                var kind = Enum.Parse(editor.GetType("UnityEditor.GameViewSizeType", true), "FixedResolution");
                var fixedSize = Activator.CreateInstance(sizeType, All, null, new object[] { kind, width, height, "Vaalara validation" }, null);
                _group.GetType().GetMethod("AddCustomSize", All).Invoke(_group, new[] { fixedSize });
                _custom = (int)_group.GetType().GetMethod("GetTotalCount", All).Invoke(_group, null) - 1;
                _selected.SetValue(_window, _custom);
                _window.Repaint();
            }

            public void Dispose()
            {
                _selected.SetValue(_window, _previous);
                _group.GetType().GetMethod("RemoveCustomSize", All).Invoke(_group, new object[] { _custom });
                _window.Repaint();
            }
        }
#endif
    }

#if UNITY_EDITOR
    // The Editor can run hidden with the desktop cursor outside its window. Deliver a MouseMove
    // to the actual IMGUI panel during a Game View event, exercising its matrix, cell hit test
    // and focus routing without warping the user's system cursor.
    [DefaultExecutionOrder(-20000)]
    internal sealed class CharacterGameViewPointerProbe : MonoBehaviour
    {
        private InventoryPanelController _view;
        public bool Delivered { get; private set; }
        public void Arm(InventoryPanelController view) => _view = view;

        private void OnGUI()
        {
            if (_view == null || Event.current.type != EventType.Repaint) return;
            var cell = (Rect)_view.GetType().GetField("_firstCandidateButton", BindingFlags.Instance | BindingFlags.NonPublic).GetValue(_view);
            if (cell.width < 1 || !new Rect(0,0,Screen.width,Screen.height).Contains(cell.center)) return;
            var point = cell.center;
            var previous = Event.current;
            try
            {
                point.x += Time.frameCount % 2;
                Event.current = new Event { type = EventType.MouseMove, mousePosition = point, delta = Vector2.right };
                typeof(InventoryPanelController).GetMethod("OnGUI", BindingFlags.NonPublic | BindingFlags.Instance).Invoke(_view, null);
                Delivered = true;
            }
            finally { Event.current = previous; }
        }
    }
#endif
}
