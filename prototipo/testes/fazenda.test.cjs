'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
require('../mundo-dados.js');
const farm=require('../fazenda-visual.js'), village=require('../aldeia.js'),world=require('../mundo.js');
const state=()=>{const s={scene:'farm',x:.5,y:.6,hour:8,day:1,energy:100,bag:{},gold:100};village.init(s);return s;};
test('todas as sementes têm desenho e só atingem o estágio final na colheita',()=>{
 const ids=Object.keys(AldeiaDados.items).filter(id=>id.startsWith('item_seed_')).sort();
 const novas=['frost_turnip','sunbell','veil_iris','snow_radish','winter_leek','ember_berry'];
 assert.deepEqual([...farm.species,...novas,'lunar_orchid'].map(k=>'item_seed_'+k).sort(),ids);
 for(const k of novas){let strokes=0;require('../cultivos-rurais.js').drawCrop({fillRect(){strokes++;}},{seed:'item_seed_'+k,age:12},0,0,0);assert.ok(strokes>10,k);}
 for(const seed of ids){
   const days=village.cropDays(seed);
   assert.equal(farm.stage({seed,age:0},days),0);
   for(let age=1;age<days;age++)assert.ok(farm.stage({seed,age},days)>0&&farm.stage({seed,age},days)<4);
   assert.equal(farm.stage({seed,age:days},days),4);
 }
 const src=fs.readFileSync(path.join(__dirname,'../arte/fazenda-culturas.aseprite'));
 assert.equal(src.readUInt16LE(6),60);for(const k of farm.species)assert.ok(src.includes(Buffer.from(k)));
});
test('o índice da plantação segue a mesma parcela após expansão e após a estufa, nas duas ordens',()=>{
 for(const order of [['greenhouse','expansion'],['expansion','greenhouse']]){
   const s=state();s.village.homesBuilt=order;s.village.plots.push(...Array.from({length:8},()=>({tilled:true})));
   const original=Array.from({length:10},(_,i)=>farm.location(i,s));
   for(let i=0;i<18;i++){
     const p=farm.location(i,s);s.x=p.x;s.y=p.y;s.village.index=i;s.village.inGreenhouse=p.glassRoom!==undefined;
     assert.equal(farm.nearestPlot(s,s).index,i);
     assert.deepEqual(farm.current(s),p);
     if(i<10)assert.deepEqual(p,original[i]);
     else assert.equal(farm.room(p),order[Math.floor((i-10)/4)]==='greenhouse'?'greenhouse':null);
   }
 }
});
test('corredores, canal, porteira e bases físicas correspondem às posições da imagem',()=>{
 for(const [x,y] of [[711,510],[403,604],[403,670],[622,700],[743,712],[847,710],[1052,473]])
   assert.equal(world.collision('farm',x/1500,y/1000),false,'sólido '+x+','+y);
 for(const [x,y] of [[711,453],[403,651],[269,629],[737,747],[1035,316],[1159,313]])
   assert.equal(world.collision('farm',x/1500,y/1000),true,'passagem '+x+','+y);
 assert.equal(world.collision('farm',1035/1500,.285),false);
 assert.equal(world.collision('farm-open',1035/1500,.285),true);
 assert.equal(world.collision('farm-open',952/1500,.245),true,'a mesa antiga liberou o caminho para dormir');
 assert.equal(world.collision('farm-open',1041/1500,.225),false,'a mesa bloqueia na nova posição');
 assert.equal(world.collision('farm-open',1076/1500,.23),false);
 const start={x:.51,y:.588};
 const points=farm.spots(state(),world.places.farm);
 for(const p of points){
   const steps=world.path('farm',start,p),last=steps.at(-1);
   assert.ok(last&&Math.hypot((p.x-last.x)*1536,(p.y-last.y)*1024)<22,p.label);
 }
});
test('as bases do interior deixam aproximar da cama, da carta, do baú e da saída da estufa',()=>{
 for(const id of ['bed','farmLetter','chest']){
   const p=farm.innerTarget(id),chain=world.path('farm-open',farm.entries.farmhouse,p);
   assert.ok(chain.length);assert.ok(Math.hypot((chain.at(-1).x-p.x)*1536,(chain.at(-1).y-p.y)*1024)<15);
 }
 const s=state();s.village.homesBuilt.push('greenhouse');farm.enterGlass(s);
 assert.equal(farm.room(s),'greenhouse');assert.ok(farm.spots(s,[]).some(p=>p.leaving));
 assert.ok(world.path(world.farmNav(s),s,farm.spots(s,[]).find(p=>p.leaving)).length);
 assert.equal(farm.act(s,'farm:letter'),'Carta da fazenda lida.');assert.equal(s.village.flags.letter_read,true);
});
test('as três vielas do terreiro ampliado passam pelas paredes e a entrada do galinheiro cruza as ripas',()=>{
 for(const x of [551,696,814]){
   for(let y=668;y<=758;y++)assert.ok(world.collision('farm',x/1500,y/1000),'viela em '+[x,y]);
 }
 for(let y=717;y<=757;y++)assert.ok(world.collision('farm',497/1500,y/1000));
 for(const x of [475,535])assert.equal(world.collision('farm',x/1500,.741),false);
});
test('na moradia ampliada a soleira chega aos três usos e a cozinha, mesa e cama têm apoio no piso',()=>{
 const inicio=farm.entries.farmhouse;
 for(const [x,y] of [[907,190],[989,186],[1040,183],[1041,223],[1072,270],[1079,228]]){
   assert.equal(world.collision('farm-open',x/1500,y/1000),false,'base '+[x,y]);
 }
 for(const id of ['bed','farmLetter','chest']){
   const p=farm.innerTarget(id);
   assert.deepEqual(world.path('farm-open',inicio,p).at(-1),{x:p.x,y:p.y},id);
   assert.deepEqual(world.path('farm-open',p,inicio).at(-1),{x:inicio.x,y:inicio.y},'voltar de '+id);
 }
});
test('o trajeto da porta ao pé e à lateral da cama não passa pelo mobiliário',()=>{
 const livre=(x,y)=>assert.ok(world.collision('farm-open',x/1500,y/1000),x+','+y);
 for(let y=227;y<=295;y++)for(let x=982;x<=1010;x+=2)livre(x,y);
 for(let x=886;x<=1006;x++)for(let y=218;y<=242;y+=2)livre(x,y);
 for(let x=936;x<=975;x+=2)for(let y=198;y<=227;y++)livre(x,y);
});
test('prancha do cais e ponte leste sustentam a sola sem permitir atalhos por água e guarda-corpo',()=>{
 const piso=(x,y)=>world.collision('farm',x/1500,y/1000);
 for(const [x,y] of [[965,599],[1014,610],[995,687],[952,630],[973,692],[1284,429],[1284,464]]){
   assert.equal(piso(x,y),false,[x,y].join(','));
 }
 for(let x=914;x<=1004;x++)assert.ok(piso(x,646));
 for(const x of [976,990,1004])for(let y=533;y<=646;y++)assert.ok(piso(x,y),[x,y].join(','));
 for(let x=1225;x<=1345;x++)assert.ok(piso(x,446));
});
test('o jogador atravessa a porteira ocupada por uma vaca na lateral de dentro',()=>{
 const corpos=require('../corpos-mundo.js'),p=(x,y)=>({x:x*1536/1500,y:y*1024/1000});
 const vaca={...p(392,644),key:'cow'};assert.ok(farm.animalClear(392/1500,.644,vaca));
 for(let x=370;x<435;x++){
   assert.ok(world.collision('farm',x/1500,.657));
   assert.ok(corpos.passagem(p(x,657),p(x+1,657),[vaca]));
   assert.ok(corpos.passagem(p(x+1,657),p(x,657),[vaca]));
 }
 assert.equal(corpos.passagem(p(370,644),p(435,644),[vaca]),false);
});
test('pasto contém um ator para cada animal adotado e preserva visitantes',()=>{
 const s=state(),actors=[{kind:'animal',key:'cow'},{kind:'npc',key:'npc_renko'},{kind:'animal',key:'cow'},{kind:'animal',key:'sheep'}];
 assert.deepEqual(farm.residents(s,actors),[actors[1]]);
 s.village.herd.animal_cow={};assert.deepEqual(farm.residents(s,actors),[actors[0],actors[1]]);
});
test('rebanho inteiro mantém o apoio no cercado e a galinha anda entre a porta e a cerca',()=>{
 const animals=require('../habitantes-animados.js'),s=state();
 for(const key of ['cow','goat','sheep','chicken'])s.village.herd['animal_'+key]={};
 for(let t=0;t<40;t+=.17){
   const herd=farm.residents(s,animals.farm(s,t)).filter(a=>a.kind==='animal');
   assert.equal(herd.length,4);
   for(const a of herd)assert.ok(farm.animalClear(a.x/1536,a.y/1024,a),a.key);
 }
 assert.equal(farm.clearance(510/1500,.720),true);
 assert.equal(farm.clearance(510/1500,.738),false);
 assert.equal(farm.clearance(395/1500,.620),true);
 assert.equal(farm.clearance(398/1500,.620),false);
 assert.equal(farm.clearance(403/1500,.651),true);
});
test('a sola mantém quatro pixels físicos de profundidade após a ampliação da fazenda',()=>{
 const dy=4*1000/(1024*farm.escala);
 for(const [x,borda] of [[1015,625],[1280,433]]){
   assert.equal(world.collision('farm',x/1500,(borda+dy-.1)/1000),false);
   assert.equal(world.collision('farm',x/1500,(borda+dy+.1)/1000),true);
 }
});
test('regar o canteiro antes de plantar mantém a umidade; adubo exige uma planta em crescimento',()=>{
 const s=state(),v=s.village,p=v.plots[0],run=id=>village.act(s,'v:plots:'+id);
 run('till');assert.equal(run('fert'),'Ação indisponível neste estado.');
 run('water');assert.equal(p.watered,true);
 run('seed:item_seed_wheat');assert.equal(p.watered,true);
 const stock=s.bag.fertilizer_simple;run('fert');assert.equal(p.fert,true);assert.equal(s.bag.fertilizer_simple??0,stock-1);
 p.age=village.cropDays(p.seed);run('harvest');assert.equal(p.seed,null);assert.equal(p.fert,false);
 run('seed:item_seed_wheat');p.age=village.cropDays(p.seed);
 assert.equal(run('fert'),'Ação indisponível neste estado.');assert.equal(p.fert,false);
});
test('obra completada não pode duplicar as parcelas da estufa',()=>{
 const s=state();s.bag.item_material_wood=60;s.gold=2800;
 village.act(s,'v:buildings:greenhouse');assert.equal(s.village.construction.id,'greenhouse');
 for(let i=0;i<5;i++)village.act(s,'v:bed:sleep');
 assert.equal(s.village.plots.length,18);assert.ok(s.village.homesBuilt.includes('greenhouse'));
 assert.equal(village.act(s,'v:buildings:greenhouse'),'Ação indisponível neste estado.');
 village.act(s,'v:bed:sleep');assert.equal(s.village.plots.length,18);
});

test('visita do quintal não aparece na faixa escura da cabana em tela vertical',()=>{
 const s=state(),fora=[{kind:'npc',x:930,y:340}];
 s.village.cabana={version:1};
 s.village.homesBuilt=['expansion','kitchen','pantry'];
 s.x=942/1500;s.y=182/1000;
 assert.equal(farm.room(s),'farmhouse');
 assert.deepEqual(farm.residents(s,fora),[]);
 s.y=340/1000;
 assert.deepEqual(farm.residents(s,fora),fora);
});
