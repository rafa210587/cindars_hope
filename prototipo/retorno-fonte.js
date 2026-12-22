// A testemunha é sorteada uma vez por retorno, sem consumir o sorteio da caverna.
(()=>{
  'use strict';
  const lines=globalThis.FalasFonte||require('./fonte-falas.js');
  const pace=globalThis.RitmoCampanha||require('./ritmo-campanha.js');
  function start(s){
    const v=s.village;
    const pool=Object.keys(lines).filter(id=>id!==v.lastWitness&&!(id==='npc_pip'&&v.flags.pip_morto)&&v.rescue?.lost!==id);
    const id=pool[Math.floor(Math.random()*pool.length)];
    v.lastWitness=id;
    v.fountainVisit={id,phase:Math.min(3,pace.phase(s)),answer:-1};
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
  const api={start,valid,read,answer};
  globalThis.RetornoFonte=api;
  if(typeof module!=='undefined')module.exports=api;
})();
