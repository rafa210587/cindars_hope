using System;
using CindarsHope.Cave.Runtime;
using CindarsHope.Foundation;
using UnityEngine;

namespace CindarsHope.Save
{
    [Serializable]
    public sealed class MapWaypointSaveData
    {
        public string SceneName;
        public float X;
        public float Y;
        public int CaveFloor;
        public string CaveRunSeed;

        internal MapWaypointSaveData Copy() => (MapWaypointSaveData)MemberwiseClone();
    }

    public static class VaalaraMapWaypoint
    {
        private static MapWaypointSaveData _current;

        public static MapWaypointSaveData Current
        {
            get
            {
                if (_current?.SceneName == SceneNames.CaveRuntime && CaveRunManager.Instance != null &&
                    !string.IsNullOrEmpty(CaveRunManager.Instance.CaveRunSeed) &&
                    _current.CaveRunSeed != CaveRunManager.Instance.CaveRunSeed) return null;
                return _current?.Copy();
            }
        }

        public static bool Set(string sceneName, Vector2 worldPosition, int caveFloor = 0)
        {
            var seed = sceneName == SceneNames.CaveRuntime ? CaveRunManager.Instance?.CaveRunSeed : null;
            var destination = new MapWaypointSaveData { SceneName = sceneName, X = worldPosition.x,
                Y = worldPosition.y, CaveFloor = caveFloor, CaveRunSeed = seed };
            if (!IsValid(destination)) return false;
            _current = destination;
            return true;
        }

        public static void Clear() => _current = null;

        public static void Restore(MapWaypointSaveData saved) => _current = IsValid(saved) ? saved.Copy() : null;

        private static bool IsValid(MapWaypointSaveData saved) => saved != null &&
            !string.IsNullOrWhiteSpace(saved.SceneName) && float.IsFinite(saved.X) && float.IsFinite(saved.Y) &&
            (saved.SceneName != SceneNames.CaveRuntime || (saved.CaveFloor > 0 && !string.IsNullOrEmpty(saved.CaveRunSeed)));
    }
}
