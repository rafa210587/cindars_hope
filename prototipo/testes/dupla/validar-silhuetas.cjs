const assert=require('node:assert/strict');
const root='../../../Library/EstilosGurd/dupla-';
const audit=require(root+'luta/sobreposicoes.json');
const expected=new Map();
for(const actor of ['Herói','Gurd'])for(const d of ['down','downright','right','upright','up','upleft','left','downleft']){
  for(const weapon of actor==='Herói'?['sword']:['hammer','axe']){
    for(const [act,n] of Object.entries({idle:12,light:24,heavy:44}))for(let i=0;i<n;i++)expected.set([actor,d,weapon+'-'+act,i].join('/'),null);
  }
  for(let i=0;i<18;i++)expected.set([actor,d,'pick',i].join('/'),null);
}
assert.equal(audit.length,expected.size);
for(const pose of audit){
  const key=[pose.actor,pose.dir,pose.act,pose.i].join('/');
  assert.equal(expected.get(key),null,key);
  assert(pose.total>0 && pose.arms.flat(2).every(Number.isFinite),key);
  assert.equal(pose.pixels,0,key);
  expected.set(key,pose);
}
for(const mode of ['luta','trabalho','machado','guarda']){
  const log=require(root+mode+'/log.json');
  for(const [i,r] of log.entries())for(const j of [1,2]){
    const [act,f,,tool,id,,limbs,center,,blade]=r[4][j];
    const key=[j===1?'Herói':'Gurd',r[3],tool||id.split('_')[1]+'-'+act,tool?i%18:f].join('/');
    const pose=expected.get(key);
    assert.deepEqual(pose.head,center,key);
    assert.deepEqual(pose.hand,limbs[1][0],key);
    assert.deepEqual(pose.blade,blade,key);
  }
}
console.log(audit.length+' poses sem interseção com a cabeça. Pivôs conferidos nos registros das capturas.');
