'use strict';
const fs=require('node:fs'),path=require('node:path');
const {prepare,read,dir,special}=require('./escorpiao-r21.cjs');
module.exports=async function({load,evaluate,click,c,press,walk,until,record,errors}){
  const version=process.env.PROTO_ESCORPIAO_R21;
  const modes=version==='respostas'?['defesa-precisa','esquiva','contra-ataque']:['parado','guarda','flanco','gelo'];
  for(const mode of modes){
    await load();
    const config=await evaluate(`(()=>{const {s,e,key}=(${prepare.toString()})(Estado,Aventura,PisoCaverna,${JSON.stringify(read())});Estado.salvar(s,'campanha');return {id:e.id,key};})()`);
    await load();
    await evaluate(`(()=>{
      const q=window.scorpionProbe={events:[],done:false},seen=new WeakSet(),tick=Aventura.tick;
      Aventura.tick=function(s,dt){
        const a=s.adv,f=a.visited[a.run+'-45'],e=f?.enemies.find(o=>o.id==='${config.id}');
        if(!e||q.done)return tick(s,dt);
        if(!q.start){q.start=a.clock;q.initial={hp:s.hp,enemyHP:e.hp,energy:s.energy,pos:[s.x,s.y],foePos:[e.x,e.y]};}
        const result=tick(s,dt),t=+(a.clock-q.start).toFixed(3);
        if(e.pending?.id==='${special}'&&!q.tell)q.tell={t,duration:e.pending.duration,at:e.pending.at-q.start};
        q.t=t;
        q.last={t,hp:s.hp,enemyHP:e.hp,energy:s.energy,pos:[s.x,s.y],foePos:[e.x,e.y],exposed:e.coreExposed>a.clock};
        if(e.coreExposed>a.clock&&!q.exposure)q.exposure={t,left:e.coreExposed-a.clock};
        for(const ev of Aventura.effects(s)){
          if(seen.has(ev))continue;seen.add(ev);
          if(['impact','deflect','release','windup','block','dodge','magic'].includes(ev.kind))
            q.events.push({t,art:ev.art,kind:ev.kind,actor:ev.actor,target:ev.target,amount:ev.amount,root:a.rootUntil>a.clock,burn:Math.max(0,(a.dot?.end||0)-a.clock),exposed:e.coreExposed>a.clock});
        }
        if(t>=3.2||a.dead)q.done=true;return result;
      };
    })()`);
    const name=version+'-'+mode;
    await record('pos-correcoes/campanha-45-r21/escorpiao/'+name,async()=>{
      await click('#start');await until('!!scorpionProbe.tell');
      if(mode==='guarda')await c('Input.dispatchKeyEvent',{type:'keyDown',key:'Shift',code:'ShiftLeft'});
      if(mode==='flanco')await walk(config.key,430);
      if(mode==='gelo'||mode==='contra-ataque')await press('f','KeyF');
      if(mode==='contra-ataque'){await until('!!scorpionProbe.exposure');await press('x','KeyX');}
      if(mode==='defesa-precisa'||mode==='esquiva'){
        await until('scorpionProbe.tell.at-scorpionProbe.t<'+(mode==='esquiva'?.44:.145));
        if(mode==='esquiva')await press(' ','Space');
        else await c('Input.dispatchKeyEvent',{type:'keyDown',key:'Shift',code:'ShiftLeft'});
      }
      await until('scorpionProbe.done');
      if(mode==='guarda'||mode==='defesa-precisa')await c('Input.dispatchKeyEvent',{type:'keyUp',key:'Shift',code:'ShiftLeft'});
    },Infinity);
    const result=await evaluate('scorpionProbe');
    if(errors.length)throw Error(errors.join('\n'));
    fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify({mode,...config,...result},null,2)+'\n');
    console.log(name,result.tell,result.last,result.events.filter(x=>x.art==='action_ember_scorpion_special'&&x.target==='player'&&['impact','deflect'].includes(x.kind)).map(x=>[x.kind,x.amount,x.burn]));
  }
};
