'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const ateImpacto=require('./ate-impacto.cjs');
const test=require('node:test');
const assert=require('node:assert/strict');
const av=require('../aventura.js');
const d=require('../aventura-dados.js');
function game(){const s={scene:'cave',day:1,hour:8,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.6,bag:{}};av.init(s);s.adv.world=713;return s;}
function enabled(s,area,id){return av.actions(s,area).some(x=>x.id===id&&!x.disabled);}
function json(s){return JSON.parse(JSON.stringify(s));}
test('toque usa o alcance da arma íntegra e exige hostil vivo, descoberto e visível',()=>{
  const s=game(),rows=Array(64).fill('.'.repeat(96)),withinBow=s.x+176/caveWidth;
  const target={id:'longe',type:'enemy_cave_bat',hp:100,maxHp:100,x:withinBow,y:s.y};
  s.adv.visited['1-1']={depth:1,layout:1,enemies:[target],nodes:[],sites:[],terrain:{mine:{rows,cell:16},formations:[]}};
  const reachable=()=>av.weaponTargetInReach(s,target.id);
  assert.equal(reachable(),false);
  s.adv.right='weapon_bow_basic';s.adv.durability[s.adv.right]=80;assert.equal(reachable(),true);
  s.adv.durability[s.adv.right]=0;assert.equal(reachable(),false);
  const col=Math.floor((s.x+target.x)*48);
  s.adv.durability[s.adv.right]=80;rows[38]=rows[38].slice(0,col)+'#'+rows[38].slice(col+1);assert.equal(reachable(),false);
  rows[38]='.'.repeat(96);target.x=.9;assert.equal(reachable(),false);
  target.x=withinBow;target.sealed=true;assert.equal(reachable(),false);
  target.sealed=false;target.hp=0;assert.equal(reachable(),false);
  target.hp=100;target.type='enemy_silence_warden';s.village={flags:{warden_peaceful_forever:true}};assert.equal(reachable(),false);
});
test('o nível permite investir em destreza e o treinamento melhora a mesma espada após o save',()=>{
  const s=game();av.view(s);
  const foe=s.adv.visited['1-1'].enemies[0];foe.type='enemy_cave_bat';foe.hp=foe.maxHp=100;
  s.x=foe.x;s.y=foe.y;s.adv.target=foe.id;
  function golpe(){
    const copia=json(s),alvo=copia.adv.visited['1-1'].enemies[0];
    ateImpacto(copia,'av:light');return 100-alvo.hp;
  }
  const base=golpe();assert.equal(base,16);
  av.rewardXp(s,60);assert.equal(s.level,2);assert.equal(s.adv.points,1);
  assert.equal(golpe(),base);av.act(s,'av:attribute:dexterity');assert.equal(golpe(),base+1);
  av.act(s,'av:node:melee_iron_grip');av.act(s,'av:buy:melee_iron_grip');
  assert.equal(s.adv.points,0);assert.equal(golpe(),base+2);
  av.actions(s,'skills');assert.equal(s.adv.points,0);
});
test('recuperar o fôlego exige intervalo e respeita os limites treinados',()=>{
  const s=game();av.view(s);s.adv.ranks.survival_cave_lungs=2;
  s.energy=99;s.mana=40;av.act(s,'av:breathe');
  const first=[s.energy,s.mana];assert.ok(s.energy>100);
  assert.match(av.act(s,'av:breathe'),/Recarga/);assert.deepEqual([s.energy,s.mana],first);
  s.adv.clock+=5;av.act(s,'av:breathe');assert.equal(s.energy,av.limits(s).energy);assert.equal(s.mana,52);
});
test('morcego com mordida se aproxima antes do aviso e permite esquiva no preparo',()=>{
  const s=game(),x=s.x+140/caveWidth;
  const bat={id:'b1',type:'enemy_cave_bat',hp:30,maxHp:30,phase:1,next:0,x,y:s.y};
  s.adv.visited['1-1']={depth:1,layout:1,enemies:[bat],nodes:[],sites:[],trap:false,
    terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16},formations:[]}};
  av.tick(s,.15);
  assert.ok(bat.x<x&&!bat.pending);
  for(let i=0;i<45&&!bat.pending;i++)av.tick(s,.15);
  assert.ok(bat.pending);assert.equal(s.hp,100);
  const esquiva=json(s);
  av.act(esquiva,'av:dodge');
  for(let i=0;i<3;i++){av.tick(s,.15);av.tick(esquiva,.15);}
  assert.ok(s.hp<100);assert.equal(esquiva.hp,100);
});
test('apoio acelera o próximo ataque somente com um companheiro vivo e visível',()=>{
  function intervalo(hp,parede){
    const s=game(),rows=Array(64).fill('.'.repeat(96));
    if(parede)rows[38]=rows[38].slice(0,50)+'#'+rows[38].slice(51);
    const primeiro={id:'b1',type:'enemy_cave_bat',pack:'ninho',hp:30,maxHp:30,
      phase:1,next:0,x:.50,y:.60,pending:{id:'',at:0,x:s.x,y:s.y}};
    const segundo={...primeiro,id:'b2',x:primeiro.x+154/caveWidth,hp,pending:null,next:10};
    s.adv.visited['1-1']={depth:1,layout:1,enemies:[primeiro,segundo],nodes:[],sites:[],trap:false,
      terrain:{mine:{rows,cell:16},formations:[]}};
    av.tick(s,.15);return primeiro.next-s.adv.clock;
  }
  assert.ok(intervalo(30,false)<intervalo(0,false));
  assert.equal(intervalo(30,true),intervalo(0,false));
});
test('o passo encurta só durante a recuperação de um ataque executado na caverna',()=>{
  const s=game();
  av.view(s);const f=s.adv.visited['1-1'];
  const foe=f.enemies.find(e=>!e.boss);s.x=foe.x;s.y=foe.y;s.adv.target=foe.id;
  const normal=av.speed(s);
  ateImpacto(s,'av:light');assert.ok(av.speed(s)<normal);
  const end=s.adv.attackStepUntil;ateImpacto(s,'av:light');
  assert.equal(s.adv.attackStepUntil,end);
  s.adv.clock=end;assert.equal(av.speed(s),normal);
});
test('nascimentos não ocupam as rodas, e esgotar um veio libera sua base',()=>{
  const floor=require('../piso-caverna.js');
  for(const seed of [20,32,713,1,4]){
    const s=game();s.adv.world=seed;
    const view=av.view(s),snap=s.adv.visited['1-1'];
    for(const e of view.enemies)assert.ok(floor.clear(e.x,e.y,snap.nodes),seed+' / '+e.id);
    for(const n of view.nodes){
      assert.ok(floor.clear(n.x,n.y));assert.ok(!floor.clear(n.x,n.y,snap.nodes));
      const raw=snap.nodes.find(v=>v.id===n.id);raw.remaining=0;
      assert.ok(floor.clear(n.x,n.y,snap.nodes));
    }
  }
});
test('save antigo com minério entre as rodas conserva o registro e mostra um ponto acessível',()=>{
  const s=game();av.view(s);const saved=json(s);
  const nodes=saved.adv.visited['1-1'].nodes;nodes[0].x=.650533;nodes[0].y=.250180;
  const prior=json(nodes);const ore=av.view(saved).nodes[0];
  assert.deepEqual(nodes,prior);assert.notEqual(ore.y,nodes[0].y);
  assert.deepEqual(av.view(json(saved)).nodes[0],ore);
});
test('uma esquiva contra a carroça termina ao lado das rodas',()=>{
  const s=game(),floor=require('../piso-caverna.js'),snapshot=av.view(s);
  const inicio=(floor.cart.x-63/floor.escala)/1536;
  s.x=inicio;s.y=(floor.cart.y-7/floor.escala)/1024;
  const target=s.adv.visited['1-1'].enemies.find(e=>e.id===snapshot.enemies[0].id);
  target.x=inicio-.023/floor.escala;target.y=s.y;s.adv.target=target.id;s.adv.heading='right';
  av.act(s,'av:dodge');
  assert.ok(s.x>inicio&&s.x*1536<=floor.cart.x-38/floor.escala);assert.ok(floor.clear(s.x,s.y));
});
test('o apoio das botas respeita faces e cantos da malha, inclusive numa investida',()=>{
  const floor=require('../piso-caverna.js'),rows=Array(64).fill('.'.repeat(96));
  rows[35]=rows[35].slice(0,40)+'#'+rows[35].slice(41);
  const f={nodes:[],sites:[],terrain:{mine:{rows,cell:16},formations:[]}};
  floor.attachSites(f,'teste');
  const clear=(x,y)=>floor.clear(x/1536,y/1024,f.nodes);
  assert.equal(clear(637,568),false);assert.equal(clear(635,568),true);
  assert.equal(clear(638,559),false);assert.equal(clear(636,558),true);
  const player={x:610/1536,y:542/1024},foe={type:'guardião',boss:true,x:550/1536,y:player.y};
  floor.move(foe,690/1536,player.y,f.nodes,[player]);
  assert.ok(foe.x<player.x&&foe.x*1536>582&&floor.separado(player,foe));
  const old=player.x;floor.move(player,540/1536,player.y,f.nodes,[foe]);
  assert.ok(player.x>foe.x&&player.x<=old&&floor.separado(player,foe));
});
test('salões de gelo densos acomodam cada criatura e restauram suas posições no snapshot',()=>{
  const geometry=require('../piso-caverna.js');
  for(const seed of [1,19,169,328,390,713,982,1701]){
    const s=game();s.adv.world=seed;s.adv.floor=28;av.view(s);
    const f=s.adv.visited['1-28'],saved=json(f.enemies);
    for(const [i,e] of f.enemies.entries()){
      assert.ok(geometry.clear(e.x,e.y,f.nodes),seed+'/'+e.id);
      assert.ok(f.enemies.slice(0,i).every(o=>geometry.separado(e,o)));
    }
    const reload=json(s);av.view(reload);assert.deepEqual(reload.adv.visited['1-28'].enemies,saved);
    const fresh=game();fresh.adv.world=seed;fresh.adv.floor=28;av.view(fresh);
    assert.deepEqual(fresh.adv.visited['1-28'].enemies,saved);
  }
});
test('revisitaPreservaAndar',()=>{
  const s=game(),first=av.view(s),ore=first.nodes[0];
  s.adv.pick=6;
  for(let i=0;i<ore.remaining;i++)av.act(s,'av:mine:'+ore.id);
  ateImpacto(s,'av:light');
  const chest=first.sites.find(site=>site.kind==='treasure');s.x=chest.x;s.y=chest.y;
  const f=s.adv.visited['1-1'];
  for(const e of f.enemies)if(f.terrain.mine.encounter.cacheRisk.guardIds.includes(e.id))e.hp=0;
  assert.match(av.act(s,'av:caveChest'),/Baú aberto/);
  const snap=json(s.adv.visited['1-1']);
  av.act(s,'av:down');av.act(s,'av:up');
  assert.deepEqual(json(s.adv.visited['1-1']),snap);
  const loaded=json(s);av.init(loaded);assert.deepEqual(av.view(loaded),av.view(s));
  assert.equal(av.view(loaded).nodes[0].remaining,0);
});
test('dois graus abaixo não consomem vigor nem dão pedra; um grau abaixo preserva o veio',()=>{
  const s=game();av.view(s);const node=s.adv.visited['1-1'].nodes[0];
  node.type='resnode_ore_arcane_crystal_b4';node.remaining=2;
  const tier=d.ores[node.type].tier,id='av:mine:'+node.id;
  s.adv.pick=tier-2;const energy=s.energy;
  assert.match(av.act(s,id),/Exige pelo menos/);assert.equal(s.energy,energy);assert.deepEqual(s.bag,{});assert.equal(node.remaining,2);
  s.adv.pick++;assert.match(av.act(s,id),/Pedra recuperada/);assert.equal(s.bag.item_material_stone,1);assert.equal(node.remaining,2);
  s.adv.pick++;av.act(s,id);assert.equal(node.remaining,1);assert.equal(s.bag.item_material_stone,1);
});
test('reproducaoPorSemente',()=>{
  const one=game(),two=game();assert.deepEqual(av.view(one),av.view(two));
  ++two.adv.run;assert.notEqual(av.view(one).layout,av.view(two).layout);
});
test('o baú do ramal paga por risco original e profundidade e exige alcançar o local uma só vez',()=>{
  for(const [depth,tier,coins] of [[1,1,10],[25,2,14],[75,3,23]]){
    const s=game();s.adv.floor=depth;av.view(s);
    const f=s.adv.visited['1-'+depth],site=f.sites.find(p=>p.kind==='treasure');
    f.terrain.mine.encounter.cacheRisk={tier,guardIds:f.enemies.map(e=>e.id),detour:400};
    for(const e of f.enemies)e.hp=0;
    s.x=0;s.y=0;
    assert.match(av.act(s,'av:caveChest'),/Aproxime/);assert.equal(s.gold,100);
    s.x=site.x;s.y=site.y;
    s.adv.pick=6;
    const best=f.nodes.map(n=>d.ores[n.type]).sort((a,b)=>b.tier-a.tier)[0].item;
    const preview=av.actions(s,'mine').find(a=>a.id==='av:caveChest').detail;
    assert.ok(preview.includes(coins+' moedas'));
    f.rivalLoot=best;
    const fresh=json(s);const message=av.act(s,'av:caveChest');
    assert.equal(message,av.act(fresh,'av:caveChest'));assert.equal(s.gold,100+coins);
    assert.equal(s.bag[best],1+(tier===3?2:1));assert.equal(s.bag.item_material_stone,2);
    const load=json(s);assert.match(av.act(load,'av:caveChest'),/vazio/);
    assert.equal(load.gold,s.gold);assert.deepEqual(load.bag,s.bag);
  }
});
test('baú antigo mantém a recompensa original e baú novo respeita o grau da ferramenta',()=>{
  const s=game();s.adv.floor=70;
  const site=av.view(s).sites.find(p=>p.kind==='treasure'),f=s.adv.visited['1-70'];
  s.x=site.x;s.y=site.y;
  const risk=f.terrain.mine.encounter;delete risk.cacheRisk;
  f.enemies[0].x=site.x;f.enemies[0].y=site.y;
  const load=json(s);av.act(load,'av:caveChest');
  assert.equal(load.gold,108);assert.deepEqual(load.bag,{...s.bag,item_material_stone:(s.bag.item_material_stone||0)+2});
  risk.cacheRisk={tier:3,guardIds:[],detour:500};s.adv.pick=1;
  const before={...s.bag};av.act(s,'av:caveChest');
  assert.deepEqual(s.bag,{...before,item_material_stone:(before.item_material_stone||0)+4});
});
test('somente vigia original vivo, hostil e com visão próxima impede abrir o baú',()=>{
  const s=game(),site=av.view(s).sites.find(p=>p.kind==='treasure'),f=s.adv.visited['1-1'];
  const [guard,other]=f.enemies;
  s.x=guard.x=other.x=site.x;s.y=guard.y=other.y=site.y;
  f.terrain.mine.encounter.cacheRisk={tier:2,guardIds:[guard.id],detour:300};
  assert.match(av.act(s,'av:caveChest'),/vigias/);assert.equal(s.gold,100);
  const load=json(s);assert.match(av.act(load,'av:caveChest'),/vigias/);
  const row=()=>av.actions(s,'mine').find(r=>r.id==='av:caveChest');
  guard.sealed=true;assert.ok(!row().disabled);guard.sealed=false;
  guard.hp=0;assert.ok(!row().disabled);guard.hp=5;
  const mine=f.terrain.mine,cellY=Math.floor(site.y*1024/mine.cell),cellX=Math.floor(site.x*1536/mine.cell);
  const before=mine.rows[cellY];guard.x+=(mine.cell*2)/1536;
  mine.rows[cellY]=before.slice(0,cellX+1)+'#'+before.slice(cellX+2);
  assert.ok(!row().disabled);mine.rows[cellY]=before;
  guard.x=site.x+257/(1536*require('../piso-caverna.js').escala);
  assert.match(av.act(s,'av:caveChest'),/Baú aberto/);assert.equal(other.hp>0,true);
});
test('parede protege o baú e as marcas preservam frações de ouro e cristal secreto ao abrir',t=>{
  const s=game(),site=av.view(s).sites.find(p=>p.kind==='treasure');
  const f=s.adv.visited['1-1'],mine=f.terrain.mine;
  const savedMarks=globalThis.Marcas;
  t.after(()=>{if(savedMarks===undefined)delete globalThis.Marcas;else globalThis.Marcas=savedMarks;});
  globalThis.Marcas={modifier:(_,key)=>({GoldFindPercent:.05,SecretItemChancePercent:1}[key]||0)};
  mine.encounter.cacheRisk={tier:1,guardIds:[],detour:100};
  s.x=site.x;s.y=site.y;s.adv.goldRemainder=.75;
  const cellX=Math.floor(s.x*1536/mine.cell),cellY=Math.floor(s.y*1024/mine.cell),row=mine.rows[cellY];
  mine.rows[cellY]=row.slice(0,cellX)+'#'+row.slice(cellX+1);
  assert.match(av.act(s,'av:caveChest'),/Aproxime/);assert.equal(s.gold,100);
  mine.rows[cellY]=row;
  const receipt=av.act(s,'av:caveChest');assert.match(receipt,/11 moedas/);
  assert.equal(s.gold,111);assert.equal(s.adv.goldRemainder,.25);
  assert.equal(s.bag.item_material_arcane_crystal,1);
});
test('recuperacaoSemDuplicarItens',()=>{
  const s=game();av.preset(s,'av-death');av.act(s,'av:respawn');
  assert.equal(s.adv.run,2);assert.ok(s.adv.checkpoints.includes(5));assert.equal(s.scene,'farm');
  assert.deepEqual([s.x,s.y],[.17,.46]);
  av.act(s,'av:recoverPaid');assert.equal(s.bag.item_material_stone,2);assert.equal(s.gold,50);
  av.act(s,'av:recoverPaid');assert.equal(s.bag.item_material_stone,2);assert.equal(s.gold,50);
});
test('lagrimaConsumidaUmaVez',()=>{
  const s=game();av.preset(s,'av-death');av.act(s,'av:tear');av.act(s,'av:tear');
  assert.equal(s.hp,100);assert.equal(s.adv.dead,false);assert.equal(s.scene,'cave');assert.equal(s.bag.item_goddess_tear,undefined);
});
test('escolhaFinalRespeitaFragmentos',()=>{
  const s=game();av.act(s,'av:ending:use');assert.equal(s.adv.confirm,null);
  av.preset(s,'av-end');av.act(s,'av:ending:use');assert.equal(s.adv.ending,null);av.act(s,'av:cancel');
  av.act(s,'av:ending:protect');av.act(s,'av:confirmEnding');assert.equal(s.adv.ending,'protect');
  av.act(s,'av:ending:use');av.act(s,'av:confirmEnding');assert.equal(s.adv.ending,'protect');
  av.act(s,'av:ithryndor');assert.equal(s.adv.branchDone,true);
});
test('campanhaComTodosOsFragmentosEAtoFinal',()=>{
  const s=game();
  const forge=require('../equipamento-jogo');
  for(let floor=1;floor<=101;floor++){
    assert.equal(s.adv.floor,floor);
    for(let boss;(boss=av.view(s).enemies.find(x=>x.boss));){
      // A bancada de marcos abstrai os combates comuns. A jornada mede o XP sem concessões.
      while(s.level<av.recommendedLevel(floor))av.rewardXp(s,av.nextXp(s.level)-s.xp);
      s.adv.durability.weapon_sword_iron=d.weapons.weapon_sword_iron.durability;
      // A bancada mantém a espada inicial, pagando reforços com o saldo obtido
      // e respeitando o minério e a profundidade de cada marco.
      for(let n=0;n<10;n++){
        const offer=forge.quote(s,'weapon_sword_iron','plus');
        if(offer.disabled)break;
        const before=s.gold;
        forge.act(s,offer.id);
        assert.equal(s.gold,before-offer.price);
      }
      while(enabled(s,'character','av:attribute:strength'))av.act(s,'av:attribute:strength');
      for(const id of ['melee_iron_grip','magic_mana_well','magic_arcane_edge','magic_arcane_bolt_mastery']){
        av.act(s,'av:node:'+id);
        for(let n=0;n<3&&enabled(s,'skills','av:buy:'+id);n++)av.act(s,'av:buy:'+id);
      }
      // A bancada de progressão permite até dois minutos por chefe.
      const segundos=120;
      s.adv.grace=s.adv.clock+segundos;
      av.act(s,'av:target:'+boss.id);
      const geometry=require('../piso-caverna.js'),nodes=s.adv.visited[s.adv.run+'-'+floor].nodes;
      for(let j=0;j<segundos/.75&&av.view(s).enemies.some(x=>x.id===boss.id);j++){
        const target=av.view(s).enemies.find(x=>x.id===boss.id),points=[];
        for(let k=0;k<16;k++)points.push({x:target.x+Math.cos(k*Math.PI/8)*30/caveWidth,y:target.y+Math.sin(k*Math.PI/8)*30/caveHeight});
        const approach=points.find(p=>geometry.clear(p.x,p.y,nodes)&&geometry.separado(p,target)&&av.sight(s,p,target));
        assert.ok(approach,'posição de combate no andar '+floor);Object.assign(s,approach);
        if(s.energy<15)av.act(s,'av:breathe');
        if(floor===101&&enabled(s,'battle','av:magic'))av.act(s,'av:magic');
        av.act(s,'av:heavy');av.tick(s,.25);av.tick(s,.25);av.tick(s,.25);
      }
      assert.ok(!av.view(s).enemies.some(x=>x.id===boss.id),'guardião do andar '+floor);
    }
    if(s.adv.carried.length){
      const fragment=s.adv.carried[0];av.act(s,'av:surface');s.scene='town';
      av.act(s,'av:integrate:'+fragment);s.scene='cave';
    }
    if(floor<101)av.act(s,'av:down');
  }
  assert.deepEqual(s.adv.fragments,['water','memory','life','hope']);av.act(s,'av:surface');s.scene='town';
  av.act(s,'av:ending:seal');av.act(s,'av:confirmEnding');assert.equal(s.adv.ending,'seal');
});
test('habilidadeCompartilhaRecargaEReembolsaPatentes',()=>{
  const s=game();av.preset(s,'av-magic');const slot=s.adv.slots[0];
  const foe=av.view(s).enemies.find(e=>!e.sealed);
  s.x=foe.x;s.y=foe.y;s.adv.target=foe.id;
  av.act(s,'av:slot:0');
  const mana=s.mana;assert.match(av.act(s,'av:slot:0'),/Recarga/);assert.equal(s.mana,mana);
  assert.ok(s.adv.cooldowns[slot]>0);s.adv.fragments=['water','memory'];
  const spent=Object.values(s.adv.ranks).reduce((sum,n)=>sum+n,0),old=s.adv.points;
  av.act(s,'av:respec');av.act(s,'av:refund');assert.equal(s.adv.points,old+spent);assert.deepEqual(s.adv.slots,[null,null,null,null]);
});
test('catalogosReaisETodasAsSituacoesDiretas',()=>{
  assert.ok(Object.keys(d.enemies).length>150);assert.equal(Object.keys(d.spells).length,14);
  for(const [id] of av.presets){
    const s=game();assert.equal(av.preset(s,id),true);
    assert.ok(av.actions(s,av.presetArea(id)).length>0,id);
  }
});
test('gate100SemVidaNaoAbre101',()=>{
  const s=game();av.preset(s,'av-100');s.adv.fragments=[];s.adv.gate=true;
  s.adv.visited['1-100'].enemies.find(x=>x.boss).hp=0;
  assert.equal(enabled(s,'descent','av:down'),false);
});

