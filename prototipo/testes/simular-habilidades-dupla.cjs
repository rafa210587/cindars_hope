'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const grim=require('../grimorio'),av=require('../aventura');
const {width,height}=require('../piso-caverna');

// Obter a mesma API usada em combate, sem substituir regras de dano ou mira.
function combatApi(){
  const profile=grim.profile;
  try{
    grim.profile=(_s,_d,_rank,api)=>api;
    return av.grimProfile({},'C01',1);
  }finally{grim.profile=profile;}
}
const api=combatApi();
function simulate(key,id,dir){
  const kit=grim.kits.get(key),d=grim.catalog[id];
  const s={scene:'cave',day:1,hour:8,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
  av.init(s);
  s.village={party:[key],companionXp:{[key]:120000}};
  const a=s.adv;
  a.world=713;a.clock=30;a.right='weapon_sword_iron';a.durability[a.right]=1;
  const m={key,gear:{id:kit.weapon},dir,x:.5,y:.5};
  const theta=dir*Math.PI/4;
  // A4 mira o herói. Varie o alvo efetivo nos mesmos oito rumos do inimigo.
  if(id==='A4'){
    s.x=m.x+48*Math.cos(theta)/width;
    s.y=m.y+48*Math.sin(theta)/height;
  }
  const e={id:'alvo',type:'enemy_cave_bat',hp:10000,maxHp:10000,
    x:m.x+32*Math.cos(theta)/width,y:m.y+32*Math.sin(theta)/height};
  a.visited[a.run+'-'+a.floor]={depth:1,layout:1,enemies:[e],nodes:[],sites:[],shots:[],
    terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16},formations:[]}};
  assert.deepEqual(grim.unlocked(s,key),kit.ids);
  // Todas as demais técnicas em recarga para isolar a escolha da IA.
  const isolate=choice=>Object.fromEntries(kit.ids.filter(other=>other!==choice).map(other=>[other,a.clock]));
  const tactics={run:a.run,floor:a.floor,ready:0,last:isolate(id),arrows:12,charges:6};
  a.allyTactics={[key]:tactics};
  if(['N2','N4'].includes(id)){
    tactics.last=isolate('N1');
    assert.ok(grim.assist(s,m,e,api),'N1 indisponível');
    a.clock=tactics.ready;
    grim.advance(s,api);
    assert.equal(a.rites.echoes[key],1);
    tactics.last=isolate(id);
  }
  if(['M15','S05','S13','S16','S18','S21'].includes(id))s.hp=10;
  if(id==='S18')s.energy=10;
  if(id==='S05'||id==='S13')a.dot={status:id==='S05'?'status_bleed':'status_poison'};
  const hp=s.hp,enemyHp=e.hp;
  const aim=grim.self.has(id)?m:id==='A4'?s:{...e};
  const result=grim.assist(s,m,e,api);
  if(!d.fx){
    assert.equal(d.action,null);
    assert.equal(result,'');
    assert.equal(a.grimCasts?.length||0,0);
    return;
  }
  assert.ok(result,a.allyReason||'IA não lançou a técnica');
  assert.equal(result,kit.name+' · '+d.name);
  assert.equal(m.lastTechnique,id);
  assert.equal(tactics.last[id],a.clock);
  assert.ok(tactics.ready>a.clock);
  if(['N2','N4'].includes(id))assert.equal(a.rites.echoes[key],0);
  if(id==='L1')assert.ok(a.rites.buffs[id].until>a.clock);
  assert.equal(a.grimCasts.length,1);
  const q=a.grimCasts[0];
  assert.equal(q.id,id);assert.equal(q.ally,key);
  assert.deepEqual(q.from,{x:m.x,y:m.y});
  assert.deepEqual([q.x,q.y,q.target],[aim.x,aim.y,aim.id??null]);
  const impact=a.clock+grim.windMs(d)/1000;
  a.clock=impact-.001;grim.advance(s,api);
  assert.equal(q.step,0);
  for(let i=0;i<q.p.count;i++){
    a.clock=impact+grim.pulseDelay(q.p,i);
    grim.advance(s,api);
    assert.ok(q.step>i);
  }
  assert.equal(q.step,q.p.count);
  assert.equal(a.grimCasts,undefined);
  switch(id){
    case 'J1':case 'J2':case 'J3':case 'N4':
      assert.equal(a.rites.summons[key].id,id);
      assert.ok(a.rites.summons[key].until>a.clock);break;
    case 'S03':case 'S08':case 'O08':case 'D15':assert.ok(e.distracted>a.clock&&e.slow>a.clock);break;
    case 'L1':break; // Janela de defesa já conferida no lançamento.
    case 'A1':case 'A2':case 'A3':case 'N5':
      assert.ok(a.rites.buffs[id].until>a.clock);
      if(id==='N5')assert.equal(a.rites.buffs[id].target,e.id);
      break;
    case 'A4':case 'N6':assert.ok(a.rites.zones.some(z=>z.id===id&&z.until>a.clock));break;
    case 'D01':assert.ok(e.markedUntil>a.clock);break;
    case 'N2':assert.ok(e.distracted>a.clock);break;
    case 'M13':case 'S23':assert.ok(e.slow>a.clock);break;
    case 'M16':assert.ok(a.grace>a.clock);break;
    case 'O11':assert.ok(e.pitchUntil>a.clock&&e.slow>a.clock);break;
    case 'S01':case 'S15':
      assert.ok(a.revealUntil>a.clock);
      if(id==='S15')assert.ok(a.beaconUntil>a.clock);
      break;
    case 'M15':case 'S05':case 'S13':case 'S16':case 'S18':case 'S21':
      assert.ok(s.hp>hp);
      if(id==='S05'||id==='S13')assert.equal(a.dot,null);
      if(id==='S16')assert.ok(a.linkUntil>a.clock);
      if(id==='S18')assert.ok(s.energy>10&&tactics.breath);
      break;
    case 'O05':assert.ok(e.wetUntil>a.clock);break;
    case 'S06':case 'S11':assert.ok(a.retreatUntil>a.clock);break;
    case 'C08':assert.ok(e.provokedUntil>a.clock);break;
    case 'C03':case 'C23':case 'O01':case 'O10':case 'O16':case 'M06':case 'S10':
      assert.ok(a.barrier>0);
      if(id==='S10')assert.ok(a.camp.end>a.clock);
      break;
    case 'O13':assert.ok(e.conductorUntil>a.clock);break;
    default:assert.ok(d.damage&&e.hp<enemyHp,'sem dano');
  }
  if(['O01','O06','O10'].includes(id))assert.ok(a.durability[a.right]>1);
  return Number(e.hp<enemyHp);
}
// Compare níveis consecutivos com o treino já saturado (herói de nível 1).
// As passivas do aliado dão maestria geral ao básico e específica à escola.
function checkMastery(key,id){
  const kit=grim.kits.get(key),index=kit.ids.indexOf(id);
  const m={key,gear:{id:kit.weapon}};
  const s={scene:'cave',day:1,hour:8,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
  av.init(s);
  const active=kit.ids.filter(x=>grim.catalog[x].fx);
  function sample(level){
    s.village={party:[key],companionXp:{[key]:12*(level-1)**2}};
    assert.equal(grim.allyLevel(s,key),level);
    return {rank:grim.allyRank(s,key,id),basic:av.companionPower(s,m)/api.strike(s).damage,
      factors:active.map(x=>av.grimProfile(s,x,1,m).factor)};
  }
  for(const level of [grim.data.levels[index],grim.data.upgradeLevels[index]]){
    const before=sample(level-1),after=sample(level);
    assert.equal(after.rank-before.rank,1);
    assert.ok(Math.abs(after.basic-before.basic-.005)<1e-9,id+' básico');
    active.forEach((x,i)=>{
      const expected=grim.catalog[x].school===grim.catalog[id].school?.005:0;
      assert.ok(Math.abs(after.factors[i]-before.factors[i]-expected)<1e-9,id+' → '+x);
    });
  }
}
const passivas={npc_sael:['D04','S07','S17'],npc_gurd:['C09','O17','C19'],npc_brumdar:['O04','C09','O17']};
const rows=[['npc','id','nome','tipo','direcoes_ok','com_dano','maestria_I_II','falhas']];
let casts=0,passives=0,failed=0;
assert.equal(grim.kits.size,30);
for(const [key,kit] of grim.kits){
  const passiveIds=kit.ids.filter(id=>!grim.catalog[id].fx);
  if(passivas[key])assert.deepEqual(passiveIds,passivas[key]);
  assert.equal(passiveIds.length,3);
  assert.equal(new Set(kit.ids).size,15);
  assert.equal(kit.ids.length,15);
  for(const id of kit.ids){
    const d=grim.catalog[id],errors=new Map();
    let hits=0,ok=0;
    function record(dir,error){
      const msg=error.message.replace(/\s+/g,' ').trim();
      if(!errors.has(msg))errors.set(msg,[]);
      errors.get(msg).push(dir);
    }
    let mastery='';
    if(!d.fx){
      try{checkMastery(key,id);mastery='OK';}
      catch(error){record('maestria',error);mastery='FALHA';}
    }
    for(let dir=0;dir<8;dir++){
      try{
        const hit=simulate(key,id,dir);
        ok++;hits+=hit??0;
      }catch(error){record(dir,error);}
    }
    if(d.fx)casts+=ok;else passives+=ok;
    const detail=Array.from(errors,([msg,dirs])=>dirs.join('/')+' '+msg).join(' | ');
    if(detail){failed++;console.error(key,id,detail);}
    rows.push([key,id,d.name,d.fx?'ativa':'passiva',ok,hits,mastery,detail]);
  }
}
const folder=path.resolve(__dirname,'../evidencia/tecnicas-elenco');
fs.mkdirSync(folder,{recursive:true});
const quote=v=>'"'+String(v).replaceAll('"','""')+'"';
fs.writeFileSync(path.join(folder,'efeitos.csv'),rows.map(row=>row.map(quote).join(',')).join('\n')+'\n');
console.log({casts,passives,failed});
if(failed)process.exitCode=1;
