'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {make,source,trace}=require('./minis-r23.cjs');
const plans={magic:{magic_mana_well:4,magic_arcane_edge:3,magic_fire_spark:3,magic_quick_channel:2,magic_ice_bind:1,magic_lightning_chain:2,magic_toxic_cloud:3,magic_elemental_ward:1},ranged:{ranged_steady_hand:4,ranged_marked_prey:3,ranged_long_sight:1,ranged_charged_shot:3,ranged_quick_nock:2,ranged_line_piercer:1},melee:{melee_iron_grip:2,melee_guarded_stance:2}};
const slots=['skill_magic_fire_spark','skill_magic_toxic_cloud','skill_magic_lightning_chain','skill_magic_elemental_ward'];
const hash=t=>crypto.createHash('sha256').update(t).digest('hex');
module.exports=async({load,evaluate,click,label,press,walk,until,sleep,capture,dir,errors,mode,trainingPlans=plans,bindings=slots,afterTraining})=>{
  const key='cindars-hope.web.v1.campanha',read=()=>evaluate('(()=>{const s=Estado.carregar("campanha");return {scene:s.scene,gold:s.gold,points:s.adv.points,respecs:s.adv.respecs,ranks:s.adv.ranks,slots:s.adv.slots,spell:s.adv.spell,grimoire:s.adv.grimoire,level:s.level,run:s.adv.run};})()');
  const write=(name,x)=>fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(x,null,2));
  const resume=async raw=>{await evaluate('localStorage.setItem('+JSON.stringify(key)+','+JSON.stringify(raw)+')');await load();await click('#start');};
  const getRaw=()=>evaluate('localStorage.getItem('+JSON.stringify(key)+')');
  const open=async(k,code)=>{if(await evaluate('!document.querySelector("#shade").hidden'))await click('#close');await press(k,code);};
  if(mode==='formacao'){
    const audit={originalHash:hash(source),purchases:[]};await resume(source);audit.before=await read();await open('m','KeyM');
    await label('Fonte de Anya');await until('document.querySelector("#shade").dataset.panel==="shrine"&&!document.querySelector("#shade").hidden',700);
    await label('Redistribuir pontos');await label('Confirmar redistribuição');audit.refund=await read();
    assert.equal(audit.before.gold-audit.refund.gold,250);assert.equal(audit.refund.points,37);write('redistribuicao',audit);
    await open('u','KeyU');
    for(const [tree,targets] of Object.entries(trainingPlans)){
      await click('#tree-'+tree);
      for(let pass=0;pass<8;pass++){
        let bought=0;
        for(const [node,desired] of Object.entries(targets)){
          const state=await read();if((state.ranks[node]||0)>=desired)continue;
          await evaluate('document.getElementById('+JSON.stringify('skill-'+node)+')?.click()');
          if(!await evaluate('!!document.querySelector("#skill-confirm:not(:disabled)")'))continue;
          await click('#skill-confirm');
          const next=await read();if(next.points===state.points-1){audit.purchases.push({tree,node,rank:next.ranks[node],remaining:next.points});bought++;}
        }
        if(!bought)break;
      }
      write('redistribuicao',audit);
    }
    const trained=await read();assert.deepEqual(trained.ranks,Object.assign({},...Object.values(trainingPlans)));assert.equal(trained.points,0);
    await click('#close');
    await until('Estado.carregar("campanha").mana>=140',700);
    await open('k','KeyK');
    for(const [i,id] of bindings.entries()){
      const picked=await evaluate('(()=>{const el=document.querySelectorAll(".preparation-slots select")['+i+'];if(!el||![...el.options].some(o=>o.value==='+JSON.stringify(id)+'))return false;el.value='+JSON.stringify(id)+';el.dispatchEvent(new Event("change",{bubbles:true}));return true;})()');
      assert.ok(picked,'Slot '+i);
    }
    if(afterTraining){audit.trained=await read();assert.deepEqual(audit.trained.slots,bindings);write('redistribuicao',audit);return afterTraining(await getRaw());}
    for(const [name,id] of [['barreira','spell_arcane_barrier'],['ruptura','senya_rupture'],['fogo','spell_fireball']]){
      await evaluate('(()=>{const el=document.querySelector("#prepared-spell");el.value='+JSON.stringify(id)+';el.dispatchEvent(new Event("change",{bubbles:true}));})()');
      const after=await read();assert.deepEqual(after.slots,slots);assert.equal(after.spell,id);
      audit[name]=after;fs.writeFileSync(path.join(dir,'maga-'+name+'-preparada.json'),await getRaw());
    }
    write('redistribuicao',audit);await capture('pos-correcoes/campanha-45-r23/duelos/preparo-da-maga');console.log('37 compras; 250 moedas; magias preparadas',audit.barreira.ranks);return;
  }
  const fireOnly=mode==='formacao-fogo',extended=mode==='formacao-estendida',results=[];
  if(fireOnly){
    await resume(fs.readFileSync(path.join(dir,'maga-ruptura-preparada.json'),'utf8'));await open('k','KeyK');
    await evaluate('(()=>{const el=document.querySelector("#prepared-spell");el.value="spell_fireball";el.dispatchEvent(new Event("change",{bubbles:true}));})()');
    assert.equal((await read()).spell,'spell_fireball');fs.writeFileSync(path.join(dir,'maga-fogo-preparada.json'),await getRaw());
  }
  for(const floor of [68,70])for(const rotation of (extended?['barreira','ruptura','fogo']:fireOnly?['fogo']:['barreira','ruptura'])){
    const raw=fs.readFileSync(path.join(dir,'maga-'+rotation+'-preparada.json'),'utf8');
    await load();const cfg=await evaluate('(()=>{const {s,e,f}=('+make.toString()+')('+[raw,floor,'magia'].map(a=>JSON.stringify(a)).join(',')+');Estado.salvar(s,"campanha");return {id:e.id,gear:s.adv.right,worn:s.adv.worn,points:s.adv.points,spell:s.adv.spell,slots:s.adv.slots,place:[s.x,s.y],population:f.enemies.length};})()');
    await load();await evaluate('('+trace.toString()+')('+JSON.stringify(cfg.id)+',true,'+(extended?36:18)+')');await click('#start');await until('!!mini23.last');
    assert.equal(await evaluate('mini23.first.mana'),140);
    const inputs=[];let lastDodge=-1,first=true;
    for(let i=0;i<180;i++){
      const v=await evaluate('({done:mini23.done,panel:document.querySelector("#shade").hidden?"":document.querySelector("#shade").dataset.panel,...mini23.last})');if(v.done||v.panel==='corpse')break;
      if(!first&&!v.casting){
        await walk(v.escape,100);inputs.push({t:v.clock,k:v.escape});
        if(v.soon!=null&&v.soon<.38&&v.vigor>=10&&v.clock-lastDodge>1.4){await press(' ','Space');inputs.push({t:v.clock,k:'Space'});lastDodge=v.clock;}
      }
      let key=null;
      if(!v.casting){
        if(v.spellReady&&(rotation==='fogo'?v.mana>=25:rotation==='ruptura'?v.mana>=46:!v.barrier&&v.mana>=20))key='f';
        else if(v.slotReady[1]&&v.mana>=18&&v.distance<=110)key='2';
        else if(v.slotReady[2]&&v.mana>=20&&v.nearby>=2)key='3';
        else if(v.slotReady[0]&&v.mana>=10)key='1';
        else if(v.slotReady[3]&&!v.wardHits&&v.mana>=18&&v.hp<70)key='4';
        else if(v.distance<48&&v.vigor>=12)key='x';
      }
      if(key){await press(key,key==='f'?'KeyF':key==='x'?'KeyX':'Digit'+key);inputs.push({t:v.clock,k:key});}
      first=false;await sleep(115);
    }
    const data=await evaluate('({first:mini23.first,last:{...mini23.last,hp:mini23.hero.hp,dead:mini23.hero.adv.dead},events:mini23.events,rows:mini23.rows})');
    results.push({floor,rotation,cfg,inputs,hash:hash(raw),...data});write(extended?'maga-segunda-passagem':fireOnly?'maga-fogo':'maga-especializada',results);console.log(floor,rotation,data.last.hp,data.last.foe,(data.last.clock-data.first.clock).toFixed(2));
  }
  if(errors.length)throw Error(errors.join('\n'));
};
