/* Percursos físicos no pasto e durante uma investida de criatura no Chromium. */
module.exports=async function({viewport,out,fs,path,c,load,evaluate,click,label,until,record,sleep,errors,assert}){
  await viewport(412,780);fs.mkdirSync(path.join(out,'colisao'),{recursive:true});
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    document.addEventListener('DOMContentLoaded',()=>{
      const make=CorposMundo.criar,tick=Aventura.tick;
      window.pasto=[];window.investida=[];
      CorposMundo.criar=(escala)=>{
        const engine=make(escala),resolve=engine.resolver;
        engine.resolver=(proposed,player,...args)=>{
          const actors=resolve(proposed,player,...args),cow=actors.find(a=>a.key==='cow');
          if(cow)pasto.push({x:player.x,y:player.y,cx:cow.x,cy:cow.y,livre:CorposMundo.passagem(player,player,actors)});
          return actors;
        };return engine;
      };
      Aventura.tick=(s,dt)=>{
        const result=tick(s,dt),enemy=s.adv?.visited?.['1-1']?.enemies?.[0];
        if(s.scene==='cave'&&enemy)investida.push({x:s.x,y:s.y,e:enemy.x,usos:enemy.uses||0,livre:PisoCaverna.separado(s,enemy)});
        return result;
      };
    },{once:true});`});
  await load();
  await evaluate(`(()=>{const s=Estado.novo();s.scene='farm';s.day=1;s.hour=12;s.intro=-1;s.tutorial=false;
    s.x=223/1500;s.y=.663;Aldeia.init(s);s.village.herd.animal_cow={};Estado.salvar(s,'teste');})()`);
  await click('#secondary');await label('Retomar a última cópia de teste');await until('pasto.length>4');
  await record('colisao/travessia-no-pasto',async()=>{
    await c('Input.dispatchKeyEvent',{type:'keyDown',key:'d',code:'KeyD'});
    try{await until('pasto.at(-1).x>pasto[0].cx+35');}
    finally{await c('Input.dispatchKeyEvent',{type:'keyUp',key:'d',code:'KeyD'});}
  },24);
  assert.ok(await evaluate('pasto.every(p=>p.livre)'),'colisão na travessia do pasto');
  await load();
  await evaluate(`(()=>{const s=Estado.novo();s.scene='farm';s.day=1;s.hour=12;s.intro=-1;s.tutorial=false;
    s.x=509/1500;s.y=.761;Aldeia.init(s);s.village.herd.animal_chicken={};s.village.homesBuilt=['coop'];
    Estado.salvar(s,'teste');})()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await sleep(260);
  await record('colisao/galinha-no-terreiro',async()=>{
    await c('Input.dispatchKeyEvent',{type:'keyDown',key:'w',code:'KeyW'});
    try{await sleep(480);}
    finally{await c('Input.dispatchKeyEvent',{type:'keyUp',key:'w',code:'KeyW'});}
  },20);
  await evaluate('window.dispatchEvent(new Event("pagehide"))');
  const y=await evaluate(`JSON.parse(localStorage.getItem('cindars-hope.web.v1.teste')).y*1000`);
  assert.ok(y>=745.5&&y<750,'sola parou junto à cerca do galinheiro em '+y);
  await load();
  await evaluate(`(()=>{
    const s=Estado.novo();s.scene='cave';s.intro=-1;s.tutorial=false;s.hour=10;Aldeia.init(s);Aventura.init(s);s.adv.world=713;Aventura.view(s);
    const f=s.adv.visited['1-1'],e=f.enemies[0];f.enemies=[e];
    const candidates=[.5,.49,.51,.48,.52];
    const center=candidates.find(x=>Array.from({length:90},(_,i)=>PisoCaverna.clear(x+(i-45)/1536,.6,f.nodes)).every(Boolean));
    if(!center)throw Error('Sem faixa de aproximação');
    s.x=center;s.y=.6;e.x=s.x-39/1536;e.y=s.y;
    const attack=Object.keys(AventuraDados.enemyActions).find(k=>[5,6,7].includes(AventuraDados.enemyActions[k].kind));
    e.pending={id:attack,at:s.adv.clock+1.1,x:s.x+43/1536,y:s.y};e.uses=0;Estado.salvar(s,'teste');
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await record('colisao/investida-na-caverna',async()=>{await until('investida.some(p=>p.usos>0)');await sleep(200);},24);
  const trace=await evaluate('investida');
  assert.ok(trace.every(p=>p.livre&&p.e<p.x),'investida atravessou o apoio do protagonista');
  assert.ok((trace.find(p=>p.usos>0).e-trace[0].e)*1536>8,'criatura avançou em direção ao alvo');
  assert.deepEqual(errors,[]);
  console.log('PASS · caminhada por teclado junto à vaca e investida até a borda do corpo no Chromium');
};
