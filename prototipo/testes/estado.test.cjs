const ateImpacto=require('./ate-impacto.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict');
require('../aldeia.js');require('../aventura.js');const pack=require('../mochila.js'),E=require('../estado.js');
function store(){const rows=new Map();return {getItem:k=>rows.get(k),setItem:(k,v)=>rows.set(k,v)};}
const gearIds=Object.keys(AldeiaDados.items).filter(id=>/^item_(armor|weapon)_/.test(id)).slice(0,40);
const fullPack=()=>Object.fromEntries(gearIds.map(id=>[id,1]));
test('vigor por segundo acompanha o contexto e a guarda ocupa o tempo de regeneração',()=>{
  for(const [mode,delta] of [['caverna',4.5],['caminhando',4.5],['guarda',-18],['acampamento',6.5],['superficie',15]]){
    const s=E.novo(),a=s.adv;s.scene=mode==='superficie'?'farm':'cave';
    const initial=65; // Isola as taxas de contexto acima da faixa de recuperação extra.
    s.energy=initial;
    a.visited[a.run+'-'+a.floor]={depth:a.floor,enemies:[],nodes:[],sites:[]};
    if(mode==='guarda')a.guard=a.clock+3;
    if(mode==='acampamento')a.camp={floor:a.floor,x:s.x,y:s.y,end:a.clock+3};
    for(let i=0;i<60;i++){
      if(mode==='caminhando')s.x+=.00001;
      Aventura.tick(s,1/60);
    }
    assert.ok(Math.abs(s.energy-initial-delta)<1e-6,mode);
  }
});
test('save web v1 migra uma vez sem modificar o original na leitura',()=>{
  const disk=store(),slot='cindars-hope.web.v1.campanha',s=E.novo(),id='item_consumable_potion_hp_small';
  s.version=1;delete s.origin;s.bag[id]=5;s.village.chest[id]=2;s.village.shipment[id]=1;
  s.deliveries={[id]:3};s.village.book={id:'tome_ice_studies',ready:6};
  s.bag.item_quest_nymirian_engraving=1;
  const raw=JSON.stringify(s);disk.setItem(slot,raw);
  const loaded=E.carregar('campanha',disk);
  assert.equal(loaded.version,2);assert.equal(disk.getItem(slot),raw);
  for(const [name,n] of Object.entries({bag:5,chest:2,shipment:1,deliveries:3})){
    assert.deepEqual(loaded.origin.stores[name][id],[{kind:'legacy',n,basis:0,cap:0}]);
  }
  assert.equal(loaded.origin.stores.bag.item_key_nymirian_engraving[0].kind,'legacy');
  assert.equal(loaded.village.book.originLots[0].kind,'legacy');
  assert.ok(E.salvar(loaded,'campanha',disk));
  assert.deepEqual(E.carregar('campanha',disk).origin,loaded.origin);
});
test('dados impossíveis preservam os bytes antigos e bloqueiam o autosave de outra sessão',()=>{
  const disk=store(),slot='cindars-hope.web.v1.campanha';
  for(const change of [s=>{s.version=99;},s=>{s.bag.item_sem_catalogo=1;},s=>{s.pack[0].n++;},
    s=>{s.selectedItemSlot=48;},s=>{s.adv.worn={slot_fantasma:'item_shop_armor_leather'};},
    s=>{s.village.chest.item_material_wood=-3;},s=>{s.village.jobs=[{id:'receita_inexistente'}];}]){
    const broken=E.novo();change(broken);const raw=JSON.stringify(broken);disk.setItem(slot,raw);
    assert.equal(E.inspecionar('campanha',disk).status,'invalido');
    assert.equal(E.salvar(E.novo(),'campanha',disk),false);assert.equal(disk.getItem(slot),raw);
  }
});
test('metadado de origem ausente em v2 conserva o item com revenda zero',()=>{
  const disk=store(),s=E.novo(),id='item_seed_wheat';delete s.origin;
  disk.setItem('cindars-hope.web.v1.campanha',JSON.stringify(s));
  const loaded=E.carregar('campanha',disk);assert.equal(loaded.bag[id],4);
  const quote=Procedencia.quote(loaded,'bag',id,4,25);assert.equal(quote.limited,4);assert.equal(quote.total,0);
  assert.ok(E.salvar(loaded,'campanha',disk));assert.deepEqual(E.carregar('campanha',disk).origin,loaded.origin);
});
test('falha de validação durante autosave conserva o checkpoint anterior e permite reparar a sessão',()=>{
  const disk=store(),slot='cindars-hope.web.v1.campanha',s=E.novo();assert.ok(E.salvar(s,'campanha',disk));
  const previous=disk.getItem(slot);s.selectedItemSlot=100;
  assert.equal(E.salvar(s,'campanha',disk),false);assert.equal(E.inventarioInvalido(s),true);
  assert.equal(disk.getItem(slot),previous);s.selectedItemSlot=1;
  assert.ok(E.salvar(s,'campanha',disk));assert.equal(E.inventarioInvalido(s),false);
  assert.equal(E.carregar('campanha',disk).selectedItemSlot,1);
});
test('recuperação do corpo com mochila cheia preserva o excedente e cobra Anya uma única vez',()=>{
  for(const paid of [true,false]){
    const s=E.novo();Aventura.preset(s,'av-death');
    if(paid)E.dispatch(s,'av:respawn');else E.dispatch(s,'av:tear');
    const {gold,items}=s.adv.corpse;
    const occupied=fullPack();
    s.pack=Array(40).fill(null);s.bag={...occupied};pack.sync(s);
    const action=paid?'av:recoverPaid':'av:recover';
    assert.match(E.dispatch(s,action),/itens excedentes/);
    assert.deepEqual(s.bag,occupied);assert.deepEqual(s.deliveries,items);
    assert.equal(s.adv.corpse,null);assert.equal(s.gold,gold-(paid?50:0));
    const disk=store();assert.ok(E.salvar(s,'campanha',disk));const copy=E.carregar('campanha',disk);
    E.dispatch(copy,action);assert.equal(copy.gold,s.gold);assert.deepEqual(copy.deliveries,items);
    E.dispatch(copy,'v:chest:put:'+gearIds[0]);E.dispatch(copy,'pack:claim:item_material_stone');
    assert.equal(copy.bag.item_material_stone,1);assert.equal(copy.deliveries.item_material_stone,items.item_material_stone-1);
  }
});
test('abate com mochila cheia mantém XP e permite retirar o mesmo saque uma vez após retomar',()=>{
  function fight(full){
    const s=E.novo();Aventura.preview(s,'enemies','enemy_goblin_scrounger');s.adv.world=713;
    s.pack=Array(40).fill(null);
    s.bag=full?fullPack():{};
    pack.sync(s);
    const f=s.adv.visited[s.adv.run+'-'+s.adv.floor],e=f.enemies[0];
    e.hp=1;s.x=e.x-.004;s.y=e.y;s.adv.clock=80;
    const result=ateImpacto(s,'av:light',E.dispatch);assert.match(result,/derrotado/);
    assert.equal(result.includes('Saque aguardando retirada'),full);assert.equal(e.hp,0);return s;
  }
  const free=fight(false),full=fight(true);
  assert.equal(full.xp,free.xp);assert.deepEqual(full.adv.kills,free.adv.kills);assert.deepEqual(full.deliveries,free.bag);
  const disk=store();assert.ok(E.salvar(full,'campanha',disk));const loaded=E.carregar('campanha',disk);
  const [item,qty]=Object.entries(free.bag)[0];E.dispatch(loaded,'v:chest:put:'+gearIds[0]);
  E.dispatch(loaded,'pack:claim:'+item);E.dispatch(loaded,'pack:claim:'+item);
  assert.equal(loaded.bag[item],qty);assert.equal(loaded.adv.kills.enemy_goblin_scrounger,1);
});
test('recuperar permissão de leitura preserva campanha desconhecida e permite criar em slot vazio',()=>{
  const disk=store(),offline={getItem(){throw Error('leitura indisponível');}};
  const previous=E.novo();previous.gold=235;assert.ok(E.salvar(previous,'campanha',disk));
  for(const mode of ['campanha','teste']){
    const temporary=E.novo();assert.equal(E.salvar(temporary,mode,offline),false);
    assert.equal(E.salvar(temporary,mode,disk),mode==='teste');
  }
  assert.equal(E.carregar('campanha',disk).gold,235);assert.equal(E.carregar('teste',disk).gold,100);
});
test('salvar cópia não remove a proteção da campanha contra outra aba',()=>{
  const disk=store(),s=E.novo();assert.ok(E.salvar(s,'campanha',disk));
  const other=E.carregar('campanha',disk);
  assert.ok(E.salvar(s,'teste',disk));other.gold=170;assert.ok(E.salvar(other,'campanha',disk));
  s.gold=1;assert.equal(E.salvar(s,'campanha',disk),false);
  assert.equal(E.carregar('campanha',disk).gold,170);assert.equal(E.carregar('teste',disk).gold,100);
});
test('a primeira gravação recusada mantém a revisão para retentar sem apagar uma campanha nova',()=>{
  const disk=store(),s=E.novo();const blocked={getItem:disk.getItem,setItem(){throw Error('quota');}};
  assert.equal(E.salvar(s,'campanha',blocked),false);
  const other=E.novo();other.gold=330;assert.ok(E.salvar(other,'campanha',disk));
  assert.equal(E.salvar(s,'campanha',disk),false);assert.equal(E.carregar('campanha',disk).gold,330);
});
test('histórico profundo preserva os dois slots, texto escapado e snapshots legados',()=>{
  const disk=store(),s=E.novo(),slot='cindars-hope.web.v1.campanha';
  for(let i=1;i<=24;i++)s.adv.visited['1-'+i]={depth:i,enemies:[{id:'~a; "guardião" 🌿',hp:i}],mined:[false,null]};
  const old=JSON.stringify(s);
  disk.setItem(slot,old);const legacy=E.carregar('campanha',disk);
  assert.deepEqual(legacy.adv.visited,s.adv.visited);
  assert.ok(E.salvar(legacy,'campanha',disk));
  const saved=JSON.parse(disk.getItem(slot));
  assert.equal(saved.adv.visited.codec,'floor-lz-1');
  assert.ok(E.salvar(legacy,'teste',disk));
  for(const mode of ['teste','campanha'])assert.deepEqual(E.carregar(mode,disk).adv.visited,s.adv.visited);
  saved.adv.visited.floors['1-1'].packed+='x';
  disk.setItem(slot,JSON.stringify(saved));
  assert.equal(E.carregar('campanha',disk),null);
  saved.adv.visited={codec:'floor-tokens-1',floors:{'1-1':{dictionary:['"depth"'],packed:'{~0;:1}'}}};
  disk.setItem(slot,JSON.stringify(saved));
  assert.deepEqual(E.carregar('campanha',disk).adv.visited,{'1-1':{depth:1}});
});
test('atalhoPreservaCampanha',()=>{
  const disk=store(),s=E.novo();E.salvar(s,'campanha',disk);
  const trial=E.copiaTeste(s,'av-end');E.dispatch(trial,'av:ending:seal');E.salvar(trial,'teste',disk);
  assert.deepEqual(E.carregar('campanha',disk),s);assert.deepEqual(E.carregar('teste',disk).adv,trial.adv);
  assert.notDeepEqual(trial.adv,s.adv);
});
test('pilhas separadas persistem após compra, fusão, troca e retomada',()=>{
  const s=E.novo(),disk=store();s.bag={item_material_wood:7,item_material_stone:2};pack.sync(s);
  const index=s.pack.findIndex(v=>v?.id==='item_material_wood');E.dispatch(s,'pack:select:'+index);
  E.dispatch(s,'pack:split');const other=s.pack.findIndex((v,i)=>i!==index&&v?.id==='item_material_wood');
  assert.equal(s.pack[other].n,3);E.salvar(s,'campanha',disk);const loaded=E.carregar('campanha',disk);
  assert.deepEqual(loaded.pack,s.pack);E.dispatch(loaded,'pack:move:'+other);assert.equal(loaded.pack[other].n,7);
  const rock=loaded.pack.findIndex(v=>v?.id==='item_material_stone');E.dispatch(loaded,'pack:move:'+rock);
  assert.deepEqual(loaded.pack[rock],{id:'item_material_wood',n:7});
});
test('transação recusada por falta de espaço preserva ouro, estoque e inventário',()=>{
  const s=E.novo();s.scene='town';s.hour=10;s.bag=Object.fromEntries(Array.from({length:40},(_,i)=>['teste'+i,99]));
  pack.sync(s);const before=JSON.stringify(s);assert.match(E.dispatch(s,'v:market:buy:item_seed_wheat'),/cheia/);assert.equal(JSON.stringify(s),before);
});
test('erro de storage não perde sessão e save desconhecido é rejeitado',()=>{
  const s=E.novo();assert.equal(E.salvar(s,'campanha',{setItem(){throw Error('quota');}}),false);
  assert.equal(E.carregar('campanha',{getItem:()=>'{'}),null);assert.equal(E.carregar('campanha',{getItem:()=>'{"version":99}'}),null);
});
test('autosave de uma aba antiga preserva a ação gravada pela outra aba',()=>{
  const disk=store();E.salvar(E.novo(),'campanha',disk);const a=E.carregar('campanha',disk),b=E.carregar('campanha',disk);
  E.dispatch(a,'v:plots:till');assert.equal(E.salvar(a,'campanha',disk),true);
  assert.equal(E.salvar(b,'campanha',disk),false);assert.equal(E.conflito(b),true);
  assert.equal(E.carregar('campanha',disk).village.plots[0].tilled,true);
});
test('barra rápida atribui e usa alimento apenas quando faz efeito',()=>{
  const s=E.novo();s.bag={item_fish_common:2};s.pack=[];s.pack=Array(40).fill(null);pack.sync(s);s.selectedItemSlot=0;
  E.dispatch(s,'pack:bind:2');E.dispatch(s,'pack:use:2');assert.equal(s.bag.item_fish_common,2);
  s.energy=5;s.hunger=5;E.dispatch(s,'pack:use:2');assert.equal(s.bag.item_fish_common,1);
});
test('produção em mochila cheia vira entrega recuperável após guardar um item e recarregar',()=>{
  const s=E.novo(),disk=store();s.hour=23.95;s.bag=fullPack();
  pack.sync(s);s.village.companions.npc_renko=3;E.tempo(s,.1);
  assert.equal(Object.keys(s.bag).length,40);assert.ok(s.deliveries.item_material_wood>0);
  const queued=s.deliveries.item_material_wood;E.dispatch(s,'pack:claim:item_material_wood');assert.equal(s.deliveries.item_material_wood,queued);
  E.dispatch(s,'v:chest:put:'+gearIds[0]);E.salvar(s,'campanha',disk);const loaded=E.carregar('campanha',disk);
  E.dispatch(loaded,'pack:claim:item_material_wood');assert.equal(loaded.bag.item_material_wood,1);assert.equal(loaded.village.chest[gearIds[0]],1);
});

