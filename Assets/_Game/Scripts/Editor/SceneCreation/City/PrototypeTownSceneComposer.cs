using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using CindarsHope.NPC;
using CindarsHope.NPC.Schedule;
using CindarsHope.NPC.Runtime;
using CindarsHope.World;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEditor.U2D.Sprites;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.SceneManagement;

namespace CindarsHope.Editor.SceneCreation
{
    public static class PrototypeTownSceneComposer
    {
        private const string Folder="Assets/_Game/Art/Generated/World/PrototypeTown/";
        private const string ScenePath="Assets/_Game/Scenes/TownScene.unity";
        private const string RootName="PrototypeTown";
        private const float Width=160f, Height=833*Width/1250;
        [Serializable] private sealed class Frame {public int page,x,y,w,h,left,top,foot;}
        [Serializable] private sealed class Block {public int x,y,w,h;}
        [Serializable] private sealed class GateFrame {public string name;public int step,left,top,w,h;public float foot;}
        [Serializable] private sealed class Door {public string id;public float x,y;}
        [Serializable] private sealed class Resident {public string id,home;public Vector2 work,social;}
        [Serializable] private sealed class Manifest
        {
            public int width,height,cols,rows;
            public Frame[] frames;public Block[] rects;public Door[] doors;public Resident[] residents;public GateFrame[] gates;
        }

        [MenuItem("Vaalara/World/Apply prototype to TownScene")]
        public static void ApplyToSavedTown()
        {
            var scene=EditorSceneManager.OpenScene(ScenePath,OpenSceneMode.Single);
            Apply(scene);
            EditorSceneManager.MarkSceneDirty(scene);
            if(!EditorSceneManager.SaveScene(scene))throw new IOException("Could not save "+ScenePath);
        }

