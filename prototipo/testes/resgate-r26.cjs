'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,capture}){
 const base=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r26'),file=path.join(base,'partida-final.json');
 const dir=path.join(base,'resgate'),original=fs.readFileSync(file,'utf8'),key='cindars-hope.web.v1.campanha';
 fs.mkdirSync(dir,{recursive:true});
 const state=()=>evaluate("(()=>{const s=resgateAtual,a=s.adv;return {scene:s.scene,gold:s.gold,level:s.level,xp:s.xp,right:a.right,worn:a.worn,corpse:a.corpse?{floor:a.corpse.floor,gold:a.corpse.gold,right:a.corpse.gear.right,worn:a.corpse.gear.worn}:null};})()");
 async function open(){await load();await evaluate("(()=>{const base=Aventura.limits;Aventura.limits=s=>{window.resgateAtual=s;return base(s);};})()");await click('#start');await until('!!window.resgateAtual');}
 await evaluate('localStorage.setItem('+JSON.stringify(key)+','+JSON.stringify(original)+')');await open();
 const before=await state();assert.equal(before.gold,0);assert.ok(before.corpse.gold>0);assert.equal(before.right,null);
 await press('m','KeyM');await label('Fonte de Anya');
 await until("document.querySelector('#shade').dataset.panel==='shrine'&&!document.querySelector('#shade').hidden");
 const button='[...document.querySelectorAll("#panelBody button")].find(b=>b.firstChild?.textContent.trim()==="Pedir recuperação a Anya")';
 const quote=await evaluate('(()=>{const b='+button+';return {text:b.innerText,enabled:!b.disabled&&!b.classList.contains("blocked")};})()');
 assert.ok(quote.enabled);await capture('pos-correcoes/campanha-45-r26/resgate/fonte');
 await label('Pedir recuperação a Anya');const after=await state(),fee=before.corpse.gold-after.gold;
 assert.equal(fee,Number(quote.text.match(/(\d+) moedas/)[1]));assert.equal(after.right,before.corpse.right);assert.deepEqual(after.worn,before.corpse.worn);
 assert.equal(after.corpse,null);assert.equal(after.level,before.level);assert.equal(after.xp,before.xp);
 const absent=await evaluate('!('+button+')');assert.ok(absent);await capture('pos-correcoes/campanha-45-r26/resgate/recuperado');
 await open();const restored=await state();assert.deepEqual(restored,after);assert.deepEqual(errors,[]);assert.equal(fs.readFileSync(file,'utf8'),original);
 const sha256=crypto.createHash('sha256').update(original).digest('hex');fs.writeFileSync(path.join(dir,'resultado.json'),JSON.stringify({sourceSha256:sha256,before,quote,fee,after,repeatUnavailable:absent,restored,sourceUnchanged:true,campaignTimeAddedMs:0},null,2)+'\n');
 console.log('Resgate restaurado',before.gold,before.corpse.gold,fee,after.gold,after.right);
};
