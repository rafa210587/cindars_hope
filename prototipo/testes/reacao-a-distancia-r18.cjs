'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna'),D=require('../aventura-dados');
require('../aldeia');require('../mochila');
const root='prototipo/evidencia/pos-correcoes',folder=path.join(root,'campanha-45-r18','alcance');
const raw=fs.readFileSync(path.join(root,'campanha-45-r15','partida-final.json'),'utf8');
function measure(raw,E,A,P,D,fire){
  const distance=(p,q)=>Math.hypot((p.x-q.x)*P.width,(p.y-q.y)*P.height);
  const s=E.carregar('campanha',{getItem:()=>raw}),a=s.adv;s.scene='cave';
  const f=a.visited[a.run+'-'+a.floor];A.view(s);
  a.right='weapon_bow_meteoric';a.durability[a.right]=90;s.bag.item_ammo_arrow_wood=6;
  s.energy=90;a.cooldowns={};a.conflict=null;f.shots=[];f.trap=false;
  let e;
  for(const foe of f.enemies){
    if(foe.hp<100||foe.sealed||foe.boss||/stationary|protect_anchor|idle_ambush/.test(D.enemies[foe.type].move))continue;
    const spot=Array.from({length:48},(_,i)=>({x:foe.x+Math.cos(i*Math.PI/24)*500/P.width,y:foe.y+Math.sin(i*Math.PI/24)*500/P.height}))
      .find(p=>P.clear(p.x,p.y,f.nodes)&&A.sight(s,p,foe));
    if(spot){Object.assign(s,spot);e=foe;break;}
  }
  if(!e)throw Error('Sem alvo e corredor elegíveis');for(const foe of f.enemies)if(foe!==e)foe.sealed=true;
  const far={x:s.x,y:s.y},start=distance(s,e),hp=e.hp;a.target=e.id;
  // A flecha parte de dentro do alcance. Depois a bancada afasta ambos os casos à mesma distância para isolar o estado de alerta.
  if(fire){
    const near=Array.from({length:48},(_,i)=>({x:e.x+Math.cos(i*Math.PI/24)*160/P.width,y:e.y+Math.sin(i*Math.PI/24)*160/P.height})).find(p=>P.clear(p.x,p.y,f.nodes)&&A.sight(s,p,e));
    if(!near)throw Error('Sem linha de tiro a 160 px');Object.assign(s,near);
  }
  const msg=fire?ateImpacto(s,'av:light'):A.act(s,'av:target:'+e.id);
  Object.assign(s,far);
  if(distance(s,e)!==start||(fire?e.hp>=hp:e.hp!==hp))throw Error(msg);
  const points=[start];let retaliation=null;
  for(let i=0;i<64;i++){
    A.tick(s,.125);if((i+1)%4===0)points.push(distance(s,e));
    retaliation??=A.effects(s).find(ev=>ev.kind==='release'&&ev.actor===e.id)?.art||null;
  }
  return {type:e.type,run:a.run,floor:a.floor,level:s.level,move:D.enemies[e.type].move,hpBefore:hp,hpAfter:e.hp,ammo:s.bag.item_ammo_arrow_wood,points,retaliation,feedback:msg};
}
const testRange=fire=>measure(raw,E,A,P,D,fire);
async function checkChromium({evaluate,errors}){
  const compare=fire=>evaluate('('+measure.toString()+')('+JSON.stringify(raw)+',Estado,Aventura,PisoCaverna,AventuraDados,'+JSON.stringify(fire)+')');
  const selection=await compare(false),shot=await compare(true);
  assert.ok(selection.points.at(-1)>384);assert.equal(selection.retaliation,null);assert.ok(shot.retaliation);
  assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(folder,'chromium.json'),JSON.stringify({selection,shot,errors},null,2));
}
module.exports={testRange,checkChromium};
if(require.main===module){
  fs.mkdirSync(folder,{recursive:true});
  const before=testRange(false),after=testRange(true);
  assert.deepEqual([before.type,before.hpBefore],[after.type,after.hpBefore]);
  const result={method:'Cópias do save R15, mesmo corredor a 500 px, demais oponentes isolados. Fixar alvo versus uma flecha. Distâncias em pixels a cada meio segundo de jogo.',selection:before,shot:after};
  console.log(JSON.stringify(result));fs.writeFileSync(path.join(folder,process.argv[2]+'.json'),JSON.stringify(result,null,2)+'\n');
}
