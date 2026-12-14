using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using CindarsHope.City.Interiors;
using CindarsHope.NPC;
using CindarsHope.NPC.Schedule;
using CindarsHope.SceneManagement;
using CindarsHope.World;
using CindarsHope.World.Scenes;
using UnityEditor;
using UnityEditor.U2D.Sprites;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.SceneManagement;
using Object=UnityEngine.Object;

namespace CindarsHope.Editor.SceneCreation
{
    public static class PrototypeTownInteriorComposer
    {
        private const string Art="Assets/_Game/Art/Generated/World/PrototypeTownInteriors/";
        private const string Folder="Assets/_Game/Prefabs/City/PrototypeInteriors/";
        public const float Ppu=22;
        [Serializable] private class Frame {public string name;public int left,top,w,h,u,v;public float foot,seconds;}
        [Serializable] private class Box {public float x,y,w,h;}
        [Serializable] private class Bounds2 {public float l,r,t,b;}
        [Serializable] private class Post {public string id;public float x,y;}
        [Serializable] private class House {public string id;public int left,top,width,height,atlasHeight;public Bounds2 frame;public Frame[] frames;public Box[] blocks;public Post[] posts,beds;}
        [Serializable] private class Waypoint {public float x,y;}
        [Serializable] private class PlanRoom {public string id,pt,en;public float l,t,r,b;public bool locked;public Waypoint waypoint;}
        [Serializable] private class Counter {public string npc;public float x,y;}
        [Serializable] private class Mark {public string kind;public float x,y;}
        [Serializable] private class TitleText {public string pt,en;}
        [Serializable] private class Plan {public string id,pt,en;public TitleText residentNames;public PlanRoom[] rooms;public Counter[] counters;public Mark[] markers;}
        [Serializable] private class Plans {public Plan[] plans;}
        [Serializable] private class DoorManifest { public Frame[] frames; }
        [Serializable] private class Manifest {public House[] houses;}
        private static Vector2 FloorPoint(float x,float y)=>new Vector2((x-768)/Ppu,(1024*.832f-y)/Ppu);
        private static Transform Child(Transform parent,string name,Vector2 point)
        {
            var t=new GameObject(name).transform;t.SetParent(parent,false);t.localPosition=point;return t;
        }
        public static void Apply(Scene scene)
        {
            var data=JsonUtility.FromJson<Manifest>(File.ReadAllText(Art+"Interiors.json"));
            if(data.houses.Length!=24)throw new InvalidDataException("The town must have 24 distinct house interiors.");
            var background=Import(Art+"Indoor-back.png",null,0,32).Values.Single();
            var atmosphere=Import(Art+"Indoor-overlay.png",null,0,Ppu/4f).Values.Single();
            var plans=JsonUtility.FromJson<Plans>(File.ReadAllText(Art+"RoomPlans.json")).plans.ToDictionary(p=>p.id);
            var peopleFrames=JsonUtility.FromJson<DoorManifest>(File.ReadAllText(Art+"IndoorPeople.json")).frames;
            var people=Import(Art+"IndoorPeople.png",peopleFrames,1024);
            var durations=peopleFrames.Where(f=>f.name.EndsWith("_0",StringComparison.Ordinal)).ToDictionary(f=>f.name.Substring(0,f.name.Length-2),f=>f.seconds);
            var markerSprite=Import(Art+"Marker.png",null,0).Values.Single();
            var doorFrames=JsonUtility.FromJson<DoorManifest>(File.ReadAllText(Art+"DoorPoses.json")).frames;
            var doorSprites=Import(Art+"DoorPoses.png",doorFrames,1024,1250f/160);
            var roots=scene.GetRootGameObjects().ToDictionary(o=>o.name);
            var town=roots["PrototypeTown"].transform;var previous=town.Find("HouseVisits");
            if(previous!=null)Object.DestroyImmediate(previous.gameObject);
            var group=Child(town,"HouseVisits",Vector2.zero);
            var controller=group.gameObject.AddComponent<TownInteriorVisitController>();controller.enabled=false;
            var set=group.gameObject.AddComponent<PrototypeTownVisits>();
            var catalog=AssetDatabase.LoadAssetAtPath<TownInteriorCatalogSO>(GenerateTownInteriorCatalog.CatalogPath);
            var doors=new List<PrototypeTownVisits.Entrance>();var bindings=new List<TownInteriorVisitController.HouseBinding>();
            var npcRoot=roots["NPCs"];
            var npcs=npcRoot.GetComponentsInChildren<NpcController>(true).ToDictionary(n=>n.NpcId,n=>n.gameObject);
            foreach(var shop in npcRoot.GetComponentsInChildren<NpcShopController>(true))
                if(shop.NpcData!=null)npcs[shop.NpcData.NpcId]=shop.gameObject;
            var residents=new List<PrototypeTownVisits.Resident>();var assigned=new HashSet<string>();
            if(!AssetDatabase.IsValidFolder(Folder.TrimEnd('/')))AssetDatabase.CreateFolder("Assets/_Game/Prefabs/City","PrototypeInteriors");
            foreach(var house in data.houses)
            {
                if(!catalog.TryGet(house.id,out var def))throw new InvalidDataException(house.id);
                var prefab=BakeHouse(house,def,background,atmosphere,plans[house.id],markerSprite,people,durations);
                var exterior=roots["TownHouses"].transform.Find(house.id);
                var door=exterior.Find("Door").GetComponent<HouseDoorInteractable>();
                var entrance=Child(group,house.id,door.transform.position);
                var sensor=Child(entrance,"Doorway",Vector2.zero);sensor.gameObject.SetActive(false);
                var box=sensor.gameObject.AddComponent<BoxCollider2D>();box.isTrigger=true;box.size=new Vector2(1.7f,1.25f);
                var frame=doorFrames.First(f=>f.name==house.id+"_0");
                var depth=Child(entrance,"Door poses",Vector2.zero);
                depth.position=new Vector2((frame.left+frame.w*.5f)/1250f*160-80,(.5f-frame.foot/833f)*106.624f-.01f);
                depth.gameObject.AddComponent<SortingGroup>().sortingLayerName=WorldSortingLayers.World;
                var face=Child(depth,"Leaf",new Vector2(0,(frame.foot-frame.top-frame.h*.5f)/833f*106.624f+.01f)).gameObject.AddComponent<SpriteRenderer>();
                face.sortingLayerName=WorldSortingLayers.World;
                var poses=Enumerable.Range(0,7).Select(i=>doorSprites[house.id+"_"+i]).ToArray();
                doors.Add(new PrototypeTownVisits.Entrance{house=house.id,entry=def.EntryAnchorId,exit=def.ReturnAnchorId,door=door,threshold=sensor,face=face,poses=poses});
                var pockets=new List<Transform>();
                foreach(float distance in new[]{.75f,1.35f,2.25f,3.25f})
                    foreach(float x in new[]{0f,-.65f,.65f,-1.25f,1.25f})
                        pockets.Add(Child(entrance,"Return "+pockets.Count,new Vector2(x,-distance)));
                bindings.Add(new TownInteriorVisitController.HouseBinding{HouseId=house.id,EntryAnchorId=def.EntryAnchorId,ReturnAnchorId=def.ReturnAnchorId,Prefab=prefab,ReturnPockets=pockets.ToArray()});
                foreach(var id in def.PrimaryIndoorProviderNpcIds.Concat(def.ResidentNpcIds).Distinct())
                {
                    if(!assigned.Add(id)||!npcs.TryGetValue(id,out var n))continue;
                    var a=n.GetComponent<NpcInteriorPresentationAdapter>()??n.AddComponent<NpcInteriorPresentationAdapter>();
                    residents.Add(new PrototypeTownVisits.Resident{npc=id,house=house.id,work=id+"_work",home=id+"_home",outdoorWork=!def.PrimaryIndoorProviderNpcIds.Contains(id),adapter=a});
                }
            }
            var player=roots["Player"].transform;
            var body=player.GetComponents<Collider2D>().First(x=>!x.isTrigger);
            var spawn=roots["SpawnPoints"].transform.GetChild(0);
            controller.Configure(player,body,bindings.ToArray(),"TownInteriorScene",new Bounds(Vector2.zero,new Vector3(160,106.624f,0)),new Vector2(4096,4096),.2f,.25f,.75f,10,null,null,spawn,null);
            set.Configure(controller,body,spawn,doors.ToArray(),residents.ToArray(),roots["Main Camera"].GetComponent<CindarsHope.Camera.CameraFollow2D>());
            var installer=roots.Values.SelectMany(r=>r.GetComponentsInChildren<TownSceneRuntimeReferenceInstaller>(true)).Single();
            var so=new SerializedObject(installer);so.FindProperty("_prototypeVisits").objectReferenceValue=set;so.ApplyModifiedPropertiesWithoutUndo();
        }

