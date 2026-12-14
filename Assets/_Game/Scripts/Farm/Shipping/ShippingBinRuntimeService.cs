using System.Collections.Generic;
using CindarsHope.Core;
using CindarsHope.Core.Events;
using CindarsHope.Economy;
using CindarsHope.Inventory;
using UnityEngine;

namespace CindarsHope.Farm.Shipping
{
    public readonly struct ShippingManifestPreview
    {
        internal ShippingManifestPreview(ShippingBinRuntimeService bin, InventoryManager inventory,
            string itemId, int quantity, int eligibleQuantity, int addedGold, int totalGold)
        {
            Bin = bin;
            Inventory = inventory;
            Revision = inventory.Revision;
            ItemId = itemId;
            Quantity = quantity;
            EligibleQuantity = eligibleQuantity;
            RemainingQuantity = inventory.GetAmount(itemId) - quantity;
            AddedGold = addedGold;
            TotalGold = totalGold;
            PaymentDay = bin.CurrentDay + 1;
        }

        internal ShippingBinRuntimeService Bin { get; }
        internal InventoryManager Inventory { get; }
        internal long Revision { get; }
        public string ItemId { get; }
        public int Quantity { get; }
        public int EligibleQuantity { get; }
        public int RemainingQuantity { get; }
        public int AddedGold { get; }
        public int TotalGold { get; }
        public int PaymentDay { get; }
    }

    /// <summary>
    /// fable_54 — host runtime (padrao F15 / runtime-bootstrap) que da VIDA ao modulo orfao
    /// FarmShippingService. Dono da lista de envios pendentes. No DayStartedEvent processa o batch da
    /// manha (ProcessDayBatch idempotente, cotação via ShippingPriceResolver), credita o ouro UMA
    /// vez via PlayerManager (ref de bootstrap) e publica EconomyTransactionCompletedEvent (feedback
    /// existente via ShippingSummaryService) + ShippingBatchProcessedEvent (resumo p/ HUD).
    ///
    /// NUNCA reescreve FarmShippingService/ShippingPriceResolver — apenas hospeda e liga.
    /// Comunicacao de gameplay via GameEventBus; PlayerManager/InventoryManager sao refs de wiring
    /// (excecao de bootstrap permitida por event_rules), nunca FindObjectOfType de gameplay.
    /// </summary>
    [DisallowMultipleComponent]
    public sealed class ShippingBinRuntimeService : MonoBehaviour
    {
        public const string DefaultSellPointId = "farm_shipping_bin_01";

        private static ShippingBinRuntimeService _instance;
        public static ShippingBinRuntimeService Instance => _instance;

        private readonly List<PendingShippingEntry> _pendingEntries = new List<PendingShippingEntry>();
        private FarmShippingService _service;
        private int _currentDay = 1;

        public int CurrentDay => _currentDay;

        private void Awake()
        {
            if (_instance != null && _instance != this)
            {
                Destroy(gameObject);
                return;
            }

            _instance = this;
            if (transform.parent == null)
                DontDestroyOnLoad(gameObject);
            BuildService();
        }

        private void OnEnable()
        {
            GameEventBus.Subscribe<DayStartedEvent>(OnDayStarted);
        }

        private void OnDisable()
        {
            GameEventBus.Unsubscribe<DayStartedEvent>(OnDayStarted);
        }

        private void OnDestroy()
        {
            if (_instance == this)
            {
                _instance = null;
            }
        }

        private void BuildService()
        {
            // Sellability: protege itens de quest/key. SellableItemPolicy ja decide o resto na venda
            // imediata; aqui o servico orfao recusa quest/key por contrato. Sem itens proibidos
            // hardcoded alem do que o policy/sellability cobre — listas vazias = comportamento padrao.
            var sellability = new ItemSellabilityProvider();
            _service = new FarmShippingService(_pendingEntries, new ShippingPriceResolver(), sellability);
        }

        public void SetDay(int dayNumber)
        {
            _currentDay = Mathf.Max(1, dayNumber);
        }

        /// <summary>
        /// Deposita um item para envio. Recusa de sellability NAO remove do inventario (o chamador
        /// — o interactable — so remove apos Success). Retorna o resultado do servico orfao.
        /// </summary>
        public DepositResult Deposit(string itemId, int quantity, int qualityTier, float baseValue)
        {
            if (_service == null) BuildService();
            return _service.Deposit(DefaultSellPointId, itemId, quantity, qualityTier, baseValue, _currentDay);
        }

        public DepositResult DepositFromInventory(InventoryManager inventory, string itemId,
            int quantity, int qualityTier, float baseValue)
        {
            if (inventory == null || quantity <= 0 || !inventory.TryPrepareRemoval(itemId,
                    quantity, out var selection)) return DepositResult.Fail("InventoryUnavailable");
            return DepositSelection(inventory, selection, qualityTier, baseValue);
        }

