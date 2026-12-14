'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r38/provisoes/esquiva');
const get=id=>JSON.parse(fs.readFileSync(path.join(dir,id+'.json')));
const suffix=process.argv[3]==='longe'?'-longe':'';
const modes=['rota','esquiva'].flatMap(p=>[1,2,3].map(n=>'cerco-'+p+suffix+'-'+n));
const runs=modes.map(get),cfg=runs[0].cfg;
const originName=process.argv[2];
const origin=get(originName+'-origem'),snapshot=get(originName+'-comum');
for(const d of runs){
 assert.equal(d.result.sourceSha,runs[0].result.sourceSha);
 assert.deepEqual(d.cfg,cfg);
 assert.equal(d.cfg.hp,snapshot.hp);
 assert.deepEqual(d.cfg.pos,[snapshot.x,snapshot.y]);
 assert.equal(d.cfg.stock.item_consumable_potion_hp_small||0,0);
 assert.equal(d.cfg.weapon,snapshot.adv.right);
 assert.deepEqual(d.cfg.roster.map(e=>e.slice(0,4)),snapshot.adv.visited['188-85'].enemies.map(e=>[e.id,e.hp,e.x,e.y]));
}
const keys={w:'norte',s:'sul',a:'oeste',d:'leste'};
const results=runs.map(d=>{
 const exit=d.arrival||d.last,turns=d.maneuvers.flatMap(m=>m.command?.r==='Esquiva.'?[{key:m.input,dir:keys[m.input],cost:m.command.v,
  dx:m.command.movement.x,dy:m.command.movement.y,pixels:Math.hypot(m.command.movement.x,m.command.movement.y)}]:[]);
 return {id:d.result.mode,arrived:!!d.arrival,returned:!!d.reentered,ko:exit.dead,firstHp:d.first.hp,hp:exit.hp,remaining:d.arrival?0:exit.stairs,seconds:exit.t-d.first.t,
  vigor:turns.reduce((n,t)=>n+t.cost,0),healthChange:exit.hp-cfg.hp,turns,
  sameGroup:d.reentered?d.arrival.goal.every(([id,hp])=>d.reentered.goal.find(e=>e[0]===id)?.[1]===hp):null};
});
const fmt=n=>n.toFixed(1).replace('.',',');
const report=['# Esquivar ou repetir a rota quando o grupo fecha a passagem',
 'O arqueiro entrou no andar 85 com três poções. Depois de consumir a terceira, marcou a escada no mapa. O jogo foi salvo ao detectar menos de seis pixels de deslocamento em 1,8 s na rota. Foram usadas seis cópias desse instante, com a mesma posição, inimigos, PV, equipamentos e vigor. O bloqueio ocorreu a '+Math.round(origin.blocked.stairs)+' px da escada, com '+origin.blocked.hp+' PV e '+origin.blocked.pressure+' hostis visíveis a até 180 px.',
 'O controle repetiu a rota no mapa. A outra política pressionou uma direção e Espaço quando a esquiva estava disponível, depois retomou a mesma rota. A direção favoreceu espaço livre para pousar e avanço para a escada. As duas políticas voltaram a agir após novo bloqueio. Cada distância abaixo mede o deslocamento durante a ação de esquiva, excluindo a caminhada.',
 ['| Ensaio | Resultado | Segundos | PV do primeiro comando → fim | Restante até a escada (px) | Direção e deslocamento de cada esquiva | Vigor gasto nas esquivas |',
 '|---|---|---:|---:|---:|---|---:|',
 ...results.map(r=>'| '+[r.id,r.arrived?'Chegou e reentrou':r.ko?'KO':'Tempo limite',fmt(r.seconds),r.firstHp+' → '+r.hp,Math.round(r.remaining),
 r.turns.map(t=>t.dir+' '+fmt(t.pixels)+' px').join(', ')||'—',r.vigor].join(' | ')+' |')].join('\n'),
 'As três repetições por política usam o mesmo cerco. Ao abrir a cena os ataques em andamento podem atingir o arqueiro antes do primeiro comando. A tabela registra os PV já observados nesse instante. O resultado descreve o efeito do comando nessa formação, sem estimar uma probabilidade geral de fuga.'];
const outcome=p=>{const a=results.filter(r=>r.id.includes(p));return a.filter(r=>r.arrived).length+'/'+a.length;};
report.push('Chegaram à superfície e reentraram no andar '+outcome('rota')+' com a rota sozinha e '+outcome('esquiva')+' com esquiva no bloqueio. As tentativas encerradas por KO estão identificadas na tabela.');
fs.writeFileSync(path.join(dir,'comparacao'+suffix+'.json'),JSON.stringify({origin:originName,results},null,2));
fs.writeFileSync(path.join(dir,'resultado'+suffix+'.md'),report.join('\n\n')+'\n');
console.log(report[3]);
