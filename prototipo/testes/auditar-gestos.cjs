// Compara a primeira execução sem variantes de fase. Não julga a qualidade da arte.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const data=require('../aventura-dados.js');
const lots=require('../criaturas-lotes-iso.js'),sample=require('../criaturas-isometricas.js');
const cards=require('../criaturas-fichas.js');
assert.equal(Object.keys(cards).includes('selectActions'),false,'O helper deve preservar as chaves enumeráveis da ficha');
const report=['# Ações com a mesma sequência de quadros','',
  'Comparação dos 16 instantes da primeira execução em quatro diagonais. Inclui gestos do controlador, reações, transições e efeitos de morte exibidos no bestiário. Ações herdadas não selecionadas são registradas em seção separada.',''];
const ids=[...sample.ids,...lots.ids];
const sourcePath=path.resolve(__dirname,'../evidencia/especiais/antes.md');
const sourceIds=[...fs.readFileSync(sourcePath,'utf8').matchAll(/^## ((?:enemy|boss)_[\w-]+)$/gm)].map(match=>match[1]);
assert.equal(sourceIds.length,33,'A evidência de origem mudou; revise o escopo da auditoria');
const activeRows=[],aliasRows=[],inactiveRows=[];
for(const id of ids){
  const renderer=lots.catalog[id]?lots:sample,groups=new Map();
  const active=cards.selectActions(id,{data,phaseActions:lots.phaseActions});
  const classified=cards.classifyActions(id,{data,phaseActions:lots.phaseActions});
  assert.ok(active.length,`Nenhuma ação efetiva foi selecionada para ${id}`);
  for(const {action,row} of active){
    assert.ok(Number.isInteger(row),`${id} ${action} sem linha de pose`);
  }
  for(const [dir,facing,label] of [['upRight',-1,'↖'],['upRight',1,'↗'],['downRight',-1,'↙'],['downRight',1,'↘']]){
    const tracks=new Map();
    for(const {action,row} of active){
      const seq=Array.from({length:16},(_,k)=>renderer.index(id,[row,k],dir,action,{facing,step:0}));
      if(seq.some(n=>!Number.isInteger(n)))throw Error(id+' '+action);
      const key=seq.join(',');
      if(!tracks.has(key))tracks.set(key,[]);
      tracks.get(key).push(action);
    }
    for(const list of tracks.values())if(list.length>1){
      const key=list.join(' / ');
      groups.set(key,(groups.get(key)||'')+label);
    }
  }
  if(groups.size){
    activeRows.push({id,groups});
    report.push('## '+id,'');
    for(const [actions,dirs] of groups)report.push('- '+dirs+' '+actions);
    report.push('');
  }
  const inactive=classified.filter(entry=>!entry.active),aliasGroups=new Map(),matchedInactive=new Set();
  for(const [dir,facing,label] of [['upRight',-1,'↖'],['upRight',1,'↗'],['downRight',-1,'↙'],['downRight',1,'↘']]){
    const tracks=new Map();
    for(const entry of classified){
      const seq=Array.from({length:16},(_,k)=>renderer.index(id,[entry.row,k],dir,entry.action,{facing,step:0}));
      if(seq.some(n=>!Number.isInteger(n)))continue;
      const key=seq.join(',');
      if(!tracks.has(key))tracks.set(key,[]);
      tracks.get(key).push(entry);
    }
    for(const entries of tracks.values()){
      const on=entries.filter(entry=>entry.active),off=entries.filter(entry=>!entry.active);
      if(!on.length||!off.length)continue;
      const key=on.map(x=>x.action).join(' / ')+' ~= '+off.map(x=>x.action).join(' / ');
      aliasGroups.set(key,(aliasGroups.get(key)||'')+label);
      off.forEach(entry=>matchedInactive.add(entry.action));
    }
  }
  if(aliasGroups.size)aliasRows.push({id,groups:aliasGroups});
  const inactiveOnly=inactive.filter(entry=>!matchedInactive.has(entry.action));
  if(inactiveOnly.length)inactiveRows.push({id,actions:inactiveOnly});
}
report.push('## Aliases de pose ligados a ações inativas','');
report.push('O quadro coincide, mas uma das entradas é rejeitada pela seleção do controlador. Estes pares não contam como colisão entre ações selecionáveis.','');
for(const {id,groups} of aliasRows){
  report.push('- '+id+': '+[...groups].map(([actions,dirs])=>dirs+' '+actions).join('; '));
}
report.push('','## Fichas herdadas sem ação selecionável ou alias de pose','');
report.push('Estas entradas continuam no mapa de poses, mas não são ações exibíveis da criatura nesta auditoria.','');
for(const {id,actions} of inactiveRows){
  report.push('- '+id+': '+actions.map(entry=>entry.action+' ('+entry.source+')').join(', '));
}
const classifiedIds=new Set([...activeRows,...aliasRows].map(row=>row.id).filter(id=>sourceIds.includes(id)));
const noCollision=sourceIds.filter(id=>!classifiedIds.has(id));
assert.deepEqual([...new Set([...classifiedIds,...noCollision])].sort(),[...sourceIds].sort(),'Nem todo ID do inventário foi classificado');
report.push('','## IDs do inventário sem colisão ativa ou alias confirmado','');
report.push('As sequências das ações atualmente selecionáveis são distintas; não exigem poses novas por este critério.','');
for(const id of noCollision)report.push('- '+id);
report.splice(4,0,activeRows.length+' de '+ids.length+' criaturas com colisão entre ações efetivamente selecionáveis.','');
if(process.argv.includes('--strict'))assert.equal(activeRows.length,0,'Ainda há colisões entre ações efetivamente selecionáveis');
console.log(report.join('\n'));
