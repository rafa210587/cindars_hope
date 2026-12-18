'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const av=require('../aventura.js'),regras=require('../populacao-caverna.js');
const escala=require('../piso-caverna').escala,W=1536*escala,H=1024*escala;
function gerar(andar,seed){
  const s={scene:'cave',hp:100};
  av.init(s);Object.assign(s.adv,{floor:andar,world:seed,run:1});av.view(s);
  return {s,f:s.adv.visited['1-'+andar]};
}
test('a população segue uma única curva de profundidade, inclusive nos andares finais',()=>{
  assert.equal(regras.orcamento(1),78);assert.equal(regras.orcamento(101,3),166);
  for(let d=1;d<=101;d++){
    const anterior=Math.round((32+(d-1)*.36)*1.70);
    const base=Math.round(anterior*1.25);
    for(const bosses of [0,1,3])assert.equal(regras.orcamento(d,bosses),bosses+Math.round((base-bosses)*1.15));
  }
});
test('orçamento inicial inclui todos os guardiões e preserva layouts históricos',()=>{
  const layouts={1:39638177,15:16006011,30:43812290,45:31822974,60:56759264,
    75:2535622,90:49062419,100:57783831,101:39560758};
  for(const [d,layout] of Object.entries(layouts)){
    const andar=Number(d),{f}=gerar(andar,713);
    assert.equal(f.layout,layout);
    const {area,percurso,total}=f.population;
    assert.ok(area>0&&percurso>2000);
    assert.equal(f.enemies.length,total);
    assert.equal(total,regras.orcamento(andar,f.enemies.filter(e=>e.boss).length));
    assert.equal(new Set(f.enemies.map(e=>e.id)).size,total);
    assert.ok(f.enemies.every(e=>e.level===andar));
    if(andar===101)assert.equal(f.enemies.filter(e=>e.sealed).length,2);
  }
});
test('força dos bandos respeita a introdução e o minichefe mantém os PV da revisita',()=>{
  const early=gerar(5,713).f.enemies.filter(e=>e.pack);
  assert.ok(early.length>0&&early.every(e=>e.packPower===undefined));
  const {s,f}=gerar(81,713);
  const orc=f.enemies.find(e=>e.type==='enemy_orc_warlord');
  assert.equal(orc.maxHp,829);
  assert.equal(orc.packPower,undefined);
  orc.hp=301;
  const saved=JSON.parse(JSON.stringify(s));av.view(saved);
  const same=saved.adv.visited['1-81'].enemies.find(e=>e.id===orc.id);
  assert.deepEqual([same.hp,same.maxHp],[301,829]);
});
test('uma revisita respeita os inimigos e o progresso de snapshot antigo',()=>{
  const {s,f}=gerar(99,12);
  delete f.population;
  delete f.terrain.mine.encounter.packs;
  for(const e of f.enemies){delete e.level;delete e.pack;delete e.postX;delete e.postY;}
  f.enemies.pop();f.enemies[0].hp=0;
  const salvo=JSON.parse(JSON.stringify(s));
  const anterior=JSON.stringify(salvo.adv.visited['1-99'].enemies);
  av.view(salvo);
  assert.equal(JSON.stringify(salvo.adv.visited['1-99'].enemies),anterior);
  assert.equal(salvo.adv.visited['1-99'].population,undefined);
  assert.equal(salvo.adv.visited['1-99'].terrain.mine.encounter.packs,undefined);
});
test('a mesma espécie cresce com o andar e conserva seus PV quando o jogador sobe de nível',()=>{
  const {s,f}=gerar(1,713),profundo=gerar(10,713).f;
  const alto=profundo.enemies.find(e=>!e.boss&&f.enemies.some(outro=>outro.type===e.type));
  assert.ok(alto);
  const baixo=f.enemies.find(e=>e.type===alto.type);
  assert.ok(alto.maxHp>baixo.maxHp);
  const hp=baixo.maxHp;baixo.hp--;s.level=80;
  const retomada=JSON.parse(JSON.stringify(s));
  const mesmo=av.view(retomada).enemies.find(e=>e.id===baixo.id);
  assert.deepEqual([mesmo.level,mesmo.maxHp,mesmo.hp],[1,hp,hp-1]);
});
test('enxames, patrulhas mistas e solitários respeitam o perfil e nascem próximos',()=>{
  const rule=require('../encontros-caverna'),catalog=require('../aventura-dados').enemies;
  let mixed=0,swarm=0;
  const distance=(a,b)=>Math.hypot((a.x-b.x)*W,(a.y-b.y)*H);
  let nearby=0,tagged=0;
  for(const d of [1,11,26,41,56,71,86,100,101])for(const seed of [45,713]){
    const {s,f}=gerar(d,seed),common=f.enemies.filter(e=>!e.boss);
    const fraction=common.filter(e=>!e.pack).length/common.length;
    assert.ok(fraction>=.10&&fraction<=.22);
    for(const route of f.terrain.mine.encounter.packs){
      const members=common.filter(e=>e.pack===route.id);
      assert.ok(members.length>=2&&members.length<=17);
      const types=new Set(members.map(e=>e.type));
      if(types.size>1){
        mixed++;
        assert.ok(rule.formations.some(row=>Object.keys(row).length===types.size&&Object.entries(row).every(([id,[min,max]])=>{
          const n=members.filter(e=>e.type==='enemy_'+id).length;
          return n>=min&&n<=max;
        })));
      }else{
        const habit=rule.habit(members[0].type,catalog);
        assert.notEqual(habit,'solo');
        if(habit==='pair')assert.equal(members.length,2);
        if(habit==='swarm'&&members.length>6)swarm++;
      }
      tagged+=members.length;
      for(const e of members)if(members.some(g=>g!==e&&distance(g,e)<190&&av.sight(s,e,g)))nearby++;
    }
  }
  assert.ok(nearby/tagged>.93,'os irmãos devem nascer próximos e no mesmo lado do paredão');
  assert.ok(mixed>0&&swarm>0);
});
test('patrulha percorre a toca em grupo antes do combate e continua igual após recarregar',()=>{
  const {s,f}=gerar(1,713),piso=require('../piso-caverna.js');
  Object.assign(s,{hp:100,energy:100,mana:100,level:1,bag:{}});
  s.adv.grace=1000;
  const members=f.enemies.filter(e=>e.pack===f.enemies[0].pack);
  for(const e of f.enemies)if(!members.includes(e))e.hp=0;
  const leader=members[0],route=f.terrain.mine.encounter.packs[0];
  // Observar fora do alcance de combate, na mesma distância usada pela câmera.
  for(let angle=0;angle<2*Math.PI;angle+=Math.PI/18){
    const x=leader.x+Math.cos(angle)*680/W,y=leader.y+Math.sin(angle)*680/H;
    if(piso.clear(x,y,f.nodes)){Object.assign(s,{x,y});break;}
  }
  for(let i=0;i<28;i++)av.tick(s,.25);
  for(const e of members){
    const dx=(e.x-e.postX)*W,dy=(e.y-e.postY)*H;
    assert.ok(Math.hypot(dx,dy)>22&&dx*route.dx+dy*route.dy>0);
    assert.ok(!e.pending&&piso.clear(e.x,e.y,f.nodes));
  }
  const restored=JSON.parse(JSON.stringify(s));
  av.tick(s,.25);av.tick(restored,.25);
  assert.deepEqual(restored.adv.visited['1-1'].enemies,f.enemies);
});
test('vigias defendem o baú com visão e os encontros respeitam a geometria do bioma',()=>{
  const distance=(a,b)=>Math.hypot((a.x-b.x)*W,(a.y-b.y)*H);
  let vigias=0;
  for(const d of [1,11,26,41,56,71,86,100,101])for(const seed of [45,46,713]){
    const {s,f}=gerar(d,seed),enc=f.terrain.mine.encounter;
    const chest=f.sites.find(p=>p.kind==='treasure');
    for(const id of enc.cacheRisk.guardIds){
      const guard=f.enemies.find(e=>e.id===id);
      assert.ok(guard&&guard.hp>0&&!guard.sealed&&distance(guard,chest)<=256&&av.sight(s,guard,chest));
      vigias++;
    }
    if(['fire','abyss'].includes(f.terrain.mine.theme))assert.equal(av.sight(s,enc.zones[2],enc.zones[3]),false);
    if(d>=100)for(const boss of f.enemies.filter(e=>e.boss))
      assert.ok(f.enemies.filter(e=>!e.boss).every(e=>distance(e,boss)>=300));
  }
  assert.ok(vigias>0);
});