        public bool TryReturnOne(InventoryManager inventory,string shippingEntryId)
        {
            var entry=_pendingEntries.Find(e=>e!=null && e.IsPending && e.ShippingEntryId==shippingEntryId);
            if(entry==null || inventory==null || !ItemOriginLot.IsValid(entry.OriginLots,entry.Quantity))return false;
            var before=entry.OriginLots;
            var remaining=ItemOriginLot.CopyLots(before);
            var restored=remaining[0].Copy(1);
            if(--remaining[0].Quantity==0)remaining.RemoveAt(0);
            int quote=0;
            if(_service==null)BuildService();
            if(remaining.Count>0 && !_service.TryQuote(entry.ItemId,entry.BaseValueSnapshot,entry.QualityTier,remaining,out quote))return false;
            var bag=(CindarsHope.Foundation.IOriginInventoryRuntime)inventory;
            if(!bag.TryStageOriginAddition(entry.ItemId,entry.ItemInstanceId,1,new[]{restored.ToSaveData()},out var addition))return false;
            float oldPrice=entry.PricePreview;
            entry.OriginLots=remaining;entry.PricePreview=quote;entry.Quantity--;
            if(entry.Quantity==0)entry.State=ShippingEntryState.Cancelled;
            if(bag.TryCommitOriginAddition(addition))return true;
            entry.OriginLots=before;entry.PricePreview=oldPrice;entry.Quantity++;entry.State=ShippingEntryState.Pending;
            bag.TryRollbackOriginAddition(addition);
            return false;
        }

        public bool TryGetTomorrowTotal(out int totalGold)
        {
            var batch = TomorrowBatch();
            totalGold = batch?.TotalGoldChecked ?? 0;
            return batch != null && batch.State == ShippingBatchState.Pending;
        }

        private ShippingBatch TomorrowBatch()
        {
            if (_currentDay == int.MaxValue) return null;
            if (_service == null) BuildService();
            // Building the batch reads the same pending entries and prices as the morning payment.
            return _service.ProcessDayBatch(_currentDay + 1);
        }

        public bool TryPreviewFromInventory(InventoryManager inventory, string itemId, int quantity,
            out ShippingManifestPreview preview)
        {
            return TryPrepareManifest(inventory, itemId, quantity, out preview, out _, out _);
        }

        private bool TryPrepareManifest(InventoryManager inventory, string itemId, int quantity,
            out ShippingManifestPreview preview, out InventoryLotSelection selection, out float baseValue)
        {
            preview = default;
            selection = null;
            baseValue = 0f;
            if (inventory == null || quantity <= 0 || !inventory.TryGetItemData(itemId, out var item)
                || !SellableItemPolicy.IsSellableItem(item)
                || !inventory.TryPrepareRemoval(itemId, quantity, out selection))
                return false;

            var batch = TomorrowBatch();
            baseValue = item.BaseValue;
            if (batch == null || batch.State != ShippingBatchState.Pending
                || quantity > int.MaxValue - batch.ItemCount
                || !_service.TryQuote(itemId, baseValue, 0, selection.CopyLots(), out var addedGold)
                || addedGold > int.MaxValue - batch.TotalGoldChecked)
                return false;

            preview = new ShippingManifestPreview(this, inventory, itemId, quantity,
                inventory.GetEligibleAmount(itemId), addedGold, batch.TotalGoldChecked + addedGold);
            return true;
        }

        public DepositResult ConfirmPreview(InventoryManager inventory, in ShippingManifestPreview preview)
        {
            if (inventory == null || preview.Bin != this || preview.Inventory != inventory
                || preview.Revision != inventory.Revision
                || !TryPrepareManifest(inventory, preview.ItemId, preview.Quantity,
                    out var current, out var selection, out var baseValue)
                || current.PaymentDay != preview.PaymentDay || current.AddedGold != preview.AddedGold
                || current.TotalGold != preview.TotalGold || current.RemainingQuantity != preview.RemainingQuantity)
                return DepositResult.Fail("ManifestChanged");

            return DepositSelection(inventory, selection, 0, baseValue);
        }

        private DepositResult DepositSelection(InventoryManager inventory, InventoryLotSelection selection,
            int qualityTier, float baseValue)
        {
            if (_service == null) BuildService();
            var result = _service.Deposit(DefaultSellPointId, selection.ItemId, selection.Quantity, qualityTier,
                baseValue, _currentDay, selection.CopyLots());
            if (!result.Success) return result;
            if (!inventory.TryCommitRemoval(selection, false))
            {
                if (!_service.CancelDeposit(result.CreatedEntry))
                    throw new System.InvalidOperationException("Shipping deposit rollback failed.");
                return DepositResult.Fail("InventoryChanged");
            }
            inventory.PublishCommittedInventoryChange(selection.ItemId, -selection.Quantity);
            return result;
        }

