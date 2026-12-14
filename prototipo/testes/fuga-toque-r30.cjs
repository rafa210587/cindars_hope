'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {prepare}=require('./fuga-corredor-r29.cjs');
function observe(){
  const q=window.dash30={actions:[],pointers:[]},action=Aventura.act,tick=Aventura.tick;
  document.addEventListener('pointerdown',ev=>q.pointers.push({id:ev.pointerId,type:ev.pointerType,control:ev.target.closest('button,[id="moveStick"]')?.outerHTML.slice(0,140)}),true);
  Aventura.tick=function(s,dt){q.live=s;return tick(s,dt);};
  Aventura.act=function(s,cmd){
    if(cmd!=='av:dodge')return action(s,cmd);
    const a=s.adv,f=a.visited[a.run+'-'+a.floor],before={x:s.x,y:s.y},v=s.energy,axis=a.heading;
    const nominal=Aventura.stats(s).find(o=>o.id==='dodgeDistance').value,full={x:s.x,y:s.y-Number(nominal)/2048};
    const blocked=f.enemies.filter(e=>e.hp>0&&!PisoCaverna.separado(full,e)).map(e=>e.id);
    const result=action(s,cmd);
    q.actions.push({result,axis,nominal,origin:before,landing:{x:s.x,y:s.y},north:(before.y-s.y)*2048,side:(s.x-before.x)*3072,cost:v-s.energy,blocked,
      landingClear:PisoCaverna.clear(s.x,s.y,f.nodes)&&f.enemies.every(e=>PisoCaverna.separado(s,e))});
    return result;
  };
}
module.exports=async({load,evaluate,c,click,press,until,sleep,assert,errors})=>{
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),out=path.join(base,'campanha-45-r30/toque');
  fs.mkdirSync(out,{recursive:true});
  const raw=fs.readFileSync(path.join(base,'campanha-45-r28/checkpoint-andar-100.json'),'utf8');
  const point={floor:100,x:.24938747531249958,y:2/3,hp:49,clock:79942.76310006544,ids:['161-100-e62','161-100-e64','161-100-e60']};
  const rows=[];
  for(const [width,height] of [[844,390],[390,844]])for(const formation of ['fechada','destino-ocupado'])for(const input of ['teclado','toque']){
    await c('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
    await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
    await load();const setup=await evaluate('('+prepare.toString()+')('+JSON.stringify(raw)+','+JSON.stringify(point)+','+JSON.stringify(formation)+',11.6081355)');
    await evaluate('('+observe.toString()+')()');await click('#start');await until('!!dash30.live');
    if(input==='toque'){
      const [stick,button]=await evaluate(`['#moveStick','[data-touch-action="dodge"]'].map((selector,i)=>{const r=document.querySelector(selector).getBoundingClientRect();const x=r.x+r.width/2,y=r.y+r.height*(i?.5:.22);return {x,y,id:i+1,visible:r.width>0&&r.height>0&&!!document.elementFromPoint(x,y)?.closest(selector)}})`);
      assert.ok(stick.visible&&button.visible);delete stick.visible;delete button.visible;
      await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[stick]});
      await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[stick,button]});
    }else{
      await c('Input.dispatchKeyEvent',{type:'keyDown',key:'w',code:'KeyW'});await press(' ','Space');
    }
    await until('dash30.actions.length>0');await sleep(800);
    if(input==='toque')await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    else await c('Input.dispatchKeyEvent',{type:'keyUp',key:'w',code:'KeyW'});
    const r=await evaluate('({actions:dash30.actions,pointers:dash30.pointers,hp:dash30.live.hp,x:dash30.live.x,y:dash30.live.y})');
    const row={width,height,input,formation,initial:setup,north:(point.y-r.y)*2048,...r};
    rows.push(row);fs.writeFileSync(path.join(out,'travessias.json'),JSON.stringify({sourceHash:crypto.createHash('sha256').update(raw).digest('hex'),rows},null,2));
    assert.equal(r.actions.length,1);const hit=r.actions[0];
    assert.equal(hit.axis,'up');assert.equal(hit.cost,6);assert.equal(hit.landingClear,true);
    assert.equal(!!hit.blocked.length,formation==='destino-ocupado');
    assert.ok(formation==='fechada'?hit.north>50:hit.north>20&&hit.north<50);
    if(input==='toque')assert.equal(new Set(r.pointers.filter(p=>p.type==='touch').map(p=>p.id)).size,2);
  }
  for(const row of rows.filter(r=>r.input==='toque'&&r.formation==='destino-ocupado')){
    const pair=rows.find(r=>r.input==='teclado'&&r.width===row.width&&r.formation===row.formation);
    assert.ok(Math.abs(row.actions[0].landing.y-pair.actions[0].landing.y)*2048<=2.1);
  }
  assert.deepEqual(errors,[]);
};
