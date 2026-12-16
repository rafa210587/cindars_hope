'use strict';
function invest(ctx){
  const {start,day,read,el,frame,go,act,r,labels,push,sample,bag,herd,homes}=ctx;
  const v=()=>read().village;
  const close=()=>{for(let i=0;i<4&&!el('shade').hidden;i++)el('close').click();};
  const map=()=>{close();document.dispatchEvent(new KeyboardEvent('keydown',{key:'m',code:'KeyM',bubbles:true}));};
  function menu(title){
    map();el('panelBody').querySelector('details summary').click();push(title);
  }
  const projects=()=>menu('Projetos · ampliações e Vale Sul');
  const buyFirst=(prefix,category)=>{const n=labels().find(k=>k.startsWith(prefix));return n&&act(n,category,true);};
  function stone(id){
    const e=sample(),previous=bag('item_material_stone');
    map();push(id==='west'?'Rocha oeste':'Rocha leste');
    let steps=0;
    while(v().outcrops?.[id]!==0&&steps++<105)frame();
    if(v().outcrops?.[id]===0){frame();frame();el('interact').click();frame();}
    r.route.push(['Pedra '+id,steps+3]);
    if(bag('item_material_stone')===previous)r.issues.push('pedra '+id);
    else {r.stones+=2;r.spent+=Math.max(0,e-sample());}
    sample();
  }
  function position(x,y,menuOpen=true){
    close();frame();
    let steps=0;
    for(const [axis,target,negative,positive] of [['x',x,'a','d'],['y',y,'w','s']]){
      while(Math.abs(fieldView[axis]-target)>7&&steps++<50){
        const key=fieldView[axis]>target?negative:positive;
        window.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}));frame();
        window.dispatchEvent(new KeyboardEvent('keyup',{key,bubbles:true}));
      }
    }
    r.route.push([(menuOpen?'Irrigação ':'Enxada ')+x+','+y,steps]);
    if(steps>=50)throw Error('Posição '+fieldView.x+','+fieldView.y+' para '+x+','+y);
    if(menuOpen)menu('Irrigação e reservatórios');
  }
  function furrow(p){
    const y=p.slot>=16?393+58*Math.floor((p.slot-16)/4):p.slot%8===0?428:525;
    position(580,y,false);
    const canvas=el('world'),toggle=document.querySelector('.rural-switch');
    toggle.click();document.querySelector('[data-tool="hoe"]').click();frame();
    const {cam}=fieldView,b=canvas.getBoundingClientRect();
    const clientX=b.left+b.width*(610*1.024-cam.left)*cam.scale/canvas.width;
    const clientY=b.top+b.height*(y*1.024-cam.top)*cam.scale/canvas.height;
    const before=v().plots.filter(q=>q.tilled).length,e=sample();
    canvas.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'mouse',button:0,clientX,clientY,bubbles:true}));
    frame();frame();window.dispatchEvent(new PointerEvent('pointerup',{pointerType:'mouse',button:0,clientX,clientY}));
    frame();frame();toggle.click();frame();
    const used=e-sample();r.spent+=Math.max(0,used);
    (r.strokes??=[]).push([v().plots.filter(q=>q.tilled).length-before,used]);
    go('Canteiros');
    for(let i=0;i<4&&v().plots[v().index].slot!==p.slot;i++){
      push('Canteiro anterior');let steps=0;
      while(el('shade').hidden&&steps++<120)frame();
      r.route.push(['Canteiro anterior',steps]);
    }
  }
  function installNetwork(){
    if(day>=77&&read().gold>1500&&!v().irrigation.pieces.some(q=>q.area==='farm'&&q.kind==='iron')){
      go('Canteiros');position(640,336);position(672,336);position(704,336);
      act('Aspersor de ferro · 850 ouro','ironFarm');close();
    }
    if(day<50||read().gold<1420||!v().construction&&!homes().includes('greenhouse')||v().irrigation.pieces.some(p=>p.kind==='pump'))return;
    go('Canteiros');
    for(const [x,y,title,cost] of [[640,288,'Bomba',720],[640,312,'Canal',10],[640,336,'Canal',10],[672,336,'Aspersor simples',300]]){
      position(x,y);act(title+' · '+cost+' ouro',title);
      if(!v().irrigation.pieces.some(p=>p.x===x&&p.y===y))throw Error(title+' '+labels());
    }
    close();
  }
  function startWork(){
    r.automatic=[];r.stones=0;r.irrigated=(start.village.irrigation?.pieces||[]).reduce((t,p)=>t+(p.served||0),0);
    r.served=(start.village.irrigation?.pieces||[]).filter(q=>q.served).map(q=>[q.area,q.room??0,q.served,q.kind]);
    r.initialWater=v().water;
    // O corte de árvores e a coleta de lenha avulsa têm custos diferentes.
    if(day>112?day%7===1:day>=43&&day<=106&&bag('item_material_wood')<175){
      const e=sample();r.trees=0;
      while(r.trees<3&&act('Derrubar árvore',null,true))r.trees++;
      r.axeEnergy=e-sample();
    }
    if((day>=3&&day<=60||day>=81&&day<=101)&&day%2===1&&![13,29,57,85].includes(day)){
      for(const id of ['west','east'])if(!Afloramentos.read(read(),id).ready)stone(id);
    }
  }
  function buy(){
    const t=v().tools;
    if(!t.order&&day>=11&&read().gold>=355&&t.water===0){
      menu('Ferraria · ferramentas');act('Regador · Cobre · 220 ouro','water1');close();
    }

    if(day<32)return;
    const afford=n=>read().gold>=n+325;
    function tool(k,level,title,price){
      if(v().tools.order||t[k]!==level-1||!afford(price))return;
      menu('Ferraria · ferramentas');act(title+' · '+['','Cobre','Ferro','Aço','Cristal'][level]+' · '+price+' ouro',k+level);close();
    }
    if(day>112){
      tool('hoe',2,'Enxada',540);
      tool('hoe',3,'Enxada',1260);
      tool('hoe',4,'Enxada',2860);
      tool('axe',4,'Machado',2860);
    }
    tool('water',2,'Regador',540);
    function upgrade(k,n){
      const q=ProjetosRurais.quote(read(),k,n);
      if(q&&!q.disabled&&afford(q.cost)){
        projects();act(q.name+' · '+q.cost+' ouro',k+n);close();
      }
    }
    upgrade('coop',2);
    tool('axe',1,'Machado',220);
    if(!homes().includes('greenhouse')){
      if(afford(2800)&&bag('item_material_wood')>=60&&!v().construction){
        go('Construções');act('Construir · Estufa','glass1');
      }
    }else{
      tool('water',3,'Regador',1260);
      tool('hoe',1,'Enxada',220);
      tool('axe',2,'Machado',540);
      upgrade('coop',3);upgrade('barn',2);upgrade('barn',3);
      if(v().buildingLevels.barn>=3)upgrade('greenhouse',2);
      if(day>=81)tool('axe',3,'Machado',1260);
      if(day>=84)tool('water',4,'Regador',2860);
      if(day>=95)upgrade('greenhouse',3);
    }
    for(const [id,name,flag] of [['coop','Galinheiro','autoCoop'],['barn','Celeiro','auto']]){
      if(v().buildingLevels[id]<3)continue;
      projects();
      if(!v().hay[flag])act(name+' · alimentação manual');
      const stocked=herd().filter(key=>Aldeia.shelterFor(key)===id&&v().herd[key].stock>0);
      if(act('Recolher tudo · '+name,null,true)){
        r[id+'Batch']=stocked.filter(key=>!v().herd[key].stock).length;
      }
      close();
    }

  }
  function finish(after){
    r.wood=after.bag.item_material_wood||0;r.stone=after.bag.item_material_stone||0;
    r.left=after.bag.item_animal_feed||0;r.levels=after.village.buildingLevels;r.tools=after.village.tools;
    if(herd().some(id=>after.village.herd[id].lastMeal!==day))throw Error('Trato incompleto '+day);
  }
  return {start:startWork,buy,finish,supply(){
    if(v().hay.autoCoop||v().hay.auto){
      while(bag('item_animal_feed')<ReservaFeno.needs(v())){
        act('Fardo · 50 rações','feed');r.bought=(r.bought||0)+50;
      }
    }
  },auto(k){return k==='chicken'?v().hay.autoCoop:v().hay.auto;},
  shop(){if(day>112)return [113,141,169,197,206,214].includes(day);return day>=32&&day<=53&&read().gold>=420&&bag('item_seed_brigandini_grape')<8&&day%3===0;},
  seeds(list){if(day===113)return [['crystal_berry',14]];if(day===141)return [['brigandini_grape',14]];if(day===169)return [['brigandini_grape',1]];if(day===197)return [['ember_berry',14],['winter_leek',10]];if(day===57)return [['brigandini_grape',18],...list];},
  install(){
    installNetwork();
    const count=v().plots.length;
    const demand=v().plots.filter(p=>!p.watered).length+
      v().irrigation.pieces.filter(q=>q.area==='greenhouse').reduce((n,q)=>n+(q.kind==='arcane'?24:8)-q.stock,0);
    if(count>14&&v().water<Math.min(demand,GestaoFazenda.capacity(v()))){
      go('Pesca');act('Encher o regador');r.refills=(r.refills||0)+1;
    }
  },
  visit(p){
    if(p.zone==='greenhouse'){
      if(!v().inGreenhouse)throw Error('Fora da estufa '+p.slot);
      if(!p.tilled&&p.slot%4===0&&v().tools.hoe)furrow(p);
      if([5,13,29].includes(p.slot)&&v().water>=1){
        const socket=()=>v().irrigation.pieces.find(q=>q.area==='greenhouse'&&q.room===v().glassRoom);
        const east=v().glassRoom===2;
        if((socket()||read().gold>=(east?3700:1200))&&socket()?.stock!==(east?24:8)){
          const beforeWater=v().water;position(736,528);
          if(!socket())act(east?'Aspersor arcano · 3360 ouro':'Aspersor de ferro · 850 ouro',east?'arcane':'iron'+v().glassRoom);
          if(!socket()||!buyFirst('Abastecer · Aspersor'))throw Error('Aspersor '+labels());
          r.transferred=(r.transferred||0)+beforeWater-v().water;
          close();go('Canteiros');
          if(v().plots[v().index].slot!==p.slot)throw Error('Volta ao canteiro '+p.slot);
        }
      }
      r.glassBag=read().bag;
    }
  },
  crop(p){
    if(p.zone!=='greenhouse')return;
    r.glassUnits??={};
    for(const [id,n] of Object.entries(read().bag)){
      if(!id.startsWith('item_crop_')||n===(r.glassBag[id]||0))continue;
      const amount=n-(r.glassBag[id]||0);
      r.glassUnits[id]=(r.glassUnits[id]||0)+amount;
      const wing=(r.wings??={})[v().glassRoom]??={};wing[id]=(wing[id]||0)+amount;
    }
  },
  extra(){
    r.occupied=v().plots.filter(q=>q.zone==='greenhouse'&&q.seed).length;r.lastWater=v().water;delete r.glassBag;
    for(let i=0;day>=43&&v().index&&i<14;i++){
      push('Próximo canteiro');
      let steps=0;while(el('shade').hidden&&steps++<180)frame();
      if(steps>180)throw Error('Retorno dos canteiros');
      r.route.push(['Voltar ao primeiro',steps]);
    }
  }};
}
async function run({evaluate,assert,errors,fs,path,out,play}){
  const second=process.env.PROTO_SEGUNDO_ANO==='1',offset=second?112:0;
  if(second&&process.env.PROTO_PAUSA_VIGOR==='1'){
    await evaluate('('+require('./ano-pasto.cjs').observe+')()');
    const r=await evaluate('('+play+')(113,false,null,false,'+invest+',true)');
    console.log(r.day,r.ripe,r.harvest,r.end,r.min,r.hour,r.route.filter(([n])=>n.startsWith('Pausa')),r.issues);
    assert.equal(r.start,7474);assert.equal(r.harvest,r.ripe);assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(out,'ano-ajustado-pausa.json'),JSON.stringify(r,null,2)+'\n');return;
  }
  if(second&&process.env.PROTO_CONFERIR_VIRADA==='1'){
    const recorded=JSON.parse(fs.readFileSync(path.join(out,'ano-ajustado.json'),'utf8')).rows;
    await evaluate('('+require('./ano-pasto.cjs').observe+')()');
    for(let day=113;day<=115;day++){
      const actual=await evaluate('('+play+')('+day+',false,null,false,'+invest+')');
      const prior=recorded[day-113];
      for(const key of ['start','end','harvest','water','irrigated','wetHarvest','min','wings','sales','field']){
        assert.deepEqual(actual[key],prior[key],key+' D'+day);
      }
      console.log(day,actual.end,actual.water,actual.wetHarvest,actual.min);
    }
    assert.deepEqual(errors,[]);return;
  }
  const file=path.join(out,second?'ano-ajustado.json':'ano-obras.json');
  const rows=process.env.PROTO_RETOMAR_OBRAS==='1'?JSON.parse(fs.readFileSync(file,'utf8')).rows:[];
  if(rows.length||second){
    const saved=await evaluate("JSON.parse(localStorage.getItem('cindars-hope.web.v1.campanha'))");
    assert.equal(saved.day,offset+rows.length+1);assert.equal(saved.gold,rows.at(-1)?.end??7474);
  }
  await evaluate('('+require('./ano-pasto.cjs').observe+')()');
  for(let d=offset+rows.length+1;d<=offset+112;d++){
    const x=await evaluate('('+play+')('+d+',false,null,false,'+invest+')');
    assert.equal(x.start,rows.at(-1)?.end??(second?7474:100));
    const save=await evaluate("localStorage.getItem('cindars-hope.web.v1.campanha')");
    assert.equal(JSON.parse(save).day,d+1);assert.deepEqual(errors,[]);
    rows.push(x);
    fs.mkdirSync(path.resolve(out,'../../.tmp'),{recursive:true});
    if(second&&[114,116,119,122].includes(d))fs.writeFileSync(path.resolve(out,'../../.tmp/ferramenta-'+d+'.json'),save);
    if(second&&[168,205].includes(d))fs.writeFileSync(path.resolve(out,'../../.tmp/antes-mercado-'+(d+1)+'.json'),save);
    fs.writeFileSync(path.resolve(out,second?'../../.tmp/ano-ajustado-save.json':'../../.tmp/ano-obras-save.json'),save);
    fs.writeFileSync(file,JSON.stringify({frameMs:400,rows},null,2)+'\n');
    if(d%7===0||x.issues.length||Object.keys(x.cost).some(k=>!['maintenance','feed'].includes(k)))console.log(d,x.end,x.hour,x.min,x.wood,x.stone,x.cost,x.issues);
  }
  if(second)console.table(require('./balanco-segundo-ano.cjs')(rows,JSON.parse(fs.readFileSync(path.join(out,'ano-obras.json'),'utf8')).rows.at(-1),true,162).seasons);
  else console.table(require('./balanco-obras.cjs')(rows));
}
module.exports={invest,run};
