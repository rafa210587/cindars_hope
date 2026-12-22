const fs=require('node:fs'),assert=require('node:assert/strict');
const {meta,rows}=JSON.parse(fs.readFileSync('Library/EstilosGurd/dupla-guarda/catalogo-todos.json'));
const dirs=['right','downright','down','downleft','left','upleft','up','upright'];
const unique=new Set(),summary={};
for(const r of rows){
  const key=[r.actor,r.kind,r.id,r.action,r.dir].join('/');
  assert(!unique.has(key)&&dirs.includes(r.dir),key);unique.add(key);
  assert(r.frames>0&&r.arm<.001&&r.gap<.001&&r.visible===0&&r.empty===0,key);
  const s=summary[r.actor+' '+r.kind]??={ids:new Set(),frames:0,touch:0,core:0,shield:0,visible:0};
  s.ids.add(r.id);
  for(const k of ['frames','touch','core','shield','visible'])s[k]+=r[k];
}
assert.equal(rows.length,meta.list.length*8);
for(const [k,s] of Object.entries(summary)){
  const [actor,kind]=k.split(' ');
  s.ids=s.ids.size;
  assert.equal(s.ids,{arma:41,armadura:18,escudo:4,habilidade:actor==='hero'?142:12}[kind],k);
}
assert.equal(Object.keys(summary).length,8);
console.table(summary);
const header=['actor','kind','id','action','dir','frames','touch','core','shield','visible','max','peak','gap','arm','empty'];
fs.writeFileSync('prototipo/evidencia/dupla/auditoria.csv',[header.join(','),...rows.map(r=>header.map(k=>r[k]).join(','))].join('\n')+'\n');
