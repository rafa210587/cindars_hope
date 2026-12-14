const test=require('node:test');
const assert=require('node:assert/strict');
require('../mundo-dados.js');
const {collision,path}=require('../mundo.js');
const point=(x,y)=>({x:x/1250,y:y/833});

test('caixote, cestos e barril detêm os pés nos pontos atravessados no passeio pela feira',()=>{
  for(const [x,y] of [[273,441],[278,437],[285,431],[289,428],[311,393],[314,389]]){
    assert.equal(collision('town',x/1250,y/833),false,`mercadoria em ${x},${y}`);
  }
  for(const [x,y] of [[296,426],[300,435],[317,390],[308,398]]){
    assert.equal(collision('town',x/1250,y/833),true,`calçamento em ${x},${y}`);
  }
});

test('da saída da escada ao mercado, a trajetória inteira contorna a mercadoria',()=>{
  let from=point(247,451);
  const target=point(342,336);
  const route=path('town',from,target);
  assert.deepEqual(route.at(-1),target);
  for(const to of route){
    const dx=to.x-from.x,dy=to.y-from.y;
    const steps=Math.max(1,Math.ceil(Math.hypot(dx*1250,dy*833)));
    for(let i=0;i<=steps;i++){
      assert.ok(collision('town',from.x+dx*i/steps,from.y+dy*i/steps));
    }
    from=to;
  }
});
