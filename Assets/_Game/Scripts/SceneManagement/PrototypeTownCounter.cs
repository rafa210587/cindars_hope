using CindarsHope.Core;
using CindarsHope.Interaction;
using CindarsHope.Localization;
using UnityEngine;

namespace CindarsHope.SceneManagement
{
    public readonly struct TownCounterUsedEvent
    {
        public readonly string NpcId;
        public TownCounterUsedEvent(string npcId) { NpcId=npcId; }
    }

    public sealed class PrototypeTownCounter : MonoBehaviour,IInteractable
    {
        [SerializeField] private string _npc;
        public string MerchantId => _npc;
        public void Configure(string npc) => _npc=npc;
        public string InteractionPrompt => LocalizationService.Text("Balcão · ","Counter · ")+
            System.Globalization.CultureInfo.InvariantCulture.TextInfo.ToTitleCase(_npc.Substring(4));
        public bool CanInteract(GameObject player) => player!=null;
        public void Interact(GameObject player) => GameEventBus.Publish(new TownCounterUsedEvent(_npc));
    }
}
