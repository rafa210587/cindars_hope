'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),V=require('../aldeia'),A=require('../aventura'),R=require('../afloramentos'),bag=require('../mochila');
require('../mundo-dados');require('../fazenda-visual');
const M=require('../mundo');
const hit=(s,id)=>E.dispatch(s,'v:outcrop:'+id),stone='item_material_stone',copper='item_material_copper_ore';
let raw;const store={getItem:()=>raw,setItem:(_,val)=>{raw=val;}};
function reload(s){
  assert.ok(E.salvar(s,'teste',store));const copy=E.carregar('teste',store);assert.ok(copy);return copy;
}
function walk(s,id){
  const p=R.spots(s).find(p=>p.outcrop.id===id),nav=M.farmNav(s);
  assert.ok(M.collision(nav,p.x,p.y));
  const q=M.path(nav,s,p).at(-1);
  assert.ok(q&&Math.hypot(q.x-p.x,q.y-p.y)<.001);
  s.x=q.x;s.y=q.y;
}
test('colher por sete dias, recarregar cada golpe e revisitar preserva o relógio de cada rocha',()=>{
  let s=reload(E.novo());assert.equal(s.village.outcrops,undefined);
  for(let day=1;day<=7;day++){
    for(const {id} of R.list(s)){
      const cycle=id==='copper'?3:2;
      walk(s,id);
      const e=s.energy;
      if((day-1)%cycle===0){
        assert.equal(R.read(s,id).hits,0);
        hit(s,id);s=reload(s);assert.equal(R.read(s,id).hits,1);
        hit(s,id);s=reload(s);assert.equal(R.read(s,id).ready,day+cycle);
        assert.equal(e-s.energy,id==='copper'?2:4);
      }
      const after=s.energy;
      assert.match(hit(s,id),/esgotado/);assert.equal(s.energy,after);
    }
    A.land(s,'town');A.land(s,'farm');s=reload(s);
    assert.equal(s.bag[copper],Math.ceil(day/3));assert.equal(s.bag[stone],4*Math.ceil(day/2));
    E.dispatch(s,'v:bed:sleep');
  }
});
test('o comando do bosque consome o resto da mesma rocha, sem duplicar produção',()=>{
  const s=E.novo();walk(s,'east');hit(s,'east');
  assert.match(E.dispatch(s,'v:forest:stone'),/2 pedras/);
  assert.equal(s.energy,96);assert.equal(R.read(s,'east').hits,2);assert.equal(s.bag[stone],2);
  assert.match(hit(s,'east'),/esgotado/);
  E.dispatch(s,'v:forest:stone');assert.equal(s.bag[stone],4);
  assert.match(V.actions(s,'forest').find(r=>r.id==='v:forest:stone').disabled,/dia 3/);
  E.dispatch(s,'v:forest:stone');assert.equal(s.bag[stone],4);
});
test('alvo remoto, pouco vigor, bolsa cheia e dados inválidos não geram minério',()=>{
  const s=E.novo();
  assert.match(hit(s,'copper'),/Aproxime/);walk(s,'copper');
  s.energy=0;assert.match(hit(s,'copper'),/Vigor/);
  s.energy=10;hit(s,'copper');
  s.bag={item_seed_wheat:40*bag.stackLimit('item_seed_wheat')};bag.sync(s);
  assert.match(hit(s,'copper'),/mochila/i);assert.equal(s.energy,9);
  assert.equal(R.read(s,'copper').hits,1);assert.equal(s.bag[copper],undefined);
  for(const v of [{west:-1},{east:.2},{unknown:0},[]])assert.equal(R.valid(v),false);
});