test('poções pela mochila e atalho restauram o vital certo e consomem a pilha escolhida',()=>{
  const s=E.novo(),id='item_consumable_potion_hp_small';
  s.bag={[id]:4,item_consumable_potion_mp_medium:1,item_consumable_potion_stamina_draught:1};
  s.pack=Array(40).fill(null);pack.sync(s);E.dispatch(s,'pack:select:0');E.dispatch(s,'pack:split');
  E.dispatch(s,'pack:bind:0');s.hp=40;s.hunger=20;E.dispatch(s,'pack:use:0');
  assert.equal(s.hp,75);assert.equal(s.hunger,20);assert.equal(s.pack[0].n,1);
  s.mana=95;E.dispatch(s,'pack:food:item_consumable_potion_mp_medium');assert.equal(s.mana,100);
  s.adv.ranks.survival_cave_lungs=2;s.energy=110;E.dispatch(s,'pack:food:'+id);assert.equal(s.energy,110);
  E.dispatch(s,'pack:food:item_consumable_potion_stamina_draught');assert.equal(s.energy,120);
  s.bag.item_consumable_potion_stamina_draught=1;s.energy=10;
  assert.match(E.dispatch(s,'pack:food:item_consumable_potion_stamina_draught'),/Recarga/);
  const regen=()=>Aventura.stats(s).find(r=>r.id==='vigorRegen').value;
  assert.equal(regen(),6.75);s.adv.clock+=60;assert.equal(regen(),4.5);
  s.adv.clock+=240;E.dispatch(s,'pack:food:item_consumable_potion_stamina_draught');assert.equal(s.energy,120);
  s.hp=100;E.dispatch(s,'pack:use:0');assert.equal(s.bag[id],2);
});

