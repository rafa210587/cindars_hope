'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const D=require('./diagnostico50'),M=require('./motor');
const projeto=()=>structuredClone(require('./provas30/campo.json'));
test('Diagnóstico · caminhar, executar, inspecionar e reproduzir sem editar o projeto',()=>{
 const p=projeto(),copia=structuredClone(p),sim=D.criar(p);
 assert.ok(sim.alvos().some(o=>o.id==='horta'));
 assert.ok(sim.opcoes('horta').some(a=>a.id==='!b1'));
 const r=sim.executar('horta','!b1');
 assert.equal(r.passos,1);
 assert.ok(r.mudancas.some(a=>a.chave==='variaveis.plantio'&&a.depois===1));
 assert.ok(sim.estado().rastro.some(t=>t.includes('Plantar')));
 for(const id of ['!b2','!b3','!b4'])sim.executar('horta',id);
 assert.equal(sim.replay().igual,true);
 const rel=JSON.parse(JSON.stringify(sim.relatorio()));
 assert.equal(M.retomar(p,rel.comandos).vars.colheita,1);
 assert.equal(rel.replay.comandos,5);assert.deepEqual(p,copia);
});
test('Diagnóstico · varredura usa ramificações isoladas e não acrescenta comandos',()=>{
 const sim=D.criar(projeto()),antes=sim.estado();
 const a=sim.varrer();assert.ok(a.some(v=>v.id==='!b1'&&v.status==='executado'));
 assert.deepEqual(sim.estado(),antes);assert.equal(sim.relatorio().comandos.length,0);
 assert.throws(()=>sim.executar('horta','!b99'),/ausente/);assert.deepEqual(sim.estado(),antes);
 assert.throws(()=>sim.executar('inexistente'),/peça/);
});
test('Diagnóstico · rejeição de alvo distante, interior e rastros independentes',()=>{
 const p=structuredClone(require('./provas30/cabana.json')),sim=D.criar(p);
 sim.executar('cabana',':entrar');sim.executar('cabana',':cama');
 assert.equal(sim.estado().dia,2);assert.equal(sim.replay().igual,true);
 const r=sim.relatorio();r.estado.rastro.length=0;r.comandos.length=0;
 assert.ok(sim.relatorio().comandos.length>=2);assert.ok(sim.estado().rastro.length);
 assert.throws(()=>sim.executar('horta'));
});
test('Diagnóstico · invalida replay quando o ensaio avança e isola alterações externas',()=>{
 const p=projeto(),sim=D.criar(p);p.mapas.length=0;
 sim.replay();sim.executar('horta');assert.equal(sim.relatorio().replay,null);
 assert.equal(sim.replay().igual,true);
});

