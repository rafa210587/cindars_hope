'use strict';
const root=require('node:path').resolve(__dirname,'../../../../prototipo');
const dados=require(root+'/aventura-dados.js'),anim=require(root+'/criaturas-animadas.js');
const fichas=require(root+'/criaturas-fichas.js'),escala=require(root+'/escala-criaturas.js');
const aventura=require(root+'/aventura.js');
global.window={};
require(root+'/evidencia/refino-13/previas/dados.js');
const ids=[...new Set(process.argv.slice(2))];
if(!ids.length){console.error('Informe pelo menos um ID de criatura.');process.exitCode=1;}
for(const id of ids){
  const d=dados.enemies[id],f=fichas[id];
  if(!Object.hasOwn(dados.enemies,id)||!f){console.error('ID sem ficha',id);process.exitCode=1;continue;}
  const ref=window.fichasVisuais.find(r=>r.id===id);
  const acoes=Object.entries(f[2]).map(([key,row])=>{
    const a=dados.enemyActions[key],visual=aventura.visualMove(key);
    return {id:key,row,...visual,preparoBaseSeg:a?.windup??null,combo:a?.combo??null,
      retornoVisualMs:globalThis.IsoCriaturas?.duration(id,key)??null};
  });
  console.log(JSON.stringify({id,nome:ref?.title||d.name,chefe:!!d.boss,mini:!!d.mini,
    tamanho:d.size,alturaPx:escala.altura(id),familia:f[0],movimento:d.move,
    fatorDeMarcha:anim.pace(id,d),acoes,lore:ref?.lore||d.lore,ataque:ref?.attack,
    desenho:ref?.art,referencias:ref?.refs,sprite:d.sprite},null,2));
}
