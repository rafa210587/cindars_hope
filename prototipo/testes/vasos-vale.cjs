'use strict';
module.exports=async({c,evaluate,viewport,load,click,press,until,sleep,capture,assert,errors,fs,path,out})=>{
 fs.mkdirSync(path.join(out,'camadas'),{recursive:true});
 await viewport(1280,800);
 await load();
 await evaluate(`(()=>{const s=Estado.novo();Object.assign(s,{scene:'farm',x:1050/1500,y:.36,hour:12,intro:-1,tutorial:false});
 s.village.homesBuilt.push('greenhouse');s.village.buildingLevels.greenhouse=1;Estado.salvar(s,'campanha');})()`);
 await load();
 await evaluate(`(()=>{
   const draw=FazendaComponentes.atores;
   FazendaComponentes.atores=(cam,...args)=>{
     window.cameraTeste=cam;window.jogador=()=>args.at(-1);
     const list=draw(cam,...args);window.pecas=list.map(a=>a.componentId);return list;
   };
 })()`);
 await click('#start');await until("window.pecas?.includes('vaso-agua')");
 await sleep(650);
 const point=async(x,y)=>{
   const pos=await evaluate(`(()=>{const cam=cameraTeste,c=document.querySelector('#world'),r=c.getBoundingClientRect();
    return {x:r.left+(${x}*1.024-cam.left)*cam.scale*r.width/c.width,y:r.top+(${y}*1.024-cam.top)*cam.scale*r.height/c.height}})()`);
   for(const type of ['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,...pos,button:'left',clickCount:1});
 };
 const solid="FazendaComponentes.bloqueia(1098,333,3,1,jogador())";
 assert.ok(await evaluate(solid));
 await capture('camadas/vasos-inicio','png');
 await point(1098,319);await until("!pecas.includes('vaso-agua')",70);
 assert.ok(!await evaluate(solid));
 assert.ok(await evaluate("pecas.includes('vaso-melissa')&&pecas.includes('vaso-margaridas')&&document.querySelector('#shade').hidden"));
 await capture('camadas/vasos-impacto','png');await sleep(450);
 await capture('camadas/vasos-quebrado','png');
 await point(1159,316);
 await until('jogador().village.inGreenhouse',70);
 await sleep(350);await press('e','KeyE');await until('!jogador().village.inGreenhouse',40);
 await until("pecas.includes('vaso-agua')");
 assert.ok(await evaluate(solid));
 await capture('camadas/vasos-volta','png');
 assert.deepEqual(errors,[]);console.log('PASS · andar, quebrar, atravessar a porta e restaurar o vaso e sua colisão');
};