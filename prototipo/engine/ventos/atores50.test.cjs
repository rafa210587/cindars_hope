'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),A=require('./artes30');
const direcoes=['down','downright','right','upright','up','upleft','left','downleft'];
const make=r=>({artes30:{...A.criar(),rigs:{player:r}}});
function canvas(){
 const cores=[],giros=[];
 return {cores,giros,globalAlpha:1,save(){},restore(){},scale(){},translate(){},rotate(a){giros.push(a)},fillRect(){cores.push(this.fillStyle)}};
}
test('anatomias têm articulações, movimentos e pés apoiados em oito vistas',()=>{
 for(const tipo of ['humano','fera','alado']){
   const r=A.anatomia(tipo),p=make(r),antes=structuredClone(p);A.validar(p);
   for(const dir of direcoes){
     const g=canvas();assert.ok(A.desenhar(g,p,'player',0,0,0,'idle',dir));assert.ok(g.cores.length>0);
     const pts=A.encaixes(p,'player',0,0,dir);
     const pes=pts.filter(o=>o.nome.startsWith('Pé'));assert.equal(pes.length,tipo==='fera'?4:2);
     for(const o of pes)assert.ok(Math.abs(o.y)<1e-6);
     assert.ok(pts.every(o=>Number.isFinite(o.x)&&Number.isFinite(o.y)));
   }
   assert.notEqual(A.adaptar(r,'right').ossos[0].largura,A.adaptar(r,'down').ossos[0].largura);
   assert.deepEqual(p,antes);
 }
});
test('sprite e pivô direcionais definem a pose e a ordem das camadas, inclusive sem espelho',()=>{
 const r=A.rig('s1'),p=make(r);r.ossos.push(A.osso(0,'s2'));
 const cores=['#123456','#234567','#345678'];
 p.artes30.sprites=cores.map((cor,i)=>{const s=A.folha('s'+(i+1));s.quadros[0][0].pixels[0]=cor;return s});
 r.ossos[1].vistas={left:{x:-4,y:0,ordem:-1,arte:'s3'}};A.validar(p);
 const g=canvas();A.desenhar(g,p,'player',0,0,0,'walk','left');
 assert.deepEqual(g.cores,[cores[2],cores[0]]);assert.equal(A.encaixes(p,'player',0,0,'left')[1].x,-12);
 const h=canvas();A.desenhar(h,p,'player',0,0,0,'walk','right');assert.deepEqual(h.cores,cores.slice(0,2));
 r.ossos[1].vistas.left.arte='s777';assert.throws(()=>A.validar(p));
});
test('clipe ativado por rumo, estado, variável e equipamento, preservando o evento de passagem',()=>{
 const r=A.anatomia('humano'),p=make(r);
 const c={...structuredClone(r.clipes[1]),estado:'especial1',nome:'Defesa',origem:'walk',direcao:'up',mistura:0,condicao:{item:'arma1',variavel:'vida',valor:5,teste:'menor'}};
 c.chaves[0].evento='giro';r.clipes.push(c);
 const s={rpg50:{arma:1},vars:{vida:4}};A.validar(p);
 assert.equal(A.selecionar(r,'walk','up',s),c);assert.equal(A.selecionar(r,'idle','up',s),r.clipes[0]);
 assert.equal(A.selecionar(r,'walk','left',s),r.clipes[1]);
 const sons=[];A.desenhar(canvas(),p,'player',0,0,0,'walk','up',e=>sons.push(e),s);assert.deepEqual(sons,['giro']);
 s.vars.vida=5;assert.equal(A.selecionar(r,'walk','up',s),r.clipes[1]);
 s.vars.vida=4;s.rpg50.arma=0;assert.equal(A.selecionar(r,'walk','up',s),r.clipes[1]);
 c.direcao='norte';assert.throws(()=>A.validar(p));
});
test('armadura segue o encaixe sem alterar o esqueleto e some ao desequipar',()=>{
 const r=A.anatomia('alado'),p=make(r);
 const parte={...A.osso(0),largura:7,cor:'#c0ffee',camada:'armadura',ordem:55,condicao:{variavel:'',teste:'igual',valor:1,item:'armadura2'}};
 r.ossos.push(parte);for(const c of r.clipes)for(const k of c.chaves)k.angulos.push(0);
 A.validar(p);
 for(const id of [2,1,0]){
   const g=canvas();A.desenhar(g,p,'player',0,0,0,'idle','down',undefined,{rpg50:{armadura:id}});
   assert.equal(g.cores.includes('#c0ffee'),id===2);
 }
 parte.condicao.variavel='__proto__';assert.throws(()=>A.validar(p));
});
