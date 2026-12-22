'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const week=require('./semana-perfis.cjs');
const turn=process.argv.includes('--virada');
const dir=path.resolve(__dirname,'../../Library/semana-perfis',turn?'virada':'brasa');
fs.mkdirSync(dir,{recursive:true});
const old=require('../evidencia/semana-perfis/semeio.json');
if(process.argv.includes('--prata')){
  // Controle adicional do misto que alcançou o andar 25 com a picareta de grau 3.
  const {save,...r}=week(863,'misto','minerar',56);
  assert.deepEqual(JSON.parse(JSON.stringify(r.days.slice(0,42))),JSON.parse(fs.readFileSync(path.join(dir,'863-misto-minerar.json'))).days);
  fs.writeFileSync(path.join(dir,'prata.save'),save);
  fs.writeFileSync(path.join(dir,'prata.json'),JSON.stringify(r));
  console.log(r.final.peak,r.final.main,r.days.filter(d=>d.actions.some(a=>a[1]==='minerar:silver')).map(d=>d.d));
  process.exit(0);
}
function summarize(r){
  const {seed,profile,mode,days,final}=r;
  const first=test=>days.find(test)?.d??null;
  const actions=days.flatMap(d=>d.actions);
  const when=id=>first(d=>d.actions.some(a=>a[1]===id));
  const water=first(d=>d.end.water),complete=first(d=>d.end.main>=6);
  const response=days[water-1]?.actions.find(a=>a[4]==='npc_corvus')?.[2];
  assert.equal(days.length,42);
  assert.equal(final.day,43);
  assert.ok(!water||water>=29);
  assert.ok(!complete||water&&complete>=water);
  return {seed,profile,mode,start:r.start,finish:r.finish,
    visits:actions.filter(a=>a[1]==='entrar').length,
    harvests:actions.filter(a=>a[1]==='plots:harvest').length,
    contacts:new Set(actions.map(a=>a[4]).filter(Boolean)).size,
    requests:final.requests,buys:actions.filter(a=>a[1].startsWith('market:buy:')).length,
    peak28:days[27].end.peak,first19:first(d=>d.end.peak>=19),first20:first(d=>d.end.peak>=20),
    boss:first(d=>d.actions.some(a=>a[1]==='luta'&&/^enemy_fungal_patriarch .*vitória/.test(a[2]))),
    water,response,complete,firstKO:when('retorno'),rescue:when('resgate'),
    upgrades:actions.filter(a=>a[1]==='picareta').map(a=>a[2]),silver:when('minerar:silver'),
    records:first(d=>d.end.main>=7),peak:final.peak,level:final.level,gold:final.gold,ko:final.ko,main:final.main,
    lastQuest:actions.filter(a=>a[1].startsWith('quests:finish:')).at(-1)?.[2]};
}
if(process.argv.includes('--resumo')){
  const rows=fs.readdirSync(dir).filter(f=>/^\d+-(misto|explorador|altruista|oportunista)(-minerar)?(-resgate)?\.json$/.test(f))
    .map(f=>summarize(JSON.parse(fs.readFileSync(path.join(dir,f)))));
  assert.equal(rows.filter(r=>r.mode==='normal').length,20);
  fs.writeFileSync(path.resolve(__dirname,'../evidencia/semana-perfis/brasa.json'),JSON.stringify(rows,null,2)+'\n');
  process.exit(0);
}
const mining=process.argv.includes('--minerar'),rescue=process.argv.includes('--resgate');
const mode=[mining&&'minerar',rescue&&'resgate'].filter(Boolean).join('-')||'normal';
const results=[];
for(const seed of [17,108,257,512,863]){
  for(const profile of mining?['misto']:['misto','explorador','altruista','oportunista']){
    const base=path.join(dir,seed+'-'+profile);
    if(rescue&&!mining&&!JSON.parse(fs.readFileSync(base+'.json')).final.ko)continue;
    const {save,...r}=week(seed,profile,mode,42);
    if(turn){
      const previous=require('../evidencia/semana-perfis/brasa.json').find(x=>x.profile===profile&&x.seed===seed&&x.mode===mode);
      const result=summarize(r);
      for(const key of ['peak28','first20','boss','water','complete','gold','level','ko','main','requests'])
        assert.deepEqual(result[key],previous[key],key);
      if(result.water)assert.match(result.response,/Fonte/);
      const talks=r.days.filter(d=>d.d>=22).flatMap(d=>d.actions.filter(a=>a[1]==='residents:talk').map(a=>[d.d,a[4],a[2]]));
      results.push({...result,talks});
    }
    const file=base+(mode==='normal'?'':'-'+mode);
    fs.writeFileSync(file+'.save',save);
    fs.writeFileSync(file+'.json',JSON.stringify(r));
    const baseline=old.find(x=>x.seed===seed&&x.profile===profile);
    if(baseline&&!rescue){
      const {water,carried,floor,...wake}=r.days[27].wake;
      assert.deepEqual(JSON.parse(JSON.stringify(wake)),baseline.final);
    }
    console.log(seed,profile,r.days[27].wake.peak,r.final.peak,r.final.main,r.final.ko,r.final.gold);
  }
}
if(turn)fs.writeFileSync(path.resolve(__dirname,'../evidencia/semana-perfis/virada.json'),JSON.stringify(results,null,1)+'\n');
