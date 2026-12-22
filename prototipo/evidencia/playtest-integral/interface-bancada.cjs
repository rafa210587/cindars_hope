/* Smoke por DevTools Pipe. Usa somente Node e um Chrome/Edge instalado. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const exe=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(fs.existsSync);
if(!exe)throw Error('Defina CHROME_PATH para um navegador Chromium.');
const base=path.resolve('prototipo'),out=path.join(base,'evidencia','playtest-integral','cenarios');
fs.mkdirSync(out,{recursive:true});
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'cindar-playtest-'));
const proc=spawn(exe,['--headless',...(process.env.PROTO_PEIXARIA==='1'||process.env.PROTO_VISIBILIDADE_RUAS==='1'||process.env.PROTO_EDITAR_FAZENDA==='1'?['--allow-file-access-from-files']:[]),'--disable-gpu','--disable-background-networking','--disable-extensions','--no-first-run','--disable-sync','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe','pipe','pipe']});
const waiting=new Map(),errors=[];let counter=0,buf=Buffer.alloc(0),session,stderr='';
proc.stderr.on('data',d=>stderr=(stderr+d).slice(-3000));
proc.on('exit',()=>{for(const f of waiting.values()){clearTimeout(f.timer);f.reject(Error('Navegador encerrou. '+stderr));}waiting.clear();});
proc.stdio[4].on('data',d=>{
  buf=Buffer.concat([buf,d]);let end;
  while((end=buf.indexOf(0))>=0){const msg=JSON.parse(buf.subarray(0,end));buf=buf.subarray(end+1);
    if(msg.id){const cb=waiting.get(msg.id);if(cb){waiting.delete(msg.id);clearTimeout(cb.timer);if(msg.error)cb.reject(Error(msg.error.message));else cb.resolve(msg.result);}}
    if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails.exception?.description||msg.params.exceptionDetails.text);
    if(msg.method==='Log.entryAdded'&&msg.params.entry.level==='error')errors.push(msg.params.entry.text);
  }
});
function c(method,params={},sid=session){const id=++counter;return new Promise((resolve,reject)=>{
  waiting.set(id,{resolve,reject,timer:setTimeout(()=>{waiting.delete(id);reject(Error('Timeout '+method+' '+stderr));},10000)});
  proc.stdio[3].write(JSON.stringify({id,method,params,sessionId:sid})+'\0');
});}
async function evaluate(expression){const r=await c('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
const sleep=ms=>new Promise(res=>setTimeout(res,ms));
async function until(expr,maxChecks=160){for(let i=0;i<maxChecks;i++){if(await evaluate(expr))return;await sleep(75);}throw Error('Condição ausente · '+expr+' · '+await evaluate('document.body.innerText.slice(-400)')+' · '+errors.join('\n'));}
const click=id=>evaluate('document.querySelector('+JSON.stringify(id)+').click()');
const label=async name=>{const found=await evaluate('(()=>{const b=[...document.querySelectorAll("#panelBody button")].find(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(name)+');if(!b)return false;b.click();return true})()');if(!found)throw Error('Botão ausente · '+name+' · '+await evaluate('document.querySelector("#panelBody").innerText.slice(0,800)'));};
const viewport=(w,h)=>c('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
async function capture(name){await sleep(220);const shot=await c('Page.captureScreenshot',{format:'webp',quality:82});fs.writeFileSync(path.join(out,name+'.webp'),Buffer.from(shot.data,'base64'));}
async function frameIntervals(scene){
  const values=await evaluate(`new Promise(resolve=>{
    const times=[];let previous;
    function sample(t){if(previous!=null)times.push(t-previous);previous=t;
      if(times.length<90)requestAnimationFrame(sample);else resolve(times.sort((a,b)=>a-b));}
    requestAnimationFrame(sample);
  })`);
  console.log(scene+' · 90 intervalos RAF · mediana '+values[45].toFixed(1)+' ms · p95 '+values[85].toFixed(1)+' ms');
}
async function record(name,actions,frames=16,clip){
  // CDP captura o compositor do navegador inclusive para sprites file://.
  function chunk(tag,data){const header=Buffer.alloc(8);header.write(tag);header.writeUInt32LE(data.length,4);
    return Buffer.concat([header,data,Buffer.alloc(data.length%2)]);}
  const {x=0,y=0,width,height}=clip||await evaluate('({width:innerWidth,height:innerHeight})'),scale=Math.min(1,800/width);
  const w=Math.round(width*scale),h=Math.round(height*scale),ext=Buffer.alloc(10);ext[0]=2;ext.writeUIntLE(w-1,4,3);ext.writeUIntLE(h-1,7,3);
  const parts=[Buffer.from('WEBP'),chunk('VP8X',ext),chunk('ANIM',Buffer.alloc(6))];
  let finished=false,actionError;
  const run=actions().catch(error=>{actionError=error;}).finally(()=>{finished=true;});
  let previous=0,previousTime;
  for(let i=0;i<frames && (Number.isFinite(frames)||!finished);i++){
    const shot=await c('Page.captureScreenshot',{format:'webp',quality:70,clip:{x,y,width,height,scale}});
    const riff=Buffer.from(shot.data,'base64'),image=[];for(let p=12;p<riff.length;){
      const size=riff.readUInt32LE(p+4),next=p+8+size+(size%2);if(['VP8 ','VP8L','ALPH'].includes(riff.toString('ascii',p,p+4)))image.push(riff.subarray(p,next));p=next;
    }
    const now=performance.now();
    if(previous)previous.writeUIntLE(Math.max(1,Math.round(now-previousTime)),20,3);
    const head=Buffer.alloc(16);head.writeUIntLE(w-1,6,3);head.writeUIntLE(h-1,9,3);head.writeUIntLE(100,12,3);head[15]=2;
    previous=chunk('ANMF',Buffer.concat([head,...image]));previousTime=now;
    parts.push(previous);await sleep(40);
  }
  await run;if(actionError)throw actionError;
  fs.writeFileSync(path.join(out,name+'.webp'),chunk('RIFF',Buffer.concat(parts)));
}
async function press(key,code){for(const type of ['keyDown','keyUp'])await c('Input.dispatchKeyEvent',{type,key,code,windowsVirtualKeyCode:({Enter:13,Tab:9,Escape:27})[key],text:type==='keyDown'&&key==='Enter'?'\r':undefined});}
const stored=(mode='campanha')=>evaluate('JSON.parse(localStorage.getItem("cindars-hope.web.v1.'+mode+'"))');
async function preview(name){await click('#jump');await label(name);}
async function verifyFountain(){
  // Começa junto à praça em uma cópia isolada; a aproximação e a volta usam o teclado real.
  const cx=634/1250,cy=359/833;
  await evaluate(`(()=>{const s=Estado.novo();s.scene='town';s.x=${cx};s.y=${cy+.061};s.intro=-1;s.tutorial=false;Estado.salvar(s,'teste');})()`);
  await click('#secondary');await label('Retomar a última cópia de teste');await sleep(350);
  async function walk(key,ms){
    const code='Key'+key.toUpperCase();
    await c('Input.dispatchKeyEvent',{type:'keyDown',key,code});await sleep(ms);
    await c('Input.dispatchKeyEvent',{type:'keyUp',key,code});
  }
  async function savePosition(){
    await click('#settings');await label('Salvar agora');await press('Escape','Escape');return stored('teste');
  }
  await walk('w',450);
  const stopped=await savePosition();
  assert.ok(stopped.y*1024>=cy*1024+39&&stopped.y*1024<cy*1024+45,'contato com a borda da fonte da praça');
  await record('volta-na-fonte',async()=>{
    const scale=await evaluate('AvenidasCidade.scale');
    await sleep(160);await walk('d',420*scale);await walk('w',640*scale);await walk('a',410*scale);
  },30);
  const behind=await savePosition();
  assert.ok(behind.y<cy-.028&&Math.abs(behind.x-cx)<.032,'o jogador contorna a fonte e chega por trás');
  await click('#brand');
  await evaluate(`(()=>{const s=Estado.carregar('teste');s.x=EnderecosCidade.byId.Inn.x;s.y=EnderecosCidade.byId.Inn.y;s.hour=12;Estado.salvar(s,'teste');})()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('document.querySelector("#near").textContent.startsWith("Abrir")');
  await press('e','KeyE');assert.equal((await stored('teste')).village.door,'House_Inn');
  await press('e','KeyE');assert.equal((await stored('teste')).scene,'town');
  await until('JSON.parse(localStorage.getItem("cindars-hope.web.v1.teste")).scene==="interior"');
  await walk('s',720);await press('e','KeyE');
  await until('JSON.parse(localStorage.getItem("cindars-hope.web.v1.teste")).scene==="town"');
  const inn=await evaluate('EnderecosCidade.byId.Inn');const returned=await stored('teste');assert.ok(Math.hypot(returned.x-inn.x,returned.y-inn.y)<.015);
  await click('#brand');
}
async function load(){await c('Page.navigate',{url:process.env.PROTO_LOCAL_HTTP==='1'?'http://127.0.0.1:8785/':pathToFileURL(path.join(base,'index.html')).href});await until('document.readyState==="complete" && !!globalThis.Mundo');}
async function verifyTownPieces(){
  const folder='cidade-componentes';fs.mkdirSync(path.join(out,folder),{recursive:true});
  await viewport(412,780);
  await evaluate(`(()=>{const s=Estado.novo();s.scene='town';s.x=642/1250;s.y=559/833;s.day=2;s.hour=10;s.intro=-1;s.tutorial=false;Aldeia.init(s);Estado.salvar(s,'teste');})()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('document.querySelector("#shade").hidden');await sleep(350);await capture(folder+'/rua-preservada');
  await press('m','KeyM');await until('document.querySelector(".city-inspector select")?.options.length>200');
  const roof=await evaluate(`(()=>{const map=document.querySelector('canvas.map-view');map.scrollIntoView({block:'center'});
    const b=map.getBoundingClientRect();return {x:b.left+375*b.width/1250,y:b.top+115*b.height/833};
  })()`);
  for(const type of ['mousePressed','mouseReleased'])await c('Input.dispatchMouseEvent',{type,...roof,button:'left',clickCount:1});
  await until('document.querySelector(".city-inspector").open&&document.querySelector(".city-inspector select").value==="predio-templo"');
  await evaluate(`(()=>{const details=document.querySelector('.city-inspector'),sel=details.querySelector('select');
    const tog=details.querySelector('input[type=checkbox]');if(!sel.value)throw Error('Templo ausente');tog.click();if(tog.checked)throw Error('Continuou visível');tog.click();
  })()`);
  await viewport(1250,833);
  await evaluate(`(()=>{const canvas=document.createElement('canvas');canvas.id='map-test';canvas.width=1250;canvas.height=833;
    canvas.style.cssText='position:fixed;inset:0;z-index:999999;width:1250px;height:833px';document.body.append(canvas);
    const s=Estado.carregar('teste');window.drawMapProof=hidden=>Mundo.townMap(canvas,s,new Set(hidden));
    const draw=CanvasRenderingContext2D.prototype.drawImage;window.wholeTown=0;
    CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
      if(this.canvas===canvas&&image.src?.endsWith('/referencias/cidade.webp')&&
        (args.length===2||args.length===4||args[2]===image.naturalWidth&&args[3]===image.naturalHeight))window.wholeTown++;
      return draw.call(this,image,...args);
    };
    drawMapProof([]);
  })()`);
  await sleep(300);await evaluate('drawMapProof([])');await capture(folder+'/cidade-inteira');
  await evaluate("drawMapProof(['predio-templo'])");await capture(folder+'/sem-templo');
  await evaluate("drawMapProof(CidadeComponentes.catalogo.filter(c=>c.id!=='predio-templo'&&c.pai!=='predio-templo').map(c=>c.id).concat(CidadeComponentes.setores.map(c=>c.id),'passarela-da-peixaria'))");
  await capture(folder+'/templo-isolado');
  assert.equal(await evaluate('wholeTown'),0);
  assert.deepEqual(errors,[]);console.log('PASS · mapa integral, inspeção independente, templo oculto/isolado e nenhum desenho de fundo integral');
}
async function verifyAvenues(){
  await viewport(412,780);fs.mkdirSync(path.join(out,'ruas'),{recursive:true});
  for(const [id,x,y] of [['sul',642,559],['norte',630,191],['feira',318,399],['ponte',316,576]]){
    await evaluate(`(()=>{const s=Estado.novo();s.scene='town';s.x=${x}/1250;s.y=${y}/833;s.day=2;s.hour=10;s.intro=-1;s.tutorial=false;Aldeia.init(s);Estado.salvar(s,'teste');})()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('document.querySelector("#shade").hidden');await sleep(350);
    await capture('ruas/'+id+'-agora');
    await load();
  }
  // Cena controlada de escala: dois moradores usam as faixas externas e o jogador cruza pelo centro.
  await evaluate(`(()=>{
    const s=Estado.novo();s.scene='town';s.x=642/1250;s.y=572/833;s.intro=-1;s.tutorial=false;Aldeia.init(s);Estado.salvar(s,'teste');
    const town=HabitantesAnimados.town,factory=CorposMundo.criar;
    HabitantesAnimados.town=(s,t)=>town(s,t).filter(a=>!['npc_dagna','npc_tibbet'].includes(a.key)).concat(
      ['npc_dagna','npc_tibbet'].map((key,i)=>HabitantesAnimados.body(key,'npc',{
        x:(i?653:631)*1536/1250,y:545*1024/833,dx:0,dy:1,moving:false,distance:0
      },49,t)));
    window.provaFaixas=[];
    CorposMundo.criar=(...args)=>{const system=factory(...args),resolve=system.resolver;
      system.resolver=(proposed,player,...args)=>{
        const result=resolve(proposed,player,...args);
        const sides=result.filter(a=>['npc_dagna','npc_tibbet'].includes(a.key));
        window.provaFaixas.push({y:player.y*833/1024,livre:CorposMundo.passagem(player,player,result),sides:sides.map(a=>a.x*1250/1536)});
        if(window.pararNaLinha&&player.y*833/1024<=546){
          window.dispatchEvent(new KeyboardEvent('keyup',{key:'w'}));window.pararNaLinha=false;
        }
        return result;
      };return system;};
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');await until('provaFaixas.length>2');
  await evaluate('window.pararNaLinha=true');
  const key=type=>c('Input.dispatchKeyEvent',{type,key:'w',code:'KeyW'});
  await record('ruas/travessia-tres-faixas',async()=>{
    await key('keyDown');await until('!window.pararNaLinha');await key('keyUp');
    await capture('ruas/tres-lado-a-lado');await key('keyDown');
    try{await until('provaFaixas.at(-1).y<515');}finally{await key('keyUp');}
  },25);
  const samples=await evaluate('provaFaixas');
  assert.ok(samples.every(p=>p.livre));
  assert.ok(samples.some(p=>Math.abs(p.y-545)<4&&p.sides.some(x=>Math.abs(x-631)<1)&&p.sides.some(x=>Math.abs(x-653)<1)));
  await press('m','KeyM');await until('document.querySelector("#panelBody canvas.map-view")?.width===1250');
  assert.deepEqual(errors,[]);console.log('PASS · avenida sul e norte, feira e passarela em 412 px');
}
async function verifyStreetContact(){
  await viewport(412,780);fs.mkdirSync(path.join(out,'colisao'),{recursive:true});
  // Observa as posições realmente entregues ao mundo, mantendo o solver e os controles do jogo.
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    document.addEventListener('DOMContentLoaded',()=>{
      const factory=CorposMundo.criar;const trace=window.travessia=[];
      const draw=HabitantesAnimados.draw;
      HabitantesAnimados.draw=(ctx,actor,load)=>{
        if(actor.key==='npc_sylveth'){
          const b=ctx.canvas.getBoundingClientRect(),p=ctx.getTransform().transformPoint({x:actor.x,y:actor.y-18/AvenidasCidade.scale});
          window.alvoSylveth={x:b.left+p.x*b.width/ctx.canvas.width,y:b.top+p.y*b.height/ctx.canvas.height};
        }
        return draw(ctx,actor,load);
      };
      CorposMundo.criar=(...args)=>{const system=factory(...args),resolve=system.resolver;
        system.resolver=function(poses,player,...args){
          const actors=resolve(poses,player,...args);
          const host=actors.find(a=>a.key==='npc_sylveth');
          if(host)trace.push({x:player.x,y:player.y,hx:host.x,hy:host.y,livre:CorposMundo.passagem(player,player,actors)});
          return actors;
        };return system;};
    },{once:true});
  `});
  await load();
  await evaluate(`(()=>{const s=Estado.novo();s.scene='town';s.x=318/1250;s.y=403/833;s.hour=10;s.day=7;s.intro=-1;s.tutorial=false;Aldeia.init(s);Estado.salvar(s,'teste');})()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('travessia.length>3');
  await record('colisao/cruzamento-na-feira',async()=>{
    await c('Input.dispatchKeyEvent',{type:'keyDown',key:'w',code:'KeyW'});
    try{await until('travessia[0].y-travessia.at(-1).y>30');}finally{await c('Input.dispatchKeyEvent',{type:'keyUp',key:'w',code:'KeyW'});}
  },25);
  const trace=await evaluate('travessia');

  assert.ok(trace.every(p=>p.livre),'sobreposição de apoios na feira');
  assert.ok(trace[0].y-Math.min(...trace.map(p=>p.y))>27,'personagem alcança a altura do anfitrião');
  const shift=Math.max(...trace.map(p=>Math.hypot(p.hx-trace[0].hx,p.hy-trace[0].hy)));
  assert.ok(shift>3,'anfitrião cede espaço');
  await load();
  await evaluate(`(()=>{const s=Estado.carregar('teste');s.x=325/1250;s.y=447/833;Estado.salvar(s,'teste');})()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('window.alvoSylveth&&travessia.length>2');
  const target=await evaluate('alvoSylveth');
  await c('Input.dispatchMouseEvent',{type:'mousePressed',...target,button:'left',clickCount:1});
  await c('Input.dispatchMouseEvent',{type:'mouseReleased',...target,button:'left',clickCount:1});
  await until('document.querySelector("#shade").dataset.panel==="residents"&&!document.querySelector("#shade").hidden');
  assert.ok((await evaluate('document.querySelector("#panelBody").innerText')).includes('Sylveth'));
  const approach=await evaluate('travessia');
  assert.ok(approach.every(p=>p.livre),'contato durante aproximação por destino');
  assert.ok(Math.hypot(approach[0].x-approach.at(-1).x,approach[0].y-approach.at(-1).y)>28,'caminhou até distância de conversa');
  assert.deepEqual(errors,[]);console.log('PASS · cruzamento por teclado, anfitrião desvia e apoios separados em '+trace.length+' quadros');
}
async function verifyTownFestival(){
  await viewport(412,780);
  fs.mkdirSync(path.join(out,'cidade-animada'),{recursive:true});
  for(const day of [6,7]){
    await evaluate(`(()=>{const s=Estado.novo();s.scene='town';s.x=308/1250;s.y=399/833;s.hour=10;s.day=${day};s.intro=-1;s.tutorial=false;Aldeia.init(s);Estado.salvar(s,'teste');})()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('document.querySelector("#shade").hidden&&!document.querySelector("#near").hidden');
    await sleep(500);await capture('cidade-animada/'+(day===6?'festa-dia-comum':'festa-plantio'));
    const event=await evaluate(`Aldeia.eventoNaPraca(JSON.parse(localStorage.getItem('cindars-hope.web.v1.teste')))`);
    await press('m','KeyM');
    if(day===6){
      assert.equal(event,null);
      assert.ok(!(await evaluate('document.querySelector("#panelBody").innerText')).includes('Festa do Plantio'));
      await load();continue;
    }
    await label(event.name);await until('document.querySelector("#shade").dataset.panel==="festival"&&!document.querySelector("#shade").hidden');
    await capture('cidade-animada/festa-painel');
    await label('Receber o prato e o presente');
    await until('JSON.parse(localStorage.getItem("cindars-hope.web.v1.teste")).village.daily.festival');
    await load();await click('#secondary');await label('Retomar a última cópia de teste');
    await until('document.querySelector("#near").textContent==='+JSON.stringify(event.name));
    await click('#near');await until('document.querySelector("#shade").dataset.panel==="festival"');
    assert.ok(await evaluate('[...document.querySelectorAll("#panelBody button")].some(b=>b.classList.contains("blocked")&&b.textContent.includes("Receber o prato"))'));
    await press('Escape','Escape');await press('m','KeyM');await label('Missões');
    await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==="quests"');
    await evaluate('window.dispatchEvent(new Event("pagehide"))');
    const plaza=await stored('teste');
    assert.ok(Math.hypot((plaza.x-.533)*1536,(plaza.y-.552)*1024)<32);
    await press('Escape','Escape');await press('m','KeyM');await label(event.name);
    await record('cidade-animada/caminho-praca-feira',async()=>{
      await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==="festival"');
    },32);
    await evaluate('window.dispatchEvent(new Event("pagehide"))');
    const stand=await stored('teste');
    assert.ok(Math.hypot((stand.x-308/1250)*1536,(stand.y-399/833)*1024)<32);
  }
  assert.deepEqual(errors,[]);console.log('PASS · feira em dia comum e festivo, mapa, balcão, prêmio persistido e bloqueio de repetição');
}
async function verifyTownInteriors(){
  require(path.join(base,'mundo-dados.js'));
  const world=require(path.join(base,'mundo.js')),village=require(path.join(base,'aldeia.js'));
  fs.mkdirSync(path.join(out,'casas'),{recursive:true});
  for(const house of Object.keys(InterioresMundo)){
    const door=world.places.town.find(p=>p.area==='door:'+house);
    const fixture={scene:'town',x:door.x,y:door.y,hour:12,day:1,bag:{},hp:100,energy:100,mana:100,gold:100};
    village.init(fixture);village.act(fixture,'v:door:'+house);
    const hour=fixture.village.door===house?12:21;
    await evaluate(`(()=>{const s=Estado.novo();s.scene='town';s.x=${door.x};s.y=${door.y};s.hour=${hour};s.intro=-1;s.tutorial=false;Estado.salvar(s,'teste');})()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('document.querySelector("#near").textContent.startsWith("Abrir")');
    await press('e','KeyE');await press('e','KeyE');
    await until('JSON.parse(localStorage.getItem("cindars-hope.web.v1.teste")).house==='+JSON.stringify(house));
    await capture('casas/'+house.slice(6));
    await c('Input.dispatchKeyEvent',{type:'keyDown',key:'s',code:'KeyS'});await sleep(500);
    await c('Input.dispatchKeyEvent',{type:'keyUp',key:'s',code:'KeyS'});await press('e','KeyE');
    await until('JSON.parse(localStorage.getItem("cindars-hope.web.v1.teste")).scene==="town"');
    const returned=await stored('teste');assert.ok(Math.hypot(returned.x-door.x,returned.y-door.y)<.015,house);
    await load();
  }
  assert.deepEqual(errors,[]);console.log('PASS · entrada, captura e saída pela mesma soleira nos 24 endereços');
}
async function verifyTownConversations(){
  await viewport(412,780);
  const samples=[[null,'npc_eiran',12],['House_Residential_2','npc_renko',12],[null,'npc_dagna',12],['House_Blacksmith','npc_dagna',17]];
  for(const [house,id,hour] of samples){
    const person=await evaluate(`(()=>{
      const s=Estado.novo();s.scene=${house?"'interior'":"'town'"};s.house=${JSON.stringify(house)};
      s.hour=${hour};s.day=1;s.intro=-1;s.tutorial=false;Aldeia.init(s);s.village.chosen='npc_hess';
      const t=performance.now()/1000;
      const actors=s.house?HabitantesAnimados.interior(s,t,Mundo.interiorGeo(s),()=>true):HabitantesAnimados.town(s,t);
      const npc=actors.find(a=>a.key===${JSON.stringify(id)});
      if(!npc)throw Error('Morador ausente no cenário de conversa');
      s.x=(npc.x+19)/1536;s.y=(npc.y+5)/1024;Estado.salvar(s,'teste');
      return {id:npc.key,name:AldeiaDados.people[npc.key].name,friend:s.village.friend[npc.key]||0};
    })()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('document.querySelector("#near").textContent==='+JSON.stringify(person.name));
    if(id==='npc_dagna')await capture('dagna-'+hour+'h');
    await click('#near');await until('document.querySelector("#shade").dataset.panel==="residents"');
    assert.ok((await evaluate('document.querySelector("#panelBody").innerText')).includes(person.name));
    await label('Conversar com '+person.name);
    const state=await stored('teste');assert.equal(state.village.chosen,person.id);
    assert.equal(state.village.friend[person.id],person.friend+1);
    await load();
  }
  assert.deepEqual(errors,[]);console.log('PASS · conversa por toque na rua, no armazém e com Dagna visitando a ferraria em 412 px');
}
async function verifyWispTelegraph(){
  await viewport(412,780);
  await evaluate(`(()=>{
    const s=Estado.novo();s.tutorial=false;s.intro=-1;
    Aventura.preview(s,'enemies','enemy_frostshard_wisp');
    const f=s.adv.visited[s.adv.run+'-'+s.adv.floor],e=f.enemies[0];
    s.x=e.x-.023/PisoCaverna.escala;s.y=e.y+.010/PisoCaverna.escala;e.next=s.adv.clock+.9;
    s.adv.grace=0;Estado.salvar(s,'teste');
    window.attackSampling={events:new Set(),messages:[]};
    const tick=Aventura.tick;
    Aventura.tick=(state,dt)=>{const msg=tick(state,dt);
      for(const ev of Aventura.effects(state))attackSampling.events.add(ev.kind);
      return msg;};
    new MutationObserver(()=>{const o=document.querySelector('#toast');
      if(!o.hidden)attackSampling.messages.push(o.textContent);
    }).observe(document.querySelector('#toast'),{attributes:true,childList:true,subtree:true});
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await evaluate("for(let i=0;i<4;i++)document.querySelector('#world').dispatchEvent(new WheelEvent('wheel',{deltaY:-100,cancelable:true}))");
  await record('biomas/wisp-telegrafo',async()=>{},34);
  assert.ok(await evaluate('attackSampling.events.has("windup")&&attackSampling.events.has("release")'));
  assert.deepEqual(await evaluate('attackSampling.messages'),[]);
  assert.deepEqual(errors,[]);console.log('PASS · Wisp preparou e soltou o golpe sem abrir aviso na tela.');
}
async function verifyFungusAndIce(){
  fs.mkdirSync(path.join(out,'biomas'),{recursive:true});await viewport(720,452);
  for(const [depth,name] of [[11,'fungal'],[26,'ice']]){
    const data=await evaluate(`(()=>{
      const s=Estado.novo();s.intro=-1;s.tutorial=false;s.scene='cave';
      Object.assign(s.adv,{world:713,floor:${depth},grace:1000});
      const v=Aventura.view(s),p=v.sites[0];
      s.x=p.x;s.y=p.y+.037/PisoCaverna.escala;Estado.salvar(s,'teste');return {id:p.id,mine:v.terrain.mine};
    })()`);
    assert.equal(data.mine.theme,name);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('document.querySelector("#near").textContent.includes("Examinar")');
    await sleep(350);
    const clip=await evaluate(`(()=>{const stage=document.querySelector('#stage'),r=stage.getBoundingClientRect();for(const e of [...stage.children,document.querySelector('#toast')])if(e.id!=='world')e.style.visibility='hidden';return {x:r.x,y:r.y,width:r.width,height:r.height,scale:1}})()`);
    const shot=await c('Page.captureScreenshot',{format:'webp',quality:91,clip});
    fs.writeFileSync(path.join(out,'biomas','galeria-'+name+'.webp'),Buffer.from(shot.data,'base64'));
    await evaluate("for(const e of [...document.querySelector('#stage').children,document.querySelector('#toast')])e.style.removeProperty('visibility')");
    await press('e','KeyE');await press('m','KeyM');await label('Descer um andar');
    await until('document.querySelector("#shade").dataset.panel==="descent"&&!document.querySelector("#shade").hidden',480);
    await label('Descer ao andar '+(depth+1));await load();
    await click('#secondary');await label('Retomar a última cópia de teste');
    const previous=(await stored('teste')).adv.visited['1-'+depth];
    assert.deepEqual(previous.terrain.mine,data.mine);assert.ok(previous.sites[0].seen);
    await load();
  }
  assert.deepEqual(errors,[]);console.log('PASS · exploração e descida no Fúngico e no Gelo, layout e interação preservados ao recarregar.');
}
async function verifyStoneMine(){
  fs.mkdirSync(path.join(out,'biomas'),{recursive:true});
  await viewport(412,780);
  await evaluate(`(()=>{const s=Estado.novo();s.intro=-1;s.tutorial=false;s.adv.world=713;
    Estado.salvar(s,'teste');})()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await press('m','KeyM');await label('Caverna');await sleep(600);
  const initial=await stored('teste'),mine=initial.adv.visited['1-1'].terrain.mine;
  assert.ok(mine.rail.length>2);await capture('biomas/mina-entrada-celular');
  await press('m','KeyM');await label('Descer um andar');
  await record('biomas/mina-percurso',async()=>{},46);
  await until('document.querySelector("#shade").dataset.panel==="descent"&&!document.querySelector("#shade").hidden');
  await press('Escape','Escape');await capture('biomas/mina-descida-celular');
  await press('e','KeyE');await label('Descer ao andar 2');
  await until('JSON.parse(localStorage.getItem("cindars-hope.web.v1.teste")).adv.floor===2');
  await load();await click('#secondary');await label('Retomar a última cópia de teste');
  assert.deepEqual((await stored('teste')).adv.visited['1-1'].terrain.mine,mine);
  assert.deepEqual(errors,[]);console.log('PASS · entrada pela fazenda, trilhos, descida por rota física e snapshot de Pedra recarregado em 412 px.');
}
async function verifyRelief(){
  fs.mkdirSync(path.join(out,'biomas'),{recursive:true});
  await viewport(900,650);
  for(const seed of [45,46]){
    const sample=await evaluate(`(()=>{
      const s=Estado.novo();s.scene='cave';s.intro=-1;s.tutorial=false;
      Object.assign(s.adv,{world:${seed},floor:41,grace:1000});
      const v=Aventura.view(s),p=v.sites.find(p=>p.kind==='trace');
      s.x=.5;s.y=.6;Estado.salvar(s,'teste');
      return {terrain:v.terrain,trace:p.id,label:BiomasCaverna.catalog[v.band].traces[p.variant][0]};
    })()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('document.querySelector("#place").textContent.includes("41")');
    await evaluate("(()=>{for(let i=0;i<3;i++)document.querySelector('#world').dispatchEvent(new WheelEvent('wheel',{deltaY:100,cancelable:true}));})()");
    await sleep(450);
    const frame=await evaluate(`(()=>{
      const stage=document.querySelector('#stage'),box=stage.getBoundingClientRect();
      for(const child of stage.children)if(child.id!=='world')child.style.visibility='hidden';
      return {x:box.x,y:box.y,width:box.width,height:box.height,scale:1};
    })()`);
    const screenshot=await c('Page.captureScreenshot',{clip:frame,format:'webp',quality:92});
    fs.writeFileSync(path.join(out,'biomas','fogo-semente-'+seed+'.webp'),Buffer.from(screenshot.data,'base64'));
    await evaluate("for(const child of document.querySelector('#stage').children)child.style.removeProperty('visibility')");
    await press('m','KeyM');await label(sample.label);
    await until('Object.values(JSON.parse(localStorage.getItem("cindars-hope.web.v1.teste")).adv.visited)[0].sites.some(p=>p.id==='+JSON.stringify(sample.trace)+'&&p.seen)');
    await load();await click('#secondary');await label('Retomar a última cópia de teste');
    assert.deepEqual((await stored('teste')).adv.visited['1-41'].terrain,sample.terrain);
    await load();
  }
  assert.deepEqual(errors,[]);console.log('PASS · andar 41 em duas sementes, percurso até vestígio e relevo preservado após reload.');
}
async function verifyBiomes(){
  fs.mkdirSync(path.join(out,'biomas'),{recursive:true});await viewport(800,600);
  const journeys=await evaluate('Aventura.biomeJourneys'),depths=[1,11,26,41,56,71,86,100,101];
  for(const [i,[,name]] of journeys.entries()){
    await click('#secondary');await label(name);
    await until('document.querySelector("#near").textContent.includes("Examinar")');
    assert.equal((await stored('teste')).adv.floor,depths[i]);
    await capture('biomas/andar-'+depths[i]);await press('e','KeyE');
    await until('Object.values(JSON.parse(localStorage.getItem("cindars-hope.web.v1.teste")).adv.visited).some(f=>f.sites?.some(p=>p.seen))');
    await load();
  }
  await viewport(412,780);
  await evaluate(`(()=>{const s=Estado.copiaTeste(Estado.novo(),'av-bioma-2'),v=Aventura.view(s),p=v.sites[1];s.x=p.x;s.y=p.y+.03/PisoCaverna.escala;s.adv.grace=1000;Estado.salvar(s,'teste');})()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('document.querySelector("#near").textContent.includes("Quebrar")');
  for(const [hp,stage] of [[2,'inteiro'],[1,'rachado'],[0,'quebrado']]){
    if(hp===1){
      await press('m','KeyM');await label('Geodo de gelo 1');
    }
    if(hp===0)await record('biomas/geodo-em-jogo',async()=>{await sleep(340);await press('e','KeyE');},20);
    await until('JSON.parse(localStorage.getItem("cindars-hope.web.v1.teste")).adv.visited["1-26"].sites[1].hp==='+hp);
    await capture('biomas/geodo-'+stage);
  }
  assert.deepEqual(errors,[]);console.log('PASS · nove destinos, inspeção de nove marcos e quebra de geodo em 412 px');
}
async function verifyCombatViewer(){
  await viewport(412,780);await click('#secondary');await label('Golpes e poderes');
  await until('document.querySelector(".power-stage")?.width===420');
  const counts={};
  for(const key of ['spells','skills','light','heavy','enemyActions']){
    counts[key]=await evaluate(`(()=>{const [g,s]=document.querySelectorAll('.power-controls select');g.value=${JSON.stringify(key)};g.onchange();return s.length;})()`);
    for(let offset=0;offset<counts[key];offset+=30){
      await evaluate(`(async()=>{const c=document.querySelectorAll('.power-controls select')[1],b=document.querySelector('.power-controls input');
        for(const o of [...c.options].slice(${offset},${offset+30})){
          c.value=o.value;c.onchange();for(const f of [.20,.55]){
            b.value=Number(b.max)*f;b.oninput();await new Promise(requestAnimationFrame);}
        }})()`);
    }
  }
  assert.deepEqual(counts,{spells:10,skills:31,light:31,heavy:31,enemyActions:362});
  const sample=await evaluate(`(async()=>{
    const [group,choice]=document.querySelectorAll('.power-controls select'),bar=document.querySelector('.power-controls input');
    const original=CombateAnimado.studyFrame;let events=[];
    CombateAnimado.studyFrame=function(state,time,list){events=list;return original(state,time,list);};
    async function seek(id,t){
      group.value='skills';group.onchange();choice.value=id;choice.onchange();
      bar.value=t;bar.oninput();await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);
      return events;
    }
    try{
      const chain=await seek('skill_magic_lightning_chain',650);
      const healing=await seek('skill_survival_kit_emergencia',550);
      const aimed=await seek('skill_ranged_charged_shot',350);
      const release=await seek('skill_ranged_charged_shot',Number(bar.max)-700);
      return {hits:chain.filter(e=>e.kind==='impact').map(e=>e.delay),contacts:chain[0].contacts.length,
        healTargets:healing[0].contacts.length,beforeShot:aimed.length,fromDraw:release[0].fromDraw};
    }finally{CombateAnimado.studyFrame=original;}
  })()`);
  assert.equal(sample.contacts,3);assert.equal(sample.hits.length,3);assert.ok(sample.hits[0]<sample.hits[1]&&sample.hits[1]<sample.hits[2]);
  assert.equal(sample.healTargets,0);assert.equal(sample.beforeShot,0);assert.equal(sample.fromDraw,true);
  await evaluate(`(()=>{const [g,c]=document.querySelectorAll('.power-controls select');g.value='skills';g.onchange();c.value='skill_magic_ice_bind';c.onchange();const t=document.querySelector('.power-controls input');t.value=480;t.oninput();})()`);
  await capture('visor-golpes-412');await press('Escape','Escape');assert.deepEqual(errors,[]);
  console.log('PASS visor de golpes com dois instantes por escolha em 412 px',counts);
}
async function main(){
  const {targetId}=await c('Target.createTarget',{url:'about:blank'});session=(await c('Target.attachToTarget',{targetId,flatten:true})).sessionId;
  await c('Runtime.enable');await c('Log.enable');await c('Page.enable');await viewport(1280,800);await load();
  if(process.env.PROTO_FLUIDEZ==='1'){await require(base+'/testes/fluidez-locomocao.cjs')({viewport,load,evaluate,click,label,until,assert,errors});return;}
  if(process.env.PROTO_CRIATURAS==='1'){await require(base+'/testes/criaturas-no-navegador.cjs')({c,load,evaluate,viewport,click,label,until,record,assert,errors});return;}
  if(process.env.PROTO_CONTROLES_TOQUE==='1'){await require(base+'/testes/controles-toque.cjs')({c,load,viewport,evaluate,click,label,until,sleep,assert,errors});return;}
  if(process.env.PROTO_MENU_HABILIDADES==='1'){await require(base+'/testes/menu-habilidades.cjs')({c,load,viewport,evaluate,click,label,until,press,stored,capture,assert,errors});return;}
  if(process.env.PROTO_COMPARAR_ITENS==='1'){await require(base+'/testes/comparar-itens.cjs')({load,viewport,evaluate,click,label,press,stored,capture,until,assert,errors});return;}
  if(process.env.PROTO_CONVIVIO_FAZENDA==='1'){await require(base+'/testes/convivio-fazenda.cjs')({c,load,viewport,evaluate,press,click,label,until,stored,assert,errors});return;}
  if(process.env.PROTO_ALVOS_FAZENDA==='1'){await require(base+'/testes/alvos-fazenda.cjs')({load,viewport,evaluate,press,click,label,until,stored,assert,errors});return;}
  if(process.env.PROTO_ANEXOS_FAZENDA==='1'){await require(base+'/testes/anexos-fazenda.cjs')({load,viewport,evaluate,press,click,label,until,stored,capture,fs,path,out,assert,errors});return;}
  if(process.env.PROTO_ESCALA_VALE==='1'){await require(base+'/testes/escala-vale.cjs')({load,c,viewport,evaluate,click,label,until,assert,errors});return;}
  if(process.env.PROTO_ESCALA_CAVERNA==='1'){await require(base+'/testes/escala-caverna.cjs')({load,c,viewport,evaluate,click,label,until,assert,errors,sleep,record,fs,path,out});return;}
  if(process.env.PROTO_PASSEIOS==='1'){await require(base+'/testes/passeios-urbanos.cjs')({c,load,evaluate,viewport,click,label,until,capture,out,path,fs,assert,errors});return;}
  if(process.env.PROTO_CIRCUITO_FAZENDA==='1'){await require(base+'/testes/circuito-fazenda.cjs')({c,load,viewport,evaluate,press,click,label,until,stored,record,assert,errors});return;}
  if(process.env.PROTO_CIRCUITO==='1'){await require(base+'/testes/circuito-cidade.cjs')({c,viewport,load,evaluate,click,label,until,sleep,press,assert,errors,out,path,fs});return;}
  if(process.env.PROTO_ALCANCE_CIDADE==='1'){await require(base+'/testes/alcance-cidade.cjs')({c,viewport,load,evaluate,click,label,until,sleep,assert,errors});return;}
  if(process.env.PROTO_EDITAR_FAZENDA==='1'){await require(base+'/testes/editar-fazenda.cjs')({c,viewport,load,evaluate,press,click,label,until,assert,errors,out,fs,path});return;}
  if(process.env.PROTO_EDITAR_CIDADE==='1'){await require(base+'/testes/editar-cidade.cjs')({viewport,load,evaluate,click,label,until,press,assert,errors});return;}
  if(process.env.PROTO_VISIBILIDADE_RUAS==='1'){await require(base+'/testes/visibilidade-ruas.cjs')({c,viewport,load,evaluate,click,label,until,sleep,assert,errors});return;}
  if(process.env.PROTO_PEIXARIA==='1'){await require(base+'/testes/travessia-peixaria.cjs')({c,viewport,load,evaluate,click,label,until,record,assert,errors});return;}
  if(process.env.PROTO_WISP==='1'){await verifyWispTelegraph();return;}
  if(process.env.PROTO_FUNGOS_GELO==='1'){await verifyFungusAndIce();return;}
  if(process.env.PROTO_MINA==='1'){await verifyStoneMine();return;}
  if(process.env.PROTO_ESCADAS==='1'){await require(base+'/testes/escadas-caverna.cjs')({c,load,viewport,evaluate,press,click,label,until,sleep,fs,path,out,assert,errors});return;}
  if(process.env.PROTO_RELEVO==='1'){await verifyRelief();return;}
  if(process.env.PROTO_BIOMAS==='1'){await verifyBiomes();return;}
  if(process.env.PROTO_ENCONTROS==='1'){await require(base+'/testes/encontros-caverna.cjs')({c,load,viewport,evaluate,press,click,label,until,stored,sleep,record,fs,path,out,assert,errors});return;}
  if(process.env.PROTO_GOLPES==='1'){await verifyCombatViewer();return;}
  if(process.env.PROTO_FEIRA_LARGURA==='1'){await require(base+'/testes/tres-na-feira.cjs')({viewport,fs,path,out,evaluate,click,label,until,c,record,capture,assert,errors});return;}
  if(process.env.PROTO_COMPONENTES==='1'){await verifyTownPieces();return;}
  if(process.env.PROTO_RUAS==='1'){await verifyAvenues();return;}
  if(process.env.PROTO_CORPOS==='1'){await verifyStreetContact();return;}
  if(process.env.PROTO_FESTA==='1'){await verifyTownFestival();return;}
  if(process.env.PROTO_PISO_FAZENDA==='1'){await require(base+'/testes/piso-fazenda.cjs')({c,viewport,load,evaluate,click,label,until,sleep,capture,assert,errors});return;}
  if(process.env.PROTO_CONTATO_CAMPO==='1'){await require(base+'/testes/contato-campo.cjs')({viewport,out,fs,path,c,load,evaluate,click,label,until,record,sleep,errors,assert});return;}
  if(process.env.PROTO_DOCUMENTOS==='1'){await require(base+'/testes/documentos-cidade.cjs')({load,evaluate,viewport,click,label,until,press,stored,capture,fs,path,out,assert,errors});return;}
  if(process.env.PROTO_CASAS==='1'){await verifyTownInteriors();return;}
  if(process.env.PROTO_MORADORES==='1'){await verifyTownConversations();return;}
  await verifyFountain();
  await capture('titulo');await viewport(412,780);await capture('titulo-412');
  await press('ArrowDown','ArrowDown');assert.equal(await evaluate('document.activeElement.id'),'secondary');
  await press('Enter','Enter');await until('document.querySelector("#shade").dataset.panel==="jump"');
  await label('Comparar animações');
  const clipCount=await evaluate('document.querySelector(".animation-filters select").length');assert.equal(clipCount,19);
  for(let i=0;i<clipCount;i++){
    await evaluate('(()=>{const select=document.querySelector(".animation-filters select");select.selectedIndex='+i+';select.dispatchEvent(new Event("change"));})()');
    await until('document.querySelector(".animation-compare video").readyState>=2 && !document.querySelector(".animation-transport input").disabled');
  }
  await evaluate('(()=>{const s=document.querySelector(".animation-filters select:last-child");s.value="0.5";s.dispatchEvent(new Event("change"));})()');
  assert.equal(await evaluate('document.querySelector("video").playbackRate'),.5);
  await evaluate('(()=>{const bar=document.querySelector(".animation-transport input");bar.value=".6";bar.dispatchEvent(new Event("input"));})()');
  await until('document.querySelector("video").paused && Math.abs(document.querySelector("video").currentTime-.6)<.1');
  await click('.animation-transport button');await until('!document.querySelector("video").paused');
  await press('Escape','Escape');
  await evaluate('(()=>{const q=document.querySelector(".journey-filters input");q.value="reNKo";q.dispatchEvent(new Event("input"));})()');
  assert.ok(await evaluate('[...document.querySelectorAll("#panelBody .linkset button")].filter(b=>b.offsetWidth).every(b=>b.textContent.includes("Renko"))'));
  assert.ok(await evaluate('[...document.querySelectorAll("#panelBody .linkset button")].some(b=>b.offsetWidth)'));
  await evaluate('(()=>{const select=document.querySelector(".journey-filters select");select.value=[...select.options].find(o=>o.value&&!o.disabled).value;select.dispatchEvent(new Event("change"));})()');
  assert.ok(await evaluate('document.activeElement.matches(".linkset button:not([hidden])")'));
  await press('Escape','Escape');assert.equal(await evaluate('document.activeElement.id'),'secondary');
  await viewport(1280,800);await click('#start');await label('Continuar');await label('Pular introdução');await click('#dismiss');await until('!document.querySelector("#game").hidden');await capture('farm-1280');
  const baseSave=await stored();assert.equal(baseSave.scene,'farm');
  await press('i','KeyI');await until('document.querySelector("#panelTitle").textContent==="Inventário"');await capture('inventario');await press('Escape','Escape');
  await c('Input.dispatchKeyEvent',{type:'keyDown',key:'w',code:'KeyW'});await sleep(320);await c('Input.dispatchKeyEvent',{type:'keyUp',key:'w',code:'KeyW'});
  await click('#settings');await capture('pausa');await viewport(412,780);await capture('pausa-412');await viewport(1280,800);
  await label('Ir direto para…');await label('Procurar no catálogo');
  await evaluate('document.querySelector(".catalog-filters input").focus()');await press('Tab','Tab');
  assert.ok(await evaluate('document.querySelector("#shade").contains(document.activeElement)'));
  for(const id of ['jump','menu']){await press('Escape','Escape');assert.equal(await evaluate('document.querySelector("#shade").dataset.panel'),id);}
  await label('Salvar agora');await press('Escape','Escape');const moved=await stored();assert.notEqual(moved.y,baseSave.y);
  await load();assert.equal(await evaluate('document.querySelector("#new-title").hidden'),false);
  await click('#new-title');await label('Cancelar');assert.equal((await stored()).y,moved.y);
  await click('#start');assert.equal((await stored()).y,moved.y);
  await press('m','KeyM');await label('Canteiros');await until('document.querySelector("#panelTitle").textContent==="Canteiros"&&!document.querySelector("#shade").hidden');
  await label('Preparar a terra');await label('Plantar Semente de trigo');await label('Regar');
  await record('rega',()=>press('Escape','Escape'));
  const planted=await stored();assert.equal(planted.village.plots[0].watered,true);
  await record('caminhada',async()=>{await c('Input.dispatchKeyEvent',{type:'keyDown',key:'d',code:'KeyD'});await sleep(720);await c('Input.dispatchKeyEvent',{type:'keyUp',key:'d',code:'KeyD'});await c('Input.dispatchKeyEvent',{type:'keyDown',key:'a',code:'KeyA'});await sleep(650);await c('Input.dispatchKeyEvent',{type:'keyUp',key:'a',code:'KeyA'});});
  await press('m','KeyM');await label('Cindar’s Hope');assert.equal((await stored()).scene,'town');
  await press('j','KeyJ');await label('Aceitar · Suprimentos para Cindar');assert.ok((await stored()).village.quests.quest_first_supplies_for_cindar);await press('Escape','Escape');
  await press('m','KeyM');await label('Mercado');await until('document.querySelector("#panelTitle").textContent==="Mercado"&&!document.querySelector("#shade").hidden');
  await label('Aguardar 1 hora');await label('Vender da mochila');const money=(await stored()).gold;await label('Vender · Semente de trigo');
  assert.ok((await stored()).gold>money);await press('Escape','Escape');
  await press('m','KeyM');await label('Fazenda');await press('m','KeyM');await label('Caverna');
  await press('m','KeyM');await label('Combate');
  await until('document.querySelector("#shade").dataset.panel==="battle"&&!document.querySelector("#shade").hidden');
  await press('Escape','Escape');
  const healthBefore=(await stored()).adv.visited;await record('combate',async()=>{await sleep(280);await press('f','KeyF');await sleep(340);await press('q','KeyQ');await sleep(240);await press(' ','Space');});
  assert.notDeepEqual((await stored()).adv.visited,healthBefore);
  await click('#settings');await label('Salvar agora');await press('Escape','Escape');const checkpoint=await stored();
  await load();await click('#start');const restored=await stored();assert.deepEqual(restored.bag,checkpoint.bag);
  assert.deepEqual(restored.adv.visited,checkpoint.adv.visited);assert.equal(restored.level,checkpoint.level);
  await preview('Primeiro plantio');await label('Preparar a terra');await label('Plantar Semente de trigo');await label('Regar');
  assert.equal((await stored('teste')).village.plots[0].watered,true);await capture('plantio');await press('Escape','Escape');
  await click('#testBack');assert.deepEqual((await stored()).village.plots,planted.village.plots);
  for(const [w,h] of [[1280,800],[412,780]]){
    await viewport(w,h);
    for(const [scene,dest,panel] of [['farm','Explorar Fazenda',false],['town','Explorar Cindar’s Hope',false],['interior','Armazém de Renko',true],['cave','Explorar Caverna',false]]){
      await preview(dest);if(panel)await press('Escape','Escape');assert.equal((await stored('teste')).scene,scene);await capture(scene+'-'+w);
      if(w===1280)await frameIntervals(scene);
      if(w===1280&&['farm','town','interior'].includes(scene))await record('ambiente-'+scene,async()=>{},22);
    }
    if(w===412){await press('i','KeyI');await capture('inventario-412');await press('Escape','Escape');}
  }
  await viewport(1280,800);await preview('Mercado de Renko');await capture('mercado');
  const buy=await evaluate('[...document.querySelectorAll("#panelBody .action:not(.blocked)")].find(b=>b.textContent.startsWith("Comprar ·"))?.firstChild.textContent');
  assert.ok(buy);const before=await stored('teste');await label(buy);assert.ok((await stored('teste')).gold<before.gold);await press('Escape','Escape');
  await preview('Escolha final na Fonte');await capture('fonte');await label('Proteger a Fonte');await label('Confirmar · Proteger');
  assert.equal((await stored('teste')).adv.ending,'protect');await press('Escape','Escape');
  for(const key of ['items','recipes','shops','people','animals','homes','enemies','weapons','spells','nodes']){
    await click('#jump');await label('Procurar no catálogo');
    await evaluate('(()=>{const select=document.querySelector(".catalog-filters select");select.value='+JSON.stringify(key)+';select.dispatchEvent(new Event("change"));})()');
    const name=await evaluate('document.querySelector("#panelBody .action-list button").firstChild.textContent');
    if(key==='enemies')await capture('catalogo');
    await label(name);assert.notEqual(await evaluate('document.querySelector("#panelTitle").textContent'),'Catálogos do jogo');
    await press('Escape','Escape');
  }
  await click('#journal');await evaluate('document.querySelector("textarea").value="Teste de retomada"');await label('Guardar anotação');await press('Escape','Escape');
  assert.equal((await evaluate('JSON.parse(localStorage.getItem("cindars-hope.web.v1.notas"))'))[0].msg,'Teste de retomada');
  await click('#testBack');await click('#settings');await label('Layout · Barra inferior');await capture('layout-lateral');assert.equal(await evaluate('document.body.classList.contains("compact")'),true);
  await click('#brand');await click('#new-title');await label('Começar do primeiro dia');
  assert.equal(await evaluate('document.querySelector("#shade").dataset.panel'),'intro');
  const fresh=await stored();assert.equal(fresh.day,1);assert.equal(fresh.scene,'farm');assert.equal(fresh.gold,100);
  assert.equal((await evaluate('JSON.parse(localStorage.getItem("cindars-hope.web.v1.notas"))'))[0].msg,'Teste de retomada');
  assert.deepEqual(errors,[]);console.log('PASS · plantio, missão, venda, combate, reload, cópias, compra, final confirmado, 10 catálogos, anotações, 2 layouts, 4 ambientes × 2 resoluções e 6 sequências animadas.');
}
main().catch(e=>{console.error(e);if(errors.length)console.error(errors.join("\n"));process.exitCode=1;}).finally(async()=>{try{await c('Browser.close',{},undefined);}catch{}proc.kill();});
