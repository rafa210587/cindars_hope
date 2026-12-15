'use strict';
// O relógio aqui conta observações de 100 ms. O controlador não recebe estado do jogo.
function player(seed,slow=false,preferDodge=false){
  let state=seed>>>0;
  function random(){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return state/4294967296;
  }
  const memory=new Map();
  const stats={seen:0,missed:0,late:0,early:0,blocks:0,dodges:0,latency:0};
  function encounter(){
    let windup=null,plan=null,held=0;
    return (now,signals)=>{
      for(const {kind,art,shape} of signals){
        if(kind==='release'&&windup&&windup.art===art){
          const elapsed=now-windup.start;
          if(elapsed>0&&elapsed<=20){
            memory.set(art,Math.round(((memory.get(art)??elapsed)+elapsed)/2));
            if(plan)stats.late++;
            else if(windup.acted!=null&&now-windup.acted>windup.window)stats.early++;
          }
          windup=null;
        }
        if(kind!=='windup'||shape===4||shape===10||art==='phase')continue;
        stats.seen++;
        windup=null;plan=null;
        if(random()<(slow ? .12 : .06)){stats.missed++;continue}
        const latency=2+Number(random()<.5)+Number(random()<.5)+Number(slow);
        stats.latency+=latency;
        const melee=shape===0||shape===8;
        const guard=melee&&!preferDodge;
        const guess=memory.get(art)??(melee?6:shape===1||shape===2?7:9);
        const error=Math.floor(random()*4)-2;
        windup={art,start:now,window:guard?5:3};
        plan={when:now+Math.max(latency,guess-(guard?1:2)+error),guard};
      }
      if(held>now)return 'hold';
      if(!plan||now<plan.when)return '';
      const {guard}=plan;plan=null;
      if(windup)windup.acted=now;
      if(guard){held=now+5;stats.blocks++;return 'block'}
      stats.dodges++;return 'dodge';
    };
  }
  return {stats,encounter};
}
module.exports=player;
