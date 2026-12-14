using System;
using System.Collections.Generic;
using System.Linq;
using UnityEngine;

namespace CindarsHope.Player.Movement
{
    // Plans a route over the collisions that the live character actually encounters.
    internal static class AtlasWalkPath
    {
        private const float Cell=.4f;
        internal static List<Vector2> Find(Rigidbody2D body, Rect bounds, Vector2 goal, float reach,Collider2D zone,out Vector2 nearest)
        {
            var start=body.position;nearest=start;float best=float.PositiveInfinity;
            var feet=body.GetComponents<Collider2D>().FirstOrDefault(c=>c.enabled&&!c.isTrigger);
            if(feet==null || !bounds.Contains(start) || !bounds.Contains(goal))return null;
            var offset=(Vector2)feet.bounds.center-start;
            var size=(Vector2)feet.bounds.size+Vector2.one*.035f;
            var filter=new ContactFilter2D{useTriggers=false};
            filter.SetLayerMask(Physics2D.GetLayerCollisionMask(feet.gameObject.layer));
            var hits=new Collider2D[16];
            var tested=new Dictionary<Vector2Int,bool>();
            Vector2 Point(Vector2Int node)=>start+(Vector2)node*Cell;
            bool Clear(Vector2Int node)
            {
                if(tested.TryGetValue(node,out var free))return free;
                var point=Point(node);
                free=bounds.Contains(point);
                if(free)
                {
                    int count=Physics2D.OverlapBox(point+offset,size,0,filter,hits);
                    free=count<hits.Length;
                    for(int i=0;i<count && free;i++)free=hits[i].attachedRigidbody==body || Physics2D.GetIgnoreCollision(feet,hits[i]);
                }
                tested[node]=free;return free;
            }
            var origin=Vector2Int.zero;
            var open=new SortedSet<(float estimate,int sequence,Vector2Int cell)>(
                Comparer<(float estimate,int sequence,Vector2Int cell)>.Create((a,b)=>{
                    int byScore=a.estimate.CompareTo(b.estimate);return byScore!=0?byScore:a.sequence.CompareTo(b.sequence);}));
            var costs=new Dictionary<Vector2Int,float>{{origin,0}};
            var parents=new Dictionary<Vector2Int,Vector2Int>();
            var visited=new HashSet<Vector2Int>();
            int sequence=0;
            open.Add((0,sequence,origin));
            while(open.Count>0)
            {
                var next=open.Min;open.Remove(next);
                var node=next.cell;
                if(!visited.Add(node))continue;
                var here=Point(node);
                var arrival=zone!=null?zone.ClosestPoint(here):goal;
                float distance=Vector2.Distance(here,arrival);
                if(distance<best){nearest=here;best=distance;}
                if(distance<=reach)
                {
                    var route=new List<Vector2>();
                    while(node!=origin){route.Add(Point(node));node=parents[node];}
                    route.Reverse();return route;
                }
                for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)
                {
                    if(x==0 && y==0)continue;
                    var delta=new Vector2Int(x,y);var neighbor=node+delta;
                    if(visited.Contains(neighbor)||!Clear(neighbor))continue;
                    if(x!=0 && y!=0 && (!Clear(node+new Vector2Int(x,0)) || !Clear(node+new Vector2Int(0,y))))continue;
                    float cost=costs[node]+(x!=0 && y!=0?1.414214f:1)*Cell;
                    if(costs.TryGetValue(neighbor,out var previous)&&previous<=cost)continue;
                    parents[neighbor]=node;costs[neighbor]=cost;
                    open.Add((cost+Vector2.Distance(Point(neighbor),goal),++sequence,neighbor));
                }
            }
            return null;
        }
    }
}
