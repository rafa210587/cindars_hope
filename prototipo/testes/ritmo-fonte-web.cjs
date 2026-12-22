'use strict';
module.exports=async({press,load,viewport,evaluate:e,click,label,until,sleep,assert,errors})=>{
  await viewport(1160,800);await load();
  assert.ok(await e(`(()=>{const s=Estado.novo();s.intro=-1;s.tutorial=false;
    Aventura.preset(s,'av-death');s.adv.floor=4;s.village.continuity={};delete s.village.fountainVisit;delete s.village.lastWitness;return Estado.salvar(s)})()`));
  await load();await click('#start');await sleep(550);
  await label('Despertar na Fonte');
  const panel='[data-area="fountainVisit"]';
  await until('document.querySelectorAll(\''+panel+' .talk-options button\').length===2');
  const first=await e('Estado.carregar().village.fountainVisit');
  assert.equal(await e("Estado.carregar().village.continuity.passage"),'fall');
  assert.ok(await e("document.querySelector('.talk-line').textContent===RetornoFonte.read(Estado.carregar()).line"));
  assert.ok(await e("document.querySelector('.talk-line').textContent.includes('três riscos')"));
  await click('.talk-options button');
  await until('Estado.carregar().village.fountainVisit?.answer===0');
  await load();await click('#start');
  await until('!!document.querySelector(".talk-line")');
  assert.equal(await e('Estado.carregar().village.fountainVisit.id'),first.id);
  await e("Idioma.selecionar('en')");
  await until('document.querySelector(".talk-line")?.textContent===RetornoFonte.read(Estado.carregar()).reply');
  await viewport(390,844);
  assert.ok(await e("document.querySelector('#panelBody').scrollWidth<=document.querySelector('#panelBody').clientWidth+1"));
  await click('.talk-options button');await until('!Estado.carregar().village.fountainVisit');
  await until('document.querySelector("#panelBody").dataset.area==="continuity"');
  await click('.talk-options button');
  await until('document.querySelectorAll(".talk-options button").length===2');
  assert.ok(await e("document.querySelector('#panelBody').scrollWidth<=document.querySelector('#panelBody').clientWidth+1"));
  await click('.talk-options button:last-child');
  await until('Estado.carregar().village.continuity.margin==="hand"');
  await click('.talk-options button');
  await until('Estado.carregar().village.continuity.echo==="next"');
  await viewport(1160,800);await click('[data-panel=quests]');
  await until('!!document.querySelector("#quest-detail")');
  assert.ok(await e('!document.querySelector(".campaign-pace") && !document.querySelector("#quest-detail").innerText.includes("day 29")'));
  await e("Idioma.selecionar('pt-BR')");
  async function checkpoint(final){
    assert.ok(await e(`(()=>{
      const s=Estado.novo(),v=s.village,a=s.adv;
      s.intro=-1;s.tutorial=false;s.day=113;
      a.fragments=['water','memory'];
      const q=AldeiaDados.story;
      for(const row of q.slice(0,14))v.quests[row.id]={done:true,spoken:true,finishedDay:85};
      v.quests[q[14].id]={spoken:true};
      const c=v.continuity={deed:'next',passage:'alive',day:2,margin:'hand',echo:'next',translation:'next',
        counter:'next',knot:'ask',response:'next',rescue:'next',charge:'next',bargain:'index'};
      if(${final}){
        for(const row of q.slice(14,19))v.quests[row.id]={done:true,spoken:true,finishedDay:113};
        a.fragments.push('life');a.gate=true;a.floor=101;a.kills.boss_cindrathel=1;
        v.rescue={plan:'rush',resolved:113,pip:false};v.flags.pip_morto=true;
        Object.assign(c,{book:'sealed',custody:'next',record:'next',litany:'next',verse95:'next',roll:'next',escort:'town',
          helpers:1,lock:'next',inscription:'next',pardon:'next',order:'next',release:'next',deposition:'hear'});
      }
      return Estado.salvar(s);
    })()`));
    await load();await click('#start');
    await until('document.querySelector("#panelBody").dataset.area==="continuity"');
  }
  async function choose(id,last=false){
    await until('Continuidade.current(Estado.carregar())?.id==='+JSON.stringify(id));
    assert.ok(await e("document.querySelector('#panelBody').scrollWidth<=document.querySelector('#panelBody').clientWidth+1"),id);
    await click('.talk-options button'+(last?':last-child':''));
  }
  await viewport(390,844);await checkpoint(false);
  await choose('book',true);await until('Estado.carregar().village.continuity.book==="sealed"');
  await load();await click('#start');await until('document.querySelector("#panelBody").dataset.area==="continuity"');
  await choose('custody');await checkpoint(true);
  await choose('bells');await choose('tide');
  assert.ok(await e("document.querySelector('#panelBody').innerText.includes('abrir a mão')"));
  await choose('rest');await choose('repeat');
  assert.ok(await e("document.querySelector('#panelBody').innerText.includes('Gruta')"));
  await choose('voices');await until('!!Estado.carregar().village.continuity.voices');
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
