'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const aldeia=require('../aldeia.js'),av=require('../aventura.js'),D=require('../aventura-dados.js');
const bag=require('../mochila.js'),estado=require('../estado.js');
const copper='item_material_copper_ore',iron='item_material_iron_ore',stone='item_material_stone';
function game(){
  const s=estado.novo();
  s.scene='cave';s.adv.world=713;
  return s;
}
const slots=new WeakMap();
function reload(s){
  let saved;
  const storage=slots.get(s)||{getItem:()=>saved??null,setItem:(_,value)=>saved=value};
  assert.ok(estado.salvar(s,'teste',storage));
  const loaded=estado.carregar('teste',storage);
  assert.ok(loaded);
  slots.set(loaded,storage);
  return loaded;
}
function strike(s,node){
  s.x=node.x;s.y=node.y;
  return estado.dispatch(s,'av:mine:'+node.id);
}
function mine(s,node){
  const key=D.ores[node.type].item,before=s.bag[key]||0;
  for(let i=0;i<node.remaining;i++)strike(s,node);
  assert.equal(s.bag[key],before+1);
}
test('semente 713 · vinte tentativas, viagem e recarga dão uma pedra auxiliar antes da extração de ferro',()=>{
  let s=game();
  const first=av.view(s),vein=first.nodes.find(n=>D.ores[n.type].item===iron);
  const energy=s.energy,nodes=JSON.stringify(s.adv.visited['1-1'].nodes);
  const livre=()=>globalThis.PisoCaverna.clear(vein.x,vein.y,s.adv.visited['1-1'].nodes);
  assert.equal(livre(),false);
  assert.match(strike(s,vein),/Pedra recuperada/);
  assert.equal(livre(),true);
  for(let i=1;i<20;i++)assert.match(strike(s,vein),/exige picareta grau 2/);
  assert.equal(s.energy,energy-1);assert.equal(s.bag[stone],1);
  assert.equal(JSON.stringify(s.adv.visited['1-1'].nodes),nodes);
  assert.deepEqual(s.adv.visited['1-1'].pedrasRetiradas,[vein.id]);
  s.adv.floor=2;av.view(s);s.adv.floor=1;
  s=reload(s);
  assert.equal(av.view(s).nodes.find(n=>n.id===vein.id).pedraRetirada,true);
  assert.equal(livre(),true);
  assert.match(av.actions(s,'mine').find(r=>r.id==='av:mine:'+vein.id).detail,/Veio oculto/);
  assert.match(strike(s,vein),/exige picareta grau 2/);
  assert.equal(s.energy,energy-1);assert.equal(s.bag[stone],1);
  const copperNodes=first.nodes.filter(n=>D.ores[n.type].item===copper);
  for(const n of copperNodes.slice(0,2))mine(s,n);
  s.scene='farm';
  assert.match(estado.dispatch(s,'av:pick'),/grau 2/);
  assert.equal(s.gold,60);assert.equal(s.bag[copper]||0,0);
  s.scene='cave';mine(s,vein);
  assert.equal(s.bag[stone],4);assert.equal(s.energy,energy-8);
  assert.match(strike(s,vein),/esgotado/);
  assert.equal(s.bag[iron],1);
  assert.equal(reload(s).adv.pick,2);
});

test('sem espaço, sem vigor ou dois graus abaixo não cobra nem registra a retirada',()=>{
  const s=game(),node=av.view(s).nodes.find(n=>D.ores[n.type].item===iron);
  const before=s.energy,original=s.pack;
  s.pack=s.pack.map(()=>({id:copper,n:99}));
  assert.match(av.act(s,'av:mine:'+node.id),/mochila/);
  assert.equal(s.energy,before);s.pack=original;
  s.energy=0;assert.match(strike(s,node),/Vigor/);
  assert.equal(s.adv.visited['1-1'].pedrasRetiradas,undefined);
  s.energy=before;s.adv.floor=27;
  const silver=av.view(s).nodes.find(n=>D.ores[n.type].tier===3);
  assert.match(strike(s,silver),/Exige pelo menos/);
  assert.equal(s.energy,before);assert.equal(s.bag[stone],undefined);
  s.adv.floor=1;
  assert.match(strike(s,node),/Pedra recuperada/);
  s.adv.run++;
  const next=av.view(s).nodes.find(n=>D.ores[n.type].tier===2);
  assert.match(strike(s,next),/Pedra recuperada/);
  assert.equal(s.bag[stone],2);
});

