'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const M=require('./motor'),B=require('./mochila53'),R=require('./rpg50');
const base=require('./provas51/cindar50.json'),original=require('./evidencia/51-partida-town.json');
const p={...base,mochila53:B.padrao(2)};
const cmd=(acao,item,extra={})=>({tipo:'mochila53',acao,item,...extra});
test('53 · inventário aproveita o saldo compartilhado e equipa sem duplicar',()=>{
 B.validar(p);
 const s=M.iniciar(base),mapa=B.catalogo(p,s);
 assert.equal(mapa.get('item_seed_wheat').n,4);assert.equal(B.grade(p,s).length,40);
 assert.equal(B.grade(p,s).filter(t=>t?.id==='item_seed_wheat').length,1);
 assert.equal(B.postos(p,s,mapa.get('oficina_1')).length,0);
 B.agir(p,s,cmd('equipar','oficina_1'));assert.equal(s.rpg50.arma,2);
 B.agir(p,s,cmd('equipar','oficina_2'));assert.equal(s.rpg50.armadura,3);
 B.agir(p,s,cmd('retirar','oficina_1'));assert.equal(s.rpg50.arma,0);
 s.rpg50.vida-=10;B.agir(p,s,cmd('usar','oficina_3'));
 assert.equal(s.rpg50.vida,98);assert.equal(s.vida50.bolsa.oficina_3,1);
});
test('53 · atalhos e pilhas de uma gravação original sem duplicar saldos',()=>{
 const s=M.retomar(base,[M.origem51(base,original)]);
 const v=B.extrair(p,original);assert.deepEqual(B.extrair(p,v),v);
 B.aplicar(p,s,v);const g=B.grade(p,s);
 for(const [i,b] of original.pack.entries())if(b){assert.equal(g[i].id,b.id);assert.equal(g[i].qtd,b.n)}
 const arma='arsenal/'+s.rpg50.heranca.direita;
 B.agir(p,s,cmd('guardar52',arma));assert.equal(s.rpg50.heranca.direita,null);
 B.agir(p,s,cmd('direita52',arma));assert.equal(s.rpg50.heranca.direita,arma.split('/')[1]);
 B.agir(p,s,cmd('atalho',arma,{indice:2}));assert.equal(s.mochila53.atalhos[2],arma);
 B.agir(p,s,cmd('atalho',arma,{indice:2}));assert.equal(s.mochila53.atalhos[2],null);
 B.aplicar(p,s,{pack:[{id:g[0].id,n:5000},{id:g[0].id,n:5000}]});
 assert.equal(B.grade(p,s).filter(t=>t?.id===g[0].id).reduce((n,t)=>n+t.qtd,0),4);
});
test('53 · o botão de consumo usa a transação de Vida',()=>{
 const s=M.iniciar(base),id='item_consumable_agua_viva';
 s.vida50.bolsa[id]=1;const fome=s.vida50.fome;
 B.agir(p,s,cmd('consumir',id));
 assert.equal(s.vida50.bolsa[id],0);assert.equal(s.vida50.fome,fome+20);
});
test('53 · ações desativadas e serviços externos não escapam pelo inventário',()=>{
 const q={...p,mochila53:B.padrao(2)},s=M.iniciar(base),antes=structuredClone(s);
 q.mochila53.botoes.equipar='';
 for(const acao of ['equipar','reparar','comprar','vender','restaurar52','fabricar','consumir','usar'])assert.throws(()=>B.agir(q,s,cmd(acao,'oficina_1')));
 for(const acao of ['comprar','vender','reparar','fabricar'])assert.throws(()=>R.bolsa(q,s,{acao,id:2}));
 assert.throws(()=>B.agir(q,s,cmd('atalho','oficina_1',{indice:6})));
 assert.deepEqual(s,antes);assert.throws(()=>B.validar({...p,mochila53:{...p.mochila53,colunas:0}}));
});

test('53 · comandos da mochila preservam estado e atalhos no replay de partida nova e migrada',()=>{
 for(const log of [[],[M.origem51(p,original)]]){
   const s=M.retomar(p,log);
   const inv=B.catalogo(p,s),arma=Array.from(inv.values()).find(t=>t.tipo==='arma'&&(!t.legado||t.equipado));
   const a=cmd('atalho',arma.id,{indice:1}),b=cmd(arma.legado?'guardar52':'equipar',arma.id);
   for(const k of [a,b]){M.agir(p,s,k);log.push(k)}
   assert.equal(s.mochila53.atalhos[1],arma.id);
   assert.deepEqual(M.retomar(p,JSON.parse(JSON.stringify(log))),s);
   const antes=structuredClone(s);assert.throws(()=>M.agir(p,s,cmd('comprar',arma.id)));
   assert.deepEqual(s,antes);
 }
});
test('53 · venda via posto próximo exige alcance e usa o comando normal de RPG',()=>{
 const s=M.iniciar(p),m=M.mapa(p,s),o=m.objetos.find(o=>o.id==='canteiro');
 for(const i of M.caminho(p,s,o.i))M.agir(p,s,{tipo:'passo',i});
 const item=B.catalogo(p,s).get('oficina_1');
 const venda=B.postos(p,s,item).find(x=>x.cmd.acao==='vender');assert.ok(venda);
 assert.equal(venda.cmd.tipo,'rpg50');
 const antes=s.moedas;
 M.agir(p,s,venda.cmd);
 assert.equal(s.moedas,antes+Math.floor(item.valor/2));assert.ok(!B.catalogo(p,s).has(item.id));
});

