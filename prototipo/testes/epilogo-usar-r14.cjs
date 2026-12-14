'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado'),M=require('../mochila'),P=require('../procedencia');require('../aldeia');
const checkpoint=fs.readFileSync('prototipo/evidencia/pos-correcoes/campanha-45-r12/antes-da-escolha.json','utf8');
const restore=raw=>E.carregar('campanha',{getItem:()=>raw});
function reload(s){let raw;assert.ok(E.salvar(JSON.parse(JSON.stringify(s)),'teste',{getItem:()=>null,setItem:(_,v)=>{raw=v;}}));return restore(raw);}
const store='item_material_bromecian_alloy';
const floor=s=>s.adv.visited[s.adv.run+'-'+s.adv.floor];
let s=restore(checkpoint);
// Isola a primeira unidade de exposição da corrupção anterior adquirida contra monstros.
s.adv.corruption=0;E.dispatch(s,'av:ending:use');E.dispatch(s,'av:confirmEnding');
const msg=E.dispatch(s,'av:ithryndor');assert.match(msg,/confronto final/);
const boss=floor(s).enemies.find(e=>e.type==='boss_ithryndor');assert.ok(boss.hp>32);
s.x=boss.x;s.y=boss.y;s.adv.target=boss.id;
const phases=new Set();
for(let i=0;i<300&&boss.hp>0&&!s.adv.dead;i++){
  phases.add(boss.phase);A.act(s,'av:light');A.tick(s,.1);
}
assert.equal(boss.hp,0);assert.deepEqual([...phases],[1,2,3,4]);assert.ok(s.adv.branchDone);
s=reload(s);assert.equal(s.adv.ending,'use');
s.scene='town';
const full=reload(s),stone='item_material_stone',stack=M.item(stone).stack;
full.bag={[stone]:stack*full.pack.length};full.pack=full.pack.map(()=>({id:stone,n:stack}));P.create(full);
assert.match(E.dispatch(full,'av:aftermath'),/Mochila cheia/);
assert.equal(full.adv.corruption,0);assert.notEqual(full.adv.epilogueDay,full.day);
const initial=s.bag[store]||0;E.dispatch(s,'av:aftermath');
assert.equal(s.adv.corruption,1);assert.equal(s.bag[store],initial+1);
s=reload(s);E.dispatch(s,'av:aftermath');assert.equal(s.bag[store],initial+1);assert.equal(s.adv.corruption,1);
function arriveByFarm(state){state.scene='farm';state.scene='cave';A.view(state);A.arrive(state);}
function isolate(state){
  const f=floor(state);for(const foe of f.enemies)foe.sealed=true;
  f.trap=false;f.shots=[];state.adv.barrier=0;state.hp=A.limits(state).hp;
}
function ticks(state,n){for(let i=0;i<n;i++)A.tick(state,.125);}
function observe(state){
  const entryHp=state.hp;
  ticks(state,16);assert.equal(state.hp,entryHp,'graça inicial');
  ticks(state,8);assert.equal(state.hp,entryHp-1,'primeiro pulso ao terminar a graça mais 1s');
  state=reload(state);ticks(state,8);assert.equal(state.hp,entryHp-2,'recarga mantém o segundo pulso');
  ticks(state,12);assert.equal(state.hp,entryHp-2,'a recarga não rearma a exposição');
}
const map=reload(s);arriveByFarm(map);isolate(map);observe(map);
function checkpointVisit(state,n){state.scene='cave';E.dispatch(state,'av:check:'+n);assert.equal(state.adv.floor,n);}
const returned=reload(s);checkpointVisit(returned,95);isolate(returned);observe(returned);
const fresh=reload(s);delete fresh.adv.visited[fresh.adv.run+'-15'];checkpointVisit(fresh,15);isolate(fresh);observe(fresh);
const poisoned=reload(s);poisoned.adv.dot={status:'status_poison',end:poisoned.adv.clock+10,next:poisoned.adv.clock+3,damage:3};
checkpointVisit(poisoned,95);assert.equal(poisoned.adv.dot.status,'status_poison','a entrada não substitui o veneno ativo');
const capped=reload(s);capped.adv.corruption=20;checkpointVisit(capped,95);isolate(capped);
const beforeCap=capped.hp;ticks(capped,16*8);assert.equal(beforeCap-capped.hp,12);
const clean=reload(s);clean.adv.ending='protect';checkpointVisit(clean,95);isolate(clean);
const unexposed=clean.hp;ticks(clean,6*8);assert.equal(clean.hp,unexposed);
s.scene='farm';E.dispatch(s,'v:bed:sleep');s.scene='town';E.dispatch(s,'av:aftermath');
assert.equal(s.adv.corruption,2);assert.equal(s.bag[store],initial+2);
console.log(JSON.stringify({mode:'Cópias isoladas do checkpoint antes da escolha; duelo com comandos de combate. Percursos por entrada do mapa, marco visitado e marco preparado inédito.',ending:s.adv.ending,branchDone:s.adv.branchDone,maxBossHP:boss.maxHp,phases:[...phases],alloyPerDay:1,sameDaySecondGrant:0,fullBagKeptDayAndCorruption:true,corruptionAfterSecondDay:2,mapArrivalDamage:2,visitedCheckpointDamage:2,newCheckpointDamage:2,capAt20Stacks:12,protectedEndingDamage:0,loadDidNotRearm:true,retainedPoison:true},null,2));
