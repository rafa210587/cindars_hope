'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {decision}=require('./maga-andar80-r27.cjs');
function replay(source,policy,spacing,cadence,reference){
  const s=Estado.carregar('teste',{getItem:()=>source}),a=s.adv,f=a.visited[a.run+'-80'],boss=f.enemies.find(e=>e.boss);
  const start=a.clock,initial={hp:s.hp,mana:s.mana,boss:boss.hp,barrier:a.barrier,potions:s.bag[s.quick[0]],gold:s.gold,seed:a.world,run:a.run,level:s.level,armor:a.worn,staff:a.right,position:[s.x,s.y]};
  const seen=new WeakSet(),tape=[],uses=[],war=[],hpLoss=[],phases=[],impacts=[],casts=[];
  let lastDrink=-Infinity,blocked=0,barrierAbsorbed=0,barrierExpired=0,walk=0,damageToBoss=0;
  const consumable=s.quick[0],step=.15,max=3200;
  window.mage80={live:s,uses,last:null};
  for(let i=0;i<max&&s.hp>0&&boss.hp>0;i++){
    const t=Math.round(i*step*1000)/1000;
    if(s.hp<=85&&(s.bag[consumable]||0)>0){
      if(t-lastDrink+1e-8>=spacing){
        const before=s.hp,stock=s.bag[consumable];Mochila.act(s,'pack:use:0');
        if((s.bag[consumable]||0)!==stock-1||s.hp<=before)throw Error('Atalho consumível não aplicou a cura');
        lastDrink=t;uses.push({t,from:before,to:s.hp});
      }else blocked++;
    }
    const oldBoss=boss.hp,oldHp=s.hp,oldBarrier=a.spellBarrier?{...a.spellBarrier}:null;
    mage80.last={dead:a.dead,boss:boss.hp};
    let input=reference?.[i];
    if(!input){
      if(reference)throw Error('O replay terminou antes da variante');
      const v=window.r28Decision(policy==='andar',false);
      input={key:(i%cadence===0?v.key:''),dir:v.direction};
    }
    tape.push(input);
    if(input.dir){
      const dx=Number(input.dir.includes('d'))-Number(input.dir.includes('a')),dy=Number(input.dir.includes('s'))-Number(input.dir.includes('w'));
      const n=Math.hypot(dx,dy),before={x:s.x,y:s.y};
      a.heading=(dy<0?'up':dy>0?'down':'')+(dx<0?'left':dx>0?'right':'');
      for(let j=0;j<5;j++){
        const pixels=121*Aventura.speed(s)*step/5;
        PisoCaverna.move(s,s.x+pixels*dx/n/3072,s.y+pixels*dy/n/2048,f.nodes,f.enemies.filter(e=>e.hp>0&&!e.sealed));
      }
      walk+=Math.hypot((s.x-before.x)*3072,(s.y-before.y)*2048);Aventura.stepTrap(s,before);
    }
    if(input.key){
      const mana=s.mana,cmd={f:'av:magic',1:'av:slot:0',2:'av:slot:1',4:'av:slot:3',x:'av:light'}[input.key];
      if(cmd)Aventura.act(s,cmd);
      if(s.mana<mana)casts.push({t,cmd,spent:mana-s.mana});
    }
    Aventura.tick(s,step);
    if(s.hp<oldHp)hpLoss.push({t:t+step,amount:oldHp-s.hp});
    if(boss.hp<oldBoss)damageToBoss+=oldBoss-boss.hp;
    if(oldBarrier){
      const lost=oldBarrier.points-(a.spellBarrier?.points||0);
      if(lost>0){if(oldBarrier.until>a.clock)barrierAbsorbed+=lost;else barrierExpired+=lost;}
    }
    if(phases.at(-1)?.phase!==boss.phase)phases.push({t:t+step,phase:boss.phase,hp:boss.hp});
    for(const e of Aventura.effects(s)){
      if(seen.has(e))continue;seen.add(e);
      if(e.target==='player'&&['deflect','impact'].includes(e.kind))impacts.push({t:t+step,kind:e.kind,art:e.art,actor:e.actor,amount:e.amount||0,guarded:!!e.guarded});
    }
    if(i%20===0)war.push({t:t+step,hp:s.hp,boss:boss.hp,stock:s.bag[consumable]||0});
  }
  return {initial,spacing,policy,cadence,result:s.hp<=0?'derrota':boss.hp<=0?'vitória':'em aberto',seconds:tape.length*step,hp:s.hp,boss:boss.hp,mana:s.mana,
    healed:uses.reduce((n,x)=>n+x.to-x.from,0),received:hpLoss.reduce((n,x)=>n+x.amount,0),damageToBoss,barrierAbsorbed,barrierExpired,walk,blocked,uses,phases,hpLoss,impacts,casts,samples:war,tape};
}
module.exports=async({load,evaluate,assert,errors})=>{
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),out=path.join(base,'campanha-45-r28/cura');
  fs.mkdirSync(out,{recursive:true});
  const src=fs.readFileSync(path.join(base,'campanha-45-r25/antes-da-radial-spell_ice_nova.json'),'utf8');
  const hash=x=>crypto.createHash('sha256').update(x).digest('hex'),report={sourceHash:hash(src),rows:[]};
  await load();await evaluate('window.r28Decision=('+decision.toString()+');window.r28Replay=('+replay.toString()+');window.r28Source='+JSON.stringify(src));
  for(const policy of ['parada','andar'])for(const cadence of [1,2]){
    const initial=await evaluate('r28Replay(r28Source,'+JSON.stringify(policy)+',0,'+cadence+',null)');
    const tape=initial.tape;delete initial.tape;
    const tapeHash=hash(JSON.stringify(tape)),file=policy+'-'+cadence;
    fs.writeFileSync(path.join(out,'entradas-'+file+'.json'),JSON.stringify(tape));
    const rows=[];
    for(const spacing of [0,4,8]){
      const expr='r28Replay(r28Source,'+JSON.stringify(policy)+','+spacing+','+cadence+','+JSON.stringify(tape)+')';
      const run=await evaluate(expr),repeat=await evaluate(expr);
      assert.deepEqual(repeat,run);
      assert.deepEqual(run.tape,tape.slice(0,run.tape.length));delete run.tape;
      if(!spacing)assert.deepEqual(run,initial);
      assert.deepEqual(run.initial,initial.initial);
      assert.equal(run.initial.hp+run.healed-run.received,run.hp);
      assert.ok(run.uses.every((u,i)=>!i||u.t-run.uses[i-1].t+.00001>=spacing));
      rows.push({...run,tapeHash,repetitions:2});console.log(file,spacing,run.result,run.seconds,run.uses.length,run.hp,run.boss);
    }
    report.rows.push(...rows);fs.writeFileSync(path.join(out,'resultado.json'),JSON.stringify(report,null,2));
  }
  assert.deepEqual(errors,[]);
};
