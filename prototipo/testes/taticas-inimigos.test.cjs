'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),D=require('../aventura-dados'),T=require('../taticas-inimigos');
const matrix=require('../matrizes-inimigos'),pack=require('../mochila');
function arena(type,pixels=140,level=1){
 const s={scene:'cave',day:1,hour:8,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.5,bag:{}};
 A.init(s);const a=s.adv;
 const e={id:'unit0',type,hp:100,maxHp:100,phase:1,level,next:0,x:s.x+pixels/caveWidth,y:s.y};
 const f={depth:level,enemies:[e],nodes:[],sites:[],trap:false,terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}},formations:[]}};
 a.floor=level;a.visited[a.run+'-'+level]=f;a.grace=0;
 return {s,a,e,f};
}
function advance(s,n){for(let i=0;i<n;i++)A.tick(s,.05)}
test('178 espécies com estratégia válida, nove matrizes correspondem aos assets de Unity',()=>{
 assert.deepEqual(matrix,require('./exportar-matrizes.cjs')());
 assert.deepEqual(Object.keys(D.enemies).filter(id=>!matrix.species[id]),['enemy_meteor_ooze_king']);
 for(const [type,d] of Object.entries(D.enemies))assert.equal(typeof T.tactics[T.role({type},d.move)],'function',type);
 assert.equal(T.resistance('enemy_undead_shambler').status_poison,0);
 assert.equal(T.resistance('enemy_ember_hound').status_bleed,1.5);
});
test('arqueiro mira à distância e recua depois de soltar, guarda aguarda e responde à provocação',()=>{
 const {s,e}=arena('enemy_thorn_archer',90);
 advance(s,1);assert.equal(e.pending?.id,'action_thorn_archer_ranged');
 const x=e.x;advance(s,18);assert.ok(e.x>x);
 const guard=arena('enemy_clockwork_guard',210),start=guard.e.x;
 advance(guard.s,8);assert.equal(guard.e.x,start);
 guard.e.provokedUntil=5;advance(guard.s,8);assert.ok(guard.e.x<start);
});
test('duas criaturas do mesmo bando fecham pelos lados opostos, sem depender do relógio de renderização',()=>{
 const {e,s,f}=arena('enemy_goblin_shredder',190);
 e.pack='p';e.y-=.008;
 const other={...e,id:'unit1',y:s.y+.008};f.enemies.push(other);
 const copy=JSON.parse(JSON.stringify(s)),y=e.y,y2=other.y;
 advance(s,5);advance(copy,5);
 assert.ok((e.y-y)*(other.y-y2)<0);
 assert.deepEqual(f.enemies.map(o=>[o.x,o.y]),A.view(copy).enemies.map(o=>[o.x,o.y]));
});
test('tambor fortalece aliado à distância e respeita recarga',()=>{
 const {e,s,f,a}=arena('enemy_orc_drummer',220);
 const other={...e,id:'unit1',type:'enemy_orc_grunt',x:e.x+.02,next:30};f.enemies.push(other);
 advance(s,1);assert.equal(e.pending?.id,'action_orc_drummer_special');
 advance(s,16);assert.ok(other.frenzyUntil>a.clock&&e.callReady>a.clock);
});
test('um golpe comum fica mais forte e mais frequente sem encurtar o alerta',()=>{
 function measure(level){
   const {e,s,a}=arena('enemy_orc_grunt',22,level);advance(s,1);
   const prep=e.pending.duration;
   for(let i=0;i<30&&e.pending;i++)advance(s,1);
   return {prep,damage:100-s.hp,cd:e.next-a.clock};
 }
 const low=measure(1),high=measure(100);
 assert.equal(low.prep,high.prep);assert.ok(high.damage>low.damage*2&&high.cd<low.cd);
 assert.ok(T.vitality(100)>140&&T.armor({level:100})>T.armor({level:1}));
});
test('cópias e muralha mantêm recarga individual enquanto a conjuradora continua lutando',()=>{
 for(const [type,uses,spell,key] of [['enemy_veilkin_witch',0,'witchMirrorVeil','mirrorReady'],['enemy_veilkin_pyromancer',2,'pyromancerWall','wallReady']]){
   const {s,a,e}=arena(type,65);e.uses=uses;
   advance(s,1);assert.equal(e.pending?.id,spell);
   for(let i=0;i<30&&e.pending;i++)advance(s,1);
   assert.ok(e[key]>a.clock+10&&e.next<a.clock+1);
   const copy=JSON.parse(JSON.stringify(s)),caster=copy.adv.visited['1-1'].enemies[0];
   for(let i=0;i<30&&!caster.pending;i++)advance(copy,1);
   assert.ok(caster.pending&&caster.pending.id!==spell&&caster[key]>copy.adv.clock);
 }
});
test('a marcha comum desacelera, e o terceiro atacante de outro bando abre espaço',()=>{
 const {s,e}=arena('enemy_stone_rat',160);
 const initial=e.x;advance(s,6);
 const step=(initial-e.x)*caveWidth;
 assert.ok(step>18&&step<22,'avanço em 300 ms '+step);
 const row=arena('enemy_stone_rat',25);
 const left={...row.e,id:'outro',x:row.s.x-25/caveWidth};
 const back={...row.e,id:'flanco',x:row.s.x,y:row.s.y+30/caveHeight,pack:'outro-bando'};
 row.f.enemies.push(left,back);
 advance(row.s,2);
 assert.ok(back.y>row.s.y+30/caveHeight);assert.ok(!back.pending);
 left.hp=row.e.hp=0;advance(row.s,12);
 assert.ok(back.pending||back.uses,'o flanco volta a atacar quando a frente desocupa');
});
test('a marcha em grupo exige aliado, a arrancada termina e a lentidão tem prioridade',()=>{
 const motion=require('../criaturas-animadas');
 function sample(type,clock,ally=false,slow=0){
   const d=D.enemies[type],e={id:'unit0',type,pack:'p',next:0,hp:100,slow};
   const group=ally?[e,{...e,id:'unit1'}]:[e];
   const intent=T.intent(e,d.move,.14,.03,false,clock,group);
   return T.speed(e,intent,motion.pace(type,d),clock,true);
 }
 const orc='enemy_orc_grunt',cat='enemy_cave_stalker_cat';
 assert.ok(sample(orc,1)<sample(orc,1,true)&&sample(orc,1,true)<121);
 const series=Array.from({length:64},(_,i)=>sample(cat,i*.05));
 assert.ok(Math.max(...series)>145&&Math.min(...series)<=124);
 assert.ok(series.filter(v=>v>125).length<=16);
 assert.ok(sample(cat,1,true,2)<25);
 assert.ok(sample('enemy_orc_warlord',1)<sample(cat,1));
});
test('veneno e queimadura sobrevivem à carga, renovação conserva pulso e antídoto só limpa toxinas',()=>{
 const {s,a,f}=arena('enemy_stone_rat');f.enemies=[];
 const dot=(status,next)=>({status,next,end:5,damage:4});
 a.dot=T.addDot(dot('status_poison',.2),dot('status_burn',.2),0);
 a.dot=T.addDot(a.dot,dot('status_burn',1),.1);
 const loaded=JSON.parse(JSON.stringify(s));advance(loaded,5);
 assert.equal(loaded.hp,92);assert.equal(loaded.adv.dot.other.length,1);
 loaded.bag.item_consumable_potion_antidote=1;
 pack.act(loaded,'pack:food:item_consumable_potion_antidote');
 assert.equal(loaded.adv.dot.status,'status_burn');assert.ok(!loaded.adv.dot.other);
});
