'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const A=require('../aventura'),V=require('../aldeia'),P=require('../mochila'),F=require('../piso-caverna');
require('../mundo-dados');require('../mundo');
const raw=fs.readFileSync('prototipo/evidencia/pos-correcoes/campanha-45/partida-final.json','utf8');
const potion='item_consumable_potion_hp_small';
function run(floor,cap,position='original'){
  const s=JSON.parse(raw),a=s.adv;
  s.scene='town';V.act(s,'v:market:choose');V.act(s,'v:market:shop:shop_general_store');
  s.village.marketTab='sell';
  for(let i=0;i<15;i++)V.act(s,'v:market:sell:item_material_leather');
  s.village.marketTab='buy';const funds=s.gold;
  assert.equal(funds,167);
  for(let i=0;i<cap/40;i++)V.act(s,'v:market:buy:'+potion);
  assert.equal(s.gold,funds-cap);
  s.scene='cave';if(floor===19)A.act(s,'av:down');
  const f=a.visited[a.run+'-'+a.floor],nav={nodes:f.nodes};assert.equal(a.floor,floor);
  if(position!=='original'){
    const candidates=[];
    for(const foe of f.enemies.filter(e=>e.hp>0&&!e.sealed)){
      const route=Mundo.path(nav,s,foe);const point=route.at(-4);
      if(!point||Math.hypot((point.x-s.x)*3072,(point.y-s.y)*2048)<180)continue;
      const distances=f.enemies.filter(e=>e.hp>0&&!e.sealed).map(e=>Math.hypot((e.x-point.x)*3072,(e.y-point.y)*2048));
      if(Math.min(...distances)<22)continue;
      candidates.push({point,pressure:distances.filter(d=>d<=210).length});
    }
    candidates.sort((l,r)=>l.pressure-r.pressure);assert.ok(candidates.length>=2);
    Object.assign(s,(position==='grupo menor'?candidates[0]:candidates.at(-1)).point);
  }
  const start={x:s.x,y:s.y,foesWithin210:f.enemies.filter(e=>e.hp>0&&!e.sealed&&Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048)<=210).length};
  const initial=f.enemies.filter(e=>e.hp>0&&!e.sealed).length,startHp=s.hp;
  let steps=[],used=0,damage=0,ticks=0;
  for(;ticks<4800&&!a.dead;ticks++){
    const foes=f.enemies.filter(e=>e.hp>0&&!e.sealed);
    if(!foes.length)break;
    if(s.hp<=55&&s.bag[potion]){
      const old=s.hp;P.act(s,'pack:food:'+potion);if(s.hp>old)used++;
    }
    const distance=e=>Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048);
    const target=foes.filter(e=>A.sight(s,s,e)).sort((x,y)=>distance(x)-distance(y))[0];
    if(target){a.target=target.id;
      if(distance(target)<122&&ticks%3===0)A.act(s,'av:light');
      if(distance(target)<400&&ticks%12===0)A.act(s,'av:magic');
    }
    if(!target||distance(target)>55){
      if(!steps.length||ticks%20===0){
        const route=Mundo.combatRoute(s,foes.map(e=>({area:'battle',x:e.x,y:e.y,enemy:e.id})),nav);
        steps=route?.steps||[];
      }
      const p=steps[0];if(p){const d=distance(p),k=Math.min(1,15*A.speed(s)/(d||1));
        F.move(s,s.x+(p.x-s.x)*k,s.y+(p.y-s.y)*k,f.nodes,foes);if(distance(p)<3)steps.shift();
      }
    }
    const hp=s.hp;A.tick(s,.125);damage+=Math.max(0,hp-s.hp);
  }
  return {floor,cap,position,start,funds,initial,startHp,remaining:f.enemies.filter(e=>e.hp>0&&!e.sealed).length,used,damage,hp:s.hp,dead:a.dead,ticks,level:s.level,gold:s.gold,weapon:a.right,durability:a.durability};
}
const positions=process.argv.includes('--posicoes')?['original','grupo menor','grupo maior']:['original'];
const results=[18,19].flatMap(f=>positions.flatMap(p=>[0,160].map(cap=>run(f,cap,p))));
for(let i=0;i<results.length;i+=2)assert.deepEqual(results[i].start,results[i+1].start);
console.log(JSON.stringify(results,null,2));


