const {test}=require('node:test'),assert=require('node:assert/strict');
require('../aldeia.js');require('../aventura.js');require('../mochila.js');
const E=require('../estado.js');
test('cinco campanhas isoladas preservam original, teste e alteração concorrente',()=>{
  const rows=new Map(),disk={getItem:k=>rows.get(k)??null,setItem:(k,v)=>rows.set(k,v)};
  [...E.campanhas,'teste'].forEach((mode,i)=>{
    const s=E.novo();s.day=i+1;assert.ok(E.salvar(s,mode,disk));
  });
  assert.ok(rows.has('cindars-hope.web.v1.campanha'));
  assert.equal(rows.size,6);
  assert.equal(E.salvar(E.novo(),'campanha6',disk),false);
  assert.equal(E.carregar('campanha6',disk),null);
  const previous=E.carregar('campanha3',disk);
  const other=E.carregar('campanha3',disk);other.day=10;
  assert.ok(E.salvar(other,'campanha3',disk));
  const reset=E.reiniciar('campanha3',previous);
  assert.equal(E.salvar(reset,'campanha3',disk),false);
  assert.ok(E.conflito(reset));
  assert.deepEqual([...E.campanhas,'teste'].map(id=>E.carregar(id,disk).day),[1,2,10,4,5,6]);
});
test('reinício após falta de espaço conserva a revisão do slot vazio',()=>{
  const id='campanha2',rows=new Map();
  let full=true;
  const disk={getItem:k=>rows.get(k)??null,setItem(k,v){
    if(full)throw new Error('quota');
    rows.set(k,v);
  }};
  const pending=E.reiniciar(id,null);pending.day=4;
  assert.equal(E.salvar(pending,id,disk),false);
  assert.equal(E.conflito(pending),false);
  assert.equal(rows.size,0);
  const reset=E.reiniciar(id,pending);
  full=false;
  assert.ok(E.salvar(reset,id,disk));
  assert.equal(E.carregar(id,disk).day,1);
  assert.equal(E.salvar(pending,id,disk),false);
  assert.ok(E.conflito(pending));
});
