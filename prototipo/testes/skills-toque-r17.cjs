'use strict';
const fs=require('node:fs');
module.exports=async function({c,load,evaluate,click,label,until,viewport,assert,errors,sleep,capture}){
  const base='pos-correcoes/campanha-45-r17',rows=[];
  const action=['skill_ranged_charged_shot','skill_ranged_line_piercer','skill_ranged_bleeding_arrow','skill_ranged_multishot_fan'];
  const touch=(type,touchPoints)=>c('Input.dispatchTouchEvent',{type,touchPoints});
  const point=(sel,id,x=.5)=>evaluate('(()=>{const r=document.querySelector('+JSON.stringify(sel)+').getBoundingClientRect();return{x:r.left+r.width*'+x+',y:r.top+r.height*.5,id:'+id+'}})()');
  const read=()=>evaluate('(()=>{const s=window.testeToque,a=s.adv;return {x:s.x,y:s.y,held:a.chargingSkill?.id||null,clock:a.clock,energy:s.energy,arrows:s.bag.item_ammo_arrow_wood,cooldowns:{...a.cooldowns},menu:document.querySelector("#shade").hidden?"":document.querySelector("#shade").dataset.panel}})()');
  for(const [width,height] of [[412,850],[850,412]]){
    await viewport(width,height);await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await load();
    await evaluate('('+function(ids){
      const s=Estado.novo();Aventura.preview(s,'nodes','ranged_charged_shot');const a=s.adv;
      s.scene='cave';a.floor=1;a.slots=ids;a.right='weapon_bow_basic';a.durability[a.right]=80;s.bag.item_ammo_arrow_wood=12;s.energy=100;
      for(const id of ids)a.ranks[id.replace(/^skill_/,'')]=1;
      const f=a.visited[a.run+'-1'];f.enemies=[];f.trap=false;
      const spot=Array.from({length:96*64},(_,i)=>({x:(i%96+.5)/96,y:(Math.floor(i/96)+.5)/64}))
        .find(p=>Array.from({length:17},(_,i)=>i*12).every(dx=>PisoCaverna.clear(p.x+dx/3072,p.y,f.nodes)));
      if(!spot)throw Error('Corredor de ensaio ausente');Object.assign(s,spot);Estado.salvar(s,'teste');
      const tick=Aventura.tick;Aventura.tick=(state,dt)=>{window.testeToque=state;return tick(state,dt);};
    }.toString()+')('+JSON.stringify(action)+')');
    await click('#secondary');await label('Retomar a última cópia de teste');await until('!!window.testeToque');
    const layout=await evaluate('(()=>{const rect=el=>{const r=el.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}},sel=q=>rect(document.querySelector(q));return {stage:sel("#stage"),stick:sel("#moveStick"),slots:[...document.querySelectorAll("[data-touch-slot]")].map(el=>({...rect(el),label:el.ariaLabel,enabled:!el.disabled,hit:el.contains(document.elementFromPoint(el.getBoundingClientRect().x+el.offsetWidth/2,el.getBoundingClientRect().y+el.offsetHeight/2))}))}})()');
    assert.equal(layout.slots.length,4);for(const b of layout.slots){assert.ok(b.enabled&&b.hit&&b.w>=44&&b.h>=44);assert.ok(b.y>=layout.stage.y+layout.stage.h-1&&b.x>=layout.stick.x+layout.stick.w&&b.x+b.w<=width&&b.y+b.h<=height);}
    const stick=await point('#moveStick',1,.82);const btn=i=>point('[data-touch-slot="'+i+'"]',2);
    const hold=await btn(0);await touch('touchStart',[hold]);await until('!!testeToque.adv.chargingSkill');
    await touch('touchCancel',[]);const cancelled=await read();assert.equal(cancelled.held,null);assert.equal(cancelled.arrows,12);
    const initial=await read();await touch('touchStart',[stick]);await until('testeToque.x>'+initial.x);
    await touch('touchStart',[stick,hold]);await until('!!testeToque.adv.chargingSkill');
    const begun=await read();await sleep(600);const walking=await read();assert.ok(walking.x>begun.x);assert.equal(walking.arrows,begun.arrows);
    await touch('touchEnd',[hold]);
    await until('!testeToque.adv.chargingSkill');const released=await read();assert.equal(released.arrows,begun.arrows-1);
    await sleep(150);const stillMoving=await read();assert.ok(stillMoving.x>released.x);await touch('touchEnd',[]);
    assert.equal((await read()).arrows,released.arrows);
    const casts=[];
    for(let i=1;i<4;i++){
      await touch('touchStart',[stick]);await touch('touchStart',[stick,await btn(i)]);await touch('touchEnd',[]);
      await until('testeToque.adv.cooldowns['+JSON.stringify(action[i])+']>0');
      casts.push({skill:action[i],...await read()});
    }
    const done=await read();assert.equal(done.arrows,initial.arrows-6);assert.equal(done.menu,'');assert.ok(done.energy<initial.energy);
    const feedback=await evaluate('('+function(){
      const bounds=q=>{const r=document.querySelector(q).getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};};
      const r=bounds('#toast'),overlaps=p=>p.w>0&&p.h>0&&r.x<p.x+p.w&&p.x<r.x+r.w&&r.y<p.y+p.h&&p.y<r.y+r.h;
      const covered=['#stage','.vitals','#moveStick','#touchActions','#tools','.dock'].filter(q=>overlaps(bounds(q)));
      return {rect:r,covered,text:document.querySelector('#toast').textContent,visible:!document.querySelector('#toast').hidden};
    }.toString()+')()');
    const before=process.env.PROTO_SKILLS_TOQUE_R17==='antes';
    assert.ok(feedback.visible&&feedback.text.includes('Tiro Triplo'));
    if(!before)assert.deepEqual(feedback.covered,[]);
    const row={width,height,layout,cancelled,initial,begun,walking,released,releaseMethod:'CDP touchEnd com apenas o contato da habilidade',stillMoving,casts,done,feedback};
    rows.push(row);await capture(base+'/'+(before?'aviso-antes-':'skills-toque-')+width);
    if(!before){
      await click('#touchActions [data-panel="battle"]');await until('document.querySelector("#shade").dataset.panel==="battle"');
      const blocked=await evaluate('(()=>{const b=[...document.querySelectorAll("#panelBody button.blocked")].find(b=>!b.closest("details:not([open])"));if(!b)return null;b.click();return b.lastElementChild?.textContent})()');
      const modal=await evaluate('(()=>{const o=document.querySelector("#toast"),r=o.getBoundingClientRect(),p=document.querySelector("#panelBody").getBoundingClientRect(),d=o.closest(".dialog").getBoundingClientRect();return {text:o.textContent,visible:!o.hidden,y:r.y,h:r.height,bodyBottom:p.bottom,dialogBottom:d.bottom,screen:innerHeight}})()');
      assert.ok(modal.visible&&modal.y>=modal.bodyBottom-1&&modal.y+modal.h<=modal.screen&&modal.y+modal.h<=modal.dialogBottom+1);
      if(blocked)assert.equal(modal.text,blocked);row.modal=modal;await capture(base+'/aviso-dialogo-'+width);
    }
    fs.writeFileSync('prototipo/evidencia/'+base+'/'+(before?'aviso-antes':'skills-toque')+'.json',JSON.stringify({fixture:'Quatro skills equipadas, arco íntegro, 12 flechas e corredor livre. Eventos Chromium de toque com dois contatos independentes; sem teclado para combate.',rows},null,2));
  }
  assert.deepEqual(errors,[]);
};
