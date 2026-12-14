'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const A=require('../aventura.js'),D=require('../aventura-dados.js');
require('../aldeia-dados.js');
const M=require('../mochila.js'),E=require('../estado.js');
const blade='item_weapon_sword_steel',bow='item_weapon_bow_basic',shield='item_shield_buckler';
function game(bag){
  const s=E.novo();s.bag={...bag};M.sync(s);return s;
}
const use=(s,cmd)=>E.dispatch(s,'av:'+cmd);
const qty=(s,id)=>s.pack.reduce((count,slot)=>count+(slot?.id===id?slot.n:0),0);
test('save anterior preserva a adaga do arsenal e devolve o escudo incompatível uma única vez',()=>{
  for(const id of ['weapon_dagger_steel','weapon_sword_blackstone','weapon_axe_steel','weapon_sword_iron']){
    const s=game({item_weapon_sword_steel:40}),a=s.adv;
    a.right=id;a.durability[id]=66;
    if(id==='weapon_sword_iron'){a.left='weapon_dagger_copper';a.durability[a.left]=33;}
    else a.worn={shield};
    const map=new Map(),storage={setItem:(k,v)=>map.set(k,v),getItem:k=>map.get(k)};
    E.salvar(s,'teste',storage);
    const loaded=E.carregar('teste',storage);
    assert.equal(loaded.adv.left,null);
    assert.equal(loaded.adv.right,id);assert.equal(loaded.adv.durability[id],66);
    if(a.left)assert.equal(loaded.adv.durability.weapon_dagger_copper,33);
    else{
      assert.equal(loaded.adv.worn.shield,undefined);
      assert.equal(loaded.deliveries[shield],1);
      E.salvar(loaded,'teste',storage);
      const again=E.carregar('teste',storage);
      assert.equal(again.deliveries[shield],1);
      assert.equal(qty(again,'item_weapon_sword_steel'),40);
    }
  }
});
test('a arma escolhida consome o seu espaço e conserva os exemplares entre as duas mãos e o arsenal',()=>{
  const s=game({[blade]:2,[bow]:1});
  const slots=s.pack.flatMap((slot,i)=>slot?.id===blade?[i]:[]);
  assert.equal(slots.length,2);
  E.dispatch(s,'pack:select:'+slots[0]);
  assert.ok(A.itemActions(s,blade).some(r=>r.id==='av:equipLeft:'+blade&&!r.disabled));
  use(s,'equipLeft:'+blade);
  assert.equal(s.adv.left,D.items[blade].weapon);
  assert.equal(s.pack[slots[0]],null);assert.equal(s.pack[slots[1]].id,blade);
  use(s,'equipRight:'+bow);assert.equal(s.adv.right,D.items[bow].weapon);
  assert.equal(s.adv.left,null);assert.equal(qty(s,bow),0);assert.equal(qty(s,blade),1);
  assert.match(use(s,'equipLeft:'+blade),/duas mãos/);
  assert.match(use(s,'equipLeft:'+bow),/indisponível/);assert.equal(qty(s,blade),1);
  use(s,'equipMode');use(s,'right:'+D.items[blade].weapon);
  assert.equal(s.adv.right,D.items[blade].weapon);
  assert.match(use(s,'equipLeft:'+blade),/na principal/);
});
test('escudo libera a mão de apoio e volta à mochila ao trocar a arma',()=>{
  const s=game({[blade]:1,[shield]:1,[bow]:1});
  use(s,'equipLeft:'+blade);use(s,'wear:'+shield);
  assert.equal(s.adv.left,null);assert.equal(s.adv.worn.shield,shield);assert.equal(qty(s,shield),0);
  use(s,'equipMode');use(s,'left:'+D.items[blade].weapon);
  assert.equal(s.adv.worn.shield,undefined);assert.equal(qty(s,shield),1);
  use(s,'wear:'+shield);use(s,'equipRight:'+bow);
  assert.equal(s.adv.worn.shield,undefined);assert.equal(qty(s,shield),1);
  assert.match(use(s,'wear:'+shield),/duas mãos/);
});
test('mochila cheia desfaz a troca de arma se não houver onde guardar o escudo',()=>{
  const s=game({[shield]:1});
  use(s,'wear:'+shield);use(s,'equipMode');
  for(let i=0;i<40;i++)s.bag['carga'+i]=1;
  M.sync(s);const before=structuredClone(s);
  assert.match(use(s,'right:weapon_staff_apprentice'),/Mochila cheia/);
  assert.deepEqual(s,before);
});
test('dois anéis trocam separadamente e repetição sem estoque conserva o inventário',()=>{
  const one='item_acc_ring_emberward',two='item_acc_ring_swiftcurrent';
  const s=game({[one]:1,[two]:1});use(s,'wear:'+one);use(s,'wear2:'+two);
  assert.deepEqual(s.adv.worn,{ring:one,ring2:two});
  assert.match(use(s,'wear2:'+one),/indisponível/);
  use(s,'equipMode');use(s,'takeOff:ring2');assert.equal(qty(s,two),1);
  use(s,'wear:'+two);assert.equal(s.adv.worn.ring,two);
  assert.equal(qty(s,one),1);assert.equal(qty(s,two),0);
});
test('varinha concede magia enquanto equipada, sem consumir a arma como pergaminho',()=>{
  const wand='item_weapon_wand_fire',spell='spell_fireball',s=game({[wand]:1});
  assert.match(use(s,'read:'+wand),/indisponível/);assert.equal(qty(s,wand),1);
  use(s,'equipLeft:'+wand);use(s,'spell:'+spell);assert.equal(s.adv.spell,spell);
  assert.equal(s.adv.grimoire.includes(spell),false);use(s,'equipMode');use(s,'unhand');
  assert.equal(s.adv.spell,s.adv.grimoire[0]);assert.match(use(s,'spell:'+spell),/indisponível/);
});
test('a troca de foco e o carregamento de uma magia antiga restauram uma magia disponível',()=>{
  const s=game({wand_spark:1});s.adv.grimoire=['spell_minor_heal'];
  s.adv.spell='spell_minor_heal';use(s,'wear:wand_spark');use(s,'spell:arcane_projectile');
  assert.equal(s.adv.spell,'arcane_projectile');use(s,'equipMode');use(s,'takeOff:focus');
  assert.equal(s.adv.spell,'spell_minor_heal');s.adv.spell='arcane_projectile';
  const map=new Map(),storage={setItem:(k,v)=>map.set(k,v),getItem:k=>map.get(k)};
  E.salvar(s,'teste',storage);assert.equal(E.carregar('teste',storage).adv.spell,'spell_minor_heal');
});
