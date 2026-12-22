'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
module.exports=async function(evaluate,keys){
 for(const key of keys){
   const folder='Library/Efeitos29/matriz/'+key+'/';
   fs.mkdirSync(folder,{recursive:true});
   const ids=await evaluate('Grimorio.kits.get("'+key+'").ids.filter(id=>Grimorio.catalog[id].fx)');
   assert.equal(ids.length,12);
   const rows=[];
   for(const id of ids)for(let i=0;i<8;i++){
     const dest=folder+rows.length;
     if(!fs.existsSync(dest+'.json')||process.argv.includes('--refazer')||process.argv.includes('--refazer='+id)){
       const {photo,log}=await evaluate('duelo('+i+',true,true,"'+key+'",true,"fx-'+id+'")');
       fs.writeFileSync(dest+'.png',Buffer.from(photo,'base64'));
       fs.writeFileSync(dest+'.json',JSON.stringify(log));
     }
     const log=JSON.parse(fs.readFileSync(dest+'.json'));
     assert(log.ally===key&&log.chosen===id&&log.ms===200&&log.portraitPass,JSON.stringify(log));
     rows.push(log);
   }
   fs.writeFileSync(folder+'amostras.json',JSON.stringify(rows));
   console.log(key,rows.length);
 }
};
