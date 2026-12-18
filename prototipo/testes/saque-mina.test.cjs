'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),hit=require('./ate-impacto.cjs');
const {takeDrop}=require('./essencias-r19.cjs');
const count=2048;

test('ratos e morcegos preservam couro e raros sem lotes cumulativos',()=>{
  for(const id of ['enemy_stone_rat','enemy_cave_bat']){
    let total=0,rare=0;
    for(let seed=0;seed<512;seed++){
      const {gains}=takeDrop(id,seed,{kills:3});
      assert.ok(gains.item_material_leather>=1);
      total+=Object.values(gains).reduce((sum,n)=>sum+n,0);
      if(gains.item_material_white_pelt)rare++;
    }
    assert.ok(total/512>1.15&&total/512<1.5);
    assert.ok(rare>0);
  }
});

function box(world,finan=false){
  const s=E.novo(),a=s.adv;
  Object.assign(s,{scene:'cave',x:.5,y:.5});
  Object.assign(a,{world,run:1,floor:1,heading:'right',clock:2});
  if(finan)a.blessing={god:'Finan',until:100};
  const site={id:'box',kind:'breakable',hp:1,maxHp:2,x:s.x+.008,y:s.y};
  a.visited['1-1']={depth:1,enemies:[],nodes:[],sites:[site],terrain:{formations:[],mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}}}};
  const initial=s.gold,before={...s.bag},message=hit(s,'av:light');
  assert.equal(site.hp,0);
  assert.equal(s.bag.item_material_wood,(before.item_material_wood||0)+1);
  const gain=id=>(s.bag[id]||0)-(before[id]||0);
  const gold=s.gold-initial,ore=gain('item_material_copper_ore'),potion=gain('item_consumable_potion_hp_small');
  assert.ok(Number(gold>0)+ore+potion<=1);
  const lines=A.effects(s).filter(e=>e.kind==='loot');
  assert.equal(lines.length,1);
  assert.ok(message.includes(lines[0].lines.join(' · ')));
  return {gold,ore,potion,remainder:a.goldRemainder||0};
}

test('caixa mantém material, sorteia um único bônus e aplica Finan',t=>{
  let coins=0,ore=0,potion=0,total=0;
  for(let seed=1;seed<=count;seed++){
    const b=box(seed);
    if(b.gold){
      assert.ok(b.gold>=2&&b.gold<=5);
      if(!coins){
        const bonus=box(seed,true);
        assert.ok(Math.abs(bonus.gold+bonus.remainder-b.gold*1.2)<1e-7);
      }
      coins++;total+=b.gold;
    }
    ore+=b.ore;potion+=b.potion;
  }
  t.diagnostic(JSON.stringify({count,coins,ore,potion,total}));
  assert.ok(Math.abs(coins/count-.30)<.03&&Math.abs(ore/count-.15)<.03&&Math.abs(potion/count-.10)<.03);
});

test('abate comum mantém o item fixo e sorteia de uma a três moedas sem repetir o crédito',t=>{
  const start=E.novo().gold;
  let coins=0,total=0;
  for(let seed=1;seed<=count;seed++){
    const {s,gains,message}=takeDrop('enemy_ash_crawler',seed);
    const gold=s.gold-start;
    assert.ok(gains.item_material_chitin>=1);
    const events=A.effects(s).filter(e=>e.kind==='loot');
    assert.equal(events.length,1);
    assert.ok(message.includes(events[0].lines.join(' · ')));
    if(gold){
      assert.ok(gold>=1&&gold<=3&&message.includes('+'+gold+' ouro'));
      if(!coins){
        const over=takeDrop('enemy_ash_crawler',seed,{playerLevel:100,enemyLevel:1});
        assert.equal(over.s.gold,start);
        s.adv.clock+=2;hit(s,'av:light');
        assert.equal(s.gold,start+gold);
      }
      coins++;total+=gold;
    }
  }
  t.diagnostic(JSON.stringify({count,coins,total}));
  assert.ok(Math.abs(coins/count-.15)<.03);
});
