'use strict';
module.exports=async({press,load,viewport,evaluate:e,click,label,until,sleep,assert,errors,capture})=>{
  async function observe(){
    await e(`(()=>{
      const draw=HabitantesAnimados.draw;
      window.socorro={};
      HabitantesAnimados.draw=function(ctx,actor,...rest){
        const ok=draw.call(this,ctx,actor,...rest);
        if(actor.helper&&ok)window.socorro[actor.key]=[actor.x,actor.y];
        return ok;
      };
    })()`);
  }
  await viewport(1160,800);await load();
  assert.ok(await e(`(()=>{const s=Estado.novo();s.intro=-1;s.tutorial=false;
    Aventura.preset(s,'av-death');s.adv.floor=4;s.village.continuity={};delete s.village.fountainVisit;delete s.village.lastWitness;return Estado.salvar(s)})()`));
  await load();await observe();await click('#start');await sleep(550);
  await e(`(()=>{const start=RetornoFonte.start;RetornoFonte.start=s=>{
    const rand=Math.random;try{Math.random=()=>.3;start(s)}finally{Math.random=rand}
  }})()`);
  await label('Despertar na Fonte');
  const panel='[data-area="fountainVisit"]';
  await until('document.querySelectorAll(\''+panel+' .talk-options button\').length===2');
  const first=await e('Estado.carregar().village.fountainVisit');
  assert.equal(first.id,'npc_savra');
  const painted='["npc_savra","npc_mara","npc_pip"].every(id=>!!window.socorro[id])';
  await sleep(650);await capture('fonte-socorro');
  await until(painted);
  assert.equal(await e("Estado.carregar().village.continuity.passage"),'fall');
  assert.ok(await e("document.querySelector('.talk-line').textContent===RetornoFonte.read(Estado.carregar()).line"));
  assert.ok(await e("document.querySelector('.talk-line').textContent.includes('três riscos')"));
  await click('.talk-options button');
  await until('Estado.carregar().village.fountainVisit?.answer===0');
  await load();await observe();await click('#start');
  await until('!!document.querySelector(".talk-line")');
  assert.equal(await e('Estado.carregar().village.fountainVisit.id'),first.id);
  await e("Idioma.selecionar('en')");
  await until('document.querySelector(".talk-line")?.textContent===RetornoFonte.read(Estado.carregar()).reply');
  await viewport(390,844);
  assert.ok(await e("document.querySelector('#panelBody').scrollWidth<=document.querySelector('#panelBody').clientWidth+1"));
  await click('.talk-options button');await until('!Estado.carregar().village.fountainVisit');
  await until('document.querySelector("#panelBody").dataset.area==="continuity"');
  await until(painted);
  await capture('fonte-mara');
  await click('.talk-options button');
  await until('document.querySelectorAll(".talk-options button").length===2');
  await capture('fonte-margem');
  assert.ok(await e("document.querySelector('#panelBody').scrollWidth<=document.querySelector('#panelBody').clientWidth+1"));
  await click('.talk-options button:last-child');
  await until('Estado.carregar().village.continuity.margin==="hand"');
  await capture('fonte-pip');
  await click('.talk-options button');
  await until('Estado.carregar().village.continuity.echo==="next"');
  assert.deepEqual(await e('Estado.carregar().village.fountainHelpers'),['npc_savra','npc_mara','npc_pip']);
  await viewport(1160,800);await click('[data-panel=quests]');
  await until('!!document.querySelector("#quest-detail")');
  assert.ok(await e('!document.querySelector(".campaign-pace") && !document.querySelector("#quest-detail").innerText.includes("day 29")'));
  await e("Idioma.selecionar('pt-BR')");
  await press('Escape','Escape');
  await until('document.querySelector("#shade").hidden');
  await e('window.socorro={}');await until(painted);
  await press('m','KeyM');await click('.atlas-routes button');
  await until('Estado.carregar().scene==="town"');
  assert.ok(await e('!Estado.carregar().village.fountainHelpers'));
  await press('m','KeyM');await click('.atlas-routes button');
  await until('Estado.carregar().scene==="farm"');
  await e('window.socorro={}');await sleep(400);
  assert.deepEqual(await e('Object.keys(window.socorro)'),[]);
  async function checkpoint(final,preparo=false){
    assert.ok(await e(`(()=>{
      const s=Estado.novo(),v=s.village,a=s.adv;
      s.intro=-1;s.tutorial=false;s.day=113;
      a.fragments=['water','memory'];
      const q=AldeiaDados.story;
      for(const row of q.slice(0,14))v.quests[row.id]={done:true,spoken:true,finishedDay:85};
      v.quests[q[14].id]={spoken:true};v.trackedQuest=q[14].id;
      const c=v.continuity={deed:'next',passage:'alive',day:2,margin:'hand',echo:'next',translation:'next',
        counter:'next',knot:'ask',response:'next',rescue:'next',charge:'next'};
      if(${final}){
        for(const row of q.slice(14,19))v.quests[row.id]={done:true,spoken:true,finishedDay:113};
        a.fragments.push('life');a.gate=true;a.floor=100;
        v.rescue={plan:'rush',resolved:113,pip:false};v.flags.pip_morto=true;
        Object.assign(c,{book:'sealed',custody:'next',record:'next',litany:'next',verse95:'next',roll:'next',escort:'town',
          helpers:1,lock:'next',bargain:'index'});
        if(${preparo}){
          c.bargain='index';a.floor=99;a.gate=false;s.level=100;s.scene='cave';
          Aventura.arrive(s,PisoCaverna.patamar('descent'));
        }
      }
      return Estado.salvar(s);
    })()`));
    await load();await click('#start');
    if(preparo){
      await sleep(550);await press('e','KeyE');await sleep(300);
      const panel=await e('document.querySelector("#panelBody").innerText');
      assert.match(panel,/névoa bloqueia poções/,panel.slice(0,180));
      assert.ok(await e('document.querySelector("#panelBody").scrollWidth<=document.querySelector("#panelBody").clientWidth+1'));
      await load();return;
    }
    await until('document.querySelector("#panelBody").dataset.area==="continuity"');
  }
  async function choose(id,last=false){
    await until('Continuidade.current(Estado.carregar())?.id==='+JSON.stringify(id));
    assert.ok(await e("document.querySelector('#panelBody').scrollWidth<=document.querySelector('#panelBody').clientWidth+1"),id);
    await click('.talk-options button'+(last?':last-child':''));
  }
  await viewport(390,844);await checkpoint(true,true);await checkpoint(false);
  await choose('bargain');
  await until('document.querySelector("#panelBody").innerText.includes("Levar o livro à Câmara")');
  await load();await click('#start');await click('[data-panel=quests]');
  await label('Levar o livro à Câmara');
  await choose('book',true);await until('Estado.carregar().village.continuity.book==="sealed"');
  await load();await click('#start');await until('document.querySelector("#panelBody").dataset.area==="continuity"');
  await choose('custody');await checkpoint(true);
  await until('document.querySelector("#panelBody").innerText.includes("Arco de Bromécia")');
  await choose('inscription');
  await until('!!Estado.carregar().village.flags.read_arc');
  await load();
  assert.ok(await e(`(()=>{const s=Estado.carregar();
    if(Continuidade.current(s)||!s.village.flags.read_arc)return false;
    s.adv.floor=101;s.adv.kills.boss_cindrathel=1;
    return Estado.salvar(s)})()`));
  await load();await click('#start');await until('document.querySelector("#panelBody").dataset.area==="continuity"');
  await choose('pardon');await choose('order');await choose('release');await choose('deposition');
  await until('!!Estado.carregar().village.continuity.deposition');
  await load();
  assert.ok(await e(`(()=>{const s=Estado.carregar();
    if(Continuidade.current(s))return false;
    s.adv.kills.boss_archivist_of_silence=1;
    return Estado.salvar(s)})()`));
  await load();await click('#start');await until('document.querySelector("#panelBody").dataset.area==="continuity"');
  await choose('bells');await choose('tide');
  assert.ok(await e("document.querySelector('#panelBody').innerText.includes('abrir a mão')"));
  await choose('rest');await choose('repeat');
  assert.ok(await e("document.querySelector('#panelBody').innerText.includes('Gruta')"));
  await choose('voices');await until('!!Estado.carregar().village.continuity.voices');
  // Integração antes da entrega, saída e recarga na Fonte.
  assert.ok(await e(`(()=>{const s=Estado.carregar(),a=s.adv;
    a.kills.boss_archivist_of_silence=1;a.fragments.push('hope');a.deepestXpFloor=101;
    s.village.quests.mq_act4_04_broken_remembrance={spoken:true};
    Aventura.land(s,'anya');return Estado.salvar(s)})()`));
  await load();await click('#start');await until('document.querySelector("#panelBody").dataset.area==="continuity"');
  await load();await click('#start');await until('document.querySelector("#panelBody").dataset.area==="continuity"');
  await choose('hope');await until('!!Estado.carregar().village.continuity.hope');
  await sleep(450);await press('e','KeyE');await until('!!document.querySelector(".source-book")');
  assert.equal(await e('document.querySelectorAll(".source-choice button").length'),0,'Decisão disponível antes da entrega');
  await label('Abrir diário · Lembrança quebrada');await until('!!document.querySelector("#quest-action:enabled")');
  await click('#quest-action');await until('Estado.carregar().village.quests.mq_act4_04_broken_remembrance.done');
  await load();await click('#start');await sleep(450);await press('e','KeyE');
  await until('document.querySelectorAll(".source-choice button").length===3');
  await label('Proteger a Fonte');await label('Confirmar · Proteger');
  await until('Estado.carregar().adv.ending==="protect"');
  await click('[data-panel=quests]');await until('!!document.querySelector("#quest-action:enabled")');
  await click('#quest-action');await until('Estado.carregar().village.quests.mq_act4_05_final_choice.done');
  await load();await click('#start');await until('AldeiaDados.story.every(q=>Estado.carregar().village.quests[q.id]?.done)');
  console.log('Chamado, saída, recarga e 21 entregas OK');
  for(const [end,title] of [['protect','Proteger'],['seal','Selar'],['use','Usar']]){
    await viewport(end==='seal'?1160:390,844);
    assert.ok(await e(`(()=>{const s=Estado.novo();s.intro=-1;s.tutorial=false;
      Aventura.preset(s,'av-end');s.village.continuity={counter:'next'};Aventura.land(s,'anya');return Estado.salvar(s)})()`));
    await load();await click('#start');await sleep(450);await press('e','KeyE');
    await until('document.querySelectorAll(".source-choice button").length===3');
    assert.ok(await e("document.querySelector('#panelBody').scrollWidth<=document.querySelector('#panelBody').clientWidth+1"));
    await label(title+' a Fonte');await label('Confirmar · '+title);
    await until('Estado.carregar().adv.ending==='+JSON.stringify(end));
    assert.ok(await e(`(()=>{const s=Estado.carregar();Aldeia.advanceHours(s,24);return Estado.salvar(s)})()`));
    await load();await click('#start');await until('document.querySelector("#panelBody").dataset.area==="continuity"');
    await choose('letter');await choose('council');
    if(end==='use')await choose('sale',true);
    await choose('dario');await choose('house');
    if(end==='seal')await choose('watch',true);
    await until('Estado.carregar().village.epilogue.dario==="farm"');
    await press('e','KeyE');
    await until('!!document.querySelector(".source-book")');
    const benefit={protect:'Zelar pela nascente',seal:'Reforçar o selo',use:'Explorar o filão bromeciano'}[end];
    await label(benefit);
    await until('Estado.carregar().adv.epilogueDay===Estado.carregar().day');
    if(end==='protect')await label('Sementes da praça');
    if(end==='use')await label('Entregar uma liga · 80 moedas');
    assert.equal(await e('document.querySelectorAll(".source-choice").length'),0);
  }
  assert.deepEqual(errors,[]);
  console.log('Fonte, diário, livro sob sigilo, recarga, Nyx e Gruta e três finais OK');
};
