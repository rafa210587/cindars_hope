'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),D=require('../aventura-dados');
require('../aldeia');require('../mochila');
function mage(variant,rank){
  const s=E.novo();s.adv.ranks.magic_capstone_elemental_confluence=rank;
  s.adv.variants={magic:variant};s.adv.grimoire=Object.keys(D.spells);
  s.hp=10;s.mana=100;s.energy=0;return s;
}
function begin(s,id){s.adv.spell=id;return A.act(s,'av:cast');}
function time(s,sec){for(let i=0;i<Math.round(sec*20);i++)A.tick(s,.05);}
function resolve(s,id){begin(s,id);time(s,1.5);}
function arm(s){resolve(s,'spell_minor_heal');resolve(s,'spell_arcane_barrier');assert.ok(s.adv.confluence.until>s.adv.clock);}
test('Anya arma após 35 de mana confirmada e aplica desconto, barreira e eco por patente',()=>{
  for(let rank=1;rank<=3;rank++){
    const s=mage('anya',rank);assert.equal(A.spellCost(s,'spell_minor_heal').mana,18);
    arm(s);assert.equal(s.adv.barrier,40);
    assert.equal(A.spellCost(s,'spell_fireball').mana,25);
    time(s,5);const before=s.mana;begin(s,'spell_arcane_barrier');
    assert.equal(before-s.mana,[0,14,12,10][rank]);
    time(s,1);assert.equal(s.adv.barrier,[0,48,51,54][rank]);assert.ok(s.adv.confluence.lockout>s.adv.clock);
    // Duas cópias com espaço para o eco recebem a mesma regeneração natural da fazenda.
    const control=structuredClone(s),alreadyDelivered=s.adv.confluence.echo.delivered;
    delete control.adv.confluence.echo;s.energy=control.energy=0;
    time(s,4);time(control,4);
    assert.ok(Math.abs(s.energy-control.energy+alreadyDelivered-[0,2,3,3][rank])<1e-8);
    assert.equal(A.spellCost(s,'spell_minor_heal').mana,18);
  }
});
test('Senya verifica o custo total antes de reservar; cancelar devolve a mana e preserva a semente',()=>{
  const s=mage('senya',3);arm(s);s.scene='cave';s.mana=25;
  assert.equal(A.spellCost(s,'spell_fireball').mana,28);
  assert.match(begin(s,'spell_fireball'),/insuficiente/);assert.equal(s.mana,25);assert.equal(s.adv.pendingSpell,undefined);
  s.mana=30;begin(s,'arcane_projectile');assert.equal(s.mana,21);
  A.cancelSpell(s);assert.equal(s.mana,30);assert.equal(s.adv.confluence.rank,3);
  const lock=s.adv.confluence.lockout;assert.equal(lock,undefined);
  const copy=JSON.parse(JSON.stringify(s));A.init(copy);time(copy,3);
  copy.adv.cooldowns.spell_fireball=0;resolve(copy,'spell_fireball');
  assert.ok(copy.adv.confluence.lockout>copy.adv.clock);assert.equal(copy.adv.confluence.rank,0);
});
test('janela deslizante descarta gastos antigos e conjurações interrompidas',()=>{
  const s=mage('anya',3);begin(s,'spell_minor_heal');A.cancelSpell(s);assert.equal(s.adv.confluence,undefined);
  resolve(s,'spell_arcane_barrier');time(s,6.1);resolve(s,'spell_minor_heal');
  assert.equal(s.adv.confluence.rank,undefined);assert.equal(s.adv.confluence.ledger.length,1);
  assert.equal(s.adv.confluence.ledger[0].mana,18);
});
test('Senya modifica o dano e a ficha de um lançamento direto e só rola o crítico uma vez',()=>{
  for(let rank=1;rank<=3;rank++){
    const s=mage('senya',rank);arm(s);
    s.scene='cave';s.adv.spell='spell_fireball';
    const e={id:'vigia',type:'enemy_kobold_sentry',x:s.x+.01,y:s.y,hp:1000,maxHp:1000,phase:1,next:1000};
    s.adv.visited['1-1']={depth:1,enemies:[e],nodes:[],sites:[],trap:false,terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}},formations:[]}};
    const raw=A.stats(s).find(row=>row.id==='spellDamage').value;assert.equal(raw,[0,24,26,27][rank]);
    const price=A.spellCost(s,s.adv.spell).mana,mp=s.mana;
    A.act(s,'av:cast');assert.equal(mp-s.mana,price);assert.equal(s.adv.critRolls,1);assert.equal(e.hp,1000);
    A.tick(s,.22);A.tick(s,.22);assert.ok(e.hp<1000);
    assert.equal(A.stats(s).find(row=>row.id==='spellDamage').value,20);
  }
});
