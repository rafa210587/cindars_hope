'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),G=require('../grimorio'),E=require('../estado');
const arena=require('./grimorio-arena.cjs')(A,G);
test('cada técnica de combate recusa equipamento incompatível antes da cobrança',()=>{
  for(const d of Object.values(G.actions).filter(d=>d.k<=1)){
    const {s,p}=arena(d.id),cost=[s.mana,s.energy];
    p.right='weapon_staff_apprentice';p.durability[p.right]=100;
    for(const key of [d.action,G.aliases[d.action]].filter(Boolean)){
      p.slots[0]=key;
      assert.match(A.slotInfo(s,key).blocked,/Requer/,key);
      assert.match(A.act(s,'av:slot:0'),/Requer/,key);
      assert.deepEqual([s.mana,s.energy],cost);
      assert.ok(!p.cooldowns[key]&&!p.grimCasts);
    }
  }
});
test('corte cruzado requer duas armas íntegras e libera ao reparar sem reaprender',()=>{
  const {s,p,d}=arena('C06');p.right='weapon_sword_iron';p.durability[p.right]=50;
  assert.match(A.slotInfo(s,d.action).blocked,/duas armas/);
  p.left='weapon_sword_steel';p.durability[p.left]=0;
  assert.match(A.slotInfo(s,d.action).blocked,/duas armas/);
  p.durability[p.left]=50;
  assert.equal(A.act(s,'av:slot:0'),d.name);
});
test('marcha usa distância e direção de deslocamento sem desviar a lâmina',()=>{
  const vm=require('node:vm'),fs=require('node:fs'),scene=vm.createContext({ArsenalVisual:require('../arsenal-visual')});
  for(const f of ['piloto-catalogo','piloto-tecnicas','piloto-corpo','gestos-equipados','heroi-equipado'])
    vm.runInContext(fs.readFileSync(require.resolve('../'+f),'utf8'),scene);
  const [P,H]=vm.runInContext('[Piloto,HeroiEquipado]',scene);
  for(const dir of P.dirs)for(const moveDir of P.dirs)for(const action of ['sword','heavy']){
    const frames=[0,17.5,35,52.5].map(distance=>{
      const opt={dir,id:'weapon_sword_iron'};
      const frame=H.motion(opt,{walking:true,distance,action,age:.43,recovery:1,aim:dir,moveDir});
      return P.pose(opt,frame);
    });
    assert.ok(new Set(frames.map(p=>String(p.limbs[0].foot))).size>=3);
    for(const p of frames)assert.deepEqual(p.blade,frames[0].blade);
  }
});
test('gelo requer água, bola de fogo requer fagulha e a arma encantada reforça o elemento',()=>{
  const {s,p}=arena('M01',3);p.points=10;
  assert.match(G.check(p,G.catalog.M03),/Pré-requisito/);
  assert.equal(G.check(p,G.catalog.M05),'');
  p.ranks[G.catalog.E1.storage]=1;assert.equal(G.check(p,G.catalog.M03),'');
  const power=id=>A.grimProfile(s,id,2);
  const base=power('M05').power;
  p.upgrades={[p.right]:{rank:0,runes:[],element:'fire'}};
  assert.ok(power('M05').power>base);assert.equal(power('M03').resonanceBonus,0);
  p.upgrades[p.right].element='storm';
  assert.equal(power('E1').resonanceBonus,.04);assert.equal(power('M10').resonanceBonus,.08);
});
test('as 27 especializações compram e empunham as quatro técnicas da rotação',()=>{
  const B=require('./balanco-especializacoes.cjs');let count=0;
  for(const [school,list] of Object.entries(G.specialties))for(const spec of list){
    const [w,,,route]=B.schools[school],skills=(B.custom[spec.id]||route).split(' '),s=E.novo(),a=s.adv;
    s.level=50;a.awarded=25;B.prepare(s,school,skills,spec,'a');
    a.right='weapon_'+(['blade','duelist'].includes(spec.id)?'sword_iron':w);a.durability[a.right]=100;
    for(const id of skills)assert.equal(A.grimProfile(s,id,3).gripReason,'',spec.id+' '+id);
    count++;
  }
  assert.equal(count,27);
});
