'use strict';
module.exports=async function({scene,press,sleep,capture,label,read,assert,errors,startClip,endClip,c}){
  const setup=`v.farmArea='south';
    for(const id of ['stable','mill','shed','pond','compostBin','apiary#1','apiary#2']){
      v.homesBuilt.push(id);v.buildingLevels[id]=1;
    }
    for(let column=19;column<27;column++)for(let row=11;row<=14;row++)v.forage.push({...ValeSul.point(column,row),ready:1});
    for(let column=3;column<9;column++)for(let row=13;row<16;row++)v.plots.push({...ValeSul.point(column,row),area:'south',zone:'free',seed:column%2?'item_seed_wheat':'item_seed_carrot',tilled:true,watered:column%3===0,age:1+(column+row)%4,fert:false});`;
  if(process.env.PROTO_ORGANIZAR){
    const ui=async expression=>(await c('Runtime.evaluate',{expression,returnByValue:true})).result.value;
    const base=setup+`v.homesBuilt.push('wine');v.buildingLevels.wine=1;s.bag.item_material_wood=4;`;
    async function open(name){
      await press('m','KeyM');await sleep(180);
      await ui("Array.from(document.querySelectorAll('#panelBody summary')).find(el=>el.textContent.includes('Fazenda')).click()");
      await label(name);await sleep(240);
    }
    await scene(144,564,base);
    await open('Organizar · pisos e jardim');
    const rect=await ui("document.querySelector('#panelBody canvas').getBoundingClientRect().toJSON()");
    const pointer=(type,i)=>c('Input.dispatchMouseEvent',{type,button:'left',buttons:type==='mouseReleased'?0:1,
      x:rect.x+rect.width*(i+.5)/9,y:rect.y+rect.height*1.5/5,clickCount:1});
    await startClip();await pointer('mousePressed',6);
    for(const i of [7,8,7]){await pointer('mouseMoved',i);await sleep(100);}
    await pointer('mouseReleased',7);await sleep(300);await capture('v10-arrasto');
    assert.equal((await read()).gold,100);
    await label('Confirmar ×3 · 6 ouro');await sleep(320);
    const paid=await read();assert.equal(paid.gold,94);
    assert.deepEqual(paid.village.landscape.map(d=>[d.x,d.y]),[[208,540],[240,540],[272,540]]);
    await capture('v10-ladrilhos');await endClip('v10-arrasto');
    await press('Escape','Escape');await sleep(120);
    if(!await ui("document.querySelector('#shade').hidden"))await press('Escape','Escape');
    await open('Realocar e pintar');await label('Vinícola');await sleep(220);await capture('v10-previa');
    await label('Confirmar · Vinícola');await sleep(250);
    const move=await read();assert.equal(move.gold,34);assert.equal(move.village.construction.move,'wine');
    assert.deepEqual(move.village.construction.dest,{c:2,r:18});
    const delivered=base+`v.layout.wine={c:2,r:18};v.farmArea='farm';`;
    await scene(688,752,delivered);await open('Realocar e pintar');await label('Vinícola');await sleep(180);
    await label('Confirmar · Vinícola');await sleep(200);
    const back=await read();assert.equal(back.village.construction.dest,null);assert.equal(back.gold,40);
    assert.deepEqual(errors,[]);console.log('PASS · arrasto, custos, mudança e retorno à sede');
    if(!process.env.PROTO_IMPLANTACAO_FAZENDA)return;
  }
  if(process.env.PROTO_IMPLANTACAO_FAZENDA){
    const base=setup+`v.homesBuilt.push('wine');v.buildingLevels.wine=1;s.bag.item_material_wood=4;
      Estado.dispatch(s,'v:move:select:wine');Estado.dispatch(s,'v:move:confirm:wine');
      if(!v.construction?.move)throw Error('Mudança recusada');`;
    const next=base+`Estado.dispatch(s,'v:bed:sleep');v.farmArea='south';s.x=144/1500;s.y=.564;
      if(!v.layout.wine)throw Error(v.moveNotice);`;
    await scene(144,564,base);await capture('v10-estacas');
    await scene(144,564,next);await capture('v10-vinicola');
    await startClip();await press('e','KeyE');await sleep(820);
    assert.equal((await read()).village.anexo,'wine');
    await capture('v10-interior');await press('e','KeyE');await sleep(880);
    const s=await read();assert.equal(s.village.anexo,undefined);
    assert.equal(s.village.farmArea,'south');assert.equal(s.x,144/1500);
    await endClip('v10-vinicola');
    await scene(144,564,next+`s.hour=21;v.facades.wine={active:'jade',owned:['jade']};`);
    await capture('v10-pintura-noite');
    assert.deepEqual(errors,[]);console.log('PASS · implantação, rotas e mudança');return;
  }
  await scene(688,752);await press('m','KeyM');await capture('v7-atalho-sul');
  await label('Ir ao Vale Sul');await sleep(750);
  assert.equal((await read()).village.farmArea,'south');
  await press('e','KeyE');await sleep(380);assert.equal((await read()).village.farmArea,'farm');
  await scene(242,165,setup);await startClip();await capture('v7-moinho');
  await sleep(1500);await endClip('v7-moinho');
  await scene(656,156,setup);await press('e','KeyE');await sleep(180);await label('Selar o cavalo');
  assert.equal((await read()).bag.item_animal_feed,4);
  await press('Escape','Escape');await sleep(150);
  await startClip();
  await c('Input.dispatchKeyEvent',{type:'keyDown',key:'s',code:'KeyS'});
  await sleep(830);await capture('v7-vale-sul');
  await sleep(1750);await c('Input.dispatchKeyEvent',{type:'keyUp',key:'s',code:'KeyS'});
  await endClip('v7-cavalo');
  await scene(240,350,setup);await capture('v7-horta-sul');
  const orchard=setup+`s.day=24;v.lastDay=24;
    for(const column of [2,5,8,11]){
      const p=ValeSul.point(column,20);
      v.fruitTrees['south-'+p.x+'-'+p.y]={...p,area:'south',kind:'pear',fruit:3,planted:1,ready:0,progress:0};
    }
    for(const column of [2,3,4,5,6]){
      v.plots.push({...ValeSul.point(column,10),area:'south',zone:'free',seed:'item_seed_sunbell',tilled:true,watered:true,age:8,fert:false});
    }`;
  await scene(215,516,orchard);await capture('v8-pomar-sul');
  await scene(200,286,orchard);await startClip();await capture('v8-apiario');
  await sleep(2800);await endClip('v8-apiario');
  assert.deepEqual(errors,[]);console.log('PASS · acesso ao Vale Sul, retorno, moinho, cavalo e horta');
};
