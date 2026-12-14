using CindarsHope.Cave.Runtime;
using CindarsHope.Foundation;
using CindarsHope.SceneManagement;
using CindarsHope.UI.Map;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace CindarsHope.UI.Runtime
{
    internal sealed class VaalaraMapChart
    {
        internal string SceneId { get; private set; }
        internal int Floor { get; private set; }
        internal Rect Bounds { get; private set; }
        internal Texture Artwork { get; private set; }

        internal void Capture(Scene scene, Vector2 player)
        {
            Release();
            SceneId = scene.name;
            Floor = 0;
            Bounds = VaalaraMapProjection.BoundsFor(SceneId);
            if (SceneId == SceneNames.CaveRuntime)
            {
                var run = CaveRunManager.Instance;
                Floor = run != null ? run.CurrentCaveLevel : 0;
                if (run != null && run.State.VisitedLevelSnapshots.TryGetValue(Floor, out var snapshot))
                    ReadCave(snapshot, player);
                else Bounds = Nearby(player);
                return;
            }
            if (SceneId == SceneNames.Town)
            {
                foreach (var root in scene.GetRootGameObjects())
                {
                    var visit = root.GetComponentInChildren<TownInteriorVisitController>();
                    if (visit == null) continue;
                    var location = visit.CaptureCommitted();
                    if (!location.IsInside || !visit.TryGetPresentedInterior(location.HouseId, out var interior)) continue;
                    SceneId += "/" + location.HouseId;
                    Bounds = new Rect(interior.WorldBounds.min, interior.WorldBounds.size);
                    break;
                }
            }
            if (SceneId == SceneNames.HomeInterior || SceneId == SceneNames.CaveEntrance || Bounds.width < 1)
                Bounds = Nearby(player);
            var camera = UnityEngine.Camera.main;
            if (camera == null) return;
            var cameraObject = new GameObject("MapOverviewCamera");
            cameraObject.hideFlags = HideFlags.HideAndDontSave;
            var overview = cameraObject.AddComponent<UnityEngine.Camera>();
            var texture = new RenderTexture(1024, Mathf.Clamp(Mathf.RoundToInt(1024*Bounds.height/Bounds.width),64,2048),16);
            texture.name = "Vaalara map overview";
            texture.filterMode = FilterMode.Point;
            texture.Create();
            try
            {
                overview.CopyFrom(camera);
                overview.enabled = false;
                overview.targetTexture = texture;
                overview.clearFlags = CameraClearFlags.SolidColor;
                overview.backgroundColor = new Color32(41,60,46,255);
                overview.rect = new Rect(0,0,1,1);
                overview.transform.SetPositionAndRotation(new Vector3(Bounds.center.x, Bounds.center.y,camera.transform.position.z),Quaternion.identity);
                overview.orthographic = true;
                overview.orthographicSize = Bounds.height/2;
                overview.aspect = Bounds.width/Bounds.height;
                overview.Render();
                Artwork = texture;
            }
            finally
            {
                overview.targetTexture = null;
                if (Artwork == null) { texture.Release(); Object.Destroy(texture); }
                Object.Destroy(cameraObject);
            }
        }

        private static Rect Nearby(Vector2 position) => new Rect(position - new Vector2(12,8), new Vector2(24,16));

        private void ReadCave(VisitedLevelSnapshot snapshot, Vector2 player)
        {
            if (snapshot.Width < 1 || snapshot.Height < 1) { Bounds = Nearby(player); return; }
            Bounds = new Rect(-snapshot.Width*.5f-.5f,-snapshot.Height*.5f-.5f,snapshot.Width,snapshot.Height);
            var cell = Vector2Int.RoundToInt(player + new Vector2(snapshot.Width,snapshot.Height)*.5f);
            var grid = MinimapCaveSourceBuilder.Build(snapshot,cell);
            var image = new Texture2D(grid.Width,grid.Height,TextureFormat.RGB24,false);
            image.filterMode = FilterMode.Point;
            var pixels = new Color32[grid.Width*grid.Height];
            for (int y=0; y<grid.Height; y++)
                for (int x=0; x<grid.Width; x++)
                {
                    var at = new Vector2Int(x,y);
                    var known = grid.IsRevealed(at) || (at-cell).sqrMagnitude <= MinimapRenderer.DefaultRevealRadius*MinimapRenderer.DefaultRevealRadius;
                    pixels[y*grid.Width+x] = known ? MinimapRenderer.CellColor(grid.GetCellKind(at)) : MinimapRenderer.ColorHidden;
                }
            image.SetPixels32(pixels);
            image.Apply(false,true);
            Artwork=image;
        }

        internal void Release()
        {
            if (Artwork is RenderTexture render) render.Release();
            if (Artwork != null) Object.Destroy(Artwork);
            Artwork = null;
        }
    }
}
