'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const C=require('./profundezas50'),M=require('./motor'),R=require('./rotas');
function partida(ajustes={}){
 const p=structuredClone(require('./provas30/campo.json')),o=p.mapas[0].objetos.find(o=>o.id==='rocha');
 p.profundezas50=Object.assign(C.padrao(o.id),ajustes);
 const s=M.iniciar(p),log=[];
 const rodar=c=>{const r=M.agir(p,s,c);log.push(c);return r};
 const acao=(acao,dados={})=>rodar({tipo:'profundezas50',objeto:o.id,acao,...dados});
 return {p,s,log,acao,rodar,o};
}
test('120 níveis usam densidade canônica e apenas posições livres, únicas e conectadas',()=>{
 const {p}=partida({niveis:120});
 for(let n=1;n<=120;n++){
   const q=C.gerar(p,721,n),d=C.caminhos(q.piso,q.entrada);
   assert.deepEqual(q,C.gerar(p,721,n));
   const pos=[q.entrada,q.saida,...q.inimigos.map(o=>o.i),...q.recursos.map(o=>o.i)];
   assert.equal(new Set(pos).size,pos.length);assert.ok(pos.every(i=>d.has(i)));
   assert.equal(q.inimigos.length,C.densidade(n,q.seed));
   assert.ok(q.inimigos.length>=16+Math.floor(n/12)&&q.inimigos.length<=Math.min(44,32+Math.floor(n/8)));
   assert.ok(q.recursos.length>=4&&q.recursos.length<=10);
 }
});
test('alcance, avanço, retorno, extração, abate e ida à superfície preservam snapshots',()=>{
 const {p,s,log,acao,rodar,o}=partida({ataque:100});
 assert.throws(()=>acao('entrar'));
 for(const i of M.caminho(p,s,o.i))rodar({tipo:'passo',i});
 assert.ok(M.opcoes(p,s,o.id).some(v=>v.id==='profundezas50'));
 acao('entrar');const r=s.profundezas50;
 const q=r.visitas[1];assert.ok(log.at(-1).quadro);
 acao('minerar');acao('atacar');assert.equal(r.abates,1);
 assert.ok(q.recursos.some(v=>!v.quantidade));assert.ok(q.inimigos.some(v=>!v.hp));
 const estado=structuredClone(q);
 acao('descer');acao('minerar');const segundo=structuredClone(r.visitas[2]);acao('subir');assert.equal(r.visitas[1],q);
 assert.deepEqual(r.visitas[1],estado);
 acao('descer');assert.deepEqual(r.visitas[2],segundo);acao('sair');acao('entrar');
 assert.deepEqual(r.visitas[1],estado);assert.equal(r.maximo,2);assert.equal(r.semente,p.profundezas50.semente);
 assert.equal(log.filter(c=>c.quadro).length,2);
 assert.deepEqual(R.retomar(p,JSON.parse(JSON.stringify(log))),s);
 const falso=structuredClone(log);falso.find(c=>c.quadro).quadro.inimigos[0].hp=0;
 assert.throws(()=>R.retomar(p,falso),/Snapshot/);
});
test('chefes, catálogo, XP, item de bolsa e bloqueio de saída',()=>{
 const {p,s}=partida({intervaloChefe:1,niveis:2,recurso:'gema',ataque:999});
 p.vida50={itens:[{id:'gema'}],inimigos:[{id:'k',nome:'Sentinela',hp:70,dano:4,defesa:5,xp:90,faixa:1,chefe:1}]};
 s.vida50={xp:0,bolsa:{}};
 const r=s.profundezas50,ir=(acao,dados)=>C.agir(p,s,{tipo:'profundezas50',objeto:'rocha',acao,...dados});
 ir('entrar');ir('minerar');assert.equal(s.vida50.bolsa.gema,s.profundezas50.minerado);assert.ok(s.vida50.bolsa.gema>0);
 assert.throws(()=>ir('descer'),/guardião/);
 ir('atacar',{i:r.visitas[1].inimigos[0].i});assert.equal(s.vida50.xp,90);
 ir('descer');ir('atacar',{i:r.visitas[2].inimigos[0].i});assert.equal(r.chefes,2);assert.equal(r.concluida,true);
 ir('subir');assert.equal(r.visitas[1].inimigos[0].hp,0);
});
test('derrota encerra expedição e troca a semente apenas uma vez',()=>{
 const {p,s}=partida({ataque:1,vitalidade:1}),r=s.profundezas50;
 const ir=acao=>C.agir(p,s,{tipo:'profundezas50',objeto:'rocha',acao});
 ir('entrar');const q=r.visitas[1],seed=r.semente;
 ir('atacar');assert.equal(r.nivel,0);assert.equal(r.derrotas,1);assert.deepEqual(r.visitas,{});
 ir('entrar');assert.notEqual(r.semente,seed);assert.notEqual(q.layoutHash,r.visitas[1].layoutHash);
});