        private void OnDayStarted(DayStartedEvent evt)
        {
            SetDay(evt.DayNumber);
            ProcessOvernight(evt.DayNumber);
        }

        /// <summary>
        /// Processa o batch do dia: idempotente (entradas ja processadas sao ignoradas pelo servico),
        /// credito unico via PlayerManager, eventos de feedback/resumo. Seguro de chamar 2x no mesmo
        /// dia (segundo batch vem vazio) e apos reload (estado persistido).
        /// </summary>
        public void ProcessOvernight(int dayNumber)
        {
            var bootstrap = Core.Bootstrap.GameBootstrap.Instance;
            var playerManager = bootstrap != null ? bootstrap.PlayerManager as CindarsHope.Player.PlayerManager : null;
            ProcessOvernight(dayNumber, playerManager);
        }

        // Explicit wallet seam keeps the payment transaction independently testable.
        public void ProcessOvernight(int dayNumber, CindarsHope.Player.PlayerManager playerManager)
        {
            if (_service == null) BuildService();

            var batch = _service.ProcessDayBatch(dayNumber);
            if (batch == null || batch.State != ShippingBatchState.Pending
                || batch.Entries.Count == 0)
            {
                return;
            }

            var totalGold = batch.TotalGoldChecked;
            var itemCount = batch.ItemCount;

            if (playerManager == null || !playerManager.CanCreditGoldChecked(totalGold)
                || !playerManager.TryStageGoldMutation(totalGold, out var walletToken))
            {
                return;
            }

            var committed = false;
            var entriesMarked = false;
            try
            {
                if (!_service.TryCommitBatch(batch)) return;
                entriesMarked = true;
                // GoldChanged subscribers now observe both the wallet and shipping as committed.
                if (!playerManager.TryCommitGoldMutation(walletToken)) return;
                committed = true;
            }
            finally
            {
                if (!committed)
                {
                    var entriesRestored = !entriesMarked || _service.TryRollbackBatch(batch);
                    var walletRestored = playerManager.TryRollbackGoldMutation(walletToken);
                    if (!entriesRestored || !walletRestored)
                        throw new System.InvalidOperationException("Shipping payment rollback failed.");
                }
            }

            // Feedback existente: ShippingSummaryService escuta EconomyTransactionCompletedEvent.
            // TransactionType "shipping" => FarmDailyGoalService tambem conta a venda overnight.
            GameEventBus.Publish(new EconomyTransactionCompletedEvent(
                true, "shipping", string.Empty, itemCount, totalGold,
                $"Envio processado: {itemCount} itens por {totalGold}g."));

            GameEventBus.Publish(new ShippingBatchProcessedEvent(dayNumber, totalGold, itemCount, batch.Entries.Count));

            Debug.Log($"[ShippingBinRuntimeService] Batch dia {dayNumber}: {itemCount} itens, +{totalGold}g.", this);
        }

        // ─── Save (campo aditivo na secao farm; dono desta lista) ───

        public PendingShippingSaveData CaptureSaveData()
        {
            var data = new PendingShippingSaveData();
            foreach (var entry in _pendingEntries)
            {
                if (entry == null) continue;
                data.Entries.Add(new PendingShippingEntrySaveData
                {
                    EntryId = entry.ShippingEntryId,
                    SellPointId = entry.SellPointId,
                    ItemId = entry.ItemId,
                    Quantity = entry.Quantity,
                    QualityTier = entry.QualityTier,
                    BaseValueSnapshot = entry.BaseValueSnapshot,
                    DepositedDay = entry.DepositedDay,
                    ProcessOnDay = entry.ProcessOnDay,
                    State = (int)entry.State,
                    ItemInstanceId = entry.ItemInstanceId,
                    ProcessedPaymentId = entry.ProcessedPaymentId,
                    OriginSchemaVersion = 1,
                    OriginLots = entry.OriginLots.ConvertAll(lot => lot.ToSaveData())
                });
            }
            return data;
        }

