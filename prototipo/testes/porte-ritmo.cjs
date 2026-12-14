const fs=require('node:fs'),path=require('node:path');
module.exports=async({evaluate,assert,out,viewport})=>{
 await viewport(390,844);
 const ids=await evaluate('Object.keys(AventuraDados.enemies)'),rows=[];
 for(let i=0;i<ids.length;i+=15)rows.push(...await evaluate('('+measure.toString()+')('+JSON.stringify(ids.slice(i,i+15))+')'));
 assert.equal(rows.length,178);
 fs.writeFileSync(path.join(out,'especiais/porte-ritmo.json'),JSON.stringify(rows,null,2));
 console.log(rows.length,'espécies',rows.filter(r=>r.min<r.nominal*.72||r.max>r.nominal*1.28).length,'fora da faixa de revisão');
};
async function measure(ids){
 const cv=document.createElement('canvas');cv.width=cv.height=400;
 const g=cv.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
 const results=[];await IsoCriaturas.ready;
 for(const id of ids){
   if(LotesIso.catalog[id])await LotesIso.load(id).decode();
   const nominal=EscalaCriaturas.altura(id),samples=[];
   for(const dir of ['downRight','upRight'])for(const row of [0,1])for(const k of [0,4,7,10,14]){
     const pose=[row,k],tex=IsoCriaturas.tile(id,pose,dir,'',{facing:1});
     if(!tex)throw Error(id);
     g.clearRect(0,0,400,400);g.save();g.translate(200,294);
     CriaturasAnimadas.draw(g,tex,id,pose,1,nominal);g.restore();
     const data=g.getImageData(0,0,400,400).data;
     let min=400,max=0;
     for(let i=3;i<data.length;i+=4)if(data[i]>100){
       const y=Math.floor(i/1600);min=Math.min(min,y);max=Math.max(max,y);
     }
     if(min>max)throw Error('Vazio '+id);
     samples.push(max-min+1);
   }
   samples.sort((a,b)=>a-b);
   results.push({id,nominal,min:samples[0],median:samples[10],max:samples.at(-1)});
 }
 return results;
}
