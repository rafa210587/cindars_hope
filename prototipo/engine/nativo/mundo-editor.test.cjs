'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const N=require('./mundo-editor');
const base=N.catalogo();
const poste={x:106,y:191,removida:false};
const mesa={x:545,y:746.88,giro:0};
const ninho={x:65,y:39};
const obra={nivel:1,cor:'jade',lote:null};
const pecas={town:{'poste-1':poste},House_Inn:{'movel-0':mesa},coop:{'movel-1':ninho}};

test('a base serializável preserva regiões, endereços urbanos e plantas rurais reais',()=>{
  assert.deepEqual(JSON.parse(JSON.stringify(base)),base);
  const mapas=new Set(base.mapas.map(m=>m.id));
  for(const id of ['farm','town','south',...Object.keys(InterioresMundo),...Object.keys(AnexosFazenda.planos)])
    assert.ok(mapas.has(id),id);
  for(const m of base.mapas) assert.equal(new Set(m.pecas.map(o=>o.id)).size,m.pecas.length);
  assert.equal(base.mapas.find(m=>m.id==='town').pecas.length,CidadeComponentes.catalogo.filter(CidadeComponentes.editavel).length);
  assert.equal(base.mapas.find(m=>m.id==='House_Inn').pecas.length,Mundo.interiorGeo({house:'House_Inn'}).furniture.length);
});
test('recusa regiões estranhas, componentes fixos, coordenadas inválidas e sobreposições',()=>{
  for(const dados of [
    null,[],{scripts:[]},JSON.parse('{"pecas":{"__proto__":{}}}'),
    {pecas:{town:{'predio-templo':poste}}},{pecas:{cave:{}}},
    {pecas:{farm:{'entrada-mina':poste}}},{pecas:{town:{'poste-1':{...poste,x:1250}}}},
    {pecas:{town:{'poste-1':{...poste,x:1.5}}}},{pecas:{town:{'poste-1':{...poste,removida:1}}}},
    {pecas:{House_Inn:{'movel-0':{...mesa,giro:4}}}},
    {pecas:{House_Inn:{'movel-0':{...mesa,x:0}}}},
    {pecas:{House_Inn:{'movel-0':{...mesa,x:1000,y:750.88}}}},
    {pecas:{coop:{'movel-1':{x:60,y:122}}}}
  ]) assert.throws(()=>N.validar(base,dados));
});
test('aplica as restrições de implantação do Vale Sul, cores e níveis nativos',()=>{
  for (const construcoes of [
    {inexistente:obra},{coop:{...obra,nivel:4}},{coop:{...obra,cor:'url()'}},
    {pond:{...obra,cor:'',lote:{c:3,r:2}}},{mill:{...obra,lote:{c:15,r:2}}},
    {mill:{...obra,lote:{c:8,r:2}}},{cheese:{...obra,nivel:0,lote:{c:2,r:15}}}
  ]) assert.throws(()=>N.validar(base,{construcoes}));
  assert.ok(N.validar(base,{construcoes:{mill:{...obra,lote:{c:3,r:2}},cheese:obra}}));
});
test('o projeto vazio é inerte e uma entrada inválida não altera peças anteriores',()=>{
  const antes=CidadeComponentes.revisao;
  N.aplicar({});
  assert.throws(()=>N.aplicar({pecas,construcoes:{coop:{...obra,nivel:5}}}));
  assert.equal(CidadeComponentes.revisao,antes);
});
test('posiciona peças, atualiza a interação do anexo e aplica obras somente a novas campanhas',t=>{
  const estado=globalThis.Estado;
  t.after(()=>{globalThis.Estado=estado;});
  let gravacoes=0;
  globalThis.Estado={novo:()=>({village:{homesBuilt:[]}}),salvarExtra(){gravacoes++;}};
  const anterior=Estado.novo();
  N.aplicar({pecas,construcoes:{coop:obra,mill:{...obra,lote:{c:3,r:2}}}});
  assert.equal(gravacoes,0);
  assert.equal(CidadeComponentes.porId.get('poste-1').x,106);
  assert.equal(Mundo.interiorGeo({house:'House_Inn'}).furniture[0].x,545);
  assert.deepEqual(AnexosFazenda.planos.coop.objetos[1].interacao,[79,54]);
  const nova=Estado.novo();
  assert.equal(nova.village.facades.coop.active,'jade');
  assert.equal(nova.village.buildingLevels.coop,1);
  assert.deepEqual(nova.village.layout.mill,{c:3,r:2});
  assert.ok(MudancasRurais.valid(nova.village));
  assert.deepEqual(anterior.village.homesBuilt,[]);
  nova.village.layout.mill.c=9;
  assert.equal(Estado.novo().village.layout.mill.c,3);
});
