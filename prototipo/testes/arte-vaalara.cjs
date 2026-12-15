'use strict';
const {pathToFileURL}=require('node:url'),path=require('node:path');
// Amostras em pixels lógicos do canvas, em áreas externas às peças e ao vento.
const districts=require('../oficina-bairros.js').map(p=>p.id);
const solo={...Object.fromEntries(districts.map(id=>[id,[]])),
  estufa:[[362,302],[375,249]],quintal:[[110,269],[561,250],[986,317]],lar:[],sylveth:[],loja:[],mirela:[],savra:[],
  pomar:[[618,399],[238,364]],lago:[[1043,107],[1136,194],[1081,427]],rio:[[1160,252],[798,343],[1038,177]],
  casa:[[219,336],[294,456]],cais:[[54,46],[252,150]],
  celeiro:[[205,267],[589,495]],galinheiro:[[198,192],[427,322]],
  queijaria:[[468,478],[754,479]],vinicola:[[291,483],[664,458]],
  cidade:[[277,327],[361,340]],renko:[[303,197],[754,72]],
  praca:[[292,176],[613,396]],feira:[[493,451],[225,309]],
  oficinas:[[299,302],[445,365]],curral:[[417,241],[544,265]],
  horta:[[272,275],[982,362]],portao:[[584,461],[621,344]]
};
// Conferir o movimento na imagem exibida, em regiões afastadas do personagem.
const movimento={
  quintal:[[590,414,46,54],[803,311,28,46]],lar:[[571,75,56,66]],
  pomar:[[398,146,14,103],[842,183,72,72],[634,115,57,70]],
  lago:[[642,67,75,50],[386,184,104,92]],
  rio:[[201,206,100,100],[441,71,75,63]],
  praca:[[591,168,47,52]],cais:[[669,96,94,100]]
};
module.exports=async({evaluate,base,c,viewport,capture,click,label,until,sleep,load,errors,assert})=>{
  await viewport(1200,800);
  async function samples(regions){
    const [left,top,k]=await evaluate("(()=>{const r=document.querySelector('canvas').getBoundingClientRect();return [r.left+scrollX,r.top+scrollY,r.width/1200]})()");
    const result=[];
    for(const [u,v,width=20,height=20] of regions){
      const clip={x:Math.round(left+u*k),y:Math.round(top+v*k),width,height,scale:1};
      result.push((await c('Page.captureScreenshot',{format:'png',clip})).data);
    }
    return result;
  }
  if(process.env.PROTO_ARTE_VAALARA==='original'){
    for(const [scene,x,y,name] of [['farm',1006,320,'casa'],['farm',1000,632,'cais'],['town',880,566,'cidade']]){
      await load();await sleep(250);
      await evaluate(`(()=>{const s=Estado.novo();Object.assign(s,{scene:'${scene}',x:${x}/${scene==='farm'?1500:1250},y:${y}/${scene==='farm'?1000:833},hour:12,intro:-1,tutorial:false});Aldeia.init(s);Estado.salvar(s,'teste')})()`);
      await click('#secondary');await label('Retomar a última cópia de teste');await until('document.querySelector("#shade").hidden');
      await sleep(950);await capture('original-'+name,'png');
    }
  }else{
    await c('Page.addScriptToEvaluateOnNewDocument',{source:"window.addEventListener('error',e=>{if(e.target?.src)(window.missingArt??=[]).push(e.target.src)},true)"});
    await c('Page.navigate',{url:pathToFileURL(path.join(base,'previa-modular.html')).href});
    await until('document.body?.dataset.ready==="true"');
    const coverage=await evaluate(`(()=>{
      const scenes=OficinaInteriores.scenes(), catalog=OficinaBairros.catalog;
      return {
        houses:Object.values(scenes).filter(s=>s.index).map(s=>s.address).sort(),
        expected:Object.keys(InterioresMundo).sort(),
        broken:catalog.filter(({id,room})=>{
          const s=scenes[id];
          return !s.geometry.rectangles.some(r=>r.id===room)||
            new Set(s.things.map(p=>p.part)).size!==s.geometry.furniture.length||
            !document.querySelector('#salas option[value="'+id+'"]');
        }).map(p=>p.id)
      };
    })()`);
    assert.deepEqual(coverage.houses,coverage.expected);
    assert.deepEqual(coverage.broken,[]);
    for(const id of [...districts,'quintal','estufa','lar','sylveth','loja','mirela','savra','pomar','lago','rio','celeiro','galinheiro','queijaria','vinicola','casa','renko','cidade','cais','curral','feira','horta','praca','oficinas','portao']){
      if(process.env.PROTO_CENA && !process.env.PROTO_CENA.split(',').includes(id))continue;
      await evaluate('location.hash='+JSON.stringify(id));await until("document.querySelector('canvas').dataset.scene==='"+id+"'");await sleep(700);await capture('modular-'+id,'png');
      if(districts.includes(id)){
        const count=await evaluate("document.querySelectorAll('.controls details input').length");
        assert.equal(count,await evaluate("OficinaInteriores.scenes()['"+id+"'].things.length"));
        assert.ok(count>0);
      }
      if(movimento[id]){
        const frames=[];
        for(let j=0;j<3;j++){
          // Conferir a base do pinheiro no mesmo intervalo que a ponta da copa.
          frames.push(await samples(id==='pomar'?[...movimento[id],[659,394,11,10]]:movimento[id]));
          await sleep(310);
        }
        if(id==='pomar'&&new Set(frames.map(frame=>frame.at(-1))).size!==1)errors.push('Tronco deslocado no pomar');
        movimento[id].forEach((_,i)=>{
          if(new Set(frames.map(frame=>frame[i])).size<2)errors.push('Região imóvel em '+id+' · '+movimento[id][i]);
        });
      }
      if(['casa','cidade','renko','celeiro','galinheiro','queijaria','vinicola'].includes(id)){
        await click('#door');await until("document.querySelector('canvas').dataset.abertura==='1'");
        await capture('aberta-'+id,'png');
        await evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'}))");
        await until("document.querySelector('canvas').dataset.abertura==='0'");
        const [x,y]={celeiro:[600,339],galinheiro:[600,339],queijaria:[672,339],vinicola:[648,339],casa:[622,379],cidade:[588,351],renko:[597,381]}[id];
        await evaluate(`(()=>{const cv=document.querySelector('canvas'),r=cv.getBoundingClientRect();cv.dispatchEvent(new MouseEvent('click',{clientX:r.left+r.width*${x}/1200,clientY:r.top+r.height*${y}/534}));})()`);
        await until("document.querySelector('canvas').dataset.abertura==='1'");
        await click('#reset');
      }
      // Só para a comparação do piso, sincronizar o vento e as partículas do motor.
      // Os testes de movimento e de abertura acima usam o relógio real.
      await evaluate('performance.now=()=>5300;true');
      try{
        await click('#montagem');await sleep(220);
        const before=await samples(solo[id]);
        await click('#original');await capture('referencia-'+id,'png');
        const after=await samples(solo[id]);
        before.forEach((png,i)=>{if(png!==after[i])errors.push('Solo alterado em '+id+' · '+solo[id][i]);});
      }finally{await evaluate('delete performance.now');}
      await click('#base');await capture('base-'+id,'png');
      await click('#montagem');
      assert.equal(await evaluate(`(()=>{const boxes=[...document.querySelectorAll('.controls input')];for(const b of boxes)b.click();return boxes.every(b=>!b.checked)})()`),true);
      await click('#reset');
      assert.equal(await evaluate("document.querySelectorAll('.controls input:not(:checked)').length"),0);
      if(districts.includes(id)||['lar','sylveth','loja','savra','mirela'].includes(id)){
        assert.equal(await evaluate("document.querySelector('#salas').value"),id);
        const outside=districts.includes(id)?'rua-'+id:{lar:'casa',loja:'renko',mirela:'atelier',savra:'solar',sylveth:'cidade'}[id];
        await click('#inside');await until("document.querySelector('canvas').dataset.scene==='"+outside+"'");
        if(id==='savra'||id==='mirela'){
          await capture('modular-'+outside,'png');
          await click('#original');await capture('referencia-'+outside,'png');await click('#montagem');
        }
        await click('#inside');
        await until("document.querySelector('canvas').dataset.scene==='"+id+"'");
      }
    }
    errors.push(...await evaluate('window.missingArt||[]'));
  }
  assert.deepEqual(errors,[]);
};


