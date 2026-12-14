'use strict';
const A=require('../aventura'),E=require('../estado');require('../aldeia');require('../mochila');
const marked='skill_ranged_marked_prey',charged='skill_ranged_charged_shot';
function setup(rank=1){
  const s=E.novo(),a=s.adv;s.scene='cave';a.world=17;a.heading='right';s.level=12;s.x=.48;s.y=.50;
  a.right='weapon_bow_basic';a.durability[a.right]=80;s.bag.item_ammo_arrow_wood=12;s.energy=100;
  a.slots=[marked,charged,null,null];a.ranks.ranged_marked_prey=rank;a.ranks.ranged_charged_shot=1;
  const foe={id:'perto',type:'enemy_kobold_sentry',hp:1000,maxHp:1000,x:s.x+.02,y:s.y,phase:1,next:1e5};
  a.visited['1-1']={depth:1,enemies:[foe,{...foe,id:'longe',x:s.x+.04}],nodes:[],sites:[],trap:false,
    terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}},formations:[]}};
  return s;
}
const enemies=s=>s.adv.visited['1-1'].enemies;
function charge(seconds,energy){
  const s=setup(),a=s.adv;s.energy=energy;
  A.act(s,'av:slot:1');a.clock+=seconds;
  const text=A.act(s,'av:slot:1'),visual=A.effects(s).findLast(e=>e.art===charged&&e.kind==='magic');
  return {seconds,energy,billed:energy-s.energy,arrows:12-s.bag.item_ammo_arrow_wood,feedback:text,held:!!a.chargingSkill,
    reach:visual?.reachPx??null,damage:1000-enemies(s)[0].hp,cooldown:(a.cooldowns[charged]||0)>a.clock};
}
function marks(rank){
  const s=setup(rank),a=s.adv,[near,far]=enemies(s);a.target=far.id;A.act(s,'av:slot:0');
  const first=enemies(s).filter(e=>e.markedUntil>a.clock).map(e=>e.id);
  a.target=near.id;const baseline=setup(rank),control=enemies(baseline)[0];A.act(baseline,'av:light');A.act(s,'av:light');
  const shots={control:1000-control.hp,marked:1000-near.hp};
  const duration=near.markedUntil-a.clock;
  // Mova apenas a personagem. O alvo que antes estava longe passa a ser o mais próximo.
  s.x=far.x;s.y=far.y;a.cooldowns[marked]=0;A.act(s,'av:slot:0');
  return {rank,first,after:enemies(s).filter(e=>e.markedUntil>a.clock).map(e=>e.id),duration:duration||null,shots};
}
const run=()=>({charge:[[.1,100],[.2,100],[.65,100],[1.1,100],[1.1,18]].map(args=>charge(...args)),marks:[1,2,3].map(marks)});
module.exports={run,setup,charge,marks,enemies};
if(require.main===module)console.log(JSON.stringify(run(),null,2));
