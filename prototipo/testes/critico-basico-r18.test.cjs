'use strict';
const ateImpacto=require('./ate-impacto.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura');require('../aldeia');require('../mochila');
function arena(seed){
  const s=E.novo(),a=s.adv;s.scene='cave';a.world=seed;
  const foes=[.008,.016].map((delta,i)=>({id:'alvo'+i,type:'enemy_kobold_sentry',x:s.x+delta,y:s.y,hp:200,maxHp:200,next:1000,phase:1}));
  a.visited['1-1']={depth:1,enemies:foes,nodes:[],sites:[],trap:false,terrain:{formations:[],mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}}}};
  a.target=foes[0].id;a.spell='spell_ice_nova';a.grimoire.push(a.spell);return s;
}
function action(s,command){
  ateImpacto(s,command);if(command==='av:magic'){A.tick(s,.25);A.tick(s,.25);}
  return A.effects(s).filter(e=>e.kind==='impact'&&e.actor==='player');
}
test('espada e grimório usam o crítico básico; uma Nova compartilha a rolagem entre os dois alvos',()=>{
  let critical=0;
  for(let seed=1;seed<=128;seed++){
    const melee=arena(seed),magic=arena(seed);
    const hit=action(melee,'av:light'),nova=action(magic,'av:magic');
    assert.equal(hit.length,1);assert.equal(nova.length,2);
    assert.equal(melee.adv.critRolls,1);assert.equal(magic.adv.critRolls,1);
    assert.equal(hit[0].critical,nova[0].critical);assert.equal(nova[0].critical,nova[1].critical);
    if(hit[0].critical)critical++;
  }
  assert.ok(critical>=2&&critical<=15,'críticos entre 128 sementes: '+critical);
});
test('reabrir a campanha não repete nem troca a próxima rolagem de crítico',()=>{
  const s=arena(713);action(s,'av:light');let save;
  assert.ok(E.salvar(s,'teste',{getItem:()=>null,setItem:(_,v)=>save=v}));
  const resumed=E.carregar('teste',{getItem:()=>save});assert.equal(resumed.adv.critRolls,1);
  const expected=action(s,'av:magic').map(e=>e.critical);
  assert.deepEqual(action(resumed,'av:magic').map(e=>e.critical),expected.slice(-2));
  assert.equal(s.adv.critRolls,resumed.adv.critRolls);
});
test('curva de crítico por ponto, interpolação e saturação sem depender de Força e Inteligência',()=>{
  const s=arena(1),stats=()=>Object.fromEntries(A.stats(s).map(x=>[x.id,x.value]));
  for(const [n,chance,damage] of [[0,5,150],[10,8,160],[20,11,170],[30,14,180],[40,16.5,187.5],[49,18.75,194.25],[50,19,195],[75,25,210],[99,25,210]]){
    s.adv.attributes={dexterity:n};let v=stats();
    assert.equal(v.baseCrit,chance);assert.equal(v.magicCrit,chance);
    assert.equal(v.physicalCritDamage,150);assert.equal(v.magicCritDamage,150);
    for(const attr of ['breath','willpower']){
      s.adv.attributes={[attr]:n};v=stats();
      assert.equal(v.baseCrit,5);assert.equal(v.magicCrit,5);
      assert.equal(v.physicalCritDamage,attr==='breath'?damage:150);
      assert.equal(v.magicCritDamage,attr==='willpower'?damage:150);
    }
  }
  s.adv.attributes={strength:50,intelligence:49};const base=stats();
  assert.deepEqual([base.baseCrit,base.magicCrit,base.physicalCritDamage,base.magicCritDamage],[5,5,150,150]);
  s.adv.meals={crit:{value:.8}};assert.equal(stats().baseCrit,50);assert.equal(stats().magicCrit,50);
});

test('o mesmo sorteio passa a critar por Destreza e só o atributo do dano amplia o impacto',()=>{
  const strike=(seed,command,attributes)=>{
    const s=arena(seed);s.adv.attributes=attributes;
    return action(s,command)[0];
  };
  let seed=1;
  while(seed<=128&&(!strike(seed,'av:light',{dexterity:40}).critical||strike(seed,'av:light',{}).critical))seed++;
  assert.ok(seed<=128);
  for(const [command,correct,other] of [['av:light','breath','willpower'],['av:magic','willpower','breath']]){
    const normal=strike(seed,command,{dexterity:40});
    assert.equal(normal.critical,true);
    assert.equal(strike(seed,command,{}).critical,false);
    assert.equal(strike(seed,command,{dexterity:40,[other]:50}).amount,normal.amount);
    assert.ok(strike(seed,command,{dexterity:40,[correct]:50}).amount>normal.amount);
  }
});

test('Precisão no cajado soma uma vez à magia e exige durabilidade',()=>{
  const forge=require('../equipamento-jogo');
  const s=arena(713),a=s.adv;
  a.right='weapon_staff_apprentice';a.durability[a.right]=50;a.attributes={dexterity:30};s.gold=200;
  const chance=()=>A.stats(s).find(x=>x.id==='magicCrit').value;
  assert.equal(chance(),14);
  forge.act(s,'forge:'+a.right+':focus');
  assert.equal(chance(),17);
  a.durability[a.right]=0;assert.equal(chance(),14);
});

test('técnicas diretas das três árvores usam a chance de Destreza nos impactos',()=>{
  const setup=require('./grimorio-arena.cjs')(A,require('../grimorio'));
  for(const id of ['C01','D06','M01']){
    const hit=(seed,n)=>{
      const {s,p}=setup(id,2,0,80);p.world=seed;p.attributes={dexterity:n};
      A.act(s,'av:slot:0');
      for(let i=0;i<10;i++)A.tick(s,.1);
      return A.effects(s).find(ev=>ev.kind==='impact'&&ev.target==='bat')?.critical;
    };
    let improved=false;
    for(let seed=1;seed<=64&&!improved;seed++)improved=hit(seed,0)===false&&hit(seed,75)===true;
    assert.ok(improved,id);
  }
});

test('Domínio do Raio adiciona um ponto por patente somente ao Projétil Arcano',()=>{
  const s=arena(713),a=s.adv,damage=()=>A.stats(s).find(row=>row.id==='spellDamage').value;
  a.ranks.magic_arcane_edge=4;a.spell='arcane_projectile';
  const initial=damage();a.ranks.magic_arcane_bolt_mastery=5;assert.equal(damage(),initial+5);
  a.spell='spell_ice_nova';const ice=damage();a.ranks.magic_arcane_bolt_mastery=0;assert.equal(damage(),ice);
});
