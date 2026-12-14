'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({load,evaluate,click,walk,press,sleep,until,record,errors}){
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),relative='campanha-45-r19/golpes-perigosos/';
  const raw=fs.readFileSync(path.join(base,'campanha-45-r17/partida-final.json'),'utf8');
  const result=[];
  const early=process.env.PROTO_GOLPES_R19==='inicio';
  const encounters=early?[['enemy_cave_leaper','bote-parado'],['enemy_cave_leaper','bote-contra-ataque']]:[['enemy_corrupted_orc_champion','pancada'],['enemy_construct_sentry','sobrecarga']];
  for(const [type,label] of encounters){
    await evaluate('('+function(raw,type){
      localStorage.setItem('cindars-hope.web.v1.campanha',raw);
      const early=type==='enemy_cave_leaper',s=early?Estado.novo():Estado.carregar('campanha'),a=s.adv;
      if(early){s.intro=-1;s.tutorial=false;a.world=41;}
      s.scene='cave';a.floor=early?15:65;Aventura.view(s);
      const f=a.visited[a.run+'-'+a.floor],e=f.enemies.find(q=>q.type===type)||{id:'controle-r19',type,level:a.floor,phase:1,hp:250,maxHp:250};
      const dx=early?110:type==='enemy_construct_sentry'?88:38;
      let center;
      for(let y=.26;y<.82&&!center;y+=.02)for(let x=.25;x<.80&&!center;x+=.018){
        const clear=(px,py)=>PisoCaverna.clear(x+px/3072,y+py/2048,f.nodes);
        if([-60,0,38,88,120].every(px=>[-64,-32,0,32,64].every(py=>clear(px,py)))&&Aventura.sight(s,{x,y},{x:x+dx/3072,y}))center={x,y};
      }
      if(!center)throw Error('Faltou espaço de controle');
      Object.assign(s,center,{hp:100,energy:100});
      Object.assign(a,{heading:'right',grace:0,guard:0,dead:false,barrier:0,conflict:null,zone:null,casting:null});
      Object.assign(e,{...center,x:center.x+dx/3072,postX:center.x+dx/3072,postY:center.y,hp:early?42:250,maxHp:early?42:250,sealed:false,dead:false,pending:null,next:a.clock+.9,uses:early||type==='enemy_construct_sentry'?0:1});
      if(early)a.target=e.id;
      delete e.eliteAffix;f.enemies=[e];f.shots=[];f.blasts=[];f.trap=false;
      if(!Estado.salvar(s,'campanha'))throw Error('Falha ao preparar cópia isolada');
    }.toString()+')('+JSON.stringify(raw)+','+JSON.stringify(type)+')');
    await load();
    await evaluate('('+function(){
      const tick=Aventura.tick,reads=window.dangerTrial={seen:[]};
      Aventura.tick=function(s,dt){
        const out=tick(s,dt),a=s.adv,e=a.visited[a.run+'-'+a.floor]?.enemies[0];
        if(e){
          const data={clock:a.clock,hp:s.hp,energy:s.energy,player:[s.x,s.y],id:e.type,pending:e.pending?.id||null,uses:e.uses,heading:a.heading,
            circle:e.pending?.radiusPx,width:e.pending?.beamWidth,foeHp:e.hp,missUntil:e.chargeMissUntil,weapon:a.right,armor:a.worn};
          const key=JSON.stringify([data.hp,data.pending,data.uses,data.foeHp]);
          if(key!==reads.last){reads.last=key;reads.seen.push(data);}
        }
        return out;
      };
    }.toString()+')()');
    await click('#start');
    await record('pos-correcoes/'+relative+label+'-controle',async()=>{
      await until('dangerTrial.seen.some(e=>e.pending?.endsWith("_special"))');
      if(label==='sobrecarga')await walk('w',500);
      if(label==='bote-contra-ataque')await walk('w',290);
      await until('dangerTrial.seen.some((e,i,a)=>i&&a[i-1].pending?.endsWith("_special")&&!e.pending)');
      if(label==='bote-contra-ataque'){await walk('s',80);await press('x','KeyX');}
      await sleep(500);
    },Infinity);
    const events=await evaluate('dangerTrial.seen');result.push({type,input:label==='sobrecarga'?'W por 500 ms':label==='bote-contra-ataque'?'W 290 ms, S 80 ms, X':'aguardar',events});
    if(early){
      const landing=events.find(e=>e.uses===1),end=events.at(-1);
      if(!landing||label==='bote-parado'&&landing.hp!==75)throw Error('Impacto inicial não confirmado');
      if(label==='bote-contra-ataque'&&(landing.hp!==100||end.foeHp>=landing.foeHp||end.clock>landing.missUntil))
        throw Error('Desvio e contra-ataque não confirmados na janela');
    }
    fs.writeFileSync(path.join(base,relative,early?'inicio-browser.json':'controles-browser.json'),JSON.stringify({result,errors},null,2)+'\n');
  }
  if(errors.length)throw Error(errors.join('\n'));
};