test('todosOsIdsDoLaboratorioTemEstadoJogavel',()=>{
  for(const group of ['enemies','weapons','spells','nodes'])for(const [id,def] of Object.entries(d[group])){
    const s=game(),area=av.preview(s,group,id);
    if(group==='enemies')assert.equal(av.view(s).enemies[0].type,id);
    if(group==='weapons')assert.equal(s.adv.right,id);
    if(group==='spells')assert.equal(s.adv.spell,id);
    if(group==='nodes'){
      const row=av.actions(s,area).find(action=>action.id==='av:buy:'+id);
      assert.ok(!row.disabled,def.name);
    }
  }
});
test('aneisNaoEmpilhamEAmuletoAplicaCura',()=>{
  const s=game();av.preset(s,'av-gear');s.bag.item_acc_ring_finan=2;
  av.act(s,'av:wear:item_acc_ring_finan');av.act(s,'av:wear2:item_acc_ring_finan');
  assert.equal(av.modifier(s,'GoldGainPercent'),.05);
  av.act(s,'av:wear:item_acc_amulet_anya');s.hp=25;
  av.act(s,'av:spell:spell_minor_heal');av.act(s,'av:cast');
  assert.equal(s.hp,25);for(let i=0;i<5;i++)av.tick(s,.24);
  assert.equal(s.hp,63);av.act(s,'av:takeOff:ring2');assert.equal(s.bag.item_acc_ring_finan,1);
});
test('forjaVivaPreparaQualidadeUmaVezPorDia',()=>{
  const s=game();av.preset(s,'av-forge');av.act(s,'av:forge:quality');
  const r={output:'item_shop_weapon_sword_iron',ingredients:{item_material_iron:5},qty:1,duration:10};
  const plan=av.craftPlan(s,r);assert.equal(plan.forge,true);assert.match(plan.output,/_living_forge_q2$/);assert.equal(plan.duration,7);
  av.commitCraft(s,plan);av.act(s,'av:forge:material');assert.equal(av.craftPlan(s,r).forge,false);
  s.day++;av.act(s,'av:forge:material');assert.equal(av.craftPlan(s,r).ingredients.item_material_iron,4);
  s.bag[plan.output]=1;av.act(s,'av:equipMode');av.act(s,'av:arm:'+plan.output);
  assert.equal(s.adv.weaponMax.weapon_sword_iron,119);
});
test('conflitoEntreEspeciesAlteraVitaisSemTrocarIdentidades',()=>{
  const s=game();av.preset(s,'av-conflict');s.x=.05;s.y=.05;
  const initialXp=s.xp,before=av.view(s).enemies.map(e=>[e.id,e.hp]);av.tick(s,.15);
  const after=av.view(s).enemies;
  assert.ok(after.some(e=>before.some(([id,hp])=>id===e.id&&e.hp<hp)));
  assert.deepEqual(after.map(e=>e.id),before.map(([id])=>id));assert.equal(s.xp,initialXp);
});
test('tresPoliticasDePosJogoAlteramRecursosDaCampanha',()=>{
  for(const ending of ['protect','seal','use']){
    const s=game();av.preset(s,'av-end');av.act(s,'av:ending:'+ending);av.act(s,'av:confirmEnding');av.act(s,'av:aftermath');
    if(ending==='protect')assert.equal(s.bag.item_consumable_agua_viva,1);
    if(ending==='seal'){assert.equal(s.adv.barrier,30);assert.equal(s.adv.sealNext,true);}
    if(ending==='use'){assert.equal(s.bag.item_material_bromecian_alloy,1);assert.equal(s.adv.corruption,1);}
    const state=json(s);av.act(s,'av:aftermath');assert.deepEqual(json(s),state);
  }
});
test('fimDoMesInfluenciaFrascoENaoDuplicaConcessao',()=>{
  const s=game();av.preset(s,'av-memory');s.day=28;
  av.act(s,'av:bottle');assert.equal(s.bag.item_consumable_agua_viva,2);
  av.act(s,'av:bottle');assert.equal(s.bag.item_consumable_agua_viva,2);
});
test('canalCarregadoExigePreparacaoEConsomeVigor',()=>{
  const s=game();av.preview(s,'enemies',av.view(s).enemies[0].type);const energy=s.energy;
  av.act(s,'av:release');assert.equal(s.energy,energy);
  av.act(s,'av:charge');assert.ok(s.adv.charge);av.tick(s,.2);av.act(s,'av:release');
  assert.ok(s.energy<energy);assert.equal(s.adv.charge,null);
});
test('afinidadeExclusivaDaMagiaSoTrocaAposRespec',()=>{
  const s=game();av.preview(s,'nodes','magic_capstone_elemental_confluence');av.act(s,'av:buy:magic_capstone_elemental_confluence');
  av.act(s,'av:variant:anya');av.act(s,'av:variant:senya');assert.equal(s.adv.variants.magic,'anya');
  s.adv.fragments=['water','memory'];av.act(s,'av:respec');av.act(s,'av:refund');assert.deepEqual(s.adv.variants,{});
});
test('estoqueDeCargasPreservaAcaoRecusada',()=>{
  const s=game();av.preview(s,'nodes','crafting.irrigador_portatil');
  const id='skill_crafting_irrigador_portatil';s.adv.slots[0]=id;s.adv.ranks['crafting.irrigador_portatil']=1;
  s.scene='farm';s.x=663/1500;s.y=.362;s.village={homesBuilt:[],plots:Array.from({length:4},()=>({tilled:true,watered:false}))};
  delete s.bag.item_consumable_irrigator_charge;assert.match(av.act(s,'av:slot:0'),/Requer/);assert.equal(s.village.plots.some(p=>p.watered),false);
  s.bag.item_consumable_irrigator_charge=1;av.act(s,'av:slot:0');
  assert.equal(s.village.plots.filter(p=>p.watered).length,3);assert.equal(s.bag.item_consumable_irrigator_charge,undefined);
});

