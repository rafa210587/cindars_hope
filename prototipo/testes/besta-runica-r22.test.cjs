'use strict';
const {height:caveHeight}=require('../piso-caverna');
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{prepare}=require('./duelos-r22.cjs');
const E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna');
require('../aldeia');require('../mochila');
const raw=fs.readFileSync(path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r21/partida-final.json'),'utf8');
const setup=mode=>prepare(raw,64,'enemy_runic_warbeast',1,mode,E,A,P);
function advance(s,seconds){for(let i=0;i<Math.ceil(seconds/.025);i++)A.tick(s,.025);}
function begin(mode){const q=setup(mode);advance(q.s,.575);assert.equal(q.e.pending?.id,'action_runic_warbeast_special');return q;}
test('besta rúnica anuncia um corredor fixo: sair para o lado evita os chifres; ficar custa um único impacto',()=>{
  for(const sidestep of [true,false]){
    const {s,e,key}=begin(),before=s.hp,aim={...e.pending};
    assert.equal(aim.chargeWidth,24);assert.equal(aim.duration,.9);
    if(sidestep)P.move(s,s.x,s.y+(key==='w'?-65:65)/caveHeight,s.adv.visited[s.adv.run+'-64'].nodes,[e]);
    advance(s,aim.at-s.adv.clock+.05);
    assert.equal(e.pending,null);assert.equal(e.uses,2);
    if(sidestep)assert.equal(s.hp,before);else assert.ok(before-s.hp>20);
  }
});
test('relâmpago interrompe a investida e libera a recuperação; preparação de save legado termina no padrão já iniciado',()=>{
  const {s,e}=begin('raio');A.act(s,'av:slot:0');advance(s,.4);
  assert.equal(e.pending,null);assert.ok(e.coreExposed>s.adv.clock);assert.ok(e.chargeReady>e.coreExposed);
  const old=begin();delete old.e.pending.chargeWidth;
  advance(old.s,old.e.pending.at-old.s.adv.clock+.025);
  assert.equal(old.e.pending?.follow,true);assert.equal(old.e.pending.remaining,2);
});
