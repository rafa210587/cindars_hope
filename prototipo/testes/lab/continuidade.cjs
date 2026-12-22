'use strict';
// Recortes da campanha. Saltamos coleta e combates, mantendo ações, diário, risco e saves reais.
require('./agente.cjs');
const assert=require('node:assert/strict');
const C=Continuidade,V=Aldeia,A=Aventura,story=AldeiaDados.story;
function run(fall,n,book,escort,pip){
  let s=Estado.novo(),raw;
  const storage={getItem:()=>raw??null,setItem:(_,data)=>raw=data};
  function reload(){
    Mochila.sync(s);
    assert.ok(Estado.salvar(s,'teste',storage),'salvar '+s.adv.floor);
    s=Estado.carregar('teste',storage);assert.ok(s);
  }
  const choices={knot:n%2?'listen':'ask',gate:n%2?'wait':'palm',margin:fall?'hand':'knock',receipt:fall?'mara':'private',book,escort,rest:pip?'call':'pause',bargain:fall?'index':'refuse',deposition:fall?'hear':'mara'};
  const seen={};
  function scenes(){
    for(let p;(p=C.current(s));){
      assert.ok(!seen[p.id],p.id);seen[p.id]=p;
      assert.ok(C.answer(s,p.id,choices[p.id]||p.options[0][0]));
      assert.ok(!C.answer(s,p.id,p.options[0][0]));
    }
  }
  function action(id){
    const op=V.actions(s,id.split(':')[0]).find(x=>x.id==='v:'+id);
    assert.ok(op&&!op.disabled,id+' '+op?.detail);V.act(s,op.id);
  }
  function finish(i){
    const id=story[i].id;scenes();action('quests:finish:'+id);
    assert.ok(s.village.quests[id].done,id);
  }
  function enter(floor){
    s.scene='cave';s.house=null;s.adv.floor=floor-1;
    A.actions(s,'descent');
    for(const e of s.adv.visited[s.adv.run+'-'+s.adv.floor].enemies)if(e.boss)e.hp=0;
    const msg=A.act(s,'av:down');
    assert.equal(s.adv.floor,floor,msg);
  }
  function audience(i){
    Object.assign(s,PisoCaverna.patamar('ascent'));action('ascent:audience:'+story[i].id);
  }
  s.intro=-1;
  if(fall){enter(4);s.adv.dead=true;s.hp=0;A.act(s,'av:respawn');}
  const run=s.adv.run,gold=s.gold;
  enter(5);assert.equal(s.adv.run,run);assert.equal(s.gold,gold);
  assert.equal(s.village.continuity.passage,fall?'fall':'alive');
  reload();assert.ok(s.village.fountainVisit);delete s.village.fountainVisit;scenes();
  assert.ok(!ReacoesMoradores.talk(s,'npc_pip'));s.day++;s.hour=8;
  if(fall)assert.match(ReacoesMoradores.talk(s,'npc_pip'),/fila/);
  else{scenes();assert.match(seen.fila.line,/fila/);}
  s.adv.kills.enemy_cave_mite_queen=1;scenes();assert.ok(seen.gate&&seen.verse);
  enter(5);assert.ok(!s.village.fountainVisit);assert.ok(!ReacoesMoradores.talk(s,'npc_pip'));
  assert.ok(!seen.charge&&!seen.rite&&!seen.rest);
  // Ponto de controle da Água e do visitante.
  s.day=28;assert.ok(RitmoCampanha.block(s,20));
  s.day=29;s.adv.fragments=['water'];
  for(const q of story.slice(0,7))s.village.quests[q.id]={done:true,finishedDay:29};
  s.village.quests[story[7].id]={};enter(25);audience(7);finish(7);
  assert.ok(seen.translation);
  s.adv.kills.enemy_rimelock_colossus=1;enter(45);scenes();assert.ok(seen.beans&&!seen.door);
  s.day=56;assert.ok(RitmoCampanha.block(s,50));
  s.day=57;s.adv.kills.enemy_cindershard_wyrm=1;
  for(const q of story.slice(8,11))s.village.quests[q.id]={done:true,finishedDay:57};
  s.adv.fragments.push('memory');s.village.quests[story[11].id]={spoken:true};
  s.scene='interior';s.house='House_MarketHall';s.bag.item_material_stone=1;action('interior:sethra');
  for(const house of ['House_Registry','House_Archive','House_MarketHall']){
    assert.ok(!seen.rite);s.house=house;action('interior:page');scenes();
  }
  finish(11);reload();enter(60);assert.ok(RitmoCampanha.block(s,61));audience(12);finish(12);
  assert.ok(seen.rescue&&!seen.mother);assert.ok(!RitmoCampanha.block(s,61));
  s.day=84;assert.ok(RitmoCampanha.block(s,75));
  s.day=85;enter(71);
  const floor=s.adv.visited[s.adv.run+'-71'];
  for(let i=0;i<n;i++){
    const enemy={type:'enemy_blackstone_thrall',id:'servo'+i,x:s.x,y:s.y,hp:5,maxHp:10};
    floor.enemies.unshift(enemy);action('battle:mercy');assert.ok(enemy.freed);floor.enemies.shift();
  }
  enter(75);finish(13);
  assert.ok(seen.mother&&!seen.charge);s.scene='interior';s.house='House_Temple';s.hour=11;
  action('residents:choose:npc_corvus');action('residents:talk');finish(14);
  assert.ok(EncontrosMoradores.absent(s.village,'npc_corvus'));
  assert.equal(s.village.quests[C.trial].verdict,book);
  s.adv.carried=['life'];A.act(s,'av:integrate:life');
  function mara(){
    s.house=RotinasCidade.plan(s,'npc_mara').place;s.scene=s.house==='town'?'town':'interior';
    if(s.village.chosen!=='npc_mara')action('residents:choose:npc_mara');
    action('residents:talk');
  }
  mara();finish(15);
  mara();s.bag.item_quest_litany_verse=3;finish(16);
  if(n===1)s.village.flags.maelor_guardado=true;
  if(n===2)s.village.flags.maelor_publico=true;
  scenes();
  if(n===1||n===2)assert.equal(seen.bowl.title,n===1?'A sós na margem':'Ensaio na praça');
  s.adv.kills.enemy_void_herald=1;enter(90);finish(17);
  s.day=112;assert.ok(RitmoCampanha.block(s,95));
  s.day=113;enter(95);audience(18);scenes();assert.ok(seen.verse95);s.bag.item_material_stabilized_blackstone=2;
  s.village.rescue=pip?{wheel:true,tide:true}:{};
  if(process.argv.includes('--n5')&&n===1&&!pip){
    s.village.romance.npc_liora={stage:2};s.village.rescue.partner='npc_liora';
  }
  action('quests:vida:'+(pip?'ready':'rush'));finish(18);scenes();reload();
  assert.equal(s.village.rescue.pip,pip);assert.ok(!seen.rest);
  enter(100);scenes();assert.equal(s.village.continuity.helpers,n);
  s.adv.gate=true;s.level=100;enter(101);audience(19);scenes();assert.ok(!seen.order);
  s.adv.kills.boss_cindrathel=1;scenes();
  assert.equal(seen.bells.who,escort==='guard'?'corvus':'tovin');
  assert.equal(seen.voices.who,pip?'pip':'gruta');assert.equal(!!seen.repeat,!pip);
  assert.match(seen.rest.line,fall?/abrir a mão/:/bater três/);
  s.adv.kills.boss_archivist_of_silence=1;s.adv.carried=['hope'];scenes();finish(19);
  s.scene='town';A.act(s,'av:integrate:hope');reload();
  for(const end of ['protect','seal','use']){
    s=Estado.carregar('teste',storage);
    A.act(s,'av:ending:'+end);A.act(s,'av:confirmEnding');assert.equal(s.adv.ending,end);finish(20);
    if(process.argv.includes('--n5'))require('./epilogo.cjs')(s,{end,pip,n,book,escort});
  }
}
for(const n of process.argv.includes('--n5')?[0,1]:[0,1,2,3,4])for(const book of ['open','sealed'])for(const escort of ['town','guard'])for(const pip of [true,false])run(book==='open',n,book,escort,pip);
console.log(process.argv.includes('--n5')?'16 percursos · 48 pós-jogos e 3 respostas de Ithryndor · OK':'40 percursos · 120 decisões finais · OK');
