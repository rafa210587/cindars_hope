const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),V=require('../aldeia'),E=require('../estado');
function encontro(){
  const s=E.novo();Object.assign(s,{scene:'cave',x:.5,y:.5});
  const a=s.adv;Object.assign(a,{floor:91,run:1,clock:4,grace:0});
  const e={type:'enemy_silence_warden',id:'1-91-e1',hp:100,maxHp:100,x:s.x+50/require('../piso-caverna').width,y:s.y,next:4};
  const mine={cell:16,rows:Array(64).fill('.'.repeat(96)),encounter:{}};
  a.visited['1-91']={depth:91,enemies:[e],nodes:[],sites:[],terrain:{formations:[],mine}};
  return {s,e,mine};
}
const offer=s=>V.actions(s,'caveChest').find(row=>row.id==='v:caveChest:offering');
test('água na mochila interrompe um golpe anunciado e a oferta consome um único frasco',()=>{
  for(const id of ['item_agua_viva','item_consumable_agua_viva']){
    const {s,e}=encontro();e.pending={id:'sigil',at:s.adv.clock+.5,duration:.5,x:s.x,y:s.y};
    s.bag[id]=1;A.tick(s,.025);assert.ok(!e.pending);assert.ok(A.view(s).enemies[0].neutral);
    delete s.bag[id];assert.ok(!A.view(s).enemies[0].neutral);
    s.bag[id]=1;assert.ok(offer(s)&&!offer(s).disabled);
    V.act(s,'v:caveChest:offering');V.act(s,'v:caveChest:offering');
    assert.equal(s.bag[id]||0,0);assert.equal(s.bag.item_key_nymirian_engraving,1);
    const store={setItem(k,v){this.raw=v},getItem(){return this.raw}};
    assert.ok(E.salvar(s,'teste',store));const copy=E.carregar('teste',store);
    assert.ok(A.view(copy).enemies[0].neutral);assert.ok(!offer(copy));
  }
});
test('a oferenda exige contato com um guardião vivo, visível e presente no andar',()=>{
  for(const change of [
    ({s})=>s.scene='farm',({s})=>s.adv.floor++,({s})=>s.adv.dead=true,
    ({s})=>s.adv.festivalMatch={},({e})=>e.hp=0,({e})=>e.sealed=true,
    ({e})=>e.x+=40/require('../piso-caverna').width,({mine})=>mine.rows[32]='.'.repeat(49)+'#'+'.'.repeat(46)
  ]){
    const ctx=encontro(),{s}=ctx;s.bag.item_agua_viva=1;change(ctx);
    assert.ok(!offer(s));V.act(s,'v:caveChest:offering');
    assert.equal(s.bag.item_agua_viva,1);assert.ok(!s.village.flags.warden_peaceful_forever);
  }
});
