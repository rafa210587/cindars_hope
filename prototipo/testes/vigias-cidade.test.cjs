const {test}=require('node:test');
const assert=require('node:assert/strict');
const A=require('../aldeia.js');
require('../mundo-dados.js');
const M=require('../mundo.js'),V=require('../vigias-cidade.js');
const pos=(x,y)=>({x:x/1250,y:y/833});
test('vigias, fenda e balcão têm aproximação desde o portão da fazenda',()=>{
  for(const p of V.pontos){
    assert.ok(M.collision('town',p.x,p.y),p.area);
    const end=M.path('town',pos(631,733),p).at(-1);
    assert.ok(end&&Math.hypot(end.x-p.x,end.y-p.y)<1e-6,p.area);
  }
});
test('a malha impede entrar nas três interdições e indica recuo seguro',()=>{
  for(const [x,y,i] of [[630,55,0],[631,68,0],[75,198,1],[98,204,1],[45,426,2],[22,434,2]]){
    assert.equal(M.collision('town',x/1250,y/833),false);
    assert.equal(V.bloqueio(x,y),V.pontos[i]);
    assert.ok(M.path('town',V.pontos[i],pos(x,y)).every(p=>!V.bloqueio(p.x*1250,p.y*833)));
  }
});
test('Nyx respeita o turno, o ciclo lunar e a descoberta do segredo de Maelor',()=>{
  const s={scene:'town',day:21,hour:19,gold:100,bag:{},hp:100,mana:100,energy:100,x:.5,y:.6,xp:0,level:1};
  A.init(s);s.village.shop='shop_yael';
  for(const [day,hour,secret,expected] of [[21,19.99,true,'fechada'],[21,20,false,'aberta'],[20,23,true,'aberta'],[21,1,true,'lunar'],[21,2,true,'fechada'],[21,23,true,'lunar']]){
    s.hour=hour;s.day=day;s.village.flags.nyx=secret;
    assert.equal(A.bancaNyx(s),expected);
    const gold=s.gold;
    A.act(s,'v:market:lunar:item_seed_shadowroot');
    assert.equal(s.gold,gold-(expected==='lunar'?25:0));
  }
  assert.equal(s.bag.item_seed_shadowroot,2);
});
