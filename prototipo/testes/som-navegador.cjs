'use strict';
module.exports=async({evaluate,press,click,until,assert,errors,c,base})=>{
 const fs=require('node:fs'),path=require('node:path');
 await evaluate(`(()=>{
   window.tracks=[];window.cues=[];
   const play=HTMLMediaElement.prototype.play,voice=VozesCriaturas.tocar;
   HTMLMediaElement.prototype.play=function(){if(!tracks.includes(this))tracks.push(this);return play.call(this)};
   VozesCriaturas.tocar=(...args)=>{const n=voice(...args);cues.push(args[3]);return n};
 })()`);
 await press('Tab','Tab');
 const playing=id=>until('tracks.some(a=>a.src.endsWith("/'+id+'.mp3")&&!a.paused&&a.currentTime>0&&a.volume>0)');
 await playing('farm0');
 await click('#start');await until('!document.querySelector("#game").hidden');
 assert.equal(await evaluate('tracks.length'),1);
 await evaluate(`(()=>{
  for(let i=0;i<5;i++)Som.inimigo('especial',{type:'enemy_cave_bat'});
 })() `);
 await playing('elenco/enemy_cave_bat-especial');
 assert.equal(await evaluate("tracks.filter(a=>a.src.endsWith('/enemy_cave_bat-especial.mp3')).length"),1);
 await until("tracks.some(a=>a.src.endsWith('/enemy_cave_bat-especial.mp3')&&a.ended)");
 await evaluate(`(()=>{
  window.b={type:'boss_ithryndor',hp:100,maxHp:100,boss:true};
  for(let i=0;i<5;i++)Som.inimigo('dano',b);
  Som.inimigo('especial',b);
 })()`);
 assert.deepEqual(await evaluate('cues'),['especial','dano','especial']);
 await click('#brand');await until('!document.querySelector("#title").hidden');
 await evaluate(`window.sample={scene:'cave',adv:{clock:1,run:1,floor:101,visited:{'1-101':{enemies:[b]}}}};Som.encontro(sample,[b]);Som.tick(sample)`);
 for(const [i,hp] of [100,70,30].entries()){
  await evaluate('b.hp='+hp+';Som.tick(sample)');
  await playing('boss_ithryndor-'+i);
 }
 await evaluate("b.hp=0;Som.inimigo('morte',b);Som.tick(sample)");
 await playing('vitoria');
 await evaluate('Som.abertura()');await playing('farm0');
 await until('tracks.some(a=>a.src.endsWith("/farm0.mp3")&&a.volume>.55)');
 const musica=await evaluate('window.tema=tracks.find(a=>a.src.endsWith("/farm0.mp3"));tema.volume');
 await evaluate("for(let i=0;i<5;i++)Som.inimigo('especial',{type:'enemy_goblin_warchief'})");
 await playing('elenco/goblin-1');
 await evaluate(`(()=>{
   const iniciar=AudioBufferSourceNode.prototype.start;
   window.picos=[];
   AudioBufferSourceNode.prototype.start=function(...a){
     picos.push(Math.max(...this.buffer.getChannelData(0)));
     return iniciar.apply(this,a);
   };
   try{for(const tipo of ['normal','critico','magia','recebido'])Som.impacto(tipo);}
   finally{AudioBufferSourceNode.prototype.start=iniciar;}
 })()`);
 assert.ok(await evaluate('picos.length===4&&picos.every(n=>n>0&&n<1)'));
 assert.ok(await evaluate('!tema.paused&&tema.volume')>=musica);
 const comum=await evaluate('tracks.find(a=>a.src.endsWith("/goblin-1.mp3")).volume');
 assert.equal(await evaluate("tracks.filter(a=>a.src.includes('/elenco/goblin-')).length"),1);
 await until("tracks.some(a=>a.src.endsWith('/goblin-1.mp3')&&a.ended)");
 await evaluate("Som.inimigo('especial',{type:'enemy_drow_shadow_warden'})");
 assert.ok(await evaluate("tracks.every(a=>!a.src.includes('/elenco/drow-'))"));
 await evaluate('Som.abertura()');
 await evaluate("Som.inimigo('especial',{type:'enemy_gravedelver_artificer_lord',boss:true})");
 await playing('elenco/anao-1');
 assert.ok(await evaluate('tracks.find(a=>a.src.endsWith("/anao-1.mp3")).volume')>comum);
 assert.ok(await evaluate('!tema.paused&&tema.volume')>=musica);
 await click('#title [data-panel="system"]');
 await evaluate('document.querySelector("#panelBody input[type=range]").value=0;document.querySelector("#panelBody input[type=range]").oninput()');
 assert.ok(await evaluate('tracks.every(a=>a.paused)'));
 assert.deepEqual(errors,[]);
 console.log('PASS · abertura, campanha, grupo, chefe, vitória, mudo');
 if(process.env.PROTO_PREVIA_BESTIARIO){
   const url=require('node:url').pathToFileURL(path.join(base,'evidencia/bestiario-sonoro/Ouvir.html')).href;
   await c('Page.navigate',{url});
   await until('document.querySelectorAll("article").length===95');
   for(const id of ['Comparar','boss_archivist_of_silence-mix','enemy_cave_bat-2']){
     await c('Runtime.evaluate',{expression:`document.querySelector('[data-id="${id}"]').click()`,userGesture:true});
     await until('player.src.endsWith("/'+id+'.mp3")&&!player.paused&&player.currentTime>0');
   }
   assert.deepEqual(errors,[]);
   console.log('PASS · 95 criaturas, comparação, chefe com trilha e morte de morcego');
   return;
 }
 if(!process.env.PROTO_AMOSTRA_VOZES)return;
 const sounds=[];
 for(const id of ['enemy_cave_bat','enemy_ember_scorpion','enemy_meteor_ooze_king','enemy_rimelock_colossus','boss_archivist_of_silence','boss_ithryndor']){
  const bytes=await evaluate(`(async()=>{
   const profile=VozesCriaturas.perfil({type:'${id}'});
   const clips=[];
   for(const tipo of profile.chefe?['especial','dano','morte']:['especial','morte']){
    const rate=32000,d=profile.chefe?({especial:1.4,dano:.6,morte:2})[tipo]:1;
    const ac=new OfflineAudioContext(1,rate*d,rate);
    VozesCriaturas.tocar(ac,ac.destination,profile,tipo);
    const buf=await ac.startRendering(),data=buf.getChannelData(0),pcm=new Int16Array(data.length);
    for(let i=0;i<data.length;i++)pcm[i]=Math.round(data[i]*32767);
    const bytes=new Uint8Array(pcm.buffer);
    for(let j=0;j<bytes.length;j+=8192)clips.push(String.fromCharCode(...bytes.subarray(j,j+8192)));
   }
   return btoa(clips.join(''));
  })()`);
  sounds.push(Buffer.from(bytes,'base64'));
 }
 const pcm=Buffer.concat(sounds),header=Buffer.alloc(44);
 header.write('RIFF');header.writeUInt32LE(36+pcm.length,4);header.write('WAVEfmt ',8);
 header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(1,22);header.writeUInt32LE(32000,24);
 header.writeUInt32LE(64000,28);header.writeUInt16LE(2,32);header.writeUInt16LE(16,34);header.write('data',36);header.writeUInt32LE(pcm.length,40);
 fs.writeFileSync(path.join(base,'evidencia','vozes-vaalara.wav'),Buffer.concat([header,pcm]));
};
