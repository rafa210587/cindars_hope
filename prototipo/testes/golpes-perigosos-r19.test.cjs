'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura');
require('../aldeia');require('../mochila');
const species=['enemy_corrupted_orc_champion','enemy_construct_sentry'];
function trial(type,response,options={}){
  const s=E.novo(),a=s.adv,clock=12,depth=options.depth||65;
  Object.assign(s,{scene:'cave',x:.4,y:.42,hp:100,energy:100});
  Object.assign(a,{clock,world:41,run:1,floor:depth,grace:0,heading:'right',right:'weapon_sword_steel',worn:{}});
  const e={id:'1-'+depth+'-e3',type,level:depth,x:s.x+(options.distance||36)/caveWidth,y:s.y,hp:400,maxHp:400,phase:1,next:clock,uses:options.basic?0:1};
  if(options.frenzy)e.eliteAffix='Frenzied';
  a.visited['1-'+depth]={depth,enemies:[e],nodes:[],sites:[],trap:false,terrain:{formations:[],mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}}}};
  a.target=e.id;
  if(options.legacy)e.pending={id:'action_cave_leaper_special',form:6,element:'physical',x:s.x,y:s.y,at:clock+.45,duration:.45};
  A.tick(s,.025);
  if(options.firstTick)return e.pending?.id||null;
  const pending={...e.pending},start=a.clock;
  assert.ok(pending.id);let acted=false;
  while(a.clock<pending.at+.24){
    const left=pending.at-a.clock;
    if(!acted&&response==='sair'){
      // Deslocamento transversal em passos de 3 px a 120 px/s.
      if((s.y-.42)*caveHeight<100)s.y+=3/caveHeight;
    }else if(!acted&&(response==='guarda'||response==='costas')&&left<.5){
      if(response==='costas')a.heading='left';
      A.act(s,'av:block');A.holdGuard(s);acted=true;
    }else if(!acted&&left<.10&&response==='perfeita'){
      A.act(s,'av:block');A.holdGuard(s);acted=true;
    }else if(!acted&&left<.10&&response==='esquiva'){
      a.heading='up';A.act(s,'av:dodge');acted=true;
    }
    A.tick(s,.025);
  }
  return {type,response,action:pending.id,warn:pending.duration,initialHP:100,damage:100-s.hp,energy:Math.round(s.energy),radius:pending.radiusPx,width:pending.beamWidth,missWindow:e.chargeMissUntil?Math.round((e.chargeMissUntil-pending.at)*100)/100:0,nextIn:Math.round((e.next-a.clock)*100)/100,clock:start,seed:a.world};
}
const matrix=()=>species.flatMap(type=>['falha','guarda','costas','perfeita','esquiva','sair'].map(response=>trial(type,response)));
for(const type of species)test('falha, guarda, esquiva e saída do especial de '+type,()=>{
  const [fail,guard,back,parry,dodge,escape]=matrix().filter(r=>r.type===type);
  assert.ok(fail.damage>=45&&fail.damage<85,JSON.stringify(fail));
  assert.ok(guard.damage<fail.damage&&guard.energy<fail.energy);
  assert.equal(back.damage,fail.damage);assert.equal(parry.damage,0);assert.equal(dodge.damage,0);assert.equal(escape.damage,0);
  assert.ok(fail.nextIn>3);assert.equal(trial(type,'falha',{frenzy:true}).warn,fail.warn);
  const basic=trial(type,'falha',{basic:true});assert.match(basic.action,/_melee$/);assert.ok(basic.damage>0&&basic.damage<fail.damage*.5);
});
if(process.env.PROTO_GOLPES_TABELA){
  const fs=require('node:fs'),folder=__dirname+'/../evidencia/pos-correcoes/campanha-45-r19/golpes-perigosos';
  fs.mkdirSync(folder,{recursive:true});fs.writeFileSync(folder+'/comparacao.json',JSON.stringify([...matrix(),...species.map(type=>trial(type,'falha',{basic:true}))],null,2)+'\n');
}
test('o bote do saltador no 15 trava a aterrissagem, respeita quatro tiles e abre contra-ataque em erro',()=>{
  const type='enemy_cave_leaper',options={depth:15,distance:124,basic:true};
  const tries=['falha','sair','esquiva'].map(response=>trial(type,response,options));
  const [fail,step,dodge]=tries;
  assert.equal(trial(type,'falha',{...options,distance:129,firstTick:true}),null);
  assert.match(trial(type,'falha',{...options,distance:128,firstTick:true}),/_special$/);
  for(const t of tries){assert.match(t.action,/_special$/);assert.equal(t.warn,.70);assert.equal(t.radius,24);}
  assert.equal(fail.damage,25);assert.equal(fail.missWindow,0);
  const frontal=trial(type,'guarda',options),costas=trial(type,'costas',options);
  assert.ok(frontal.damage<fail.damage);
  assert.equal(costas.damage,fail.damage,'O bote vem da posição de partida do saltador');
  for(const t of [step,dodge]){assert.equal(t.damage,0);assert.ok(t.missWindow>=1.5&&t.missWindow<1.53);}
  const basic=trial(type,'falha',{depth:15,basic:true,distance:28});assert.match(basic.action,/_melee$/);assert.ok(basic.damage>0&&basic.damage<fail.damage/2);
  const savedWindup=trial(type,'falha',{depth:15,distance:36,legacy:true});assert.equal(savedWindup.warn,.45);assert.equal(savedWindup.damage,8);
});
test('o pescador abissal arma a isca no 80, deixa sair da queda e expõe a mordida perdida',()=>{
  const type='enemy_deep_angler',options={depth:80,distance:76};
  assert.equal(trial(type,'falha',{...options,distance:84,firstTick:true}),null);
  const fail=trial(type,'falha',options);
  assert.equal(fail.action,'action_deep_angler_special');assert.equal(fail.warn,.85);
  assert.equal(fail.radius,24);assert.ok(fail.damage>=Math.round(60*1.24)&&fail.damage<=Math.round(70*1.24),String(fail.damage));
  assert.equal(trial(type,'costas',options).damage,fail.damage);
  assert.ok(trial(type,'guarda',options).damage<fail.damage);
  for(const response of ['esquiva','sair']){
    const result=trial(type,response,options);assert.equal(result.damage,0);
    assert.ok(result.missWindow>=1.65);
  }
});
test('Nova de Gelo revela por cinco segundos um pescador que ainda estava fora do alcance do bote',()=>{
  const s=E.novo(),a=s.adv;s.scene='cave';s.x=.5;s.y=.5;s.mana=100;
  Object.assign(a,{run:1,floor:80,clock:12,world:41,right:'weapon_staff_oak',spell:'spell_ice_nova'});
  a.grimoire.push(a.spell);a.durability[a.right]=80;
  const e={id:'1-80-e3',type:'enemy_deep_angler',level:80,x:.5+90/caveWidth,y:.5,hp:220,maxHp:220,phase:1,next:12};
  a.visited['1-80']={depth:80,enemies:[e],nodes:[],sites:[],trap:false,terrain:{formations:[],mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}}}};
  A.act(s,'av:magic');
  for(let i=0;i<50&&!e.lureRevealedUntil;i++)A.tick(s,.05);
  assert.equal(e.lureRevealedUntil,a.clock+5);assert.ok(e.hp<220);assert.ok(!e.pending);
});
