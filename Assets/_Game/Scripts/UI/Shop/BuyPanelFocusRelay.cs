using UnityEngine;
using UnityEngine.EventSystems;

namespace CindarsHope.UI.Shop
{
    // Keyboard focus on a row's quantity or purchase button previews the same offer as its name.
    public sealed class BuyPanelFocusRelay : MonoBehaviour, ISelectHandler
    {
        public void OnSelect(BaseEventData eventData) => GetComponentInParent<BuyPanelItem>()?.Focus();
    }
}
