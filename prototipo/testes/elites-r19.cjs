'use strict';
const fs=require('node:fs');
const path=require('node:path');
const base=path.join(__dirname,'../evidencia/pos-correcoes');
const output=path.join(base,'campanha-45-r19/elites');
const source=path.join(base,'campanha-45-r18/partida-final.json');

function measure(raw,floor,seed,type,weapon,distance,mode,affix){
  const s=Estado.carregar('campanha',{getItem:()=>raw}),a=s.adv;
  s.scene='cave';a.floor=floor;a.world=seed;
  delete a.visited[a.run+'-'+floor];
  Aventura.view(s);
  const f=a.visited[a.run+'-'+floor],e=f.enemies.find(foe=>foe.type===type&&(affix===undefined||(foe.eliteAffix||null)===affix));
  if(!e)return null;
  const width=1536*PisoCaverna.escala,height=1024*PisoCaverna.escala;
  let center;
  for(let y=.25;y<.85&&!center;y+=.035){
    for(let x=.22;x<.80&&!center;x+=.025){
      const clear=(px,py)=>PisoCaverna.clear(x+px/width,y+py/height,f.nodes);
      if([-25,0,40,90,140,165].every(px=>[-30,0,30].every(py=>clear(px,py))))center={x,y};
    }
  }
  if(!center)throw Error('Corredor ausente');
  Object.assign(s,center);
  for(const foe of f.enemies)if(foe!==e)foe.sealed=true;
  Object.assign(e,{x:s.x+distance/width,y:s.y,postX:s.x+distance/width,postY:s.y,next:a.clock});
  Object.assign(a,{right:weapon,left:null,cooldowns:{},barrier:0,guard:0,grace:a.clock,conflict:null,target:e.id,heading:'right'});
  for(const key of ['dot','exposure','fonteExposure','fearUntil','chillUntil','zone','casting','lunarEncounter','spellBarrier','coating','battleRhythm','charge','chargingSkill','meals'])delete a[key];
  const limits=Aventura.limits(s);
  s.hp=limits.hp;s.energy=limits.energy;s.mana=limits.mana;
  a.durability[weapon]=a.weaponMax?.[weapon]||AventuraDados.weapons[weapon].durability;
  s.bag.item_ammo_arrow_wood=100;f.trap=false;f.shots=[];
  const start=a.clock,firstHp=e.hp;
  const round=n=>Math.round(n*100)/100;
  const events=[],record=(event,extra)=>events.push({t:round(a.clock-start),event,...extra});
  const dx=(p,q)=>Math.hypot((p.x-q.x)*width,(p.y-q.y)*height);
  const range0=round(dx(s,e));
  for(let i=0;i<(mode==='esperar'?240:400)&&e.hp>0&&!a.dead;i++){
    const previous=e.pending?.id,uses=e.uses||0,hp=s.hp,foeHp=e.hp;
    if(mode==='atacar'&&i%2===0&&Aventura.weaponTargetInReach(s,e.id))Aventura.act(s,'av:light');
    Aventura.tick(s,.05);
    if(e.hp<foeHp)record('dano-na-criatura',{hp:e.hp});
    if(!previous&&e.pending)record('preparo',{action:e.pending.id,range:round(dx(s,e))});
    if((e.uses||0)>uses)record('liberacao',{action:previous,range:round(dx(s,e))});
    if(s.hp<hp)record('dano-no-heroi',{hp:s.hp});
  }
  // O perigo Volátil pode atingir depois do abate. O relógio da morte para antes desta janela.
  const elapsed=round(a.clock-start);
  const atDeathHP=s.hp;
  if(e.hp===0)for(let i=0;i<20&&!a.dead;i++)Aventura.tick(s,.05);
  const first=event=>events.find(v=>v.event===event)?.t??null;
  const damage=first('dano-na-criatura');
  return {floor,seed,type,elite:!!AventuraDados.enemies[type].elite,weapon,range0,mode,center,
    id:e.id,affix:e.eliteAffix||null,initialHP:firstHp,finalHP:e.hp,heroLoss:limits.hp-s.hp,postDeathLoss:atDeathHP-s.hp,silence:a.silenceUntil||null,defeated:a.dead,elapsed,
    firstDamage:damage,ttk:e.hp===0&&damage!==null?round(elapsed-damage):null,firstWindup:first('preparo'),
    firstRelease:first('liberacao'),firstPlayerDamage:first('dano-no-heroi'),events};
}

async function affixPairs(evaluate,raw){
  const selected=[
    [1,'enemy_rune_shard','Volatile'],[1,'enemy_runic_warbeast','Warded'],[2,'enemy_gnomorin_rune_tinker','Vampiric'],
    [2,'enemy_oathless_shade','Armored'],[3,'enemy_mirror_adept','Frenzied']
  ];
  const pairs=[];
  for(const [seed,type,affix] of selected)for(const mode of ['atacar','esperar']){
    const args=[raw,65,seed,type,'weapon_sword_steel',36,mode];
    const trial=a=>evaluate('('+measure.toString()+')('+[...args,a].map(v=>JSON.stringify(v)).join(',')+')');
    const common=await trial(null),elite=await trial(affix);
    if(!common||!elite||common.id===elite.id)throw Error('Par incompleto '+affix);
    pairs.push({seed,type,affix,mode,common,elite});
  }
  fs.writeFileSync(path.join(output,'pares-de-afixos.json'),JSON.stringify(pairs,null,2)+'\n');
}
async function run({evaluate,errors}){
  const raw=fs.readFileSync(source,'utf8');
  const groups={65:['enemy_corrupted_orc_champion','enemy_gnome_gem_madcap','enemy_runic_warbeast'],
    80:['enemy_veilkin_voidassassin','enemy_ninrorin_phasewalker','enemy_drow_shadowblade']};
  const result=[];
  for(const [floorString,species] of Object.entries(groups)){
    const floor=Number(floorString);
    let accepted=0;
    for(let seed=1;seed<=25&&accepted<3;seed++){
      const runs=await evaluate('('+function(raw,floor,seed,species,fn){
        const result=[];
        for(const type of species){
          for(const [weapon,distance,mode] of [['weapon_sword_steel',36,'atacar'],['weapon_bow_meteoric',140,'atacar'],['weapon_staff_meteoric',36,'atacar'],['weapon_sword_steel',140,'esperar']]){
            const trial=fn(raw,floor,seed,type,weapon,distance,mode);
            if(trial===null)return [];
            result.push(trial);
          }
        }
        return result;
      }.toString()+')('+[JSON.stringify(raw),floor,seed,JSON.stringify(species),measure.toString()].join(',')+')');
      if(runs.length){result.push(...runs);accepted++;}
    }
    if(accepted!==3)throw Error('Faltaram sementes pareadas em '+floor);
  }
  if(errors.length)throw Error(errors.join('\n'));
  fs.mkdirSync(output,{recursive:true});
  const name=process.env.PROTO_ELITES_R19==='antes'?'antes':'depois';
  if(name==='depois')await affixPairs(evaluate,raw);
  fs.writeFileSync(path.join(output,name+'.json'),JSON.stringify(result,null,2)+'\n');
  console.log(result.length+' duelos isolados no Chromium: '+name);
}
module.exports=run;
