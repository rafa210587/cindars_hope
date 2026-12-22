'use strict';
const fs=require('node:fs'),path=require('node:path'),req=id=>require(path.join(__dirname,'../..',id));
const v=req('aldeia'),a=req('aventura'),m=req('mochila'),E=req('estado'),V=req('aldeia-dados'),D=req('aventura-dados');
const csv=(name,rows)=>fs.writeFileSync(path.join(__dirname,name),'\ufeff'+rows.map(r=>r.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(';')).join('\r\n')+'\r\n');
const direction=fs.readFileSync(path.join(__dirname,'../../../docs/design/gameplay/loot_crafting_economy/ITEM_CATALOG_DIRECTION_v1.0.md'),'utf8');
const food=[['Item','Direção de design','Obtido via receita identificada','Comando Consumir','Efeito observado ao partir de zero','Diferença a resolver']];
for(const line of direction.split('\n')){
 const match=line.match(/^\| (item_consumable_food_[a-z_]+) \(\d+\) \| ([^|]+) \| ([^|]+) \| ([^|]+) \|/);
 if(!match)continue;
 const [,id,,target,source]=match,s=E.novo();s.hp=s.hunger=s.energy=s.mana=0;s.bag={[id]:1};m.sync(s);
 const gain=m.recovery(s,id),action=E.dispatch(s,'pack:food:'+id),view=Object.entries(gain).map(([k,n])=>k+' +'+n).join(', ');
 const expected=target.trim().toLowerCase(),expectHunger=Number(expected.match(/\+(\d+) fome/)?.[1]||0),expectEnergy=Number(expected.match(/\+(\d+) stamina(?:$| —)/)?.[1]||0);
 const comment=id.endsWith('vale_wine')?'Presente social; não exige consumo direto.':
   ['item_consumable_food_grilled_fish','item_consumable_food_miners_ration'].includes(id)?'Recuperação base corresponde.':
   ((gain.hunger||0)!==expectHunger?'Saciedade diverge. ':'')+(expected.includes('stamina')&&expectEnergy&&gain.energy!==expectEnergy?'Vigor diverge. ':'')+(expected.includes(',')||!m.consumable(id)?'Conferir efeito secundário prometido com a coluna de recuperação.':'');
 food.push([id,target.trim(),Object.keys(V.recipes).filter(k=>V.recipes[k].output===id).join(', '),m.consumable(id)?action:'sem ação de consumo',view||'nenhuma recuperação',comment]);
}
csv('itens-cozinha.csv',food);
const jobs=Object.entries(V.recipes).map(([id,r])=>{
 const s=E.novo(),area=v.preview(s,'recipes',id),input=Object.fromEntries(Object.keys(r.ingredients).map(k=>[k,s.bag[k]])),initial=s.bag[r.output]||0;
 const commit=E.dispatch(s,s.village.previewAction),job=s.village.jobs.find(j=>j.id===id);
 let disk='';const store={setItem(k,x){disk=x;},getItem(){return disk;}};
 E.salvar(s,'teste',store);const reload=E.carregar('teste',store);
 return {id,r,area,input,initial,commit,job,reload,delta:Object.fromEntries(Object.entries(input).map(([k,n])=>[k,n-(s.bag[k]||0)]))};
});
async function collect(){
 const wait=Math.max(...jobs.map(j=>(j.job?.ready||0)-Date.now()),0);await new Promise(ok=>setTimeout(ok,wait+120));
 const rows=[['Receita','Estação','Tier','Desbloqueio','Insumos do catálogo','Insumos debitados','Produto','Quantidade prevista','Vigor','Segundos previstos','Retorno do pedido','Coleta após carregar o save','Quantidade recebida','Resultado']];
 for(const j of jobs){const {id,r,area,initial,commit,job,reload,delta}=j,back=job?E.dispatch(reload,'v:'+area+':collect:'+job.key):'sem pedido';const qty=(reload.bag[r.output]||0)-initial;
 rows.push([id,r.station,r.tier,r.unlock,JSON.stringify(r.ingredients),JSON.stringify(delta),r.output,r.qty,r.cost,r.duration,commit,back,qty,(qty===r.qty&&Object.entries(r.ingredients).every(([k,n])=>delta[k]===n))?'PASS':'REVER']);}
 csv('itens-receitas.csv',rows);console.log('receitas',rows.length-1,'erros',rows.slice(1).filter(r=>r.at(-1)!=='PASS').map(r=>r[0]),'comidas',food.length-1);
}
collect();
