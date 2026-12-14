// Export the prototype's own city painter, door positions and walkability at authoring time.
// Run from the project root with Playwright and Chromium installed.
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const destination=path.resolve('Assets/_Game/Art/Generated/World/PrototypeTown');

async function main() {
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--allow-file-access-from-files']});
  try {
    const page=await browser.newPage();
    await page.goto(pathToFileURL(path.resolve('prototipo/index.html')).href);
    const source=fs.readFileSync('prototipo/mundo.js','utf8');
    // Access the normal renderer in this offline authoring page without injecting hooks into the shipped prototype.
    await page.addScriptTag({content:source.replace('globalThis.Mundo={mount','globalThis.UnityTownSource={cityPieces,img,collision,cache};globalThis.Mundo={mount')});
    const data=await page.evaluate(async()=>{
      const {cityPieces,img,collision,cache}=UnityTownSource;
      const w=1250,h=833,W=1536,H=1024,cam={left:0,top:0,right:W,bottom:H,width:W,height:H};
      const state=Estado.novo();state.scene='town';state.hour=12;state.x=.5;state.y=.53;
      function canvas(width,height){const c=document.createElement('canvas');c.width=width;c.height=height;return c;}
      const layer=canvas(w,h),ctx=layer.getContext('2d',{willReadFrequently:true});
      ctx.setTransform(w/W,0,0,h/H,0,0);ctx.imageSmoothingEnabled=false;
      const ground=()=>CidadeComponentes.terreno(ctx,cam,img);
      let actors=[];
      for(let pass=0;pass<8;pass++){
        const count=cache.size;ground();actors=cityPieces(state,cam,0,{pessoas:[]});
        for(const actor of actors)actor.draw(ctx);
        await Promise.all(Array.from(cache.values(),image=>image.decode().catch(()=>{})));
        if(cache.size===count && pass>1)break;
      }
      ctx.clearRect(0,0,W,H);ctx.fillStyle='#191a16';ctx.fillRect(0,0,W,H);ground();
      const floor=layer.toDataURL('image/png').split(',')[1];
      const bands=new Map();
      const isGate=a=>['portao-sul','porta-GateKeeper'].includes(a.componente?.id);
      const ordered=actors.filter(a=>!isGate(a)).sort((a,b)=>(a.depthY??a.y)-(b.depthY??b.y));
      for(const actor of ordered){
        const y=Math.round((actor.depthY??actor.y)*h/H);
        if(!bands.has(y))bands.set(y,[]);
        bands.get(y).push(actor);
      }
      const sheets=[],frames=[];
      const atlas=canvas(2048,2048),ac=atlas.getContext('2d');
      let ax=1,ay=1,row=0;
      function flush(){sheets.push(atlas.toDataURL('image/png').split(',')[1]);ac.clearRect(0,0,2048,2048);ax=ay=1;row=0;}
      for(const [depth,band] of bands){
        ctx.clearRect(0,0,W,H);
        band.forEach(actor=>actor.draw(ctx));
        const pixels=ctx.getImageData(0,0,w,h).data;
        let left=w,right=-1,top=h,bottom=-1;
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          if(pixels[(y*w+x)*4+3]===0)continue;
          left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
        }
        if(right<left)continue;
        const width=right-left+1,height=bottom-top+1;
        if(ax+width+1>2048){ax=1;ay+=row+2;row=0;}
        if(ay+height+1>2048)flush();
        ac.drawImage(layer,left,top,width,height,ax,ay,width,height);
        frames.push({page:sheets.length,x:ax,y:ay,w:width,h:height,left,top,foot:depth});
        ax+=width+2;row=Math.max(row,height);
      }
      if(frames.length)flush();
      const gates=[];
      for(let step=0;step<=8;step++){
        state.x=629/w;state.y=(710+64-step*29/8)/h;
        for(const [index,a] of cityPieces(state,cam,0,{pessoas:[]}).filter(isGate).entries()){
          ctx.clearRect(0,0,W,H);a.draw(ctx);
          // Both towers, the doors and the bar across the road fit this component's source bounds.
          const record=a.componente, pad=3,left=Math.floor(record.x)-pad,top=Math.floor(record.y)-pad;
          const cw=Math.ceil(record.w)+2*pad,ch=Math.ceil(record.h)+2*pad,crop=canvas(cw,ch);
          const gc=crop.getContext('2d');gc.drawImage(layer,left,top,cw,ch,0,0,cw,ch);
          if(!gc.getImageData(0,0,cw,ch).data.some((v,k)=>k%4===3&&v))continue;
          gates.push({step,left,top,w:cw,h:ch,foot:(a.depthY??a.y)*h/H,name:'Gate'+step+'_'+index,bytes:crop.toDataURL('image/png').split(',')[1]});
        }
      }
      state.x=.5;state.y=.53;
      // Contiguous rectangles of blocked cells become native 2D collision, not a painted mask.
      const cols=250,rows=167,rects=[];let prior=new Map();
      for(let y=0;y<rows;y++){
        const next=new Map();
        for(let x=0;x<cols;){
          if(collision('town',(x+.5)/cols,(y+.5)/rows)){x++;continue;}
          const from=x++;
          while(x<cols && !collision('town',(x+.5)/cols,(y+.5)/rows))x++;
          const key=from+'/'+x,r=prior.get(key)||{x:from,y,w:x-from,h:0};
          if(!prior.has(key))rects.push(r);
          r.h++;next.set(key,r);
        }
        prior=next;
      }
      const full=canvas(w,h);Mundo.townMap(full,state);
      const residents=Object.keys(RotinasCidade.profiles).map(id=>{
        const entrances=Object.entries(AldeiaDados.homes);
        const home=entrances.find(([,house])=>house.residents.includes(id))?.[0]||'';
        const work=entrances.find(([,house])=>house.inside.includes(id))?.[0]||home;
        const visit=hour=>{
          state.hour=hour;
          const a=HabitantesAnimados.town(state,0).find(a=>a.key===id);
          const plan=RotinasCidade.plan(state,id);
          const door=EnderecosCidade.byId[(plan?.place||work).replace('House_','')];
          return a?{x:a.x/W,y:a.y/H}:door?{x:door.x,y:door.y}:{x:.505,y:.55};
        };
        return {id,home,work:visit(12),social:visit(17)};
      });
      return {floor,sheets,gates,overview:full.toDataURL('image/png').split(',')[1],manifest:{
        width:w,height:h,cols,rows,frames,rects,residents,doors:EnderecosCidade.entries.map(({id,x,y})=>({id,x,y}))}};
    });
    if(data.manifest.doors.length<20 || data.manifest.frames.length<30 || !data.manifest.rects.length)throw Error('Incomplete prototype export');
    fs.mkdirSync(destination,{recursive:true});
    const png=(name,bytes)=>fs.writeFileSync(path.join(destination,name+'.png'),Buffer.from(bytes,'base64'));
    png('TownGround',data.floor);data.sheets.forEach((s,i)=>png('TownLayers'+i,s));png('TownOverview',data.overview);
    data.manifest.gates=data.gates.map(({bytes,...frame})=>{png(frame.name,bytes);return frame;});
    fs.writeFileSync('Assets/_Game/Resources/VaalaraAtlas/Town.png',Buffer.from(data.overview,'base64'));
    fs.writeFileSync(path.join(destination,'TownGeometry.json'),JSON.stringify(data.manifest));
    console.log(data.manifest.frames.length,'depth layers,',data.sheets.length,'atlases,',data.manifest.rects.length,'collision rectangles,',data.manifest.doors.length,'doors');
  } finally {await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
