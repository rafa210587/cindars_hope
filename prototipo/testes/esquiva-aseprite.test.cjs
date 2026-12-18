'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const av=require('../aventura.js');
const file=name=>fs.readFileSync(path.join(__dirname,'..',name));

test('a esquiva usa a folha de 24 poses, com seis cels de 310 ms somados em cada direção',()=>{
  const png=file('arte/personagem-esquiva.png'),ase=file('arte/personagem-esquiva.aseprite');
  assert.deepEqual([16,20].map(i=>png.readUInt32BE(i)),[576,384]);
  assert.equal(ase.readUInt16LE(6),24);
  let offset=128;
  for(let dir=0;dir<4;dir++){
    let duration=0;
    for(let cell=0;cell<6;cell++){
      duration+=ase.readUInt16LE(offset+8);
      offset+=ase.readUInt32LE(offset);
    }
    assert.equal(duration,310);
  }
  class Texture{complete=true;naturalWidth=576;}
  const world={Image:Texture};
  for(const script of ['personagem-quadros.js','personagem-animado.js'])
    vm.runInNewContext(file(script).toString(),world);
  const calls=[];
  const ctx=new Proxy({drawImage:(img,x,y)=>calls.push([img.src,x,y])},{
    get:(o,k)=>o[k]??(()=>{})
  });
  const base={distance:0,walking:false,idleTime:0,action:'dodge'};
  ['right','left','down','up'].forEach((dir,row)=>{
    const phases=world.QuadrosPersonagem['gesture_sidestep/'+dir].phase;
    for(let i=0;i<6;i++){
      const age=(phases[i]+(phases[i+1]??1))*.31/2;
      const pose=world.PersonagemAnimado.pose({...base,dir,age});
      world.PersonagemAnimado.draw(ctx,{},42,42,42,pose);
      assert.deepEqual(calls.at(-1),['arte/personagem-esquiva.png',i*96,row*96]);
    }
    assert.equal(world.PersonagemAnimado.pose({...base,dir,age:.31}).action,'');
  });
});
test('a esquiva preserva o deslocamento físico e consome dezesseis de vigor',()=>{
  const s={scene:'cave',day:1,hour:8,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};
  av.init(s);
  av.view(s);s.adv.visited['1-1'].nodes=[];
  const x=s.x,y=s.y;
  assert.equal(av.act(s,'av:dodge'),'Esquiva.');
  assert.ok(Math.abs(Math.hypot((s.x-x)*caveWidth,(s.y-y)*caveHeight)-54)<1e-8);
  assert.equal(s.energy,84);
});
