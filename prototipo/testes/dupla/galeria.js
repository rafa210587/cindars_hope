// Exercitar os controles da página local, incluindo decodificação e saltos.
globalThis.conferirCiclos=async(key,only)=>{
 const f=$('luta'),member=$('membro'),choices=$('escolherCiclo');
 const wait=async t=>{
   for(let j=0;j<600;j++){
     if(f.error)throw Error(f.src+' '+f.error.message);
     if(!f.seeking&&f.readyState>=2&&(t==null||Math.abs(t-f.currentTime)<.015))return;
     await new Promise(resolve=>setTimeout(resolve,10));
   }
   throw Error(f.src+' '+f.currentTime+' esperado '+t);
 };
 f.pause();member.value=key;member.onchange();await wait();
 if(choices.options.length!==12)throw Error('Kit '+key);
 let jumps=0;
 for(const item of ciclosFilmados[key]){
   if(only&&item.id!==only)continue;
   choices.value=item.id;choices.onchange();await wait();
   if(!new URL(f.src).pathname.endsWith('/ciclos-finais30/'+key+'-'+item.id+'.mp4')||f.videoWidth!==840||f.videoHeight!==500||Math.abs(f.duration-item.frames/10)>.015)throw Error('Filme '+f.src+' '+f.duration+' '+item.frames);
   for(const [i,b] of [...$('rumosLuta').children].entries()){
     b.click();await wait(item.starts[i]/10);jumps++;
   }
   $('pulsoCiclo').click();await wait((item.starts[7]+Math.ceil(item.cuts[7][1]/100))/10);
   $('destaqueCiclo').click();await wait(item.focus/10);
   if(item.focus+1<item.frames){
     $('avancarLuta').click();await wait((item.focus+1)/10);
     $('voltarLuta').click();await wait(item.focus/10);
   }
 }
 return jumps;
};
globalThis.conferirComparacoes=async(cuts=false)=>{
 const member=$('membro'),f=$('luta');
 const ready=async t=>{
   for(let n=0;n<480;n++){
     if(f.error)throw Error(f.src+' '+f.error.message);
     if(!f.seeking&&f.readyState>=2&&(t==null||Math.abs(f.currentTime-t)<.01))return;
     await new Promise(resolve=>setTimeout(resolve,25));
   }
   throw Error(f.src+' tempo '+f.currentTime+' esperado '+t+' estado '+f.readyState+' buscando '+f.seeking);
 };
 $(cuts==='fx'?'verEfeitos':cuts?'verCortes':'verOclusao').click();
 let jumps=0;
 for(const opt of member.options){
   f.pause();member.value=opt.value;member.onchange();await ready();f.pause();
   const folder=opt.value==='npc_hess'?'/cortes-elenco/prisma/':opt.value==='npc_mella'?'/cortes-elenco/flexao/':opt.value==='npc_orlan'?'/cortes-elenco/acabamento/':'/cortes-elenco/';
   const fx=cuts==='fx'&&opt.value!=='npc_hess';
   if(fx){
     const board=new Image();board.src=$('pranchaEfeitos').href;
     await board.decode();
     if(!board.src.endsWith('/'+opt.value+'.png')||board.width!==1560||board.height!==1800)throw Error(board.src);
   }
   if(!f.src.endsWith((fx?'/efeitos-elenco/':cuts?folder:'/oclusao-elenco/')+opt.value+'.mp4')||Math.abs(f.duration-11.52)>.02||
      f.videoWidth!==1320||f.videoHeight!==900)throw Error('Comparação '+opt.value);
   for(const [i,b] of [...$('rumosLuta').children].entries()){
     b.click();await ready(i*1.44);jumps++;
   }
   $('avancarLuta').click();await ready(7*1.44+.06);
   $('voltarLuta').click();await ready(7*1.44);
 }
 $('verIA').click();await ready();
 return {videos:member.options.length,jumps};
};
globalThis.conferirGaleria=async()=>{
 const button=(id,name)=>[...document.getElementById(id).children].find(b=>b.textContent===name);
 const click=(id,name)=>button(id,name).click();
 const until=async predicate=>{
   for(let k=0;k<160;k++){
     if(video.error)throw Error(video.src+' '+video.error.message);
     if(predicate())return;
     await new Promise(resolve=>setTimeout(resolve,25));
   }
   throw Error('Tempo esgotado em '+video.src);
 };
 const result=[];
 const outfits=$('trajes'),member=$('membro');
 for(const opt of member.options){
   member.value=opt.value;member.onchange();
   const f=$('luta');
   await until(()=>f.readyState>=2&&!f.seeking);
   if(!f.src.endsWith('/ia-elenco/'+opt.value+'.mp4')||Math.abs(f.duration-11.52)>.02||f.videoWidth!==1800||
      !$('contextoLuta').textContent.includes(decisoesFilmadas[opt.value].skills[0]))throw Error('IA '+opt.value);
   for(const [i,b] of [...$('rumosLuta').children].entries()){
     b.click();await until(()=>!f.seeking&&Math.abs(f.currentTime-i*1.44)<.01);
   }
   $('avancarLuta').click();await until(()=>!f.seeking&&Math.abs(f.currentTime-10.14)<.002);
 }
 result.push(['IA com arma original',member.options.length,8,$('luta').duration]);
 $('verTecnicas').click();
 for(const opt of member.options){
   member.value=opt.value;member.onchange();
   const f=$('luta');
   await until(()=>f.readyState>=2&&!f.seeking);
   if(!f.src.endsWith('/tecnicas-elenco/'+opt.value+'.mp4')||Math.abs(f.duration-15.36)>.02||f.videoWidth!==1200||!$('kitTestado').textContent)throw Error('Técnicas '+opt.value);
   for(const [i,b] of [...$('rumosLuta').children].entries()){
     b.click();await until(()=>!f.seeking&&Math.abs(f.currentTime-i*1.92)<.01);
   }
   $('avancarLuta').click();await until(()=>!f.seeking&&Math.abs(f.currentTime-13.5)<.002);
 }
 result.push(['Pesado e técnica',member.options.length,8,$('luta').duration]);
 $('verBasico').click();
 if(member.options.length!==30)throw Error('Elenco incompleto');
 for(const opt of member.options){
   member.value=opt.value;member.onchange();
   const fight=$('luta');
   await until(()=>fight.readyState>=2&&!fight.seeking);
   if(!fight.src.endsWith('/combate-elenco/'+opt.value+'.mp4')||fight.videoHeight!==952||Math.abs(fight.duration-10.24)>.02||!revisaoCombate[opt.value]||$('rumosLuta').children.length!==8)throw Error('Luta '+JSON.stringify([opt.value,fight.src,fight.videoHeight,fight.duration,!!revisaoCombate[opt.value],$('rumosLuta').children.length]));
   for(const [i,b] of [...$('rumosLuta').children].entries()){
     b.click();await until(()=>!fight.seeking&&Math.abs(fight.currentTime-i*1.28)<.01);
   }
   const t=fight.currentTime;
   $('avancarLuta').click();await until(()=>!fight.seeking&&Math.abs(fight.currentTime-t-.04)<.002);
   $('voltarLuta').click();await until(()=>!fight.seeking&&Math.abs(fight.currentTime-t)<.002);
   await until(()=>outfits.readyState>=2&&!outfits.seeking);
   const botoes=[...$('conjuntos').children].filter(b=>!b.hidden);
   if(outfits.videoWidth!==(botoes.length===6?2048:1536)||Math.abs(outfits.duration-1.6*botoes.length)>.03||!new URL(outfits.src).pathname.endsWith('/'+opt.value+'.mp4')||!$('vestir').href.endsWith('npc='+opt.value))throw Error('Elenco '+opt.value);
   for(const [i,b] of botoes.entries()){
     b.click();await until(()=>!outfits.seeking&&Math.abs(outfits.currentTime-1.6*i)<.01);
   }
 }
 result.push(['Lutas',member.options.length,8,$('luta').duration]);
 result.push(['Equipamento',member.options.length,outfits.videoWidth,outfits.videoHeight,outfits.duration]);
 for(const name of Object.keys(lista)){
   click('elenco',name);
   if(name==='Sael'||name==='Brumdar'){
     $('atlas').open=true;
     for(const d of ['S','SE','L','NE','N','NO','O','SO']){
       click('vistas',d);await $('quadro').decode();
       if($('quadro').naturalWidth!==1250)throw Error('PNG '+d);
     }
   }
   for(const action of Object.keys(lista[name])){
     click('acoes',nomes[action]);
     await until(()=>video.readyState>=2&&video.currentTime>0);
     if(!video.videoWidth||!(video.duration>0)||!video.src.endsWith('/'+lista[name][action]+'.mp4'))throw Error(name+' '+action);
     video.pause();
     const dir=$('dirs').children;
     if(dir.length){
       if(dir.length!==8)throw Error('Vistas incompletas');
       click('dirs','NE');
       await until(()=>!video.seeking&&Math.abs(video.currentTime-video.duration*3/8)<.05);
       const t=video.currentTime;
       $('next').click();await until(()=>!video.seeking&&video.currentTime>t);
       $('prev').click();await until(()=>!video.seeking&&Math.abs(video.currentTime-t)<.01);
     }
     if(name==='Sael'||name==='Brumdar'){
       const t=video.currentTime;
       for(const [variant,prefix] of [['Revisão anterior',''],['Novo desenho','novo-']]){
         click('versoes',variant);
         await until(()=>video.readyState>=2&&video.paused&&!video.seeking&&Math.abs(video.currentTime-t)<.01);
         if(!video.src.endsWith('/'+prefix+name.toLowerCase()+'-'+action+'.mp4'))throw Error('Versão incorreta '+video.src);
       }
     }
     result.push([name,action,video.videoWidth,video.videoHeight,video.duration]);
   }
 }
 // Filme comparativo em meia velocidade. A segunda passagem repõe os 30 fps da ação.
 const film=document.createElement('video');
 film.muted=true;
 film.src=document.querySelector('#swing a[href$="alto.mp4"]').href;
 document.body.append(film);
 for(const speed of [1,2]){
   film.currentTime=0;
   film.playbackRate=speed;
   await film.play();
   await new Promise((resolve,reject)=>{
     const timer=setTimeout(()=>reject(Error('Reprodução incompleta '+film.src)),25000);
     film.onended=()=>{clearTimeout(timer);resolve()};
   });
   if(film.duration<18||film.videoWidth!==1240)throw Error('Comparação truncada');
   result.push(['Frente e norte',speed/2,film.videoWidth,film.videoHeight,film.duration]);
 }
 film.src=document.querySelector('a[href$="pesos.mp4"]').href;
 await film.play();
 for(const t of [0,13,24,43]){
   film.currentTime=t;
   await new Promise((resolve,reject)=>{
     const timer=setTimeout(()=>reject(Error('Falha ao buscar '+t)),5000);
     film.onseeked=()=>{clearTimeout(timer);resolve()};
   });
 }
 if(film.duration<44||film.videoWidth!==1250)throw Error('Comparação de pesos incompleta');
 result.push(['Leve e pesado',1,film.videoWidth,film.videoHeight,film.duration]);
 film.pause();
 film.remove();
 $('pesos').open=true;
 const clip=$('golpes');
 for(const b of $('familias').children){
   b.click();
   await until(()=>clip.readyState>=2&&clip.duration>0&&clip.videoWidth===1250);
   clip.pause();
   for(const [i,d] of [...$('rumos').children].entries()){
     d.click();
     await until(()=>clip.readyState>=2&&!clip.seeking&&Math.abs(clip.currentTime-clip.duration*i/8)<.02);
   }
   result.push([b.textContent,8,clip.videoWidth,clip.videoHeight,clip.duration]);
 }
 if($('familias').children.length!==10||$('rumos').children.length!==8)throw Error('Navegação incompleta');
 const duel=$('duelo');
 if($('lutadores').children.length!==4||$('direcoesDuelo').children.length!==8)throw Error('Duelo incompleto');
 for(const [i,b] of [...$('lutadores').children].entries()){
   b.click();
   await until(()=>duel.readyState>=2&&!duel.seeking&&duel.videoWidth===1200);
   const expected=['livre','gurd','brumdar','controle'][i];
   if(!duel.src.endsWith('/duelo-rig-'+expected+'.mp4'))throw Error('Vídeo de outro rig '+duel.src);
   if(Math.abs(duel.duration-30.72)>.03||duel.src!==$('mp4Duelo').href)throw Error('Vídeo de duelo inválido');
   for(const [w,weapon] of [...$('armasDuelo').children].entries()){
     weapon.click();
     for(const [d,dir] of [...$('direcoesDuelo').children].entries()){
       dir.click();
       const t=(8*w+d)*48/25;
       await until(()=>!duel.seeking&&Math.abs(duel.currentTime-t)<.01);
     }
   }
   const t=duel.currentTime;
   $('avancarDuelo').click();await until(()=>!duel.seeking&&Math.abs(duel.currentTime-t-.04)<.002);
   $('voltarDuelo').click();await until(()=>!duel.seeking&&Math.abs(duel.currentTime-t)<.002);
   result.push([b.textContent,16,duel.videoWidth,duel.videoHeight,duel.duration]);
 }
 return result;
};
globalThis.conferirTrajes=async key=>{
 const member=$('membro'),v=$('trajes');
 member.value=key;member.onchange();v.pause();
 const until=async predicate=>{
   for(let i=0;i<400;i++){
     if(v.error)throw Error(v.src+' '+v.error.message);
     if(!v.seeking&&v.readyState>=2&&predicate())return;
     await new Promise(resolve=>setTimeout(resolve,20));
   }
   throw Error('Falha no traje '+key+' '+v.currentTime);
 };
 await until(()=>new URL(v.src).pathname.endsWith('/'+key+'.mp4'));
 const novo=!['npc_gurd','npc_brumdar','npc_sael'].includes(key),botoes=[...$('conjuntos').children].filter(b=>!b.hidden);
 if(v.videoWidth!==(novo?2048:1536)||v.videoHeight!==(novo?1050:794)||Math.abs(v.duration-(novo?9.6:8))>.03||botoes.length!==(novo?6:5))throw Error(key);
 for(const [i,b] of botoes.entries()){
   b.click();await until(()=>Math.abs(v.currentTime-i*1.6)<.01);
 }
 return true;
};
