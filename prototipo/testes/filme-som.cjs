'use strict';
const fs=require('node:fs'),path=require('node:path');
const {source,revisit}=require('./artifice-r22.cjs'),{prepare}=require('./duelos-r22.cjs');
function monitor(){
 const AC=window.AudioContext,play=HTMLMediaElement.prototype.play,connected=new WeakSet();
 const events=window.logAudio=[];
 const connect=AudioNode.prototype.connect;
 let ac,output,recorder,blobs=[];
 window.AudioContext=class extends AC{
  constructor(...args){
   super(...args);ac=this;output=ac.createMediaStreamDestination();
   recorder=new MediaRecorder(output.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:192000});
   recorder.ondataavailable=e=>blobs.push(e.data);
   recorder.start(500);
   window.epoch=Date.now();
  }
 };
 AudioNode.prototype.connect=function(dest,...args){
  if(ac&&dest===ac.destination)return connect.call(this,output,...args);
  return connect.call(this,dest,...args);
 };
 HTMLMediaElement.prototype.play=function(){
  if(!connected.has(this)){
   ac.createMediaElementSource(this).connect(output);connected.add(this);
   this.addEventListener('playing',()=>events.push([Date.now()-epoch,'audio',this.src.split('/').pop(),ac.currentTime]));
  }
  return play.call(this);
 };
 window.finish=async()=>{
  const done=new Promise(ok=>recorder.onstop=ok);recorder.stop();await done;
  const data=await new Blob(blobs,{type:'audio/webm'}).arrayBuffer(),arr=new Uint8Array(data);
  const str=[];
  for(let j=0;j<arr.length;j+=16384)str.push(String.fromCharCode(...arr.subarray(j,j+16384)));
  return btoa(str.join(''));
 };
 const tick=Som.tick;
 const impacto=Som.impacto;
 Som.impacto=(tipo,delay=0,peso=0)=>{
   events.push([Date.now()-epoch,'impacto',tipo,ac.currentTime,delay,peso]);return impacto(tipo,delay,peso);
 };
 Som.tick=s=>{window.live=s;return tick(s)};
 const sound=VozesCriaturas.tocar;
 VozesCriaturas.tocar=(...a)=>{
  events.push([Date.now()-epoch,'fx',a[2].id,a[3],ac.currentTime]);return sound(...a)
 };
}
module.exports=async({evaluate,press,click,until,errors,c,base,walk,sleep,viewport})=>{
 const dir=path.resolve(base,'../Library/FilmeVaalara',process.env.PROTO_FILME_SOM.replace(/[^a-z0-9-]/gi,''));
 fs.mkdirSync(dir,{recursive:true});
 const {server,load}=await require('./origem-fazenda.cjs')(c,until);
 if(process.env.PROTO_CINEMA||process.env.PROTO_FLUIDEZ==='avanco')await c('Page.addScriptToEvaluateOnNewDocument',{source:`
  let mundoFilme;
  Object.defineProperty(window,'Mundo',{get:()=>mundoFilme,set(obj){
    mundoFilme=obj;const mount=obj.mount;
    obj.mount=(cv,api)=>{window.filmeApi=api;return window.filmeMapa=mount(cv,api);};
  }});`});
 await viewport(1280,720);await load();
 await evaluate('('+monitor.toString()+')()');
 await evaluate(`(()=>{
  const restored=(${revisit.toString()})(${JSON.stringify(source)});
  const q=(${prepare.toString()})(JSON.stringify(restored),60,'enemy_gravedelver_artificer_lord',0,'parado',Estado,Aventura,PisoCaverna,224);
  q.s.intro=-1;q.s.tutorial=false;
  window.duel=JSON.parse(JSON.stringify(q.s));window.free=q.key;
  const testes={orc_warlord:145,goblin_warchief:105,drow_shadow_warden:64,dread_chorister:125,draconic_elder:140,undead_shambler:45,goblin_scrounger:55};
  window.startScene=(name)=>{
    let s=name==='duel'?duel:Estado.novo();
    if(window.recomendados?.[name]){
      s=structuredClone(recomendados[name].s);window.free=recomendados[name].key;
    }else if(typeof name==='number'){
      const copia=JSON.parse(JSON.stringify(duel)),a=copia.adv;
      a.floor=name;delete a.visited[a.run+'-'+name];
      Aventura.view(copia);
      const alvos=a.visited[a.run+'-'+name].enemies;
      const chefe=alvos.find(o=>o.boss)||alvos[0];
      const encontro=(${prepare.toString()})(JSON.stringify(copia),name,chefe.type,1,'parado',Estado,Aventura,PisoCaverna,name<=3?190:chefe.boss?145:78);
      s=JSON.parse(JSON.stringify(encontro.s));window.free=encontro.key;
      if(name<=3){
        s.adv.spell='spell_fireball';
        for(const o of s.adv.visited[s.adv.run+'-'+name].enemies)o.sealed=false;
      }
    }
    if(testes[name]){
      s=JSON.parse(JSON.stringify(duel));
      const a=s.adv,foes=a.visited[a.run+'-60'].enemies,e=foes.find(x=>x.boss);
      s.x=e.x+Math.sign(s.x-e.x)*testes[name]/3072;
      e.type='enemy_'+name;e.boss=!!AventuraDados.enemies[e.type].boss;
      e.uses=name==='dread_chorister'?2:1;e.hp=e.maxHp=e.boss?320:160;
      if(name==='goblin_scrounger'){
       for(const n of [-2,-1,1,2]){
        const y=e.y+n*40/2048;
        if(PisoCaverna.clear(e.x,y,a.visited[a.run+'-60'].nodes))foes.push({...e,y,id:'goblin'+n});
       }
      }
    }
    if(name==='town'){s.scene='town';s.x=634/1250;s.y=359/833+.061;s.hour=11;}
    if(name==='cave'){Aventura.land(s,'cave');Aventura.arrive(s);}
    s.intro=-1;s.tutorial=false;
    if(window.comparar){
      if(comparar[name])s=structuredClone(comparar[name]);
      else comparar[name]=structuredClone(s);
    }
    if(!Estado.salvar(s,'teste'))throw Error('save '+name);
    document.getElementById(document.getElementById('title').hidden?'jump':'secondary').click();
    const b=[...document.querySelectorAll('#panelBody button')].find(x=>x.textContent.includes('Retomar a última cópia'));
    if(!b)throw Error('menu');b.click();
    logAudio.push([Date.now()-epoch,'scene',name]);
  }
 })()`);
 await sleep(900);
 const frames=[];
 globalThis.quadroVaalara=({data,metadata,sessionId})=>{
  c('Page.screencastFrameAck',{sessionId}).catch(()=>{});
  const file='v'+String(frames.length).padStart(5,'0')+'.jpg';
  frames.push([file,metadata.timestamp*1000]);
  fs.writeFileSync(path.join(dir,file),Buffer.from(data,'base64'));
 };
 await c('Page.startScreencast',{format:'jpeg',quality:89,maxWidth:1280,maxHeight:720,everyNthFrame:process.env.PROTO_FLUIDEZ?2:1});
 await press('Tab','Tab');
 await until('!!window.epoch');
 const epoch=await evaluate('epoch');
 const scene=name=>evaluate('startScene('+JSON.stringify(name)+')');
 const steps=async seq=>{for(const [key,ms] of seq){await walk(key,ms);await sleep(140)}};
 try{
  if(process.env.PROTO_CINEMA)return await require('./trailer-integrado.cjs')({evaluate,press,walk,sleep,scene,c,click});
  if(process.env.PROTO_MOBILIDADE){
    await evaluate(`(()=>{
      const s=Estado.novo(),a=s.adv;s.scene='cave';a.floor=1;a.world=713;s.intro=-1;
      Aventura.view(s);const f=a.visited[a.run+'-1'];
      for(const e of f.enemies)e.sealed=true;
      f.trap=false;a.ranks.melee_battle_dash=1;a.slots[0]='skill_melee_battle_dash';
      a.right='weapon_sword_iron';a.durability[a.right]=100;
      const livre=(x,y)=>PisoCaverna.clear(x/3072,y/2048,f.nodes);
      for(let y=700;y<1600;y+=16)for(let x=950;x<2000;x+=16){
        if(!Array.from({length:41},(_,i)=>x-160+i*8).every(px=>livre(px,y)&&livre(px,y+24)&&livre(px,y-24)))continue;
        s.x=x/3072;s.y=y/2048;window.recomendados={treino:{s,key:'d'}};return true;
      }
      throw Error('Sem corredor');
    })()`);
    for(const nome of ['farm','treino']){
      await scene(nome);await sleep(950);
      const mover=(key,type)=>c('Input.dispatchKeyEvent',{key,code:'Key'+key.toUpperCase(),type});
      for(const [i,tecla] of ['d','a','d','a'].entries()){
        await mover(tecla,'keyDown');await sleep(175);
        const habilidade=nome==='treino'&&i===3;
        await press(habilidade?'1':' ',habilidade?'Digit1':'Space');
        await sleep(110);await mover(tecla,'keyUp');await sleep(nome==='farm'?660:1030);
        console.log(nome,tecla,await evaluate('[live.x,live.y,live.energy,live.adv.effect?.kind,live.adv.effect?.art]'));
      }
      await sleep(500);
    }
    return;
  }
  if(process.env.PROTO_FLUIDEZ==='avanco')return await require('./avanco-fraquezas.cjs').film({evaluate,scene,sleep,dir});
  if(['poderes','escolas','restantes','impactos','finais'].includes(process.env.PROTO_FLUIDEZ)){
    await evaluate(`(()=>{
      const s=Estado.novo();Aventura.preset(s,'av-bioma-0');
      const a=s.adv,f=a.visited[a.run+'-'+a.floor];
      s.level=36;f.trap=false;
      const spots=[[114,0],[164,-38],[205,15],[150,49]];
      const libre=(x,y)=>PisoCaverna.clear(x/3072,y/2048,f.nodes);
      outer:for(let y=880;y<1450;y+=16)for(let x=1260;x<2100;x+=16){
        if(![...spots,[0,0],[40,0]].every(([u,v])=>libre(x+u,y+v)))continue;
        if(!Array.from({length:22},(_,i)=>x+i*10).every(u=>libre(u,y)))continue;
        s.x=x/3072;s.y=y/2048;break outer;
      }
      f.enemies=f.enemies.slice(0,4);
      f.enemies.forEach((e,i)=>Object.assign(e,{type:'enemy_goblin_scrounger',x:s.x+spots[i][0]/3072,y:s.y+spots[i][1]/2048,stun:9999,next:9999,hp:3000,maxHp:3000,sealed:false}));
      a.right='weapon_staff_apprentice';a.durability[a.right]=60;
      window.recomendados={poderes:{s,key:'d'}};return true;
    })()`);
    await scene('poderes');await sleep(950);
    const frames=[],results=[];
    const escolas='M10 M08 M06 M20 M15 M21 C06 C10 C21 C24 D16 D21 D23 D10 S08 S20 S24 O05 O08 O23 O21 O24'.split(' ');
    const restantes=process.env.PROTO_FLUIDEZ==='restantes';
    const finais=process.env.PROTO_FLUIDEZ==='finais';
    const playlist=finais?['C24','D24','S24','O24','M24'].flatMap(id=>[1,2,3].map(rank=>[id,id==='M24'?3100+rank*2000:id==='D24'?2140:1850,rank])):
      process.env.PROTO_FLUIDEZ==='impactos'?
      'M24 M23 M11 C10 C13 C20 O03 O18 O20 O21'.split(' ').map(id=>[id,({M24:7200,M11:6100,C20:1950,O18:1900,O20:2600,O21:2050})[id]||1550]):
      restantes?
      (await evaluate('Object.values(Grimorio.actions).map(d=>d.id)')).filter(id=>!escolas.includes(id))
        .map(id=>[id,({M24:7100,M11:6100,M18:2600,C20:1950,S21:2250,D24:1900,O18:1900,O20:2600})[id]||1450]):
      process.env.PROTO_FLUIDEZ==='escolas'?escolas.map(id=>[id,({M21:2400,D10:3300,O21:2050})[id]||1500]):
      [['M10',1500],['M18',3200],['M05',1500],['M03',1550],['M23',1700],['M24',5700],['D10',3000],['C05',1500]];
    for(const [id,wait,rank=2] of playlist){
      const row=await evaluate(`(()=>{
        const s=live,a=s.adv,d=Grimorio.catalog['${id}'],f=a.visited[a.run+'-'+a.floor];
        if(${finais||restantes||process.env.PROTO_FLUIDEZ==='impactos'}){
          window.posTeste??={x:s.x,y:s.y};
          Object.assign(s,window.posTeste);
          s.hp=d.id==='S18'?1:65;
          a.cooldowns={};a.grimReady=0;
          if(${finais}){
            delete a.grimRescue;delete a.grimForgeDay;
            a.vowUntil=0;a.rescueUntil=0;a.retreatUntil=0;
            for(const e of f.enemies)e.hp=e.maxHp=3000;
          }
        }
        const gear=['weapon_sword_iron','weapon_bow_basic','weapon_staff_apprentice','weapon_sword_iron','weapon_hammer_iron'][d.k];
        if(Grimorio.supplies[d.id])s.bag[Grimorio.supplies[d.id]]=2;
        a.right=gear;a.durability[gear]=55;s.bag.item_ammo_arrow_wood=80;
        for(const [j,e] of f.enemies.entries()){
          const [dx,dy]=(${restantes}&&Grimorio.self.has(d.id)?
            [[39,0],[-32,-23],[0,44],[150,49]]:[[d.k?114:34,0],[164,-38],[205,15],[150,49]])[j];
          Object.assign(e,{x:s.x+dx/3072,y:s.y+dy/2048,stun:a.clock+30,distracted:a.clock+30,next:a.clock+30});
        }
        s.mana=100;s.energy=100;a.heading='right';a.ranks[d.storage]=${rank};
        a.slots[0]=d.action;a.target=f.enemies[0].id;
        const t=Date.now()-epoch,msg=Aventura.act(s,'av:slot:0');
        return [t,d.name,msg];
      })()`);
      if(row[1]!==row[2])throw Error(id+' '+row[2]);
      if(finais)row.push(rank);console.log(id,row);frames.push(row);
      await sleep(wait);
    }
    frames.push([await evaluate('Date.now()-epoch')]);
    fs.writeFileSync(path.join(dir,'fluidez.json'),JSON.stringify({frames,results}));
    return;
  }
  if(process.env.PROTO_FLUIDEZ==='pistas'){
    // Bancada do bestiário. Mantém o monstro em espera para ler a pista inicial.
    const types=await evaluate("Object.keys(AventuraDados.enemies).filter(k=>AventuraDados.enemies[k].boss||AventuraDados.enemies[k].mini)");
    for(const type of types){
      await evaluate(`(()=>{
        const s=Estado.novo(),id=${JSON.stringify(type)};
        Aventura.preview(s,'enemies',id);
        const a=s.adv,e=a.visited[a.run+'-'+a.floor].enemies[0];
        e.next=a.clock+30;
        window.recomendados={[id]:{s,key:'w'}};
        return true;
      })()`);
      await scene(type);await sleep(530);
      const shot=await c('Page.captureScreenshot',{format:'jpeg',quality:94});
      fs.writeFileSync(path.join(dir,type+'.jpg'),Buffer.from(shot.data,'base64'));
      if(type==='boss_cindrathel'){
        await viewport(412,780);await sleep(450);
        const mobile=await c('Page.captureScreenshot',{format:'jpeg',quality:94});
        fs.writeFileSync(path.join(dir,'mobile.jpg'),Buffer.from(mobile.data,'base64'));
        await viewport(1280,720);
      }
    }
    const capture=async name=>{
      const frame=await c('Page.captureScreenshot',{format:'jpeg',quality:95});
      fs.writeFileSync(path.join(dir,name+'.jpg'),Buffer.from(frame.data,'base64'));
    };
    await evaluate(`(()=>{
      const s=Estado.novo();Aventura.preset(s,'av-bioma-0');
      const a=s.adv,f=a.visited[a.run+'-'+a.floor],box=f.sites[1];
      for(const e of f.enemies)e.sealed=true;
      s.x=box.x;s.y=box.y+30/2048;
      window.boxId=box.id;window.recomendados={caixa:{s,key:'w'}};
      return true;
    })()`);
    await scene('caixa');await sleep(500);await capture('caixa');
    await evaluate("live.adv.heading='up';Aventura.act(live,'av:light')");await sleep(590);await capture('rachadura');
    await evaluate("live.adv.heading='up';Aventura.act(live,'av:light')");await sleep(265);await capture('quebra');
    await sleep(930);await capture('restos');
    return;
  }
  if(process.env.PROTO_FLUIDEZ)return await require('./combate-fluidez.cjs').run({evaluate,press,sleep,c,scene,dir});
  if(process.env.PROTO_RECOMENDADOS)return await require('./duelos-recomendados.cjs').gravar({evaluate,press,sleep,c,scene,dir});
  if(process.env.PROTO_PRESSAO){
   const origem=path.join(dir,'../pressao-antes/partidas.json');
   const antes=process.env.PROTO_PRESSAO==='antes';
   await evaluate('window.comparar='+(antes?'{}':fs.readFileSync(origem,'utf8'))+';true');
   if(process.env.PROTO_PRESSAO==='movimento'){
    const arsenal=require('./arsenal-magico-campanha.cjs')([]);
    await scene(30);await sleep(350);
    await arsenal.locateGuardian({evaluate,event:()=>{},s:{panel:null},close:()=>{}});
    const livre=await evaluate('free');
    const tecla=(key,type)=>c('Input.dispatchKeyEvent',{key,code:'Key'+key.toUpperCase(),type});
    let anterior='',esquiva=0;
    for(let i=0;i<146;i++){
     const key=Math.floor(i/7)%2?(livre==='w'?'s':'w'):livre;
     if(key!==anterior){
      if(anterior)await tecla(anterior,'keyUp');
      await tecla(key,'keyDown');anterior=key;
     }
     const r=await evaluate(`(()=>{const a=live.adv,e=a.visited[a.run+'-30'].enemies.find(o=>o.boss);
      const p=e.pending;logAudio.push([Date.now()-epoch,'vida',live.hp,e.hp,a.dead,live.x,live.y]);
      return [a.dead||!e.hp,p?.at-a.clock,window.recentVisibleBoss,a.clock]})()`);
     if(r[0])break;
     if(r[2])await c('Input.dispatchMouseEvent',{type:'mouseMoved',x:r[2].cx,y:r[2].cy,pointerType:'mouse'});
     if(r[1]>0&&r[1]<.27&&esquiva<r[3]){
      await press(' ','Space');esquiva=r[3]+1.4;
     }else if(i%8===1)await press('x','KeyX');
     else if(i%19===3)await press('4','Digit4');
     else if(i%23===7)await press('3','Digit3');
     await sleep(105);
    }
    await tecla(anterior,'keyUp');await sleep(1350);
    return;
   }
   for(const piso of [51,71,20,30,80]){
    await scene(piso);
    const inicio=Date.now();
    for(let i=0;i<44;i++){
     await sleep(Math.max(0,inicio+250*(i+1)-Date.now()));
     const res=await evaluate(`(()=>{const a=live.adv,e=a.visited[a.run+'-'+a.floor]?.enemies.find(o=>o.id===a.target);
       const r=[Date.now()-epoch,'vida',live.hp,e?.hp,a.dead];logAudio.push(r);return r})()`);
     if(res[4]){await sleep(1100);break;}
     if([7,17,27,37].includes(i))await press('x','KeyX');
    }
    console.log(piso,await evaluate('logAudio.filter(x=>x[1]==="vida").at(-1)'));
    if(antes)fs.writeFileSync(origem,await evaluate('JSON.stringify(comparar)'));
   }
   return;
  }
  if(process.env.PROTO_TRAILER_CAMPO)return await require('./trailer-campo.cjs')({evaluate,press,walk,sleep,scene});
  const pisos=process.env.PROTO_CHEFES_SOM?.split(',').map(Number);
  if(pisos){
   await sleep(1500);
  }else if(process.env.PROTO_ELENCO_SOM){
   await sleep(1700);
   for(const id of ['orc_warlord','goblin_warchief','goblin_scrounger','drow_shadow_warden','dread_chorister','undead_shambler','draconic_elder']){
    await scene(id);await sleep(1100);
    for(let n=0;n<17;n++){
     if(n===3)await press('4','Digit4');
     else if(n===8)await press('3','Digit3');
     else if(n%2===0)await press('x','KeyX');
     if(n===10)await walk('a',240);
     await sleep(485);
    }
    console.log(id,await evaluate('logAudio.filter(x=>x[1]==="audio").slice(-2)'));
    await sleep(600);
   }
  }else if(!process.env.PROTO_DUELO_SOM){
   await sleep(3100);await scene('farm');await sleep(1200);
   await steps([['a',1350],['w',920],['d',1860],['s',1160],['a',1120],['s',900],['d',1080]]);
   await sleep(800);await scene('town');await sleep(900);
   await steps([['d',530],['w',970],['a',860],['s',1160],['d',1640],['s',1170],['a',1230]]);
   await sleep(750);await scene('cave');await sleep(850);
   await steps([['w',900],['d',650],['w',880]]);
   for(let i=0;i<7;i++){await press('x','KeyX');await sleep(450)}
   await walk('a',760);await sleep(620);
  }
  for(const piso of pisos||['duel']){
  await scene(piso);await sleep(420);
  if(piso<=3){
   await sleep(550);
   const key=['','x','f','3'][piso];
   await press(key,key==='3'?'Digit3':'Key'+key.toUpperCase());await sleep(880);
   await walk(await evaluate('free'),540);
   await press('4','Digit4');await sleep(900);
   await walk('d',700);await press('x','KeyX');await sleep(1250);
   console.log(piso,await evaluate('logAudio.slice(-5)'));continue;
  }
  const arsenal=require('./arsenal-magico-campanha.cjs')([]);
  const focus=()=>arsenal.locateGuardian({evaluate,event:()=>{},s:{panel:null},close:()=>{}});
  let prev='',last=0;
  for(let i=0;i<195;i++){
   const row=await evaluate(`(()=>{const s=window.live,a=s?.adv,e=a?.visited[a.run+'-'+a.floor]?.enemies.find(x=>x.boss);return [e?.hp,s?.hp,e?.pending?.id,Math.round((e?.x-s?.x)*3072),Math.round((e?.y-s?.y)*2048),s?.bag.item_ammo_arrow_wood,Math.round((Date.now()-epoch)/100)/10]})()`);
   if(prev!==row.slice(0,3).join()){console.log(row);prev=row.slice(0,3).join()}
   if(!row[0]||!row[1])break;
   await focus();
   if(piso===80&&process.env.PROTO_TRAILER_FINAL&&await evaluate('!!live.adv.dead||live.scene!=="cave"'))break;
   if(row[1]<80&&i-last>=5&&!(piso===80&&process.env.PROTO_TRAILER_FINAL)){await press('z','KeyZ');last=i;}
   if(i%25===3)await press('3','Digit3');
   else if(i%22===7)await press('4','Digit4');
   else if(i%31===11)await press('1','Digit1');
   else if(i>2&&i%2===0)await press('x','KeyX');
   if(row[2]==='artificerOverload'&&Math.abs(row[4])<30)await walk(await evaluate('free'),240);
   await sleep(215);
  }
  await sleep(piso===80?5600:3600);
  }
 }finally{
  await c('Page.stopScreencast');
  const sound=await evaluate('finish()');
  fs.writeFileSync(path.join(dir,'som.webm'),Buffer.from(sound,'base64'));
  const events=await evaluate('logAudio');
  fs.writeFileSync(path.join(dir,'take.json'),JSON.stringify({frames,epoch,events,errors}));
  console.log('frames',frames.length,'events',events,'errors',errors.slice(0,4));
  server.close();
 }
};
