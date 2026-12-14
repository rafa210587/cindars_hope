'use strict';
const assert=require('node:assert/strict');
require('../aventura-dados');
const {slots,read,cost,set,elementCost,mods}=require('../piloto-catalogo');
assert.deepEqual(Object.values(slots).map(s=>Object.keys(s).length),[40,18,2,8,6]);
let checked=0;
for(const [group,items] of Object.entries(slots)){
  const base=group==='weapons'?AventuraDados.weapons:AventuraDados.items;
  for(const [id,info] of Object.entries(items)){
    assert.ok(base[id],id);
    assert.equal(!!base[id].proposed,!!info.proposed,id);
    if(group==='weapons'&&base[id])assert.equal(info.two,!!base[id].two,id);
    for(const element of ['none','fire','frost','storm','venom']){
      for(let i=-1;i<=11;i++){
        const before=read(id);
        const expected=i>=0&&i+elementCost[element]<=10;
        assert.equal(set(id,i,element),expected);
        if(!expected)assert.deepEqual(read(id),before);
        else assert.equal(cost(read(id)),i+elementCost[element]);
        checked++;
      }
    }
    assert.equal(set(id,2.5,'none'),false);
    assert.equal(set(id,0,'other'),false);
  }
}
assert.equal(set('unknown',0,'fire'),false);
assert.ok(set('weapon_sword_iron',8,'fire'));
assert.ok(set('weapon_sword_steel',10,'none'));
assert.deepEqual(read('weapon_sword_iron'),{rank:8,element:'fire'});
for(let mask=0;mask<16;mask++){
  const runes=Object.keys(mods).filter((_,i)=>mask&(1<<i));
  for(const [element,price] of Object.entries(elementCost))for(let n=0;n<=10;n++){
    const points=price+n+runes.reduce((sum,k)=>sum+mods[k][0],0);
    assert.equal(set('weapon_sword_iron',n,element,runes),points<=10);
    if(points<=10)assert.equal(cost(read('weapon_sword_iron')),points);
  }
}
assert.equal(set('weapon_sword_iron',0,'none',['swift','swift']),false);
assert.equal(set('weapon_sword_iron',0,'none',['bogus']),false);
console.log('PASS · 880 combinações de runas');
console.log('PASS',checked,'distribuições de pontos em 74 peças');
