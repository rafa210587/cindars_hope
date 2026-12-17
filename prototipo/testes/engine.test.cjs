const test = require('node:test');
const assert = require('node:assert/strict');
const {buscar} = require('../engine/grade');
const {criar} = require('../engine/jogo');
const modelos = require('../engine/modelos');

test('cantos', () => {
  const grade = [2,2,[1,0,0,1],0,3,[[1,1]]];
  assert.equal(buscar(...grade,false).prev[3],-1);
  assert.equal(buscar(...grade,true).prev[3],0);
  assert.equal(buscar(...grade,true,()=>false).prev[3],-1);
});
test('modelos', () => {
  for(const p of modelos) {
    const antes = JSON.stringify(p);
    const s = criar(p);
    assert.equal(s.passo(-1),false);
    assert.equal(s.passo(s.pos+2),false);
    for (let i=0;i<81 && !s.venceu;i++) {
      if (s.tile(i) !== '*') continue;
      for (const passo of s.rota(i)) {
        assert.ok(s.passo(passo));
        if (s.venceu) break;
      }
      assert.equal(s.tile(s.pos),'.');
    }
    assert.equal(s.pontos,p.meta);
    assert.ok(s.venceu);
    assert.equal(criar(p).pontos,0);
    assert.equal(JSON.stringify(p),antes);
  }
});
test('inválidos', () => {
  const p = modelos[0];
  for (const alteracao of [{versao:2},{meta:0},{meta:1.2},{tema:'x'},{mapa:[]},
    {mapa:['@........',...p.mapa.slice(1)]},{mapa:['@T*******','TTTTTTTTT',...Array(7).fill('.........')]}])
    assert.throws(()=>criar({...p,...alteracao}));
});
test('sem obstáculos e sem coleta repetida',()=>{
  const s=criar({...modelos[0],meta:2,mapa:['@*......*',...Array(8).fill('.........')]});
  for (const i of [1,0,1]) assert.ok(s.passo(i));
  assert.equal(s.pontos,1);
  assert.equal(s.rota(8).length,7);
});
