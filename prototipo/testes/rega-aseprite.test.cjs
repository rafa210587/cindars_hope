const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
require('../personagem-quadros.js');
const actor=require('../personagem-animado.js');
test('rega mantém os pivôs e reproduz os 12 cels de cada direção no tempo da ação',()=>{
  for(const dir of ['right','left','down','up','upleft','downleft','upright','downright']){
    const facing=dir.includes('down')?'down':dir.includes('up')?'up':dir;
    const clip=QuadrosPersonagem['gesture_water/'+facing];
    assert.equal(clip.sheet,'rega');
    assert.equal(clip.frames.length,12);
    const base={dir,idleTime:0,action:'water',distance:0,walking:false};
    for(let i=0;i<12;i++){
      const age=.91*(clip.phase[i]+(clip.phase[i+1]??1))/2;
      const p=actor.pose({...base,age});
      assert.equal(p.frame,i);
      assert.equal(p.key,'gesture_water/'+facing);
      assert.equal(p.flip,dir==='upleft'||dir==='downleft');
      assert.deepEqual(clip.frames[i].slice(4),clip.frames[0].slice(4));
      assert.deepEqual([p.bend,p.turn,p.lean,p.lift],[0,0,0,0]);
    }
    assert.equal(actor.pose({...base,age:.91}).key,'idle/'+facing);
  }
});
test('a fonte Aseprite e a folha de renderização contêm os 48 cels com dimensões nativas',()=>{
  const read=ext=>fs.readFileSync(path.join(__dirname,'../arte/personagem-rega.'+ext));
  const ase=read('aseprite'),png=read('png');
  assert.equal(ase.readUInt16LE(4),0xa5e0);
  assert.deepEqual([6,8,10].map(i=>ase.readUInt16LE(i)),[48,96,96]);
  assert.deepEqual([16,20].map(i=>png.readUInt32BE(i)),[1152,384]);
});
