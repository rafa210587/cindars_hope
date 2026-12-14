using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using CindarsHope.Cave;
using CindarsHope.Cave.Resources;
using CindarsHope.Combat;
using CindarsHope.Farm;
using CindarsHope.Foundation;
using CindarsHope.Interaction;
using CindarsHope.Localization;
using CindarsHope.NPC;
using CindarsHope.NPC.Schedule;
using CindarsHope.Player;
using CindarsHope.SceneManagement;
using CindarsHope.World;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace CindarsHope.UI.Runtime
{
    internal sealed class AtlasWalkDestination
    {
        [Serializable] private sealed class Row { public string id,pt,en,path; public float x,y; }
        [Serializable] private sealed class Catalog { public Row[] farm,town; }
        private static Catalog _catalog;
        internal readonly string Id,Label;
        private readonly Vector2 _position;
        private readonly Component _target;
        private readonly bool _activate;
        private readonly HouseDoorInteractable _via;
        private readonly bool _available;
        internal bool Available=>_available;

        private AtlasWalkDestination(string id,string pt,string en,Vector2 position,Component target=null,bool activate=true,HouseDoorInteractable via=null,bool available=true)
        {Id=id;Label=LocalizationService.Text(pt,en);_position=position;_target=target;_activate=activate;_via=via;_available=available;}

        internal static List<AtlasWalkDestination> For(Scene scene,Vector2 player)
        {
            var choices=new List<AtlasWalkDestination>();
            var roots=scene.GetRootGameObjects();
            IEnumerable<T> All<T>() where T:Component=>roots.SelectMany(root=>root.GetComponentsInChildren<T>());
            Transform At(string path)
            {
                if(string.IsNullOrEmpty(path))return null;
                string[] parts=path.Split(new[]{'/'},2);
                var root=roots.FirstOrDefault(r=>r.name==parts[0]);
                return parts.Length==1?root?.transform:root?.transform.Find(parts[1]);
            }
            void Add(string id,string pt,string en,Component target,bool activate=true)
            {choices.Add(new AtlasWalkDestination(id,pt,en,target!=null?(Vector2)target.transform.position:player,target,activate,available:target!=null));}
            var interior=SceneManager.GetSceneByName("TownInteriorScene");
            if(interior.isLoaded)
            {
                var plan=interior.GetRootGameObjects().SelectMany(r=>r.GetComponentsInChildren<PrototypeTownFloorPlan>()).FirstOrDefault();
                Add("interior","Interior","Interior",plan);
                var furnishings=interior.GetRootGameObjects().SelectMany(r=>r.GetComponentsInChildren<Transform>()).ToList();
                foreach(var npc in All<NpcInteriorPresentationAdapter>().Where(n=>n.IsPresented))
                {
                    var shop=npc.GetComponent<NpcShopController>();
                    string name=shop?.NpcData?.DisplayName??npc.name.Replace("NPC_","");
                    var counter=shop?.NpcData==null?null:furnishings.FirstOrDefault(t=>t.name=="Counter "+shop.NpcData.NpcId);
                    Add(npc.name,name,name,counter!=null?(Component)counter:npc);
                }
                foreach(var item in furnishings)
                {
                    if(item.name.StartsWith("farm_registry_",StringComparison.Ordinal))Add("farm_registry","Registro da fazenda","Farm register",item,false);
                    else if(item.name.StartsWith("market_license_",StringComparison.Ordinal))Add("market_license","Licença de comércio","Market licence",item,false);
                }
                return choices;
            }
            if(scene.name==SceneNames.CaveRuntime)
            {
                Component Closest(IEnumerable<Component> components)=>components.OrderBy(c=>((Vector2)c.transform.position-player).sqrMagnitude).FirstOrDefault();
                Add("battle","Combate","Combat",Closest(EnemyHealth.ActiveInstances.Where(e=>e!=null&&!e.IsDead)),false);
                Add("mine","Mineração","Mining",Closest(ResourceNode.ActiveInstances.Where(n=>n!=null&&!n.IsDepleted)));
                var exits=All<CaveExitPortal>().ToList();
                Add("descent","Descer um andar","Descend a floor",exits.FirstOrDefault(e=>e.name.IndexOf("forward",StringComparison.OrdinalIgnoreCase)>=0));
                Add("ascent","Subir um andar","Ascend a floor",exits.FirstOrDefault(e=>e.name.IndexOf("back",StringComparison.OrdinalIgnoreCase)>=0));
                Add("corpse","Recuperação","Recovery",Closest(All<CorpseInteractable>()));
                return choices;
            }
            bool farm=scene.name==SceneNames.Farm;
            if(!farm && scene.name!=SceneNames.Town)return choices;
            _catalog??=JsonUtility.FromJson<Catalog>(UnityEngine.Resources.Load<TextAsset>("VaalaraAtlas/WalkDestinations").text);
            var houseDoor=farm?At("FarmHouse/Door")?.GetComponentInChildren<HouseDoorInteractable>():null;
            foreach(var row in farm?_catalog.farm:_catalog.town)
            {
                var target=At(row.path);
                var point=farm?PrototypeFarmSpace.FromArt(row.x,row.y):new Vector2((row.x-.5f)*160,(.5f-row.y)*106.624f);
                if(row.id=="plots")target=All<FarmPlot>().OrderBy(p=>((Vector2)p.transform.position-point).sqrMagnitude).FirstOrDefault()?.transform;
                bool throughHouse=farm && ((PrototypeFarmSpace.Room(point)==1)!=(PrototypeFarmSpace.Room(player)==1)) && row.id!="farmhouse";
                choices.Add(new AtlasWalkDestination(row.id,row.pt,row.en,point,target,true,throughHouse?houseDoor:null));
            }
            foreach(var stall in All<CindarsHope.World.Events.FestivalStallInteractable>().Where(s=>s.CanInteract(null)))
                Add(stall.name,"Barraca do festival","Festival stall",stall,false);
            return choices;
        }

        internal bool Begin(PlayerController player,Rect bounds)
        {
            if(!Available)return false;
            var goal=_target!=null?(Vector2)_target.transform.position:_position;
            if(_via!=null && !_via.IsOpen)
                return player.WalkFromAtlas(_via.transform.position,bounds,1.25f,()=>{
                    if(!_via.CanInteract(player.gameObject))return;
                    _via.Interact(player.gameObject);
                    player.StartCoroutine(AfterDoor(player,bounds,goal));
                });
            return Walk(player,bounds,goal);
        }

        private IEnumerator AfterDoor(PlayerController player,Rect bounds,Vector2 goal)
        {
            while(_via!=null && _via.IsAnimating)yield return null;
            if(_via!=null && _via.IsOpen && player!=null && player.MoveInput.sqrMagnitude<.001f)Walk(player,bounds,goal);
        }

        private bool Walk(PlayerController player,Rect bounds,Vector2 goal)
        {
            var zone=_target!=null?_target.GetComponents<Collider2D>().FirstOrDefault(c=>c.enabled&&c.isTrigger):null;
            return player.WalkFromAtlas(goal,bounds,zone!=null?.5f:_target!=null || Id=="shrine"?1.05f:.55f,()=>{
                if(_target is EnemyHealth enemy && enemy!=null && enemy.isActiveAndEnabled && !enemy.IsDead &&
                    Vector2.Distance(player.transform.position,enemy.transform.position)>1.4f)
                {
                    Walk(player,bounds,enemy.transform.position);
                    return;
                }
                if(!_activate || _target==null || !_target.gameObject.activeInHierarchy)return;
                var interaction=_target.GetComponent<IInteractable>()??_target.GetComponentInChildren<IInteractable>();
                if(interaction==null || !interaction.CanInteract(player.gameObject))return;
                var component=interaction as Component;
                if(component==null)return;
                var contact=zone!=null?zone.ClosestPoint(player.transform.position):(Vector2)component.transform.position;
                if(Vector2.Distance(player.transform.position,contact)>(zone!=null?.65f:1.4f))return;
                var filter=new ContactFilter2D{useTriggers=false};var hits=new RaycastHit2D[12];
                int count=Physics2D.Linecast(player.transform.position,contact,filter,hits);
                for(int i=0;i<count;i++)
                {
                    var hit=hits[i].collider.transform;
                    if(!hit.IsChildOf(player.transform)&&!hit.IsChildOf(component.transform)&&!component.transform.IsChildOf(hit))return;
                }
                interaction.Interact(player.gameObject);
            },zone);
        }
    }
}
