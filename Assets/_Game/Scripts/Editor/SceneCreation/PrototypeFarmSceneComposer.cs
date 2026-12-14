using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using CindarsHope.Farm;
using CindarsHope.Farm.Runtime;
using CindarsHope.World;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEditor.U2D.Sprites;
using UnityEngine;
using UnityEngine.SceneManagement;
using Object=UnityEngine.Object;

namespace CindarsHope.Editor.Farm
{
    // Terrain, depth pivots and navigation samples are exported by tools/unity/ExportPrototypeFarm.cjs.
    public static class PrototypeFarmSceneComposer
    {
        private const string Art="Assets/_Game/Art/Generated/PrototypeFarm/";
        private const string ScenePath="Assets/_Game/Scenes/FarmScene.unity";
        private const string Composition="VaalaraFarm";
        [Serializable] private sealed class Layout { public int cols,rows; public Block[] solid; public Prop[] props; }
        [Serializable] private sealed class Block { public int x,y,w,h; }
        [Serializable] private sealed class Prop { public string id;public int x,y,w,h,u,v;public float foot; }

        public static void ApplyToSavedFarm()
        {
            var scene=EditorSceneManager.OpenScene(ScenePath,OpenSceneMode.Single);
            Apply(scene);EditorSceneManager.SaveScene(scene);AssetDatabase.SaveAssets();
        }

