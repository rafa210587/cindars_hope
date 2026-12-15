'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),M=require('../mochila');
require('../aldeia');
const small='item_consumable_potion_hp_small',medium='item_consumable_potion_hp_medium';
const large='item_consumable_potion_hp_large',mana='item_consumable_potion_mp_small';
const bread='item_consumable_food_bread';
function cave(){
  const s=E.novo();
  Object.assign(s,{scene:'cave',hp:10,mana:5,hunger:10,bag:{[small]:3,[medium]:2,[large]:1,[mana]:2,[bread]:3,[M.draught]:1}});
  Object.assign(s.adv,{world:713,heading:'right'});
  s.adv.visited['1-1']={depth:1,layout:1,enemies:[],nodes:[],sites:[],terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16},formations:[]}};
  M.sync(s,true);
  s.quick=[small,medium,large,mana,bread,M.draught];
  return s;
}
function advance(s,t){
  while(t>1e-8){const dt=Math.min(t,.05);A.tick(s,dt);t-=dt;}
}
function reload(s,disk){
  assert.ok(E.salvar(s,'teste',disk));return E.carregar('teste',disk);
}
for(const [id,duration,cooldown,hp] of [[small,.2,1.7,45],[medium,.3,2.3,70],[large,.6,4,100]]){
  test(id+' · prepara sem gastar, consome uma única vez e compartilha recarga de vida',()=>{
    const s=cave(),before=s.bag[id],speed=A.speed(s);
    E.dispatch(s,'pack:use:'+s.quick.indexOf(id));
    assert.equal(M.pendingUse(s).id,id);
    assert.ok(A.speed(s)<speed&&A.speed(s)>0);
    assert.match(M.act(s,'pack:food:'+id),/Já está consumindo/);
    const spell=s.mana;A.act(s,'av:magic');assert.equal(s.mana,spell);
    advance(s,duration-.01);
    assert.equal(s.hp,10);assert.equal(s.bag[id],before);
    advance(s,.01);
    assert.equal(s.hp,hp);assert.equal(s.bag[id]||0,before-1);
    assert.equal(M.pendingUse(s),null);
    assert.equal(A.speed(s),speed);
    s.hp=1;
    for(const other of [small,medium,large]){
      const info=M.useInfo(s,other);
      assert.equal(info.cooldown,cooldown);
      assert.ok(Math.abs(info.remaining-cooldown)<1e-8);
      if(s.bag[other])assert.match(info.blocked,/Recarga/);
    }
    assert.match(M.act(s,'pack:use:0'),/Recarga/);
    assert.equal(M.useInfo(s,mana).blocked,'');
    advance(s,cooldown);
    assert.equal(M.useInfo(s,small).blocked,'');
    assert.equal(s.bag[id]||0,before-1);
  });
}
test('a esquiva válida cancela o preparo sem consumir nem ativar recarga',()=>{
  const s=cave();
  E.dispatch(s,'pack:food:'+medium);
  advance(s,.1);
  assert.match(A.act(s,'av:dodge'),/Esquiva/);
  advance(s,1);
  assert.equal(M.pendingUse(s),null);assert.equal(s.hp,10);
  assert.equal(s.bag[medium],2);assert.equal(M.useInfo(s,medium).remaining,0);
});
test('KO, mudança de cena, cura externa ou perda do item não concedem benefício',()=>{
  for(const change of [s=>s.adv.dead=true,s=>s.scene='farm',s=>s.adv.floor++,s=>s.hp=100,s=>delete s.bag[small]]){
    const s=cave();M.act(s,'pack:use:0');
    change(s);const hp=s.hp,count=s.bag[small];
    s.adv.clock++;M.tickUse(s);
    assert.equal(s.hp,hp);assert.equal(s.bag[small],count);
    assert.equal(M.pendingUse(s),null);assert.equal(M.useInfo(s,small).remaining,0);
  }
});
test('salvar não duplica o preparo, e a recarga em curso sobrevive ao carregamento',()=>{
  let raw;
  const disk={setItem:(_,v)=>raw=v,getItem:()=>raw};
  const s=cave();M.act(s,'pack:food:'+small);
  const copy=reload(s,disk);assert.equal(M.pendingUse(copy),null);
  advance(copy,1);assert.equal(copy.hp,10);assert.equal(copy.bag[small],3);
  advance(s,.5);const after=reload(s,disk);
  assert.equal(after.hp,45);assert.equal(after.bag[small],2);
  assert.match(M.act(after,'pack:use:1'),/Recarga/);
  advance(after,3);assert.equal(after.hp,45);assert.equal(after.bag[small],2);
});
test('mana, alimento e bebida de vigor têm prazos independentes e a superfície permite consumir imediatamente',()=>{
  const s=cave();
  M.act(s,'pack:use:3');advance(s,.5);
  assert.equal(s.mana,45);assert.equal(M.useInfo(s,mana).remaining,3);
  M.act(s,'pack:use:4');advance(s,1.5);
  assert.equal(s.hunger,40);assert.equal(M.useInfo(s,bread).remaining,10);
  M.act(s,'pack:use:5');advance(s,.5);
  assert.equal(M.useInfo(s,M.draught).remaining,300);
  s.scene='farm';M.act(s,'pack:use:0');
  assert.equal(s.hp,45);assert.equal(M.pendingUse(s),null);
});
