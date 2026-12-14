const fs=require('node:fs'),path=require('node:path');
const iso=require('../criaturas-isometricas'),lots=require('../criaturas-lotes-iso');
module.exports=async function({mode,c,evaluate,until,assert,dir,gif,palette}){
 if(mode==='sample10compare')return require('./comparar-especiais.cjs')({c,evaluate,until,assert,dir,gif,palette});
 const files=fs.readdirSync(dir).filter(f=>/^(enemy|boss)_\w+\.png$/.test(f));
 for(const file of files){
   const id=file.slice(0,-4),lines=iso.ids.includes(id)||id==='boss_cindrathel'?10:5;
   const compact=[0,4,5,7].includes(iso.ids.indexOf(id));
   const sources=[[id,[0,1,2,3,4]]];
   if(lines===10&&!compact)sources.push([id+'-back',[0,1,2,3,4]]);
   const paths=sources.map(([s])=>path.join(dir,s+'.png'));
   const target=path.join(dir,'../../arte/lotes-iso/fix-'+id+'.webp');
   if(paths.some(p=>!fs.existsSync(p))||fs.existsSync(target)&&[...paths,__filename,require.resolve('./lotes-pack.cjs')].every(p=>fs.statSync(p).mtimeMs<fs.statSync(target).mtimeMs))continue;
   try{
     const r=await evaluate('('+require('./lotes-pack.cjs').toString()+')(200,false,'+JSON.stringify({sources,compact,lines})+')');
     console.log(id,r.unique,JSON.stringify(r.problems));
     fs.writeFileSync(path.join(dir,'check-'+id+'.png'),Buffer.from(r.preview,'base64'));
     assert.ok(r.unique>=(compact?20:lines*5-3));
     fs.writeFileSync(target,Buffer.from(r.atlas,'base64'));
   }catch(err){console.error(id,err.message.slice(0,180));process.exitCode=1}
 }
};
