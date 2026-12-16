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
test('porta, cama e postos ficam alcançáveis. Obra devolve peça sem encaixe uma única vez',()=>{
 const s=start(),h=s.village.home,g=P.grade(s);
 const chair=(c,r)=>({kind:'chair',c,r,room:'ground'});
 assert.equal(M.check(g,[chair(...g.door)]),null);
 assert.equal(M.check(g,[chair(...g.bed)]),null);
 assert.equal(M.check(g,[chair(3,3),chair(4,4),chair(2,4)]),null);
 h.items=[chair(0,0)];assert.ok(C.valid(s.village));
 s.village.homesBuilt.push('expansion');C.dawn(s);C.prepare(s);
 assert.equal(h.stock.chair,1);assert.equal(h.items.length,0);assert.ok(s.village.cabana.aviso);
 run(s,'edit','chair');run(s,'edit','turn');run(s,'edit','place');
 assert.equal(M.alvos(s)[0].seat.lado,1);assert.ok(C.valid(s.village));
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
