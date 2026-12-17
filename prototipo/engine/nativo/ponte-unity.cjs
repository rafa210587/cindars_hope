'use strict';
// Projeção somente leitura de campos escalares com o mesmo significado nos dois lados.
// Não é um desserializador YAML e não grava assets, referências, scripts nem saves.
const fs=require('node:fs'),path=require('node:path');
function ler(dir){
  const r=[];
  for(const ent of fs.readdirSync(dir,{withFileTypes:true})){
    const local=path.join(dir,ent.name);
    if(ent.isDirectory())r.push(...ler(local));
    else if(ent.isFile()&&ent.name.endsWith('.asset')){
      const dados=Object.fromEntries([...fs.readFileSync(local,'utf8').matchAll(/^  (\w+): ([^\r\n]+)$/gm)].map(m=>[m[1],m[2].trim()]));
      r.push(dados);
    }
  }
  return r;
}
function projetar(raiz,b){
  const registros=[],resumo={};
  for(const [grupo,pasta,chave,schema] of [
    ['items','Items','Id',{BaseValue:'value',MaxStack:'stack'}],
    ['recipes','Craft/Recipes','_id',{OutputAmount:'qty',RequiredWorkshopLevel:'tier'}]
  ]){
    const lidos=ler(path.join(raiz,pasta)),ids=new Set(),faltantes=[];
    for(const row of lidos){
      const id=row[chave];
      if(!id||ids.has(id))throw Error('ID ausente ou duplicado '+id);
      ids.add(id);
      if(!Object.hasOwn(b.dados[grupo],id)){faltantes.push(id);continue;}
      for(const [k,campo] of Object.entries(schema)){
        const web=b.dados[grupo][id][campo];
        if(!Number.isSafeInteger(web)||!/^\d+$/.test(row[k]))continue;
        const unity=Number(row[k]);
        registros.push({grupo,id,campo,web,unity});
      }
    }
    resumo[grupo]={assets:ids.size,comuns:ids.size-faltantes.length,soUnity:faltantes,
      soWeb:Object.keys(b.dados[grupo]).filter(k=>!ids.has(k))};
  }
  return {base:b.hash,resumo,registros};
}
function importar(b,projeto,ponte){
  if(b.hash!==ponte.base||projeto.base!==b.hash)throw Error('Base diferente');
  const p=structuredClone(projeto);
  for(const {grupo,id,campo,web,unity} of ponte.registros){
    const permitidos={items:['value','stack'],recipes:['qty','tier']};
    if(!Object.hasOwn(permitidos,grupo)||!permitidos[grupo].includes(campo)||!Object.hasOwn(b.dados[grupo],id)||
        b.dados[grupo][id][campo]!==web||!Number.isSafeInteger(unity))throw Error('Linha inválida');
    if(web===unity)continue;
    const entrada=(p.dados[grupo]??={})[id]??={};
    if(Object.hasOwn(entrada,campo)&&entrada[campo]!==unity)throw Error('Conflito em '+id+'.'+campo);
    entrada[campo]=unity;
  }
  require('./dados').validar(b.dados,p.dados);
  return p;
}
if(require.main===module){
  const [dir,dest,arquivo]=process.argv.slice(2);
  const b=JSON.parse(fs.readFileSync(path.join(dir,'base.js'),'utf8').slice('globalThis.BaseNativa='.length,-1));
  const p=JSON.parse(fs.readFileSync(path.join(dir,'projeto.json'),'utf8'));
  const ponte=projetar(arquivo||path.resolve(__dirname,'../../../Assets/_Game/Data'),b);
  fs.writeFileSync(dest,JSON.stringify(ponte,null,2),{flag:'wx'});
  console.log(ponte.resumo,ponte.registros.length,'campos, diferenças',ponte.registros.filter(v=>v.web!==v.unity).length);
  if(process.argv[5])fs.writeFileSync(process.argv[5],JSON.stringify(importar(b,p,ponte),null,2),{flag:'wx'});
}
module.exports={projetar,importar};
