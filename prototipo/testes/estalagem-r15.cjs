'use strict';
const fs=require('node:fs');
module.exports=async function({c,load,evaluate,click,label,press,until,assert,errors,sleep,capture}){
  const root='prototipo/evidencia/pos-correcoes/',source='campanha-45-r14/partida-final.json',rows=[];
  const state=()=>evaluate('Estado.carregar("teste")');
  async function note(action){const s=await state(),row={action,day:s.day,hour:s.hour,scene:s.scene,house:s.house,room:s.village.room,x:s.x,y:s.y,gold:s.gold,hp:s.hp,mana:s.mana,energy:s.energy,receipt:s.village.lastReceipt||0,ending:s.adv.ending};
    row.fatigue=s.fatigue;row.regen=await evaluate('Aventura.stats(Estado.carregar("teste")).find(r=>r.id==="vigorRegen").value');
    rows.push(row);console.log(row);fs.mkdirSync(root+'campanha-45-r15',{recursive:true});fs.writeFileSync(root+'campanha-45-r15/estalagem.json',JSON.stringify({source,rows},null,2));return row;}
  async function close(){for(let i=0;i<6&&await evaluate('!document.querySelector("#shade").hidden');i++)await click('#close');}
  async function map(n){await close();await press('m','KeyM');await label(n);}
  const visible=(n,blocked=false)=>'[...document.querySelectorAll("#panelBody button'+(blocked?'.blocked':':not(.blocked)')+'")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(n)+')';
  async function button(n){await until(visible(n),700);await label(n);}
  async function resume(){await load();await click('#secondary');await label('Retomar a última cópia de teste');}
  async function fixture(room,roomLabel,bed,target){
    await map('Interior');await button('Visitar · '+roomLabel);
    await until('Estado.carregar("teste").village.room==='+JSON.stringify(room),700);
    await sleep(600);
    const pt=await evaluate(`(()=>{const s=Estado.carregar('teste'),spot=Mundo.interiorSpots(s).find(p=>p.furniture==='${bed}');const cv=document.querySelector('#world'),rect=cv.getBoundingClientRect(),p=cv.getContext('2d').getTransform().transformPoint(new DOMPoint(spot.x*1536,spot.y*1024));return{x:rect.left+p.x*rect.width/cv.width,y:rect.top+p.y*rect.height/cv.height}})()`);
    await c('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',x:pt.x,y:pt.y,clickCount:1});await c('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',x:pt.x,y:pt.y,clickCount:1});
    for(let j=0;j<140&&!await evaluate(visible(target));j++){if(await evaluate('document.querySelector("#near").textContent.includes('+JSON.stringify(room==='bath'?'Banho termal':'Cama de hóspedes')+')'))await press('e','KeyE');await sleep(150);}
  }
  async function hospedar(i){
    const room='guest_0'+i;
    await fixture(room,'Quarto de hóspedes 0'+i,'GuestBed_Inn'+(i===2?'_02':''),'Pagar a diária e dormir');
    const before=await note('Na cama '+i);assert.equal(before.room,room);
    await button('Pagar a diária e dormir');const paid=await note('Pagamento da cama '+i);
    assert.equal(paid.gold,before.gold-50+paid.receipt);assert.equal(paid.day,before.day+1);
    assert.equal(paid.house,'House_Inn');assert.equal(paid.hour,8);await resume();const loaded=await note('Retomada no quarto '+i);assert.equal(loaded.gold,paid.gold);assert.equal(loaded.day,paid.day);
    return paid;
  }
  await evaluate('Estado.salvar('+fs.readFileSync(root+source,'utf8')+',"teste")');await resume();const start=await note('Retomada da campanha R14');
  await map('Cindar’s Hope');await map('Hospedaria');await until(visible('Pagar a diária e dormir',true),700);await button('Ir à Estalagem');
  for(let i=0;i<220&&(await state()).scene!=='interior';i++){
    const near=await evaluate('document.querySelector("#near").textContent'),s=await state();
    if(near.includes('Panela-Funda')||near.includes('Pousada')||s.village.door==='House_Inn'){
      await press('e','KeyE');await sleep(550);
    }else await sleep(150);
  }
  if((await state()).scene!=='interior')console.log('Porta',await evaluate('[document.querySelector("#near").textContent,document.querySelector("#shade").dataset.panel,document.querySelector("#shade").hidden,Estado.carregar("teste").village.door,Estado.carregar("teste").history.slice(0,3)]'));
  assert.equal((await note('Entrada pela rua')).house,'House_Inn');
  await fixture('bath','Banho','service_gruta_thermal_bath','Banho termal');const tired=await note('Antes do banho na banheira');assert.ok(tired.fatigue>0);
  await button('Banho termal');const clean=await note('Banho físico pago');assert.equal(clean.gold,tired.gold-50);assert.equal(clean.fatigue,0);assert.ok(Math.abs(clean.regen-tired.regen*1.10)<=.011);
  await resume();const restored=await note('Banho após recarga');assert.equal(restored.regen,clean.regen);
  const first=await hospedar(1);assert.ok(first.hp>start.hp&&first.mana>start.mana&&first.energy>start.energy);assert.equal(first.regen,tired.regen);
  await hospedar(2);await capture('pos-correcoes/campanha-45-r15/estalagem-quarto2');assert.deepEqual(errors,[]);
};
