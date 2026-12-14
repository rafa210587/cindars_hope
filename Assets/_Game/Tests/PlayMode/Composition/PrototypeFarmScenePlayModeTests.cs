using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Farm;
using CindarsHope.Save;
using CindarsHope.UI.Title;
using CindarsHope.World;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;

namespace CindarsHope.Tests.PlayMode.Composition
{
    public sealed class PrototypeFarmScenePlayModeTests
    {
        [UnityTest]
        public IEnumerator FarmArtAndRoutesUseThePrototypeLandmarks()
        {
            string folder=Path.Combine(Application.temporaryCachePath,"town-interior-save-tests",Guid.NewGuid().ToString("N"));
            void Isolate(Scene scene,LoadSceneMode mode)=>(GameBootstrap.Instance?.SaveManager as SaveManager)?.ConfigureTemporarySaveDirectoryForValidation(folder);
            SceneManager.sceneLoaded+=Isolate;
            try{yield return SceneManager.LoadSceneAsync("FarmScene");}finally{SceneManager.sceneLoaded-=Isolate;}
            yield return null;yield return null;
            var roots=SceneManager.GetActiveScene().GetRootGameObjects().ToDictionary(x=>x.name);
            var art=roots["VaalaraFarm"].transform;
            var ground=art.Find("Ground").GetComponent<SpriteRenderer>();
            Assert.AreEqual(1500,ground.sprite.rect.width);Assert.AreEqual(1000,ground.sprite.rect.height);
            Assert.AreEqual(63,art.Find("WorldObjects").childCount);
            Assert.AreEqual(13,art.Find("Interiors").childCount);
            Assert.Greater(art.Find("WalkableTerrain").GetComponents<BoxCollider2D>().Length,200);
            var player=roots["Player"].transform;
            var spawn=roots["SpawnPoints"].transform.Find("Spawn_farm_default");
            Assert.That(Vector2.Distance(spawn.position,PrototypeFarmSpace.FromArt(750,600)),Is.LessThan(.01));
            Assert.That(Vector2.Distance(roots["FarmResourceInteractables"].transform.Find("TreeResource_01").position,PrototypeFarmSpace.Grove),Is.LessThan(.01));
            Assert.That(Vector2.Distance(roots["FarmResourceInteractables"].transform.Find("RockResource_01").position,PrototypeFarmSpace.Rocks),Is.LessThan(.01));
            if(CampaignTitleView.Instance!=null && CampaignTitleView.Instance.IsOpen)CampaignTitleView.Instance.Close();
            var dir=Environment.GetEnvironmentVariable("CINDARS_SHEET_CAPTURE_DIR");
            if(!string.IsNullOrEmpty(dir))
            {
#if UNITY_EDITOR
                using(new CharacterSheetPlayModeTests.PortraitGameView(1280,800))
                {
                    for(int i=0;i<120 && Screen.width!=1280;i++)yield return null;
                    var clock=GameBootstrap.Instance.GameTimeManager;
                    var wallet=(CindarsHope.Player.PlayerManager)GameBootstrap.Instance.PlayerManager;
                    int previousGold=wallet.CurrentGold;bool ticking=clock.enabled;
                    int previousPhase=(int)clock.CurrentPhase;float previousTimer=clock.PhaseTimer;
                    try
                    {
                        wallet.SetGold(100);clock.enabled=false;clock.RestorePhaseState(0,0);
                        yield return BuyPanelComparisonPlayModeTests.CaptureStore(dir,"fazenda-jogavel.png");
                    }
                    finally {clock.RestorePhaseState(previousPhase,previousTimer);clock.enabled=ticking;wallet.SetGold(previousGold);}
                }
#endif
            }
            Physics2D.SyncTransforms();
            var visited=Reachable(spawn.position,player);
            void Route(string id,Vector2 position,float range=1.45f)
            {
                Assert.IsTrue(visited.Any(p=>Vector2.Distance(p,position)<=range),"Sem acesso pela malha física real: "+id+" "+position);
            }
            Route("Bosque",PrototypeFarmSpace.Grove);Route("Pedra",PrototypeFarmSpace.Rocks);
            Route("Fonte",PrototypeFarmSpace.Shrine);Route("Mina",PrototypeFarmSpace.Mine);
            Route("Cidade",PrototypeFarmSpace.TownRoad);Route("Remessas",PrototypeFarmSpace.Shipping);
            Route("Bancada",roots["CraftingStation_Workbench"].transform.position);
            Route("Forja",roots["CraftingStation_Forge"].transform.position);
            var house=roots["FarmHouse"].transform;
            var door=house.Find("Door").GetComponent<HouseDoorInteractable>();
            Route("Porta da casa",door.transform.position);
            Route("Píer",roots["FishingSpot"].transform.position);
            if(!door.IsOpen)door.Interact(player.gameObject);
            for(int i=0;i<150&&door.IsAnimating;i++)yield return null;
            Assert.IsTrue(door.IsOpen);
            Physics2D.SyncTransforms();visited=Reachable(spawn.position,player);
            Route("Baú",house.Find("FarmHouseChest").position);
            Route("Cama",house.Find("Bed").position);
            var body=player.GetComponent<Rigidbody2D>();
            body.position=PrototypeFarmSpace.FromArt(990,255);Physics2D.SyncTransforms();
            for(int i=0;i<4;i++)yield return new WaitForFixedUpdate();
            var floor=art.Find("Interiors/home-floor-0").GetComponent<SpriteRenderer>();
            Assert.IsTrue(floor.enabled,"Piso e móveis originais devem aparecer quando os pés cruzam a soleira.");
            var roof=art.Find("WorldObjects/structure-5").GetComponent<SpriteRenderer>();
            Assert.That(roof.color.a,Is.LessThan(.01f));
            body.position=spawn.position;Physics2D.SyncTransforms();
            for(int i=0;i<4;i++)yield return new WaitForFixedUpdate();
            Assert.IsFalse(floor.enabled);
            Assert.That(roof.color.a,Is.GreaterThan(.99f));
        }
        private static List<Vector2> Reachable(Vector2 spawn,Transform player)
        {
            const int width=229,height=151;
            var checkedCell=new bool[width,height];var positions=new List<Vector2>();var cells=new Queue<Vector2Int>();
            var filter=new ContactFilter2D{useTriggers=false};var hits=new List<Collider2D>();
            var start=new Vector2Int(Mathf.RoundToInt((spawn.x+40)*3),Mathf.RoundToInt((spawn.y+25)*3));
            void Visit(Vector2Int p)
            {
                if(p.x<0||p.y<0||p.x>=width||p.y>=height||checkedCell[p.x,p.y])return;
                checkedCell[p.x,p.y]=true;var world=new Vector2(-40+p.x/3f,-25+p.y/3f);
                Physics2D.OverlapCircle(world,.14f,filter,hits);
                if(hits.Any(c=>c!=null&&!c.isTrigger&&!c.transform.IsChildOf(player)))return;
                cells.Enqueue(p);positions.Add(world);
            }
            Visit(start);
            while(cells.Count>0)
            {
                var p=cells.Dequeue();Visit(p+Vector2Int.left);Visit(p+Vector2Int.right);Visit(p+Vector2Int.up);Visit(p+Vector2Int.down);
            }
            return positions;
        }
    }
}
