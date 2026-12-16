'use strict';
module.exports=async({c,load,viewport,evaluate,click,label,until,assert,errors,sleep,fs,path,out,walk})=>{
  const dir=path.join(out,'quintal');fs.mkdirSync(dir,{recursive:true});
  await viewport(1152,760);
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let engine;Object.defineProperty(window,'Mundo',{get:()=>engine,set(value){
      engine=value;const mount=value.mount;
      value.mount=(cv,api)=>{window.here=api.state;return mount(cv,api);};
    }});`});
  async function start(scene,x,y){
    await load();
    await evaluate(`(()=>{const s=Estado.novo();Object.assign(s,{scene:'${scene}',x:${x},y:${y},intro:-1,tutorial:false,hour:12});Estado.salvar(s,'teste');})()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('window.here&&!!here()&&document.querySelector("#shade").hidden');await sleep(1200);
    console.log(await evaluate('[here().scene,here().x,here().y,here().adv?.worn,here().adv?.right]'));
  }
  async function shot(name){
    const {data}=await c('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(dir,name+'.png'),Buffer.from(data,'base64'));
  }
  async function measure(key){
    await evaluate(`(()=>{window.samples=[];window.measuring=true;const tick=t=>{if(measuring){samples.push([t,here().x,here().y]);requestAnimationFrame(tick)}};requestAnimationFrame(tick)})()`);
    if(key)await walk(key,2000);else await sleep(2000);
    const a=await evaluate('measuring=false;samples');
    const first=a[0],last=a.at(-1);
    if(key)assert.ok(Math.abs(last[2]-first[2])>.02,'A caminhada precisa deslocar a câmera');
    console.log(key||'parado',Math.round((a.length-1)*10000/(last[0]-first[0]))/10,Math.round(Math.hypot((last[1]-first[1])*1536,(last[2]-first[2])*1024)));
  }
  await start('town',391/1250,671/833);
  await shot('jardim');
  const pair=await evaluate(`(()=>{
    const cv=document.createElement('canvas');cv.width=880;cv.height=244;
    const g=cv.getContext('2d',{willReadFrequently:true});
    g.fillStyle='#152027';g.fillRect(0,0,880,244);
    g.font='bold 16px Georgia';g.fillStyle='#edd8ac';
    const fx=GrimorioEfeitos,ev={art:Grimorio.catalog.M01.action,x:32/3072,y:78/2048,tx:155/3072,ty:78/2048,rank:1,scene:'cave'};
    const gesture=MagiasVisuais.bookGesture(1);
    const joint=GestosEquipados.origin(gesture,'right',MagiasVisuais.spells[gesture][2]);
    const hand=[32+joint[0]*42/66,78+joint[1]*42/66];
    const samples=[['grim',80,.76],['grim',160,.89],['grim',240,1.02],['grimPulse',120,1.27]];
    let mismatch=0;const rows=[];
    for(let row=0;row<2;row++){
      const layer=document.createElement('canvas');layer.width=787;layer.height=122;
      const brush=layer.getContext('2d',{willReadFrequently:true});
      rows.push(brush);
      g.fillText(row?'Combate':'Compra',16,63+row*122);
      samples.forEach(([kind,age,time],i)=>{
        brush.save();brush.translate(i*196,10);
        if(!row)fx.magic(brush,{n:1,rank:1,hx:32,hy:78,x:155,y:78,hand,a:0,time});
        else fx.draw(brush,{...ev,kind},age,3072,2048);
        brush.restore();
      });
    }
    rows.forEach((brush,i)=>g.drawImage(brush.canvas,93,i*122));
    const [a,b]=rows.map(brush=>brush.getImageData(0,0,787,122).data);
    for(let i=0;i<a.length;i++)if(a[i]!==b[i])mismatch++;
    return {mismatch,png:cv.toDataURL().split(',')[1]};
  })()`);
  fs.writeFileSync(path.join(dir,'fagulha.png'),Buffer.from(pair.png,'base64'));
  assert.equal(pair.mismatch,0,'Fagulha com parâmetros iguais nos dois desenhos');
  await evaluate('here().x=.502;here().y=.82');await sleep(700);
  await measure();if(process.env.PROTO_PROFILE){await c('Profiler.enable');await c('Profiler.start');}
  await measure('w');
  if(process.env.PROTO_PROFILE){
  const {profile}=await c('Profiler.stop');
  const parent=n=>profile.nodes.find(p=>p.children?.includes(n?.id));
  console.log(profile.nodes.sort((a,b)=>b.hitCount-a.hitCount).slice(0,12).map(n=>[n.callFrame.functionName,[parent(n),parent(parent(n)),parent(parent(parent(n)))].map(k=>k?.callFrame.url.split('/').pop()+':'+k?.callFrame.lineNumber).join('/'),n.hitCount]));
  }
  await shot('rua');
  await start('farm',961/1500,.529);await shot('bancada');
  await walk('w',420);await sleep(300);await shot('costas');
  await evaluate('here().x=.698;here().y=.415');await sleep(800);await shot('banca');
  await evaluate('here().x=990/1500;here().y=.605');await sleep(800);await shot('pier');
  assert.deepEqual(errors,[]);
};
