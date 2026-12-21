using System.Linq;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Events;
using CindarsHope.Foundation;
using CindarsHope.Localization;
using CindarsHope.Player.Death;
using CindarsHope.UI.Runtime.Screens;
using CindarsHope.World;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace CindarsHope.UI.Death
{
    [DisallowMultipleComponent]
    public sealed class CorpseRecoveryUIController : MonoBehaviour, ICorpseRecoveryPresenter
    {
        private GameObject _marker;
        private Corpse _preview;
        private bool _takingNote;
        private int _floor;
        private Vector2 _scroll;
        private IModalRuntime _modal;
        private CorpseRecoveryManager Recovery => GameBootstrap.Instance?.CorpseRecoveryManager as CorpseRecoveryManager;
        private static string T(string pt, string en) => LocalizationService.Text(pt, en);

        private void OnEnable()
        {
            GameEventBus.Subscribe<CaveLevelEnteredEvent>(OnFloor);
            GameEventBus.Subscribe<CorpseCreatedEvent>(OnCreated);
            GameEventBus.Subscribe<ModalCloseRequestedEvent>(OnCloseRequested);
            SceneManager.sceneLoaded += OnSceneLoaded;
        }

        private void OnDisable()
        {
            GameEventBus.Unsubscribe<CaveLevelEnteredEvent>(OnFloor);
            GameEventBus.Unsubscribe<CorpseCreatedEvent>(OnCreated);
            GameEventBus.Unsubscribe<ModalCloseRequestedEvent>(OnCloseRequested);
            SceneManager.sceneLoaded -= OnSceneLoaded;
            Close();
            RemoveMarker();
        }

        private void OnCloseRequested(ModalCloseRequestedEvent evt)
        {
            if (!_takingNote && evt.Targets(ModalType.CorpseRecovery)) Close();
        }

        private void OnSceneLoaded(Scene scene, LoadSceneMode mode)
        {
            if (mode != LoadSceneMode.Single) return;
            Close();
            _floor = 0;
            RemoveMarker();
        }

        private void OnFloor(CaveLevelEnteredEvent evt)
        {
            _floor = evt.CaveLevel;
            RefreshMarker();
        }

        private void OnCreated(CorpseCreatedEvent evt) => RefreshMarker();

        private void RemoveMarker()
        {
            if (_marker != null) Destroy(_marker);
            _marker = null;
        }

        private void RefreshMarker()
        {
            RemoveMarker();
            var corpse = Recovery?.ActiveCorpse;
            if (corpse == null || !Recovery.HasActiveCorpse || corpse.CaveLevel != _floor ||
                SceneManager.GetActiveScene().name != SceneNames.CaveRuntime) return;
            _marker = new GameObject("Recovery · " + corpse.CorpseId);
            _marker.transform.position = corpse.Position;
            var art = _marker.AddComponent<SpriteRenderer>();
            art.sprite = Resources.Load<Sprite>("VaalaraRecoveryChest");
            art.sortingLayerName = WorldSortingLayers.World;
            if (art.sprite != null)
                _marker.transform.localScale = Vector3.one * (1.15f / art.sprite.bounds.size.y);
            var trigger = _marker.AddComponent<BoxCollider2D>();
            trigger.size = Vector2.one * (1.4f / _marker.transform.localScale.x);
            trigger.isTrigger = true;
            var interactable = _marker.AddComponent<CorpseInteractable>();
            interactable.Initialize(corpse, Recovery);
            interactable.BindPresenter(this);
        }

        public void OpenRecoveryModal(Corpse corpse)
        {
            var modal = GameBootstrap.Instance?.ModalManager;
            if (_preview != null || corpse == null || Recovery?.ActiveCorpse != corpse ||
                !Recovery.HasActiveCorpse || modal == null || !modal.PushModal(ModalType.CorpseRecovery)) return;
            _preview = corpse;
            _modal = modal;
            _scroll = Vector2.zero;
        }

        private void Close()
        {
            if (_preview == null) return;
            _preview = null;
            _takingNote = false;
            _modal?.TryPopIfCurrent(ModalType.CorpseRecovery);
            _modal = null;
        }

        private void Update()
        {
            if (_preview == null || _takingNote || _modal?.CurrentModal != ModalType.CorpseRecovery) return;
            var keys = Player.PlayerController.ActiveInstance?.KeyReader ?? Player.InputRouting.UnityLegacyPlayerKeyReader.Instance;
            if (keys.GetKeyDown(KeyCode.Return) || keys.GetKeyDown(KeyCode.KeypadEnter)) ConfirmRecovery();
        }

        private void OnGUI()
        {
            if (_preview == null || _takingNote || _modal?.CurrentModal != ModalType.CorpseRecovery) return;
            FieldDialog.Draw(T("Recuperação", "Recovery"), T("CAVERNA", "CAVE"),
                386, ref _scroll, Contents, Close, true);
        }

        private void Contents()
        {
            var corpse = _preview;
            var stacks = corpse.InventoryItems.Concat(corpse.EquipmentItems).Where(i => i.Amount > 0).ToList();
            FieldDialog.Note(T("Andar ", "Floor ") + corpse.CaveLevel + " · " + corpse.GoldAmount +
                T(" moedas deixadas", " coins left behind"));
            GUILayout.Space(6);
            if (stacks.Count > 0)
                FieldDialog.Note(T("Na bolsa · ", "In the bag · ") + string.Join(", ", stacks.Select(i =>
                    i.Amount + " × " + (InventoryItemPresentation.TryName(i.ItemId, LocalizationService.IsEnglish, out var label) ? label : LocalizationService.Display(i.ItemId)))));
            int fee=CindarsHope.Fonte.FonteRuntimeService.Instance?.RecoveryFee(corpse)??50;
            FieldDialog.Note(T($"Volte ao andar {corpse.CaveLevel} para recolher os pertences ou peça a Anya na Fonte por {fee} moedas. O ouro do corpo pode cobrir a taxa.",
                $"Return to floor {corpse.CaveLevel} to retrieve your belongings, or ask Anya at the Fountain for {fee} coins. The gold on the body can cover the fee."));
            GUILayout.Space(6);
            FieldDialog.Note(T("Uma nova derrota substitui estes pertences pelos da próxima queda.",
                "Your next defeat will replace these belongings with the ones you drop then."));
            GUILayout.Space(9);
            if (FieldDialog.ActionRow(T("Recolher pertences [Enter]", "Recover belongings [Enter]")+"\n"+
                T("Corpo no andar ", "Body on floor ")+corpse.CaveLevel))
                ConfirmRecovery();
            GUILayout.Space(8);
            if (_preview!=null && FieldDialog.ActionRow(T("Anotar esta situação", "Note this situation")))
                _takingNote = VaalaraFieldNotes.OpenRecoveryNote(() => _takingNote = false);
        }

        private void ConfirmRecovery()
        {
            if (_preview == null || _takingNote || _modal?.CurrentModal != ModalType.CorpseRecovery) return;
            if (Recovery?.ActiveCorpse == _preview && Recovery.HasActiveCorpse) Recovery.RecoverCorpse();
            Close();
        }
    }
}
