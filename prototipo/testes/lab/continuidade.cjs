'use strict';
// Recortes da campanha. Saltamos coleta e combates, mantendo ações, diário, risco e saves reais.
require('./agente.cjs');
const assert=require('node:assert/strict');
const C=Continuidade,V=Aldeia,A=Aventura,story=AldeiaDados.story;
// N19. O piloto recebe só texto e posições das opções. IDs servem ao
// adaptador para executar o clique e ao cenário para verificar o resultado.
function lerPistas({description,objectives},destinos,rotulos){
  const texto=[description,...objectives.filter(x=>x.current<x.goal).map(x=>x.name)].join(' ');
  const nomes=texto.toLowerCase().split(/[^a-zá-ú]+/);
  const locais=destinos.map((nome,i)=>nomes.includes(nome.toLowerCase().split(' ')[0])?i:-1).filter(i=>i>=0);
  const andar=Number(texto.match(/(?:andar|saída do|saída do andar) (\d+)/i)?.[1]);
  // Palavras em comum com o diário. Em caso de empate o piloto para.
  const pontos=rotulos.map(label=>label.toLowerCase().split(/[^a-zá-ú]+/).filter(x=>x.length>=4&&nomes.includes(x)).length);
  const melhor=Math.max(1,...pontos);
  const opcoes=pontos.flatMap((n,i)=>n===melhor?[i]:[]);
  return {locais,andar,opcoes};
}
// Recria as duas pendências encontradas na rodada 21 sem completar a missão bloqueada.
for(const [floor,id,clue] of [[19,'mq_act1_02_registros_perdidos',/Arquivo de Thalindra/],
  [49,'mq_act2_02_the_veiled_visitor',/Volte ao andar 25/]]){
  const s=Estado.novo();
  s.intro=-1;s.day=90;s.adv.floor=s.adv.deepestXpFloor=floor;
  const index=story.findIndex(q=>q.id===id);
  for(const q of story.slice(0,index))s.village.quests[q.id]={done:true,finishedDay:1};
  s.village.quests[id]={};delete s.bag.item_material_stone;
  const page=V.journal(s,id)[0];
  assert.ok(RitmoCampanha.block(s,floor+1).includes(story[index].name));
  assert.match(page.description,clue);
  if(floor===49)assert.ok(page.objectives.some(x=>/Vaelrion .*andar 25/.test(x.name)));
}
function run(fall,n,book,escort,pip){
  let s=Estado.novo(),raw;
  const storage={getItem:()=>raw??null,setItem:(_,data)=>raw=data};
  function reload(){
    Mochila.sync(s);
    assert.ok(Estado.salvar(s,'teste',storage),'salvar '+s.adv.floor);
    s=Estado.carregar('teste',storage);assert.ok(s);
  }
  const choices={inscription:book==='open'?'copy':'next',knot:n%2?'listen':'ask',gate:n%2?'wait':'palm',margin:fall?'hand':'knock',receipt:fall?'mara':'private',book,escort,rest:pip?'call':'pause',bargain:fall?'index':'refuse',deposition:fall?'hear':'mara'};
  const seen={};
  function scenes(stop){
    for(let p;(p=C.current(s))&&p.id!==stop;){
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
  const nota=i=>V.journal(s,story[i].id)[0].description;
  function enter(floor){
    s.scene='cave';s.house=null;s.adv.floor=floor-1;
    const descida=A.actions(s,'descent').find(x=>x.id==='av:down');
    assert.equal(descida.detail.includes('névoa'),floor===100);
    for(const e of s.adv.visited[s.adv.run+'-'+s.adv.floor].enemies)if(e.boss)e.hp=0;
    const msg=A.act(s,'av:down');
    assert.equal(s.adv.floor,floor,msg);
  }
  function pista(destinos=[],area){
    const page=V.journal(s).find(e=>e.group==='story'&&e.state==='active');
    const rows=area?V.actions(s,area).filter(x=>!x.disabled):[];
    if(fall)rows.reverse();
    const {locais,andar,opcoes}=lerPistas({description:page.description,objectives:page.objectives.map(({name,current,goal})=>({name,current,goal}))},
      destinos.map(x=>V.homeName(x)),rows.map(x=>x.label));
    if(area){
      assert.equal(opcoes.length,1,page.description+' · '+rows.map(x=>x.label));
      action(rows[opcoes[0]].id.slice(2));
    }
    return {locais:locais.map(i=>destinos[i]),andar};
  }
  function audience(i){
    Object.assign(s,PisoCaverna.patamar('ascent'));pista([],'ascent');assert.ok(s.village.quests[story[i].id].spoken);
  }
  s.intro=-1;
  if(fall){
    enter(4);s.adv.dead=true;s.hp=0;A.act(s,'av:respawn');
    const routines=require('../../rotinas-cidade.js'),id=s.village.fountainVisit.id;
    const group=[...new Set([id,'npc_mara','npc_pip'])];
    for(const actor of group)assert.equal(routines.plan(s,actor).place,'farm','Socorro na Fonte · '+actor);
    reload();
    assert.deepEqual(s.village.fountainHelpers,group);
    const exit=structuredClone(s);
    delete exit.village.fountainVisit;
    A.land(exit,'town');assert.ok(!exit.village.fountainHelpers);
    A.land(exit,'farm');assert.ok(!exit.village.fountainHelpers);
    const fountain=require('../../retorno-fonte.js');
    for(const witness of ['npc_savra','npc_pip','npc_maelor','npc_hund']){
      const test=structuredClone(s),v=test.village;
      v.fountainVisit.id=witness;fountain.gather(test);
      assert.deepEqual(v.fountainHelpers,[...new Set([witness,'npc_mara','npc_pip'])]);
      v.continuity.deed='next';v.continuity.echo='next';fountain.gather(test);
      assert.deepEqual(v.fountainHelpers,[witness]);
    }
    const lost=structuredClone(s);
    lost.village.flags.pip_morto=true;
    lost.village.fountainVisit.id='npc_hund';fountain.gather(lost);
    assert.deepEqual(lost.village.fountainHelpers,['npc_hund','npc_mara']);
    assert.ok(!fountain.validHelpers(['npc_pip','npc_pip']));
    assert.ok(!fountain.validHelpers(['npc_desconhecido']));
  }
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
  s.village.quests[story[7].id]={};enter(pista().andar);audience(7);finish(7);
  assert.ok(seen.translation);
  s.adv.kills.enemy_rimelock_colossus=1;
  s.village.quests[story[10].id]={spoken:true};
  assert.doesNotMatch(nota(10),/Lina/);scenes();assert.match(nota(10),/Lina/);
  enter(45);scenes();assert.match(nota(10),/sobrevivente/);assert.ok(seen.beans&&!seen.door);
  s.day=56;assert.ok(RitmoCampanha.block(s,50));
  s.day=57;s.adv.kills.enemy_cindershard_wyrm=1;
  for(const q of story.slice(8,11))s.village.quests[q.id]={done:true,finishedDay:57};
  s.adv.fragments.push('memory');s.village.quests[story[11].id]={spoken:true};
  s.scene='interior';s.house='House_MarketHall';s.bag.item_material_stone=1;action('interior:sethra');
  const mapa=['House_Registry','House_Temple','House_Archive','House_MarketHall','House_Blacksmith'];
  const visitas=pista(fall?mapa.reverse():mapa).locais;
  assert.equal(visitas.length,3);
  for(const house of visitas){
    assert.ok(!seen.rite);s.house=house;pista([],'interior');scenes();
  }
  finish(11);reload();enter(pista().andar);assert.ok(RitmoCampanha.block(s,61));audience(12);finish(12);
  assert.ok(seen.rescue&&!seen.mother);assert.ok(!RitmoCampanha.block(s,61));
  s.day=84;assert.ok(RitmoCampanha.block(s,75));
  s.day=85;
  if(n){
    enter(65);scenes();assert.match(nota(13),/batidas/);assert.ok(seen.tape&&!seen.stretcher&&!seen.mother);reload();
    enter(70);scenes();assert.match(nota(13),/sulcos/);assert.ok(seen.wheel&&!seen.mother);reload();
    for(const p of [seen.tape,seen.wheel])assert.doesNotMatch(p.line,/Lina|Corvus|mãe|Vaelrion/i);
  }
  enter(71);
  const floor=s.adv.visited[s.adv.run+'-71'];
  for(let i=0;i<n;i++){
    const enemy={type:'enemy_blackstone_thrall',id:'servo'+i,x:s.x,y:s.y,hp:5,maxHp:10};
    floor.enemies.unshift(enemy);action('battle:mercy');assert.ok(enemy.freed);floor.enemies.shift();
  }
  if(n){
    enter(73);scenes();assert.ok(seen.thread&&!seen.mother);
    assert.match(seen.thread.line,/soltou/);reload();
  }
  enter(75);finish(13);if(!n)assert.ok(!seen.tape&&!seen.wheel);
  assert.ok(seen.mother&&!seen.charge);s.scene='interior';s.house='House_Temple';s.hour=11;
  action('residents:choose:npc_corvus');action('residents:talk');scenes();reload();
  assert.ok(seen.bargain&&!seen.book&&!C.current(s)&&!s.village.quests[C.trial].done);
  pista([],'quests');finish(14);
  assert.ok(!V.actions(s,'quests').some(x=>x.id==='v:quests:council'));
  assert.ok(EncontrosMoradores.absent(s.village,'npc_corvus'));
  assert.equal(s.village.quests[C.trial].verdict,book);
  s.adv.carried=['life'];A.act(s,'av:integrate:life');
  function mara(){
    s.house=RotinasCidade.plan(s,'npc_mara').place;s.scene=s.house==='town'?'town':'interior';
    if(s.village.chosen!=='npc_mara')action('residents:choose:npc_mara');
    action('residents:talk');
  }
  mara();finish(15);
  scenes();assert.ok(seen.custody&&!seen.households&&!seen.record);
  if(n){
    enter(76);scenes();assert.match(seen.households.line,book==="open"?/Mara/:/Tovin/);assert.ok(!seen.record);reload();
    enter(77);scenes();assert.ok(seen.breath&&!seen.litany&&!seen.record);reload();
    enter(79);scenes();assert.ok(seen.record&&!seen.litany);reload();
  }
  mara();s.bag.item_quest_litany_verse=3;finish(16);
  if(n===1)s.village.flags.maelor_guardado=true;
  if(n===2)s.village.flags.maelor_publico=true;
  scenes();
  assert.ok(seen.custody&&seen.households&&seen.record&&seen.litany);
  if(n===1||n===2)assert.equal(seen.bowl.title,n===1?'A sós na margem':'Ensaio na praça');
  enter(80);assert.match(nota(17),/ensaio/);
  if(n){enter(82);scenes();assert.match(seen.pause.line,book==='sealed'?/Tovin/:/praça/);reload();}
  enter(85);reload();assert.match(nota(17),book==='sealed'?/porta em porta/:/praça/);
  assert.match(nota(17),/andar 90/);
  if(n){enter(87);scenes();assert.ok(seen.pipes&&!seen.verse95);reload();}
  s.adv.kills.enemy_void_herald=1;enter(90);finish(17);if(!n)assert.ok(!seen.thread&&!seen.breath&&!seen.pause&&!seen.pipes);
  s.day=112;assert.ok(RitmoCampanha.block(s,95));
  s.day=113;enter(pista().andar);audience(18);scenes();assert.ok(seen.verse95);s.bag.item_material_stabilized_blackstone=2;
  s.village.rescue=pip?{wheel:true,tide:true}:{};
  if(process.argv.includes('--n5')&&n===1&&!pip){
    s.village.romance.npc_liora={stage:2};s.village.rescue.partner='npc_liora';
  }
  if(pip){
    const labels=V.actions(s,'quests').filter(x=>!x.disabled&&x.id.startsWith('v:quests:vida:')).map(x=>x.label);
    const leitor=require('./leitura.cjs')(192);
    assert.equal(leitor.assunto('Pip · válvula pronta',labels),-1);
    assert.equal(labels[leitor.assunto(VidaMoradores.progress(s),labels)],'Isolar o ramal de Pip');
  }
  action('quests:vida:'+(pip?'ready':'rush'));finish(18);scenes();reload();
  assert.equal(s.village.rescue.pip,pip);assert.ok(!seen.rest);
  enter(100);scenes();assert.equal(s.village.continuity.helpers,n);
  assert.ok(!seen.inscription&&!s.village.flags.read_arc);
  s.adv.gate=true;scenes();reload();
  assert.ok(seen.inscription.line.includes('Arco de Bromécia'));
  assert.equal(!!s.village.flags.read_arc,book==='open');
  assert.ok(!seen.pardon);
  s.level=100;enter(101);audience(19);scenes();assert.ok(!seen.order);
  s.adv.kills.boss_cindrathel=1;scenes();
  assert.ok(seen.deposition&&!seen.bells&&!seen.rest&&!seen.voices);
  reload();assert.ok(!C.current(s));
  s.adv.kills.boss_archivist_of_silence=1;s.adv.carried=['hope'];
  // O próximo recorte preserva o chamado pendente antes de registrar a Esperança.
  scenes('hope');assert.equal(C.current(s)?.id,'hope');
  assert.equal(seen.bells.who,escort==='guard'?'corvus':'tovin');
  assert.equal(seen.voices.who,pip?'pip':'gruta');assert.equal(!!seen.repeat,!pip);
  assert.match(seen.rest.line,fall?/abrir a mão/:/bater três/);
  if(pip){
    scenes();finish(19);
    s.scene='town';A.act(s,'av:integrate:hope');reload();
  }else{
    s.scene='town';A.act(s,'av:integrate:hope');reload();
    assert.equal(C.current(s)?.id,'hope');
    A.act(s,'av:ending:protect');A.act(s,'av:confirmEnding');
    assert.ok(!s.adv.ending,'A Fonte pulou o chamado');
    const antigo=structuredClone(s);
    antigo.adv.ending='protect';antigo.village.epilogue={day:s.day};
    assert.ok(C.answer(antigo,'hope','next'));
    assert.equal(antigo.adv.ending,'protect');
    scenes();finish(19);reload();
  }
  for(const end of ['protect','seal','use']){
    s=Estado.carregar('teste',storage);
    A.act(s,'av:ending:'+end);A.act(s,'av:confirmEnding');assert.equal(s.adv.ending,end);finish(20);
    if(process.argv.includes('--n5'))require('./epilogo.cjs')(s,{end,pip,n,book,escort});
  }
}
for(const n of process.argv.includes('--n5')?[0,1]:[0,1,2,3,4])for(const book of ['open','sealed'])for(const escort of ['town','guard'])for(const pip of [true,false])run(book==='open',n,book,escort,pip);
console.log(process.argv.includes('--n5')?'16 percursos · 48 pós-jogos e 3 respostas de Ithryndor · OK':'40 percursos · 120 decisões finais · OK');
