'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const os=require('node:os'),fs=require('node:fs'),path=require('node:path');
const {criar,catalogo}=require('./criar.cjs');
const {validar,aplicar,novo}=require('./classico');
test('catálogo real · edita quatro domínios sem substituir campos específicos ou tags de estoque',()=>{
  const base=catalogo(),d=novo();
  validar({...d,...base},base);
  const loja=Object.keys(base.shops)[0], item=Object.keys(base.shops[loja].stock)[0];
  d.items[item]={name:'Lâmina azul',value:83};
  d.recipes.recipe_arcane_robe={qty:3,ingredients:{[item]:2}};
  d.people.npc_alaric={hello:'Boa noite!'};
  d.shops[loja]={stock:{[item]:[7,1,45]},sell:.74};
  validar(d,base);
  const runtime=structuredClone(base);
  runtime.dialogues={npc_alaric:{node_greeting:{text:'antes'}}};
  runtime.shops[loja].stock[item].push('vip');
  aplicar(d,runtime);
  assert.equal(runtime.items[item].name,'Lâmina azul');
  assert.equal(runtime.recipes.recipe_arcane_robe.qty,3);
  assert.equal(runtime.dialogues.npc_alaric.node_greeting.text,'Boa noite!');
  assert.deepEqual(runtime.shops[loja].stock[item],[7,1,45,'vip']);
  for (const entrada of [
    {versao:2},{titulo:'<script>'},{items:{constructor:{value:12}}},{items:{[item]:{name:'<img>'}}},
    {shops:{[loja]:{stock:{[item]:[0,1,9]}}}},{recipes:{recipe_arcane_robe:{output:'fantasma'}}},
    {recipes:{recipe_arcane_robe:{ingredients:{}}}},{people:{npc_alaric:{hello:'<svg>'}}}
  ]) assert.throws(()=>validar({...d,...entrada},base));
});
test('gerador exige pasta nova, copia apenas runtime e mídia e preserva as fontes',()=>{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'vaalara-classico-'));
  const destino=path.join(tmp,'jogo');
  const fonte=path.resolve(__dirname,'../../../../estado.js');
  const antes=fs.readFileSync(fonte,'utf8');
  try {
    assert.throws(()=>criar(''));
    const dados=criar(destino);
    assert.ok(dados.registros.items>300);
    const arquivos=fs.readdirSync(destino,{recursive:true});
    assert.ok(arquivos.every(nome=>!/(^|[\\/])(engine|Assets|docs|evidencia|\.git)([\\/]|$)|\.(md|cs|lua|py|aseprite)$/i.test(nome)));
    const ler=nome=>fs.readFileSync(path.join(destino,nome),'utf8');
    for (const nome of ['index.html','editor.html','grimorio.html','companheiros.html']) {
      for (const [,ref] of ler(nome).matchAll(/(?:src|href)="([^"?]+)(?:\?[^"]*)?"/g))
        assert.ok(fs.existsSync(path.join(destino,ref)),ref);
    }
    assert.match(ler('estado.js'),/Classico.prefixo/);
    assert.equal(fs.readFileSync(fonte,'utf8'),antes);
    assert.throws(()=>criar(destino),/existe/);
  } finally {
    assert.equal(path.dirname(tmp),path.resolve(os.tmpdir()));
    assert.match(path.basename(tmp),/^vaalara-classico-[a-z0-9]{6}$/i);
    fs.rmSync(tmp,{recursive:true,force:true,maxRetries:4});
  }
});
