/* Ensaio controlado com os corpos e o teclado da campanha. */
module.exports=async function({viewport,fs,path,out,evaluate,click,label,until,c,record,capture,assert,errors}){
  await viewport(412,780);fs.mkdirSync(path.join(out,'ruas'),{recursive:true});
  // Cena controlada de escala: dois moradores usam as faixas externas e o jogador cruza pelo centro.
  await evaluate(`(()=>{
    const s=Estado.novo();s.scene='town';s.x=317/1250;s.y=426/833;s.intro=-1;s.tutorial=false;Aldeia.init(s);Estado.salvar(s,'teste');
    const town=HabitantesAnimados.town,factory=CorposMundo.criar;
    HabitantesAnimados.town=(s,t)=>town(s,t).filter(a=>!['npc_dagna','npc_tibbet'].includes(a.key)&&!(a.x>285*1536/1250&&a.x<380*1536/1250&&a.y>340*1024/833&&a.y<445*1024/833)).concat(
      ['npc_dagna','npc_tibbet'].map((key,i)=>HabitantesAnimados.body(key,'npc',{
        x:(i?328:306)*1536/1250,y:398*1024/833,dx:0,dy:1,moving:false,distance:0
      },49,t)));
    window.provaFaixas=[];
    CorposMundo.criar=(...args)=>{const system=factory(...args),resolve=system.resolver;
      system.resolver=(proposed,player,...args)=>{
        const result=resolve(proposed,player,...args);
        const sides=result.filter(a=>['npc_dagna','npc_tibbet'].includes(a.key));
        window.provaFaixas.push({x:player.x*1250/1536,y:player.y*833/1024,livre:CorposMundo.passagem(player,player,result),sides:sides.map(a=>a.x*1250/1536)});
        if(window.pararNaLinha&&player.y*833/1024<=398){
          window.dispatchEvent(new KeyboardEvent('keyup',{key:'w'}));window.pararNaLinha=false;
        }
        if(window.contornarPoste&&player.x*1250/1536>=335){
          window.dispatchEvent(new KeyboardEvent('keyup',{key:'d'}));window.contornarPoste=false;
        }
        return result;
      };return system;};
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');await until('provaFaixas.length>2');
  await evaluate('window.pararNaLinha=true');
  const key=type=>c('Input.dispatchKeyEvent',{type,key:'w',code:'KeyW'});
  await record('ruas/feira-tres-faixas',async()=>{
    await key('keyDown');await until('!window.pararNaLinha');await key('keyUp');
    await capture('ruas/feira-tres-lado-a-lado');
    await evaluate('window.contornarPoste=true');
    const right=type=>c('Input.dispatchKeyEvent',{type,key:'d',code:'KeyD'});
    await right('keyDown');await key('keyDown');
    try{await until('!window.contornarPoste && provaFaixas.at(-1).y<359');}
    finally{await key('keyUp');await right('keyUp');}
  },25);
  const samples=await evaluate('provaFaixas');
  assert.ok(samples.every(p=>p.livre));
  assert.ok(samples.some(p=>p.y<373&&p.x>=335));
  assert.ok(samples.some(p=>Math.abs(p.y-398)<2.5&&p.sides.some(x=>Math.abs(x-306)<1)&&p.sides.some(x=>Math.abs(x-328)<1)));
  assert.deepEqual(errors,[]);console.log('PASS · jogador entre Dagna e Tibbet no corredor das bancas');
};