test('save legado sem grau começa no 1 e a oficina não cobra parcialmente',()=>{
  let s=game();
  delete s.adv.pick;
  s=reload(s);
  assert.equal(s.adv.pick,1);
  const ores=av.view(s).nodes.filter(n=>D.ores[n.type].item===copper);
  mine(s,ores[0]);
  s.scene='farm';
  assert.match(estado.dispatch(s,'av:pick'),/Requer 40 moedas e 2 × .*cobre/);
  assert.equal(s.gold,100);assert.equal(s.bag[copper],1);
  s.scene='cave';mine(s,ores[1]);
  s.scene='farm';s.gold=39;
  assert.match(estado.dispatch(s,'av:pick'),/Requer 40 moedas e 2 × .*cobre/);
  assert.equal(s.gold,39);assert.equal(s.bag[copper],2);assert.equal(s.adv.pick,1);
});

test('cada custo é pago com minério do grau anterior e ouro de remessas da própria campanha',t=>{
  const s=game();
  // Simulação econômica. Acesso direto aos andares para separar o custo
  // da picareta do tempo de combate e da navegação. Nenhum prêmio injetado.
  const stages=[[2,40,copper,2,1],[3,120,iron,3,1],[4,300,'item_material_silver_ore',3,26],
    [5,600,'item_material_arcane_crystal',3,56],[6,1000,'item_material_mithril_ore',3,56]];
  let ironFloor=1,total=0,blows=0;
  function rest(){
    s.scene='farm';
    aldeia.act(s,'v:bed:sleep');
    s.scene='cave';
  }
  function extract(id,from){
    s.scene='cave';
    for(let floor=from;floor<=99;floor++){
      s.adv.floor=floor;
      const vein=av.view(s).nodes.find(n=>n.remaining&&D.ores[n.type].item===id);
      if(!vein)continue;
      const ore=D.ores[vein.type];
      assert.ok(ore.tier<=s.adv.pick);
      if(s.energy<vein.remaining)rest();
      const before=s.bag[id]||0;
      s.x=vein.x;s.y=vein.y;
      for(let i=0;i<vein.remaining;i++){av.act(s,'av:mine:'+vein.id);blows++;}
      assert.equal(s.bag[id],before+1);
      assert.ok(bag.sync(s));
      return floor;
    }
    assert.fail('Material sem fonte acessível · '+id);
  }
  for(const [grade,gold,item,count,start] of stages){
    assert.equal(s.adv.pick,grade-1);
    const before=s.gold;
    assert.match(av.act(s,'av:pick'),/Requer/);
    assert.equal(s.gold,before);assert.equal(s.adv.pick,grade-1);
    let last=start;
    for(let i=0;i<count;i++)last=extract(item,last);
    while(s.gold<gold){
      // Venda do ferro excedente por remessa a 15 moedas por unidade.
      const quantity=Math.min(25,Math.ceil((gold-s.gold)/15));
      for(let i=0;i<quantity;i++)ironFloor=extract(iron,ironFloor);
      s.scene='farm';
      for(let i=0;i<quantity;i++)assert.match(aldeia.act(s,'v:shipping:put:'+iron),/remessa/);
      rest();
    }
    s.scene='farm';bag.sync(s);
    const previous=s.gold,units=s.bag[item];
    assert.ok(!av.actions(s,'workshop').find(a=>a.id==='av:pick').disabled);
    assert.equal(av.act(s,'av:pick'),'Picareta grau '+grade+'.');
    assert.equal(s.bag[item],units-count);assert.equal(s.gold,previous-gold);
    total+=gold;
    t.diagnostic('Grau '+grade+' · último veio de melhoria no andar '+last+' · '+total+' moedas · '+blows+' golpes acumulados');
  }
  assert.equal(total,2060);assert.equal(s.adv.pick,6);
  assert.equal(av.act(s,'av:pick'),'Grau máximo');
  assert.equal(reload(s).adv.pick,6);
});

test('grau 6 poupa o primeiro golpe só em veios intactos com pelo menos três golpes',()=>{
  let s=game();s.adv.pick=5;
  const view=av.view(s),[started,virgin]=view.nodes.filter(n=>D.ores[n.type].item===iron);
  const small=view.nodes.find(n=>D.ores[n.type].item===copper);
  strike(s,started);
  s=reload(s);assert.equal(s.adv.pick,5);
  s.adv.pick=6;
  const costs=av.view(s).nodes;
  for(const n of [started,virgin,small]){
    assert.equal(costs.find(p=>p.id===n.id).remaining,2);
    assert.match(strike(s,n),/falta 1 golpe/);
    assert.match(strike(s,n),/Veio extraído/);
  }
  assert.equal(s.bag[iron],2);assert.equal(s.bag[copper],1);assert.equal(s.bag[stone],3);
  assert.equal(s.energy,93);
});
