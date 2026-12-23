module.exports=function(start,all=false){
 const cv=document.createElement('canvas');cv.width=cv.height=160;
 const g=cv.getContext('2d',{willReadFrequently:true});
 return (all?Object.keys(FichasCriaturas):BestiarioB.ids).slice(start,start+5).map(id=>{
   const result={id,frames:0,edge:0,empty:0,bad:0,issues:[]},map=FichasCriaturas[id][2];
   const states=[0,1,2,3].map(n=>['',n]).concat(Object.entries(map));
   for(let d=0;d<8;d++){
     const theta=d*Math.PI/4,{dir,facing}=CriaturasAnimadas.direction(Math.cos(theta),Math.sin(theta));
     for(const [act,row] of states){
       let warning,contact;
       // A caldeira expõe o núcleo durante 4 s sem golpe. Exigir os cinco quadros dessa sequência.
       const heat=act==='wargolemOverheat'?new Set():null;
       for(let k=0;k<16;k++){
         const phase={facing,heat:heat?k/16:undefined};
         const im=CriaturasAnimadas.texture(id,[row,k],dir,facing,act,phase);
         if(im!==(IsoCriaturas.tile(id,[row,k],dir,act,phase)||BestiarioB.tile(id,[row,k],dir,act)||all&&ChefesAnimados.tile(id,[row,k],dir)||all&&LoteB.tile(id,[row,k],dir,facing)))throw Error(id+' fallback');
         g.clearRect(0,0,160,160);g.save();g.translate(80,134);
         // Valida a borda física da célula. As criaturas largas têm mais
         // área horizontal que a altura nominal no mundo.
         CriaturasAnimadas.draw(g,im,id,[row,k],facing,(im.bodyHeight||FichasCriaturas[id][1])*2);g.restore();
         const p=new Uint32Array(g.getImageData(0,0,160,160).data.buffer);
         let edge=false,opaque=0,hash=0;
         for(let j=0;j<p.length;j++)if(p[j]>>>24>90){
           if(j%160===0||j%160===159||j<160||j>=25440)edge=true;
           opaque++;if(heat||k===7||k===8)hash=Math.imul(31,hash)+p[j]+j|0;
         }
         if(heat)heat.add(hash);
         if(k===7)warning=hash;
         if(k===8)contact=hash;
         result.frames++;if(edge)result.edge++;if(opaque<100)result.empty++;
         if((edge||opaque<100)&&result.issues.length<3)result.issues.push([dir,row,k]);
       }
       if(heat?heat.size!==5:act&&warning===contact){result.bad++;result.issues.push([dir,act])}
     }
   }
   return result;
 });
}
