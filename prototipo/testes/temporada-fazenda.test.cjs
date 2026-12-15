'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
for(const mod of ['aldeia','mochila','aventura','marcas','estado'])require('../'+mod);
const temporada=require('./temporada-fazenda.cjs');

test('Semeio fecha o caixa de 28 dias sem crédito, insumos injetados ou vendas externas',()=>{
  let saved,raw;
  const store={getItem:()=>raw,setItem:(_,v)=>{raw=v;}};
  const x=temporada({observar(s,row){
    assert.equal(s.day,row.dia+1);
    if(row.dia===28){assert.ok(Estado.salvar(s,'teste',store));saved=Estado.carregar('teste',store);}
  }});
  assert.deepEqual([x.dia,x.estacao,x.ouro],[29,'Brasa',380]);
  // No fim da estação faltam duas coletas de lenha para a cozinha (8 de vigor).
  // As três obras financiadas mantêm os prazos da rota anterior.
  assert.equal(x.diario.flatMap(d=>d.acoes).filter(k=>k.startsWith('v:animals:feed:')).length,41);
  assert.deepEqual(x.totais,{custos:2480,remessa:2760,sementes:460,construcoes:1300,racao:200,adocoes:520,vigor:1005});
  assert.deepEqual(x.obras,{coop:{inicio:8,entrega:10},expansion:{inicio:17,entrega:19},barn:{inicio:24,entrega:27}});
  assert.equal(x.diario.at(-1).madeira,20);
  assert.ok(x.diario.every(d=>d.acoes.filter(id=>id==='v:forest:wood').length<=2));
  assert.deepEqual([saved.gold,saved.day,saved.village.plots.length],[380,29,14]);
  assert.deepEqual(saved.village.homesBuilt,['coop','expansion','barn']);
  assert.deepEqual(Object.keys(saved.village.herd),['animal_chicken','animal_chicken#2','animal_goat','animal_goat#2']);
  assert.equal(x.diario.length,28);
  let balance=100;
  for(const d of x.diario){
    assert.equal(d.abertura,balance);
    assert.ok(d.acoes.every(id=>/^v:(plots|water|forest|bed|animals|buildings|shipping|workshop):/.test(id)||
      /^v:market:(wait|choose|shop:shop_(general_store|seeds_tools)|buy:item_seed_\w+|seed:item_seed_\w+)$/.test(id)));
    assert.equal(d.acoes.at(-1),'v:bed:sleep');
    balance+=d.remessa-d.custos;
    assert.equal(d.fechamento,balance);
  }
});

test('sementes de Semeio têm ritmos distintos e Thandra fica próxima das outras especialidades',()=>{
  const values={};
  for(const semente of ['wheat','carrot','moonbean','crystal_berry','thandra_wheat']){
    const x=temporada({rota:'base',semente});values[semente]=x.ouro;
    assert.equal(x.totais.custos,x.totais.sementes);
    assert.deepEqual(x.obras,{});
  }
  assert.deepEqual(values,{wheat:1806,carrot:1844,moonbean:2572,crystal_berry:2936,thandra_wheat:2924});
});

test('comparação anual mantém uma rota rural lucrativa sem cozinha e remunera o processamento',()=>{
  const balances={};
  for(const rota of ['base','coop','barn','expansion','kitchen','pantry','cabras','cheese','wine','greenhouse','adega','mista']){
    const x=temporada({rota,dias:112});
    balances[rota]=x.ouro;
    assert.equal(x.ouro,100+x.totais.remessa-x.totais.custos,rota);
    assert.equal(x.estacao,'Semeio');
    if(rota==='mista')assert.deepEqual(Object.keys(x.obras).sort(),Object.keys(Aldeia.blueprint).sort());
  }
  for(const id of ['coop','barn','expansion','kitchen','wine','greenhouse'])assert.ok(balances[id]>balances.base,id);
  assert.equal(balances.pantry,balances.kitchen-Aldeia.blueprint.pantry.gold);
  assert.ok(balances.cheese>balances.cabras);
  assert.ok(balances.adega>balances.kitchen);
});
