'use strict';
const fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r21/escorpiao');
const special='action_ember_scorpion_special';
function prepare(E,A,P,raw){
  const s=E.carregar('teste',{getItem:()=>raw}),a=s.adv;
  a.floor=45;s.scene='cave';
  const f=a.visited[a.run+'-45'],e=f.enemies.filter(v=>v.type==='enemy_ember_scorpion'&&v.hp>0).sort((v,w)=>w.hp-v.hp)[0];
  if(!e)throw Error('Escorpião vivo ausente no andar registrado');
  let key;
  for(const sign of [-1,1]){
    const p={x:e.x+sign*34/P.width,y:e.y};
    if(!P.clear(p.x,p.y,f.nodes)||!A.sight(s,p,e))continue;
    for(const side of [-1,1]){
      if(![8,20,36,54,70].every(n=>P.clear(p.x,p.y+side*n/P.height,f.nodes)))continue;
      s.x=p.x;s.y=p.y;key=side<0?'w':'s';a.heading=sign<0?'right':'left';break;
    }
    if(key)break;
  }
  if(!key)throw Error('Sem saída de flanco no teste');
  for(const other of f.enemies)if(other!==e)other.sealed=true;
  f.shots=[];f.trap=false;Object.assign(a,{conflict:null,grace:0,barrier:0,dot:null,guard:0,chargingSkill:null,target:e.id});
  delete a.spellBarrier;
  Object.assign(e,{uses:1,pending:null,next:a.clock+.5});
  s.hp=100;s.energy=100;s.mana=100;a.spell='spell_ice_nova';
  return {s,a,f,e,key};
}
const read=()=>fs.readFileSync(path.join(dir,'origem.json'),'utf8');
module.exports={prepare,read,dir,special};
