'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const P=require('./projeto'),D=require('./dados'),M=require('./mundo-editor'),B=require('./construir.cjs');
const b={hash:'abc',dados:D.catalogo(),mundo:M.catalogo()};
const original=P.criar('teste',b.hash);
const validar=p=>P.validar(p,b,{dados:D,mundo:M});
test('validação de projeto recusa ID, título, referência, estrutura e revisão inválidos',()=>{
  validar(original);
  for(const parte of [{id:'../teste'},{titulo:'<script>'},{base:'xxx'},{versao:11},{dados:{items:{fake:{value:3}}}},
    JSON.parse('{"__proto__":{}}'),{mundo:{pecas:{town:{fake:{}}}}}])assert.throws(()=>validar({...original,...parte}));
});
test('mescla mudanças independentes, aceita edição idêntica, bloqueia edição concorrente e remoção',()=>{
  const lado=linha=>({...original,dados:{items:{fertilizer_improved:linha}}});
  const a=lado({value:50}),c=lado({stack:20});
  assert.deepEqual(validar(P.unir(original,a,c)),lado({value:50,stack:20}));
  assert.deepEqual(P.unir(original,a,a),a);
  assert.throws(()=>P.unir(original,a,lado({value:70})),/fertilizer_improved.value/);
  assert.throws(()=>P.unir(a,original,lado({value:71})),/Conflitos/);
  assert.throws(()=>P.unir(original,a,{...a,id:'outro'}),/incompatíveis/);
});
test('entrada e saídas isoladas. A geração não sobrescreve o protótipo',()=>{
  assert.throws(()=>B.construir(B.origem),/nova/);
  const html=B.adaptar('index.html',fs.readFileSync(path.join(B.origem,'index.html'),'utf8'));
  assert.ok(html.indexOf('inicio.js')<html.indexOf('idioma.js'));
  assert.ok(html.indexOf('aplicar-dados.js')<html.indexOf('estado.js'));
  assert.ok(html.indexOf('aplicar-mundo.js')<html.indexOf('app.js'));
  assert.throws(()=>B.adaptar('aldeia.js','sem contrato'),/integração/);
});
test('a ponte de dados não substitui um campo editado em paralelo',()=>{
  const {importar}=require('./ponte-unity.cjs');
  const ponte={base:b.hash,registros:[{grupo:'items',id:'fertilizer_improved',campo:'value',web:b.dados.items.fertilizer_improved.value,unity:19}]};
  const p=importar(b,original,ponte);
  assert.equal(p.dados.items.fertilizer_improved.value,19);
  p.dados.items.fertilizer_improved.value=18;
  assert.throws(()=>importar(b,p,ponte),/Conflito/);
});
test('controle da picareta com veio real de grau 3 na semente 713, sem retirar pedra ou vigor',()=>{
  const estado=require('../../estado'),av=require('../../aventura'),D=require('../../aventura-dados');
  const s=estado.novo();s.scene='cave';s.adv.world=713;s.adv.floor=27;
  const prata=av.view(s).nodes.find(n=>D.ores[n.type].tier===3);
  assert.ok(prata);s.x=prata.x;s.y=prata.y;
  const energia=s.energy,antes=JSON.stringify(s.bag);
  assert.match(estado.dispatch(s,'av:mine:'+prata.id),/Exige pelo menos/);
  assert.equal(s.energy,energia);assert.equal(JSON.stringify(s.bag),antes);
});
