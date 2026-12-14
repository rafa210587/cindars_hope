'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
module.exports=async function({load,evaluate,click,press,until,capture,errors}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r21/xp-abates');
  fs.mkdirSync(dir,{recursive:true});
  const source=fs.readFileSync(path.join(base,'campanha-45-r20/raizes/aviso-organico.json'),'utf8'),mode=process.env.PROTO_XP_ABATE_R21;
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(source)+')');await load();
  await evaluate(`(()=>{const tick=Aventura.tick;Aventura.tick=function(s,dt){window.heroiEmCombate=s;return tick.call(this,s,dt);};})()`);
  await click('#start');await until('!!window.heroiEmCombate');
  const read=()=>evaluate(`(()=>{const s=heroiEmCombate,a=s.adv;return {xp:s.xp,level:s.level,floor:a.floor,hp:s.hp,mana:s.mana,foes:a.visited[a.run+'-'+a.floor].enemies.map(e=>({id:e.id,type:e.type,level:e.level,hp:e.hp})),food:a.meals?.xp?.value||0};})()`);
  const before=await read();
  const target=before.foes.find(e=>e.id==='94-1-e3');
  for(let i=0;i<16&&(await read()).xp===before.xp;i++){
    await evaluate(`(()=>{const s=heroiEmCombate,a=s.adv,e=a.visited[a.run+'-'+a.floor].enemies.find(e=>e.id===${JSON.stringify(target.id)}),cv=document.querySelector('#world'),m=cv.getContext('2d').getTransform(),b=cv.getBoundingClientRect();
      cv.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,clientX:b.left+(e.x*1536*m.a+m.e)/cv.width*b.width,clientY:b.top+(e.y*1024*m.d+m.f)/cv.height*b.height}));})()`);
    await press('x','KeyX');await new Promise(resolve=>setTimeout(resolve,220));
  }
  const after=await read(),kills=before.foes.filter(e=>e.hp&&!after.foes.find(o=>o.id===e.id).hp);
  const result={sourceSha256:crypto.createHash('sha256').update(source).digest('hex'),mode,input:'Toque sobre o Broto 94-1-e3 e ataque leve',floor:before.floor,level:before.level,meal:before.food,
    xpBefore:before.xp,xpAfter:after.xp,gain:after.xp-before.xp,manaBefore:before.mana,manaAfter:after.mana,kills,errors};
  fs.writeFileSync(path.join(dir,mode+'.json'),JSON.stringify(result,null,2));await capture('pos-correcoes/campanha-45-r21/xp-abates/'+mode);
  assert.ok(kills.length);assert.deepEqual(errors,[]);
};
