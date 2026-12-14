'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const root='prototipo/evidencia/pos-correcoes/campanha-45-r14/',part=JSON.parse(fs.readFileSync(root+'segmentos.json')).segment;
const rows=fs.readFileSync(root+part+'/eventos.jsonl','utf8').trim().split(/\r?\n/).map(JSON.parse);
const catalog=require('../aldeia-dados');require('../aldeia');
const ids={'Pedra negra estabilizada':'item_material_stabilized_blackstone','Uva Brigandini':'item_crop_brigandini_grape','Vinho do vale':'item_consumable_food_vale_wine'};
const report=[];
for(const day of [637,638,639]){
  const items={};for(const e of rows.filter(x=>x.action==='Ação do vinhedo'&&x.day===day&&x.op.startsWith('Despachar · '))){
    const name=e.op.slice('Despachar · '.length),id=ids[name];assert.ok(id,name);
    const item=items[id]||={name,n:0,price:catalog.items[id].value};item.n++;
  }
  const snapshot=rows.find(x=>x.action==='vineyard'&&x.day===day+1);
  const total=Object.values(items).reduce((sum,it)=>sum+it.n*it.price,0);
  assert.equal(snapshot.receipt,total);report.push({depositedOn:day,receivedOn:snapshot.day,receipt:total,items});
}
fs.writeFileSync(root+'composicao-remessas.json',JSON.stringify(report,null,2)+'\n');