        public static void Apply(Scene scene)
        {
            var layout=JsonUtility.FromJson<Layout>(File.ReadAllText(Art+"FarmLayout.json"));
            var sprites=ImportSprites(layout);
            var roots=scene.GetRootGameObjects().ToDictionary(x=>x.name,StringComparer.Ordinal);
            if(roots.TryGetValue(Composition,out var previous)){Object.DestroyImmediate(previous);roots.Remove(Composition);}
            var root=new GameObject(Composition);SceneManager.MoveGameObjectToScene(root,scene);
            var ground=AddSprite(root.transform,"Ground",AssetDatabase.LoadAssetAtPath<Sprite>(Art+"Ground.png"),750,500);
            ground.sortingLayerName="Ground";ground.sortingOrder=-200;
            var props=new GameObject("WorldObjects").transform;props.SetParent(root.transform,false);
            var rooms=new GameObject("Interiors").transform;rooms.SetParent(root.transform,false);
            var objects=new Dictionary<string,SpriteRenderer>(StringComparer.Ordinal);
            foreach(var prop in layout.props)
            {
                var sprite=sprites[prop.id];
                bool inside=prop.id.StartsWith("home-",StringComparison.Ordinal)||prop.id.StartsWith("glass-",StringComparison.Ordinal);
                var r=AddSprite(inside?rooms:props,prop.id,sprite,prop.x+sprite.pivot.x,prop.y+prop.h-sprite.pivot.y);
                r.sortingLayerName=inside&&prop.id.Contains("-floor-")?"Ground":"World";objects.Add(prop.id,r);
                if(inside)r.enabled=false;
            }
            var physical=new GameObject("WalkableTerrain").transform;physical.SetParent(root.transform,false);
            foreach(var block in layout.solid)
            {
                var c=physical.gameObject.AddComponent<BoxCollider2D>();
                float x=(block.x+(block.w-1)*.5f)/(layout.cols-1),y=(block.y+(block.h-1)*.5f)/(layout.rows-1);
                c.offset=PrototypeFarmSpace.FromArt(1500*x,1000*y);
                c.size=new Vector2(PrototypeFarmSpace.Width*block.w/(layout.cols-1),PrototypeFarmSpace.Height*block.h/(layout.rows-1));
            }
            RetireScenery(roots);
            AlignInteractions(roots,objects);
            var cam=roots["Main Camera"].GetComponent<UnityEngine.Camera>();cam.transparencySortMode=UnityEngine.TransparencySortMode.CustomAxis;cam.transparencySortAxis=Vector3.up;
            var scale=cam.GetComponent<CindarsHope.Camera.CameraScaleController>()??cam.gameObject.AddComponent<CindarsHope.Camera.CameraScaleController>();
            scale.UsePrototypeFarmFraming(roots["Player"].transform);
            var follow=cam.GetComponent<CindarsHope.Camera.CameraFollow2D>();
            if(follow!=null)
            {
                follow.UsePrototypeFarmBounds();
                var framing=new SerializedObject(follow);framing.FindProperty("_offset").vector3Value=new Vector3(0,0,-10);framing.ApplyModifiedPropertiesWithoutUndo();
            }
            roots["FarmSceneRuntimeBootstrap"].GetComponent<FarmSceneRuntimeBootstrap>().UsePrototypeTerrain();
            EditorSceneManager.MarkSceneDirty(scene);
        }
        private static Dictionary<string,Sprite> ImportSprites(Layout layout)
        {
            var ground=ConfigureTexture("Ground.png",SpriteImportMode.Single);ground.SaveAndReimport();
            var atlas=ConfigureTexture("Props.png",SpriteImportMode.Multiple);atlas.SaveAndReimport();
            var factory=new SpriteDataProviderFactories();factory.Init();
            var provider=factory.GetSpriteEditorDataProviderFromObject(atlas);provider.InitSpriteEditorDataProvider();
            var previous=provider.GetSpriteRects().ToDictionary(s=>s.name,StringComparer.Ordinal);
            var rects=layout.props.Select(p=>new SpriteRect
            {
                name=p.id,
                rect=new Rect(p.u,2048-p.v-p.h,p.w,p.h),
                alignment=SpriteAlignment.Custom,
                pivot=new Vector2(.5f,Mathf.Clamp01((p.y+p.h-p.foot)/p.h)),
                spriteID=previous.TryGetValue(p.id,out var old)?old.spriteID:GUID.Generate()
            }).ToArray();
            provider.SetSpriteRects(rects);
            provider.GetDataProvider<ISpriteNameFileIdDataProvider>().SetNameFileIdPairs(rects.Select(r=>new SpriteNameFileIdPair(r.name,r.spriteID)));
            provider.Apply();atlas.SaveAndReimport();
            return AssetDatabase.LoadAllAssetsAtPath(Art+"Props.png").OfType<Sprite>().ToDictionary(s=>s.name,StringComparer.Ordinal);
        }
        private static TextureImporter ConfigureTexture(string file,SpriteImportMode mode)
        {
            var path=Art+file;AssetDatabase.ImportAsset(path,ImportAssetOptions.ForceSynchronousImport);
            var importer=(TextureImporter)AssetImporter.GetAtPath(path);
            importer.textureType=TextureImporterType.Sprite;importer.spriteImportMode=mode;importer.spritePixelsPerUnit=20;
            importer.filterMode=FilterMode.Point;importer.mipmapEnabled=false;importer.textureCompression=TextureImporterCompression.Uncompressed;
            importer.alphaIsTransparency=true;importer.npotScale=TextureImporterNPOTScale.None;importer.maxTextureSize=2048;
            var settings=new TextureImporterSettings();importer.ReadTextureSettings(settings);settings.spriteMeshType=SpriteMeshType.FullRect;
            settings.spriteAlignment=(int)SpriteAlignment.Center;settings.spritePixelsPerUnit=20;importer.SetTextureSettings(settings);
            return importer;
        }
        private static SpriteRenderer AddSprite(Transform parent,string name,Sprite sprite,float x,float y)
        {
            var go=new GameObject(name);go.transform.SetParent(parent,false);
            go.transform.position=PrototypeFarmSpace.FromArt(x,y);go.transform.localScale=new Vector3(PrototypeFarmSpace.Width/75f,1,1);
            var renderer=go.AddComponent<SpriteRenderer>();renderer.sprite=sprite;renderer.spriteSortPoint=SpriteSortPoint.Pivot;return renderer;
        }
        private static void RetireScenery(Dictionary<string,GameObject> roots)
        {
            // Decorative roots contain no gameplay owner. Keep these authored objects available to the editor.
            foreach(string id in new[]{"FarmGround","FarmPaths","FarmSpatialCollision","FarmSettlementPhysics","FarmRichness","MountainBarrier","FarmDecoration","RiverAndBridge","FarmAmbientVisuals","PerimeterTreeline"})
                if(roots.TryGetValue(id,out var old))old.SetActive(false);
            if(roots.TryGetValue("FarmPlots",out var plots)){var old=plots.transform.Find("VisualFieldGrid");if(old!=null)old.gameObject.SetActive(false);}
            foreach(string id in new[]{"FarmResourceInteractables","FarmAnimalHousings","FarmProcessing","CraftingStation_Workbench","CraftingStation_Forge","CraftingStation_CookingStation","ShippingBin_farm_shipping_bin_01","SellPoint","FishingSpot","CaveEntrance","FarmEvolutionBoard","FonteAnya","Portals"})
            {
                if(!roots.TryGetValue(id,out var obj))continue;
                foreach(var r in obj.GetComponentsInChildren<SpriteRenderer>(true))
                {
                    if(id=="FarmProcessing" && r.GetComponentInParent<CindarsHope.Farm.FarmPlot>()!=null)continue;
                    r.enabled=false;
                }
                foreach(var c in obj.GetComponentsInChildren<Collider2D>(true))
                {
                    if(c.isTrigger)continue;
                    if(c.gameObject==obj || c.GetComponent<MonoBehaviour>()!=null)c.isTrigger=true;
                    else c.enabled=false;
                }
            }
        }
        private static void AlignInteractions(Dictionary<string,GameObject> roots,Dictionary<string,SpriteRenderer> art)
        {
            Transform At(string path)
            {
                int index=path.IndexOf('/');
                if(!roots.TryGetValue(index<0?path:path.Substring(0,index),out var go))return null;
                return index<0?go.transform:go.transform.Find(path.Substring(index+1));
            }
            void Move(string path,Vector2 position)
            {
                var t=At(path);if(t!=null)t.position=new Vector3(position.x,position.y,t.position.z);
            }
            void Pixel(string path,float px,float py)=>Move(path,PrototypeFarmSpace.FromArt(px,py));
            Pixel("Player",750,600);Pixel("SpawnPoints/Spawn_farm_default",750,600);
            Pixel("SpawnPoints/Spawn_farm_from_town",1369,474);Pixel("SpawnPoints/Spawn_farm_from_cave",354,168);
            Move("Portals/Portal_Farm_To_Town",PrototypeFarmSpace.TownRoad);Move("CaveEntrance",PrototypeFarmSpace.Mine);
            Move("FonteAnya",PrototypeFarmSpace.Shrine);Pixel("FonteAnya/RespawnPoint",259,474);
            Move("FarmResourceInteractables/TreeResource_01",PrototypeFarmSpace.Grove);Move("FarmResourceInteractables/RockResource_01",PrototypeFarmSpace.Rocks);
            Pixel("FarmHouse",1010,268);Pixel("FarmHouse/FarmHouseChest",1076,244);
            Pixel("FarmHouse/Bed",901,263);Pixel("FarmHouse/BedLetter",971,259);Pixel("FarmHouse/Door",1006,302);
            Pixel("FarmProcessing/Greenhouse",1159,270);
            Pixel("FishingSpot",994.5f,646);Pixel("SellPoint",1150,409);
            Move("ShippingBin_farm_shipping_bin_01",PrototypeFarmSpace.Shipping);
            Pixel("FarmEvolutionBoard",1117,391);
            Pixel("CraftingStation_Workbench",960,490);Pixel("CraftingStation_Forge",1055,490);Pixel("CraftingStation_CookingStation",1117,490);
            Pixel("FarmAnimalHousings/Coop_01",497,717);Pixel("FarmAnimalHousings/Barn_01",622,744);
            Pixel("FarmProcessing/Station_CheesePress",790,744);Pixel("FarmProcessing/Station_WineBarrel",899,741);
            Pixel("NPC_Zrix_Farm",386,176);Pixel("Board_Zrix",426,167);Pixel("ItemPickups/DebugCarrotSeedPickup",749,610);
            foreach(var p in new[]{("ResourceTrees",412.5f,539f),("ResourceRocks",439f,542f),("TownExit",1396f,474f),("CaveEntrance",348f,152f),("ShippingSellpoint",1168.5f,403f),("PlayerSpawn",750f,600f),("HouseEntrance",1010f,306f),("LakeFishing",994.5f,646f)})
                Pixel("FarmSceneFoundationZones/Zone_"+p.Item1,p.Item2,p.Item3);
            void Roof(string path,string facade,string interior,int left,int top,int right,int bottom)
            {
                var owner=At(path);if(owner==null)return;
                var reveal=owner.GetComponentInChildren<RoofRevealController>(true);
                if(reveal==null)return;
                foreach(var r in owner.GetComponentsInChildren<SpriteRenderer>(true))
                    if(r.GetComponentInParent<FarmPlot>()==null)r.enabled=false;
                foreach(var wall in owner.GetComponentsInChildren<Collider2D>(true))
                    if(wall.name.StartsWith("Wall_",StringComparison.Ordinal)||wall.name=="SolidBase")wall.enabled=false;
                var replacement=art[facade];replacement.sortingLayerName="Roof";
                var furniture=art.Where(a=>a.Key.StartsWith(interior,StringComparison.Ordinal)).Select(a=>a.Value).ToArray();
                reveal.Configure(new[]{replacement},1,0,furniture);
                var sensor=reveal.GetComponent<BoxCollider2D>();
                if(sensor!=null)
                {
                    sensor.transform.position=PrototypeFarmSpace.FromArt((left+right)*.5f,(top+bottom)*.5f);
                    var size=PrototypeFarmSpace.FromArt(right,top)-PrototypeFarmSpace.FromArt(left,bottom);
                    sensor.offset=Vector2.zero;sensor.size=new Vector2(size.x/sensor.transform.lossyScale.x,size.y/sensor.transform.lossyScale.y);
                    sensor.isTrigger=true;reveal.ConfigureFeetOccupancy(sensor);
                }
            }
            Roof("FarmHouse","structure-5","home-",878,167,1091,301);
            Roof("FarmProcessing/Greenhouse","structure-6","glass-",1123,188,1240,304);
            var chest=At("FarmHouse/FarmHouseChest");if(chest!=null)
                foreach(var r in chest.GetComponentsInChildren<SpriteRenderer>(true))r.enabled=false;
        }
    }
}
