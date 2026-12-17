'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
require('../mundo-dados');const A=require('../aldeia'),E=require('../estado'),C=require('../casa-ampliada'),B=require('../interiores-fazenda'),W=require('../mundo'),M=require('../mochila');
const stores=new WeakMap();
function reload(s){
 let data;
 const storage=stores.get(s)||{getItem:()=>data,setItem:(_,val)=>{data=val;}};
 assert.ok(E.salvar(s,'teste',storage));const saved=E.carregar('teste',storage);assert.ok(saved);stores.set(saved,storage);return saved;
}
function built(){
 const s=E.novo(),v=s.village;
 for(const id of ['kitchen','pantry','wine',...Object.keys(C.projects)]){
   v.homesBuilt.push(id);v.buildingLevels[id]=1;
 }
 C.dawn(s);return s;
}
test('obras adicionais usam fila única e preservam todos os preços',()=>{
 let s=E.novo();
 s.village.homesBuilt.push('kitchen','pantry','wine');
 s.gold=6300;s.bag.item_material_wood=134;M.sync(s);
 for(const id of ['houseVeranda','houseLibrary','houseCellar','houseSuite']){
   const q=C.quote(s,id);assert.equal(q.disabled,'');
   E.dispatch(s,'v:home:build:'+id);assert.equal(s.village.construction?.id,id);
   s=reload(s);while(s.day<q.ready)A.rest(s);
   assert.ok(s.village.homesBuilt.includes(id));
 }
 assert.equal(s.day,14);assert.equal(s.gold,0);assert.ok(!s.bag.item_material_wood);assert.equal(s.village.cellarSlots,4);
});
test('casa · alcança todas as estações e retorna após recarregar',()=>{
 let s=built();
 for(const id of C.rooms(s).slice(1)){
   assert.ok(C.enter(s,id));s=reload(s);
   const p=B.dentro(s);assert.equal(p.id,id);assert.ok(B.livre(p,s.x,s.y));
   for(const pt of B.pontos(p)){
     const route=W.path('anexo:'+id,s,pt);
     assert.ok(route.length&&route.at(-1).x===pt.x&&route.at(-1).y===pt.y,id+' '+pt.label);
   }
   assert.ok(C.enter(s,'hall'));assert.ok(C.enter(s,'ground'));
 }
});
test('casa · cama alternativa, mobiliário em camadas e saídas livres',()=>{
 const s=built();C.enter(s,'houseSuite');const h=s.village.home;
 h.bedId='houseSuite';A.rest(s);assert.equal(h.roomId,'houseSuite');
 assert.ok(B.livre(B.dentro(s),s.x,s.y));
 const rug={room:'houseSuite',kind:'rug',c:2,r:8};
 assert.ok(C.fits([],rug.room,rug.kind,rug.c,rug.r));
 assert.ok(C.fits([rug],rug.room,'chair',2,8));
 assert.ok(!C.fits([rug],rug.room,'chair',9,11));
 assert.ok(!C.fits([rug],rug.room,'chair',3,4));
 h.bedId='ground';A.rest(s);assert.equal(h.roomId,'ground');
 const bed=require('../fazenda-visual').innerTarget('bed',s);
 assert.equal(s.x,bed.x);assert.equal(s.y,bed.y);
});

test('armário e baú no térreo não impedem a navegação e decoração das ampliações',()=>{
 const s=built(),h=s.village.home;
 h.items.push({room:'ground',kind:'wardrobe',c:6,r:0},{room:'ground',kind:'chest',c:9,r:8});
 assert.ok(C.enter(s,'hall'));
 assert.ok(C.actions(s).some(o=>o.label==='Ir · Biblioteca'));
 assert.equal(C.fits(h.items,'hall','chair',1,5),true);
 h.items.push({room:'hall',kind:'chair',c:1,r:5});
 assert.equal(C.fits(h.items,'hall','chair',1,5),false);
 assert.deepEqual(reload(s).village.home.items,h.items);
});

test('anexos · quatro orientações, apoio, recarga, conflito e alcance',()=>{
 for(const kind of ['table','chair','lamp','art','rug']){
   let s=built();C.enter(s,'houseLibrary');
   s.village.home.items.push({kind,room:'houseLibrary',c:2,r:kind==='art'?0:7});
   for(const facing of [1,2,3,0]){
     const action=C.actions(s).find(a=>a.id==='v:home:rotate:0');
     assert.equal(action.disabled,'',kind);
     E.dispatch(s,action.id);s=reload(s);
     assert.equal(s.village.home.items[0].facing,facing,kind);
     const room=B.dentro(s);
     if(kind==='table')assert.deepEqual(room.objetos.at(-1).base,facing%2?[28,44]:[44,28]);
     for(const pt of B.pontos(room)){
       const end=W.path('anexo:houseLibrary',s,pt).at(-1);
       assert.ok(end&&end.x===pt.x&&end.y===pt.y,pt.label);
     }
   }
   s.village.home.items[0].facing=4;assert.equal(C.valid(s.village),false);
 }
 const s=built();C.enter(s,'houseSuite');
 const h=s.village.home;
 h.items.push({room:'houseSuite',kind:'table',c:2,r:7},{room:'houseSuite',kind:'chair',c:3,r:9});
 assert.ok(C.valid(s.village));
 assert.ok(C.actions(s).find(a=>a.id==='v:home:rotate:0').disabled);
 E.dispatch(s,'v:home:rotate:0');assert.equal(h.items[0].facing,undefined);
});