        public static void Apply(Scene scene)
        {
            var data=JsonUtility.FromJson<Manifest>(File.ReadAllText(Folder+"TownGeometry.json"));
            if(data.doors.Length!=24 || data.frames.Length<30)throw new InvalidDataException("Incomplete city export");
            var roots=scene.GetRootGameObjects().ToDictionary(o=>o.name);
            if(roots.TryGetValue(RootName,out var previous))UnityEngine.Object.DestroyImmediate(previous);
            var city=new GameObject(RootName);SceneManager.MoveGameObjectToScene(city,scene);
            // Keep all simulation components, triggers and references on their original objects.
            string[] scenery={"TownHouses","CentralPlaza","TownRoads","TownDistrictPads","TownMaterialGround","TownNaturalBanksV3",
                "TownDecorations","CityWall","TownEventsMarket","TownProps","TownMarketDepth","TownTrees","TownOutskirts",
                "TownCivicRingV4","MarketStalls","TownKeyartStoneWall","TownKeyartGardens","Bounds"};
            foreach(var name in scenery)
            {
                if(!roots.TryGetValue(name,out var root))continue;
                foreach(var renderer in root.GetComponentsInChildren<Renderer>(true))renderer.enabled=false;
                foreach(var collider in root.GetComponentsInChildren<Collider2D>(true))if(!collider.isTrigger)collider.enabled=false;
            }
            const float ppu=1250/Width;
            Import(Folder+"TownGround.png",ppu,null);
            var floor=New(city.transform,"Terrain",Vector2.zero).gameObject.AddComponent<SpriteRenderer>();
            floor.sprite=AssetDatabase.LoadAssetAtPath<Sprite>(Folder+"TownGround.png");
            floor.sortingLayerName=WorldSortingLayers.Ground;floor.sortingOrder=-200;
            var layers=New(city.transform,"Scenery",Vector2.zero);
            foreach(var group in data.frames.GroupBy(f=>f.page))
            {
                string path=Folder+"TownLayers"+group.Key+".png";
                Import(path,ppu,group.ToArray());
                var sprites=AssetDatabase.LoadAllAssetsAtPath(path).OfType<Sprite>().ToDictionary(s=>s.name);
                foreach(var f in group)
                {
                    var pos=World((f.left+f.w*.5f)/data.width,f.foot/(float)data.height);
                    var row=New(layers,"Depth "+f.foot,pos);
                    var sort=row.gameObject.AddComponent<SortingGroup>();sort.sortingLayerName=WorldSortingLayers.World;
                    var draw=New(row,"Paint",World((f.left+f.w*.5f)/data.width,(f.top+f.h*.5f)/data.height)).gameObject.AddComponent<SpriteRenderer>();
                    draw.sprite=sprites[SpriteId(f)];draw.sortingLayerName=WorldSortingLayers.World;
                }
            }
            var gate=New(city.transform,"South gate",World(629f/data.width,710f/data.height));
            gate.gameObject.AddComponent<TownGateLeaves>().Bind(roots["Player"].transform);
            foreach(var stage in data.gates.GroupBy(f=>f.step).OrderBy(g=>g.Key))
            {
                var pose=New(gate,"Opening "+stage.Key,gate.position);
                foreach(var f in stage)
                {
                    string file=Folder+f.name+".png";
                    Import(file,ppu,null);
                    var row=New(pose,f.name,World((f.left+f.w*.5f)/data.width,f.foot/data.height));
                    row.gameObject.AddComponent<SortingGroup>().sortingLayerName=WorldSortingLayers.World;
                    var paint=New(row,"Paint",World((f.left+f.w*.5f)/data.width,(f.top+f.h*.5f)/data.height)).gameObject.AddComponent<SpriteRenderer>();
                    paint.sprite=AssetDatabase.LoadAssetAtPath<Sprite>(file);paint.sortingLayerName=WorldSortingLayers.World;
                }
                pose.gameObject.SetActive(stage.Key==0);
            }
            var solids=New(city.transform,"Walkability",Vector2.zero);
            var blocked=new bool[data.cols,data.rows];
            foreach(var r in data.rects)
            {
                var c=solids.gameObject.AddComponent<BoxCollider2D>();
                c.offset=World((r.x+r.w*.5f)/data.cols,(r.y+r.h*.5f)/data.rows);
                c.size=new Vector2(r.w*Width/data.cols,r.h*Height/data.rows);
                for(int x=r.x;x<r.x+r.w;x++)for(int y=r.y;y<r.y+r.h;y++)blocked[x,y]=true;
            }
            var doorPoints=data.doors.ToDictionary(d=>"House_"+d.id,d=>World(d.x,d.y));
            foreach(Transform house in roots["TownHouses"].transform)
            {
                var door=house.Find("Door");
                if(door!=null && doorPoints.TryGetValue(house.name,out var to))house.position+=(Vector3)to-door.position;
            }
            Vector2 entrance=World(.505f,.884f);
            foreach(Transform spawn in roots["SpawnPoints"].transform)spawn.position=entrance;
            roots["Player"].transform.position=entrance;
            var road=roots["Portals"].transform.Find("Portal_Town_To_Farm");
            road.position=World(.505f,.914f);
            road.GetComponent<SpriteRenderer>().enabled=false;
            // The source offers the road while standing between the towers, before the map edge.
            var roadBox=road.GetComponent<BoxCollider2D>();
            roadBox.offset=new Vector2(0,1.25f);
            roadBox.size=new Vector2(4.2f,3.75f);
            var portal=new SerializedObject(road.GetComponent<CindarsHope.SceneManagement.ScenePortal>());
            portal.FindProperty("_interactionPrompt").stringValue="Estrada da fazenda";
            portal.ApplyModifiedPropertiesWithoutUndo();
            var residents=data.residents.ToDictionary(r=>r.id);
            var anchors=roots["NpcScheduleAnchors"].GetComponentsInChildren<NpcScheduleAnchor>(true);
            foreach(var a in anchors)
            {
                if(!residents.TryGetValue(a.NpcId,out var person))continue;
                Vector2 target=a.AnchorId.EndsWith("_home") && doorPoints.TryGetValue(person.home,out var home)?home:
                    a.AnchorId.Contains("_social")?World(person.social.x,person.social.y):World(person.work.x,person.work.y);
                a.transform.position=NearestOpen(target,blocked);
                var serialized=new SerializedObject(a);serialized.FindProperty("_hasApproach").boolValue=false;serialized.ApplyModifiedPropertiesWithoutUndo();
            }
            foreach(var npc in roots["NPCs"].GetComponentsInChildren<NpcController>(true))
            {
                if(residents.TryGetValue(npc.NpcId,out var person))
                    npc.transform.position=NearestOpen(World(person.work.x,person.work.y),blocked);
            }
            foreach(Transform stall in roots["MarketStalls"].transform)
                if(residents.TryGetValue(stall.name.Replace("Stall_",""),out var r))stall.position=NearestOpen(World(r.work.x,r.work.y),blocked);
            var eventAnchor=roots["TownEventsMarket"].transform.Find("FestivalStallAnchor");
            if(eventAnchor!=null)eventAnchor.position=World(.278f,.504f);
            var graph=roots["NpcScheduleAnchors"].GetComponentInChildren<NpcTownRouteGraph>(true);
            if(graph!=null)BuildRoutes(graph,anchors,blocked);
            var camera=roots["Main Camera"].GetComponent<UnityEngine.Camera>();
            camera.transparencySortMode=TransparencySortMode.CustomAxis;camera.transparencySortAxis=Vector3.up;
            roots["Main Camera"].GetComponent<CindarsHope.Camera.CameraFollow2D>()?.UsePrototypeTownFrame();
            PrototypeTownInteriorComposer.Apply(scene);
            Physics2D.SyncTransforms();
            Debug.Log($"Prototype city composed: {data.frames.Length} scenery layers, {data.rects.Length} solid regions, {doorPoints.Count} entrances.");
        }

