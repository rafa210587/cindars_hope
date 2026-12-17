'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const T=require('./telas30'),E=require('./efeitos50');
function projeto(){
 const t=T.criar();
 t.telas[0].itens.push({tipo:'botao',x:5,y:5,w:20,h:10,acao:'diario',pagina:0,max:10,tamanho:16,cor:'#ff1100',fundo:'#111111',valor:'',alvo:'',texto:'Ler',tecla:'KeyI',pad:1});
 return {telas30:t,efeitos50:E.criar(),mapas:[{nome:'Sala',id:'mapa',objetos:[{id:'a'}]}]};
}
test('inventário, ficha e grimório usam os dados dos dois catálogos',()=>{
 const p=projeto();p.vida50={itens:[{id:'trigo',nome:'Trigo'}],habilidades:[{nome:'Pular'}]};
 p.rpg50={itens:[{nome:'Arco'}],talentos:[{nome:'Rajada',custo:5}]};
 const s={vida50:{bolsa:{trigo:2}},rpg50:{itens:[0,1],arma:1,aprendidos:[1]}};
 assert.deepEqual(T.linhas('inventario',p,s).map(i=>i.texto),['Arco × 1 ◆','Trigo × 2']);
 assert.deepEqual(T.linhas('grimorio',p,s),['Pular','◆ Rajada · 5 MP']);
 assert.ok(T.linhas('ficha',p,s).includes('Arco'));
});
test('atalho de teclado respeita foco e modificadores, controle dispara uma vez por pressão',()=>{
 const p=projeto();T.validar(p);
 let n=0;
 const div=()=>({style:{},replaceChildren(){},append(){},click(){this.onclick()}});
 global.document={getElementById:div,createElement:div};
 try{
   T.exibir(p,{},()=>n++);
   const evento={code:'KeyI',preventDefault(){}};
   assert.equal(T.tecla({...evento,repeat:true}),false);
   assert.equal(T.tecla({...evento,ctrlKey:true}),false);
   assert.equal(T.tecla({...evento,target:{matches:()=>true}}),false);
   assert.ok(T.tecla(evento));
   for(const pressed of [true,true,false,true])T.controle([{connected:true,buttons:[{}, {pressed}]}]);
   assert.equal(n,3);
 }finally{delete global.document}
 const widgets=p.telas30.telas[0].itens;widgets.push({...widgets[0]});assert.throws(()=>T.validar(p));
 widgets[1].tecla='KeyQ';assert.throws(()=>T.validar(p));
 widgets[1].pad=2;T.validar(p);
});
test('sequência respeita alvo e região, troca música, toca uma vez e restaura sem alterar o jogo',()=>{
 const p=projeto(),s={mapa:'mapa'},antes=structuredClone(s),log=[];
 const c=p.efeitos50.sequencias[0];Object.assign(c,{gatilho:'acao',alvo:'a',mapa:'mapa'});
 c.planos.push({...c.planos[0],som:'giro'});c.planos[0].trilha={melodia:'0 3 7',ritmo:200,onda:'sine'};E.validar(p);
 global.MusicaRotas={configurar:tr=>log.push(tr?.ritmo),efeito:k=>log.push(k)};
 const g={save(){},restore(){},fillRect(){}};
 try{
   const frame=t=>E.renderizar(g,p,s,t,640,480);
   E.sinal(p,s,{tipo:'acao',objeto:'b'});frame(0);assert.deepEqual(log,[]);
   E.sinal(p,s,{tipo:'acao',objeto:'a'});frame(0);frame(.2);frame(2);frame(2.1);frame(4);
   assert.deepEqual(log,[200,'coleta','giro',undefined]);assert.deepEqual(s,antes);
 }finally{delete global.MusicaRotas}
});
test('bloqueia planos com mídia ausente, comandos inválidos ou custo excessivo',()=>{
 for(const mod of [{sprite:'foo'},{duracao:0},{quantidade:999},{som:'sem'},{forma:'invalid'},{trilha:{}}]){
   const p=projeto();Object.assign(p.efeitos50.sequencias[0].planos[0],mod);assert.throws(()=>E.validar(p));
 }
});