test('dormir recupera os limites aprendidos de vida, mana e vigor',()=>{
  const s=E.novo();Object.assign(s.adv.ranks,{survival_hard_skin:2,magic_mana_well:2,survival_cave_lungs:2});
  s.hp=3;s.mana=4;s.energy=5;E.dispatch(s,'v:bed:sleep');
  assert.deepEqual([s.hp,s.mana,s.energy],[110,120,120]);
});
test('Água Viva restaura apenas vida, mana e vigor pelo atalho e pela mochila',()=>{
  const s=E.novo(),id='item_consumable_agua_viva';s.adv.ranks.survival_hard_skin=2;
  s.bag[id]=3;s.quick[0]=id;s.hunger=71;s.hp=32;s.fatigue=65;s.mana=18;s.energy=20;
  assert.deepEqual(pack.recovery(s,id),{hp:78,mana:82,energy:80});
  E.dispatch(s,'pack:use:0');
  assert.deepEqual([s.hp,s.mana,s.energy,s.hunger,s.fatigue,s.bag[id]],[110,100,100,71,65,2]);
  s.mana=15;E.dispatch(s,'pack:food:'+id);
  assert.deepEqual([s.hunger,s.mana,s.fatigue,s.bag[id]],[71,100,65,1]);
  E.dispatch(s,'pack:use:0');assert.equal(s.bag[id],1);
});
test('Fonte de Anya e frasco respeitam o limite de vigor e a recuperação reduzida pela vigília',()=>{
  for(const action of ['av:water','pack:food:item_consumable_agua_viva']){
    const s=E.novo();s.adv.fragments=['water'];s.adv.awakeHours=16;s.bag.item_consumable_agua_viva=1;
    Object.assign(s,{hp:50,mana:25,energy:5,fatigue:45,hunger:52});
    E.dispatch(s,action);
    assert.deepEqual([s.hp,s.mana,s.energy,s.fatigue,s.hunger,s.adv.awakeHours],[80,70,60,45,52,16],action);
  }
});
