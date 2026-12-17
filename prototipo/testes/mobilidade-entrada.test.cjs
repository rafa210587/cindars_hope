'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../controles-campanha.js');
const {rumoEsquiva,filaAtaque}=globalThis.ControlesCampanha;
const jogador=()=>({hp:10,scene:'cave',adv:{clock:1,run:1,floor:2,right:'sword',cooldowns:{weapon:1.15}}});
test('esquiva em oito rumos ignora mira e recua sem direcional',()=>{
  const dirs=['right','downright','down','downleft','left','upleft','up','upright'];
  dirs.forEach((dir,i)=>{
    for(const look of dirs)assert.equal(rumoEsquiva(dir,look),dir);
    assert.equal(rumoEsquiva(null,dir),dirs[(i+4)%8]);
  });
});
test('ataque aceita no máximo 150 ms antes da recuperação e dispara só uma vez',()=>{
  const f=filaAtaque(),s=jogador();
  s.adv.clock=.999;assert.equal(f.pedir(s,'av:heavy'),false);
  s.adv.clock=1;assert.ok(f.pedir(s,'av:light'));assert.ok(f.pedir(s,'av:heavy'));assert.equal(f.liberar(s),false);
  s.adv.clock=1.16;assert.equal(f.liberar(s),'av:heavy');assert.equal(f.liberar(s),false);
  assert.equal(f.pedir(s,'av:light'),false);
  s.adv.cooldowns.weapon=1.30;
  assert.ok(f.pedir(s,'av:heavy'));assert.ok(f.pedir(s,'av:light'));
  s.adv.clock=1.31;assert.equal(f.liberar(s),'av:light');
});
test('cancelamento, mudança de contexto e morte descartam a intenção',()=>{
  for(const change of [(s,f)=>f.cancelar(),s=>s.adv.dead=true,s=>s.hp=0,s=>s.scene='farm',
    s=>s.adv.floor++,s=>s.adv.run++,s=>s.adv.right='bow',s=>s.adv.clock+=.3,
    s=>s.adv.cooldowns.weapon=2,s=>s.adv={...s.adv}]){
    const f=filaAtaque(),s=jogador();assert.ok(f.pedir(s,'av:heavy'));
    s.adv.clock=1.16;change(s,f);assert.equal(f.liberar(s),false);
  }
});
