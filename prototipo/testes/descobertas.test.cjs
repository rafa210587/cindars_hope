'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),E=require('../estado'),P=require('../piso-caverna'),D=require('../descobertas');
const floor=s=>s.adv.visited['1-'+s.adv.floor];
function sample(depth=2){
 const s=E.novo();s.scene='cave';Object.assign(s.adv,{world:713,floor:depth});
 A.arrive(s);const f=floor(s);f.enemies=[];f.trap=false;return s;
}
function place(s,type,god){
 const p={kind:'discovery',type,god,x:s.x,y:s.y,used:false};
 floor(s).discoveries=[p];return p;
}
const choices=(s,i=0)=>A.actions(s,'discovery:'+i);
function use(s,i=0,option=0){
 const row=choices(s,i)[option];assert.ok(row);assert.ok(!row.disabled,row.disabled);
 return A.act(s,row.id);
}
function reload(s,shelf=new Map()){
 const storage={getItem:k=>shelf.get(k)??null,setItem:(k,v)=>shelf.set(k,v)};
 assert.ok(E.salvar(s,'teste',storage));return E.carregar('teste',storage);
}
test('altar exige proximidade, confirmação da troca e soma um ponto por uso válido mesmo após retorno',()=>{
 let s=sample(),f=floor(s),p=place(s,'altar','Kaand');
 const id=choices(s)[0].id;
 s.x+=.1;A.act(s,id);assert.ok(!p.used);s.x=p.x;
 use(s);A.act(s,id);assert.deepEqual(s.adv.affinity,{Kaand:1});
 assert.equal(s.adv.blessing.until,s.adv.clock+120);
 f.discoveries.push({...p,used:false,god:'Selen'});
 A.act(s,'av:discover:1:pray');assert.equal(s.adv.blessing.god,'Kaand');
 use(s,1);assert.equal(s.adv.blessing.god,'Selen');
 s=reload(s);assert.equal(choices(s).length,0);
 assert.deepEqual(s.adv.affinity,{Kaand:1,Selen:1});
 s.adv.clock+=121;assert.ok(s.adv.blessing.until<=s.adv.clock);
 A.land(s,'mine');A.land(s,'cave');assert.equal(choices(s).length,0);
});
test('lago recusa desperdício e combate, persiste gasto nas escadas e restaura somente ao entrar de fora',()=>{
 let s=sample(),p=place(s,'lake','Anya');
 assert.ok(choices(s)[0].disabled);Object.assign(s,{hp:20,mana:10,energy:10});
 s.adv.lastThreat=s.adv.clock+3;assert.ok(choices(s)[0].disabled);s.adv.clock+=4;
 s.village={party:['friend']};s.adv.chillUntil=s.adv.clock+3;use(s);
 assert.deepEqual([s.hp,s.mana,s.energy,s.adv.rites.shared],[60,60,60,5]);
 assert.equal(s.adv.chillUntil,undefined);assert.ok(!s.adv.affinity);
 delete s.village;s=reload(s);assert.equal(choices(s).length,0);
 A.act(s,'av:down');assert.equal(s.adv.floor,3);A.act(s,'av:up');
 assert.equal(s.adv.floor,2);s.x=p.x;s.y=p.y;assert.equal(choices(s).length,0);
 A.land(s,'mine');A.land(s,'cave');s.x=p.x;s.y=p.y;use(s);assert.equal(s.hp,100);
});
test('passagem abre com ferramenta e só paga uma vez, ida e volta no mesmo andar',()=>{
 let s=sample(25);const i=floor(s).discoveries.findIndex(p=>p.type==='wall'),p=floor(s).discoveries[i];
 s.x=p.x;s.y=p.y;s.adv.pick=2;const {x,y}=p;
 use(s,i);assert.deepEqual([s.x,s.y],[p.dest.x,p.dest.y]);s=reload(s);
 const back=A.view(s).sites.find(o=>o.type==='wall'&&o.x===s.x&&o.y===s.y);
 assert.ok(back.revisit);use(s,back.id);assert.deepEqual([s.x,s.y,s.energy],[x,y,88]);
});
test('todos os componentes têm ação válida, efeitos persistentes e não duplicam saque',()=>{
 const s=sample();
 for(const type of Object.keys(D.names)){
   if(['wall','lake'].includes(type))continue;
   const state=structuredClone(s),p=place(state,type);
   Object.assign(state.bag,{item_material_iron_ore:1});
   const a=state.adv;a.grace=0;a.right='weapon_sword_copper';a.durability[a.right]=1;
   state.mana=25;
   const id=choices(state)[0].id;use(state);
   if(type==='cursed'){
     assert.ok(p.guards.length);assert.ok(choices(state)[0].disabled);
     floor(state).enemies.forEach(e=>e.hp=0);use(state);
   }
   assert.ok(p.used,type);const bag=JSON.stringify(state.bag);
   A.act(state,id);assert.equal(JSON.stringify(state.bag),bag,type);
   assert.equal(choices(state).length,0,type);
   if(type==='anvil'){assert.ok(a.durability[a.right]>1);assert.ok(!state.bag.item_material_iron_ore);}
   if(type==='unstable'||type==='spores')assert.ok(state.hp<100);
 }
});
test('ataque físico quebra cristal e atinge alvos próximos, sem duplicar no próximo passo',()=>{
 const s=sample(),p=place(s,'unstable');p.x+=14/P.width;
 s.adv.heading='right';s.adv.grace=0;
 A.act(s,'av:light');for(let i=0;i<12;i++)A.tick(s,.05);
 assert.ok(p.used);assert.ok(s.hp<100);
});
test('óleo acende com Fagulha, persiste em pulsos e não acende com gelo',()=>{
 const G=require('../grimorio'),setup=require('./grimorio-arena.cjs')(A,G);
 for(const id of ['M03','M01']){
   const {s,e}=setup(id);
   const p=place(s,'oil');p.x=e.x;p.y=e.y;
   A.act(s,'av:slot:0');
   for(let i=0;i<15;i++)A.tick(s,.05);
   assert.equal(p.used,id==='M01');
   if(id==='M01'){
     assert.ok(p.pulses>0);const hp=e.hp;
     for(let i=0;i<70;i++)A.tick(s,.05);
     assert.equal(p.pulses,0);assert.ok(e.hp<hp);
   }
 }
});
test('carrinho alcança alvo visível e destruir o ninho impede reforço local',()=>{
 const G=require('../grimorio'),setup=require('./grimorio-arena.cjs')(A,G);
 const {s,e}=setup();
 const p=place(s,'cart');use(s,0,1);
 assert.ok(e.hp<e.maxHp&&p.impact);
 for(const destroy of [true,false]){
   const {s}=setup();place(s,'nest');
   if(destroy)use(s);
   for(let i=0;i<22;i++)A.tick(s,.25);
   assert.equal(floor(s).enemies.length,destroy?1:3);
 }
});
test('gota flutua, sobe e desaparece. O selo desaparece de todo altar consumido',()=>{
 require('../descobertas-arte');
 const draws=[];
 const ctx={fillRect(){},translate(){},save(){},restore(){},scale(){},globalAlpha:1,drawImage(img,x,y){draws.push(y);}};
 function frame(type,used,t,god='Anya'){
   draws.length=0;
   DescobertasArte.draw(ctx,{x:0,type,used,god,activated:0},0,0,t,t,()=>true);
   return draws.at(-1);
 }
 assert.notEqual(frame('lake',false,0),frame('lake',false,.5));
 assert.ok(frame('lake',true,.5)<frame('lake',false,.5));
 assert.equal(frame('lake',true,1.2),undefined);
 for(const god of Object.keys(D.blessings))assert.equal(frame('altar',true,4,god),undefined);
});
test('bases sólidas interrompem caminhada e esquiva. O altar continua sólido depois do uso',()=>{
 const setup=require('./grimorio-arena.cjs')(A,require('../grimorio'));
 const {s}=setup(),f=floor(s);f.enemies=[];
 const p=place(s,'altar','Thoren');p.x+=48/P.width;A.view(s);
 for(const body of [s,{type:'enemy_stone_rat',x:s.x,y:s.y}]){
   P.move(body,p.x+60/P.width,p.y,f.nodes);
   assert.ok((p.x-body.x)*P.width>=28);
 }
 use(s);assert.ok(!P.clear(p.x,p.y,f.nodes));
 s.adv.heading='right';const before=s.energy;A.act(s,'av:dodge');
 assert.ok(s.energy<before&&s.x<p.x&&P.clear(s.x,s.y,f.nodes));
 assert.ok(P.clear(p.x,p.y-30/P.height,f.nodes));
});
test('cristal e veio aceitam dano parcial salvo, liberam o chão e só rendem um material',()=>{
 require('../aldeia');require('../mochila');require('../equipamento-jogo');
 for(const [type,blows,item] of [['vein',3,'item_material_iron_ore'],['crystal',2,'item_material_arcane_crystal'],['garden',1,'item_material_glowcap']]){
   let s=sample(),p=place(s,type);p.x+=30/P.width;s.adv.heading='right';
   const count=s.bag[item]||0,shelf=new Map();
   for(let i=0;i<blows;i++){
     assert.equal(P.clear(p.x,p.y,floor(s).nodes),false);
     A.act(s,'av:light');A.advanceWeapons(s,1);s.adv.clock+=2;
     assert.equal(p.integrity,blows-i-1);
     s=reload(s,shelf);A.view(s);p=floor(s).discoveries[0];
   }
   assert.ok(p.used&&P.clear(p.x,p.y,floor(s).nodes));assert.equal(choices(s).length,0);
   A.act(s,'av:light');A.advanceWeapons(s,1);assert.equal(s.bag[item],count+1);
 }
});
test('snapshot antigo não ganha descobertas ao ser carregado',()=>{
 const s=sample(),f=floor(s);delete f.discoveries;
 const old=reload(s);A.view(old);assert.equal(floor(old).discoveries,undefined);
});
