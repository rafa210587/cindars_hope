'use strict';
const fs=require('node:fs'),crypto=require('node:crypto');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,sleep,capture}){
  const mode=process.env.PROTO_ALVO_R17,dir='prototipo/evidencia/pos-correcoes/campanha-45-r17/selecao';
  fs.mkdirSync(dir,{recursive:true});
  if(mode==='fonte'){
    const origin='prototipo/evidencia/pos-correcoes/campanha-45-r17/arquivista-provisoes/',save=fs.readFileSync(origin+'travessia-101-checkpoint.json','utf8');
    await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(save)+')');await load();await click('#start');await sleep(200);
    await press('e','KeyE');await until("document.querySelector('#shade').dataset.panel==='shrine'");
    const choices=await evaluate("[...document.querySelectorAll('#panelBody button:not(.blocked)')].map(e=>e.firstChild?.textContent.trim()).filter(x=>x?.endsWith(' a Fonte'))");
    assert.deepEqual(choices,['Proteger a Fonte','Selar a Fonte','Usar a Fonte']);assert.deepEqual(errors,[]);
    await capture('pos-correcoes/campanha-45-r17/arquivista-provisoes/escolhas-apos-reabrir');
    fs.writeFileSync(origin+'fonte-reaberta.json',JSON.stringify({choices,ending:JSON.parse(save).adv.ending,pageErrors:errors},null,2));return;
  }
  const path='prototipo/evidencia/pos-correcoes/campanha-45-r16/travessia-guardiao/chegada-100.json',raw=fs.readFileSync(path,'utf8'),digest=()=>crypto.createHash('sha256').update(fs.readFileSync(path)).digest('hex'),initialHash=digest();
  const slot='cindars-hope.web.v1.campanha';
  await evaluate('localStorage.setItem('+JSON.stringify(slot)+','+JSON.stringify(raw)+')');await load();
  await evaluate("(()=>{const tick=Aventura.tick,act=Aventura.act;window.toquesR17=[];Aventura.tick=(s,dt)=>{window.campanhaR17=s;return tick(s,dt);};Aventura.act=function(s,id){const out=act.apply(this,arguments);if(id.startsWith('av:target:')||id==='av:light'){const shot=id==='av:light'?Aventura.effects(s).findLast(e=>e.kind==='light'):null;toquesR17.push({id,out,target:s.adv.target||null,shot:shot?{target:shot.target,dx:(shot.tx-shot.x)*3072,dy:(shot.ty-shot.y)*2048}:null});}return out;};})()");
  await click('#start');await until('!!window.campanhaR17');
  const navigation=async()=>{await press('m','KeyM');await label('Descer um andar');};
  await navigation();
  let receipt=null;
  for(let i=0;i<160&&!receipt;i++){
    receipt=await evaluate("(()=>{const s=campanhaR17,a=s.adv,f=a.visited[a.run+'-'+a.floor],canvas=document.querySelector('#world'),rect=canvas.getBoundingClientRect(),m=canvas.getContext('2d').getTransform(),d=e=>Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048),reach=Aventura.stats(s).find(r=>r.id==='reach').value,old=a.target||null;const seen=f.enemies.filter(e=>e.hp>0&&!e.sealed&&Aventura.sight(s,s,e)).sort((a,b)=>d(a)-d(b));for(const e of seen.slice(1)){if(d(e)<110||d(e)>reach-8||e.id===old||s.energy<8||(a.cooldowns.weapon||0)>a.clock||seen.some(o=>o!==e&&Math.hypot((o.x-e.x)*3072,(o.y-e.y)*2048)<56))continue;const x=(e.x*1536*m.a+m.e)/canvas.width,y=(e.y*1024*m.d+m.f)/canvas.height;if(x<.02||y<.03||x>.98||y>.97)continue;const index=toquesR17.length,energy=s.energy,arrows=s.bag.item_ammo_arrow_wood,hp=e.hp;canvas.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,clientX:rect.left+x*rect.width,clientY:rect.top+y*rect.height}));return {id:e.id,type:e.type,nearest:seen[0].id,distance:d(e),nearestDistance:d(seen[0]),range:reach,hpBefore:hp,hpAfter:e.hp,energyBefore:energy,energyAfter:s.energy,arrowsBefore:arrows,arrowsAfter:s.bag.item_ammo_arrow_wood,priorTarget:old,target:a.target||null,actions:toquesR17.slice(index),health:s.hp};}return null;})()");
    if(!receipt)await sleep(120);
  }
  assert.ok(receipt,'alvo visível isolado além de 82 px com outro inimigo mais próximo');
  await press('x','KeyX');receipt.afterKeyboard=await evaluate('window.toquesR17.slice(-3)');receipt.pageErrors=errors;receipt.sourceSHA256=initialHash;
  if(mode!=='antes')await capture('pos-correcoes/campanha-45-r17/selecao/alvo-no-bando');
  assert.equal(initialHash,digest());fs.writeFileSync(dir+'/'+mode+'.json',JSON.stringify(receipt,null,2));
  if(mode==='antes'){assert.notEqual(receipt.target,receipt.id);assert.equal(receipt.hpBefore,receipt.hpAfter);}
  else {assert.equal(receipt.target,receipt.id);assert.ok(receipt.hpAfter<receipt.hpBefore);assert.equal(receipt.arrowsBefore-receipt.arrowsAfter,1);const shot=receipt.actions.find(a=>a.id==='av:light').shot;assert.equal(shot.target,receipt.id);assert.ok(Math.abs(Math.hypot(shot.dx,shot.dy)-receipt.distance)<1);}
  assert.deepEqual(errors,[]);console.log(mode,JSON.stringify(receipt));
};
