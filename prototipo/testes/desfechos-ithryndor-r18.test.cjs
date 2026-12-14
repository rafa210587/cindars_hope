'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const E=require('../estado'),A=require('../aventura');require('../aldeia');require('../mochila');
const raw=fs.readFileSync('prototipo/evidencia/pos-correcoes/campanha-45-r14/antes-da-escolha.json','utf8');
function choose(branch){
  const s=E.carregar('campanha',{getItem:()=>raw});
  E.dispatch(s,'av:ending:'+branch);E.dispatch(s,'av:confirmEnding');E.dispatch(s,'av:ithryndor');
  assert.equal(s.adv.ending,branch);return s;
}
test('Proteger termina em aliança, Selar oferece duelo cerimonial e Usar desperta o dragão completo',()=>{
  const ally=choose('protect');assert.ok(ally.adv.branchDone);assert.equal(ally.scene,'town');
  for(const [branch,max] of [['seal',32],['use',1590]]){
    const s=choose(branch),a=s.adv;
    const e=A.view(s).enemies.find(e=>e.type==='boss_ithryndor');assert.equal(e.maxHp,max);assert.equal(e.hp,max);
    const floor=a.visited[a.run+'-101'];const original=floor.enemies.find(i=>i.id===e.id);original.hp--;
    E.dispatch(s,'av:ithryndor');assert.equal(floor.enemies.filter(i=>i.type===e.type).length,1);assert.equal(original.hp,max-1);
  }
});
