'use strict';
// node prototipo/testes/encontros-v16.cjs depois
// Comparação isolada. Os tipos, níveis e PV vêm do gerador da campanha.
const A=require('../aventura'),D=require('../aventura-dados'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const phase=process.argv[2]||'depois';
assert.ok(['antes','depois'].includes(phase));
const sha256=require('node:crypto').createHash('sha256').update(fs.readFileSync(require.resolve('../aventura'))).digest('hex');

const seed=713,dt=1/30,limit=30;
const cases=[
  [5,'grupo inicial',['goblin_scrounger','cracked_bone','mossling','stone_rat']],
  [8,'minichefe',['scrounger_king']],
  [9,'Matrona',['burrow_matron']],
  [10,'Rainha',['cave_mite_queen']],
  [15,'Rei meteórico',['meteor_ooze_king']],
  [20,'grupo misto',['thorn_archer','orc_nyx_stalker','cave_stalker_cat']],
  [20,'Patriarca',['fungal_patriarch']],
  [22,'Ruvash',['packlord_ruvash']],
  [24,'Tirano',['fungal_tyrant_sprout']],
  [30,'chefe de gelo',['rimelock_colossus']],
  [38,'Dupla do gelo',['glacier_maw','veilkin_witch']],
  [40,'Mandíbula',['glacier_maw']],
  [45,'grupo avançado',['orc_kaand_berserker','orc_kaand_ashcaller','lava_bulwark']],
  [50,'chefe de fogo',['cindershard_wyrm']],
  [60,'artifice',['gravedelver_artificer_lord']],
  [70,'guardião',['draconic_guardian']],
  [75,'dupla avançada',['draconic_wyrmling','drow_shadowblade']],
  [80,'porteiro',['abyssal_gatekeeper']],
  [90,'arauto',['void_herald']],
  [100,'chefe dragão',['draconic_elder']]
];
const weapons=Object.keys(D.weapons).filter(x=>!x.includes('_tool_')).map(x=>x.slice(7));
const px=(p,q)=>Math.hypot((p.x-q.x)*3072,(p.y-q.y)*2048);
function create(depth){
  const s={scene:'cave',day:1,hour:8,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
  A.init(s);s.adv.world=seed;s.adv.floor=depth;
  return s;
}
function group(depth,names){
  const s=create(depth);A.view(s);
  const enemies=s.adv.visited['1-'+depth].enemies;
  return names.map((name,i)=>{
    const type='enemy_'+name,e=enemies.find(x=>x.type===type);
    assert.ok(e,type);
    const x=s.x+[132,156,158,195][i]/3072,y=s.y+[0,-48,48,15][i]/2048;
    return {...e,x,y,postX:x,postY:y,pack:'teste'};
  });
}
function run(depth,base,weapon,style){
  const s=create(depth),a=s.adv,id='weapon_'+weapon,key='1-'+depth;
  const level=Math.min(45,Math.ceil(depth*.65));
  while(s.level<level)A.rewardXp(s,A.nextXp(s.level));
  for(let i=0;i<level-1;i++)A.act(s,'av:attribute:'+['constitution','strength','dexterity','breath'][i%4]);
  Object.assign(s,A.limits(s));a.right=id;a.left=null;a.durability[id]=100;s.bag.item_ammo_arrow_wood=100;
  const initial=structuredClone(base);
  const arena=a.visited[key]={depth,layout:depth,enemies:initial.slice(),nodes:[],sites:[],trap:false,
    terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}},formations:[]}};
  const reach=A.stats(s).find(row=>row.id==='reach').value;
  let blocks=0,dodges=0,release=0,swings=0,loss=0,spent=0,firstDamage=null,seconds=0,damage=0;
  const alive=()=>arena.enemies.filter(e=>e.hp>0&&!e.sealed&&!e.dead);
  const startHP=s.hp;
  for(let i=0;i<limit/dt&&!a.dead&&alive().length;i++){
    const target=alive().sort((x,y)=>px(s,x)-px(s,y))[0],dist=px(s,target);
    a.target=target.id;
    const inRange=A.weaponTargetInReach(s,target.id);
    const before=arena.enemies.map(e=>[e,e.hp]),hp=s.hp;
    if(release&&release<=a.clock){A.endGuard(s);release=0;}
    const threat=style==='ativo'&&alive().filter(o=>o.pending&&o.pending.at>a.clock&&o.pending.at-a.clock<=.115).sort((p,q)=>p.pending.at-q.pending.at)[0];
    if(threat&&!release&&!(a.grace>a.clock)){
      const ahead=threat.x>s.x?'right':'left';
      if((blocks>dodges||threat.pending.areas&&threat.pending.element!=='physical')&&(a.cooldowns.dodge||0)<=a.clock){
        a.heading=s.y>.59?'up':'down';
        A.act(s,'av:dodge');
        if(a.grace>a.clock)dodges++;
      }
      if(!(a.grace>a.clock)){
        a.heading=Math.abs(threat.x-s.x)*3072>Math.abs(threat.y-s.y)*2048?ahead:threat.y>s.y?'down':'up';
        A.act(s,'av:block');
        if(A.guardActive(s)){blocks++;release=threat.pending.at+.02;}
      }
    }
    if(!release&&inRange&&(a.cooldowns.weapon||0)<=a.clock+1e-8){
      const energy=s.energy;
      A.act(s,'av:'+(swings%2?'light':'heavy'));
      if(s.energy<energy){spent+=energy-s.energy;swings++;}
    }
    const retreat=style==='recuo'&&inRange&&dist<reach-3&&s.x>.19;
    if(!release&&dist>0&&(!inRange||retreat)){
      const step=Math.min(121*A.speed(s)*dt,Math.abs(dist-(reach-2)))*(retreat?-1:1);
      a.heading=(target.x>s.x)!==retreat?'right':'left';
      s.x+=step*(target.x-s.x)/dist;s.y+=step*(target.y-s.y)/dist;
    }
    A.tick(s,dt);seconds=(i+1)*dt;
    loss+=Math.max(0,hp-s.hp);
    for(const [enemy,n] of before)if(n>enemy.hp){damage+=n-enemy.hp;firstDamage??=+seconds.toFixed(3);}
  }
  return {blocks,dodges,depth,level,weapon,style,reach,startHP,swings,firstDamage,damage,spent,loss,
    seconds:+seconds.toFixed(2),remaining:alive().length,initialDown:initial.filter(e=>e.hp<=0).length,
    result:a.dead?'KO':alive().length?'timeout':'win'};
}
const scenarios=[],rows=[];
for(const [depth,label,names] of cases){
  const base=group(depth,names);
  scenarios.push({depth,label,enemies:base.map(e=>({type:e.type,hp:e.hp,level:e.level,boss:e.boss,mini:!!D.enemies[e.type].mini}))});
  for(const weapon of weapons)for(const style of ['fixo','recuo','ativo'])rows.push(run(depth,base,weapon,style));
  const set=rows.slice(-weapons.length*3);
  console.log(label,...['win','KO','timeout'].map(k=>k+'='+set.filter(r=>r.result===k).length));
}
assert.equal(rows.length,cases.length*weapons.length*3);
const output=key=>path.join(__dirname,'../evidencia/encontros-v16-'+key+'.json');
const round=n=>+n.toFixed(2);
function summary(batch){
  const mean=key=>round(batch.reduce((sum,r)=>sum+r[key],0)/batch.length);
  const wins=batch.filter(r=>r.result==='win');
  return {count:batch.length,win:wins.length,KO:batch.filter(r=>r.result==='KO').length,
    timeout:batch.filter(r=>r.result==='timeout').length,
    meanWinSeconds:wins.length?round(wins.reduce((n,r)=>n+r.seconds,0)/wins.length):null,
    meanHPLost:mean('loss'),meanStaminaConsumed:mean('spent'),meanAttacks:mean('swings')};
}
if(phase==='depois'&&fs.existsSync(output('antes'))){
  const before=JSON.parse(fs.readFileSync(output('antes'),'utf8'));
  const types=cases=>cases.map(c=>[c.depth,c.enemies.map(e=>e.type)]);
  assert.deepEqual(types(before.scenarios),types(scenarios),'Os encontros devem ser idênticos');
  const key=r=>[r.depth,r.level,r.weapon,r.style,r.startHP];
  assert.deepEqual(before.rows.map(key),rows.map(key),'Não variar os parâmetros dos duelos');
  console.log('antes',summary(before.rows));
}
console.log(phase,summary(rows));
fs.writeFileSync(output(phase),JSON.stringify({
  seed,phase,sha256,dt,limit,scenarios,summary:summary(rows),
  byWeapon:Object.fromEntries(weapons.map(k=>[k,summary(rows.filter(r=>r.weapon===k))])),
  byEncounter:cases.map(([depth,label],i)=>({depth,label,...summary(rows.slice(i*weapons.length*3,(i+1)*weapons.length*3))})),
  byDepth:Object.fromEntries(cases.map(([d])=>[d,summary(rows.filter(r=>r.depth===d))])),
  conditions:'Arena aberta, aproximação e postura fixa ou recuo, golpes pesados e leves alternados, ou resposta ativa com guarda e esquiva, sem poções ou skills. Sem normalização de PV ou dano dos inimigos. Nível do herói limitado a 45, pontos alternados entre constituição, força, destreza e fôlego. Tempo de vitória inclui todos os reforços.',
  rows
},null,2),{flag:phase==='antes'?'wx':'w'});
