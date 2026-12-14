const fs=require('node:fs'),path=require('node:path');
const sample=require('../criaturas-isometricas'),lots=require('../criaturas-lotes-iso'),cards=require('../criaturas-fichas');
const groups=[
 [['s0','Sopro'],['s1','Rajada'],['s2','Dança das sombras','shadowDance'],['s6','Ferrão','wyvernBarbedSting']],
 [['s4','Salto pela fenda'],['s5','Bote'],['s7','Investida'],[10,'Investida']],
 [[0,'Espadão'],[1,'Espadão'],[30,'Talho corrompido'],[43,'Estocada']],
 [[2,'Grito de gelo','action_coldcult_preacher_special'],[3,'Sopro'],[12,'Grito'],[13,'Maldição']],
 [[7,'Agarrão'],[8,'Bote da fenda'],[9,'Ruptura'],[47,'Hino']],
 [['s9','Terremoto','quake'],['s9','Bote','pounce'],[5,'Tiro de eco','echoShot'],[5,'Magia de eco','echoSpell']],
 [[141,'Feixe','shadowSentinelBeam'],[146,'Poço gravitacional','starfallGravityWell'],[159,'Véu espelhado','witchMirrorVeil'],[144,'Estouro póstumo','sporeCrawlerPop']],
 [[152,'Reerguer','shamblerRise'],[146,'Chuva de estilhaços','starfallMeteorRain'],[159,'Maldição','witchHex'],[5,'Lâmina de eco','echoBlade']]
];
module.exports=async({c,evaluate,until,dir,gif,palette})=>{
 const host='http://127.0.0.1:8785';
 await c('Page.navigate',{url:host+'/evidencia/especiais/antes.html'});
 await until('document.querySelectorAll("#cards canvas").length>3');
 await evaluate("window.nextView=document.createElement('iframe');nextView.src='/bestiario-iso.html';document.body.append(nextView);true");
 await until('nextView.contentDocument?.querySelectorAll("#cards canvas").length>3');
 for(const [i,group] of groups.entries()){
   const entries=group.map(([key,label,act])=>{
     const id=typeof key==='number'?lots.ids.find(id=>lots.catalog[id][0]===key):sample.ids[+key.slice(1)];
     const fixes=(lots.fixGestures[id]||sample.fixGestures[id]);
     const action=act||Object.keys(fixes)[typeof key==='number'?0:1];
     const row=cards[id][2][action]??lots.phaseActions[id]?.[action]??cards.controllerRow(id,action);
     if(!row)throw Error(id+' '+action);
     return {id,label,action,row};
   });
   await evaluate('('+prepare.toString()+')('+JSON.stringify(entries)+')');
   const frames=[];
   for(let k=0;k<32;k++)frames.push(Buffer.from(await evaluate('window.compareFrame('+k+')'),'base64'));
   fs.writeFileSync(path.join(dir,'comparacao-'+(i+1)+'.gif'),gif(frames,400,692,palette,true));
   console.log('Comparação',i+1);
 }
};
async function prepare(entries){
 const versions=[window,nextView.contentWindow];
 for(const w of versions){
   await w.IsoCriaturas.ready;
   for(const {id} of entries){
     const api=w.LotesIso.catalog[id]?w.LotesIso:w.IsoCriaturas;
     if(api===w.LotesIso)await api.load(id).decode();
     if(w!==window)await api.loadFix(id).decode();
   }
 }
 const cv=document.createElement('canvas');cv.width=400;cv.height=692;
 const g=cv.getContext('2d',{willReadFrequently:true});
 window.compareFrame=t=>{
   g.fillStyle='#111d24';g.fillRect(0,0,400,692);
   g.textAlign='center';g.imageSmoothingEnabled=false;
   for(const [side,w] of versions.entries()){
     const x=100+side*200;
     g.fillStyle=side?'#94e1c1':'#e3cba0';g.font='bold 18px Georgia';
     g.fillText(side?'Depois':'Antes',x,26);
     for(const [j,{id,label,action,row}] of entries.entries()){
       const y=165+j*164,k=t%16,pose=[row,k],phase={facing:-1,step:t>=16?1:0,progress:(k%8)/7};
       if(w!==window&&action==='shamblerRise'){pose[1]=8+Math.floor(k/2);phase.progress=k/15}
       const prior=w===window&&!w.FichasCriaturas[id][2][action]?Object.keys(w.FichasCriaturas[id][2]).find(a=>a.endsWith('_special')):null;
       if(prior)pose[0]=w.FichasCriaturas[id][2][prior];
       const tex=w.IsoCriaturas.tile(id,pose,t>=16?'upRight':'downRight',prior||action,phase);
       if(!tex)throw Error(id+' sem pose');
       g.fillStyle=side?'#1b3235':'#222e39';g.fillRect(x-98,y-128,196,136);
       g.save();g.translate(x,y);w.CriaturasAnimadas.draw(g,tex,id,pose,-1,94);g.restore();
       if(side){
         g.fillStyle='#f8dbac';g.font='bold 15px Georgia';
         g.fillText(w.AventuraDados.enemies[id].name.split(',')[0]+' · '+label,200,y+27,390);
       }
     }
   }
   const pixels=g.getImageData(0,0,400,692).data;let s='';
   for(let j=0;j<pixels.length;j+=24000)s+=String.fromCharCode(...pixels.subarray(j,j+24000));
   return btoa(s);
 };
 return true;
}
