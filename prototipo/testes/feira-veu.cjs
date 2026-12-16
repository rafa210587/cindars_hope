'use strict';
// Repetir a rota integral de um save já produzido pela campanha, até abrir a feira.
function observeMarket(obstacle){
  const trace=window.marketTrace={frames:0,longest:0,stationary:0,blocked:{},opened:false};
  const draw=HabitantesAnimados.town;
  HabitantesAnimados.town=function(s,...args){
    if(trace.started){
      trace.frames++;
      const x=Math.round(s.x*1536),y=Math.round(s.y*1024);
      if(trace.frames<=12)(trace.path??=[]).push([x,y]);
      trace.stationary=trace.x===x&&trace.y===y?trace.stationary+1:0;
      if(trace.stationary>trace.longest){trace.longest=trace.stationary;trace.stop=[x,y];}
      trace.x=x;trace.y=y;
    }
    const actors=draw.call(this,s,...args);
    if(obstacle){
      // Obstáculo de ensaio estacionário. A posição e a colisão do jogador continuam as do jogo.
      const actor=actors.find(p=>p.key==='npc_zrix');
      if(actor){
        const goal=obstacle==='corredor'?{x:772/1536,y:842/1024}:obstacle==='banca'?{x:.278,y:.504}:{x:.499,y:.818};
        Object.assign(actor,{x:goal.x*1536,y:goal.y*1024,activity:'sleep',moving:false});
      }
    }
    return actors;
  };
  const create=CorposMundo.criar;
  CorposMundo.criar=function(...params){
    const crowd=create(...params),check=crowd.passagem;
    crowd.passagem=(a,b,actors,...args)=>{
      const ok=check(a,b,actors,...args);
      if(trace.started&&!ok)for(const npc of actors)if(!check(a,b,[npc],...args))trace.blocked[npc.key]=(trace.blocked[npc.key]||0)+1;
      return ok;
    };
    return crowd;
  };
  const walk=yearTest.walk;
  yearTest.walk=(name,...options)=>{
    if(name!=='Mercado')return walk(name,...options);
    trace.started=true;
    try{
      trace.steps=walk(name,260,0);
      trace.opened=yearTest.el('panelBody').dataset.area==='market';
    }catch(err){
      if(!String(err.message).startsWith('Trajeto Mercado'))throw err;
    }
    trace.title=yearTest.el('panelTitle').innerText;
    throw Error('Fim do percurso medido');
  };
}
module.exports=async({play,invest,evaluate,fs,path,out,capture,assert,errors,baseline})=>{
  await evaluate('('+require('./ano-pasto.cjs').observe+')()');
  const obstacle=process.env.PROTO_OBSTACULO_FEIRA||'';
  await evaluate('('+observeMarket+')('+JSON.stringify(obstacle)+')');
  const day=await evaluate("JSON.parse(localStorage.getItem('cindars-hope.web.v1.campanha')).day");
  const result=await evaluate('(()=>{try{('+play+')('+day+',false,null,false,'+invest+')}catch(e){if(e.message!=="Fim do percurso medido")throw e;}return marketTrace})()');
  console.log(day,result);assert.deepEqual(errors,[]);
  const name='feira-'+day+(obstacle?'-'+obstacle:'')+(baseline?'-antes':'-depois');
  fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify({day,...result},null,2)+'\n');
  // Aguarda a decodificação assíncrona dos sprites fora do lote de passos.
  await new Promise(resolve=>setTimeout(resolve,1400));
  await evaluate('yearTest.frame()');
  await capture(name);
  if(!baseline){
    assert.ok(result.opened);
    assert.ok(result.longest<60,'Jogador parado por 60 quadros a caminho da feira');
  }
};
