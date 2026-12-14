using UnityEngine;

namespace CindarsHope.Farm
{
    public static class PrototypeFarmSpace
    {
        public const float Width=76,Height=50;
        public static Vector2 FromArt(float x,float y)=>new Vector2(-40+x*Width/1500,25-y*Height/1000);
        public static Vector2 Normalized(Vector2 world)=>new Vector2((world.x+40)/Width,(25-world.y)/Height);
        public static int Room(Vector2 world)
        {
            var n=Normalized(world);float x=n.x*1500,y=n.y*1000;
            if(x>878&&x<1091&&y>=167&&y<301)return 1;
            if(x>1123&&x<1240&&y>=188&&y<304)return 2;
            return 0;
        }
        public static readonly Vector2 Grove=FromArt(412.5f,539);
        public static readonly Vector2 Rocks=FromArt(439,542);
        public static readonly Vector2 Shrine=FromArt(255,460), Shipping=FromArt(1168.5f,403);
        public static readonly Vector2 Mine=FromArt(348,152),TownRoad=FromArt(1396,474);
    }
}