        private static GameObject BakeHouse(House h,TownInteriorDefinitionSO def,Sprite background,Sprite atmosphere,Plan plan,Sprite markerSprite,Dictionary<string,Sprite> people,Dictionary<string,float> durations)
        {
            var dir=Art+h.id;var floor=Import(dir+"-floor.png",null,h.atlasHeight);
            var props=Import(dir+"-props.png",h.frames,h.atlasHeight);
            var room=new GameObject(h.id);
            try
            {
                var marker=room.AddComponent<TownInteriorInstance>();
                var backdrop=Child(room.transform,"Room shadow",FloorPoint(768,512)).gameObject.AddComponent<SpriteRenderer>();
                backdrop.sprite=background;backdrop.transform.localScale=new Vector3(200,150,1);
                backdrop.sortingLayerName=WorldSortingLayers.Ground;backdrop.sortingOrder=-50;
                var light=Child(room.transform,"Indoor light",FloorPoint(768,512)).gameObject.AddComponent<SpriteRenderer>();
                light.sprite=atmosphere;light.sortingLayerName=WorldSortingLayers.Roof;light.sortingOrder=20;
                var sr=Child(room.transform,"Floor",FloorPoint(h.left+h.width*.5f,h.top+h.height*.5f)).gameObject.AddComponent<SpriteRenderer>();
                sr.sprite=floor.Values.Single();sr.sortingLayerName=WorldSortingLayers.Ground;
                var scenery=Child(room.transform,"Furnishings",Vector2.zero);
                foreach(var f in h.frames)
                {
                    var p=FloorPoint(f.left+f.w*.5f,f.foot);
                    var actor=Child(scenery,f.name,p);
                    var group=actor.gameObject.AddComponent<SortingGroup>();group.sortingLayerName=WorldSortingLayers.World;
                    var draw=Child(actor,"Paint",FloorPoint(f.left+f.w*.5f,f.top+f.h*.5f)-p).gameObject.AddComponent<SpriteRenderer>();
                    draw.sortingLayerName=WorldSortingLayers.World;draw.sprite=props[f.name];
                }
                var solid=Child(room.transform,"WalkableTerrain",Vector2.zero);
                foreach(var b in h.blocks){var c=solid.gameObject.AddComponent<BoxCollider2D>();c.offset=FloorPoint(b.x+b.w*.5f,b.y+b.h*.5f);c.size=new Vector2(b.w/Ppu,b.h/Ppu);}
                var entry=Child(room.transform,def.EntryAnchorId,FloorPoint(768,1024*.832f));
                var exit=Child(room.transform,def.ReturnAnchorId,FloorPoint(768,1024*.858f));
                var cexit=exit.gameObject.AddComponent<BoxCollider2D>();cexit.isTrigger=true;cexit.size=new Vector2(2.2f,2.9f);
                exit.gameObject.AddComponent<PrototypeTownInteriorExit>().Configure(h.id,def.EntryAnchorId,def.ReturnAnchorId);
                exit.gameObject.AddComponent<TownInteriorThreshold>().Configure(h.id,def.EntryAnchorId,def.ReturnAnchorId,null,true,Vector2.down);
                var planObject=Child(room.transform,"Floor plan",FloorPoint(.55f*1536,.839f*1024));
                var trigger=planObject.gameObject.AddComponent<CircleCollider2D>();trigger.isTrigger=true;trigger.radius=.65f;
                var planBounds=Rect.MinMaxRect(FloorPoint(h.frame.l,h.frame.b).x,FloorPoint(h.frame.l,h.frame.b).y,FloorPoint(h.frame.r,h.frame.t).x,FloorPoint(h.frame.r,h.frame.t).y);
                var planView=planObject.gameObject.AddComponent<PrototypeTownFloorPlan>();
                var planRooms=plan.rooms.Select(r=>new PrototypeTownFloorPlan.Room{id=r.id,pt=r.pt,en=r.en,locked=r.locked,hasWaypoint=r.waypoint!=null,
                    waypoint=r.waypoint!=null?FloorPoint(r.waypoint.x*1536,r.waypoint.y*1024):Vector2.zero,
                    area=Rect.MinMaxRect((r.l-h.frame.l)/(h.frame.r-h.frame.l),(r.t-h.frame.t)/(h.frame.b-h.frame.t),(r.r-h.frame.l)/(h.frame.r-h.frame.l),(r.b-h.frame.t)/(h.frame.b-h.frame.t))}).ToArray();
                planView.Configure(plan.pt,plan.en,plan.residentNames?.pt,plan.residentNames?.en,planBounds,planRooms,exit.GetComponent<PrototypeTownInteriorExit>());
                foreach(var c in plan.counters)
                {
                    var station=Child(room.transform,"Counter "+c.npc,FloorPoint(c.x*1536,c.y*1024));
                    var hit=station.gameObject.AddComponent<CircleCollider2D>();hit.isTrigger=true;hit.radius=.85f;
                    station.gameObject.AddComponent<PrototypeTownCounter>().Configure(c.npc);
                }
                foreach(var m in plan.markers)
                {
                    var mark=Child(room.transform,"Point "+m.kind,FloorPoint(m.x*1536,m.y*1024-11)).gameObject.AddComponent<SpriteRenderer>();
                    mark.sprite=markerSprite;mark.sortingLayerName=WorldSortingLayers.Roof;mark.sortingOrder=21;
                    if(m.kind=="locked")mark.color=new Color32(208,172,175,255);
                }
                var so=new SerializedObject(marker);
                so.FindProperty("_houseId").stringValue=h.id;so.FindProperty("_entryAnchor").objectReferenceValue=entry;so.FindProperty("_exitAnchor").objectReferenceValue=exit;
                var low=FloorPoint(h.frame.l-26,h.frame.b+54);var high=FloorPoint(h.frame.r+26,h.frame.t-84);
                so.FindProperty("_usableCenter").vector2Value=(low+high)*.5f;so.FindProperty("_usableSize").vector2Value=high-low;so.ApplyModifiedPropertiesWithoutUndo();
                var anchors=new List<TownInteriorInstance.NpcAnchorBinding>();
                foreach(var id in def.PrimaryIndoorProviderNpcIds.Concat(def.ResidentNpcIds).Distinct())
                {
                    var work=h.posts.FirstOrDefault(x=>x.id==id);var bed=h.beds.FirstOrDefault(x=>x.id==id);
                    var counter=h.frames.FirstOrDefault(f=>f.name.StartsWith("counter_"+id+"_",StringComparison.Ordinal));
                    var workPosition=work!=null?FloorPoint(work.x,work.y):counter!=null?FloorPoint(counter.left+counter.w*.5f,counter.foot-20):FloorPoint(735,1024*.79f);
                    var homePosition=bed!=null?FloorPoint(bed.x,bed.y):workPosition;
                    foreach(var pair in new[]{(id+"_work",workPosition),(id+"_home",homePosition)})
                    {
                        var anchor=Child(room.transform,pair.Item1,pair.Item2);
                        anchors.Add(new TownInteriorInstance.NpcAnchorBinding{NpcId=id,AnchorId=pair.Item1,Anchor=anchor});
                        if(pair.Item1.EndsWith("_work",StringComparison.Ordinal) && durations.TryGetValue(id,out var seconds))
                        {
                            var depth=anchor.gameObject.AddComponent<SortingGroup>();depth.sortingLayerName=WorldSortingLayers.World;
                            var art=Child(anchor,"Work pose",new Vector2(0,29/Ppu)).gameObject.AddComponent<SpriteRenderer>();
                            var poses=Enumerable.Range(0,6).Select(i=>people[id+"_"+i]).ToArray();
                            art.sprite=poses[0];art.sortingLayerName=WorldSortingLayers.World;art.enabled=false;
                            art.gameObject.AddComponent<PrototypeTownWorkPose>().Configure(art,poses,seconds);
                        }
                    }
                }
                marker.ConfigureNpcAnchors(anchors.ToArray());
                return PrefabUtility.SaveAsPrefabAsset(room,Folder+h.id+".prefab");
            }
            finally{Object.DestroyImmediate(room);}
        }

