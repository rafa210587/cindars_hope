namespace CindarsHope.Core.Events
{
    public readonly struct NpcInteractionStartedEvent
    {
        public readonly string NpcId;

        public readonly int CaveDepth;

        public NpcInteractionStartedEvent(string npcId) : this(npcId, 0) { }

        public NpcInteractionStartedEvent(string npcId, int caveDepth)
        {
            NpcId = npcId;
            CaveDepth = caveDepth;
        }
    }

    public readonly struct NpcInteractionEndedEvent
    {
        public readonly string NpcId;

        public NpcInteractionEndedEvent(string npcId)
        {
            NpcId = npcId;
        }
    }
}
