'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test');
const {campanha}=require('./safras-progressivas.cjs');

test('cenário de integração separado · prata e cristal do andar 56, revisita e montagem da lente',()=>{
  // A estufa e o ouro vêm de uma campanha comum. O acesso à mina e o grau da
  // ferramenta são condições de teste, nunca usados para calcular margem anual.
  let s;
  campanha('estufa antes da expedição',{dias:56,rota:'greenhouse',observar(state,row,reload){
    if(row.dia===56)s=reload;
  }});
  assert.ok(s.village.homesBuilt.includes('greenhouse'));
  s.scene='cave';
  Object.assign(s.adv,{floor:56,pick:4,world:20261214});
  Aventura.arrive(s);
  const floor=()=>s.adv.visited[s.adv.run+'-56'];
  const silver='item_material_silver_ore',crystal='item_material_arcane_crystal';
  const initial={gold:s.gold,energy:s.energy,hour:s.hour};
  for(const item of [silver,crystal]){
    assert.ok(!s.bag[item]);
    const node=floor().nodes.find(n=>AventuraDados.ores[n.type].item===item);
    const hits=node.remaining;
    s.x=node.x;s.y=node.y;
    for(let i=0;i<hits;i++){
      Estado.dispatch(s,'av:mine:'+node.id);
      assert.equal(node.remaining,hits-i-1);
    }
    assert.equal(s.bag[item],1);
  }
  assert.equal(initial.energy-s.energy,9);
  assert.equal(s.hour,initial.hour);
  const snapshot=structuredClone(floor().nodes);
  Estado.dispatch(s,'av:down');assert.equal(s.adv.floor,57);
  Estado.dispatch(s,'av:up');assert.equal(s.adv.floor,56);
  assert.deepEqual(floor().nodes,snapshot);
  const exit=PisoCaverna.patamar('ascent');s.x=exit.x;s.y=exit.y;
  Estado.dispatch(s,'av:surface');assert.equal(s.scene,'farm');
  const message=Estado.dispatch(s,'v:lunar:craft');
  assert.equal(initial.gold-s.gold,80,message);
  assert.ok(!s.bag[silver]&&!s.bag[crystal]);
  assert.ok(!s.village.lunar.lens);
  Estado.dispatch(s,'v:bed:sleep');
  assert.deepEqual(s.village.lunar.lens,{area:'greenhouse',room:0});
});
