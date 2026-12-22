'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const grim=require('../grimorio'),av=require('../aventura'),group=require('../grupo-campanha');
const floorApi=require('../piso-caverna'),{width,height}=floorApi;
const dirs=['L','NE','N','NO','O','SO','S','SE'];
const base={scene:'cave',day:1,hour:8,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
av.init(base);
base.adv.world=713;
av.view(base);
const floor=base.adv.visited['1-1'],scout=floor.enemies.find(e=>e.type==='enemy_kobold_scout');
assert.equal(scout.hp,26);
const goblin=floor.enemies.find(e=>e.type==='enemy_goblin_grashnaar_scavenger');
assert(goblin);
// Preserve o terreno gerado e isole um batedor numa galeria livre.
floor.enemies=[scout];
function clearing(){
  for(let j=21;j<=43;j++)for(let i=23;i<67;i++){
    const x=(i+.5)/96,y=(j+.5)/64;
    let free=true;
    for(let dx=-64;free&&dx<=64;dx+=8)for(let dy=-64;dy<=64;dy+=8){
      if(!floorApi.clear(x+dx/width,y+dy/height,floor.nodes)){free=false;break;}
    }
    if(free)return {x,y};
  }
  throw Error('Galeria ausente');
}
const start=clearing();
function run(key,kit,id,dir,row){
  const s=structuredClone(base),a=s.adv,e=a.visited['1-1'].enemies[0];
  s.village={party:[key],companionXp:{[key]:120000},outfits:{}};
  const m=group.members(s)[0],angle=-dir*Math.PI/4;
  Object.assign(m,start,{arriving:false});
  assert.equal(m.gear.id,kit.weapon);
  a.clock=30;a.right='weapon_sword_iron';a.durability[a.right]=1;a.target=e.id;
  e.x=e.postX=m.x+29*Math.cos(angle)/width;
  e.y=e.postY=m.y+29*Math.sin(angle)/height;
  e.hp=e.maxHp=200;e.next=a.clock+10;
  s.x=e.x-28*Math.sin(angle)/width;s.y=e.y+28*Math.cos(angle)/height;
  s.hp=10;s.energy=10;
  const t={run:a.run,floor:a.floor,ready:0,last:{},arrows:12,charges:6};
  a.allyTactics={[key]:t};
  function launch(wanted,report){
    t.last=Object.fromEntries(kit.ids.filter(x=>x!==wanted).map(x=>[x,a.clock+10]));
    for(let n=0;n<40;n++){
      av.tick(s,.05);
      const q=a.grimCasts?.find(q=>q.ally===key);
      if(!q)continue;
      report.escolhida=q.id;report.alvo=q.target??(q.x===s.x&&q.y===s.y?'heroi':'aliado');
      report.rumo=dirs[(8-m.dir)%8];
      assert.equal(q.id,wanted);
      assert.equal(m.lastTechnique,q.id);
      assert.equal(report.rumo,dirs[dir]);
      assert.equal(t.last[wanted],a.clock);
      const target=grim.self.has(wanted)?m:wanted==='A4'?s:e;
      assert.equal(q.target,target.id??null);
      if(target!==e)assert.deepEqual([q.x,q.y],[target.x,target.y]);
      // Acompanhe somente este ataque até o último pulso.
      m.next=a.clock+10;
      report.previstos=q.p.count;
      for(let i=0;i<160&&q.step<q.p.count;i++)av.tick(s,.05);
      report.pulsos=q.step;
      assert.equal(q.step,q.p.count);
      assert.ok(!a.grimCasts?.includes(q));
      assert.ok(!a.dead);
      return;
    }
    throw Error(a.allyReason||'sem lançamento');
  }
  if(id==='N2'||id==='N4'){
    launch('N1',{});
    assert.equal(a.rites.echoes[key],1);
    m.next=t.ready;
    while(a.clock+.05<t.ready)av.tick(s,.05);
  }
  launch(id,row);
  if(id==='N2'||id==='N4')assert.equal(a.rites.echoes[key],0);
}
// Sem editar m.attack, restringir a barra ou fixar a técnica escolhida.
function decision(key,kit,dir,scenario){
  const s=structuredClone(base),a=s.adv,e=a.visited['1-1'].enemies[0];
  s.village={party:[key],companionXp:{[key]:120000},outfits:{}};
  const m=group.members(s)[0],angle=-dir*Math.PI/4;
  Object.assign(m,start,{arriving:false});
  a.clock=30;a.right='weapon_sword_iron';a.durability[a.right]=100;a.target=e.id;
  e.x=e.postX=m.x+29*Math.cos(angle)/width;
  e.y=e.postY=m.y+29*Math.sin(angle)/height;
  e.hp=e.maxHp=200;
  s.x=e.x-40*Math.sin(angle)/width;s.y=e.y+40*Math.cos(angle)/height;
  if(scenario==='finish')e.hp=3;
  if(scenario==='short'||scenario==='open'||scenario==='help'){
    e.recoverUntil=a.clock+(scenario==='short'?.5:1.42);e.next=e.recoverUntil;
  }
  if(scenario==='help')s.hp=10;
  if(scenario==='cooldown')a.allyTactics={[key]:{run:a.run,floor:a.floor,last:{},ready:a.clock+2,arrows:12,charges:6}};
  const before=e.hp;
  av.tick(s,.01);
  const attack=m.attack;
  assert.equal(m.gear.id,kit.weapon);
  assert.equal(attack.id,e.id);
  assert.equal(dirs[(8-m.dir)%8],dirs[dir]);
  const expected=scenario==='open'?'heavy':scenario==='free'||scenario==='help'?'skill':'light';
  assert.equal(attack.intent,expected,key+' '+scenario+' '+dir);
  while(a.clock<attack.impact){
    assert.equal(e.hp,before);assert(!m.lastTechnique);
    av.tick(s,.01);
  }
  if(expected==='skill'){
    assert(kit.ids.includes(m.lastTechnique),key+' '+scenario);
    const q=a.grimCasts.find(q=>q.ally===key);
    assert.equal(q.id,m.lastTechnique);
    assert.equal(a.allyTactics[key].last[q.id],a.clock);
    if(grim.catalog[q.id].damage)assert.equal(e.hp,before);
  }else{
    assert(e.hp<before);assert(!m.lastTechnique);
    assert.equal(Object.keys(a.allyTactics[key].last).length,0);
    const after=e.hp;
    av.tick(s,.05);assert.equal(e.hp,after);
  }
  return [key,dirs[dir],scenario,attack.intent,kit.weapon,attack.action,m.lastTechnique||'',Math.round((attack.impact-attack.start)*1000),before-e.hp];
}
// Sequência livre, sem alterar a recuperação do inimigo ou as recargas do aliado.
function encounter(key,dir,enemy){
  const s=structuredClone(base),a=s.adv,e=structuredClone(enemy);
  a.visited['1-1'].enemies=[e];
  s.village={party:[key],companionXp:{[key]:120000},outfits:{}};
  const m=group.members(s)[0];
  Object.assign(m,start,{arriving:false});
  a.clock=30;a.right='weapon_sword_iron';a.durability[a.right]=100;a.target=e.id;
  const range=/^weapon_(bow|staff|wand)_/.test(m.gear.id)&&key!=='npc_maelor'?64:29;
  const angle=-dir*Math.PI/4;
  e.x=e.postX=m.x+range*Math.cos(angle)/width;
  e.y=e.postY=m.y+range*Math.sin(angle)/height;
  s.x=e.x-40*Math.sin(angle)/width;s.y=e.y+40*Math.cos(angle)/height;
  e.hp=e.maxHp=200;
  let current=null;
  const seq=[];
  for(let i=0;i<300&&s.hp>0&&e.hp>0;i++){
    av.tick(s,.05);
    if(m.attack&&m.attack!==current){
      current=m.attack;
      assert.equal(current.id,e.id);
      assert.equal(m.gear.id,grim.kits.get(key).weapon);
      seq.push(current.intent);
    }
  }
  assert(seq.length>1,key);
  return [key,dirs[dir],seq.join(' '),e.hp,s.hp,e.type];
}
const encounters=[scout,goblin].flatMap(enemy=>[...grim.kits.keys()].flatMap(key=>dirs.map((_,i)=>encounter(key,i,enemy))));
for(const intent of ['light','heavy','skill']){
  const seen=encounters.filter(r=>r[2].split(' ').includes(intent));
  console.log(intent,seen.length,new Set(seen.map(r=>r[0])).size);
  assert.equal(new Set(seen.map(r=>r[0]+r[1])).size,240,intent);
}
const decisions=[];
for(const [key,kit] of grim.kits)for(let dir=0;dir<8;dir++){
  const sample=['short','open','free','finish','cooldown'];
  if(kit.ids.some(id=>grim.restore.has(id)||id==='S21'))sample.push('help');
  const rows=sample.map(t=>decision(key,kit,dir,t));
  assert(rows[1][7]>rows[0][7]&&rows[1][8]>rows[0][8],key+' carga '+dir);
  decisions.push(...rows);
}
let failed=0;
const rows=[];
assert.equal(grim.kits.size,30);
for(const [key,kit] of grim.kits){
  const active=kit.ids.filter(id=>grim.catalog[id].fx);
  assert.equal(active.length,12);
  for(const id of active)for(let dir=0;dir<8;dir++){
    const row={npc:key,id,direcao:dirs[dir],inimigo:scout.id,escolhida:'',rumo:'',alvo:'',pulsos:'',previstos:'',falha:''};
    try{run(key,kit,id,dir,row);}
    catch(error){
      row.falha=error.message.replace(/\s+/g,' ').trim();
      if(failed++<10)console.error(key,id,dirs[dir],row.falha);
    }
    rows.push(row);
  }
}
const folder=path.resolve(__dirname,'../evidencia/tecnicas-elenco');
fs.mkdirSync(folder,{recursive:true});
fs.writeFileSync(path.join(folder,'livre.csv'),'npc,rumo,sequencia,pv_inimigo,pv_heroi,inimigo\n'+encounters.map(r=>r.join(',')).join('\n')+'\n');
fs.writeFileSync(path.join(folder,'decisoes.csv'),'npc,rumo,cenario,decisao,arma,pose,tecnica,espera_ms,dano_inicial\n'+decisions.map(r=>r.join(',')).join('\n')+'\n');
console.log({decisoes:decisions.length});
const quote=v=>'"'+String(v).replaceAll('"','""')+'"';
fs.writeFileSync(path.join(folder,'caverna.csv'),[Object.keys(rows[0]),...rows.map(Object.values)].map(r=>r.map(quote).join(',')).join('\n')+'\n');
console.log({start,enemy:scout.type,ok:rows.length-failed,failed});
if(failed)process.exitCode=1;
