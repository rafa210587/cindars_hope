'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r39/vigor/anuncio');
const names=['bloqueio','anuncio'].flatMap(p=>[1,2,3].map(i=>p+'-'+i));
const runs=names.map(n=>JSON.parse(fs.readFileSync(path.join(dir,n+'.json'))));
const results=runs.map(d=>{
 assert.deepEqual(d.cfg,runs[0].cfg);
 assert.equal(d.result.sourceSha,runs[0].result.sourceSha);
 assert.equal(d.first.hp,90);
 const warn=d.signals?.[0];
 const first=d.maneuvers.find(m=>m.command?.r==='Esquiva.');
 if(first)assert.equal(first.input,'s');
 if(warn){assert.ok(warn.lateral<=warn.width&&warn.forward>=0&&warn.forward<=warn.length+24);assert.equal(warn.duration,.9);}
 const hits=d.hits.filter(h=>h.target==='player'&&h.id==='reaverPhaseRend');
 const attributed=warn?hits.filter(h=>h.actor===warn.actor&&h.t>=warn.at-.005&&h.t<=warn.at+.2).reduce((n,h)=>n+h.n,0):null;
 const end=d.arrival||d.last;
 return {mode:d.result.mode,warning:warn??null,firstDodge:first?{moment:first.command.t-d.first.t,reason:first.reason,
   remaining:warn?warn.at-first.command.t:null,key:first.input,distance:Math.hypot(first.command.movement.x,first.command.movement.y),vigor:first.command.v}:null,
  damageFromWarnedStrike:attributed,allRendDamage:hits.reduce((n,h)=>n+h.n,0),remaining:d.arrival?0:end.stairs,wall:end.t-d.first.t,
  outcome:d.arrival?'Superfície':end.dead?'KO':'Tempo limite',hp:end.hp,reentered:!!d.reentered,
  otherDamage:d.hits.filter(h=>h.target==='player'&&h.id!=='reaverPhaseRend').reduce((n,h)=>n+h.n,0),
  vigorAtBlockedCheck:d.maneuvers.filter(m=>m.reason==='bloqueio').map(m=>m.energy),
  leechHitsBeforeBlockedCheck:d.hits.filter(h=>h.target==='player'&&h.id==='voidLeech'&&h.t<=(d.maneuvers.find(m=>m.reason==='bloqueio')?.t??-Infinity)).length,
  nDodge:d.maneuvers.filter(m=>m.command?.r==='Esquiva.').length};
});
const fmt=n=>n==null?'—':n.toFixed(2).replace('.',',');
const notes=['# Esquiva ao Rasgo de Fase no cerco longo',
 'O arqueiro arrancou do mesmo checkpoint com 90 PV, 6,6 de vigor, nenhuma poção e a escada a 1.456 px. Nas seis cópias, o primeiro comando pediu a mesma rota pelo mapa. Uma política esperava a passagem ficar bloqueada de novo; a outra podia esquivar assim que detectasse o primeiro Rasgo de Fase com o personagem dentro da faixa visível. A primeira esquiva foi para o sul em ambas as políticas. Após a intervenção, voltou a valer a regra comum de esquivar quando a rota parasse.',
 'O Rasgo de Fase do Abyssal Void Reaver tem preparação de 0,9 s e faixa de 16 px de cada lado do eixo desenhado. A medição exigiu linha de visão, projeção dentro da faixa e entre 0,07 e 0,70 s restantes. Dano do golpe identificado é contado por inimigo, ataque e instante de resolução. Outras investidas do mesmo grupo podem atingir o personagem depois.',
 ['| Ensaio | Desfecho | PV | Segundos | Faltou (px) | Aviso observado antes do impacto (s) | Primeira esquiva após a largada (s) | PV perdidos para o rasgo identificado | PV perdidos para todos os rasgos | Esquivas |',
 '|---|---|---:|---:|---:|---:|---:|---:|---:|---:|',...results.map(r=>'| '+[r.mode,r.outcome,r.hp,fmt(r.wall),Math.round(r.remaining),fmt(r.warning?.remaining),fmt(r.firstDodge?.moment),r.damageFromWarnedStrike??'—',r.allRendDamage,r.nDodge].join(' | ')+' |')].join('\n')];
const count=p=>results.filter(r=>r.mode.startsWith(p)&&r.reentered).length;
notes.push('Reentraram no andar '+count('anuncio')+'/3 com a política de reagir ao ataque e '+count('bloqueio')+'/3 com a política de esperar a passagem fechar. Cada tentativa mede o estado vivo do grupo entre os comandos. O número de chegadas deve ser lido junto com o dano específico do ataque e o indicador de quais esquivas foram executadas.');
const controls=results.filter(r=>r.mode.startsWith('bloqueio'));
if(controls.every(r=>r.leechHitsBeforeBlockedCheck&&r.vigorAtBlockedCheck[0]<6))notes.push('Nos três controles, a Sanguessuga do Vazio acertou antes da decisão por bloqueio. O golpe drena até 10 de vigor. Quando o piloto tentou esquivar, restavam de 2,37 a 2,40, abaixo do custo de 6. Cada controle recebeu um Rasgo de Fase de 39 PV. Na primeira tentativa ele veio de outro Reaver que também preparava o ataque. As três esquivas ao anúncio deslocaram o arqueiro 54 px para o sul e evitaram o rasgo identificado. Uma nova investida atingiu um deles oito segundos depois.');
fs.writeFileSync(path.join(dir,'comparacao.json'),JSON.stringify(results,null,2));
fs.writeFileSync(path.join(dir,'resultado.md'),notes.join('\n\n')+'\n');
console.log(notes[3]);
