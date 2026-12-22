'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {slots}=require('../../piloto-catalogo');
const out='prototipo/evidencia/dupla/';
const {rows}=JSON.parse(fs.readFileSync('Library/EstilosGurd/dupla-guarda/catalogo-golpes.json'));
const dirs=['right','upright','up','upleft','left','downleft','down','downright'];
const types=new Set(['sword','great','dagger','spear','mace','flail','staff','wand']);
const expected=new Set(),pair=new Set();
for(const [id,weapon] of Object.entries(slots.weapons)){
  if(!types.has(weapon.family))continue;
  for(const actor of ['hero','gurd'])for(const dir of dirs){
    pair.add([actor,id,dir].join('/'));
    for(const action of ['light','heavy'])expected.add([actor,id,dir,action].join('/'));
  }
}
const csv=['ator,arma,direcao,ataque,quadros,sobreposicaoProjetada,rostoCoberto,erroDePega'];
let poses=0;
for(const r of rows){
 const key=[r.actor,r.id,r.dir,r.action];
 assert(expected.delete(key.join('/')),key.join('/'));
 assert.equal(r.frames,r.action==='light'?24:44);
 assert(r.arm<.001&&r.gap<.001&&r.empty===0&&r.visible===0,JSON.stringify(r));
 if(r.id.startsWith('weapon_sword_'))assert.equal(r.touch,0,key.join('/'));
 poses+=r.frames;
 csv.push([...key,r.frames,r.touch,r.visible,r.gap.toFixed(5)].join(','));
}
assert.equal(expected.size,0);
for(const line of fs.readFileSync(out+'tempos.csv','utf8').trim().split(/\r?\n/).slice(1)){
 const [actor,id,family,dir,light,heavy,short,long]=line.split(',');
 if(!types.has(family))continue;
 const key=[actor,id,dir].join('/');
 assert(pair.delete(key)&&+heavy>+light&&+light>0&&+long>+short&&+short>0,key);
}
assert.equal(pair.size,0);
fs.writeFileSync(out+'golpes.csv',csv.join('\n')+'\n');
console.log(poses,'poses',rows.length/2,'pares em oito rumos');
