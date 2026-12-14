const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../mundo-dados');
const mundo=require('../mundo');
const avenidas=require('../avenidas-cidade');
const corpos=require('../corpos-mundo');
const feet=(x,y)=>({x:x*avenidas.width/1250,y:y*avenidas.height/833});
test('três adultos percorrem faixas paralelas da escadaria norte e da avenida residencial',()=>{
  for(const [top,bottom,lanes] of [[120,230,[615,629,644]],[524,546,[632,642,652]],[628,647,[616,628,639]]]){
    for(let y=top;y<=bottom;y++){
      const trio=lanes.map(x=>feet(x,y));
      for(const [i,person] of trio.entries()){
        assert.ok(mundo.collision('town',person.x/avenidas.width,person.y/avenidas.height),'piso em '+lanes[i]+','+y);
        assert.ok(corpos.passagem(person,person,trio.filter((_,j)=>i!==j)));
      }
    }
  }
});
test('os canteiros originais da avenida norte bloqueiam os pés e deixam o centro livre',()=>{
  for(const y of [220,244]){
    for(const x of [596,660])assert.equal(mundo.collision('town',x/1250,y/833),false);
    assert.ok(mundo.collision('town',630/1250,y/833));
  }
});

test('cidade ampliada preserva o tamanho físico dos pés e separa os mecanismos de suas fachadas',()=>{
  const scene=require('../cidade-componentes');
  assert.deepEqual([avenidas.width,avenidas.height],[2688,1792]);
  const sim=corpos.criar(avenidas.scale),at=(x)=>({x:x/avenidas.scale,y:0});
  const [npc]=sim.resolver([{...at(60),kind:'npc',key:'ensaio'}],at(0),()=>true,1/60);
  assert.ok(sim.passagem(at(0),at(43),[npc]));
  assert.equal(sim.passagem(at(0),at(45),[npc]),false);
  for(const [x,y,id,parent] of [[871,124,'relogio-camara','predio-camara'],[302,577,'roda-peixaria','predio-peixaria'],[400,196,'porta-Temple','predio-templo']]){
    const piece=scene.at(x,y);
    assert.equal(piece.id,id);assert.equal(piece.pai,parent);
    assert.ok(!scene.atores(null,()=>true,{ocultos:new Set([parent])}).some(a=>a.componentId===id));
  }
});
