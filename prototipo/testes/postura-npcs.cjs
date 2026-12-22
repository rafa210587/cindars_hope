'use strict';

// Execute com o servidor do protótipo em 127.0.0.1:8785. Nenhum save é alterado.
module.exports=async({c,evaluate,until,errors,assert,fs,path,base})=>{
  const dir=path.resolve(base,'../Library/postura-npcs');
  fs.mkdirSync(dir,{recursive:true});
  const port=Number(process.env.PROTO_POSTURA_PORT||8785);
  await c('Page.navigate',{url:'http://127.0.0.1:'+port+'/testes/catalogo-npcs.html#npc_hess/walk/7'});
  await until('document.querySelector("#status")?.hidden');
  await evaluate('document.querySelector("#play").click()');
  const keys=await evaluate('Object.keys(RotinasCidade.profiles)');
  assert.equal(keys.length,30);
  if(process.env.PROTO_CORTES)return require('./cortes-npcs.cjs')({keys,fs,path,evaluate,errors,assert});
  const report=[],joints=[];
  for(const key of keys){
    const {png,original,checks,heights,comparison}=await evaluate(`(${audit.toString()})(${JSON.stringify(key)})`);
    fs.writeFileSync(path.join(dir,key+'.png'),Buffer.from(png,'base64'));
    fs.writeFileSync(path.join(dir,key+'-fonte.png'),Buffer.from(original,'base64'));
    joints.push({key,checks});
    const means=heights.map(seq=>seq.reduce((a,b)=>a+b)/seq.length);
    const perDirection=means.map((_,i)=>{
      const samples=comparison.filter(pair=>pair.i===i);
      const avg=fn=>samples.reduce((sum,pair)=>sum+fn(pair),0)/samples.length;
      return {heightDelta:avg(p=>p.delta),baseDelta:avg(p=>p.rig.base-p.source.base)};
    });
    report.push({key,perDirection,range:Math.max(...means)-Math.min(...means),means,heights,comparison});
  }
  fs.writeFileSync(path.join(dir,'alturas.json'),JSON.stringify(report,null,2));
  fs.writeFileSync(path.join(dir,'articulacoes.json'),JSON.stringify(joints,null,2));
  const deviations=report.flatMap(({key,perDirection})=>perDirection.map((d,i)=>({key,i,...d})))
    .filter(d=>Math.abs(d.heightDelta)>3||Math.abs(d.baseDelta)>2);
  fs.writeFileSync(path.join(dir,'revisar.json'),JSON.stringify(deviations,null,2));
  console.log(deviations.length,'vistas a conferir contra a fonte em revisar.json');
  const sizes=report.map(({key,comparison})=>{
    const mean=k=>comparison.reduce((s,p)=>s+p[k].height,0)/comparison.length;
    const source=mean('source'),rig=mean('rig');
    return {key,source,rig,delta:rig-source};
  });
  fs.writeFileSync(path.join(dir,'porte.json'),JSON.stringify(sizes,null,2));
  assert.deepEqual(sizes.filter(s=>Math.abs(s.delta)>1.5),[],'Porte médio diverge da folha. Verifique o corpo e os acessórios.');
  assert.deepEqual(errors,[]);
  assert.deepEqual(joints.flatMap(({key,checks})=>Object.keys(checks).filter(k=>!checks[k]).map(k=>key+' '+k)),[],'Juntas sem resposta visual');
  // Tolerância na escala de jogo. A oscilação ao andar permanece na série de cada rumo.
  const suspects=report.filter(r=>r.range>1.5).map(({key,range})=>[key,range]);
  console.log('30 comparações e 4.800 amostras em',dir,'· rever',suspects);
  assert.deepEqual(suspects,[],'Variação de altura acima de 1,5 px. Inspecione também acessórios acima da cabeça.');
};

