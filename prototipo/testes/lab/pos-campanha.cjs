'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {preparar}=require('./preparo.cjs'),lutar=require('./luta.cjs');
const P=require('../../piso-caverna');
require('../../fazenda-visual');
const pasta=process.argv[2];
const livre=process.argv.includes('--livre');
const dados=JSON.parse(fs.readFileSync(path.join(pasta,livre?'final.json':'decisao.json')));
const leitor=livre&&require('./leitura.cjs')(dados.rel.mundo);
if(livre)assert.ok(dados.rel.descoberta?.final);
const resultados=[];
function jogar(fim,r){
  let {bruto,rng,rel}=structuredClone(dados);
  const store={getItem:()=>bruto,setItem:(_,valor)=>bruto=valor};
  Math.random=()=>((rng=(Math.imul(1664525,rng)+1013904223)>>>0)/4294967296);
  const build=require('./classes.cjs').estrategia(rel.classe,rel.perfil);
  if(rel.comportamento)build.comportamento=require('./comportamento.cjs')(rel.comportamento.nome,rel.mundo,rel);
  let s=Estado.carregar('teste',store);
  const log=t=>fs.appendFileSync(path.join(pasta,fim+'.txt'),s.day+' · '+t+'\n');
  const agir=id=>{const msg=Estado.dispatch(s,id);log(id+' · '+msg);return msg;};
  function reload(){
    Mochila.sync(s);
    assert.ok(Estado.salvar(s,'teste',store));
    s=Estado.carregar('teste',store);
    assert.equal(s.adv.ending,fim);
    require('./conclusao.cjs')(s,fim);
  }
  function amanhecer(){
    s.scene='farm';s.house=null;
    const dia=s.day;
    agir('v:bed:sleep');
    assert.equal(s.day,dia+1);
    if(s.hour<11)Estado.tempo(s,11-s.hour);
    for(let p;(p=Continuidade.current(s));){
      const opcoes=p.options.filter(([k])=>k!=='fence'||s.bag.item_material_wood>=2);
      const key=livre?opcoes[leitor.escolher(p.line,opcoes.map(x=>x[1]))][0]:({watch:'leave',sale:'alloy',dario:'farm'})[p.id]||'next';
      assert.ok(Continuidade.answer(s,p.id,key),p.id);
      if(livre)r.escolhas.push({titulo:p.title,resposta:opcoes.find(x=>x[0]===key)[1]});
      r.cenas.push(p.id);log(p.id+' · '+key);
    }
  }
  r.decisao=s.day;
  if(!livre){
    assert.ok(!s.adv.ending&&s.village.continuity.hope&&s.village.quests.mq_act4_04_broken_remembrance.done);
    s.scene='town';
    agir('av:ending:'+fim);agir('av:confirmEnding');
    require('./historia.cjs')(s,log);
  }
  reload();
  r.diario=true;
  amanhecer();
  assert.ok(s.village.epilogue.house);
  s.scene='town';
  const {barrier,corruption=0}=s.adv,agua=s.bag.item_consumable_agua_viva||0;
  const resposta=agir('av:aftermath');
  if(/Mochila cheia/.test(resposta)){
    assert.notEqual(s.adv.epilogueDay,s.day);
    assert.equal(s.adv.corruption||0,corruption);
    s.scene='farm';
    require('./preparo.cjs').guardarPresentes(s,log);
    s.scene='town';
    agir('av:aftermath');
    r.retentativa=true;
  }
  assert.equal(s.adv.epilogueDay,s.day);
  assert.match(agir('av:aftermath'),/amanhã/);
  if(fim==='protect'){
    assert.equal(s.bag.item_consumable_agua_viva,agua+1);
    if(/Mochila cheia|Libere espaço na mochila/.test(agir('v:shrine:seeds'))){
      assert.notEqual(s.village.epilogue.seeds,s.day);
      s.scene='farm';
      require('./preparo.cjs').guardarPresentes(s,log);
      s.scene='town';
      agir('v:shrine:seeds');
      r.retentativaSementes=true;
    }
    assert.equal(s.village.epilogue.seeds,s.day);
    assert.ok(!Aldeia.actions(s,'shrine').some(x=>x.id==='v:shrine:seeds'&&!x.disabled));
  }else if(fim==='seal'){
    assert.ok(s.adv.sealNext&&s.adv.barrier===barrier+30);
  }else{
    assert.equal(s.adv.corruption,corruption+1);
    if(!livre){
      const saldo=s.gold;
      agir('v:shrine:sell');assert.equal(s.gold,saldo+80);
    }
  }
  amanhecer();
  if(fim==='seal')assert.ok(s.village.epilogue.report);
  reload();r.beneficio=true;
  for(let i=0;i<24&&!s.adv.branchDone;i++){
    preparar(s,log,build);
    s.scene='town';s.house=null;
    agir('av:ithryndor');
    const a=s.adv;
    if(a.branchDone)break;
    const e=a.visited[a.run+'-101'].enemies.find(x=>x.type==='boss_ithryndor');
    assert.ok(e&&s.scene==='cave','Arena indisponível');
    const inicio=a.clock,pv=e.hp,vigor=s.energy,vida=s.hp,pocoes=rel.pocoes;
    const outros=a.visited[a.run+'-101'].enemies.filter(x=>x!==e&&x.hp>0&&!x.sealed).length;
    lutar(s,e,log,build,rel);
    r.combates.push({pv,faseFinal:e.phase,restante:e.hp,vida,vidaFinal:s.hp,vigor:Math.round(vigor),vigorFinal:Math.round(s.energy),
      outros,pocoes:rel.pocoes-pocoes,segundos:Math.round(a.clock-inicio)});
    r.pv.push(e.hp);
    assert.ok(!a.dead,'Derrota contra Ithryndor');
    Object.assign(s,P.patamar('ascent'));
    agir('av:surface');assert.equal(s.scene,'farm');
    if(!a.branchDone)amanhecer();
  }
  assert.ok(s.adv.branchDone,'Limite de tentativas contra Ithryndor');
  assert.ok(Continuidade.answer(s,'dragon','next'));
  r.cenas.push('dragon');
  reload();
  assert.ok(s.adv.branchDone&&s.village.epilogue.dragon&&(livre?!!s.village.epilogue.dario:s.village.epilogue.dario==='farm'));
  assert.ok(!Continuidade.current(s));
  r.dia=s.day;r.ouro=s.gold;r.ok=true;
  fs.writeFileSync(path.join(pasta,fim+'.json'),bruto);
}
for(const fim of livre?[dados.rel.final]:['protect','seal','use']){
  const r={fim,...(livre?{escolhas:[]}:{}),cenas:[],combates:[],pv:[],ok:false};
  fs.writeFileSync(path.join(pasta,fim+'.txt'),'');
  try{jogar(fim,r);}catch(e){r.erro=e.message;console.error(e.stack);process.exitCode=1;}
  resultados.push(r);
}
fs.writeFileSync(path.join(pasta,'pos.json'),JSON.stringify(resultados,null,2));
console.log(pasta,resultados.map(r=>[r.fim,r.ok,r.dia,r.pv.length]));
