'use strict';

// Na troca para o arco, leva uma colheita da fazenda a um morador presente.
module.exports=function createVisit(trace){
  const harvestName='Uva colhida para a cidade',giftName='Entrega da colheita ao morador';
  let harvested=trace.some(row=>row.action===harvestName);
  let finished=trace.some(row=>row.action===giftName||row.action==='Visita interrompida');
  let nextWalk=0;
  return async function visit({s,phase,phaseClock,map,nav,label,buttons,read,close,event,evaluate}){
    if(finished||phase!==1||s.scene==='cave')return null;
    if(phaseClock>990000){finished=true;event('Visita interrompida',{scene:s.scene,panel:s.panel,harvested});return null;}
    const result=(explicit=false)=>({explicit,action:'Levar a colheita da fazenda à cidade'});
    const options=await buttons();
    if(!harvested){
      const target=s.plotList.findIndex(p=>p.seed==='item_seed_brigandini_grape'&&p.age>=7);
      if(target<0||(!s.freeSlots&&!s.grapes)){
        event('Visita interrompida',{reason:target<0?'Sem uvas maduras':'Mochila cheia',scene:s.scene});
        finished=true;return null;
      }
      if(s.scene!=='farm'){await map('Fazenda');return result();}
      if(s.panel!=='plots'){if(performance.now()>=nextWalk)await nav('Canteiros');return result();}
      if(s.plotIndex!==target){
        const n=s.plotList.length,delta=(target-s.plotIndex+n)%n;
        await label(delta<=n-delta?'Próximo canteiro':'Canteiro anterior');nextWalk=performance.now()+6500;return result();
      }
      const pick=options.find(op=>/^Colher Uva Brigandini$/i.test(op));
      if(!pick)return result();
      await label(pick);const after=await read();
      harvested=after.grapes>s.grapes;
      if(harvested){event(harvestName,{day:s.day,target,before:s.grapes,after:after.grapes,xpBefore:s.xp,xpAfter:after.xp,levelBefore:s.level,levelAfter:after.level});await close();}
      return result(harvested);
    }
    if(s.scene!=='town'){await map('Cindar’s Hope');return result();}
    if(s.panel!=='residents'){
      if(performance.now()>=nextWalk)await nav('Moradores');
      return result();
    }
    const talk=options.find(op=>op.startsWith('Conversar com '));
    if(!talk){
      const person=await evaluate("(()=>{const b=[...document.querySelectorAll('#panelBody button')].find(b=>!b.disabled&&!b.classList.contains('blocked')&&['Neste local','Encontrar na agenda'].includes(b.querySelector('small')?.textContent));return b?.firstChild.textContent.trim()||'';})()");
      if(person){await label(person);nextWalk=performance.now()+8000;}
      return result();
    }
    const affinity=()=>evaluate("(()=>{const v=ultimoEstadoObservado.village;return {id:v.chosen,value:v.friend[v.chosen]||0};})()");
    const before=await affinity();await label(talk);const spoken=await affinity();
    const gift=(await buttons()).find(op=>/^Presentear · Uva Brigandini$/i.test(op));
    if(gift)await label(gift);
    const after=await read();event(giftName,{day:s.day,talk,gift:gift||null,before,spoken,after:await affinity(),grapesBefore:s.grapes,grapesAfter:after.grapes,feedback:after.feedback});
    finished=true;await close();return result(true);
  };
};