async function audit(key){
  const H=HabitantesAnimados,art={};
  for(const id of [key,'oficios']){
    const src='arte/habitantes/'+id+'.png',img=new Image();
    img.src=src;await img.decode();art[src]=img;
  }
  const sprite=art['arte/habitantes/'+key+'.png'],size=H.porte(key,'town');
  const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const board=canvas(8*176,720),original=canvas(board.width,board.height);
  const b=board.getContext('2d'),o=original.getContext('2d');
  const tile=canvas(192,192),g=tile.getContext('2d',{willReadFrequently:true});
  g.imageSmoothingEnabled=b.imageSmoothingEnabled=false;
  const heights=[],comparison=[];
  const srcCanvas=canvas(192,192),ref=srcCanvas.getContext('2d',{willReadFrequently:true});
  ref.imageSmoothingEnabled=false;
  function bounds(data){
    let top=192,foot=-1;
    for(let j=3;j<data.length;j+=4)if(data[j]>=100){
      const y=Math.floor(j/768);top=Math.min(top,y);foot=y;
    }
    if(foot<0)throw Error(key+' sem referência');
    return {height:(foot-top+1)/2,base:(foot-157)/2};
  }
  for(const ctx of [b,o]){
    ctx.imageSmoothingEnabled=false;
    ctx.fillStyle='#10201e';ctx.fillRect(0,0,board.width,board.height);
    ctx.font='bold 13px system-ui';ctx.textAlign='center';
  }
  for(const [i,label] of ['L','SE','S','SO','O','NO','N','NE'].entries()){
    heights.push([]);
    for(const ctx of [b,o]){
      ctx.fillStyle='#ffdc9b';ctx.fillText(label+(ctx===b?' · Manequim':' · Fonte'),i*176+88,24);
    }
    for(let f=0;f<20;f++){
      g.setTransform(2,0,0,2,96,158);g.clearRect(-48,-79,96,96);
      desenharMorador(g,art,{key,id:'walk'},(f+.01)/RotinasCidade.profiles[key].speed,i);
      const pixels=g.getImageData(0,0,192,192).data;
      let k=3;
      while(k<pixels.length&&pixels[k]<100)k+=4;
      if(k>=pixels.length)throw Error(key+' vazio em '+i+'/'+f);
      heights[i].push((158-Math.floor(k/768))/2);

      const x=i*176,y=40+170*f/5,foot=y+136;
      const {frame,flip}=H.gait(key,i,f);
      ref.clearRect(0,0,192,192);ref.save();ref.translate(96,158);ref.scale((flip?-1:1)*size/48,size/48);
      ref.drawImage(sprite,frame%5*96,Math.floor(frame/5)*96,96,96,-48,-93,96,96);ref.restore();
      const source=bounds(ref.getImageData(0,0,192,192).data),rig=bounds(pixels);
      comparison.push({i,f,source,rig,delta:rig.height-source.height});
      if(f%5)continue;
      for(const ctx of [b,o]){
        ctx.fillStyle=i%2?'#a8b9a1':'#91a99b';ctx.fillRect(x,y,175,169);
        ctx.save();ctx.beginPath();ctx.rect(x,y,175,169);ctx.clip();
        ctx.drawImage(ctx===b?tile:srcCanvas,x+88-96,foot-158);
        ctx.restore();
        ctx.fillStyle='#1c344566';ctx.fillRect(x,foot,175,1);
        ctx.fillStyle='#182a25';ctx.fillText(key.slice(4)+' · '+f,x+88,y+164);
      }
    }
  }
  // Cada render usa outro contexto para não reaproveitar o quadro em cache.
  const checks={},custom=key==='npc_brumdar',engine=custom?Manequim:Oficina,paint=engine.paint;
  function render(dir){
    const ctx=canvas(192,192).getContext('2d');
    ctx.setTransform(2,0,0,2,96,158);
    desenharMorador(ctx,art,{key,id:'walk'},0,dir);
    return new Uint32Array(ctx.getImageData(0,0,192,192).data.buffer);
  }
  const samples=[2,1,0,4,6].map(dir=>[dir,render(dir)]);
  // Brumdar calcula cotovelos e joelhos internamente a partir das mãos e pés.
  for(const side of [0,1])for(const joint of custom?['hand','foot']:['shoulder','elbow','hand','knee','foot']){
    try{
      engine.paint=function(...args){
        const pose=custom?args[3]:args[5]??Piloto.pose(args[2],args[3]);
        const q=pose.limbs[side][joint];
        q[0]+=side?-9:9;q[1]+=3;
        if(!custom)args[5]=pose;
        return paint.apply(this,args);
      };
      checks[side+'-'+joint]=samples.some(([dir,base])=>{
        const pixels=render(dir);
        return pixels.some((v,i)=>base[i]!==v);
      });
    }finally{engine.paint=paint;}
  }
  return {checks,original:original.toDataURL().split(',')[1],heights,comparison,png:board.toDataURL().split(',')[1]};
}