        private static Dictionary<string,Sprite> Import(string path,Frame[] frames,int atlasHeight,float ppu=Ppu)
        {
            var importer=(TextureImporter)AssetImporter.GetAtPath(path);
            importer.textureType=TextureImporterType.Sprite;importer.spriteImportMode=frames==null?SpriteImportMode.Single:SpriteImportMode.Multiple;
            importer.spritePixelsPerUnit=ppu;importer.filterMode=FilterMode.Point;importer.mipmapEnabled=false;
            importer.textureCompression=TextureImporterCompression.Uncompressed;importer.npotScale=TextureImporterNPOTScale.None;importer.maxTextureSize=4096;
            var settings=new TextureImporterSettings();importer.ReadTextureSettings(settings);
            settings.spriteAlignment=(int)SpriteAlignment.Center;settings.spriteMeshType=SpriteMeshType.FullRect;importer.SetTextureSettings(settings);
            if(frames!=null)
            {
                var factory=new SpriteDataProviderFactories();factory.Init();var provider=factory.GetSpriteEditorDataProviderFromObject(importer);provider.InitSpriteEditorDataProvider();
                var previous=provider.GetSpriteRects().ToDictionary(x=>x.name,x=>x.spriteID);
                var rects=frames.Select(f=>new SpriteRect{name=f.name,pivot=new Vector2(.5f,.5f),alignment=SpriteAlignment.Center,
                    rect=new Rect(f.u,atlasHeight-f.v-f.h,f.w,f.h),spriteID=previous.TryGetValue(f.name,out var id)?id:GUID.Generate()}).ToArray();
                provider.SetSpriteRects(rects);
                provider.GetDataProvider<ISpriteNameFileIdDataProvider>().SetNameFileIdPairs(rects.Select(r=>new SpriteNameFileIdPair(r.name,r.spriteID)));
                provider.Apply();
            }
            importer.SaveAndReimport();
            return AssetDatabase.LoadAllAssetsAtPath(path).OfType<Sprite>().ToDictionary(s=>s.name);
        }
    }
}
