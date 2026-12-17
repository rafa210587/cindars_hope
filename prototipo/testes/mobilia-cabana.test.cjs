'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
require('../mundo-dados');
const E=require('../estado'),A=require('../aldeia'),C=require('../casa-ampliada'),P=require('../planta-cabana');
const M=require('../mobilia-cabana'),B=require('../mochila'),V=require('../aventura');
function start(){
 const s=E.novo();V.init(s);C.enter(s,'ground');return s;
}
function row(s,mode,key){
 const r=M.actions(s,mode).find(o=>o.id==='mob:'+mode+':'+key);assert.ok(r,key);return r;
}
function run(s,mode,key){
 const r=row(s,mode,key);assert.ok(!r.disabled,r.disabled);return r.run();
}
test('bancada e compra descontam uma única vez, prévia e cancelamento não gastam peças',()=>{
 const s=start(),wood='item_material_wood',copper='item_material_copper_ore',h=s.village.home;
 s.bag[wood]=4;B.sync(s);
 assert.ok(row(s,'craft','lamp').disabled);
 s.bag[copper]=1;B.sync(s);
 const order=row(s,'craft','lamp');order.run();order.run();
 assert.equal(h.stock.lamp,1);assert.ok(!s.bag[wood]&&!s.bag[copper]);
 B.sync(s);
 const gold=s.gold;run(s,'buy','chest');assert.equal(s.gold,gold-60);
 run(s,'edit','chest');run(s,'edit','cancel');assert.equal(h.stock.chest,1);
 run(s,'edit','chest');run(s,'edit','place');assert.ok(M.hasChest(s));
 assert.equal(h.stock.chest,0);
 assert.equal(s.gold,gold-60);
 const target=M.alvos(s)[0];assert.equal(target.area,'chest');
 const q=P.grade(s),chest=h.items[0];
 assert.equal(M.alvo(s,q.x+(chest.c+1)*16,q.y+chest.r*16+4).itemIndex,target.itemIndex);
 assert.equal(M.alvo(s,q.x,q.y+q.h*16+30),undefined);
 assert.ok(!M.bloqueado(s,target.x*1500,target.y*1000));
 let data;const storage={getItem:()=>data,setItem:(_,v)=>{data=v;}};
 assert.ok(E.salvar(s,'teste',storage));const saved=E.carregar('teste',storage);
 assert.ok(saved&&M.hasChest(saved));run(saved,'edit','store:0');assert.ok(!M.hasChest(saved));
 assert.equal(saved.village.home.stock.chest,1);
});
test('porta, cama e postos ficam alcançáveis. Obra desloca cadeira bloqueada uma única vez',()=>{
 const s=start(),h=s.village.home,g=P.grade(s);
 const chair=(c,r)=>({kind:'chair',c,r,room:'ground'});
 assert.equal(M.check(g,[chair(...g.door)]),null);
 assert.equal(M.check(g,[chair(...g.bed)]),null);
 assert.equal(M.check(g,[chair(3,3),chair(4,4),chair(2,4)]),null);
 h.items=[chair(0,0)];assert.ok(C.valid(s.village));
 s.village.homesBuilt.push('expansion');C.dawn(s);C.prepare(s);
 assert.ok(!h.stock.chair);assert.equal(h.items.length,1);assert.ok(s.village.cabana.aviso);
 run(s,'edit','move:0');run(s,'edit','turn');run(s,'edit','place');
 assert.equal(M.alvos(s)[0].seat.lado,1);assert.ok(C.valid(s.village));
});
test('prévia da despensa reserva móveis sem conflito e desloca o baú para o lugar livre mais próximo',()=>{
 const s=start(),v=s.village,h=v.home;
 v.homesBuilt.push('expansion','kitchen');C.dawn(s);
 h.items=[{room:'ground',kind:'chest',c:2,r:5,use:2},{room:'ground',kind:'lamp',c:2,r:4,on:true}];
 assert.ok(C.valid(v));
 const before=JSON.stringify(s),{after,changes}=M.project(s,'pantry');
 assert.equal(JSON.stringify(s),before);
 assert.equal(changes.length,1);assert.match(changes[0],/Baú/);
 const [chest,lamp]=after.village.home.items;
 assert.equal(Math.abs(chest.c-2)+Math.abs(chest.r-8),1);
 assert.deepEqual(lamp,{room:'ground',kind:'lamp',c:2,r:7,on:true});
 v.homesBuilt.push('pantry');C.dawn(s);C.prepare(s);
 assert.deepEqual(h.items,after.village.home.items);
 assert.ok(C.valid(v));assert.ok(M.hasChest(s));
});
test('se apenas o acesso for bloqueado pela despensa, o móvel permanece no piso',()=>{
 const s=start(),v=s.village;
 v.homesBuilt.push('expansion','kitchen');C.dawn(s);
 v.home.items=[{room:'ground',kind:'lamp',c:2,r:4,use:0,on:true}];
 const {after,changes}=M.project(s,'pantry');
 assert.match(changes[0],/novo acesso/);
 const [lamp]=after.village.home.items;
 assert.equal(lamp.c,2);assert.equal(lamp.r,7);assert.notEqual(lamp.use,0);
 assert.ok(lamp.on);assert.ok(C.valid(after.village));
});
test('mesa requer assento adjacente e usa o consumo da mochila antes da cozinha',()=>{
 const s=start(),h=s.village.home,food='item_consumable_food_bread';
 h.items=[{room:'ground',kind:'table',c:3,r:0,turn:true}];s.bag[food]=1;s.hunger=10;B.sync(s);
 const key='v:domestic:eat:'+food;
 assert.ok(!A.actions(s,'domestic').some(a=>a.id===key));
 h.items.push({room:'ground',kind:'chair',c:4,r:3});
 assert.ok(C.valid(s.village));assert.ok(M.hasTable(s));
 assert.ok(A.actions(s,'domestic').some(a=>a.id===key));
 E.dispatch(s,key);E.dispatch(s,key);assert.equal(s.bag[food]||0,0);
});
test('armário recusa conjunto ausente sem alterar equipamento, cama restaurada continua utilizável',()=>{
 const s=start(),armor='item_armor_light_leather',weapon=s.adv.right;
 s.bag[armor]=1;B.sync(s);
 E.dispatch(s,'av:wear:'+armor);run(s,'wardrobe','remember');
 E.dispatch(s,'av:takeOff:armor');E.dispatch(s,'av:right:weapon_staff_apprentice');
 assert.equal(s.bag[armor],1);assert.notEqual(s.adv.right,weapon);
 assert.equal(run(s,'wardrobe','equip'),'Conjunto vestido.');
 assert.equal(s.adv.worn.armor,armor);assert.equal(s.bag[armor]||0,0);assert.equal(s.adv.right,weapon);
 const before=JSON.stringify(s.adv);s.village.cabana.outfit.right='weapon_missing';
 assert.notEqual(run(s,'wardrobe','equip'),'Conjunto vestido.');assert.equal(JSON.stringify(s.adv),before);
 s.gold=150;run(s,'buy','bed');run(s,'edit','bed');
 assert.ok(s.village.cabana.restaurada);assert.ok(row(s,'buy','bed').disabled);
 assert.equal(C.bedAnchor(s).id,'ground');
});

