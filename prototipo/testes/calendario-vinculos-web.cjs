'use strict';
module.exports=async({load,viewport,evaluate:e,until,assert,errors,c,press,click,sleep})=>{
  const shot=async name=>{
    if(!process.env.PROTO_ALMANAQUE_PREVIA)return;
    const fs=require('node:fs');
    fs.mkdirSync('Library/Almanaque',{recursive:true});await sleep(350);
    fs.writeFileSync('Library/Almanaque/'+name+'.png',Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));
  };
  async function hit(selector){
    const el='document.querySelector('+JSON.stringify(selector)+')';
    await until('!!'+el,80);
    const pos=await e(`(()=>{const b=${el};b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);
    for(const type of ['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,...pos,button:'left',clickCount:1});
  }
  await viewport(1280,800);await load();
  assert.ok(await e(`(()=>{
    const s=Estado.novo();
    Object.assign(s,{day:3,hour:11,intro:-1,tutorial:false});
    s.village.friend.npc_pip=60;s.village.lastDay=3;
    Aldeia.advanceHours(s,24);
    Object.assign(s,{scene:'town',x:.377,y:.715,hour:11});
    Object.assign(s.village,{chosen:'npc_pip',visitor:null,weather:'Sol'});
    return s.village.remarks?.falta_npc_pip===3&&Estado.salvar(s);
  })()`));
  await load();await hit('#start');await press('e','KeyE');
  await until('!!document.querySelector(".talk-line")',70);
  await e(`[...document.querySelectorAll('.talk-accessible')].find(n=>n.textContent.includes('Conversar com Pip'))?.closest('button').click()`);
  await until('document.querySelector(".talk-line")?.textContent.includes("Esqueceu meu aniversário")');
  assert.equal(await e('Estado.carregar().village.social.npc_pip.trust'),1);
  await e("Idioma.selecionar('en')");
  await until('document.querySelector(".talk-line")?.textContent.includes(AniversariosEsquecidos.npc_pip[1])');
  await e("Idioma.selecionar('pt-BR')");
  await load();
  assert.ok(await e('!Estado.carregar().village.remarks.falta_npc_pip'));

  assert.ok(await e(`(()=>{
    const s=Estado.novo();Object.assign(s,{day:3,hour:11,intro:-1,tutorial:false,scene:'town',x:.377,y:.715});
    s.village.chosen='npc_pip';s.village.visitor=null;return Estado.salvar(s);
  })()`));
  await load();await hit('#start');await hit('[data-panel=calendar]');
  await until('document.querySelectorAll(".av-day").length===28');
  await shot('calendario');
  await hit('.av-birth');await until('document.querySelector(".av-paper")?.dataset.person==="npc_pip"');
  assert.ok(await e('!document.querySelector(".av-book select,.av-social,.av-known,.av-note")'));
  assert.ok(await e('!document.querySelector(".av-paper").textContent.includes("atalho")'));
  await hit('.av-tabs button:nth-child(2)');
  assert.ok(await e('!document.querySelector(".av-paper").textContent.includes("peixe")'));
  await hit('.av-tabs button:nth-child(3)');
  assert.ok(await e('!document.querySelector(".av-known")'));
  await hit('.av-all');await shot('galeria');assert.equal(await e('document.querySelectorAll(".av-gallery button").length'),28);
  await hit('.av-gallery button[title^="Gruta"]');
  await hit('.av-turn button:last-child');await hit('.av-turn button:first-child');
  await until('document.querySelector(".av-paper")?.dataset.person==="npc_gruta"');
  assert.ok(await e('[...document.querySelector("#panelBody").children].every(n=>n.matches(".av-journal")||!n.getClientRects().length)'));
  await viewport(390,844);await sleep(250);await shot('ficha');
  assert.ok(await e('document.querySelector(".av-book").scrollWidth<=document.querySelector(".av-book").clientWidth+1'));
  await viewport(1280,800);await press('Escape','Escape');await press('e','KeyE');
  await until('document.querySelector(".av-choice")?.textContent.includes("escaninho")',70);
  await hit('.av-choice');await until('Estado.carregar().village.moments?.aniversario_npc_pip===3');
  assert.ok(await e('!Estado.carregar().village.social.npc_pip.heard'));
  await e(`[...document.querySelectorAll('.talk-accessible')].find(n=>n.textContent.includes('Conversar com Pip'))?.closest('button').click()`);
  await until('!!document.querySelector(".talk-reply")');
  assert.ok(await e('!Estado.carregar().village.social.npc_pip.heard'));
  await e(`[...document.querySelectorAll('.talk-reply')].find(n=>n.textContent.includes(DescobertasSemeio.npc_pip.color[0])).click()`);
  await until('document.querySelector(".talk-line")?.textContent.includes(DescobertasSemeio.npc_pip.color[2])');
  await load();assert.equal(await e('Estado.carregar().village.moments.aniversario_npc_pip'),3);
  assert.equal(await e('Estado.carregar().village.social.npc_pip.trust'),4);
  await click('#start');await hit('[data-panel=calendar]');
  await e("Idioma.selecionar('en')");
  await until('document.querySelector(".av-book")?.textContent.includes("Birthday")');
  await hit('.av-birth');await until('!!document.querySelector(".av-swatch")');
  assert.ok(await e('!document.querySelector(".av-book :is(details,summary,select)")'));
  await until('document.querySelector(".av-swatch blockquote")?.textContent.includes(DescobertasSemeio.npc_pip.color[3])');
  await shot('descoberta');
  assert.ok(await e(`(()=>{
    const host=document.createElement('div'),s=Estado.novo();
    s.village.social={npc_pip:{heard:{color:0,goal:0,principle:0},trust:0,respect:0,resentment:0}};
    const show=AlmanaqueVaalara.mount(host,s);show('npc_pip');
    const q=selector=>host.querySelector(selector);
    if(q('details,summary,select')||!q('.av-swatch blockquote'))return false;
    q('.av-pager button:last-child').click();
    if(!q('.av-note blockquote')?.textContent.includes(DescobertasSemeio.npc_pip.goal[3]))return false;
    q('.av-pager button:first-child').click();
    return !!q('.av-swatch blockquote');
  })()`));
  await e("Idioma.selecionar('pt-BR')");
  // A dica vem de Gruta antes de conhecer o aniversariante.
  assert.ok(await e(`(()=>{
    const s=Estado.novo();Object.assign(s,{day:3,hour:11,intro:-1,tutorial:false,scene:'town'});
    Aldeia.act(s,'v:enter:House_Inn');s.village.chosen='npc_gruta';
    for(const verb of ['talk','say:node_town'])Aldeia.act(s,'v:residents:'+verb);
    const a=Aldeia.actions(s,'residents').find(o=>o.id.includes(':hint_'));
    if(!a||s.village.tasteHints||!Aldeia.act(s,a.id).includes('peixe comum'))return false;
    Object.assign(s,{scene:'town',house:null,x:.377,y:.715});
    s.village.chosen='npc_pip';s.village.node=null;s.bag.item_fish_common=1;
    return Estado.salvar(s);
  })()`));
  await load();await hit('#start');await hit('[data-panel=calendar]');await hit('.av-birth');
  await hit('.av-tabs button:nth-child(2)');assert.ok(await e('!document.querySelector(".av-book :is(details,summary,select)")'));
  await until('document.querySelector(".av-clue")?.textContent.includes("espinhas")');
  assert.ok(await e('document.querySelector(".av-speech strong").textContent==="Gruta"'));
  await viewport(390,844);await sleep(250);await shot('pista');
  assert.ok(await e('document.querySelector(".av-book").scrollWidth<=document.querySelector(".av-book").clientWidth+1'));
  await viewport(1280,800);await press('Escape','Escape');await press('e','KeyE');
  await until('!!document.querySelector(".talk-gifts")');
  assert.ok(await e('!document.querySelector("#panelBody :is(details,summary,select)")'));
  await hit('.talk-tabs [data-page=gifts]');
  assert.ok(await e('!!document.querySelector(".talk-gifts:not([hidden])")'));
  await shot('presentes');
  await hit('.talk-tabs [data-page=schedule]');
  assert.ok(await e('!!document.querySelector(".talk-notes:not([hidden]) .talk-bond")'));
  await shot('vinculo');
  await hit('.talk-tabs [data-page=actions]');
  await e(`[...document.querySelectorAll('.talk-accessible')].find(n=>n.textContent.includes('Conversar com Pip'))?.closest('button').click()`);
  await until('!!document.querySelector(".talk-reply")');
  await shot('respostas');
  await e(`[...document.querySelectorAll('.talk-reply')].find(n=>n.textContent.includes('Quem é você')).click()`);
  await until('!!document.querySelector(".talk-long")');
  for(const [w,h] of [[1280,800],[390,844],[320,650]]){
    await viewport(w,h);await sleep(250);
    assert.ok(await e(`(()=>{
      const panel=document.querySelector('#panelBody'),box=selector=>document.querySelector(selector).getBoundingClientRect();
      const close=box('#close'),line=box('.talk-line'),title=box('.talk-title h3'),face=box('.talk-face');
      return box('.talk-reply').bottom<=panel.getBoundingClientRect().bottom+1&&panel.scrollWidth<=panel.clientWidth+1&&line.bottom<=panel.getBoundingClientRect().bottom+1&&
        (face.right<=line.left+1||face.bottom<=line.top+1)&&
        (title.right<=close.left+1||title.top>=close.bottom-1)&&
        (line.right<=close.left+1||line.top>=close.bottom-1);
    })()`),'fala longa '+w);
    await shot('fala-'+w);
  }
  await viewport(1280,800);await hit('.talk-tabs [data-page=gifts]');
  await e(`[...document.querySelectorAll('.talk-gifts button')].find(b=>/peixe comum/i.test(b.textContent)).click()`);
  await until('Object.values(Estado.carregar().village.tasteHints)[0].confirmed===true');
  await load();await hit('#start');await hit('[data-panel=calendar]');await hit('.av-birth');
  await hit('.av-tabs button:nth-child(2)');
  assert.equal(await e('document.querySelectorAll(".av-page .av-note").length'),1);
  assert.ok(await e('document.querySelector(".av-clue small").textContent==="Confirmado"'));
  assert.ok(await e(`(()=>{const s=Estado.novo();Object.assign(s,{intro:-1,tutorial:false,scene:'town',x:.377,y:.715});
    s.village.friend.npc_pip=5;Aldeia.advanceHours(s,24);return Estado.salvar(s)})()`));
  await load();await hit('#start');await hit('[data-panel=calendar][data-invite]');
  await until('document.querySelector(".av-letter")?.textContent.includes("Correio de ouvido")');
  await shot('convite');
  await hit('[data-response=accept]');await until('Estado.carregar().village.invitations.npc_pip.state==="accepted"');
  await hit('[data-response=move]');await until('Estado.carregar().village.invitations.npc_pip.day===6');
  await load();await hit('#start');await hit('[data-panel=calendar]');
  await viewport(390,844);await e("Idioma.selecionar('en')");
  await until('document.querySelector(".av-letter")?.textContent.includes("Plans with Pip")');
  assert.ok(await e('document.querySelector(".av-letter").scrollWidth<=document.querySelector(".av-letter").clientWidth+1'));
  assert.equal(await e('!!document.querySelector("[data-response=move]")'),false);
  await hit('[data-response=decline]');await until('!document.querySelector(".av-letter")');
  await hit('.av-day[data-day="11"]');
  await until('document.querySelector(".av-detail")?.textContent.includes("Animal fair")');
  await hit('.av-years [data-year="2"]');
  await until('document.querySelector(".av-detail")?.textContent.includes("Farm anniversary")');
  await viewport(1480,1120);
  await c('Page.navigate',{url:await e("new URL('moradores.html',location.href).href")});
  await until('document.querySelectorAll(".av-roster option").length===28');
  assert.ok(await e('document.querySelector(".av-branch").textContent.includes("→")'));
  await shot('autoria');
  assert.equal(await e('document.querySelectorAll(".chart line").length'),72);
  await e('document.querySelector("#layers").value="segredo";document.querySelector("#layers").dispatchEvent(new Event("change"))');
  assert.ok(await e(`[...document.querySelectorAll(".chart line")].filter(n=>n.getAttribute("opacity")!=="0").length===RelacoesMoradores.lacos.filter(r=>r[2]==="segredo").length`));
  await hit('.chart g[aria-label="Dagna Rocha-Morna"]');
  await until('document.querySelector(".av-roster").value==="npc_dagna"');
  assert.ok(await e('document.querySelector(".av-branch").textContent.includes("Brumdar")'));
  assert.deepEqual(errors,[]);
  console.log('Calendário social, carta, remarcação, ano 2, visita de Pip, recarga, inglês e autoria OK');
};
