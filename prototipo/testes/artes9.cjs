'use strict';
module.exports=async({c,load,click,press,sleep,viewport,evaluate,capture,until,assert,errors,path,base})=>{
 await viewport(1280,1440);
 await c('Page.navigate',{url:'http://127.0.0.1:8785/grimorio.html'});
 await until('document.readyState==="complete" && typeof paint==="function" && base.naturalWidth>0');
 if(process.env.PROTO_ASSINATURAS)return require('./assinaturas.cjs')({evaluate,capture,errors,assert});
 const count=await evaluate(`(()=>{
   document.documentElement.style.overflow='hidden';
   const sheet=document.createElement('canvas');sheet.width=1280;sheet.height=1440;
   sheet.style.cssText='position:fixed;inset:0;z-index:10000';document.body.append(sheet);
   const g=sheet.getContext('2d');g.fillStyle='#111521';g.fillRect(0,0,1280,1440);
   g.fillStyle='#ffda96';g.font='bold 24px Georgia';g.textAlign='center';g.fillText('Vaalara   ✦   Novas técnicas e manifestações',640,38);
   let i=0,total=0;
   const active=Object.keys(EscolasEfeitos.styles);
   if(active.length!==22)throw Error('Técnicas ausentes');
   for(const id of [...active,'O24','S24']){
     const d=Grimorio.catalog[id];selectSkill(id);facing=0;
     for(let j=1;j<=3;j++){
       facing=0;compare(j);playing=false;
       for(facing=0;facing<8;facing++)for(age of [890,1110,1240,1490,1830]){paint();total++}
     }
     facing=0;age=id==='P1'?1560:id==='N7'||id==='A5'?1510:id==='O24'||id==='S24'?2330:1390;paint();
     const x=i%4*320,y=55+Math.floor(i/4)*230;
     g.font='bold 17px Georgia';g.fillStyle='#ffda96';g.fillText(d.name,x+160,y+19);
     g.drawImage($('film'),0,0,320,192,x+3,y+27,314,189);i++;
   }
   return total;
 })()`);
 assert.equal(count,2880);await capture('escolas-efeitos','png');
 const frames=await evaluate(`(()=>{
   const sheet=document.createElement('canvas');sheet.width=960;sheet.height=320;
   const g=sheet.getContext('2d'),frames=[];
   for(const trio of [['P1','L4','E1'],['J1','J3','J4'],['N2','N4','N7'],['A1','A3','A5']]){
     const row=[];
     for(const id of trio){
       const d=Grimorio.catalog[id];facing=0;selectSkill(id);compare(3);playing=false;
       const shots=[];
       for(let i=0;i<45;i++){
         age=540+i*40;paint();
         const image=document.createElement('canvas');image.width=320;image.height=224;
         image.getContext('2d').drawImage($('film'),0,0);shots.push(image);
       }
       row.push({shots,d});
     }
     for(let i=0;i<45;i++){
       g.fillStyle='#101421';g.fillRect(0,0,960,320);g.textAlign='center';
       for(const [j,{shots,d}] of row.entries()){
         g.fillStyle='#ffda96';g.font='bold 19px Georgia';g.fillText(d.name,160+320*j,32);
         g.drawImage(shots[i],320*j,48);
         g.font='15px Georgia';g.fillStyle='#a7c8d3';g.fillText((AparicoesVaalara.gods[d.id]||d.school)+'   ·   III',160+320*j,301);
       }
       frames.push(sheet.toDataURL('image/webp',.9).split(',')[1]);
     }
   }
   return frames;
 })()`);
 require('node:fs').writeFileSync(path.join(base,'evidencia','escolas-efeitos.webp'),require('./webp-quadros.cjs')(frames,960,320,55));
 assert.equal(await evaluate(`(async()=>{
   const data=await (await fetch('evidencia/escolas-efeitos.webp',{cache:'no-store'})).arrayBuffer();
   const decoder=new ImageDecoder({type:'image/webp',data});
   await decoder.tracks.ready;
   const last=await decoder.decode({frameIndex:179});last.image.close();
   return decoder.tracks.selectedTrack.frameCount;
 })()`),180);
 await viewport(1200,780);await load();
 await evaluate(`(()=>{const s=Estado.novo();Aventura.preset(s,'av-cave');s.level=50;s.intro=-1;s.tutorial=false;
   for(const [i,id] of ['O24','J1'].entries()){
     const d=Grimorio.catalog[id];s.adv.ranks[d.storage]=3;s.adv.slots[i]=d.action;
   }
   return Estado.salvar(s,'campanha')})()`);
 await load();await click('#start');await sleep(700);
 await evaluate(`(()=>{const draw=EscolasEfeitos.fields;window.seen=[];EscolasEfeitos.fields=(ctx,s,w,h)=>{
   if(s.adv.vowUntil>s.adv.clock&&s.adv.rites?.summons?.hero?.id==='J1')seen.push(s.adv.clock);
   draw(ctx,s,w,h)}})()`);
 await press('1','Digit1');await sleep(780);await press('2','Digit2');await sleep(1200);
 await capture('escolas-forja-lobo','png');
 assert(await evaluate('seen.length>0'),'Sem simultaneidade entre a Forja de Thoren e o Lobo');
 assert.deepEqual(errors,[]);console.log('PASS 22 técnicas e duas auras, '+count+' quadros no grimório, O24 e J1 simultâneos em campanha');
};
