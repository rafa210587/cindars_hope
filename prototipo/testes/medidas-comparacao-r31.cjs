'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r31/comparacao');
const sum=arr=>arr.reduce((a,b)=>a+b,0),round=x=>Math.round(x*10)/10;
const before=JSON.parse(fs.readFileSync(path.join(dir,'antes.json'),'utf8')),after=JSON.parse(fs.readFileSync(path.join(dir,'duelos.json'),'utf8'));
assert.equal(before.hash,after.hash);
const canonical=before.rows[0].cfg;
const summary=[];
for(const [version,rows] of [['anterior',before.rows],['atual',after.rows]])for(const r of rows){
  for(const k of ['pos','near','ranks','attrs','armor','world','floor','run'])assert.deepEqual(r.cfg[k],canonical[k]);
  const dt=r.last.t-r.first.t;
  const hits=r.hits.filter(h=>h.k==='impact'&&h.target!=='player'&&h.n>0);
  const enemiesHit=new Set(hits.map(x=>x.target));
  const powers={};for(const h of hits){const entry=powers[h.id]||={impacts:0,damage:0};entry.impacts++;entry.damage+=h.n;}
  const spent=(k)=>sum(r.cmd.map(c=>Math.max(0,c.b[k]-c.v[k])));
  const direct=r.cmd.filter(c=>c.id==='av:light'&&c.b.vigor>c.v.vigor);
  const counts={};for(const c of r.cmd)counts[c.r]=(counts[c.r]||0)+1;
  summary.push({version,kit:r.kit,policy:r.policy,seconds:round(dt),hp:r.last.hp,hpLost:r.first.hp-r.last.hp,damage:sum(hits.map(h=>h.n)),enemiesHit:enemiesHit.size,
    basicRangePx:r.cfg.stats.reach,basicCooldown:r.cfg.stats.attackCooldown,basicAttacks:direct.length,basicHits:powers[r.cfg.kit]?.impacts||0,
    timeInBasicRange:round(sum(r.steps.slice(1).map((s,i)=>r.steps[i].contact?s.t-r.steps[i].t:0))),
    dodge:counts['Esquiva.']||0,guard:counts['Guarda erguida.']||0,arrows:spent('ammo'),mana:spent('mana'),vigor:spent('vigor'),
    powers,casts:r.cmd.filter(c=>c.id.startsWith('av:slot:')||c.id==='av:magic').map(c=>({cmd:c.id,result:c.r,mana:c.b.mana-c.v.mana,vigor:c.b.vigor-c.v.vigor}))});
}
fs.writeFileSync(path.join(dir,'medidas.json'),JSON.stringify(summary,null,2)+'\n');
console.table(summary.map(({version,kit,policy,hp,damage,enemiesHit,basicAttacks,basicHits,guard,dodge,arrows,mana,vigor})=>({version,kit,policy,hp,damage,enemiesHit,basicAttacks,basicHits,guard,dodge,arrows,mana,vigor})));