test('save anterior ao fogão devolve móvel sobreposto uma vez e libera o personagem',()=>{
 const s=start(),q=P.grade(s),v=s.village,h=v.home;
 delete v.cabana.fogao;
 h.items=[{room:'ground',kind:'lamp',c:5,r:0},{room:'ground',kind:'chair',c:0,r:0}];
 v.farmHouseDoor=true;
 s.x=(q.x+88)/1500;s.y=(q.y+8)/1000;
 let data;const storage={getItem:()=>data,setItem:(_,v)=>{data=v;}};
 assert.ok(E.salvar(s,'teste',storage));
 const loaded=E.carregar('teste',storage);
 assert.ok(loaded);assert.equal(loaded.village.home.stock.lamp,1);
 assert.equal(loaded.village.home.items[0].kind,'chair');
 assert.ok(P.livre(loaded,loaded.x*1500,loaded.y*1000,true));
 assert.ok(E.salvar(loaded,'teste',storage));
 assert.equal(E.carregar('teste',storage).village.home.stock.lamp,1);
});

test('mover cama e escolher acesso preserva unicidade, toque, acordar e ampliação',()=>{
 const s=start(),v=s.village,h=v.home;
 const canvas={getBoundingClientRect:()=>({left:0,top:0,width:600,height:500})};
 const tap=(c,r)=>assert.ok(M.apontar(s,canvas,{clientX:100*c+40,clientY:100*r+40}));
 tap(1,1);tap(2,2);assert.ok(row(s,'edit','place').disabled);
 run(s,'edit','cancel');assert.equal(v.cabana.bedPlace,undefined);
 run(s,'edit','move:bed');run(s,'edit','1');run(s,'edit','use');run(s,'edit','place');
 assert.equal(v.cabana.bedPlace.c,0);
 assert.notEqual(v.cabana.bedPlace.use,2);
 assert.equal(h.items.length,0);
 const bed=P.grade(s),a=C.bedAnchor(s);
 assert.equal(M.alvo(s,bed.x+16,bed.y+20).area,'bed');
 assert.ok(P.livre(s,a.x,a.y,true));assert.equal(P.livre(s,bed.x+8,bed.y+8,true),false);
 assert.ok(C.valid(v));s.gold=150;run(s,'buy','bed');run(s,'edit','bed');
 assert.deepEqual(C.bedAnchor(s),a);assert.equal(h.stock.bed,0);
 let data;const storage={getItem:()=>data,setItem:(_,v)=>{data=v;}};
 assert.ok(E.salvar(s,'teste',storage));const copy=E.carregar('teste',storage);
 assert.deepEqual(C.bedAnchor(copy),a);assert.ok(copy.village.cabana.restaurada);
 for(const phase of ['expansion','kitchen','pantry']){
   copy.village.homesBuilt.push(phase);C.dawn(copy);C.prepare(copy);
   assert.equal(P.alvos(copy).filter(p=>p.area==='bed').length,1);
   const pt=C.bedAnchor(copy);assert.ok(P.livre(copy,pt.x,pt.y,true));assert.ok(C.valid(copy.village));
 }
 copy.village.cabana.bedPlace.use=999;assert.ok(!C.valid(copy.village));
});
test('reposicionar móvel conserva o estado, altera uso e dispensa depósito',()=>{
 const s=start(),h=s.village.home;
 h.items.push({kind:'lamp',c:4,r:0,on:true,room:'ground'});
 run(s,'edit','move:0');run(s,'edit','0');run(s,'edit','cancel');
 assert.equal(h.items[0].r,0);
 run(s,'edit','move:0');run(s,'edit','0');run(s,'edit','use');run(s,'edit','place');
 assert.equal(h.items.length,1);assert.equal(h.items[0].r,1);assert.ok(h.items[0].on);
 assert.equal(h.stock.lamp,undefined);assert.equal(h.items[0].original,undefined);
 const a=M.alvos(s)[0];assert.equal(a.area,'cabLamp');assert.ok(P.livre(s,a.x*1500,a.y*1000,true));
 assert.equal(h.items[0].use,1);assert.ok(C.valid(s.village));
});
