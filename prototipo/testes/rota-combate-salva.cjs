'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({press,click,label,evaluate,capture,sleep,assert,errors}){
 const start=Date.now(),dir='pos-correcoes',out=path.join('prototipo','evidencia',dir,'rota-combate-mesma-semente.json'),rows=[];
 const read=()=>evaluate(`(()=>{const s=Estado.carregar('campanha'),a=s.adv,v=Aventura.view(s),f=a.visited[a.run+'-'+a.floor];
 const spots=v.enemies.map(e=>({area:'battle',label:e.name,enemy:e.id,neutral:e.neutral,x:e.x,y:e.y}));
 const result=Mundo.combatRoute(s,spots,{nodes:f.nodes});
 return {world:a.world,hero:{x:s.x,y:s.y},level:s.level,xp:s.xp,ranks:a.ranks,points:a.points,dead:a.dead,kills:a.kills,mana:s.mana,history:s.history[0]?.msg,oldMarker:{x:.5,y:.6},hostiles:spots.filter(e=>!e.neutral),candidate:result?.target,route:result?.steps};})()`);
 async function sample(name){const s=await read();rows.push({name,seconds:(Date.now()-start)/1000,...s});fs.writeFileSync(out,JSON.stringify(rows,null,2));console.log(name,s.hero,s.level,s.xp,s.candidate?.label,s.route?.length,s.history);return s;}
 const saved=await sample('Save original');const campaign=JSON.parse(fs.readFileSync(path.join(path.dirname(out),'campanha-talento-final.json'),'utf8'));assert.equal(saved.world,campaign[0].world);
 await click('#start');await press('m','KeyM');await label('Combate');
 for(let i=0;i<60&&(Date.now()-start)<21000;i++){
   await sleep(200);const closed=await evaluate("document.querySelector('#shade').hidden");
   if(!closed){const p=await evaluate("document.querySelector('#shade').dataset.panel");if(p==='corpse')break;await press('Escape','Escape');}
   const s=await read(),d=Math.min(...s.hostiles.map(e=>Math.hypot((e.x-s.hero.x)*3072,(e.y-s.hero.y)*2048)));
   if(d<390){await press('f','KeyF');await sleep(850);}
   if(Object.keys(s.kills).length)break;
 }
 await press('Escape','Escape');await label('Salvar agora');await press('Escape','Escape');
 const end=await sample('Após caminhar até Combate');await capture(dir+'/rota-combate-mesma-semente');assert.deepEqual(errors,[]);assert.ok(saved.candidate&&saved.route?.length);
 assert.ok(Math.hypot(end.hero.x-saved.hero.x,end.hero.y-saved.hero.y)>.005||Object.keys(end.kills).length);
};
