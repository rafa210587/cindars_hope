'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../mundo-dados.js');
const farm=require('../fazenda-visual.js'),world=require('../mundo.js');
test('o rebanho misto e as quatro galinhas mantêm espaço físico no pasto e no galinheiro',()=>{
  const habitantes=require('../habitantes-animados.js'),corpos=require('../corpos-mundo.js');
  const herd={};
  for(const id of ['cow','cow#2','sheep','sheep#2','sheep#3','chicken','chicken#2','chicken#3','chicken#4'])
    herd['animal_'+id]={fed:7,bond:3,days:4};
  const s={scene:'farm',x:270/1500,y:.656,hour:12,day:7,village:{herd,weather:'Sol',homesBuilt:['barn','coop']}};
  const crowd=corpos.criar(farm.escala),pilot={x:s.x*1536,y:s.y*1024,rx:4,ry:2};
  for(let i=0;i<180;i++){
    const propostas=farm.residents(s,habitantes.farm(s,i/10)).filter(a=>a.kind==='animal');
    const grupo=crowd.resolver(propostas,pilot,(x,y,a)=>farm.animalClear(x/1536,y/1024,a,s),.1);
    assert.equal(grupo.length,9);
    for(const a of grupo){
      assert.ok(a.rx>=(a.key==='chicken'?6:15));
      assert.ok(corpos.passagem(a,a,[pilot,...grupo.filter(b=>a!==b)]));
    }
  }
});
test('posto do rebanho deixa livres os canteiros e tem um acesso frontal contínuo',()=>{
  const p=world.places.farm.find(p=>p.area==='animals'),{x,y}=farm.posto;
  const livre=(x,y)=>world.collision('farm',x/1500,y/1000);
  assert.equal(livre(x,y-9),false);
  assert.equal(livre(675,541),true);
  assert.equal(p.x,x/1500);
  for(let py=p.y*1000;py<=610;py++)assert.ok(livre(x,py));
  assert.ok(livre(560,563),'a base antiga do posto deve ficar livre');
  for(const [px,py] of [[765,588],[396,650],[497,750]]){
    assert.ok(livre(px,py));
    const end=world.path('farm',{x:px/1500,y:py/1000},p).at(-1);
    assert.ok(end&&Math.hypot((end.x-p.x)*1536,(end.y-p.y)*1024)<10,'acesso desde '+[px,py]);
  }
});
test('a cerca externa é recortada antes do desenho e o recorte abrange a cama',()=>{
  const calls=[],ctx={save(){calls.push('inicio')},beginPath(){},rect(...r){calls.push(r)},
    clip(rule){calls.push(rule)},restore(){calls.push('fim')}};
  const atores=[{componentId:'cerca-varanda',draw(){calls.push('cerca')}}];
  const s={x:1006/1500,y:.278,scene:'farm'};
  farm.exteriores(s,atores)[0].draw(ctx);
  assert.deepEqual(calls.slice(-3),['evenodd','cerca','fim']);
  const [x,y,w,h]=calls[2],bed=farm.innerTarget('bed');
  assert.ok(x<bed.x*1536&&x+w>bed.x*1536&&y<bed.y*1024&&y+h>bed.y*1024);
  assert.equal(farm.exteriores({...s,y:.34},atores),atores);
});
test('a profundidade da bancada e do forno termina antes da primeira passada livre',()=>{
  const vm=require('node:vm'),fs=require('node:fs');
  const env={document:{currentScript:{hasAttribute:()=>true},createElement:()=>({})}};
  vm.runInNewContext(fs.readFileSync(require.resolve('../oficina-quintal.js'),'utf8'),env);
  const atores=[];
  env.OficinaQuintal.jogo.atores(atores,()=>true,0);
  for(const [x,y] of [[961,489],[1051,490]]){
    const a=atores.find(a=>Math.abs(a.x-x*1.024)<.1);
    assert.ok(world.collision('farm',x/1500,y/1000));
    assert.ok((a.depthY??a.y)<y*1.024);
  }
});
