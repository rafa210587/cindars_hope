module.exports=async({load,walk,evaluate,viewport,capture,click,label,until,sleep,errors})=>{
  const tag=process.env.PROTO_ELENCO;
  await viewport(840,540);
  if(tag==='campanha'){
    await evaluate(`(()=>{
      const s=Estado.novo(),v=s.village;s.intro=-1;s.tutorial=false;s.scene='town';s.hour=10;
      s.x=642/1250;s.y=559/833;
      for(const id of Object.keys(RotinasCidade.profiles)){
        if(!GrupoCampanha.valid(GrupoCampanha.create(id).defaults))throw Error('Conjunto inicial inválido '+id);
      }
      for(const [i,id] of ['npc_renko','npc_brumdar','npc_liora','npc_alaric'].entries()){
        v.friend[id]=60;
        for(const q of AldeiaDados.chains.filter(q=>q.npc===id&&q.step<=2))v.chainLog[q.id]={done:true};
        Aldeia.act(s,'v:companions:recruit:'+id);Aldeia.act(s,i?'v:companions:job:'+(i-1):'v:companions:follow:'+id);
        const gear=GrupoCampanha.create(id).defaults;
        if(id==='npc_renko')Object.assign(gear,{id:'weapon_bow_steel',cape:'cape_3',element:'fire'});
        if(!GrupoCampanha.equip(v,id,gear))throw Error(id);
      }
      if(!Estado.salvar(s))throw Error('save da campanha');
    })()`);
    await load();await click('#start');await until('document.querySelector("#shade").hidden');
    await sleep(600);await walk('d',700);await sleep(450);await capture('grupo-cidade','png');
    await load();
    await evaluate(`(()=>{
      const s=Estado.carregar();
      if(s.village.party.length!==1||Aldeia.farmWorkers(s.village).length!==3||s.village.outfits.npc_renko.id!=='weapon_bow_steel')throw Error('grupo após recarregar');
      s.scene='farm';s.x=.445;s.y=.42;if(!Estado.salvar(s))throw Error('fazenda');
    })()`);
    await load();
    await evaluate(`(()=>{const draw=GrupoCampanha.drawWorker;window.trabalhadores=new Set();GrupoCampanha.drawWorker=(c,a,...args)=>{trabalhadores.add(a.key);draw(c,a,...args)}})()`);
    await click('#start');await until('trabalhadores.size===3');await sleep(450);await capture('grupo-fazenda','png');
    await load();
    await evaluate(`(()=>{
      const s=Estado.carregar();
      s.scene='cave';s.adv.world=713;Aventura.arrive(s);
      const f=s.adv.visited['1-1'],e=f.enemies.find(e=>!e.sealed&&!e.boss);
      f.enemies=[e];e.hp=e.maxHp=400;e.stun=s.adv.clock+30;
      for(let i=0;i<16;i++){
        e.x=s.x+Math.cos(i*Math.PI/8)*.028;e.y=s.y+Math.sin(i*Math.PI/8)*.042;
        if(PisoCaverna.clear(e.x,e.y,f.nodes)&&Aventura.sight(s,s,e))break;
      }
      if(!Estado.salvar(s))throw Error('caverna');
    })()`);
    await load();
    await evaluate(`(()=>{const tick=Aventura.tick;Aventura.tick=(s,dt)=>{window.grupoTeste=s;return tick(s,dt)}})()`);
    await click('#start');
    await until("window.grupoTeste?.adv.visited['1-1'].enemies[0].hp<400");
    await capture('grupo-combate','png');
    if(errors.length)throw Error(errors.join('\n'));
    return;
  }
  if(tag==='jogo'){
    await click('#secondary');await label('Companheiros e trabalhos');
    await label('Convidar · '+await evaluate('AldeiaDados.people.npc_renko.name'));
    const roles=['Semeadura','Rega','Colheita','Lenha','Pesca','Cuidado animal','Artesanato','Organização','Mineração'];
    for(const [i,name] of roles.entries()){
      await label(name);
      await until(`document.querySelector('canvas[data-companion="npc_renko"][data-job="${i}"]')!==null`);
      await sleep(140);
    }
    await capture('companheiro-jogo','png');
    await label('Treinar e experimentar equipamento');
    await until('document.querySelector("#panelBody iframe")?.src.endsWith("npc=npc_renko")');
    await until('[...document.querySelectorAll("#panelBody button")].some(b=>b.textContent==="Equipar e salvar"&&!b.disabled)');
    await sleep(750);
    await capture('companheiro-treino','png');
    await label('Equipar e salvar');
    await until("!!Estado.carregar('teste')?.village.outfits?.npc_renko");
    await click('#close');
    await until('document.querySelector(\'canvas[data-companion="npc_renko"][data-job="8"]\')&&!document.querySelector("#panelBody iframe")');
    await label('Acompanhar na caverna · '+await evaluate('AldeiaDados.people.npc_renko.name'));
    await until("Estado.carregar('teste')?.village.party?.includes('npc_renko')");
    await sleep(450);await capture('companheiro-equipado','png');
    await click('#close');await sleep(1250);
    await capture('companheiro-seguindo','png');
    if(errors.length)throw Error(errors.join('\\n'));
    return;
  }
  await evaluate(`(()=>{const s=Estado.novo();s.scene='town';s.x=642/1250;s.y=559/833;s.day=2;s.hour=10;s.intro=-1;s.tutorial=false;Aldeia.init(s);Estado.salvar(s,'teste');})()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('document.querySelector("#shade").hidden');await sleep(1200);
  await capture('elenco-rua-'+tag,'png');
  await evaluate(`(async()=>{
    const art={},H=HabitantesAnimados,profiles=RotinasCidade.profiles;
    const keys=Object.keys(profiles);
    await Promise.all([...keys.filter(k=>k!=='npc_nymiriano'),'oficios','pausa'].map(async id=>{
      const src='arte/habitantes/'+id+'.png',im=art[src]=new Image();im.src=src;await im.decode();
    }));
    const hero=new Image();hero.src='arte/personagem.png';await hero.decode();
    const pilotStage=document.createElement('canvas');pilotStage.width=160;pilotStage.height=144;
    window.board=(pilot)=>{
      const ids=pilot?['npc_pip','npc_liora']:keys,cols=pilot?10:8;
      const c=document.createElement('canvas'),g=c.getContext('2d');
      c.width=pilot?1000:1280;c.height=pilot?600:1440;
      g.imageSmoothingEnabled=false;g.fillStyle='#61767a';g.fillRect(0,0,c.width,c.height);
      if(typeof pilot==='number'){
        c.width=1440;c.height=900;g.imageSmoothingEnabled=false;
        keys.slice(pilot*6,pilot*6+6).forEach((key,i)=>{
          const y=i*150;
          g.fillStyle=i%2?'#304140':'#243436';g.fillRect(0,y,1440,150);
          g.fillStyle='#f6d699';g.font='14px system-ui';g.fillText(key.slice(4),8,y+18);
          const src=key==='npc_nymiriano'?'npc_vaalara_wanderer_01':key;
          for(let n=0;n<8;n++){
            const sector=[2,1,0,7,6,5,4,3][n],angle=sector*Math.PI/4;
            const a=H.body(key,'npc',{x:340+146*n,y:y+135,dx:Math.cos(angle),dy:Math.sin(angle),moving:true,distance:(3*n+3)%20},125,1);
            if(n===0||n===2){
              g.save();g.translate(n?198:70,y+135);if(a.flip)g.scale(-1,1);
              g.drawImage(art['arte/habitantes/'+src+'.png'],0,96*Math.floor(a.frame/5),96,96,-60,-118,120,120);g.restore();
            }
            H.draw(g,a,url=>art[url]);
          }
        });
      }else if(pilot==='small'){
        c.width=1200;c.height=1080;g.imageSmoothingEnabled=false;
        g.fillStyle='#435052';g.fillRect(0,0,1200,1080);
        ['pip','nimble','brumdar','renko','tibbet','tovin'].forEach((name,i)=>{
          const key='npc_'+name;
          for(let col=0;col<4;col++){
            const angle=[2,3,0,5][col]*Math.PI/4;
            const a=H.body(key,'npc',{x:col*300+222,y:i*180+165,dx:Math.cos(angle),dy:Math.sin(angle),moving:col>0,distance:col*4},168,0);
            g.save();g.translate(col*300+76,a.y);if(a.flip)g.scale(-1,1);
            g.drawImage(art['arte/habitantes/'+key+'.png'],0,96*Math.floor(a.frame/5),96,96,-84,-165,168,168);g.restore();
            H.draw(g,a,url=>art[url]);
          }
        });
      }else if(pilot==='bases'){
        c.width=1200;c.height=900;g.imageSmoothingEnabled=false;g.fillStyle='#121e20';g.fillRect(0,0,1200,900);
        keys.forEach((key,i)=>{
          const x=i%5*240,y=Math.floor(i/5)*150;
          g.fillStyle='#263939';g.fillRect(x,y,238,148);
          g.fillStyle='#f6d699';g.font='13px system-ui';
          g.fillText(AldeiaDados.people[key]?.name||'Nymirian',x+12,y+17);
          const src=key==='npc_nymiriano'?'npc_vaalara_wanderer_01':key;
          g.drawImage(art['arte/habitantes/'+src+'.png'],0,0,96,96,x+1,y+23,120,120);
          const a=H.body(key,'npc',{x:x+175,y:y+139,dx:0,dy:1,moving:false},120,0);
          H.draw(g,a,url=>art[url]);
        });
      }else if(pilot==='hero'){
        ['herói','alaric','brumdar','liora'].forEach((id,i)=>{
          g.fillStyle='#fff';g.font='16px system-ui';g.fillText(id,16,i*150+20);
          for(let j=0;j<8;j++){
            const x=65+j*124,y=146+i*150,angle=j*Math.PI/4;
            if(i===0){
              const b=pilotStage.getContext('2d');b.clearRect(0,0,160,144);
              Oficina.paint(b,hero,{id:'weapon_sword_iron',dir:Piloto.dirs[j],action:'walk',carry:'back',empty:true},j*2);
              g.drawImage(pilotStage,x-120,y-160,240,216);
            }else H.draw(g,H.body('npc_'+id,'npc',{x,y,dx:Math.cos(angle),dy:Math.sin(angle),moving:true,distance:j*2},132,1),url=>art[url]);
          }
        });
      }else ids.forEach((key,i)=>{
        const x=pilot?0:640*(i%2),y=pilot?300*i:96*Math.floor(i/2);
        g.fillStyle='#fff';g.font='12px system-ui';g.fillText(key.slice(4),x+4,y+13);
        for(let n=0;n<(pilot?30:cols);n++){
          const sector=pilot?[2,0,5][Math.floor(n/10)]:n,angle=sector*Math.PI/4;
          const moving=pilot?n%10<8:n!==2&&n!==6;
          const pose={x:x+(n%cols+.5)*(pilot?100:80),y:y+(pilot?100*(1+Math.floor(n/10)):89),dx:Math.cos(angle),dy:Math.sin(angle),distance:pilot?(n%10)*2.5:3*n,moving,sinceStop:n%10===9?.7:.4};
          const a=H.body(key,'npc',pose,pilot?96:68,1.3);
          a.activity=profiles[key].work[0];
          if(!H.draw(g,a,url=>art[url]))throw Error(key);
        }
      });c.style='position:fixed;inset:0;z-index:99999;width:'+c.width+'px;height:'+c.height+'px';document.body.append(c);
    };
  })()`);
  await viewport(1440,900);
  for(let i=0;i<5;i++){
    await evaluate('board('+i+')');await capture('auditoria-'+tag+'-'+(i+1),'png');
  }
  for(const pilot of ['small','bases','hero',true,false]){
    if(pilot==='small'){
      await viewport(1200,1080);await evaluate("board('small')");await capture('menores-'+tag,'png');continue;
    }
    await viewport(pilot==='bases'?1200:pilot?1000:1280,pilot==='bases'?900:pilot?600:1440);await evaluate('board('+JSON.stringify(pilot)+')');
    await capture((pilot==='bases'?'proporcoes-':pilot==='hero'?'heroi-e-elenco-':pilot?'pilotos-':'elenco-')+tag,'png');
  }
  await viewport(1244,960);
  await evaluate("location.href='evidencia/elenco.html'");
  await until('document.querySelector("#status")?.textContent.includes("Selecione um morador")');
  await sleep(1200);
  await capture('elenco-reproducao','png');
  await evaluate("document.querySelector('#who').value='npc_pip'");
  await sleep(300);
  await click('#play');
  const frame=()=>evaluate("Number(document.querySelector('#frame').value)");
  const old=await frame();
  await click('#step');await sleep(100);
  if(await frame()!==(old+1)%20)throw Error('Avanço de quadro incorreto');
  if(errors.length)throw Error(errors.join('\n'));
};
