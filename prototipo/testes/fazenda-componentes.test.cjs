const test=require('node:test');
const assert=require('node:assert/strict');
require('../mundo-dados.js');
const world=require('../mundo.js'),db=require('../fazenda-componentes.js');
const point=(x,y)=>({x:x/1500,y:y/1000});
const livre=(x,y)=>world.collision('farm',x/1500,y/1000);
function trajeto(a,b){
  const origem=point(...a),destino=point(...b),rota=world.path('farm',origem,destino);
  assert.deepEqual(rota.at(-1),destino);
  let anterior=origem;
  for(const p of rota){
    const n=Math.max(1,Math.ceil(Math.hypot((p.x-anterior.x)*1500,(p.y-anterior.y)*1000)*2));
    for(let i=1;i<=n;i++)assert.ok(world.collision('farm',anterior.x+(p.x-anterior.x)*i/n,anterior.y+(p.y-anterior.y)*i/n));
    anterior=p;
  }
}
test('porteira contorna a base do barril, e o vão entre as ripas dá acesso ao pomar',()=>{
  trajeto([500,590],[390,651]);trajeto([390,651],[500,590]);
  trajeto([586,373],[516,426]);trajeto([516,450],[586,373]);
  for(const [x,y] of [[419,648],[552,420],[551,355],[516,439]])assert.equal(livre(x,y),false);
});
test('retirar uma macieira deixa só o chão, e mudar sua posição transfere a base e oclusão',()=>{
  const p=db.porId.get('macieira-nordeste'),vizinha=db.porId.get('macieira-noroeste');
  const inicio={x:p.x,y:p.y},outra={...vizinha},pe=p.pe;
  try{
    db.editar(p.id,{...inicio,removida:true});
    assert.ok(livre(516,439));assert.equal(livre(451,440),false);
    db.editar(p.id,{x:inicio.x+12,y:inicio.y+20});
    assert.ok(livre(516,439));assert.equal(livre(528,459),false);
    assert.equal(p.pe,pe+20);assert.deepEqual(vizinha,outra);
  }finally{db.editar(p.id,null);}
  assert.equal(livre(516,439),false);
});
