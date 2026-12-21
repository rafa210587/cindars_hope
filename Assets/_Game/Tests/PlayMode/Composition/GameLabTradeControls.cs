#if UNITY_EDITOR
using System.Collections;
using System.Linq;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Economy;
using CindarsHope.Foundation;
using CindarsHope.Inventory;
using CindarsHope.Player;
using CindarsHope.UI.Shop;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.UI;
using static CindarsHope.Tests.PlayMode.Composition.GameLabPlayerControlsTests;

namespace CindarsHope.Tests.PlayMode.Composition
{
    internal static class GameLabTradeControls
    {
        // Target includes what is already in the bag.
        internal static IEnumerator Buy(string shopId, string itemId, int targetAmount)
        {
            var bag = (InventoryManager)GameBootstrap.Instance.InventoryManager;
            int missing = targetAmount - bag.GetAmount(itemId);
            if (missing <= 0)
            {
                yield return EndConversation();
                yield break;
            }
            yield return Browse();
            yield return Purchase(shopId, itemId, missing);
            yield return Close();
        }

        internal static IEnumerator Browse()
        {
            var game = GameBootstrap.Instance;
            Assert.AreEqual(ModalType.Dialogue, game.ModalManager.CurrentModal);
            const string browsePt = "Consultar o comércio de ";
            const string browseEn = "Browse the shop of ";
            bool browse;
            float until = Time.realtimeSinceStartup + 5;
            do
            {
                yield return null;
                var labels = Resources.FindObjectsOfTypeAll<Button>()
                    .Where(b => b.gameObject.scene.isLoaded && b.isActiveAndEnabled && b.IsInteractable())
                    .SelectMany(b => b.GetComponentsInChildren<Text>()).Select(t => t.text).ToArray();
                browse = labels.Any(s => s.StartsWith(browsePt) || s.StartsWith(browseEn));
                if (browse || labels.Any(s => s.StartsWith("Comprar") || s.StartsWith("Buy"))) break;
            } while (Time.realtimeSinceStartup < until);

            yield return browse ? SelectAction(browsePt, browseEn) : SelectAction("Comprar", "Buy");
            Assert.AreEqual(ModalType.Buy, game.ModalManager.CurrentModal);
        }

        internal static IEnumerator Purchase(string shopId, string itemId, int missing)
        {
            var game = GameBootstrap.Instance;
            var bag = (InventoryManager)game.InventoryManager;
            var player = (PlayerManager)game.PlayerManager;
            int before = bag.GetAmount(itemId);
            Assert.IsTrue(ShopManager.Instance.TryGetSession(shopId, out var session), shopId);
            var panel = Resources.FindObjectsOfTypeAll<BuyPanel>()
                .Single(p => p.gameObject.scene.isLoaded && p.isActiveAndEnabled);
            var offer = panel.GetComponentsInChildren<BuyPanelItem>().SingleOrDefault(row => row.ItemId == itemId);
            var entry = session.ShopData.GetEntry(itemId);
            Assert.IsNotNull(entry, shopId);
            int lots = Mathf.CeilToInt((float)missing / entry.LotSize);
            Assert.IsTrue(bag.TryGetItemData(itemId, out var data));
            int price = ShopManager.CalculateBuyPrice(data, entry, session.ShopData);
            int stock = session.GetItemStock(itemId);
            int gold = player.CurrentGold;
            Debug.Log($"GameLab controls=quote shop={shopId} item={itemId} missing={missing} stock={stock} gold={gold} unit={price} lotSize={entry.LotSize}");
            if (entry.IsFiniteStock && stock < lots)
            {
                Assert.IsTrue(session.ShopData.DailyRestock, "Loja sem reposição diária");
                lots = Mathf.Max(0, stock);
                if (lots == 0) yield break;
            }
            if (entry.ArmoryOffer)
            {
                Assert.AreEqual(1, lots);
                for (int i = 0; !offer && i < session.ShopData.Items.Length; i++)
                {
                    var next = panel.GetComponentsInChildren<Button>().SingleOrDefault(b => b.name == "ArmoryPage");
                    if (!next) break;
                    Click(next);
                    yield return null;
                    offer = panel.GetComponentsInChildren<BuyPanelItem>().SingleOrDefault(row => row.ItemId == itemId);
                }
            }
            Assert.IsNotNull(offer, $"Oferta ausente em {shopId} para {itemId}");
            Assert.GreaterOrEqual(gold, price * lots, "Ouro insuficiente");

            Click(offer.GetComponent<Button>());
            yield return null;
            var quantity = panel.GetComponentsInChildren<InputField>(true).Single(f => f.name == "OrderQuantity");
            var buttons = panel.GetComponentsInChildren<Button>();
            var purchase = buttons.Single(b => b.name == "PurchaseOffer");
            for (int i = 1; i <= lots; i++)
            {
                Assert.AreEqual("1", quantity.text);
                Click(purchase);
                yield return null;
                Assert.AreEqual(before + i * entry.LotSize, bag.GetAmount(itemId), itemId);
                Assert.AreEqual(gold - price * i, player.CurrentGold, "Saldo após compra");
                if (entry.IsFiniteStock) Assert.AreEqual(stock - i, session.GetItemStock(itemId), "Estoque após compra");
            }
            Debug.Log($"GameLab controls=buy shop={shopId} item={itemId} bought={lots * entry.LotSize} bag={bag.GetAmount(itemId)} gold={player.CurrentGold}");
        }

        internal static IEnumerator Close()
        {
            var panel = Resources.FindObjectsOfTypeAll<BuyPanel>()
                .Single(p => p.gameObject.scene.isLoaded && p.isActiveAndEnabled);
            Click(panel.GetComponentsInChildren<Button>().Single(b => b.name == "CloseDialog"));
            yield return null;
            yield return EndConversation();
        }

        static void Click(Button button)
        {
            Assert.IsTrue(button.isActiveAndEnabled && button.IsInteractable(), button.name);
            button.onClick.Invoke();
        }
    }
}
#endif