test('tomoExigeTresLeiturasEPergaminhoDeUsoNaoEnsina',()=>{
  const s=game();s.scene='farm';s.bag.tome_ice_studies=1;s.bag.item_consumable_scroll_cast_barrier=1;
  av.act(s,'av:equipMode');av.act(s,'av:read:tome_ice_studies');av.act(s,'av:read:tome_ice_studies');
  assert.equal(s.adv.grimoire.includes('spell_ice_spike'),false);
  av.act(s,'av:read:tome_ice_studies');assert.ok(s.adv.grimoire.includes('spell_ice_spike'));
  av.act(s,'av:read:item_consumable_scroll_cast_barrier');assert.equal(s.adv.barrier,40);
  assert.ok(!s.adv.grimoire.includes('spell_arcane_barrier'));assert.equal(s.bag.item_consumable_scroll_cast_barrier,undefined);
});
test('recuperarCorpoRestauraOuroEArsenalMasNaoXpDoNivel',()=>{
  const s=game();s.xp=33;av.preset(s,'av-death');assert.equal(s.gold,0);assert.equal(s.xp,0);assert.equal(s.adv.right,null);
  av.act(s,'av:tear');assert.ok(s.adv.corpse);assert.equal(s.gold,0);
  av.act(s,'av:recover');assert.equal(s.gold,100);assert.equal(s.adv.right,'weapon_sword_iron');assert.equal(s.adv.corpse,null);
});
test('osTrezeTiposDeAtaquePossuemAcaoNoCatalogo',()=>{
  assert.equal(new Set(Object.values(d.enemyActions).map(action=>action.kind)).size,13);
  for(const set of Object.values(d.sets))for(const id of set.actions||[])assert.ok(d.enemyActions[id],id);
});

