'use strict';
// Estados visuais isolados. O teste de temporada usa outro perfil e não usa estes dados.
module.exports=async function({fs,path,out,c,load,viewport,evaluate,click,label,until,capture,sleep,assert,errors}){
  await viewport(1152,740);
  // A captura do canvas precisa de uma origem HTTP comum para as texturas locais.
  let server;
  if(process.env.PROTO_GRAVAR_REBANHO){
    ({server,load}=await require('./origem-fazenda.cjs')(c,until));
  }
  async function scenario(name,room,hour,keys,x,y){
    await load();
    await evaluate(`(()=>{
      const s=Estado.novo(),v=s.village,room=${JSON.stringify(room)};
      s.intro=-1;s.tutorial=false;s.hour=${hour};
      v.homesBuilt.push('barn','coop');
      for(const [i,key] of ${JSON.stringify(keys)}.entries()){
        v.herd['animal_'+key]={fed:1,neglect:0,days:0,stock:0,growing:key.endsWith('#2')?2:0,bond:4};
      }
      if(room){
        const p=AnexosFazenda.planos[room];v.anexo=room;
        Object.assign(s,AnexosFazenda.ponto(p,p.largura/2,p.profundidade-16));
      }else{s.x=${x||0}/1500;s.y=${y||0}/1000;}
      const draw=ArteRebanho.draw;window.amostras={};
      ArteRebanho.draw=(ctx,a)=>{
        const obs=amostras[a.bodyId]??={poses:[],frames:0};
        if(!obs.poses.includes(a.behavior))obs.poses.push(a.behavior);
        obs.frames++;return draw(ctx,a);
      };
      if(!Estado.salvar(s,'teste'))throw Error('save inválido');
    })()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('document.querySelector("#shade").hidden');
    await until('Object.keys(amostras).length==='+keys.length);
    await sleep(1200);await capture('rebanho-'+name);
    if(!room){
      if(process.env.PROTO_GRAVAR_REBANHO){
        const clip=await evaluate(`(async()=>{
          const stream=document.querySelector('#world').captureStream(24);
          const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:3600000});
          const parts=[];
          recorder.ondataavailable=e=>parts.push(e.data);
          const stopped=new Promise(resolve=>recorder.onstop=resolve);
          recorder.start();await new Promise(resolve=>setTimeout(resolve,9800));recorder.stop();
          await stopped;stream.getTracks().forEach(track=>track.stop());
          const blob=new Blob(parts,{type:'video/webm'});
          const url=URL.createObjectURL(blob),video=document.createElement('video');
          await new Promise((resolve,reject)=>{video.onloadeddata=resolve;video.onerror=reject;video.src=url});
          URL.revokeObjectURL(url);
          if(!video.videoWidth)throw Error('Sem vídeo');
          return new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(blob)});
        })()`);
        fs.writeFileSync(path.join(out,'rebanho-'+name+'.webm'),Buffer.from(clip,'base64'));
      }else await sleep(6500);
      await capture('rebanho-'+name+'-movimento');
    }
    const record=await evaluate('amostras');
    console.log(name,record);
    for(const a of Object.values(record)){
      assert.ok(a.frames>1);
      if(!room)assert.ok(a.poses.some(p=>p==='walk'||p==='follow')&&a.poses.length>=2);
      if(hour>=21)assert.deepEqual(a.poses,['sleep']);
    }
  }
  const cattle=['cow','goat','sheep','cow#2','goat#2','sheep#2'];
  const birds=['chicken','chicken#2','chicken#3','chicken#4'];
  try{
  await scenario('pasto',null,11,cattle,280,658);
  await scenario('terreiro',null,12,birds,545,748);
  await scenario('baias','barn',19,cattle);
  await scenario('poleiros','coop',19,birds);
  await scenario('noite','barn',23,cattle);
  assert.deepEqual(errors,[]);
  }finally{server?.close();}
};
