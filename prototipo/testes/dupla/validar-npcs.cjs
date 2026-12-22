'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {slots}=require('../../piloto-catalogo'),grim=require('../../grimorio');
const {items}=require('../../aventura-dados');
const estilo=process.argv.includes('--estilo');
const {meta,rows}=JSON.parse(fs.readFileSync('Library/EstilosGurd/dupla-guarda/catalogo-'+(estilo?'estilo':'npcs')+'.json'));
// Revalidar somente os kits alterados sobre a execução completa da mesma revisão.
if(process.argv.includes('--kits')){
 const patch=JSON.parse(fs.readFileSync('Library/EstilosGurd/dupla-guarda/catalogo-'+(estilo?'estilo-kits':'kits')+'.json'));
 assert.deepEqual(patch.meta,meta);
 const key=r=>[r.actor,r.kind,r.id,r.action,r.dir].join('/');
 const index=new Map(rows.map((r,i)=>[key(r),i]));
 assert(patch.rows.length>0);
 for(const r of patch.rows){
   const i=index.get(key(r));assert(i!==undefined&&rows[i].frames===r.frames);
   rows[i]=r;index.delete(key(r));
 }
 console.log('Quadros reavaliados',patch.rows.reduce((n,r)=>n+r.frames,0));
}
const dirs=['right','downright','down','downleft','left','upleft','up','upright'];
const expected=new Set(),summary={};
// A matriz esperada vem dos dados locais, independente dos casos retornados pelo navegador.
for(const actor of ['npc_sael','npc_brumdar']){
  function expect(kind,id,actions){
    for(const action of actions)for(const dir of dirs)expected.add([actor,kind,id,action,dir].join('/'));
  }
  for(const [id,model] of Object.entries(slots.weapons)){
    const attacks=['bow','crossbow'].includes(model.family)?['aim','shot']:['light','heavy','guard'];
    expect('arma',id,['idle','walk','draw',...attacks,'store']);
  }
  expect('arma','weapon_tool_shovel',['shovel']);
  for(const id of Object.keys(slots.armor))expect('armadura',id,['idle','walk','light']);
  for(const id of Object.keys(items))if(id.startsWith('item_shield_')&&!id.includes('_living_forge_'))
    expect('escudo',id,['walk','guard','light','heavy']);
  for(const id of grim.kits.get(actor).ids)if(grim.catalog[id].fx)expect('habilidade',id,[id]);
}
assert.equal(meta.list.length*8,expected.size);
for(const r of rows){
  const key=[r.actor,r.kind,r.id,r.action,r.dir].join('/');
  assert(expected.delete(key),'Caso repetido ou inesperado '+key);
  assert(Number.isInteger(r.frames)&&r.frames>0&&r.arm<.001&&r.gap<.001&&r.visible===0&&r.empty===0,
    key+' '+JSON.stringify(r));
  const s=summary[r.actor+' '+r.kind]??={ids:new Set(),frames:0,touch:0,core:0,shield:0,visible:0};
  s.ids.add(r.id);
  for(const k of ['frames','touch','core','shield','visible'])s[k]+=r[k];
}
assert.equal(expected.size,0,'Faltam '+[...expected].slice(0,5).join(', '));
for(const s of Object.values(summary))s.ids=s.ids.size;
console.table(summary);
const header=['actor','kind','id','action','dir','frames','touch','core','shield','visible','max','peak','gap','arm','empty'];
fs.writeFileSync('prototipo/evidencia/dupla/'+(estilo?'estilo':'npcs')+'.csv',[header.join(','),...rows.map(r=>header.map(k=>r[k]).join(','))].join('\n')+'\n');
