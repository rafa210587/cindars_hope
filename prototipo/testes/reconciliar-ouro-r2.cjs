'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const base=path.join(__dirname,'../evidencia/pos-correcoes');
const folder=path.join(base,'campanha-45-r2');
const read=name=>JSON.parse(fs.readFileSync(name,'utf8'));
const first=read(path.join(base,'campanha-45/partida-final.json'));
const last=read(path.join(folder,'partida-final.json'));
const events=fs.readFileSync(path.join(folder,'eventos.jsonl'),'utf8').trim().split(/\r?\n/).map(JSON.parse);
const ledger=[],groups={};let balance=first.gold;
for(const [index,event] of events.entries()){
  if(!Number.isFinite(event.gold)||event.gold===balance)continue;
  const delta=event.gold-balance,group=event.action.startsWith('Aprendizado no Arquivo:')?'grimório':event.action;
  const tally=groups[group]??={changes:0,net:0};tally.changes++;tally.net+=delta;
  ledger.push({line:index+1,group,action:event.action,feedback:event.feedback,before:balance,after:event.gold,delta});
  balance=event.gold;
}
assert.equal(balance,last.gold);assert.equal(first.gold,32);assert.equal(last.gold,78);
assert.equal(groups['Resgate na Fonte'].net,first.adv.corpse.gold-50);
const fableNet=1549-1150;
assert.equal(groups.goods.net-1549,81);assert.equal(groups.arrows.net+groups.seeds.net+1150,-100);
const difference=groups.goods.net-1549+groups.arrows.net+groups.seeds.net+1150+
  groups.market.net+groups.dagger.net+groups.repair.net+groups['grimório'].net+groups['Resgate na Fonte'].net;
assert.equal(difference,-353);assert.equal(first.gold+fableNet+difference,last.gold);
fs.writeFileSync(path.join(folder,'livro-caixa-r2.json'),JSON.stringify({openingGold:first.gold,closingGold:last.gold,
  rows:events.length,balanceSamples:events.filter(e=>Number.isFinite(e.gold)).length,groups,fableNet,difference,ledger},null,2));
console.log(ledger.length+' variações de saldo verificadas; '+first.gold+' + '+fableNet+' '+difference+' = '+last.gold+'.');
