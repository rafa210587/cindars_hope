'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
module.exports=async function({load,evaluate,click,label,press,until,capture,sleep,errors}){
  const mode=process.env.PROTO_ESCADA_R21,folder='pos-correcoes/campanha-45-r21/escada/',dir=path.join(__dirname,'../evidencia',folder);
  fs.mkdirSync(dir,{recursive:true});const raw=fs.readFileSync(path.join(dir,'../antes-da-escada-52.json'),'utf8');
  await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');await load();
  await evaluate('(()=>{const tick=Aventura.tick;Aventura.tick=(s,dt)=>{window.stairHero=s;return tick(s,dt);};})()');
  await click('#start');await until('!!window.stairHero');
  const read=()=>evaluate(`(()=>{const s=stairHero,a=s.adv,p=PisoCaverna.patamar('descent');return {run:a.run,floor:a.floor,x:s.x,y:s.y,hp:s.hp,t:a.clock,panel:document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel,distance:Math.hypot((s.x-p.x)*3072,(s.y-p.y)*2048)};})()`);
  const report={hash:crypto.createHash('sha256').update(raw).digest('hex'),before:await read()};
  assert.equal(report.before.floor,52);
  await press('m','KeyM');await label('Descer um andar');
  report.steps=[];for(let i=0;i<14;i++){await sleep(200);const s=await read();report.steps.push(s);if(s.panel==='descent')break;}
  report.open=report.steps.at(-1).panel==='descent';await capture(folder+mode);
  if(report.open){await label('Descer ao andar 53');report.end=await read();}
  fs.writeFileSync(path.join(dir,mode+'.json'),JSON.stringify(report,null,2)+'\n');
  assert.deepEqual(errors,[]);if(mode==='depois')assert.equal(report.end?.floor,53);
};
