'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
module.exports=async function(evaluate,keys){
 assert(!(process.argv.includes('--porte')&&process.argv.includes('--complemento')),'Não misturar capturas de porte com complementos históricos');
 const batch=process.argv.find(x=>x.startsWith('--lote='))?.split('=')[1];
 if(batch!=null)keys=keys.filter(k=>[...require('../../grimorio').kits.keys()].indexOf(k)%6===Number(batch));
 const filter=process.argv.find(x=>x.startsWith('--ids='))?.slice(6).split(',');
 for(const key of keys){
   const refine=process.argv.includes('--complemento');
   const folder=process.argv.includes('--porte')?'Library/CiclosPorte/'+key+'/':(refine?'Library/Complemento30/':'Library/Ciclos30/')+key+'/';
   const kit=require('../../grimorio').kits.get(key);
   const ranged=/staff|wand|bow/.test(kit.weapon);
   fs.mkdirSync(folder,{recursive:true});
   const ids=await evaluate('Grimorio.kits.get("'+key+'").ids.filter(id=>Grimorio.catalog[id].fx)');
   assert.equal(ids.length,12);
   let warm=false;
   for(const id of ids){
     if(filter&&!filter.includes(id))continue;
     const start=Date.now();
     for(let i=0;i<8;i++){
       const path=folder+id+'-'+i;
       const south=ranged&&i===6;
       if(refine&&!south&&!['N6','M10','O18','O20','O23','S01','S15','S13','S06','S11','S10','S16','M06','C03','C23','O01','O10','O16'].includes(id))continue;
       if(!process.argv.includes('--refazer')&&fs.existsSync(path+'.json'))continue;
       if(!warm){await evaluate('duelo(0,true,true,"'+key+'",true,"fx-'+id+'").then(()=>true)');warm=true}
       if(refine&&south){
         const png=fs.readFileSync('Library/Ciclos30/'+key+'/'+id+'-6-0.png').toString('base64');
         await evaluate('globalThis.preparoAnterior=new Image();preparoAnterior.src="data:image/png;base64,'+png+'";preparoAnterior.decode().then(()=>true)');
       }else await evaluate('globalThis.preparoAnterior=null');
       const {sheets,log}=await evaluate('duelo('+i+',true,true,"'+key+'",true,"ciclo-'+id+'")');
       assert(log.pulses===log.expected&&log.pulses>0&&log.ms-log.last>=1400&&log.enemy==='enemy_kobold_scout');
       if(refine){
         const prev=JSON.parse(fs.readFileSync('Library/Ciclos30/'+key+'/'+id+'-'+i+'.json'));
         assert.deepEqual(log.rows.slice(0,prev.rows.length).map(r=>r.slice(0,3)),prev.rows.map(r=>r.slice(0,3)));
       }
       sheets.forEach((p,j)=>fs.writeFileSync(path+'-'+j+'.png',Buffer.from(p,'base64')));
       fs.writeFileSync(path+'.json',JSON.stringify(log));
     }
     console.log(key,id,Date.now()-start);
   }
 }
};