test('desmontagemDaReceitaRecuperaApenasMateriaisComuns',()=>{
  const village=require('../aldeia-dados.js'),s=game(),id='item_armor_robe_arcane';
  s.scene='farm';s.bag[id]=1;s.adv.ranks.crafting_salvage_method=1;
  const recipe=Object.values(village.recipes).find(r=>r.output===id);
  assert.ok(enabled(s,'workshop','av:salvage:'+id));
  av.act(s,'av:salvage:'+id);assert.equal(s.bag[id],undefined);
  for(const [key,n] of Object.entries(recipe.ingredients)){
    if(d.commonMaterials[key])assert.ok(s.bag[key]>=Math.floor(n*.4));
    else assert.equal(s.bag[key],undefined);
  }
});
test('vitoriaEntregaDropGarantidoDaFamiliaSemDuplicar',()=>{
  const s=game(),row=Object.entries(d.enemies).find(([,enemy])=>d.loot[enemy.loot]?.fixed?.length);
  const [type,def]=row,drop=d.loot[def.loot].fixed[0];
  av.preview(s,'enemies',type);const enemy=s.adv.visited[s.adv.run+'-'+s.adv.floor].enemies[0];enemy.hp=1;
  s.x=enemy.x;s.y=enemy.y;
  ateImpacto(s,'av:light');assert.ok(s.bag[drop.id]>=drop.min);
  const count=s.bag[drop.id];ateImpacto(s,'av:light');assert.equal(s.bag[drop.id],count);
});


