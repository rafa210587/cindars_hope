'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r25/duelos');
const rows=JSON.parse(fs.readFileSync(path.join(dir,'maga.json'),'utf8')),result=[];
assert.equal(rows.length,4);
for(const row of rows){
  assert.deepEqual(row.cfg,rows[0].cfg);
  const first=row.steps[0],last=row.steps.at(-1),seconds=t=>+(t-first.t).toFixed(3);
  const casts=row.commands.filter(c=>c.art&&c.before.mana>c.after.mana);
  const events=row.events.filter(e=>e.kind==='impact'&&e.target===row.cfg.id);
  const damage=events.reduce((n,e)=>n+e.amount,0);
  const paid=casts.map((c,i)=>{
    const next=casts.slice(i+1).find(o=>o.art===c.art);
    const hits=events.filter(e=>e.art===c.art&&e.t>=c.before.t&&(!next||e.t<next.before.t));
    return {tempo:seconds(c.before.t),magia:c.art,mana:c.before.mana-c.after.mana,danoImediatoGuardiao:c.before.foe-c.after.foe,
      impactosGuardiao:hits.map(e=>e.amount),fase:c.before.phase,abertura:c.before.exposed>0,retorno:c.ret};
  });
  assert.equal(first.foe-last.foe,damage);
  result.push({tentativa:row.rep,tatica:row.tactic,duracao:seconds(last.t),vidaInicial:first.hp,vidaFinal:last.hp,
    manaInicial:first.mana,manaFinal:last.mana,manaGasta:paid.reduce((n,c)=>n+c.mana,0),danoNoGuardiao:damage,vidaGuardiao:last.foe,
    danoPeriodicoSemAutoria:events.filter(e=>e.art==='periodic').map(e=>e.amount),estocadasRecebidas:row.events.filter(e=>e.art==='guardianThrust'&&e.kind==='impact'&&e.target==='player').map(e=>e.amount),
    esquivas:row.commands.filter(c=>c.cmd==='av:dodge'&&c.ret.startsWith('Esquiva')).length,conjuracoes:paid});
}
fs.writeFileSync(path.join(dir,'maga-medidas.json'),JSON.stringify(result,null,2));
console.table(result.map(({tentativa,tatica,duracao,vidaFinal,manaFinal,manaGasta,danoNoGuardiao,vidaGuardiao,esquivas,conjuracoes})=>({tentativa,tatica,duracao,vidaFinal,manaFinal,manaGasta,danoNoGuardiao,vidaGuardiao,esquivas,conjuracoes:conjuracoes.length})));
