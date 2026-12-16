'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const yard=require('../oficina-quintal.js');
function state(cabana){return {village:{cabana,flags:{}}};}
test('quintal · só os apoios instalados bloqueiam, com aproximação pelo sul',()=>{
  for(const cabana of [{},{bancada:true},{bancada:true,forno:true},{legacy:true}]){
    const s=state(cabana);
    for(const [x,y] of [[921,388],[989,386],[1093,386],[1123,480]])assert.equal(yard.blocked(s,x,y),false);
    for(const [x,y,ativa] of [[1170,396,true],[961,491,cabana.bancada],[1051,491,cabana.forno]]){
      assert.equal(yard.blocked(s,x,y-8),!!(cabana.legacy||ativa));
      assert.equal(yard.blocked(s,x,y+10),false);
      assert.equal(yard.blocked(s,x,y-30),false);
    }
  }
});
test('quintal · arte acompanha obra, leitura da carta invalida o envelope sem recarregar',()=>{
  const env={document:{currentScript:{hasAttribute:()=>true},createElement:()=>{
    const ctx={fillRect(){},save(){},restore(){},scale(){},translate(){},clearRect(){},resetTransform(){}};
    return {getContext:()=>ctx};
  }}};
  for(const f of ['modulos-cenario','oficina-quintal'])vm.runInNewContext(fs.readFileSync(require.resolve('../'+f+'.js'),'utf8'),env);
  const s=state({}),view=()=>{const a=[];env.OficinaQuintal.jogo.atores(a,()=>true,0,s);return a;};
  const xs=()=>view().map(a=>Math.round(a.x/1.024));
  const log=[];
  env.ModulosCenario.brush=()=>({box:color=>log.push(color),shade(){},line(){},wood(){}});
  const caixa=()=>{log.length=0;view()[0].draw({save(){},restore(){},scale(){},drawImage(){}});return log.includes('#ffe7af');};
  assert.deepEqual(xs(),[1170]);assert.ok(caixa());
  s.village.flags.letter_read=true;assert.ok(!caixa());
  s.village.flags.letter_read=false;assert.ok(caixa());
  s.village.cabana.bancada=true;assert.deepEqual(xs(),[1170,961]);
  s.village.cabana.forno=true;assert.deepEqual(xs(),[1170,961,1051]);
});
test('quintal · planta jogável elimina as colisões antigas e mantém os três acessos',()=>{
  require('../mundo-dados.js');
  const farm=require('../fazenda-visual.js');
  for(const instalado of [false,true]){
    const s={scene:'farm',village:{homesBuilt:[],cabana:{version:1,bancada:instalado,forno:instalado}}};
    const livre=(x,y)=>farm.clearance(x/1500,y/1000,false,0,s);
    for(const [x,y] of [[921,388],[989,386],[1093,386],[1123,480],[1170,406],[961,501],[1051,501]])
      assert.equal(livre(x,y),true,[x,y].join(','));
    assert.equal(livre(1170,388),false);
    assert.equal(livre(961,483),!instalado);
    assert.equal(livre(1051,483),!instalado);
  }
});
