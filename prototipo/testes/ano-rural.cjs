'use strict';
// Perfil descartável do runner. O relógio de teste entrega frames de 400 ms.
// O jogo calcula os passos e colisões, a hora e o vigor. Só a interface executa ações.
function driver(){
  let now=0,serial=0;
  const frames=new Map(),intervals=new Map();
  performance.now=()=>now;
  window.requestAnimationFrame=fn=>{frames.set(++serial,fn);return serial;};
  window.cancelAnimationFrame=id=>frames.delete(id);
  window.setInterval=(fn,ms)=>{intervals.set(++serial,{fn,ms,at:now+ms});return serial;};
  window.clearInterval=id=>intervals.delete(id);
  const frame=()=>{
    now+=400;
    for(const timer of intervals.values())if(timer.at<=now){timer.at=now+timer.ms;timer.fn();}
    const batch=[...frames.values()];frames.clear();
    for(const cb of batch)cb(now);
  };
  const el=id=>document.getElementById(id);
  const text=()=>document.body.innerText;
  const button=name=>[...el('panelBody').querySelectorAll('button')].find(b=>b.firstChild?.textContent.trim()===name&&b.getClientRects().length);
  function push(name,optional=false){
    const b=button(name);
    if(!b||b.disabled){if(optional)return false;throw Error(name+' indisponível · '+text().slice(-450));}
    b.click();return true;
  }
  function walk(name,limit=180,retries=0){
    if(!el('shade').hidden)el('close').click();
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'m',code:'KeyM',bubbles:true}));
    push(name);
    let i=0;
    while(el('shade').hidden&&i<limit){frame();i++;}
    if(el('shade').hidden&&retries>0)return i+walk(name,limit,retries-1);
    if(i<1||el('shade').hidden)throw Error('Trajeto '+name+' · '+text().slice(-360));
    return i;
  }
  function ship(){
    const sel=el('manifest-item');
    const choices=[...sel.options].filter(o=>/^(Madeira|Ovo|Trigo|Fibra) · |^Ovo \(/.test(o.textContent)).map(o=>o.value);
    for(const value of choices){
      const next=el('manifest-item');next.value=value;next.dispatchEvent(new Event('change',{bubbles:true}));
      push('Tudo');push('Confirmar envio');
    }
  }
  function run(d){
    const start=+el('gold').textContent,route=[];
    const go=n=>route.push([n,walk(n)]);
    if(d===1&&start!==100)throw Error('Abertura inesperada');
    if(d<=9||d%7===0){
      go('Bosque');
      for(let i=0;i<10;i++)push('Cortar lenha');
    }
    if(d===4){go('Construções');push('Construir · Galinheiro');}
    if(d>=6){
      go('Criação de animais');
      if([6,9,12,15].includes(d))push('Adotar · Galinha');
      const n=Math.min(4,Math.floor((d-6)/3)+1);
      const available=()=>Number(text().match(/anima(?:l|is) · (\d+) raç/)?.[1]||0);
      if(available()<n)push('Comprar ração');
      for(let i=1;i<=n;i++){
        push('Alimentar · Galinha '+i);
        push('Galinha '+i+' · recolher Ovo',true);
      }
      if((text().match(/Já alimentado hoje/g)||[]).length!==n)throw Error('Trato incompleto');
    }
    if(d<=9||d%4===0||d%7===0){go('Caixa de remessas');ship();}
    go('Descanso');
    const energy=+el('meter-energy').children[1].textContent;
    const before=+el('gold').textContent,day=el('date').textContent,hour=el('time').textContent;
    if(day!=='Dia '+((d-1)%28+1)+' de '+['Semeio','Brasa','Véu','Gelo'][Math.floor((d-1)/28)])throw Error(day);
    push('Dormir até amanhã');
    return {day,hour,energy,start,before,end:+el('gold').textContent,route};
  }
  // V20 usa só o save produzido pelo jogo como leitura de inventário e de resultados.
  function farmYear(d){
    const read=()=>JSON.parse(localStorage.getItem('cindars-hope.web.v1.campanha'));
    const day=el('date').textContent,start=+el('gold').textContent,route=[],harvest=[],plants=[],sent={},revenue={},initial=read();
    const go=n=>route.push([n,walk(n)]);
    const season=Math.floor((d-1)/28),local=(d-1)%28+1;
    if(day!=='Dia '+local+' de '+['Semeio','Brasa','Véu','Gelo'][season]||initial.day!==d)throw Error(day);
    if(local<=23){
      go('Bosque');
      if(d<12)for(let i=0;i<2;i++)push('Cortar lenha',true);
      for(let i=0;i<10;i++)if(!push('Recolher fibras',true))break;
    }
    if(!initial.village.homesBuilt.includes('coop')&&!initial.village.construction&&start>=250&&read().bag.item_material_wood>=12){
      go('Construções');push('Construir · Galinheiro');
    }
    let eggs=0;
    if(initial.village.homesBuilt.includes('coop')){
      go('Criação de animais');
      if(!Object.keys(initial.village.herd).length&&start>150)push('Adotar · Galinha',true);
      if(Object.keys(read().village.herd).length){
        if(!read().bag.item_animal_feed)push('Comprar ração');
        push('Alimentar · Galinha 1');
        const stock=Object.values(read().village.herd)[0].stock;
        if(push('Galinha 1 · recolher Ovo',true))eggs+=stock;
      }
    }
    const count=4;
    if(read().village.water<count){go('Pesca');push('Encher o regador');}
    go('Canteiros');
    const first=read().village.index;
    for(let i=0;i<count;i++){
      if(i){
        push('Próximo canteiro');
        let t=0;while(el('shade').hidden&&t++<180)frame();
        if(t>180)throw Error('Trajeto entre canteiros');
        route.push(['Próximo canteiro',t]);
      }
      const s=read(),v=s.village,p=v.plots[v.index];
      if(v.index!==(first+i)%v.plots.length)throw Error('Canteiro inesperado '+v.index);
      push('Remover planta dormente',true);
      if(p.seed&&p.age>=Aldeia.cropDays(p.seed)){
        const cmd=[...el('panelBody').querySelectorAll('button')].find(b=>b.firstChild?.textContent.startsWith('Colher '));
        if(cmd&&!cmd.disabled){
          const label=cmd.firstChild.textContent;
          cmd.click();harvest.push(label);
        }
      }
      push('Preparar a terra',true);
      const bag=read().bag;
      const seeds=Object.keys(bag).filter(k=>k.startsWith('item_seed_')&&bag[k]&&local+Aldeia.cropDays(k)+(season===3?1:0)<=28);
      const rank=k=>/snow_radish|winter_leek|ember_berry/.test(k)?0:/brigandini_grape|sunpepper|crystal_berry/.test(k)?1:2;
      for(const seed of seeds.sort((a,b)=>rank(a)-rank(b))){
        if(push('Plantar '+Aldeia.label(seed),true)){plants.push(seed);break;}
      }
      const planted=read().village.plots[v.index];
      if(planted.seed&&!planted.watered&&planted.age<Aldeia.cropDays(planted.seed))push('Regar');
    }
    go('Caixa de remessas');
    for(const item of [...(el('manifest-item')?.options||[])].map(o=>o.value).filter(k=>/^(item_crop_|item_animal_(chicken_)?egg|item_material_fiber)/.test(k))){
      const sel=el('manifest-item'),prior=read();sent[item]=prior.bag[item];
      sel.value=item;sel.dispatchEvent(new Event('change',{bubbles:true}));
      push('Tudo');push('Confirmar envio');
      const posted=read();
      if(posted.bag[item])throw Error('Remessa pendente de '+item);
      revenue[item]=Aldeia.pendingShipment(posted)-Aldeia.pendingShipment(prior);
    }
    go('Descanso');
    const energy=+el('meter-energy').children[1].textContent,before=+el('gold').textContent,hour=el('time').textContent;
    const forecast=Aldeia.pendingShipment(read());
    push('Dormir até amanhã');
    const next=read(),end=+el('gold').textContent;
    if(next.day!==d+1||next.gold!==end||before+forecast!==end)throw Error('Fechamento D'+d+' '+[next.day,before,forecast,end,next.gold]);
    return {day,hour,start,before,forecast,end,energy,harvest,plants,eggs,sent,revenue,route,weather:initial.village.weather,buildings:next.village.homesBuilt,animals:Object.keys(next.village.herd).length,
      nyx:next.village.nyx?.last?.day===d?next.village.nyx.last:undefined};
  }
  window.yearTest={frame,run,farmYear,walk,push,button,el};
}
module.exports=async({c,capture,viewport,load,click,label,evaluate,assert,errors,fs,path,out})=>{
  await viewport(832,540);
  await c('Page.addScriptToEvaluateOnNewDocument',{source:'('+driver+')()'});
  await load();
  if(process.env.PROTO_MEDIR_FEIRA){
    const baseline=process.env.PROTO_MEDIR_FEIRA==='antes';
    // O controle usa uma cópia do mesmo index com o mundo.js anterior.
    const file=process.env.PROTO_FEIRA_GELO==='1'?'antes-mercado-206.json':process.env.PROTO_FEIRA_SEMEIO==='1'?'ano-obras-save.json':'antes-mercado-169.json';
    const raw=fs.readFileSync(path.resolve(out,'../../.tmp',file),'utf8');
    const open=async()=>{
      if(!baseline)return load();
      const url=require('node:url').pathToFileURL(path.resolve(out,'../../.tmp/feira-antes.html')).href;
      await c('Page.navigate',{url});
      for(let i=0;i<160;i++){
        if(await evaluate("document.readyState==='complete'&&location.href==="+JSON.stringify(url)+"&&!!globalThis.Mundo"))return;
        await new Promise(resolve=>setTimeout(resolve,75));
      }
      throw Error('Abertura da cópia de comparação');
    };
    if(baseline)await open();
    await evaluate("localStorage.setItem('cindars-hope.web.v1.campanha',"+JSON.stringify(raw)+")");
    await open();await click('#start');await evaluate('yearTest.frame()');
    return require('./feira-veu.cjs')({play:require('./ano-intensivo.cjs').play,invest:require('./ano-obras.cjs').invest,evaluate,fs,path,out,capture,assert,errors,baseline});
  }
  if(process.env.PROTO_VALE_FERRAMENTAS==='1')return require('./ensaio-vale.cjs')({evaluate,load,click,assert,errors,fs,path,out,capture});
  if(process.env.PROTO_INVESTIR==='1'&&(process.env.PROTO_SEGUNDO_ANO==='1'||process.env.PROTO_RETOMAR_OBRAS==='1')){
    const second=process.env.PROTO_SEGUNDO_ANO==='1'&&process.env.PROTO_RETOMAR_OBRAS==='1';
    const raw=fs.readFileSync(path.resolve(out,second?'../../.tmp/ano-ajustado-save.json':'../../.tmp/ano-obras-save.json'),'utf8');
    await evaluate("localStorage.setItem('cindars-hope.web.v1.campanha',"+JSON.stringify(raw)+")");
    await load();await click('#start');
  }else if(process.env.PROTO_PASTO==='1'&&process.env.PROTO_RETOMAR_PASTO==='1'){
    const raw=fs.readFileSync(path.resolve(out,process.env.PROTO_AUTONOMA==='1'?'../../.tmp/ano-autonoma-save.json':'../../.tmp/ano-pasto-save.json'),'utf8');
    await evaluate("localStorage.setItem('cindars-hope.web.v1.campanha',"+JSON.stringify(raw)+")");
    await load();await click('#start');
  }else if(process.env.PROTO_INTENSIVO==='1'&&process.env.PROTO_RETOMAR_PLANTIO==='1'){
    const raw=fs.readFileSync(path.resolve(out,'../../.tmp/ano-plantio.json'),'utf8');
    await evaluate("localStorage.setItem('cindars-hope.web.v1.campanha',"+JSON.stringify(raw)+")");
    await load();await click('#start');
  }else{
    await click('#start');await label('Continuar');await label('Pular introdução');await click('#dismiss');
  }
  await evaluate('yearTest.frame()');
  if(process.env.PROTO_VER_OBRAS==='1'){
    const view=await evaluate(`(()=>{
      const {el,push}=yearTest;
      document.dispatchEvent(new KeyboardEvent('keydown',{key:'m',bubbles:true}));
      el('panelBody').querySelector('details summary').click();
      push('Projetos · ampliações e Vale Sul');
      const auto=yearTest.button('Galinheiro · alimentação automática');
      auto.scrollIntoView({block:'center'});
      return el('panelBody').innerText;
    })()`);
    assert.match(view,/4 rações\/dia/);assert.match(view,/14 rações\/dia/);
    assert.deepEqual(errors,[]);await capture('ano-obras-automacao');return;
  }
  if(process.env.PROTO_VER_TRATO==='1'){
    const view=await evaluate(`(()=>{
      yearTest.walk('Caixa de remessas',260,2);
      const s=JSON.parse(localStorage.getItem('cindars-hope.web.v1.campanha'));
      return {cash:s.gold,fee:ReservaFeno.upkeep(s.village),lines:[...document.querySelectorAll('.manifest-receipt dd')].map(n=>n.innerText)};
    })()`);
    assert.equal(view.fee,process.env.PROTO_SEGUNDO_ANO==='1'?162:60);
    assert.ok(view.lines.at(-2).startsWith('−'+view.fee));
    assert.equal(Number(view.lines.at(-1).replace(/\D/g,'')),view.cash-view.fee);
    assert.deepEqual(errors,[]);
    await evaluate("document.querySelector('.manifest-receipt').scrollIntoView({block:'center'})");
    await capture(process.env.PROTO_SEGUNDO_ANO==='1'?'manutencao-avancada':'manutencao-abrigos');
    console.log('Previsão de manutenção conferida',view);
    return;
  }
  if(process.env.PROTO_INVESTIR==='1'||process.env.PROTO_INTENSIVO==='1'||process.env.PROTO_PASTO==='1')return require('./ano-intensivo.cjs')({evaluate,assert,errors,fs,path,out});
  const rows=[],v20=process.env.PROTO_ANO_V20==='1',days=v20?Number(process.env.PROTO_DIAS_V20||112):112;
  for(let day=1;day<=days;day++){
    const row=await evaluate('yearTest.'+(v20?'farmYear':'run')+'('+day+')');
    assert.equal(row.start,rows.at(-1)?.end??100);
    rows.push(row);if(day<=15||day%7===0)console.log(day,row.day,row.hour,row.end);
  }
  if(days===112)assert.equal(await evaluate('document.getElementById("date").textContent'),'Dia 1 de Semeio');
  assert.deepEqual(errors,[]);
  if(v20&&days<112){console.log(rows.at(-1));return;}
  fs.writeFileSync(path.join(out,v20?'ano-rural-v20.json':'ano-rural-navegador.json'),JSON.stringify({frameMs:400,rows},null,2)+'\n');
  if(v20){
    for(let d=0;d<112;d+=28){
      const season=rows.slice(d,d+28);
      const sold=season.flatMap(r=>Object.keys(r.sent)).filter(id=>id.startsWith('item_crop_'));
      console.log(season[0].day,'ouro',season.at(-1).end,'vigor mínimo',Math.min(...season.map(r=>r.energy)),'colheitas',season.flatMap(r=>r.harvest).length,'ovos',season.reduce((t,r)=>t+r.eggs,0),'vendidos',[...new Set(sold)]);
      assert.ok(sold.length,'Sem venda de cultivo na estação');
      if(d===84)assert.ok(sold.some(id=>/snow_radish|winter_leek|ember_berry/.test(id)),'Sem nova cultura de Gelo vendida');
    }
  }
};