test('alcance do ataque leve é igual nas duas direções do mundo',()=>{
  const scale=require('../piso-caverna.js').escala;
  for(const pixels of [30,41,43,44,47.2,48,90]){
    const checks=[];
    for(const [x,y] of [[pixels/(1536*scale),0],[0,pixels/(1024*scale)]]){
      const s=game();av.view(s);
      const {enemies,nodes}=s.adv.visited['1-1'],enemy=enemies[0];
      for(const other of enemies.slice(1))other.hp=0;
      // Compare o alcance em duas galerias com linha de visão, sem outro alvo candidato.
      const floor=require('../piso-caverna.js');
      let start;
      for(let j=10;j<56&&!start;j++)for(let i=8;i<88&&!start;i++){
        const p={x:(i+.5)/96,y:(j+.5)/64},end={x:p.x+x,y:p.y+y};
        if(floor.clear(p.x,p.y,nodes)&&floor.clear(end.x,end.y,nodes)&&av.sight(s,p,end))start=p;
      }
      assert.ok(start,'trecho caminhável para '+pixels+' px');
      Object.assign(s,start);s.adv.target=enemy.id;
      enemy.x=s.x+x;enemy.y=s.y+y;
      const hp=enemy.hp;ateImpacto(s,'av:light');checks.push(enemy.hp<hp);
    }
    assert.equal(checks[0],checks[1],pixels+' px');
    assert.equal(checks[0],pixels<=43.2+4); // Mossling pequeno na semente 713
  }
});
test('cinco andares em três sementes têm chegada segura e reencontro com o mesmo snapshot',()=>{
  for(const seed of [20,32,713])for(const depth of [1,5,26,100,101]){
    const s=game();s.adv.world=seed;s.adv.floor=depth;av.view(s);
    const f=s.adv.visited['1-'+depth],before=JSON.stringify(f);
    av.arrive(s);assert.ok(require('../piso-caverna.js').clear(s.x,s.y,f.nodes));
    for(const e of f.enemies.filter(e=>!e.sealed))assert.ok(Math.hypot((e.x-s.x)*1536,(e.y-s.y)*1024)*require('../piso-caverna.js').escala>=149.9,seed+' / '+depth);
    assert.equal(JSON.stringify(f),before);
  }
});
test('ao trocar de andar o jogador chega pela escada oposta quando a soleira está livre',()=>{
  const s=game();
  for(const depth of [1,2]){
    s.adv.floor=depth;av.view(s);
    const f=s.adv.visited['1-'+depth];f.enemies=[];f.nodes=[];
  }
  s.adv.floor=1;
  const piso=require('../piso-caverna.js');
  for(const [cmd,depth,area] of [['down',2,'ascent'],['up',1,'descent']]){
    av.act(s,'av:'+cmd);assert.equal(s.adv.floor,depth);
    assert.deepEqual({x:s.x,y:s.y},piso.patamar(area));
    const stair=piso.escadas.find(p=>p.area===area),nodes=s.adv.visited['1-'+depth].nodes;
    assert.ok(piso.clear(s.x,s.y,nodes));assert.equal(piso.clear(stair.x,stair.y,nodes),false);
  }
});
test('dash segue o rumo do jogador em piso livre e respeita a recarga',()=>{
  for(const [heading,dx,dy] of [['right',1,0],['up',0,-1],['downleft',-1,1]]){
    const s=game();
    s.adv.visited['1-1']={depth:1,layout:1,enemies:[],nodes:[],sites:[],trap:false,
      terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16},formations:[]}};
    const x=s.x,y=s.y;s.adv.heading=heading;
    av.act(s,'av:dodge');
    assert.equal(Math.sign(s.x-x),dx);assert.equal(Math.sign(s.y-y),dy);
    assert.ok(Math.abs(Math.hypot((s.x-x)*caveWidth,(s.y-y)*caveHeight)-54)<0.01);
    const end=[s.x,s.y,s.energy];av.act(s,'av:dodge');assert.deepEqual([s.x,s.y,s.energy],end);
  }
});
test('rituais da Fonte recuperam a barreira e preservam a proteção que já supera o ritual',()=>{
  const s={bag:{},gold:0,day:1,hour:8,level:1,xp:0,hp:30,energy:90,mana:20,scene:'farm'};
  av.preset(s,'av-end');
  for(const [initial,afterMinor,afterAdvanced] of [[0,8,30],[24,24,30],[45,45,45]]){
    s.adv.barrier=initial;s.hp=30;
    av.act(s,'av:purify');assert.equal(s.adv.barrier,afterMinor);assert.equal(s.hp,30);
    av.act(s,'av:purifyPlus');assert.equal(s.adv.barrier,afterAdvanced);assert.equal(s.hp,av.limits(s).hp);
  }
});