        /// <summary>
        /// Restaura a batch pendente. saveData nulo/ausente (legado) => lista vazia, sem erro.
        /// Idempotente: limpa antes de repovoar (nao duplica entradas apos load).
        /// </summary>
        public void RestoreFromSaveData(PendingShippingSaveData saveData)
        {
            if (saveData == null || saveData.Entries == null)
            {
                _pendingEntries.Clear();
                BuildService();
                return;
            }

            var restored = new List<PendingShippingEntry>();
            var seenIds = new HashSet<string>(System.StringComparer.Ordinal);
            foreach (var saved in saveData.Entries)
            {
                if (saved == null || string.IsNullOrWhiteSpace(saved.ItemId)
                    || saved.Quantity <= 0 || string.IsNullOrWhiteSpace(saved.EntryId)
                    || !seenIds.Add(saved.EntryId))
                    throw new System.InvalidOperationException("Invalid shipping entry in save.");
                var bootstrap = Core.Bootstrap.GameBootstrap.Instance;
                var inventory = bootstrap != null ? bootstrap.InventoryManager as InventoryManager : null;
                if (inventory != null && !inventory.TryGetItemData(saved.ItemId, out _))
                    throw new System.InvalidOperationException("Unknown shipping item ID in save.");
                var lots = saved.OriginSchemaVersion == 1
                    ? ItemOriginLot.FromSaveData(saved.OriginLots, saved.Quantity)
                    : ItemOriginLot.Invalid(saved.Quantity);
                var validLots = new List<ItemOriginLot>();
                var invalidQuantity = 0;
                foreach (var lot in lots)
                {
                    if (lot.Kind == ItemOriginKind.Invalid) invalidQuantity += lot.Quantity;
                    else validLots.Add(lot.Copy(lot.Quantity));
                }
                var pendingWithValidUnits = saved.State == (int)ShippingEntryState.Pending
                    && validLots.Count > 0;
                var entry = new PendingShippingEntry
                {
                    ShippingEntryId = saved.EntryId,
                    SellPointId = string.IsNullOrEmpty(saved.SellPointId) ? DefaultSellPointId : saved.SellPointId,
                    ItemId = saved.ItemId,
                    Quantity = pendingWithValidUnits ? saved.Quantity - invalidQuantity : saved.Quantity,
                    QualityTier = saved.QualityTier,
                    BaseValueSnapshot = saved.BaseValueSnapshot,
                    DepositedDay = saved.DepositedDay,
                    ProcessOnDay = saved.ProcessOnDay,
                    State = invalidQuantity > 0 && !pendingWithValidUnits
                        && saved.State == (int)ShippingEntryState.Pending
                        ? ShippingEntryState.Invalid
                        : System.Enum.IsDefined(typeof(ShippingEntryState), saved.State)
                        ? (ShippingEntryState)saved.State : ShippingEntryState.Invalid,
                    ItemInstanceId = saved.ItemInstanceId,
                    ProcessedPaymentId = saved.ProcessedPaymentId,
                    OriginLots = pendingWithValidUnits ? validLots : lots
                };
                restored.Add(entry);
                if (pendingWithValidUnits && invalidQuantity > 0)
                {
                    var retainedId = saved.EntryId + "_invalid";
                    if (!seenIds.Add(retainedId))
                        throw new System.InvalidOperationException("Duplicate shipping entry ID in save.");
                    restored.Add(new PendingShippingEntry
                    {
                        ShippingEntryId = retainedId,
                        SellPointId = entry.SellPointId,
                        ItemId = entry.ItemId,
                        ItemInstanceId = entry.ItemInstanceId,
                        Quantity = invalidQuantity,
                        QualityTier = entry.QualityTier,
                        BaseValueSnapshot = entry.BaseValueSnapshot,
                        DepositedDay = entry.DepositedDay,
                        ProcessOnDay = entry.ProcessOnDay,
                        State = ShippingEntryState.Invalid,
                        OriginLots = ItemOriginLot.Invalid(invalidQuantity)
                    });
                }
            }

            _pendingEntries.Clear();
            _pendingEntries.AddRange(restored);
            BuildService();

            Debug.Log($"[ShippingBinRuntimeService] Restaurado batch pendente: {_pendingEntries.Count} entradas.", this);
        }

        // Para testes/diagnostico (sem expor mutacao externa do estado).
        public IReadOnlyList<PendingShippingEntry> PendingEntries => _pendingEntries;
    }

    /// <summary>
    /// Garante ShippingBinRuntimeService em runtime (mesmo padrao do FarmDailyGoalRuntimeBootstrap /
    /// WorldWeatherRuntimeBootstrap). FindAnyObjectByType e permitido aqui: wiring de bootstrap, nao
    /// comunicacao de gameplay.
    /// </summary>
    public static class ShippingBinRuntimeBootstrap
    {
        public static ShippingBinRuntimeService Install(Transform owner)
        {
            var existing = Object.FindAnyObjectByType<ShippingBinRuntimeService>();
            if (existing != null)
            {
                return existing;
            }

            var go = new GameObject("ShippingBinRuntimeService");
            if (owner != null) go.transform.SetParent(owner, false);
            else Object.DontDestroyOnLoad(go);
            var service = go.AddComponent<ShippingBinRuntimeService>();
            Debug.Log("[ShippingBinRuntimeBootstrap] ShippingBinRuntimeService instanciado via bootstrap.");
            return service;
        }
    }
}
