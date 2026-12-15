'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const city=require('../cidade-componentes.js'),animals=require('../animais-cidade.js');
const parts=city.catalogo.filter(p=>p.tipo==='animal');

test('cada apoio de animal na pintura tem uma espécie e uma pose animada',()=>{
  assert.equal(parts.length,7);
  const population={};
  for(const part of parts){
    const pose=animals.pose(part,0);
    population[pose.key]=(population[pose.key]||0)+1;
    const behaviors=new Set();
    for(let step=0;step<96;step++){
      const sample=animals.pose(part,step/12);
      assert.ok(Math.abs(sample.x-(part.x+part.w/2)*1536/1250)<2.01);
      assert.ok(Math.abs(sample.y-part.pe*1024/833)<1.01);
      if(pose.key!=='duck')assert.equal(sample.y,pose.y);
      behaviors.add(sample.behavior);
    }
    assert.ok(behaviors.size>=2,part.id);
  }
  assert.deepEqual(population,{duck:3,cow:2,sheep:2});
});

test('o bezerro fica à frente do curtume mas atrás do pinheiro, preservando a posição editada',()=>{
  const p=city.porId.get('animal-4'),z=animals.depth(p);
  assert.ok(z>city.porId.get('cortume').pe*1024/833);
  assert.ok(z<city.porId.get('arvore-bosque-23').pe*1024/833);
  const moved=animals.pose({...p,x:p.x+30,pe:p.pe+20},1),base=animals.pose(p,1);
  assert.ok(Math.abs(moved.x-base.x-30*1536/1250)<.001);
  assert.ok(Math.abs(moved.y-base.y-20*1024/833)<.001);
});

test('anatomia desenhada pelo rebanho se move sem recortes da cena, reação de cuidado ou mudança nos dados',()=>{
  function sample(part,clock){
    const frame=[];
    let nesting=0;
    const ctx={save(){nesting++;},restore(){nesting--;},beginPath(){},ellipse(){},fill(){},clip(){},rect(){},
      translate(x,y){frame.push([x,y]);},scale(){},fillRect(x,y,w,h){frame.push([this.fillStyle,x,y,w,h]);}};
    assert.equal(animals.draw(ctx,part,clock),true);
    assert.equal(nesting,0);
    assert.ok(frame.length>100);
    return JSON.stringify(frame);
  }
  for(const p of parts){
    const part=Object.freeze({...p});
    const samples=Array.from({length:12},(_,i)=>sample(part,i*.5));
    assert.ok(new Set(samples).size>3,p.id);
    assert.equal(samples[0],sample(part,0));
  }
});
