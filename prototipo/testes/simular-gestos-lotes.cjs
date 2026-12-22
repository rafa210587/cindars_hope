'use strict';
const assert=require('node:assert/strict');
const lots=require('../criaturas-lotes-iso.js');
const player=require('../criaturas-animadas.js');
const data=require('../aventura-dados.js').enemies;

// Só os lotes que compartilham o ciclo de cinco poses por trilha.
const shared={
  frames:card=>({
    enemy_undead_lich_acolyte:120,enemy_silence_warden:100,enemy_starfall_remnant:60,
    enemy_sulfur_wyrmling:60,enemy_veilkin_witch:120,enemy_veilkin_voidassassin:100,enemy_veilkin_pyromancer:60
  })[card.id]||50,
  contacts:card=>new Set(card.acoes.map(a=>a.row)).size
};
const cases={
  42:{frames:[70,50,60,60],contacts:card=>card.acoes.length},
  41:{frames:[50,50,200,50],contacts:[2,2,5,2],stages:true},
  39:{frames:[50,200,100,120],contacts:[2,7,2,3],combo:1,steps:4},
  40:shared,38:shared,37:shared,36:shared,
  35:{frames:[50,120,145,100],contacts:[2,3,4,2],combo:2,steps:3,release:true,seated:2},
  32:{frames:[50,70,50,50],contacts:[2,4,2,2],combo:1,steps:3,release:true,defaultFacing:true},
  30:{frames:[120,140,60,60],contacts:[3,4,3,3],combo:1,steps:3,release:true},
  28:{frames:[70,140,50,70],combo:1,steps:3,release:true}
};
function variants(rule,i,row,view){
  if(rule.stages)return (i===2&&row===0?[1,2,3]:[1]).map(stage=>({...view,stage}));
  if(!rule.steps)return [view];
  const count=i===rule.combo&&row===5?rule.steps:1;
  return Array.from({length:count},(_,step)=>({...view,step}));
}
function simulate(batch){
  const rule=cases[batch],cards=require('../evidencia/lotes-iso/fichas-'+batch+'.json');
  assert.equal(cards.length,4,'Lote '+batch);
  for(const [i,card] of cards.entries()){
    const {id,acoes}=card,seen=new Set();
    const expected=value=>Array.isArray(value)?value[i]:value(card);
    assert.equal(player.pace(id,data[id]),card.fatorDeMarcha,id);
    // A pose de soltura é independente da diagonal e da etapa do golpe.
    const tracks=[{row:0},{row:1},{row:2},...acoes].map(({id:act,row})=>{
      if(row<4)return {row,act};
      const pose=player.sequence(id,{release:{art:act,at:0},now:0,duration:lots.duration(id,act)});
      assert.deepEqual(pose,[row,8],id+' '+act);
      return {row,act,pose};
    });
    for(const dir of ['upRight','downRight'])for(const view of rule.defaultFacing?[{}]:[{facing:-1},{facing:1}]){
      const contacts=new Set();
      for(const {act,row,pose} of tracks)for(const opts of variants(rule,i,row,view)){
        const label=[id,dir,act??row,JSON.stringify(opts)].join(' ');
        const seq=Array.from({length:16},(_,k)=>lots.index(id,[row,k],dir,act,opts));
        assert.equal(new Set(seq).size,5,label);
        if(pose){
          if(rule.release)assert.equal(lots.index(id,pose,dir,act,{...opts,progress:0}),seq[8],label);
          assert.notEqual(seq[7],seq[8],label);
          contacts.add(seq[8]);
        }
        seq.forEach(n=>seen.add(n));
      }
      if(i===rule.seated)for(let k=0;k<16;k++)seen.add(lots.index(id,[0,k],dir,'',{...view,seated:true}));
      if(rule.contacts)assert.equal(contacts.size,expected(rule.contacts),id+' '+dir);
    }
    assert.deepEqual(seen,new Set(Array.from({length:expected(rule.frames)},(_,j)=>j)),id);
  }
}
module.exports=simulate;
if(require.main===module){
  for(const batch of Object.keys(cases))simulate(batch);
  console.log('Lotes verificados:',Object.keys(cases).join(', '));
}
