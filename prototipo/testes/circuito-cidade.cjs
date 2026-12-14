'use strict';

// Usa a caminhada normal entre destinos. A única posição inicial é o portão sul.
module.exports=async function circuito({c,viewport,load,evaluate,click,label,until,sleep,press,assert,errors,out,path,fs}){
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let mundo;Object.defineProperty(window,'Mundo',{get:()=>mundo,set:value=>{
      mundo=value;const mount=value.mount;value.mount=(canvas,api)=>{
        const travel=api.travel;
        api.travel=destino=>{const s=api.state();window.ultimaSaida=[s.x,s.y];return travel(destino);};
        const action=api.action;window.toquesNasPortas=[];
        api.action=(id,...args)=>{
          if(id.startsWith('v:door:')||id.startsWith('v:cross:')){
            const porta=EnderecosCidade.byId[id.split('House_')[1]],s=api.state();
            window.toquesNasPortas.push({id,distancia:Math.hypot((s.x-porta.x)*AvenidasCidade.width,(s.y-porta.y)*AvenidasCidade.height)});
          }
          return action(id,...args);
        };
        const controlador=mount(canvas,api);
        window.passeio={estado:api.state,ir:controlador.walkTo};
        return controlador;
      };
    }});`});
  await viewport(412,780);await load();
  await evaluate(`(()=>{const s=Estado.novo(),p=EnderecosCidade.byId.GateKeeper;
    Object.assign(s,{scene:'town',x:p.x,y:p.y,hour:12,intro:-1,tutorial:false});Estado.salvar(s,'teste');})()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('window.passeio?.estado()?.scene==="town" && document.querySelector("#shade").hidden');
  const etapas=['Residential_2','Residential_1','Manor','Residential_4','Tovin','Pip','companions','doors','Fishery',
    'CarvalhoTorto','tavern','Inn','market','MarketHall','Bakery','residents','shrine','Archive','Temple',
    'Registry','Chamber','Prison','Blacksmith','Workshop','services','AlchemyLab','AnimalYard','Tannery',
    'Dagna','Residential_3','quests','GateKeeper','>farm'];
  require('../mundo-dados.js');
  const pontos=require('../mundo.js').places.town;
  const destino=id=>pontos.find(p=>p.area==='door:House_'+id||p.area===id);
  assert.deepEqual(etapas.map(id=>destino(id).area).sort(),pontos.map(p=>p.area).sort());
  const resultado=[];
  const quadros=process.env.PROTO_QUADROS_CIDADE;
  if(quadros)fs.mkdirSync(quadros,{recursive:true});
  const cenas=new Set(['Fishery','MarketHall','Temple','Blacksmith','Residential_3','GateKeeper']);
  for(const id of etapas){
    const alvo=destino(id);
    const start=await evaluate('(()=>{const s=passeio.estado();return [s.x,s.y]})()');
    let ok;
    if(id==='Fishery'){
      await label('Lago e parque');await label('Caminhar até · Peixaria');
      ok=await evaluate('document.querySelector("#shade").hidden');
    }else ok=await evaluate('passeio.ir('+JSON.stringify(alvo.area)+')');
    const amostras=[start];let chegou=false,parado=0,gravando=false;
    for(let i=0;ok && i<180;i++){
      await sleep(gravando?22:125);
      const p=await evaluate('(()=>{const s=passeio.estado();return s.scene==="farm"?window.ultimaSaida:[s.x,s.y]})()');
      gravando=quadros && cenas.has(id) && Math.hypot((p[0]-alvo.x)*1250,(p[1]-alvo.y)*833)<115;
      if(gravando){
        const box=await evaluate('(()=>{const b=document.querySelector("#world").getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height,scale:1}})()');
        const shot=await c('Page.captureScreenshot',{format:'webp',quality:84,clip:box});
        fs.writeFileSync(path.join(quadros,id+'-'+String(i).padStart(3,'0')+'.webp'),Buffer.from(shot.data,'base64'));
      }
      const ant=amostras.at(-1);
      if(Math.hypot((p[0]-ant[0])*2688,(p[1]-ant[1])*1792)<.1)parado++;
      else{parado=0;amostras.push(p);}
      if(Math.hypot((p[0]-alvo.x)*2688,(p[1]-alvo.y)*1792)<1){chegou=true;break;}
      if(parado>24)break;
    }
    if(id==='Fishery'&&chegou){
      await until('passeio.estado().village.door==="House_Fishery"');
      await press('e','KeyE');await until('passeio.estado().scene==="interior"&&passeio.estado().house==="House_Fishery"');
      await c('Input.dispatchKeyEvent',{type:'keyDown',key:'s',code:'KeyS'});await sleep(500);
      await c('Input.dispatchKeyEvent',{type:'keyUp',key:'s',code:'KeyS'});await press('e','KeyE');
      await until('passeio.estado().scene==="town"');
    }
    if(id==='>farm')chegou=chegou&&await evaluate('passeio.estado().scene==="farm"');
    for(let back=0;id!=='doors'&&back<4&&!await evaluate('document.querySelector("#shade").hidden');back++)await press('Escape','Escape');
    resultado.push({id,chegou,amostras});
    console.log(id,chegou?'OK':'BLOQUEIO',amostras.at(-1).map((v,i)=>Math.round(v*(i?833:1250))));
  }
  const folder=path.join(out,'ruas');fs.mkdirSync(folder,{recursive:true});
  const trilhas=resultado.map(({id,chegou,amostras})=>({id,chegou,p:amostras.map(([x,y])=>[Math.round(x*1250),Math.round(y*833)])}));
  await evaluate(`(()=>{const trilhas=${JSON.stringify(trilhas)},cv=document.createElement('canvas');
    cv.width=1250;cv.height=833;cv.style='position:fixed;inset:0;width:1250px;height:833px;z-index:99999';document.body.append(cv);
    const ctx=cv.getContext('2d');window.desenharCircuito=()=>{
      Mundo.townMap(cv,passeio.estado(),new Set());
      ctx.resetTransform();ctx.fillStyle='#06110b66';ctx.fillRect(0,0,1250,833);
      ctx.lineJoin='round';ctx.lineCap='round';
      for(const t of trilhas){ctx.beginPath();for(const [i,p] of t.p.entries())i?ctx.lineTo(...p):ctx.moveTo(...p);
        ctx.lineWidth=6;ctx.strokeStyle='#182521';ctx.stroke();ctx.lineWidth=3;ctx.strokeStyle=t.chegou?'#92e6bd':'#ff7d64';ctx.stroke();}
      for(const t of trilhas){const p=t.p.at(-1);ctx.fillStyle=t.chegou?'#fff1b0':'#ff7658';ctx.beginPath();ctx.arc(...p,4.5,0,Math.PI*2);ctx.fill();ctx.lineWidth=1.4;ctx.strokeStyle='#25261c';ctx.stroke();}
    };})()`);
  await viewport(1250,833);await sleep(250);await evaluate('desenharCircuito()');await sleep(250);await evaluate('desenharCircuito()');
  const shot=await c('Page.captureScreenshot',{format:'webp',quality:90});
  fs.writeFileSync(path.join(folder,'circuito-da-cidade.webp'),Buffer.from(shot.data,'base64'));
  assert.deepEqual(resultado.filter(r=>!r.chegou).map(r=>r.id),[]);
  const toques=await evaluate('toquesNasPortas');
  assert.equal(new Set(toques.filter(t=>t.id.startsWith('v:door:')).map(t=>t.id)).size,24);
  assert.ok(toques.every(t=>t.distancia<=22),'interação na soleira: '+JSON.stringify(toques.filter(t=>t.distancia>22)));
  assert.deepEqual(errors,[]);
};
