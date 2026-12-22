'use strict';
// Reproduz a troca de formato usando os checkpoints reais do laboratório.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
require('./preparo.cjs');
const concluir=require('./conclusao.cjs'),expedicao=require('../../engine/ventos/expedicao52.js');
const dir=process.argv[2]||'Library/maturidade-web';
const rows=[];
for(const [seed,fim] of [[192,'protect'],[441,'seal'],[713,'use']]){
  for(const nome of ['inicio','antes-do-dragao','final']){
    const origem=JSON.parse(fs.readFileSync(path.join(dir,String(seed),nome+'.json'),'utf8')).bruto;
    let raw=origem;
    const disk={getItem:()=>raw,setItem:(_,v)=>{raw=v;}};
    const s=Estado.carregar('teste',disk);
    assert.ok(s);
    const antes=structuredClone(s.adv.visited);
    assert.ok(Estado.salvar(s,'teste',disk));
    const copia=Estado.carregar('teste',disk);
    assert.deepEqual(copia.adv.visited,antes);
    assert.deepEqual(copia.adv.fragments,s.adv.fragments);
    assert.deepEqual(copia.village.quests,s.village.quests);
    assert.deepEqual(copia.bag,s.bag);
    if(nome==='final'){
      concluir(copia,fim);
      assert.deepEqual(expedicao.abrir(JSON.parse(raw).adv.visited,101),antes);
    }
    rows.push({seed,nome,dia:s.day,andar:s.adv.floor,antes:origem.length,depois:raw.length});
  }
}
console.table(rows);
