'use strict';
const fs=require('node:fs'),path=require('node:path'),pilot=require('./cura-limiar-r35.cjs');
module.exports=async tools=>{
  const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r36/intervalo');
  fs.mkdirSync(dir,{recursive:true});
  if(process.env.PROTO_INTERVALO_R36==='pausa'){
    const {load,evaluate,click,press,until,sleep,assert,errors}=tools,tests=[];
    const raw=fs.readFileSync(path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r32/retirada/ponto-comum.json'),'utf8');
    for(const interval of [0,2]){
      await load();await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');
      await evaluate('('+pilot.observe.toString()+')('+interval+')');await click('#start');
      await until('cura35.last&&cura35.s.hp>0&&cura35.s.hp<=85',1250);
      await press('i','KeyI');await until("!document.querySelector('#shade').hidden");
      const showBag=await evaluate("[...document.querySelectorAll('#panelBody button')].some(b=>b.firstChild?.textContent.trim()==='Mochila')");
      if(showBag)await evaluate("[...document.querySelectorAll('#panelBody button')].find(b=>b.firstChild?.textContent.trim()==='Mochila').click()");
      const slot=await evaluate("cura35.s.pack.findIndex(p=>p?.id==='item_consumable_potion_hp_small')"),selector='[data-slot="'+slot+'"]';
      for(let i=0;i<16&&!await evaluate('!!document.querySelector('+JSON.stringify(selector)+')');i++){
        const first=await evaluate("Number(document.querySelector('button[data-slot]')?.dataset.slot)");await click(first>slot?'#bag-prev':'#bag-next');
      }
      await click(selector);
      const drink=()=>evaluate('('+function(interval){
        const s=cura35.s,prev=cura35.uses.at(-1),before=cura35.state(s);
        if(prev&&before.t-prev.t<interval)return false;
        const b=[...document.querySelectorAll('#panelBody button:not(.blocked):enabled')].find(b=>b.firstChild?.textContent.trim()==='Consumir');
        if(!b)return false;b.click();const after=cura35.state(s);if(after.stock!==before.stock-1)return false;
        cura35.uses.push({t:before.t,stock:after.stock});return true;
      }.toString()+')('+interval+')');
      const first=await evaluate('cura35.state(cura35.s)');assert.ok(first.hp>0&&first.hp<97);
      assert.ok(await drink());const t=Date.now();await sleep(2250);
      const again=await drink(),wallMs=Date.now()-t,paused=await evaluate('cura35.state(cura35.s)');
      assert.equal(paused.t,first.t);assert.equal(again,interval===0);assert.equal(first.stock-paused.stock,interval===0?2:1);
      let resumed=null;
      if(interval){for(let i=0;i<8&&await evaluate("!document.querySelector('#shade').hidden");i++)await click('#close');await until('cura35.s.adv.clock>=cura35.uses[0].t+2');resumed=await evaluate('({before:cura35.state(cura35.s),applied:cura35.drink(100),after:cura35.state(cura35.s)})');assert.ok(resumed.applied);}
      tests.push({interval,wallMs,first:{t:first.t,hp:first.hp,stock:first.stock},secondAllowed:again,paused:{t:paused.t,hp:paused.hp,stock:paused.stock},resumed:resumed&&{t:resumed.before.t,before:resumed.before.hp,after:resumed.after.hp,stock:resumed.after.stock}});
    }
    fs.writeFileSync(path.join(dir,'mochila-pausada.json'),JSON.stringify(tests,null,2));assert.deepEqual(errors,[]);return;
  }
  const sequence=[[0,1],[2,1],[2,2],[0,2],[0,3],[2,3]];
  const results=[];
  for(const [interval,n] of sequence){
    const mode='76-'+n+'-pressao-intervalo-'+interval,file=path.join(dir,mode+'.json');
    results.push(fs.existsSync(file)?JSON.parse(fs.readFileSync(file)).result:await pilot(tools,{interval,mode,dir}));
  }
  fs.writeFileSync(path.join(dir,'comparacao.json'),JSON.stringify(results,null,2));
};
