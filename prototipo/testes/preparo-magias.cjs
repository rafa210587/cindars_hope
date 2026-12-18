'use strict';
// O mesmo cenário roda no domínio em Node e no domínio carregado pelo Chromium.
function measure(A,D,id){
  const s={scene:'cave',day:1,hour:9,gold:100,hp:20,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
  A.init(s);const a=s.adv,d=D.spells[id];
  // Medir a conjuração sem que o alvo saia lateralmente do cone já apontado.
  const e={id:'bat',type:'enemy_cave_bat',hp:200,maxHp:200,x:.505,y:.60,phase:1,next:9999,distracted:9999};
  a.visited['1-1']={depth:1,layout:1,enemies:[e],nodes:[],sites:[],trap:false,
    terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}},formations:[]}};
  a.grimoire.push(id);a.spell=id;a.grace=30;
  // Mede a liberação da magia. Os projéteis só retiram vida ao final do voo.
  function applied(){return !!a.flyingSpells?.some(shot=>shot.id===id)||e.hp<200||s.hp>20||a.barrier>0||!!a.reactions?.[d.reaction];}
  A.act(s,'av:magic');
  const atInput=applied(),cost=100-s.mana;
  for(let i=1;i<Math.round(d.castTime*100);i++)A.tick(s,.01);
  const before=applied();
  A.tick(s,.01);
  return {id,castTime:d.castTime,cost,atInput,before,after:applied()};
}
module.exports=measure;
