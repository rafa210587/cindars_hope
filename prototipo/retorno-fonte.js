// A testemunha é sorteada uma vez por retorno, sem consumir o sorteio da caverna.
(()=>{
  'use strict';
  const lines=globalThis.FalasFonte||require('./fonte-falas.js');
  const pace=globalThis.RitmoCampanha||require('./ritmo-campanha.js');
  const allowed=new Set([...Object.keys(lines),'npc_mara']);
  const available=(v,id)=>allowed.has(id)&&v.rescue?.lost!==id&&!(id==='npc_pip'&&v.flags?.pip_morto)&&
    !globalThis.EncontrosMoradores?.absent(v,id);
  function validHelpers(ids){
    return Array.isArray(ids)&&ids.length>0&&ids.length<=3&&new Set(ids).size===ids.length&&ids.every(id=>allowed.has(id));
  }
  function gather(s){
    const v=s.village,c=v.continuity;
    if(s.scene!=='farm'||!read(s))return;
    // A escritura e a entrega só acontecem no primeiro retorno. Uma testemunha
    // que também traz as sementes ocupa um único lugar na roda.
    const ids=[v.fountainVisit.id];
    if(c?.passage&&!c.deed)ids.push('npc_mara');
    if(c?.passage&&!c.echo)ids.push('npc_pip');
    v.fountainHelpers=[...new Set(ids)].filter(id=>available(v,id));
  }
  function start(s){
    const v=s.village;
    const pool=Object.keys(lines).filter(id=>id!==v.lastWitness&&available(v,id));
    const id=pool[Math.floor(Math.random()*pool.length)];
    v.lastWitness=id;
    v.fountainVisit={id,phase:Math.min(3,pace.phase(s)),answer:-1};
    gather(s);
  }
  function valid(scene){
    return !!scene&&Object.hasOwn(lines,scene.id)&&Number.isInteger(scene.phase)&&
      !!lines[scene.id][scene.phase]&&[-1,0,1].includes(scene.answer);
  }
  function read(s){
    const scene=s.village.fountainVisit;
    if(!valid(scene)||scene.id===s.village.rescue?.lost||scene.id==='npc_pip'&&s.village.flags?.pip_morto)return null;
    const text=lines[scene.id][scene.phase],lang=globalThis.Idioma?.atual()==='en'?1:0;
    return {id:scene.id,line:text.line[lang],choices:text.choices.map(c=>c[0][lang]),
      reply:text.choices[scene.answer]?.[1][lang]};
  }
  function answer(s,i){
    const scene=s.village.fountainVisit;
    if(read(s)&&scene.answer===-1&&[0,1].includes(i))scene.answer=i;
  }
  const api={start,valid,read,answer,gather,validHelpers,available};
  globalThis.RetornoFonte=api;
  if(typeof module!=='undefined')module.exports=api;
})();
