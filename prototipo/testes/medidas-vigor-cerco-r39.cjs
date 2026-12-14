'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r39/vigor');
const read=id=>JSON.parse(fs.readFileSync(path.join(out,id+'.json'),'utf8'));
const low=read('vigor-natural'),full=read('vigor-cheio-experimental'),preparation=read('preparo');
const ignoreEnergy=({energy,...rest})=>rest;
assert.deepEqual(ignoreEnergy(low),ignoreEnergy(full));
assert.equal(low.energy,preparation.natural);assert.equal(full.energy,preparation.experimental);
const names=['natural','cheio'].flatMap(p=>[1,2,3].map(n=>p+'-'+n));
const runs=names.map(read),common=runs[0].cfg;
const directions={a:'oeste',w:'norte',s:'sul',d:'leste'};
const results=runs.map(d=>{
 assert.deepEqual(ignoreEnergy(d.cfg),ignoreEnergy(common));
 assert.equal(d.cfg.energy,d.result.mode.startsWith('natural')?low.energy:full.energy);
 assert.equal(d.cfg.stats.energy,full.energy);
 assert.equal(d.cfg.hp,90);assert.equal(d.first.hp,90);
 assert.equal(d.cfg.stock.item_consumable_potion_hp_small||0,0);
 const v=d.arrival||d.last;
 const atEnd=d.arrival?0:v.stairs;
 const dodges=d.maneuvers.filter(m=>m.command?.r==='Esquiva.').map(m=>({t:m.t-d.first.t,dir:directions[m.input],
  walked:Math.hypot(m.command.movement.x,m.command.movement.y),cost:m.command.v}));
 const spent=dodges.reduce((n,v)=>n+v.cost,0);
 return {mode:d.result.mode,vigor:d.cfg.energy,outcome:d.arrival?'Superfície':v.dead?'KO':'Tempo limite',hp:v.hp,
  restored:!!d.reentered&&d.reentered.run===d.arrival.run&&d.reentered.floor===d.arrival.floor&&d.reentered.goal.every(([id,hp])=>d.arrival.goal.find(e=>e[0]===id)?.[1]===hp),
  initialDistance:d.first.stairs,remaining:atEnd,progress:d.first.stairs-atEnd,seconds:v.t-d.first.t,dodges,spent,finalVigor:v.v,
  unavailable:d.maneuvers.filter(m=>!m.command).length,potions:d.heals.length,firstHp:d.first.hp};
});
const f=n=>n.toFixed(1).replace('.',',');
const rows=results.map(r=>'| '+[r.mode,r.outcome,r.hp,f(r.seconds),f(r.progress),f(r.remaining),r.dodges.map(g=>g.dir+' '+f(g.walked)+' px').join(', ')||'—',r.spent,f(r.finalVigor)].join(' | ')+' |');
const note=['# O vigor muda a fuga de um cerco?',
 'Seis tentativas no Chromium começaram no mesmo cerco do andar 85, a 1.456 px da escada, com 90 PV, dez hostis próximos, o arco meteórico e a última poção já consumida. O arqueiro tinha 6,6 de vigor. Esperar para recuperar faria o combate avançar e comer mudaria o inventário. Assim, três cópias de laboratório receberam exatamente 116 de vigor, o máximo da ficha. O teste verificou a igualdade de todos os outros campos do save e das condições de entrada. A campanha principal permaneceu na sua própria partida.',
 'O piloto tentou esquivar assim que o cerco foi carregado, marcou a escada no mapa e voltou a tentar uma esquiva quando ficou praticamente imóvel por 1,8 segundos e já tinham transcorrido 2,2 segundos desde a última rota. A escolha de direção usou a mesma regra de procurar piso livre e espaço para pousar em todas as cópias. O avanço é a redução da distância em linha reta até a escada. Cada esquiva registrada abaixo foi aceita pelo jogo.',
 ['| Ensaio | Resultado | PV finais | Segundos | Avanço (px) | Faltou (px) | Esquivas e deslocamento | Vigor gasto | Vigor final |',
  '|---|---|---:|---:|---:|---:|---|---:|---:|',...rows].join('\n'),
 'Chegaram à superfície dois de três arqueiros em cada condição. As seis tentativas conseguiram executar todas as esquivas solicitadas no bloqueio. O vigor regenerado durante a travessia chegou a permitir uma segunda esquiva mesmo partindo de 6,6. Nas quatro chegadas, a reentrada preservou o estado do grupo.',
 'Na rodada anterior, três cópias do mesmo cerco usando a esquiva natural terminaram em KO. O movimento entre comandos e o fechamento do grupo continuam rodando no navegador. Em conjunto, as seis tentativas com vigor natural tiveram duas chegadas. Este teste compara a política de aguardar um bloqueio para esquivar. Não mede uso de esquivas preventivas ou de sprint.'];
if(fs.existsSync(path.join(out,'anuncio/resultado.md')))note.push('## Momento da esquiva','O apêndice mede as consequências de reagir ao Rasgo de Fase ou esperar o cerco fechar, em seis tentativas com o vigor natural. [Ver o ataque, as esquivas e o dano recebido](anuncio/resultado.md)');
fs.writeFileSync(path.join(out,'comparacao.json'),JSON.stringify({preparation,results},null,2));
fs.writeFileSync(path.join(out,'resultado.md'),note.join('\n\n')+'\n');
console.log(note[3]);
