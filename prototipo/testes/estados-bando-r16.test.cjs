'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna');require('../aldeia');require('../mochila');
const raw=fs.readFileSync('prototipo/evidencia/pos-correcoes/campanha-45-r15/partida-final.json','utf8');
function setup(){
 const s=E.carregar('campanha',{getItem:()=>raw}),a=s.adv;s.scene='cave';const f=a.visited[a.run+'-'+a.floor];
 const e=f.enemies.find(foe=>foe.pack&&foe.hp===foe.maxHp&&foe.hp>100);
 for(const foe of f.enemies)foe.sealed=foe!==e;
 s.x=e.x-.0005;s.y=e.y;a.target=e.id;s.mana=100;a.grace=a.clock+100;a.spell='spell_flame_cone';
 A.act(s,'av:magic');A.tick(s,.25);A.tick(s,.25);
 assert.ok(e.hp<e.maxHp&&e.periodic?.status_burn?.remaining>0,'o Cone de Chamas do grimório orgânico aplica queimadura');
 return {s,a,f,e};
}
function advance(s,seconds){for(let i=0;i<seconds*8;i++)A.tick(s,.125);}
function distance(s,e){return Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048);}
test('queimadura avança longe e sem linha de visão enquanto o andar está em jogo',()=>{
 const {s,f,e}=setup(),hp=e.hp;
 const p=f.enemies.find(foe=>distance(foe,e)>700&&!A.sight(s,foe,e)&&P.clear(foe.x,foe.y,f.nodes));assert.ok(p);
 Object.assign(s,{x:p.x,y:p.y});advance(s,5);assert.equal(e.periodic?.status_burn,undefined);assert.ok(e.hp<hp);
 const after=e.hp;advance(s,3);assert.equal(e.hp,after);
});
test('a mesma queimadura continua quando sete criaturas mais próximas ocupam a simulação de IA',()=>{
 const {s,a,f,e}=setup(),hp=e.hp;
 const p=Array.from({length:32},(_,i)=>({x:e.x+Math.cos(i*Math.PI/16)*140/3072,y:e.y+Math.sin(i*Math.PI/16)*140/2048})).find(p=>P.clear(p.x,p.y,f.nodes)&&A.sight(s,p,e));assert.ok(p);
 Object.assign(s,p);delete e.pending;e.next=a.clock+30;const near=f.enemies.filter(foe=>foe!==e&&foe.hp>0).slice(0,7);
 for(const foe of near){foe.x=s.x;foe.y=s.y;foe.next=a.clock+30;foe.sealed=false;}
 const burn=e.periodic.status_burn,count=burn.remaining;a.clock=burn.next-.125;A.tick(s,.125);assert.equal(burn.remaining,count-1);assert.ok(e.hp<hp);
});
test('um pulso letal longe do jogador paga o abate uma vez, inclusive após salvar e reabrir',()=>{
 const {s,a,f,e}=setup(),enemyId=e.id,type=e.type,initial=a.kills[type]||0;
 e.hp=1;const far=f.enemies.find(v=>distance(v,e)>700&&!A.sight(s,v,e));assert.ok(far);s.x=far.x;s.y=far.y;
 advance(s,2);assert.equal(e.hp,0);assert.equal(a.kills[type],initial+1);
 let data;assert.ok(E.salvar(JSON.parse(JSON.stringify(s)),'teste',{getItem:()=>null,setItem:(_,v)=>{data=v;}}));
 const resumed=E.carregar('teste',{getItem:()=>data}),xp=resumed.xp;
 advance(resumed,3);assert.equal(resumed.xp,xp);assert.equal(resumed.adv.kills[type],initial+1);
 const floor=resumed.adv.visited[resumed.adv.run+'-'+resumed.adv.floor];assert.equal(floor.enemies.find(v=>v.id===enemyId).hp,0);
});
