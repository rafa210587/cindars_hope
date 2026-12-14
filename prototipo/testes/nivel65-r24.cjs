'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,sleep,capture}){
  const root=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r24'),dir=path.join(root,'nivel65','rota'),raw=fs.readFileSync(path.join(root,'apos-guardiao-140-75.json'),'utf8'),log=[];
  fs.mkdirSync(dir,{recursive:true});
  const start=performance.now();
  async function open(){
    await load();await evaluate("(()=>{const old=Aventura.limits;Aventura.limits=s=>{window.heroN65=s;return old(s);};})()");
    await click('#start');await until('!!window.heroN65');
  }
  const read=()=>evaluate("(()=>{const s=heroN65,a=s.adv,f=a.visited[a.run+'-'+a.floor],p=Aventura.view(s),enemies=p.enemies.filter(e=>!e.neutral&&e.hp>0).map(e=>({id:e.id,type:e.type,hp:e.hp,d:Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048),seen:Aventura.sight(s,s,e)})).sort((l,r)=>l.d-r.d);return {clock:a.clock,scene:s.scene,floor:a.floor,run:a.run,level:s.level,xp:s.xp,hp:s.hp,mp:s.mana,energy:s.energy,gold:s.gold,potions:s.bag.item_consumable_potion_hp_small||0,kills:Object.values(a.kills).reduce((v,n)=>v+n,0),dead:a.dead,cleanse:a.dot?.status,weapon:a.right,attrs:{...a.attributes},available:Aventura.attributePoints(s),skillPoints:a.points,limits:Aventura.limits(s),near:enemies.slice(0,4),last:s.history[0]?.msg};})()");
  function note(action,r){log.push({t:+((performance.now()-start)/1000).toFixed(2),action,...r});fs.writeFileSync(path.join(dir,'jornada.json'),JSON.stringify({source:'apos-guardiao-140-75.json',log},null,2));console.log(action,r.level,r.xp,r.hp,r.mp,r.potions,r.kills,r.last);}
  const target=()=>evaluate("(()=>{const s=heroN65,f=Aventura.view(s),c=document.querySelector('#world'),m=c.getContext('2d').getTransform(),b=c.getBoundingClientRect(),px=x=>(x*1536*m.a+m.e)/c.width,py=y=>(y*1024*m.d+m.f)/c.height;const foes=f.enemies.filter(e=>!e.neutral&&e.hp>0&&Aventura.sight(s,s,e)).map(e=>({e,d:Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048),x:px(e.x),y:py(e.y)})).filter(p=>p.x>.02&&p.x<.98&&p.y>.02&&p.y<.98).sort((a,b)=>(a.d<95&&b.d<95)?a.e.hp-b.e.hp:a.d-b.d);const p=foes[0];if(!p)return null;c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,clientX:b.left+p.x*b.width,clientY:b.top+p.y*b.height}));return p.e.id;})()");
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');await open();
  let initial=await read(),prev=initial.xp,lastTap=-10,lastBuff=-10,lastRoute=-10,shots=0,casts=0,uses=0;
  note('Guardião vencido na R24, retomada da cópia',initial);
  assert.equal(initial.xp,27516);assert.equal(initial.level,64);const active=performance.now();
  let reached=null;
  for(let i=0;i<1800;i++){
    const r=await read();if(r.dead){note('Derrota',r);throw Error('Derrota na cópia, XP '+r.xp);}
    if(r.level>=65){reached=r;break;}
    if(prev!==r.xp){note('XP conquistado',r);prev=r.xp;}
    if(r.hp<80&&r.potions){await click('#quickHud button[title="Atalho 1"]');uses++;}
    if(r.clock-lastTap>.38){await target();lastTap=r.clock;}
    if(r.mp>=26&&r.near[0]?.d<195&&r.clock-lastBuff>1){
      const input=r.near.filter(e=>e.d<130).length>=2?'1':'f';await press(input,input==='f'?'KeyF':'Digit1');casts++;lastBuff=r.clock;
    }
    if(r.energy>6&&r.near[0]?.d<110){await press('x','KeyX');shots++;}
    if((!r.near.some(e=>e.seen&&e.d<145))&&r.clock-lastRoute>2.5){
      lastRoute=r.clock;
      await press('m','KeyM');const ok=await evaluate("(()=>{const b=[...document.querySelectorAll('#panelBody .linkset button')].find(b=>b.firstChild?.textContent==='Combate');if(b)b.click();return !!b;})()");
      if(!ok)await press('Escape','Escape');
      for(let n=0;n<15;n++){const s=await read();if(s.near.some(e=>e.seen&&e.d<160)||!await evaluate("document.querySelector('#shade').hidden"))break;await sleep(100);}
    }
    if(!await evaluate("document.querySelector('#shade').hidden"))await click('#close');
    await sleep(100);
  }
  if(!reached)throw Error('Limite de busca sem nível 65');
  const elapsed=(performance.now()-active)/1000;note('Nível 65 alcançado',reached);
  await press('k','KeyK');await until('!!document.querySelector("#attribute-willpower:not(:disabled)")');
  const before=await read();await capture('pos-correcoes/campanha-45-r24/nivel65/ponto-disponivel');
  await click('#attribute-willpower');const after=await read();note('64º ponto investido em Vontade pela ficha',after);
  assert.equal(before.available,1);assert.equal(after.available,0);assert.equal(after.attrs.willpower,before.attrs.willpower+1);assert.equal(after.limits.mana,before.limits.mana+4);
  await capture('pos-correcoes/campanha-45-r24/nivel65/apos-investir');await open();const restored=await read();await press('k','KeyK');note('Ficha restaurada',restored);
  assert.equal(restored.level,65);assert.deepEqual(restored.attrs,after.attrs);assert.equal(restored.available,0);assert.equal(restored.limits.mana,after.limits.mana);
  const persisted=await evaluate("localStorage.getItem('cindars-hope.web.v1.campanha')");fs.writeFileSync(path.join(dir,'partida-alternativa.json'),persisted);
  fs.writeFileSync(path.join(dir,'resultado.json'),JSON.stringify({activeSeconds:elapsed,totalSeconds:(performance.now()-start)/1000,attacks:shots,casts,potionsUsed:uses,from:initial,to:reached,before,after,restored},null,2));
  assert.deepEqual(errors,[]);
};
