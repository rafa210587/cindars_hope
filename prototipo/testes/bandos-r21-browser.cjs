'use strict';
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
module.exports=async function({load,evaluate,click,label,press,until,record,errors}){
  const version=process.env.PROTO_BANDOS_R21;
  const base=path.resolve(__dirname,'../evidencia/pos-correcoes');
  const out=path.join(base,'campanha-45-r21/bandos');
  fs.mkdirSync(out,{recursive:true});
  for(const floor of [80,90]){
    if(version==='retirada'&&floor===80)continue;
    const source=fs.readFileSync(path.join(base,'campanha-45-r20/saida',floor+'-vitoria.json'),'utf8');
    // O guerreiro saiu do duelo do 80 com menos de um ponto de vigor.
    for(const response of (version==='retirada'?['esquiva-e-caminho']:floor===80?['parado']:['parado','esquiva'])){
      await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(source)+')');
      await load();
      await evaluate(`(()=>{
        const q=window.packProbe={inputs:[],events:[],frames:[],done:false},tick=Aventura.tick,seen=new WeakSet();
        Aventura.tick=function(s,dt){
          const a=s.adv;
          if(s.scene!=='cave'||q.done)return tick(s,dt);
          if(!q.start){q.start=a.clock;q.initial={hp:s.hp,energy:s.energy,x:s.x,y:s.y};}
          const result=tick(s,dt),t=+(a.clock-q.start).toFixed(3);
          for(const ev of Aventura.effects(s)){
            if(seen.has(ev))continue;seen.add(ev);
            if(['impact','deflect','windup','dodge','release'].includes(ev.kind))q.events.push({kind:ev.kind,t,actor:ev.actor,art:ev.art,target:ev.target,amount:ev.amount});
          }
          q.t=t;q.last={t,hp:s.hp,energy:s.energy,x:s.x,y:s.y,dead:a.dead};
          if(t>=5||a.dead)q.done=true;
          return result;
        };
      })()`);
      const name=[version,floor,response].join('-');
      await record('pos-correcoes/campanha-45-r21/bandos/'+name,async()=>{
        await click('#start');
        if(response.startsWith('esquiva')){
          await until('packProbe.t>=.10');
          await evaluate('packProbe.inputs.push({key:"Space",t:packProbe.t})');
          await press(' ','Space');
          if(response==='esquiva-e-caminho'){
            await press('m','KeyM');await label('Descer um andar');
            await evaluate('packProbe.inputs.push({map:"Descer um andar",t:packProbe.t})');
          }
        }
        await until('packProbe.done',120);
      },Infinity);
      const result=await evaluate('({initial:packProbe.initial,end:packProbe.last,inputs:packProbe.inputs,events:packProbe.events})');
      if(response.startsWith('esquiva')&&!result.events.some(e=>e.kind==='dodge'))throw Error('Esquiva não executada em '+name);
      fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify({source:floor+'-vitoria.json',sha256:createHash('sha256').update(source).digest('hex'),...result,errors},null,2)+'\n');
      console.log(name,result.end,result.events.filter(e=>e.kind==='impact'&&e.target==='player').length);
    }
  }
};
