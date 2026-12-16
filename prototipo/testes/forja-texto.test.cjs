const {test}=require('node:test');
const assert=require('node:assert/strict');
const A=require('../aldeia.js'),D=require('../aldeia-dados.js');

test('a forja apresenta as famílias de receitas, guardiões e qualidades em português',()=>{
  const s={scene:'interior',house:'House_Blacksmith',day:1,hour:8,gold:0,bag:{},hp:100,mana:100,energy:100};
  A.init(s);s.village.station=2;
  const recipes=Object.entries(D.recipes).filter(([,r])=>r.station===2&&r.unlock);
  assert.equal(recipes.length,14);
  const rows=A.actions(s,'workshop');
  for(const [id,r] of recipes){
    const row=rows.find(a=>a.id==='v:workshop:make:'+id),base=A.label(r.output);
    const depth={mithril:60,bromecian:75,blackstone:90,meteoric:100}[r.unlock.split('_')[2]];
    assert.match(row.disabled,new RegExp('guardião do andar '+depth));
    assert.doesNotMatch(base,/Armor|Shield|Robe|Mithril|Blackstone|Bromecian|Meteoric/);
    assert.equal(A.label(r.output+'_living_forge_q2'),base+' · Forja Viva II');
  }
  s.village.unlocks.recipe_unlock_mithril_work=true;
  const unlocked=A.actions(s,'workshop').find(a=>a.id==='v:workshop:make:recipe_forge_mithril_light_armor');
  assert.equal(unlocked.label,'Fabricar · Armadura leve de mithril');
  assert.doesNotMatch(unlocked.disabled,/guardião|_work/);
});