test('primeira entrada na Fonte exige nível 70, guardião e Vida, sem bloquear retornos',()=>{
 const s=game();av.preset(s,'av-100');const a=s.adv;
 const elder=a.visited['1-100'].enemies.find(e=>e.boss);
 s.level=80;assert.equal(enabled(s,'descent','av:down'),false);
 elder.hp=0;a.gate=true;s.level=69;
 assert.match(av.act(s,'av:down'),/nível 70/);
 assert.equal(a.floor,100);assert.equal(a.visited['1-101'],undefined);
 s.level=70;av.act(s,'av:down');assert.equal(a.floor,101);
 av.act(s,'av:up');s.level=60;
 const old=json(s);av.act(old,'av:down');assert.equal(old.adv.floor,101);
});
test('defesa por profundidade, preparação, abertura e XP sem bônus para invocações',()=>{
 const s=game(),e={type:'enemy_cave_bat',level:90,id:'1-90-e0'};
 s.level=68;
 assert.equal(av.recommendedLevel(100),75);
 const base=av.depthDefense(s,e);
 assert.ok(base<av.depthDefense(s,{...e,level:50}));
 assert.ok(av.depthDefense(s,{...e,boss:true})<base);
 assert.ok(av.depthDefense(s,{...e,coreExposed:1})>base);
 assert.ok(av.frontierXp(s,e)>0);
 for(const suffix of ['-add3-0','-guardian-brood-1','-mite-1'])
   assert.equal(av.frontierXp(s,{...e,id:e.id+suffix}),0);
 s.level=78;assert.equal(av.frontierXp(s,e),0);
 for(const level of [1,48,68,100]){
   s.level=level;assert.equal(av.depthDefense(s,e),base);
   assert.equal(av.depthDefense(s,{...e,boss:true,level:100}),1/3.10);
 }
 s.adv.festivalMatch={};assert.equal(av.frontierXp(s,e),0);assert.equal(av.depthDefense(s,e),1);
});
