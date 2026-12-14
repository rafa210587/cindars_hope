using UnityEngine;

namespace CindarsHope.Gameplay.Input
{
    // Set by the touch deck before gameplay Update. Edges expire within the same frame.
    internal static class TouchGameplayInput
    {
        internal enum Command { Interact, Attack, Magic, Dash }

        private static int _queuedDeckPresses;
        internal static void QueueDeckPress(Command command) => _queuedDeckPresses |= 1<<(int)command;
        internal static void FlushDeckPresses()
        {
            for(int i=0;i<PressFrames.Length;i++)
                if((_queuedDeckPresses&(1<<i))!=0)Press((Command)i);
            _queuedDeckPresses=0;
        }

        private static readonly int[] PressFrames = {-1, -1, -1, -1};
        internal static Vector2 Direction { get; set; }
        internal static bool GuardHeld { get; set; }
        internal static void Press(Command command) => PressFrames[(int)command] = Time.frameCount;
        internal static bool Pressed(Command command) => PressFrames[(int)command] == Time.frameCount;

        internal static void Clear()
        {
            _queuedDeckPresses=0;
            Direction = Vector2.zero;
            GuardHeld = false;
            for (int i = 0; i < PressFrames.Length; i++) PressFrames[i] = -1;
        }
    }
}
