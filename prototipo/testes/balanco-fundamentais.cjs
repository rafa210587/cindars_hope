'use strict';
const A=require('../aventura'),G=require('../grimorio');
const arena=require('./grimorio-arena.cjs')(A,G);
function cast(level,intelligence,kind,targets=1,depth=0,sample=null){
  const basic=['triple','pierce','regen','shield'].includes(kind);
  const healing=['regen','shield','M15'].includes(kind);
  const {s,p,e}=arena(basic?'M01':kind,3,0,level);
  p.attributes={intelligence};s.hp=1;
  if(depth)e.level=depth;
  if(sample){
    // Copia a ficha de uma criatura gerada. Mantém a arena plana e o alvo imóvel.
    Object.assign(e,{type:sample.type,level:sample.level,hp:sample.maxHp,maxHp:sample.maxHp});
    p.floor=depth;p.visited['1-'+depth]=p.visited['1-1'];p.visited['1-'+depth].depth=depth;
  }
  p.spell=healing?'spell_minor_heal':'arcane_projectile';
  p.grimPractice={[p.spell]:100};p.evolutions=basic?{[p.spell]:kind}:{};
  p.target=e.id;
  const enemies=p.visited['1-1'].enemies;
  for(let i=1;i<targets;i++)enemies.push({...e,id:'extra'+i,x:e.x+36*i/PisoCaverna.width});
  const initial=s.mana;
  const message=A.act(s,basic?'av:magic':'av:slot:0');
  const mana=initial-s.mana,cd=p.cooldowns[basic?p.spell:G.catalog[kind].action];
  if(!mana||!cd)throw Error(kind+' '+message);
  for(let i=0;i<(kind==='regen'?49:24);i++)A.tick(s,.1);
  const total=healing?s.hp-1+p.barrier:enemies.reduce((n,o)=>n+o.maxHp-o.hp,0);
  return {level,intelligence,kind,targets,total,mana,cd,perMana:+(total/mana).toFixed(2),perSecond:+(total/cd).toFixed(2)};
}
function floorSample(depth){
  const {s}=arena('M01',3,0,depth);
  const monster=A.previewFloor(s,depth).enemies.find(e=>!e.boss&&!e.sealed);
  const values={depth,type:monster.type,hp:monster.maxHp};
  for(const kind of ['triple','pierce','M01','M21'])values[kind]=cast(depth,Math.floor(.7*depth),kind,1,depth,monster).total;
  return values;
}
if(require.main===module){
  console.table([25,55,90,100].map(floorSample));
  for(const [level,intelligence] of [[1,0],[25,15],[55,40],[100,80]]){
    console.table(['triple','pierce','M01','M21','regen','shield','M15'].map(k=>cast(level,intelligence,k)));
  }
}
module.exports=cast;
module.exports.floorSample=floorSample;
