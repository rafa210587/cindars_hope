'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function monitor(extended,far){
  const q=window.study34={actions:[],hits:[],ticks:[],last:null},tick=Aventura.tick,act=Aventura.act,seen=new WeakSet();
  q.state=s=>{
    const a=s.adv,f=a.visited['188-75'],packs=far?['188-75-b28']:extended?['188-75-b34','188-75-b39','188-75-b8']:['188-75-b34'],pack=f.enemies.filter(e=>packs.includes(e.pack)),targets=pack.filter(e=>e.hp>0),dist=e=>Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048);
    const by=(l,r)=>dist(l)-dist(r),e=targets.sort(by)[0],foes=f.enemies.filter(e=>e.hp>0&&Aventura.sight(s,s,e)).sort(by),danger=foes.filter(e=>dist(e)<140&&e.pending).sort((l,r)=>l.pending.at-r.pending.at)[0];
    const shade=document.querySelector('#shade'),commands=s.scene==='cave'&&!a.dead?Aventura.actions(s,'battle').filter(o=>!o.disabled).map(o=>o.id):[];
    return {t:a.clock,scene:s.scene,floor:a.floor,run:a.run,hp:s.hp,mana:s.mana,v:s.energy,x:s.x,y:s.y,stairs:dist(PisoCaverna.patamar('ascent')),dead:a.dead,pack:pack.map(e=>[e.id,e.hp]),
      sight:e&&Aventura.sight(s,s,e),nearest:e?.id,dx:e?(e.x-s.x)*3072:0,dy:e?(e.y-s.y)*2048:0,d:e?dist(e):null,threat:danger?danger.pending.at-a.clock:null,
      manaCasting:!!a.pendingSpell,commands,potions:s.bag.item_consumable_potion_hp_small||0,quick:s.quick.indexOf('item_consumable_potion_hp_small'),gold:s.gold,kills:Object.values(a.kills).reduce((n,i)=>n+i,0),panel:shade.hidden?'':shade.dataset.panel};
  };
  q.collect=s=>{for(const e of Aventura.effects(s))if(!seen.has(e)){seen.add(e);if(e.kind==='impact'&&e.amount>0)q.hits.push({t:s.adv.clock,id:e.art,actor:e.actor,target:e.target,amount:e.amount});}};
  Aventura.tick=(s,dt)=>{q.s=s;const r=tick(s,dt);q.last=q.state(s);q.collect(s);q.ticks.push({t:s.adv.clock,hp:s.hp,v:s.energy,x:s.x,y:s.y,scene:s.scene});return r;};
  Aventura.act=(s,id)=>{const r=act(s,id);q.actions.push({t:s.adv.clock,id,r});q.collect(s);return r;};
}
function escapeDirection(){
  const s=study34.s,a=s.adv,f=a.visited['188-75'],foes=f.enemies.filter(e=>e.hp>0&&!e.sealed),visible=foes.filter(e=>Aventura.sight(s,s,e));
  const dist=(p,e)=>Math.hypot((p.x-e.x)*3072,(p.y-e.y)*2048);
  let best=-Infinity,direction='';
  for(const [key,dx,dy] of [['a',-1,0],['d',1,0],['w',0,-1],['s',0,1],['aw',-.707,-.707],['as',-.707,.707],['dw',.707,-.707],['ds',.707,.707]]){
    let score=0,length=0;
    for(let step=6;step<=66;step+=6){
      const p={x:s.x+dx*step/3072,y:s.y+dy*step/2048};if(!PisoCaverna.clear(p.x,p.y,f.nodes)||!foes.every(e=>PisoCaverna.separado(p,e)))break;
      length=step;const nearest=visible.map(e=>Math.min(200,dist(p,e))).sort((x,y)=>x-y).slice(0,3);
      score=nearest.reduce((sum,v,i)=>sum+v/(1+i),0);
    }
    if(length&&score+length*.4>best){best=score+length*.4;direction=key;}
  }
  return direction;
}
module.exports=async({load,evaluate,c,click,label,press,walk,until,sleep,assert,errors})=>{
  const mode=process.env.PROTO_ESTRATEGIAS_R34,far=mode.includes('longe'),root=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(root,'campanha-45-r34/estrategias',far?'longe':'');fs.mkdirSync(dir,{recursive:true});
  const raw=fs.readFileSync(mode.startsWith('preparo')?path.join(root,'campanha-45-r33/partida-final.json'):path.join(dir,'comum.json'),'utf8');
  const slot='cindars-hope.web.v1.campanha';await load();await evaluate('localStorage.setItem('+JSON.stringify(slot)+','+JSON.stringify(raw)+')');
  const extended=mode.includes('longa')||far;await evaluate('('+monitor.toString()+')('+extended+','+far+')');await click('#start');await until('!!study34.last');
  const state=()=>evaluate('study34.state(study34.s)'),rows=[],start=Date.now();
  const close=async()=>{for(let i=0;i<4&&(await state()).panel;i++)await click('#close');};
  async function map(label){await close();await press('m','KeyM');const ok=await evaluate('(()=>{const b=[...document.querySelectorAll("#panelBody .linkset button")].find(x=>x.firstChild?.textContent?.trim()==='+JSON.stringify(label)+');if(b)b.click();return !!b;})()');if(!ok)throw Error('Rota ausente '+label);}
  async function note(action){const s=await state();rows.push({action,wall:(Date.now()-start)/1000,...s});fs.writeFileSync(path.join(dir,mode+'.json'),JSON.stringify({hash:crypto.createHash('sha256').update(raw).digest('hex'),rows},null,2));console.log(action,s.scene,s.hp,s.v.toFixed(1),s.pack.map(p=>p[1]).join(','));}
  await note('Início');if(mode.startsWith('preparo')){
    if(far){let prev=await state(),stuck=0;
      for(let i=0;i<550;i++){
        const s=await state();if(s.dead)throw Error('KO no percurso');if(s.stairs>760&&s.d<140&&s.sight)break;
        if(s.hp<90&&s.potions)await click('#quickHud button[title="Atalho '+(s.quick+1)+'"]');
        const next=await evaluate(`(()=>{const s=study34.s,f=s.adv.visited['188-75'],e=f.enemies.find(e=>e.id===study34.last.nearest);return Mundo.path({nodes:f.nodes},s,e,null,true).find(p=>Math.hypot((p.x-s.x)*3072,(p.y-s.y)*2048)>12)||e;})()`);
        const dx=(next.x-s.x)*3072,dy=(next.y-s.y)*2048,keys=[];if(Math.abs(dx)>5)keys.push(dx>0?'d':'a');if(Math.abs(dy)>5)keys.push(dy>0?'s':'w');
        for(const k of keys)await c('Input.dispatchKeyEvent',{type:'keyDown',key:k,code:'Key'+k.toUpperCase()});
        if(stuck>=3&&s.commands.includes('av:dodge'))await press(' ','Space');
        if(stuck>=2&&!s.manaCasting){const act=[['av:slot:0','1','Digit1'],['av:slot:1','2','Digit2'],['av:magic','f','KeyF'],['av:light','x','KeyX']].find(k=>s.commands.includes(k[0]));if(act)await press(act[1],act[2]);}
        await sleep(Math.max(75,Math.min(140,Math.hypot(dx,dy)*6)));for(const k of keys)await c('Input.dispatchKeyEvent',{type:'keyUp',key:k,code:'Key'+k.toUpperCase()});
        stuck=Math.hypot((s.x-prev.x)*3072,(s.y-prev.y)*2048)<4?stuck+1:0;prev=s;if(i%50===49)await note('Travessia ao grupo distante');
      }
      const s=await state();assert.ok(s.stairs>760&&s.d<140&&s.sight);await note('Grupo distante alcançado');
    }
    if((await state()).v>=32){await c('Input.dispatchKeyEvent',{type:'keyDown',key:'Shift',code:'ShiftLeft'});await until('study34.s.energy<32',100);await c('Input.dispatchKeyEvent',{type:'keyUp',key:'Shift',code:'ShiftLeft'});}await note('Vigor abaixo de 32');
    assert.ok(!(await state()).dead);await click('#settings');await label('Salvar agora');fs.writeFileSync(path.join(dir,'comum.json'),await evaluate('localStorage.getItem('+JSON.stringify(slot)+')'));if(far)fs.writeFileSync(path.join(dir,'travessia.json'),JSON.stringify(await evaluate('study34.ticks')));return;
  }
  const surface=mode.startsWith('superficie'),activeKite=extended&&!surface,low=32,recovered=60;let recovery=false,ascending=false,arrived=false,uses=0;
  const ids=rows[0].pack.map(p=>p[0]);assert.equal(ids.length,far?6:extended?16:5);
  for(let i=0;Date.now()-start<90000&&i<2000;i++){
    const s=await state();if(s.dead||s.pack.every(p=>p[1]<=0))break;
    if(extended&&i>0&&i%125===0)await note('Acompanhamento');
    if(s.scene==='cave'&&s.hp<75&&s.potions&&s.quick>=0&&!s.panel){
      const before=s.potions;await click('#quickHud button[title="Atalho '+(s.quick+1)+'"]');uses+=Math.max(0,before-(await state()).potions);
    }
    if(!recovery&&s.v<low){recovery=true;arrived=false;ascending=!activeKite;await note('Decisão por vigor');if(ascending)await map('Subir um andar');}
    if(recovery){
      if(activeKite&&s.v<recovered){
        const direction=await evaluate('('+escapeDirection.toString()+')()');
        for(const k of direction)await c('Input.dispatchKeyEvent',{type:'keyDown',key:k,code:'Key'+k.toUpperCase()});await sleep(180);
        for(const k of direction)await c('Input.dispatchKeyEvent',{type:'keyUp',key:k,code:'Key'+k.toUpperCase()});
      }
      if(s.panel==='ascent'&&ascending){
        if(surface){await label('Retornar à superfície');await until("study34.s.scene==='farm'");await note('Superfície alcançada');}
        else await close();
        ascending=false;arrived=true;
      }
      const v=await state();if(v.v>=recovered&&(!surface||arrived)){
        if(surface){await map('Caverna');await until("study34.s.scene==='cave'");await note('Retornou ao andar');}
        else if(ascending)await walk('d',45);
        recovery=false;ascending=false;await note('Retoma o combate');
      }
      await sleep(90);continue;
    }
    if(s.panel)await close();if(s.manaCasting){await sleep(75);continue;}
    if(s.d===null)break;
    if(!s.sight||s.d>110){
      const next=await evaluate(`(()=>{const s=study34.s,a=s.adv,f=a.visited['188-75'],tar=f.enemies.find(e=>e.id===study34.last.nearest);if(!tar)return s;return Mundo.path({nodes:f.nodes},s,tar,null,true).find(p=>Math.hypot((p.x-s.x)*3072,(p.y-s.y)*2048)>11)||tar;})()`);
      const dx=(next.x-s.x)*3072,dy=(next.y-s.y)*2048,keys=[];if(Math.abs(dx)>5)keys.push(dx>0?'d':'a');if(Math.abs(dy)>5)keys.push(dy>0?'s':'w');
      for(const k of keys)await c('Input.dispatchKeyEvent',{type:'keyDown',key:k,code:'Key'+k.toUpperCase()});await sleep(Math.max(55,Math.min(130,Math.hypot(dx,dy)*6)));
      for(const k of keys)await c('Input.dispatchKeyEvent',{type:'keyUp',key:k,code:'Key'+k.toUpperCase()});
    }else{
      const choice=[['av:slot:0','1','Digit1'],['av:slot:1','2','Digit2'],['av:magic','f','KeyF'],['av:slot:3','4','Digit4'],['av:light','x','KeyX']].find(([id])=>s.commands.includes(id));
      if(choice&&!(choice[0]==='av:light'&&s.d>36))await press(choice[1],choice[2]);
      else{const key=Math.abs(s.dx)>Math.abs(s.dy)?s.dx>0?'d':'a':s.dy>0?'s':'w';await walk(key,75);}
    }
    await sleep(80);
  }
  await note('Fim');const info=await evaluate('({hits:study34.hits,actions:study34.actions,ticks:study34.ticks})');
  const first=rows[0],last=rows.at(-1),damage=info.hits.filter(h=>h.target!=='player').reduce((n,h)=>n+h.amount,0);
  const result={mode,hash:crypto.createHash('sha256').update(raw).digest('hex'),targetGroup:ids,cleared:last.pack.every(p=>p[1]<=0),groupKills:last.pack.filter(p=>p[1]<=0).length,
    allKills:last.kills-first.kills,damage,groupDamage:info.hits.filter(h=>ids.includes(h.target)).reduce((n,h)=>n+h.amount,0),incoming:info.hits.filter(h=>h.target==='player').reduce((n,h)=>n+h.amount,0),hp:last.hp,
    minHP:Math.min(...info.ticks.map(s=>s.hp)),died:last.dead,potions:uses,deltaGold:last.gold-first.gold,exits:rows.filter(r=>r.action==='Superfície alcançada').length,
    decisions:rows.filter(r=>r.action==='Decisão por vigor').length,inGame:last.t-first.t,elapsed:last.wall};
  fs.writeFileSync(path.join(dir,mode+'-eventos.json'),JSON.stringify({result,...info}));assert.deepEqual(errors,[]);
};
