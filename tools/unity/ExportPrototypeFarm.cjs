'use strict';
// Export the illustrated ground and individual depth-sorted props, without any camera, HUD or actors.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),web=path.join(root,'prototipo');
const target=path.join(root,'Assets/_Game/Art/Generated/PrototypeFarm');
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--allow-file-access-from-files']});
 try {
  const page=await browser.newPage();
  await page.goto(pathToFileURL(path.join(web,'index.html')).href);
  const result=await page.evaluate(async()=>{
   const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
   const s=Estado.novo();s.village.plots=[];
   const terrain=make(1500,1000),props=[];
   // Ask the prototype's renderer for its pristine ground and actual, separated world objects.
   const actors=FazendaComponentes.atores,render=FazendaVisual.render;
   let extracting=false,sourceImages,sourceSprite;
   const capture=(list,prefix)=>{
    if(!extracting)return list;
    for(const [index,a] of list.entries()){
     const layer=make(1500,1000),ctx=layer.getContext('2d',{willReadFrequently:true});
     ctx.setTransform(1500/1536,0,0,1000/1024,0,0);ctx.imageSmoothingEnabled=false;a.draw(ctx);
     const rgba=ctx.getImageData(0,0,1500,1000).data;
     let x=1500,y=1000,r=0,b=0;
     for(let row=0;row<1000;row++)for(let col=0;col<1500;col++)if(rgba[(row*1500+col)*4+3]){
      x=Math.min(x,col);r=Math.max(r,col+1);y=Math.min(y,row);b=Math.max(b,row+1);
     }
     if(r>x&&b>y)props.push({id:a.componentId||prefix+index,x,y,w:r-x,h:b-y,foot:(a.depthY??a.y)*1000/1024,layer});
    }
    return [];
   };
   FazendaComponentes.atores=(cam,img,_time,hidden)=>capture(actors(cam,img,0,hidden),'piece-');
   FazendaVisual.render=(ctx,state,img,cam,sprite)=>{
    sourceImages=img;sourceSprite=sprite;
    return capture(render(ctx,state,img,cam,sprite,0),'structure-');
   };
   for(let i=0;i<10;i++){Mundo.farmMap(terrain,s);await new Promise(r=>setTimeout(r,120));}
   extracting=true;Mundo.farmMap(terrain,s);
   if(props.length<37)throw Error('Incomplete component source: '+props.length);
   const overview=make(1500,1000),oc=overview.getContext('2d');oc.drawImage(terrain,0,0);
   [...props].sort((a,b)=>a.foot-b.foot).forEach(p=>oc.drawImage(p.layer,0,0));
   // Fetch interior art before exporting its floor and the individual furniture actors.
   for(const [room,x,y,count] of [['home',990,255,10],['glass',1175,260,1]]){
    const state={...s,x:x/1500,y:y/1000};
    const cam={left:0,right:1536,top:0,bottom:1024};
    const drawFloor=g=>FazendaVisual.reveal(g,state,sourceImages,sourceSprite);
    const temporary=make(1500,1000).getContext('2d');
    for(let pass=0;pass<5;pass++){
     drawFloor(temporary);
     render(temporary,state,sourceImages,cam,sourceSprite,0).slice(0,count).forEach(a=>a.draw(temporary));
     await new Promise(r=>setTimeout(r,80));
    }
    capture([{y:0,draw:drawFloor}],room+'-floor-');
    capture(render(temporary,state,sourceImages,cam,sourceSprite,0).slice(0,count),room+'-piece-');
   }
   const atlas=make(1024,2048),ac=atlas.getContext('2d');let u=1,v=1,rowHeight=0;
   for(const p of props){
    if(u+p.w+1>atlas.width){u=1;v+=rowHeight+2;rowHeight=0;}
    if(v+p.h>atlas.height)throw Error('Atlas overflow');
    ac.drawImage(p.layer,p.x,p.y,p.w,p.h,u,v,p.w,p.h);delete p.layer;p.u=u;p.v=v;
    u+=p.w+2;rowHeight=Math.max(rowHeight,p.h);
   }
   return {ground:terrain.toDataURL(),atlas:atlas.toDataURL(),overview:overview.toDataURL(),props};
  });
  require(path.join(web,'mundo-dados.js'));
  const world=require(path.join(web,'mundo.js'));
  // The Unity scene has real door colliders that own the open/closed threshold.
  const grid=world.navGrid('farm-open'),cols=301,rows=201;
  const solid=[],active=new Map();
  // Merge contiguous runs. The source already accounts for the character's feet.
  // Opening the physical hull by one sample leaves clearance for Unity's own capsule.
  const blocked=(x,y)=>{
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    const px=x+i,py=y+j;if(px>=0&&px<cols&&py>=0&&py<rows&&grid[py*cols+px])return false;
   }
   return true;
  };
  for(let y=0;y<rows;y++){
   const seen=new Set();
   for(let x=0;x<cols;){
    if(!blocked(x,y)){x++;continue;}
    let start=x;while(x<cols&&blocked(x,y))x++;
    const key=start+'/'+x;seen.add(key);
    if(active.has(key))active.get(key).h++;else{const block={x:start,y,w:x-start,h:1};active.set(key,block);solid.push(block);}
   }
   for(const key of active.keys())if(!seen.has(key))active.delete(key);
  }
  fs.mkdirSync(target,{recursive:true});
  for(const [file,value] of [['Ground',result.ground],['Props',result.atlas]])
   fs.writeFileSync(path.join(target,file+'.png'),Buffer.from(value.split(',')[1],'base64'));
  fs.writeFileSync(path.join(root,'Assets/_Game/Resources/VaalaraAtlas/Farm.png'),Buffer.from(result.overview.split(',')[1],'base64'));
  fs.writeFileSync(path.join(target,'FarmLayout.json'),JSON.stringify({cols,rows,solid,props:result.props,places:world.places.farm},null,1));
  console.log(result.props.length+' depth-sorted farm objects; '+solid.length+' merged physical masks.');
 }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
