'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),R=require('./rotinas50'),M=require('./motor');
function exemplo(){
 const p=structuredClone(require('./provas30/cabana.json')),m=p.mapas[0];
 p.rotinas50=R.gerar(p,m);R.validar(p);
 return {p,m,a:p.rotinas50.brumdar};
}
test('Patrulha automática reserva a rota e conserva a posição ao retomar uma partida',()=>{
 const {p,m,a}=exemplo(),copia=structuredClone(p),s=M.iniciar(p);
 assert.deepEqual(a.pontos,[85,86]);assert.equal(R.adaptar(p,null,m),m);
 const log=[{tipo:'passo',i:70}];M.agir(p,s,log[0]);
 const v=R.adaptar(p,s,m);assert.notEqual(v,m);assert.equal(v,R.adaptar(p,s,m));
 assert.equal(v.objetos.find(o=>o.id==='brumdar').i,86);assert.deepEqual(p,copia);
 assert.equal(M.caminho(p,s,85),null);
 for(const i of M.caminho(p,s,86)){
   const cmd={tipo:'passo',i};M.agir(p,s,cmd);log.push(cmd);
 }
 assert.ok(M.opcoes(p,s,'brumdar').length);assert.deepEqual(s,M.retomar(p,log));
});
test('Calendário, turno noturno, pausa e espera para conversar',()=>{
 const {p,m,a}=exemplo();Object.assign(a,{inicio:21,fim:6,intervalo:1,pausa:1,dias:'1'});
 const s=M.iniciar(p),t=s.rotinas50.brumdar;
 R.passo(p,s,m);assert.equal(t.indice,0);
 s.passos50=12*14;R.passo(p,s,m);assert.equal(t.indice,1);
 R.passo(p,s,m);assert.equal(t.indice,1);s.pos=84;R.passo(p,s,m);assert.equal(t.indice,1);
 s.pos=70;R.passo(p,s,m);assert.equal(t.indice,0);
 s.dia=2;for(let i=0;i<4;i++)R.passo(p,s,m);assert.equal(t.indice,0);
});
test('Impede colisões, barreiras, início, soleiras e cruzamento de duas patrulhas',()=>{
 const {p,a,m}=exemplo();
 for(const t of [[85,85],[85,87],[85,84,83],[85,86,87,88,89,90,91]]){
   a.pontos=t;assert.throws(()=>R.validar(p));
 }
 a.pontos=[85,86];m.objetos.push({tipo:'pessoa',id:'morador',i:87});
 p.rotinas50.morador={...a,pontos:[87,86]};assert.throws(()=>R.validar(p));
 const ponte={id:'m',w:5,h:3,piso:'##.##.....#####',objetos:[{tipo:'pessoa',id:'guarda',i:2}]};
 const q={mapas:[ponte],inicio:{mapa:'m',i:5},rotinas50:{guarda:{...a,pontos:[2,7]}}};
 assert.throws(()=>R.validar(q),/circulação/);delete q.rotinas50;assert.deepEqual(R.gerar(q,ponte),{});
 const vila={id:'m',w:5,h:4,piso:'.'.repeat(20),objetos:[{tipo:'pessoa',id:'guarda',i:11},{tipo:'peca',id:'casa',i:7}]};
 q.mapas=[vila];q.rotinas50={guarda:{...a,pontos:[11,12]}};q.casas30={casa:require('./casas30').criar(true)};assert.throws(()=>R.validar(q),/portas/);
});
