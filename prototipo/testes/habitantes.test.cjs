const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const D=require('../aldeia-dados.js');
require('../aldeia.js');
require('../mundo-dados.js');
const H=require('../habitantes-animados.js');
test('objetos de rua respeitam a direção, a marcha e o equipamento já pintado',()=>{
  function render(key,activity,dx,dy,moving){
    const {HabitantesAnimados:H,draws,paint:ctx}=require('./palco-elenco.cjs')();
    const a=H.body(key,'npc',{dx,dy,x:30,y:40,distance:8,moving},49,1.7);
    assert.ok(H.draw(ctx,{...a,activity},name=>name));return draws.filter(([src])=>typeof src==="string");
  }
  for(const walking of [true,false]){
    const front=render('npc_pip','deliver',0,1,walking),back=render('npc_pip','deliver',0,-1,walking);
    assert.equal(front.at(-1)[0],'arte/habitantes/oficios.png');
    assert.equal(back[0][0],'arte/habitantes/oficios.png');
    for(const [id,verb] of [['npc_liora','play'],['npc_tibbet','tend']]){
      assert.ok(render(id,verb,1,0,walking).every(([tex])=>tex!=='arte/habitantes/oficios.png'));
    }
  }
});
test('gestos de ofício acompanham a pausa e distinguem objetos do mesmo verbo',()=>{
  const sample=(key,activity,clock,moving=false)=>H.workPose({kind:'npc',key,activity,clock,moving});
  assert.notEqual(sample('npc_mella','trade',0).row,sample('npc_renko','trade',0).row);
  assert.notEqual(sample('npc_eiran','tend',0).row,sample('npc_tibbet','tend',0).row);
  assert.notEqual(sample('npc_brumdar','craft',0).row,sample('npc_mirela','craft',0).row);
  const profiles=require('../rotinas-cidade.js').profiles;
  for(const [key,profile] of Object.entries(profiles))for(const [verb] of [profile.work,profile.after]){
    assert.equal(sample(key,verb,1,true),null);
    const cycle=Array.from({length:100},(_,n)=>sample(key,verb,n*.05));
    assert.equal(new Set(cycle.map(p=>p.frame)).size,6);
    assert.ok(cycle.every(p=>Number.isFinite(p.reach)&&Number.isFinite(p.bend)));
  }
});
const {collision,interiorGeo}=require('../mundo.js');
function state(hour){return {scene:'town',day:1,hour,village:{herd:{}}};}
test('moradores apoiam os pés em piso caminhável ao percorrer sua rotina urbana',()=>{
  const vistos=new Set();
  for(const hour of [7,10,13,17,20]){
    const s=state(hour);
    for(let frame=0;frame<180;frame++){
      for(const actor of H.town(s,frame/6)){
        if(actor.kind!=='npc')continue;
        assert.ok(collision('town',actor.x/1536,actor.y/1024),actor.key+' às '+hour+'h');
        vistos.add(actor.key);
      }
    }
  }
  for(const id of ['npc_hund','npc_eiran','npc_sylveth'])assert.ok(vistos.has(id),id);
});
test('30 moradores usam os 25 recortes e mapeiam oito direções do NpcWalkAnimator',()=>{
  const base=path.join(__dirname,'..','arte','habitantes');
  const actors=fs.readdirSync(base).filter(i=>i.startsWith('npc_'));
  assert.equal(actors.length,30);
  for(const name of actors){
    const file=fs.readFileSync(path.join(base,name));assert.equal(file.readUInt32BE(16),480);assert.equal(file.readUInt32BE(20),480);
  }
  const expected=[[2,false],[1,true],[0,false],[1,false],[2,true],[4,false],[3,false],[4,true]];
  for(let i=0;i<8;i++){
    const pos={dx:Math.cos(i*Math.PI/4),dy:Math.sin(i*Math.PI/4),x:1,y:2,moving:true,distance:0};
    const frames=[];
    for(let j=0;j<5;j++){pos.distance=j*4;const npc=H.body('npc_renko','npc',pos,49,1);frames.push(npc.frame);assert.equal(npc.flip,expected[i][1]);}
    assert.deepEqual(frames,Array.from({length:5},(_,j)=>5*expected[i][0]+j));
    assert.equal(H.body('npc_renko','npc',{...pos,moving:false},49,1).frame,expected[i][0]*5);
  }
});
test('rebanho e visitantes seguem estado, direção e pausa sem escorregar',()=>{
  const s=state(8);s.village.visitor='npc_renko';s.village.herd={animal_cow:{},animal_chicken:{}};
  const actors=H.farm(s,0);
  assert.deepEqual(actors.filter(p=>p.kind==='animal').map(a=>a.bodyId),['animal_cow','animal_chicken']);
  assert(actors.some(a=>a.key==='npc_renko'));
  s.hour=10;assert(!H.farm(s,0).some(a=>a.key==='npc_renko'));
  const path=H.build([[0,0],[12,0],[12,-12],[0,-12]],12,[1,1,1,1]);
  assert.equal(H.travel(path,.5).x,6);
  const hold1=H.travel(path,1.2),hold2=H.travel(path,1.8);
  assert.equal(hold1.moving,false);assert.equal(hold2.x,hold1.x);assert.equal(hold2.y,hold1.y);
  for(const [dx,dy,start,flip] of [[1,0,10,false],[-1,0,10,true],[0,-1,6,false],[0,1,2,false]]){
    const animal=H.body('cow','animal',{dx,dy,x:0,y:0,moving:true,distance:0},36,0);
    assert.equal(animal.frame,start);assert.equal(animal.flip,flip);
  }
});
test('a rua, cada moradia e a visita têm uma única posição por NPC em cada hora',()=>{
  for(const hour of [0,4,7,10,15,19,21,23]){
    const s=state(hour);s.village.visitor='npc_renko';
    const occupied=new Map();
    const add=(space,actors)=>{for(const a of actors.filter(a=>a.kind==='npc')){
      assert(!occupied.has(a.key),hour+'h · '+a.key+' duplicado em '+occupied.get(a.key)+' e '+space);occupied.set(a.key,space);
    }};
    add('town',H.town(s,1));add('farm',H.farm(s,1));
    for(const id of Object.keys(D.homes)){
      const box=interiorGeo({house:id});
      const p={...s,house:id,scene:'interior'};
      const actors=H.interior(p,1,box,(x,y)=>collision('interior:'+id,x,y));
      for(const actor of actors){
        if(actor.activity==='sleep'){
          const bed=box.furniture.find(f=>f.name==='bed_'+actor.key);
          assert.ok(bed&&Math.hypot(actor.x-bed.x,actor.y-bed.y)<32,actor.key);
        }else assert(collision('interior:'+id,actor.x/1536,actor.y/1024,actor.privateRoom),actor.key);
      }
      add(id,actors);
    }
    for(const [id,space] of occupied)assert.equal(space,H.occupancy(s,id));
    if(hour===10){assert.equal(occupied.get('npc_renko'),'House_Residential_2');assert.equal(occupied.get('npc_tovin'),'House_Tovin');assert.equal(occupied.get('npc_mella'),'House_Bakery');assert.equal(occupied.get('npc_tibbet'),'town');assert.equal(occupied.get('npc_liora'),'town');}
    if(hour===23){assert.equal(occupied.get('npc_yael'),'town');assert.equal(occupied.get('npc_maelor'),'town');}
  }
});
test('o gato acompanha Eiran, com quadros próprios no movimento e em repouso',()=>{
  const s=state(10),seen=new Set();let sawWalk=false,sawIdle=false;
  for(let t=0;t<=35;t+=.12){
    const actors=H.town(s,t),cat=actors.find(a=>a.kind==='cat'),owner=actors.find(a=>a.key==='npc_eiran');
    assert(owner&&cat);const separation=Math.hypot(cat.x-owner.x,cat.y-owner.y);
    assert(separation>8&&separation<36);
    seen.add(cat.frame);if(cat.moving)sawWalk=true;else sawIdle=true;
  }
  assert(sawWalk&&sawIdle);assert(seen.size>=8);
  s.hour=23;assert(!H.town(s,0).some(a=>a.kind==='cat'));
});
test('o gato usa oito apoios por direção e prepara a saída antes de voltar a caminhar',()=>{
  const sheet=fs.readFileSync(path.join(__dirname,'..','arte','habitantes','gato.png'));
  assert.equal(sheet.readUInt32BE(16),18*48);assert.equal(sheet.readUInt32BE(20),5*48);
  const expected=[[2,false],[1,false],[0,false],[1,true],[2,true],[3,true],[4,false],[3,false]];
  expected.forEach(([row,flip],i)=>{
    const heading={x:0,y:0,dx:Math.cos(i*Math.PI/4),dy:Math.sin(i*Math.PI/4)};
    for(let j=0;j<8;j++){
      const current=H.body('gato','cat',{...heading,moving:true,distance:j*1.6+.01},24,0);
      assert.equal(current.frame,row*18+j);assert.equal(current.flip,flip);
    }
    // A pausa inteira mantém o mesmo ponto de contato com o piso.
    const poses=[[0,1.8,8],[.13,1.67,9],[.27,1.53,10],[.88,.92,12],[1.51,.29,14],[1.59,.21,15],[1.67,.13,16],[1.77,.03,17]];
    for(const [sinceStop,untilMove,col] of poses){
      const current=H.body('gato','cat',{...heading,moving:false,sinceStop,untilMove},24,0);
      assert.equal(current.frame,row*18+col);assert.equal(current.x,0);assert.equal(current.y,0);
    }
  });
});
test('Renko atende no próprio balcão e recolhe-se ao quarto depois do expediente',()=>{
  const house='House_Residential_2',m=require('../mundo.js'),g=m.interiorGeo({house});
  for(const [hour,name] of [[12,'counter_npc_renko'],[23,'bed_npc_renko']]){
    const s=state(hour);s.house=house;s.scene='interior';
    const actor=H.interior(s,1,g,(x,y)=>collision('interior:'+house,x,y)).find(a=>a.key==='npc_renko');
    const prop=g.furniture.find(f=>f.name===name);
    assert.ok(Math.hypot(prop.x-actor.x,prop.y-actor.y)<46);assert.equal(actor.moving,false);
    if(hour===23)assert.equal(g.roomAt(actor.x/1536,actor.y/1024),'bedroom');
  }
});
test('passada usa quinze fases e corrige o perfil individual nas oito direções',()=>{
  for(const key of ['npc_renko','npc_dagna','npc_pip']){
    for(let sector=0;sector<8;sector++){
      const phases=new Set();
      for(let i=0;i<15;i++)phases.add(H.gait(key,sector,(i+.01)*20/15).phase);
      assert.equal(phases.size,15);
      assert.deepEqual(H.gait(key,sector,20),H.gait(key,sector,0));
    }
  }
  assert.equal(H.gait('npc_pip',0,1).flip,true);
  assert.equal(H.gait('npc_renko',0,1).flip,false);
  assert.equal(H.gait('npc_dagna',7,1).flip,false);
});
test('o trabalho continua enquanto o morador permanece no posto',()=>{
  const s={...state(10),scene:'interior',house:'House_Blacksmith'};
  const geo=interiorGeo(s);
  const at=t=>H.interior(s,t,geo,(x,y)=>collision('interior:'+s.house,x,y))
    .find(a=>a.key==='npc_brumdar');
  const poses=Array.from({length:40},(_,i)=>at(8+i*.05));
  assert.ok(poses.every(a=>a.activity==='craft'&&!a.moving));
  assert.ok(new Set(poses.map(a=>H.workPose(a).contact)).size>6);
  s.hour=15.01;
  const moving=at(10);
  assert.ok(moving.moving);
  assert.equal(H.workPose(moving),null);
  for(let i=1;i<=50;i++)at(10+i*.5);
  const first=at(35),next=at(35.5);
  assert.ok(!first.moving&&first.activity==='examine');
  assert.notEqual(H.workPose(first).contact,H.workPose(next).contact);
});

test('moradores mantêm o porte relativo ao jogador ao trocar de cenário',()=>{
  assert.ok(H.porte('npc_gruta','farm')>H.porte('npc_alaric','farm'));
  for(const id of Object.keys(D.birthdays)){
    const altura=H.porte(id,'farm');
    assert.equal(H.porte(id,'town'),altura);
    assert.ok(Math.abs(H.porte(id,'interior')/52-altura/42)<1e-6,id);
  }
});

test('Hess e Sael têm a diagonal nordeste na última linha original',()=>{
  for(const id of ['npc_sael','npc_hess'])for(let phase=0;phase<20;phase++){
    const ne=H.gait(id,7,phase),no=H.gait(id,5,phase);
    assert.equal(Math.floor(ne.frame/5),4);
    assert.equal(no.frame,ne.frame);
    assert.equal(ne.flip,false);
    assert.equal(no.flip,true);
  }
});
