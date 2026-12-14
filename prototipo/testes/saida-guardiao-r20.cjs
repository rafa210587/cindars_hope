'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const output=path.resolve(__dirname,'../evidencia/pos-correcoes/campanha-45-r20/saida');
const root=path.dirname(path.dirname(output));
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
function monitor(floor){
  const w=window.exitProbe={s:null,hits:[],samples:[],deathSave:null},observed=new WeakSet();
  const gap=(a,b)=>Math.hypot((a.x-b.x)*3072,(a.y-b.y)*2048);
  const stair={...PisoCaverna.patamar('descent'),stair:true};
  w.read=()=>{
    const s=w.s,a=s.adv,f=a.visited[a.run+'-'+a.floor],boss=f?.enemies.find(e=>e.boss);
    const living=f?.enemies.filter(e=>e.hp>0&&!e.sealed)||[],visible=living.filter(e=>Aventura.sight(s,s,e)).sort((a,b)=>gap(s,a)-gap(s,b));
    return {scene:s.scene,clock:a.clock,floor:a.floor,run:a.run,hp:s.hp,energy:s.energy,mana:s.mana,gold:s.gold,level:s.level,weapon:a.right,
      ammo:s.bag.item_ammo_arrow_wood||0,potions:s.bag.item_consumable_potion_hp_small||0,boss:boss?.hp,max:boss?.maxHp,
      bossType:boss?.type,bossDist:boss?gap(s,boss):null,bossUses:boss?.uses||0,crowd32:visible.filter(e=>gap(s,e)<32).length,
      crowd80:visible.filter(e=>gap(s,e)<80).length,nearest:visible.length?gap(s,visible[0]):null,stair:gap(s,stair),
      x:s.x,y:s.y,dead:a.dead,kills:Object.values(a.kills).reduce((x,y)=>x+y,0),panel:document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel};
  };
  w.route=()=>{
    const s=w.s,a=s.adv,f=a.visited[a.run+'-'+a.floor],nav={nodes:f.nodes},r=Mundo.path(nav,s,stair);
    const length=r.reduce((v,p,i)=>v+gap(p,r[i-1]||s),0);
    return {steps:r.length,length,landing:r.at(-1),staticReachable:!!r.length&&gap(r.at(-1),stair)<5};
  };
  w.aim=()=>{
    const s=w.s,a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f.enemies.find(e=>e.boss);
    const canvas=document.querySelector('#world'),box=canvas.getBoundingClientRect(),m=canvas.getContext('2d').getTransform();
    const screen=p=>({x:(p.x*1536*m.a+m.e)/canvas.width,y:(p.y*1024*m.d+m.f)/canvas.height});
    const visible=p=>{const b=screen(p);return b.x>.04&&b.x<.96&&b.y>.05&&b.y<.95;};
    let p=e;
    if(!visible(p)||!Aventura.sight(s,s,p)){w.nav||={nodes:f.nodes};const r=Mundo.path(w.nav,s,e);p=r.findLast(q=>visible(q)&&gap(q,s)>15);}
    if(!p)return;
    const v=screen(p);canvas.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,clientX:box.left+box.width*v.x,clientY:box.top+box.height*v.y}));
  };
  const tick=Aventura.tick;
  Aventura.tick=function(s,dt){
    w.s=s;const a=s.adv,here=s.scene==='cave'&&a.floor===floor&&!a.dead;
    if(!here)return tick(s,dt);
    const f=a.visited[a.run+'-'+a.floor],hp=s.hp,boss=f?.enemies.find(e=>e.boss);
    const exposure=a.fonteExposure?.remaining||0,dotNext=a.dot?.next,trap=f?.trap;
    const msg=tick(s,dt);
    let direct=0,blast=false;
    for(const ev of Aventura.effects(s)){
      if(observed.has(ev))continue; observed.add(ev);
      if(ev.target==='player'&&ev.kind==='impact'&&ev.amount>0){const dmg=Math.max(0,ev.amount);direct+=dmg;
        const action=AventuraDados.enemyActions[ev.art];
        w.hits.push({t:a.clock,source:ev.creature||ev.art,actor:ev.actor,art:ev.art,amount:dmg,kind:'impact',
          distance:+gap(ev,{x:ev.tx,y:ev.ty}).toFixed(1),meleeRange:action?.kind===0?action.range*32:undefined});}
      if(ev.kind==='blast')blast=true;
    }
    const residual=Math.max(0,hp-s.hp-direct);
    if(residual>.001){
      const flags=[];if(exposure>(a.fonteExposure?.remaining||0))flags.push('exposição à Fonte');
      if(dotNext!=null&&a.dot?.next>dotNext)flags.push(a.dot.status||'dano periódico');
      if(trap&&!f.trap)flags.push('armadilha');if(blast)flags.push('explosão');
      w.hits.push({t:a.clock,kind:'residual',source:flags.join(' + ')||'origem não identificada',amount:residual});
    }
    if(boss?.hp===0&&!a.dead&&!w.deathSave)w.deathSave=JSON.stringify(s);
    if(!w.samples.length||a.clock-w.samples.at(-1).t>=.5){
      w.samples.push({t:a.clock,hp:s.hp,x:s.x,y:s.y,stair:gap(s,stair),boss:boss?.hp,potions:s.bag.item_consumable_potion_hp_small||0});
    }
    return msg;
  };
}
module.exports=async({c,load,evaluate,click,label,press,until,sleep,capture,viewport,assert,errors})=>{
  const name=process.env.PROTO_SAIDA_R20,floor=Number(name.split('-')[0]),prep=name.includes('obter'),resume=!name.includes('esperar');
  const relative='pos-correcoes/campanha-45-r20/saida/',store='cindars-hope.web.v1.campanha';
  fs.mkdirSync(output,{recursive:true});
  const checkpoint=path.join(output,floor+'-vitoria.json');
  const source=prep?(floor===80?path.join(root,'campanha-45-r19/preparo-36-entrada.json'):path.join(root,'campanha-45-r19/partida-final.json')):checkpoint;
  const raw=fs.readFileSync(source,'utf8'),trace={profile:name,source:path.basename(source),sha256:sha(raw),inputs:[],errors};
  const write=()=>fs.writeFileSync(path.join(output,name+'.json'),JSON.stringify(trace,null,2)+'\n');
  const close=async()=>{if(await evaluate('!document.querySelector("#shade").hidden'))await click('#close');};
  const input=async(key,code)=>{trace.inputs.push({key,t:await evaluate('exitProbe.s?.adv.clock')});await press(key,code);};
  const map=async(which)=>{await close();await input('m','KeyM');await label(which);};
  const read=()=>evaluate('exitProbe.read()');
  const opts=()=>evaluate("Array.from(document.querySelectorAll('#panelBody button:not(.blocked):not(:disabled)'),b=>b.firstChild?.textContent.trim())");
  const quick=name.includes('atalho');
  async function potion(bind=false){
    if(quick&&!bind){
      const center=await evaluate(`(()=>{const b=document.querySelector('#quickHud [title="Atalho 1"]'),r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return {x,y,top:document.elementFromPoint(x,y)?.closest('button')===b};})()`);
      assert.ok(center.top,'O botão de cura deve receber o toque na posição desenhada.');
      await c('Input.dispatchMouseEvent',{type:'mousePressed',x:center.x,y:center.y,button:'left',clickCount:1});
      await c('Input.dispatchMouseEvent',{type:'mouseReleased',x:center.x,y:center.y,button:'left',clickCount:1});
      return;
    }
    await close();await input('i','KeyI');if((await opts()).includes('Mochila'))await label('Mochila');
    for(let i=0;i<8;i++){
      const found=await evaluate("Array.from(document.querySelectorAll('button[data-slot]')).some(b=>{if(exitProbe.s.pack[Number(b.dataset.slot)]?.id!=='item_consumable_potion_hp_small')return false;b.click();return true;})");
      if(found){
        if(bind)await evaluate("(()=>{const select=document.querySelector('select[aria-label=\"Atribuir à barra rápida\"]');select.value='0';select.dispatchEvent(new Event('change'));})()");
        else await label('Consumir');
        break;
      }
      if(!await evaluate("!!document.querySelector('#bag-next:enabled')"))break;
      await click('#bag-next');
    }
    await close();
  }
  try{
    if(name.includes('celular'))await viewport(412,850);
    await evaluate('localStorage.setItem('+JSON.stringify(store)+','+JSON.stringify(raw)+')');await load();
    await evaluate('('+monitor.toString()+')('+floor+')');await click('#start');await until('!!exitProbe.s');
    if(prep&&floor===90){
      if((await read()).scene==='town'){await map('Fazenda');await until("exitProbe.s.scene==='farm'",1100);}
      if((await read()).scene==='farm'){await map('Caverna');await until("exitProbe.s.scene==='cave'",1100);}
      if((await read()).floor!==floor){await map('Subir um andar');await until("document.querySelector('#shade').dataset.panel==='ascent'&&!document.querySelector('#shade').hidden",1100);await label('Marco · andar '+floor);await close();}
    }
    if(quick)await potion(true);
    let s=trace.start=await read();
    assert.equal(s.floor,floor);assert.equal(s.scene,'cave');
    trace.path=await evaluate('exitProbe.route()');
    if(!prep)assert.equal(s.boss,0);
    let nextRoute=-Infinity;
    for(let i=0;i<2200&&!s.dead&&s.floor===floor&&s.clock-trace.start.clock<125;i++){
      if(prep&&await evaluate('!!exitProbe.deathSave')){
        const saved=await evaluate('exitProbe.deathSave');fs.writeFileSync(checkpoint,saved);trace.victorySha=sha(saved);break;
      }
      if(s.panel==='descent'){
        trace.landing=s;await label('Descer ao andar '+(floor+1));await close();s=await read();break;
      }
      if(s.hp<66&&s.potions){const before=s;await potion();s=await read();if(s.potions<before.potions){trace.inputs.push({pot:s.potions,t:s.clock});if(resume&&!quick)nextRoute=-Infinity;}}
      if(prep&&s.boss>0){
        if(s.clock>=nextRoute){await evaluate('exitProbe.aim()');nextRoute=s.clock+1.25;}
      }else if(s.clock>=nextRoute){await map('Descer um andar');trace.inputs.push({go:true,t:s.clock});nextRoute=quick?Infinity:s.clock+8;}
      if(!name.includes('evitar')){
        if(s.nearest!=null&&s.nearest<350&&s.mana>=10)await input('f','KeyF');
        if(s.nearest!=null&&s.nearest<130&&s.energy>5)await input('x','KeyX');
      }
      await sleep(115);s=await read();
    }
    trace.end=s;trace.hits=await evaluate('exitProbe.hits');trace.steps=await evaluate('exitProbe.samples');
    await capture(relative+name);write();assert.deepEqual(errors,[]);
    console.log(JSON.stringify({profile:name,start:s.floor,hp:s.hp,dead:s.dead,potions:s.potions,stair:s.stair,victory:!!trace.victorySha}));
  }catch(e){trace.error=e.message;try{trace.last=await read();trace.hits=await evaluate('exitProbe.hits');trace.steps=await evaluate('exitProbe.samples');}catch{}write();throw e;}
};
