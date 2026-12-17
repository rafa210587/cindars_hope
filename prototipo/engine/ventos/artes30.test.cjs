'use strict';
const A=require('./artes30'),test=require('node:test'),assert=require('node:assert/strict');
function preparar(){
 const p={artes30:A.criar()},s=A.folha('s1',3,2),r=A.rig('s1');
 p.artes30.sprites.push(s);p.artes30.rigs.player=r;
 const chave=(a,e='')=>({peso:1,evento:e,angulos:[a]});
 const c={estado:'idle',nome:'Rotação',curva:'linear',segundos:1,chaves:[chave(0,'giro'),chave(90,'passo')]};
 r.clipes.push(c);
 return {p,s,r,c};
}
function contexto(){
 const calls=[],stack=[];
 return {calls,globalAlpha:1,save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()},scale(){},translate(){},
 rotate(v){calls.push(v)},fillRect(x,y){calls.push([this.fillStyle,this.globalAlpha,x,y])}};
}
test('sprites animados conservam camadas, opacidade e transparência',()=>{
 const {p,s}=preparar(),g=contexto();
 s.quadros[0][0].pixels[0]='#bb3366';
 s.quadros[0].push({nome:'Vidro',pixels:{5:'#acddff80'},alpha:40});
 s.quadros.push([{nome:'Ponto',alpha:100,pixels:{1:'#000000'}}]);
 A.validar(p);
 assert.equal(A.sprite(g,p,s.nome,0,0,0),true);
 assert.deepEqual(g.calls,[['#bb3366',1,0,0],['#acddff80',.4,2,1]]);
 A.sprite(g,p,'s1',0,0,.17);assert.deepEqual(g.calls.at(-1),['#000000',1,1,0]);
 assert.equal(A.sprite(g,p,'ausente',0,0),false);
});
test('IK limita a raiz, alcança alvo de dois ossos e não altera o original',()=>{
 const r=A.rig('s1');r.ossos.push(A.osso(0));r.ossos[0].min=r.ossos[0].max=0;
 const orig=[0,0],a=A.ik(r,orig,1,16,-16),b=A.calcular(r,a);
 assert.deepEqual(orig,[0,0]);assert.equal(a[0],0);
 assert.ok(Math.hypot(b[1].x-16,b[1].y+16)<.06);
 r.ossos[1].max=20;assert.equal(A.ik(r,orig,1,16,-16)[1],20);
});
test('linha do tempo, mistura e disparos respeitam chaves e estados',()=>{
 const {p,r,c}=preparar(),g=contexto(),sons=[];
 r.clipes.push({...c,estado:'walk',chaves:[{peso:1,evento:'coleta',angulos:[0]}]});
 A.validar(p);assert.deepEqual(A.amostra(r,c,.25).angulos,[45]);
 const frame=(t,estado)=>A.desenhar(g,p,'player',0,0,t,estado,'down',n=>sons.push(n));
 frame(0);frame(.1);frame(.5);frame(.5);frame(.6,'walk');
 assert.equal(g.calls.at(-1),Math.PI/2);frame(.8,'walk');assert.equal(g.calls.at(-1),0);
 assert.deepEqual(sons,['giro','passo','coleta']);
});
test('rejeita pais cíclicos, referências quebradas e pixels inválidos',()=>{
 for(const alterar of [({r})=>r.ossos[0].pai=0,({r})=>r.ossos[0].arte='nada',({s})=>s.quadros[0][0].pixels[6]='#acacac',({s})=>s.quadros[0][0].pixels[2]='url(fake)',({c})=>c.chaves[0].evento='hack',({c})=>c.segundos=0]){
   const dados=preparar();alterar(dados);assert.throws(()=>A.validar(dados.p));
 }
});
test('transição específica sobrescreve mistura e espelha encaixe',()=>{
 const {p,r}=preparar(),g=contexto();
 r.clipes.push({estado:'walk',nome:'Inclinar',segundos:1,curva:'corte',chaves:[{peso:1,evento:'',angulos:[90]}]});
 r.transicoes={'idle>walk':0};A.validar(p);
 A.desenhar(g,p,'player',0,0,0,'idle');A.desenhar(g,p,'player',0,0,.15,'walk');
 assert.equal(A.encaixes(p,'player',50,0,'left')[0].x,2);
 assert.equal(A.encaixes(p,'player',50,0,'right')[0].x,98);
 r.transicoes['walk>idle']=-1;assert.throws(()=>A.validar(p));
});