        private static string SpriteId(Frame f)=>"depth_"+f.foot;
        private static Vector2 World(float x,float y)=>new Vector2((x-.5f)*Width,(.5f-y)*Height);
        private static Transform New(Transform parent,string label,Vector2 point)
        {
            var t=new GameObject(label).transform;t.SetParent(parent,false);t.position=point;return t;
        }
        private static void Import(string path,float ppu,Frame[] frames)
        {
            var importer=(TextureImporter)AssetImporter.GetAtPath(path);
            bool multi=frames!=null;
            importer.textureType=TextureImporterType.Sprite;importer.spriteImportMode=multi?SpriteImportMode.Multiple:SpriteImportMode.Single;
            importer.spritePixelsPerUnit=ppu;importer.maxTextureSize=2048;importer.mipmapEnabled=false;
            importer.filterMode=FilterMode.Point;importer.textureCompression=TextureImporterCompression.Uncompressed;
            var settings=new TextureImporterSettings();importer.ReadTextureSettings(settings);
            settings.spriteMeshType=SpriteMeshType.FullRect;settings.spriteAlignment=(int)SpriteAlignment.Center;importer.SetTextureSettings(settings);
            if(multi)
            {
                var factories=new SpriteDataProviderFactories();factories.Init();
                var provider=factories.GetSpriteEditorDataProviderFromObject(importer);provider.InitSpriteEditorDataProvider();
                var old=provider.GetSpriteRects().ToDictionary(r=>r.name,r=>r.spriteID);
                var rects=frames.Select(f=>new SpriteRect{name=SpriteId(f),alignment=SpriteAlignment.Center,pivot=new Vector2(.5f,.5f),
                    rect=new Rect(f.x,2048-f.y-f.h,f.w,f.h),spriteID=old.TryGetValue(SpriteId(f),out var id)?id:GUID.Generate()}).ToArray();
                provider.SetSpriteRects(rects);
                provider.GetDataProvider<ISpriteNameFileIdDataProvider>().SetNameFileIdPairs(rects.Select(r=>new SpriteNameFileIdPair(r.name,r.spriteID)));
                provider.Apply();
            }
            importer.SaveAndReimport();
        }

        private static Vector2 Cell(bool[,] blocked,int x,int y)=>World((x+.5f)/blocked.GetLength(0),(y+.5f)/blocked.GetLength(1));
        private static Vector2 NearestOpen(Vector2 target,bool[,] blocked)
        {
            float best=float.PositiveInfinity;Vector2 found=target;
            for(int y=0;y<blocked.GetLength(1);y++)for(int x=0;x<blocked.GetLength(0);x++)
            {
                if(blocked[x,y])continue;
                var p=Cell(blocked,x,y);float gap=(target-p).sqrMagnitude;
                if(gap<best){best=gap;found=p;}
            }
            return found;
        }

        private static void BuildRoutes(NpcTownRouteGraph graph,NpcScheduleAnchor[] anchors,bool[,] blocked)
        {
            int w=blocked.GetLength(0),h=blocked.GetLength(1);
            var nodes=new List<NpcTownRouteNode>();var edges=new List<NpcTownRouteEdge>();
            var cells=new Dictionary<Vector2Int,NpcTownRouteNode>();var pending=new Queue<Vector2Int>();
            var seed=new Vector2Int((int)(w*.505f),(int)(h*.884f));
            if(blocked[seed.x,seed.y])throw new InvalidDataException("City arrival blocked in source");
            void Add(Vector2Int c)
            {
                var node=new NpcTownRouteNode{Id="street_"+c.x+"_"+c.y,Position=Cell(blocked,c.x,c.y)};
                cells.Add(c,node);nodes.Add(node);pending.Enqueue(c);
            }
            void Link(NpcTownRouteNode a,NpcTownRouteNode b)=>edges.Add(new NpcTownRouteEdge{From=a.Id,To=b.Id,Cost=Vector3.Distance(a.Position,b.Position)});
            Add(seed);
            var directions=new[]{Vector2Int.left,Vector2Int.right,Vector2Int.up,Vector2Int.down};
            while(pending.Count>0)
            {
                var c=pending.Dequeue();
                foreach(var d in directions)
                {
                    var mid=c+d;var next=mid+d;
                    if(next.x<0||next.x>=w||next.y<0||next.y>=h||blocked[mid.x,mid.y]||blocked[next.x,next.y])continue;
                    if(!cells.ContainsKey(next))Add(next);
                    if(d.x+d.y>0)Link(cells[c],cells[next]);
                }
            }
            foreach(var anchor in anchors)
            {
                var closest=cells.Values.OrderBy(n=>(n.Position-anchor.transform.position).sqrMagnitude).First();
                anchor.transform.position=closest.Position;
                var node=new NpcTownRouteNode{Id=anchor.AnchorId,Position=anchor.transform.position};
                nodes.Add(node);Link(node,closest);
            }
            graph.Configure(nodes,edges);
        }
    }
}
