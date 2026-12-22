'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),ritmo=require('../../ritmo-campanha');
module.exports=(s,arquivo,seed,reset)=>{
  const linhas=[],alvos=ritmo.stages.map(r=>'quests:finish:'+r[4]);
  const dados=q=>JSON.parse(JSON.stringify([q.day,q.hour,q.gold,q.bag,q.village.quests,q.village.flags,q.village.friend,q.village.rescue,q.adv.fragments,q.adv.carried,q.adv.ending,q.adv.floor,ritmo.phase(q)]));
  function recarregar(q,d){
    const antes=dados(q);
    assert.ok(Estado.salvar(q,'teste',d));
    const r=Estado.carregar('teste',d);
    assert.deepEqual(dados(r),antes);
    assert.deepEqual(r.adv.visited,JSON.parse(JSON.stringify(q.adv.visited)));
    return r;
  }
  return (id,agir)=>{
    if(id.startsWith('quests:')&&!alvos.includes(id))return agir(s);
    let raw;
    const d={getItem:()=>raw,setItem:(_,v)=>{raw=v;}};
    const n=seed(),fase=ritmo.phase(s),copia=recarregar(structuredClone(s),d);
    reset(n);
    const resultado=agir(copia),depois=recarregar(copia,d);
    reset(n);
    const real=agir(s);
    assert.equal(resultado,real);
    assert.deepEqual(dados(depois),dados(s),id);
    if(alvos.includes(id))assert.equal(ritmo.phase(depois),fase+1);
    if(id.startsWith('integrate:'))assert.ok(depois.adv.fragments.includes(id.split(':')[1]));
    if(id==='confirmEnding')assert.ok(depois.adv.ending);
    linhas.push({id,dia:s.day,fase,apos:ritmo.phase(depois)});
    fs.writeFileSync(arquivo('viradas.json'),JSON.stringify(linhas,null,2));
    return real;
  };
};
