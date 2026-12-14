'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,capture,sleep}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r28/provisoes'),id='item_consumable_potion_hp_small';
  fs.mkdirSync(dir,{recursive:true});
  const origin='antes-da-radial-senya_rupture.json',source=fs.readFileSync(path.join(base,'campanha-45-r27',origin),'utf8');
  const rows=[];
  async function open(){await load();await evaluate("(()=>{const old=Aventura.limits;Aventura.limits=s=>{window.heroDose=s;return old(s);};})()");await click('#start');await until('!!window.heroDose');}
  async function sample(action){const s=await evaluate("(()=>{const s=heroDose;return {time:performance.now(),clock:s.adv.clock,hp:s.hp,cap:Aventura.limits(s).hp,count:s.bag.item_consumable_potion_hp_small,slot:s.quick[0],day:s.day,run:s.adv.run,floor:s.adv.floor,feedback:s.history[0]?.msg};})()");rows.push({action,...s});fs.writeFileSync(path.join(dir,'percurso.json'),JSON.stringify({origin,rows},null,2));console.log(action,s.hp,s.count,s.clock);return s;}
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(source)+')');await open();await sample('Cópia de combate R27');
  for(let i=0;i<350&&await evaluate('heroDose.hp>82&&!heroDose.adv.dead');i++)await sleep(100);
  assert.ok(await evaluate('heroDose.hp>0&&heroDose.hp<=82'),'Receber dano real antes de abrir a mochila');
  await press('i','KeyI');if(await evaluate("[...document.querySelectorAll('#panelBody button')].some(b=>b.firstChild?.textContent==='Mochila')"))await label('Mochila');
  const slot=await evaluate('heroDose.pack.findIndex(p=>p?.id==='+JSON.stringify(id)+')');
  for(let i=0;i<15&&!await evaluate('!!document.querySelector('+JSON.stringify('[data-slot="'+slot+'"]')+')');i++){
    const first=await evaluate("Number(document.querySelector('button[data-slot]')?.dataset.slot)");await click(first>slot?'#bag-prev':'#bag-next');
  }
  await click('[data-slot="'+slot+'"]');const injured=await sample('Ferimento real antes das doses');assert.ok(injured.hp+Math.round(.35*injured.cap)<injured.cap);
  await label('Consumir');const first=await sample('Dose na mochila');assert.equal(injured.count-first.count,1);assert.equal(first.hp-injured.hp,Math.round(.35*injured.cap));
  await label('Atalho 1');const second=await sample('Dose pelo atalho interno');assert.equal(second.count,first.count-1);assert.equal(second.hp,Math.min(second.cap,first.hp+Math.round(.35*second.cap)));
  const gap=second.time-first.time;assert.ok(gap<2000);await capture('pos-correcoes/campanha-45-r28/provisoes/segunda-dose');
  if(second.hp===second.cap){await label('Atalho 1');const full=await sample('Tentativa com vida cheia');assert.equal(full.count,second.count);}
  for(let i=0;i<7&&await evaluate("!document.querySelector('#shade').hidden");i++)await click('#close');
  for(let i=0;i<350&&await evaluate('heroDose.hp>=Aventura.limits(heroDose).hp&&!heroDose.adv.dead');i++)await sleep(70);
  assert.ok(await evaluate('heroDose.hp>0&&heroDose.hp<Aventura.limits(heroDose).hp'));
  const hud=await evaluate("(()=>{const s=heroDose,p='item_consumable_potion_hp_small',before=s.hp,n=s.bag[p];document.querySelector('#quickHud button[title=\"Atalho 1\"]').click();return {before,after:s.hp,used:n-s.bag[p]};})()");
  assert.ok(hud.after>hud.before);assert.equal(hud.used,1);const final=await sample('Dose pelo botão público do HUD');await open();const restored=await sample('Estoque após reabrir');assert.equal(restored.count,final.count);assert.deepEqual(errors,[]);
};
