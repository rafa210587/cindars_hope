'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../personagem-quadros');
const player=require('../personagem-animado'),tools=require('../gestos-rurais');
test('barra rural, carga e mineração escolhem uma pose do corpo',()=>{
  for(const [action,items] of Object.entries({hoe:['hoe','shovel','harvest','fence'],water:['water'],axe:['axe'],sow:['sapling','seed','fert','grass']})){
    for(const item of items)assert.equal(player.activity('v:land:'+item+':640:336:'),action);
  }
  for(const tool of ['hoe','water'])assert.equal(player.activity('v:stroke:'+tool+':640:336:down:1:'),tool);
  for(const id of ['v:outcrop:west','av:mine:rock','av:smash:stone'])assert.equal(player.activity(id),'pick');
});
test('a profundidade da mão não altera a escala ou a rotação da ferramenta nas oito direções',()=>{
  const pixels=[];
  const ctx={fillRect(...r){pixels.push(r)}};
  for(const tool of ['shovel','hoe','harvest','fence','water','seed','fert','grass']){
    for(let i=0;i<8;i++)for(const pitch of [1.44,-.54,.42]){
      const draw=z=>{
        pixels.length=0;
        const tip=tools.held(ctx,{tool,pitch,pulse:.8,tier:i%5},[0,0,z],Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4));
        assert.ok(pixels.length>0);
        assert.ok(Math.hypot(...tip)<=21);
        for(const [x,y,w,h] of pixels)assert.ok(Math.hypot(x,y)<32&&w>0&&h>0,tool);
        return JSON.stringify(pixels);
      };
      assert.equal(draw(-18),draw(24));
    }
  }
});
