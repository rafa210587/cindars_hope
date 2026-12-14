'use strict';
const {pathToFileURL}=require('node:url'),path=require('node:path');
module.exports=async({evaluate,base,c,viewport,capture,click,label,until,sleep,load,errors,assert})=>{
  await viewport(1200,800);
  if(process.env.PROTO_ARTE_VAALARA==='original'){
    for(const [scene,x,y,name] of [['farm',1006,320,'casa'],['farm',1000,632,'cais'],['town',880,566,'cidade']]){
      await load();await sleep(250);
      await evaluate(`(()=>{const s=Estado.novo();Object.assign(s,{scene:'${scene}',x:${x}/${scene==='farm'?1500:1250},y:${y}/${scene==='farm'?1000:833},hour:12,intro:-1,tutorial:false});Aldeia.init(s);Estado.salvar(s,'teste')})()`);
      await click('#secondary');await label('Retomar a última cópia de teste');await until('document.querySelector("#shade").hidden');
      await sleep(950);await capture('original-'+name,'png');
    }
  }else{
    await c('Page.navigate',{url:pathToFileURL(path.join(base,'previa-modular.html')).href});
    await until('document.body?.dataset.ready==="true"');
    for(const id of ['casa','renko','cidade','cais','curral','feira','horta','praca','oficinas','portao']){
      await click('#'+id);await until("document.querySelector('canvas').dataset.scene==='"+id+"'");await sleep(700);await capture('modular-'+id,'png');
      if(['casa','cidade','renko'].includes(id)){
        await click('#door');await until("document.querySelector('canvas').dataset.abertura==='1'");
        await capture('aberta-'+id,'png');
        await evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'}))");
        await until("document.querySelector('canvas').dataset.abertura==='0'");
        const [x,y]={casa:[622,379],cidade:[588,351],renko:[597,381]}[id];
        await evaluate(`(()=>{const cv=document.querySelector('canvas'),r=cv.getBoundingClientRect();cv.dispatchEvent(new MouseEvent('click',{clientX:r.left+r.width*${x}/1200,clientY:r.top+r.height*${y}/534}));})()`);
        await until("document.querySelector('canvas').dataset.abertura==='1'");
        await click('#reset');
      }
      await click('#original');await capture('referencia-'+id,'png');await click('#base');await capture('base-'+id,'png');
      await click('#montagem');
      assert.equal(await evaluate(`(()=>{const boxes=[...document.querySelectorAll('.controls input')];for(const b of boxes)b.click();return boxes.every(b=>!b.checked)})()`),true);
      await click('#reset');
      assert.equal(await evaluate("document.querySelectorAll('.controls input:not(:checked)').length"),0);
    }
  }
  assert.deepEqual(errors,[]);
};


