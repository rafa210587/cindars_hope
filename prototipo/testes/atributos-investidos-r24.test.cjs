'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const E=require('../estado'),A=require('../aventura'),data=require('../aventura-dados');
const stats=s=>Object.fromEntries(A.stats(s).map(x=>[x.id,x.value]));
const choose=(s,id)=>E.dispatch(s,'av:attribute:'+id);
const points=s=>A.actions(s,'character').find(x=>x.id==='av:attribute:strength');
test('um nível libera exatamente um ponto, inclusive depois de recuperar um save anterior ao sistema',()=>{
  const s=E.novo();s.level=4;assert.match(points(s).detail,/3 pontos/);
  assert.equal(s.adv.attributes,undefined);choose(s,'intelligence');choose(s,'constitution');choose(s,'willpower');
  const before={...s.adv.attributes};assert.deepEqual(before,{intelligence:1,constitution:1,willpower:1});
  assert.ok(points(s).disabled);choose(s,'breath');assert.deepEqual(s.adv.attributes,before);
  assert.deepEqual(A.limits(s),{hp:104,energy:100,mana:104});
  let raw=null;const storage={getItem:()=>raw,setItem:(_,x)=>{raw=x;}};
  assert.ok(E.salvar(s,'teste',storage));
  for(let n=0;n<2;n++){
    const copy=E.carregar('teste',storage);assert.ok(points(copy).disabled);
    assert.deepEqual(copy.adv.attributes,before);assert.deepEqual(A.limits(copy),A.limits(s));
    assert.ok(E.salvar(copy,'teste',storage));
  }
  A.rewardXp(s,A.nextXp(s.level));assert.match(points(s).detail,/1 ponto disponível/);
  choose(s,'breath');assert.equal(A.limits(s).energy,102);
});
test('vida e mana somam faixas de pontos investidos e preservam os bônus de talentos',()=>{
  const s=E.novo(),a=s.adv;s.level=70;
  a.ranks.survival_hard_skin=1;a.ranks.magic_mana_well=1;
  for(const [n,gain,next] of [[0,0,4],[9,36,4],[10,40,8],[11,48,8],[19,112,8],[20,120,12],[21,132,12],[30,240,12]]){
    a.attributes={constitution:n,willpower:n};
    assert.deepEqual(A.limits(s),{hp:105+gain,energy:100,mana:110+gain});
    const rows=A.actions(s,'character');
    for(const [id,base] of [['constitution',105],['willpower',110]]){
      assert.ok(rows.find(row=>row.id==='av:attribute:'+id).preview.includes((base+gain)+' → '+(base+gain+next)));
    }
  }
});
test('a ficha aplica o peso específico da arma, força e o intervalo autorado de cada arco',()=>{
  const s=E.novo(),a=s.adv;s.level=64;a.right='weapon_bow_meteoric';a.durability[a.right]=80;
  const raw=stats(s);assert.equal(raw.attackCooldown,.8);
  choose(s,'dexterity');assert.equal(stats(s).lightDamage,raw.lightDamage+1);
  choose(s,'strength');assert.equal(stats(s).lightDamage,raw.lightDamage+1); // 90% de Destreza e 10% de Força, arredondados juntos.
  a.ranks.ranged_quick_nock=3;assert.equal(stats(s).attackCooldown,+(.8*.76/1.005).toFixed(2));
  // Mesmo quando duas mãos são exigidas, o arco escapa do bônus exclusivo de corpo a corpo.
  const arrow=stats(s).lightDamage;a.ranks.melee_two_handed_momentum=3;assert.equal(stats(s).lightDamage,arrow);
  a.right='weapon_staff_meteoric';a.durability[a.right]=80;a.spell='spell_fireball';a.ranks.melee_two_handed_momentum=0;
  const staff=stats(s);choose(s,'intelligence');assert.equal(stats(s).spellDamage,staff.spellDamage+1);
  assert.equal(stats(s).lightDamage,staff.lightDamage+1);
  a.spell='spell_heal';const heal=stats(s).spellHealing;choose(s,'intelligence');assert.equal(stats(s).spellHealing,heal);
});
test('o catálogo de cada arma preserva os pesos serializados no respectivo asset e todo arco tem velocidade 1',()=>{
  const native=[],proposed=[];
  for(const [id,w] of Object.entries(data.weapons)){
    if(w.proposed){
      proposed.push(id);
      assert.match(id,/^weapon_(crossbow|flail|mace)_/);
      assert.deepEqual(w.scaling,id.startsWith('weapon_crossbow_')?[1,.7,0,.2]:id.startsWith('weapon_flail_')?[0,.7,1,.2]:[0,.8,4,.2],id);
      continue;
    }
    native.push(id);
    const file=path.join(__dirname,'../../Assets/_Game/Data/Combat/Weapons',id+'.asset');
    const asset=fs.readFileSync(file,'utf8'),field=k=>Number(asset.match(new RegExp('^  '+k+': ([^\\r\\n]+)','m'))[1]);
    const weights=['PrimaryAttribute','PrimaryAttributeWeight','SecondaryAttribute','SecondaryAttributeWeight'].map(field);
    if(weights[1]||weights[3])assert.deepEqual(w.scaling,weights,id);
    else assert.equal(w.scaling,undefined,id);
    if(w.type===4){assert.equal(field('AttackSpeedMultiplier'),1,id);assert.equal(w.cd,field('BaseCooldownSeconds'),id);}
  }
  assert.equal(native.length,30);assert.equal(proposed.length,11);
});
