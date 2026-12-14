'use strict';

const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const stages=[{strength:12,constitution:10},{dexterity:10,breath:8},{intelligence:13,willpower:10}];
module.exports=function investments(trace,inherited=false){
 const laterLevels=new Set(trace.filter(e=>e.action==='Novo ponto investido após subir de nível').map(e=>e.level));
 const completed=new Set(trace.filter(e=>e.action==='Atributos conferidos na ficha').map(e=>e.phase));
 return async function({s,phase,name,close,press,click,evaluate,event}){

  const read=()=>evaluate("(()=>{const s=ultimoEstadoObservado,a=s.adv;return {attributes:{...a.attributes},rows:Object.fromEntries(Aventura.stats(s).map(r=>[r.id,r.value])),level:s.level,gold:s.gold,skills:a.points,ranks:{...a.ranks},weapon:a.right,hp:s.hp,mana:s.mana,energy:s.energy};})()");
  if(inherited||completed.has(phase)){
   if((inherited||phase===2)&&s.level>64&&!laterLevels.has(s.level)){
    const before=await read(),allocated=Object.values(before.attributes).reduce((n,v)=>n+v,0);
    if(before.level-1<=allocated)return null;
    await close();await press('k','KeyK');await click('#attribute-intelligence');const after=await read();
    assert.equal(after.attributes.intelligence,before.attributes.intelligence+1);assert.equal(before.level,after.level);
    event('Novo ponto investido após subir de nível',{level:s.level,xp:s.xp,previousPointsSpent:allocated,freeBefore:s.level-1-allocated,skillPoints:before.skills,before,after});
    laterLevels.add(s.level);await close();return {action:'Investir o novo ponto em Inteligência',explicit:true};
   }
   return null;
  }
  const snapshot=await read(),dir=path.join(__dirname,'../evidencia/pos-correcoes',name),file=path.join(dir,'atributos-'+phase+'.json');
  const data=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):null;
  if(!data){
   await close();await press('k','KeyK');
   if(!await evaluate("!!document.querySelector('.char-attributes')")){await close();return null;}
   fs.writeFileSync(file,JSON.stringify({before:snapshot,purchases:[]},null,2));return {action:'Abrir ficha para investir atributos',explicit:true};
  }
  if(s.panel!=='character'){await close();await press('k','KeyK');}
  for(const [id,target] of Object.entries(stages[phase])){
   const start=data.before.attributes[id]||0,now=snapshot.attributes[id]||0;
   if(now>=start+target)continue;
   if(!await evaluate("!!document.querySelector("+JSON.stringify('#attribute-'+id+':not(:disabled)')+")"))throw Error('Saldo ou botão indisponível para '+id);
   await click('#attribute-'+id);const next=await read();assert.equal(next.attributes[id],now+1);assert.equal(next.weapon,snapshot.weapon);assert.equal(next.gold,snapshot.gold);
   const receipt={id,before:now,after:next.attributes[id]};data.purchases.push(receipt);fs.writeFileSync(file,JSON.stringify(data,null,2));event('Atributo investido pela ficha',{phase,...receipt,weapon:next.weapon});
   return {action:'Investimento em atributo',explicit:true};
  }
  data.after=await read();const ui=await evaluate("document.querySelector('.char-attributes').innerText");data.after.display=ui;
  assert.deepEqual(data.after.ranks,data.before.ranks);assert.equal(data.after.weapon,data.before.weapon);fs.writeFileSync(file,JSON.stringify(data,null,2));
  event('Atributos conferidos na ficha',{phase,before:data.before.attributes,after:data.after.attributes,weapon:s.weapon});completed.add(phase);await close();return {action:'Fechar ficha após investimento',explicit:true};
 };
};
