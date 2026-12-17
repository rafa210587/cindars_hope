'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../mundo-dados');
const farm=require('../fazenda-visual'),planta=require('../planta-cabana'),world=require('../mundo'),aldeia=require('../aldeia');
const home=farm.entries.farmhouse;
function start(fase){
  const s={scene:'farm',x:home.x,y:home.y,hour:9,day:1,energy:100,bag:{},gold:100};
  aldeia.init(s);s.village.homesBuilt=['expansion','kitchen','pantry'].slice(0,fase);
  return s;
}
for(const [fase,[w,h]] of [[6,5],[9,7],[13,8],[13,11]].entries()){
  test('Moradia '+w+' × '+h+' mantém a soleira, cama e postos alcançáveis',()=>{
    const s=start(fase),q=planta.grade(s);
    assert.deepEqual([q.w,q.h],[w,h]);
    assert.equal(q.x+q.door[0]*16+8,1006);
    assert.equal(q.y+q.h*16,302);
    assert.ok(q.x+q.w*16<1120,'limite da estufa');
    assert.equal(farm.room(s),null);
    assert.equal(world.collision(world.farmNav(s),home.x,.285),false);
    farm.openHouse(s,true);
    const nav=world.farmNav(s);
    assert.ok(world.collision(nav,home.x,.285));
    assert.equal(world.collision(nav,(q.x+23)/1500,(q.y+21)/1000),false);
    for(const [c,r] of q.targets){
      const p={x:(q.x+c*16+8)/1500,y:(q.y+r*16+8)/1000};
      assert.equal(farm.room({...s,...p}),'farmhouse');
      assert.ok(world.collision(nav,p.x,p.y),'solo em '+[c,r]);
      for(const [a,b] of [[home,p],[p,home]]){
        const end=world.path(nav,a,b).at(-1);
        assert.ok(end&&Math.hypot((end.x-b.x)*1500,(end.y-b.y)*1000)<6,'acesso a '+[c,r]);
      }
    }
    assert.ok(farm.innerTarget('bed',s));
    assert.equal(!!farm.innerTarget('oldStove',s),fase<2);
    assert.equal(!!farm.innerTarget('kitchen',s),fase>=2);
    assert.equal(!!farm.innerTarget('pantry',s),fase===3);
    assert.equal(farm.innerTarget('chest',s),undefined);
    assert.equal(farm.innerTarget('farmLetter',s),undefined);
  });
}
test('O legado preserva os pontos de acesso antigos',()=>{
  const s=start(0);s.village.cabana.legacy=true;
  assert.equal(planta.grade(s),null);
  for(const id of ['bed','farmLetter','chest'])assert.deepEqual(farm.innerTarget(id,s),farm.innerTarget(id));
});
test('A cabana não herda obstáculos invisíveis da mansão e a porta fechada veda a soleira',()=>{
  const s=start(0),nav=world.farmNav(s);
  for(const x of [935,1070])assert.ok(world.collision(nav,x/1500,.275));
  for(const y of [299,300,301])assert.equal(world.collision(nav,home.x,y/1000),false);
  assert.ok(world.collision(nav,home.x,.306));
});

test('reabrir a casa durante o fechamento mantém a espera da passagem',t=>{
  const s=start(0);let now=0;
  t.mock.method(performance,'now',()=>now);
  farm.openHouse(s,true);s.y=.285;farm.watchDoor(s);
  s.y=.324;farm.watchDoor(s);assert.ok(!farm.isOpen(s));
  now=170;farm.openHouse(s);now+=419;assert.ok(!farm.isOpen(s));
  now++;assert.ok(farm.isOpen(s));
});
