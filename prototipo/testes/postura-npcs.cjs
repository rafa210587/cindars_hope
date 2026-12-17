'use strict';

// Execute com o servidor do protótipo em 127.0.0.1:8785. Nenhum save é alterado.
module.exports=async({c,evaluate,until,errors,assert,fs,path,base})=>{
  const dir=path.resolve(base,'../Library/postura-npcs');
  fs.mkdirSync(dir,{recursive:true});
  await c('Page.navigate',{url:'http://127.0.0.1:8785/testes/catalogo-npcs.html?comparar#npc_hess/walk/7'});
  await until('document.querySelector("#status")?.hidden');
  await evaluate('document.querySelector("#play").click()');
  const keys=await evaluate('Object.keys(RotinasCidade.profiles)');
  assert.equal(keys.length,30);
  const report=[];
  for(const key of keys){
    const {png,heights,comparison}=await evaluate(`(${audit.toString()})(${JSON.stringify(key)})`);
    fs.writeFileSync(path.join(dir,key+'.png'),Buffer.from(png,'base64'));
    const means=heights.map(seq=>seq.reduce((a,b)=>a+b)/seq.length);
    const perDirection=means.map((_,i)=>{
      const samples=comparison.filter(pair=>pair.i===i);
      const avg=fn=>samples.reduce((sum,pair)=>sum+fn(pair),0)/samples.length;
      return {heightDelta:avg(p=>p.delta),baseDelta:avg(p=>p.rig.base-p.source.base)};
    });
    report.push({key,perDirection,range:Math.max(...means)-Math.min(...means),means,heights,comparison});
  }
  fs.writeFileSync(path.join(dir,'alturas.json'),JSON.stringify(report,null,2));
  const deviations=report.flatMap(({key,perDirection})=>perDirection.map((d,i)=>({key,i,...d})))
    .filter(d=>Math.abs(d.heightDelta)>3||Math.abs(d.baseDelta)>2);
  fs.writeFileSync(path.join(dir,'revisar.json'),JSON.stringify(deviations,null,2));
  console.log(deviations.length,'vistas a conferir contra a fonte em revisar.json');
  assert.deepEqual(errors,[]);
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
  const board=canvas(8*320,4*170+40),b=board.getContext('2d');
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
  b.fillStyle='#10201e';b.fillRect(0,0,board.width,board.height);
  b.font='bold 13px system-ui';b.textAlign='center';
  for(const [i,label] of ['L','SE','S','SO','O','NO','N','NE'].entries()){
    heights.push([]);
    b.fillStyle='#ffdc9b';b.fillText(label+'   Fonte  /  Jogo',i*320+160,24);
    for(let f=0;f<20;f++){
      g.setTransform(2,0,0,2,96,158);g.clearRect(-48,-79,96,96);
      desenharMorador(g,art,{key,id:'walk'},(f+.01)/RotinasCidade.profiles[key].speed,i);
      const pixels=g.getImageData(0,0,192,192).data;
      let k=3;
      while(k<pixels.length&&pixels[k]<100)k+=4;
      if(k>=pixels.length)throw Error(key+' vazio em '+i+'/'+f);
      heights[i].push((158-Math.floor(k/768))/2);

      const x=i*320,y=40+170*f/5,foot=y+136;
      const {frame,flip}=H.gait(key,i,f);
      ref.clearRect(0,0,192,192);ref.save();ref.translate(96,158);ref.scale((flip?-1:1)*size/48,size/48);
      ref.drawImage(sprite,frame%5*96,Math.floor(frame/5)*96,96,96,-48,-93,96,96);ref.restore();
      const source=bounds(ref.getImageData(0,0,192,192).data),rig=bounds(pixels);
      comparison.push({i,f,source,rig,delta:rig.height-source.height});
      if(f%5)continue;
      b.fillStyle=i%2?'#a8b9a1':'#91a99b';b.fillRect(x,y,319,169);
      b.save();b.translate(x+80,foot);b.scale((flip?-1:1)*size/48,size/48);
      b.drawImage(sprite,frame%5*96,Math.floor(frame/5)*96,96,96,-48,-93,96,96);b.restore();
      b.drawImage(tile,x+240-96,foot-158);
      b.fillStyle='#1c344566';b.fillRect(x,foot,319,1);
      b.fillStyle='#182a25';b.fillText(key.slice(4)+' · '+f,x+160,y+164);
    }
  }
  return {heights,comparison,png:board.toDataURL().split(',')[1]};
}
