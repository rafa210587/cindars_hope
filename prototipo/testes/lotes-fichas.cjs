const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'evidencia/lotes-iso');
global.window={};require('../evidencia/refino-13/previas/dados.js');
const prev=require('../criaturas-isometricas.js').ids;
const data=require('../aventura-dados.js').enemies;
fs.mkdirSync(dir,{recursive:true});
const ids=window.fichasVisuais.map(x=>x.id).filter(id=>!prev.includes(id));
if(new Set(ids.concat(prev)).size!==Object.keys(data).length)throw Error('catálogo');
const skill=path.join(root,'../.agents/skills/isometric-creature-animation/scripts/ficha.cjs');
const rows=[];
for(const id of ids){
 const f=JSON.parse(execFileSync(process.execPath,[skill,id],{encoding:'utf8'}));
 if(!f.acoes.length||!f.alturaPx)throw Error(id);
 rows.push({...f,ref:window.fichasVisuais.findIndex(x=>x.id===id)});
}
for(let i=0;i<rows.length;i+=4){
 const lote=String(i/4+1).padStart(2,'0');
 fs.writeFileSync(path.join(dir,'fichas-'+lote+'.json'),JSON.stringify(rows.slice(i,i+4),null,2)+'\n');
}
console.log(rows.length,rows.filter(x=>x.chefe).length)
