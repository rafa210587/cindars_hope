'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {dir}=require('./raizes-r20.cjs');
module.exports=async({load,evaluate,click,label,press,walk,sleep,until,record,capture,errors})=>{
  const variant=process.env.PROTO_BROTO_R20,ring='item_acc_ring_rootguard';
  const paired=['aguardar','desviar','defender','atacar'].includes(variant);
  const raw=fs.readFileSync(paired?path.join(dir,'aviso-organico.json'):path.join(dir,'../../campanha-45-r19/partida-final.json'),'utf8');
  const prefix='pos-correcoes/campanha-45-r20/raizes/';
  const log={variant,hash:crypto.createHash('sha256').update(raw).digest('hex'),steps:[],errors};
  const bind=(fn,...args)=>evaluate('('+fn.toString()+')('+args.map(x=>JSON.stringify(x)).join(',')+')');
  const read=()=>evaluate('b20.read()');
  const save=()=>fs.writeFileSync(path.join(dir,variant+'.json'),JSON.stringify(log,null,2));
  const note=async(action)=>{log.steps.push({action,state:await read()});save();};
  const close=async()=>{if(await evaluate("!document.querySelector('#shade').hidden"))await click('#close');};
  const ops=()=>evaluate("[...document.querySelectorAll('#panelBody button:not(.blocked):not(:disabled)')].map(b=>b.firstChild?.textContent.trim())");
  const ready=async text=>{await until("[...document.querySelectorAll('#panelBody button:not(.blocked):not(:disabled)')].some(b=>b.firstChild?.textContent.trim()==="+JSON.stringify(text)+")",500);await label(text);};
  const map=async text=>{await close();await press('m','KeyM');await label(text);};
  function hook(){
    const w=window.b20={rows:[],seen:new WeakSet()},old=Aventura.tick;
    w.read=()=>{
      const s=w.s,a=s.adv,f=a.visited[a.run+'-'+a.floor];
      const sprouts=f?.enemies.filter(e=>e.hp>0&&!e.sealed&&e.type==='enemy_blackroot_sprout').map(e=>({id:e.id,x:e.x,y:e.y,hp:e.hp,dist:Math.round(Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048)),pending:e.pending?.id||'',uses:e.uses||0})).sort((x,y)=>x.dist-y.dist)||[];
      return {scene:s.scene,clock:a.clock,x:s.x,y:s.y,hp:s.hp,level:s.level,gold:s.gold,energy:s.energy,run:a.run,floor:a.floor,dead:!!a.dead,shop:s.village.shop,ring:a.worn.ring,ring2:a.worn.ring2,free:s.pack.filter(x=>!x).length,root:Math.max(0,(a.rootUntil||0)-a.clock),speed:Aventura.speed(s),sprouts};
    };
    Aventura.tick=(s,dt)=>{
      w.s=s;const result=old(s,dt);
      if(s.scene!=='cave')return result;
      const events=Aventura.effects(s);
      for(const ev of events){
        if(w.seen.has(ev))continue;w.seen.add(ev);
        if(ev.art==='action_blackroot_sprout_special'||ev.actor==='player'&&['impact','windup','release','dodge','block'].includes(ev.kind))
          w.rows.push({clock:s.adv.clock,kind:ev.kind,actor:ev.actor,target:ev.target,art:ev.art,amount:ev.amount,guarded:ev.guarded,hp:s.hp,root:Math.max(0,(s.adv.rootUntil||0)-s.adv.clock),x:s.x,y:s.y});
      }
      const f=s.adv.visited[s.adv.run+'-'+s.adv.floor];
      if(!w.checkpoint&&f?.enemies.some(e=>e.type==='enemy_blackroot_sprout'&&e.pending?.id==='action_blackroot_sprout_special'))w.checkpoint=JSON.stringify(s);
      if(s.adv.rootUntil>s.adv.clock&&!w.contact)w.contact=JSON.stringify(s);
      return result;
    };
  }
  async function approach(){
    const route=await bind(function(){
      const s=b20.s,a=s.adv,f=a.visited[a.run+'-'+a.floor],foe=b20.read().sprouts[0];if(!foe)return null;
      const canvas=document.querySelector('#world'),r=canvas.getBoundingClientRect(),m=canvas.getContext('2d').getTransform();
      const screen=p=>({x:(p.x*1536*m.a+m.e)/canvas.width,y:(p.y*1024*m.d+m.f)/canvas.height});
      const on=p=>{const q=screen(p);return q.x>.04&&q.x<.96&&q.y>.05&&q.y<.95;};
      b20.nav||={nodes:f.nodes};
      let p;
      if(on(foe)&&Aventura.sight(s,s,foe)&&foe.dist<220){
        if(b20.selected&&foe.dist<75)return false;
        p=foe;b20.selected=true;
      }else p=Mundo.path(b20.nav,s,foe).findLast(p=>on(p)&&Math.hypot((p.x-s.x)*3072,(p.y-s.y)*2048)>15&&f.enemies.every(e=>!e.hp||Math.hypot((p.x-e.x)*3072,(p.y-e.y)*2048)>40));
      if(!p)return false;
      const q=screen(p);canvas.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,clientX:r.left+q.x*r.width,clientY:r.top+q.y*r.height}));return true;
    });
    if(['a','s','d','w'].includes(route))await walk(route,160);
  }
  try{
    await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');await load();
    await bind(hook);await click('#start');await until('!!b20.s');await note('Retomada');
    if(variant==='comprar'){
      await map('Mercado');await ready('Escolher comerciante');await ready('Savra Escama-Verde');
      if(!(await read()).free){
        await ready('Vender da mochila');
        const slot=await bind(function(){
          const s=b20.s;
          const rows=[...document.querySelectorAll('[data-sale-slot]')].map(el=>({el,p:s.pack[+el.dataset.saleSlot]}))
            .filter(({el,p})=>p&&p.id.startsWith('item_material_')&&+el.querySelector('input').max===p.n)
            .sort((a,b)=>a.p.n-b.p.n);
          if(!rows.length)return null;
          const {el,p}=rows[0];el.querySelector('button:last-of-type').click();return p;
        });
        if(!slot)throw Error('Sem mercadoria elegível');log.sale=slot;
        await click('#market-sell-confirm');await note('Venda para abrir um espaço');await ready('Ver mercadorias');
      }
      const card='[data-pair-source="shop"][data-pair-item="'+ring+'"]';
      await click(card);await capture(prefix+'anel-na-loja');
      log.offer=await evaluate("document.querySelector('.market-detail').innerText");
      await click('[data-shop-buy]:not(:disabled)');await note('Compra com Savra');
      await close();await press('i','KeyI');await ready('Equipamento e reparo');
      const equip=(await ops()).find(n=>n.startsWith('Segundo anel')&&/ra[ií]ze?s|Root/i.test(n));
      if(!equip)throw Error('Anel ausente nas opções '+JSON.stringify(await ops()));
      await label(equip);await note('Equipado no segundo espaço');await close();
    }
    if(!paired){
      await map('Fazenda');await until("b20.s.scene==='farm'");await map('Caverna');await until("b20.s.scene==='cave'");
      await note('Chegada pela fazenda');
      for(let i=0;i<150;i++){
        let s=await read();if(s.dead||await evaluate('!!b20.checkpoint'))break;
        if(i%14===0)await note('Aproximação');await approach();await sleep(220);
      }
      const checkpoint=await evaluate('b20.checkpoint');if(!checkpoint)throw Error('Sem aviso de raiz');
      fs.writeFileSync(path.join(dir,variant==='comprar'?'aviso-com-anel.json':'aviso-organico.json'),checkpoint);
      await sleep(2000);await note('Após agarrão');
    }else{
      await record(prefix+'broto-'+variant,async()=>{
        if(variant==='desviar')await press(' ','Space');
        if(variant==='defender')await press('Shift','ShiftLeft');
        if(variant==='atacar')await press('x','KeyX');
        await sleep(420);
        const key=await bind(function(){
          const s=b20.s,f=s.adv.visited[s.adv.run+'-'+s.adv.floor],foe=b20.read().sprouts[0];
          const choices=[['w',0,-1],['s',0,1],['a',-1,0],['d',1,0]].map(([k,x,y])=>({k,x:s.x+x*70/3072,y:s.y+y*70/2048,clear:[12,25,45,70].every(n=>PisoCaverna.clear(s.x+x*n/3072,s.y+y*n/2048,f.nodes))}));
          return choices.filter(p=>p.clear).sort((l,r)=>Math.hypot((r.x-foe.x)*3072,(r.y-foe.y)*2048)-Math.hypot((l.x-foe.x)*3072,(l.y-foe.y)*2048))[0]?.k||'w';
        });
        await note('Antes de caminhar');await walk(key,650);await note('Depois de caminhar');
        await sleep(1000);await walk(key,450);await note('Segundo passo');
      },Infinity);
    }
    log.events=await evaluate('b20.rows');await capture(prefix+variant+'-final');await note('Final');
    if(errors.length)throw Error(errors.join('; '));
    console.log(JSON.stringify({variant,steps:log.steps.map(x=>x.action),last:log.steps.at(-1).state.hp,impacts:log.events.filter(x=>x.kind==='impact'&&x.target==='player').length}));
  }catch(err){log.failure=String(err);try{log.last=await read();log.options=await ops();log.events=await evaluate('b20.rows');}catch{}save();throw err;}
};
